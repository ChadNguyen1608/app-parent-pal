// D-80: Owner ghép máy của con bằng QR (PA-13), xem và gỡ máy của con (DEV-02). Dữ liệu giả.
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import GhepQr from '../src/app/(parent)/ghep-qr';
import MayCuaCon from '../src/app/(parent)/may-cua-con';
import { MOCK_QR_PAYLOAD } from '../src/data/mock';
import { parentWithChild } from './helpers';

const mockUseApp = jest.fn();
const mockPush = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock('@/state/app', () => ({ useApp: () => mockUseApp() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), back: jest.fn(), push: mockPush }),
  useLocalSearchParams: () => mockParams,
}));

beforeEach(() => mockPush.mockClear());

describe('PA-13 Ghép máy bằng QR (D-80)', () => {
  it('mở màn là tạo mã; lần đầu máy chủ báo cần PIN thì hiện ô đặt PIN, đặt xong thì hiện mã QR và giờ hết hạn', async () => {
    const { api, home } = await parentWithChild();
    mockParams = { childId: home!.children[0].id };
    const spy = jest.spyOn(api, 'pairQrCreate');
    mockUseApp.mockReturnValue({ api, home, refreshHome: async () => undefined });
    await render(<GhepQr />);
    await waitFor(() => expect(screen.getByText(/Đặt PIN \(6 số\)/)).toBeTruthy());
    expect(screen.queryByTestId('qr-code')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText(/Đặt PIN/), '246801');
    await fireEvent.changeText(screen.getByLabelText('Nhập lại PIN'), '246801');
    await fireEvent.press(screen.getByText('Tạo mã QR'));
    await waitFor(() => expect(screen.getByTestId('qr-code')).toBeTruthy());
    expect(spy).toHaveBeenLastCalledWith(home!.children[0].id, '246801');
    expect(screen.getByText(/^Mã dùng một lần, hết hạn lúc \d\d:\d\d\.$/)).toBeTruthy();
    expect(screen.getByLabelText('Mã QR để ghép máy của Bin')).toBeTruthy();
  });

  it('nút "Dùng mã 6 số thay cho QR" mở màn ghép bằng mã cho đúng con', async () => {
    const { api, home } = await parentWithChild();
    await api.pinSet('246801');
    mockParams = { childId: home!.children[0].id };
    mockUseApp.mockReturnValue({ api, home, refreshHome: async () => undefined });
    await render(<GhepQr />);
    await waitFor(() => expect(screen.getByTestId('qr-code')).toBeTruthy());
    await fireEvent.press(screen.getByText('Dùng mã 6 số thay cho QR'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/(parent)/ghep-may', params: { childId: home!.children[0].id } });
  });
});

describe('Máy của con (D-80, DEV-02)', () => {
  it('liệt kê máy đang ghép; gỡ máy cần PIN; PIN sai báo lời tiếng Việt; gỡ xong danh sách trống và có nút ghép thêm', async () => {
    const { api, home } = await parentWithChild();
    const kid = home!.children[0];
    await api.pairQrCreate(kid.id, '246801');
    await api.pairQrRedeem(MOCK_QR_PAYLOAD);
    await api.pairAccept();
    mockParams = { childId: kid.id };
    mockUseApp.mockReturnValue({ api, home, refreshHome: async () => undefined });
    await render(<MayCuaCon />);
    await waitFor(() => expect(screen.getByText('Đã ghép 1/1 máy.')).toBeTruthy());
    expect(screen.getByText('Gói miễn phí: con dùng được 1 máy. Có license của con thì dùng được 2 máy.')).toBeTruthy();
    expect(screen.getByText('Chưa mở app từ khi ghép')).toBeTruthy();
    await fireEvent.press(screen.getByText('Gỡ máy này'));
    await fireEvent.changeText(screen.getByLabelText('Nhập Parent PIN để gỡ máy'), '111111');
    await fireEvent.press(screen.getByText('Gỡ máy'));
    await waitFor(() => expect(screen.getByText(/PIN chưa đúng/)).toBeTruthy());
    await fireEvent.changeText(screen.getByLabelText('Nhập Parent PIN để gỡ máy'), '246801');
    await fireEvent.press(screen.getByText('Gỡ máy'));
    await waitFor(() => expect(screen.getByText('Đã gỡ máy. Máy đó không còn nhận lịch của con.')).toBeTruthy());
    await waitFor(() => expect(screen.getByText('Chưa có máy nào đang ghép.')).toBeTruthy());
    expect(screen.getByText('Ghép thêm máy bằng QR')).toBeTruthy();
  });
});
