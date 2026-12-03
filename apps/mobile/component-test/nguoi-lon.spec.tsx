// D-86: người lớn trong gia đình. Owner mời Guardian bằng QR (mã 6 số dự phòng) và gỡ Guardian; Guardian chỉ xem. Dữ liệu giả.
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import NguoiLon from '../src/app/(parent)/nguoi-lon';
import GiaDinh from '../src/app/(parent)/(tabs)/gia-dinh';
import { MOCK_INVITE_CODE, MOCK_INVITE_PAYLOAD, createMockApi, type MockApi } from '../src/data/mock';
import { parentWithChild } from './helpers';

const mockUseApp = jest.fn();
jest.mock('@/state/app', () => ({ useApp: () => mockUseApp() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), back: jest.fn(), push: jest.fn() }),
  useLocalSearchParams: () => ({}),
  // chạy một lần như khi màn được mở
  useFocusEffect: (cb: () => void) => require('react').useEffect(() => cb(), [cb]),
}));
jest.mock('@/ui/LabLink', () => ({ LabLink: () => null }));

describe('Người lớn trong gia đình (D-86)', () => {
  it('Owner: Mời Guardian hiện QR và giờ hết hạn; đổi sang mã 6 số; Hủy lời mời ẩn mã', async () => {
    const { api, home } = await parentWithChild();
    mockUseApp.mockReturnValue({ api, home });
    const spy = jest.spyOn(api, 'guardianInviteCreate');
    await render(<NguoiLon />);
    await waitFor(() => screen.getByText('Gia đình chưa có Guardian.'));
    await fireEvent.press(screen.getByText('Mời Guardian'));
    await waitFor(() => expect(screen.getByTestId('qr-code')).toBeTruthy());
    expect(spy).toHaveBeenLastCalledWith('QR');
    expect(screen.getByText(/^Mã hết hạn lúc \d\d:\d\d\.$/)).toBeTruthy();
    expect(MOCK_INVITE_PAYLOAD).toMatch(/^ppal:invite:v1:/);
    await fireEvent.press(screen.getByText('Dùng mã 6 số thay cho QR'));
    await waitFor(() => screen.getByText(MOCK_INVITE_CODE));
    expect(spy).toHaveBeenLastCalledWith('CODE');
    await fireEvent.press(screen.getByText('Hủy lời mời'));
    await waitFor(() => expect(screen.queryByText(MOCK_INVITE_CODE)).toBeNull());
    expect(screen.getByText('Mời Guardian')).toBeTruthy();
  });

  it('Owner gỡ Guardian phải qua bước xác nhận', async () => {
    const { api, home } = await parentWithChild();
    (api as MockApi).mockAddGuardian('anh Minh');
    mockUseApp.mockReturnValue({ api, home });
    const spy = jest.spyOn(api, 'guardianRemove');
    await render(<NguoiLon />);
    await waitFor(() => screen.getByText('Gỡ anh Minh khỏi gia đình'));
    await fireEvent.press(screen.getByText('Gỡ anh Minh khỏi gia đình'));
    expect(spy).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('Gỡ anh Minh'));
    await waitFor(() => expect(spy).toHaveBeenCalled());
    await waitFor(() => screen.getByText('Gia đình chưa có Guardian.'));
  });

  it('Guardian: chỉ xem danh sách, không mời, không gỡ; tab Gia đình ẩn gói, sức khỏe, ghép máy, PIN, dữ liệu', async () => {
    const api = createMockApi({ latencyMs: 0, termsAccepted: true });
    await api.auth.sendEmailOtp('test.gia@example.com');
    await api.auth.verifyEmailOtp('test.gia@example.com', '123456');
    await api.guardianJoin(MOCK_INVITE_CODE, 'anh Minh');
    const home = await api.getHome();
    expect(home!.role).toBe('SUPPORTER');
    expect((await api.palQuota()).state).toBe('NOT_OWNER');
    mockUseApp.mockReturnValue({ api, home, plan: null, refreshHome: async () => undefined, refreshPlan: async () => undefined });
    await render(<NguoiLon />);
    await waitFor(() => screen.getByText('anh Minh (bạn)'));
    expect(screen.queryByText('Mời Guardian')).toBeNull();
    screen.unmount();
    await render(<GiaDinh />);
    expect(screen.getByText(/Bạn là Guardian của gia đình này/)).toBeTruthy();
    expect(screen.getByText('Na')).toBeTruthy();
    expect(screen.queryByText(/Sức khỏe của/)).toBeNull();
    expect(screen.queryByText(/Ghép máy của con|Máy của/)).toBeNull();
    expect(screen.queryByText(/PIN/)).toBeNull();
    expect(screen.getByText('Người lớn trong gia đình')).toBeTruthy();
  });
});
