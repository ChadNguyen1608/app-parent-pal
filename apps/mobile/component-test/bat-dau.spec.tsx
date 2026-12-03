// Bắt đầu (D-73): tạo gia đình rồi thêm con là vào app ngay; đồng ý lõi và hai mục riêng ghi mặc định, không còn màn đồng ý (mock api, không mạng).
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import BatDau from '../src/app/(parent)/bat-dau';
import { MOCK_INVITE_CODE, createMockApi } from '../src/data/mock';

const mockUseApp = jest.fn();
jest.mock('@/state/app', () => ({ useApp: () => mockUseApp() }));
jest.mock('expo-camera', () => ({ CameraView: () => null, useCameraPermissions: () => [{ granted: false, canAskAgain: true }, jest.fn()] }));

async function setup() {
  const api = createMockApi({ latencyMs: 0, termsAccepted: true });
  await api.auth.sendEmailOtp('test.gia@example.com');
  await api.auth.verifyEmailOtp('test.gia@example.com', '123456');
  const refreshHome = jest.fn(async () => undefined);
  mockUseApp.mockReturnValue({ api, home: null, refreshHome, refreshTerms: jest.fn(async () => undefined) });
  return { api, refreshHome };
}

async function fillAndSave() {
  await fireEvent.press(screen.getByText('Tạo FamilySpace mới'));
  await fireEvent.changeText(screen.getByLabelText('Cách gọi bạn'), 'chị Lan');
  await fireEvent.press(screen.getByText('Tiếp tục'));
  await waitFor(() => screen.getByText('Thêm con'));
  await fireEvent.changeText(screen.getByLabelText('Tên gọi của con'), 'Bin');
  await fireEvent.changeText(screen.getByLabelText('Lớp'), '3');
  await fireEvent.press(screen.getByText('Không'));
  await fireEvent.press(screen.getByText('Lưu'));
}

describe('Bắt đầu: đồng ý mặc định do máy chủ ghi (D-73)', () => {
  it('tạo con xong vào app ngay; không gọi consent_record từ app; ba đồng ý đã có', async () => {
    const { api, refreshHome } = await setup();
    const spy = jest.spyOn(api, 'consentRecord');
    await render(<BatDau />);
    await fillAndSave();
    await waitFor(() => expect(refreshHome).toHaveBeenCalled());
    expect(spy).not.toHaveBeenCalled();
    const c = (await api.getHome())!.children[0];
    expect([c.coreConsent, c.healthConsent, c.alertConsent]).toEqual([true, true, true]);
    expect(screen.queryByText('Đồng ý sử dụng')).toBeNull();
  });

  it('tạo con lỗi: chưa vào app; bấm Lưu lại không tạo con thứ hai', async () => {
    const { api, refreshHome } = await setup();
    jest.spyOn(api, 'childCreate').mockRejectedValueOnce(new Error('mạng'));
    await render(<BatDau />);
    await fillAndSave();
    await waitFor(() => expect(screen.getByText('Lưu')).toBeTruthy());
    expect(refreshHome).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('Lưu'));
    await waitFor(() => expect(refreshHome).toHaveBeenCalled());
    expect((await api.getHome())!.children).toHaveLength(1);
  });
});

describe('Màn chính hai lựa chọn (D-85)', () => {
  it('chưa có FamilySpace: hiện hai lựa chọn, chưa hiện ô cách gọi', async () => {
    await setup();
    await render(<BatDau />);
    expect(screen.getByText('Bạn muốn bắt đầu thế nào?')).toBeTruthy();
    expect(screen.getByText('Tạo FamilySpace mới')).toBeTruthy();
    expect(screen.getByText('Tham gia FamilySpace đã có')).toBeTruthy();
    expect(screen.queryByLabelText('Cách gọi bạn')).toBeNull();
  });

  it('tham gia (D-86): nhập tên và mã 6 số thì vào gia đình với vai Guardian, không tạo gia đình mới; Quay lại về màn chính', async () => {
    const { api, refreshHome } = await setup();
    const create = jest.spyOn(api, 'familyCreate');
    const join = jest.spyOn(api, 'guardianJoin');
    await render(<BatDau />);
    await fireEvent.press(screen.getByText('Tham gia FamilySpace đã có'));
    expect(screen.getByLabelText('Cách gọi bạn')).toBeTruthy();
    await fireEvent.press(screen.getByText('Dùng mã 6 số thay cho QR'));
    await fireEvent.changeText(screen.getByLabelText('Cách gọi bạn'), 'anh Minh');
    await fireEvent.changeText(screen.getByLabelText('Mã mời 6 số'), MOCK_INVITE_CODE);
    await fireEvent.press(screen.getByText('Tham gia'));
    await waitFor(() => expect(refreshHome).toHaveBeenCalled());
    expect(join).toHaveBeenCalledWith(MOCK_INVITE_CODE, 'anh Minh');
    expect(create).not.toHaveBeenCalled();
    expect((await api.getHome())!.role).toBe('SUPPORTER');
  });

  it('tham gia: mã sai báo lỗi, chưa vào gia đình; Quay lại về màn chính', async () => {
    const { api, refreshHome } = await setup();
    await render(<BatDau />);
    await fireEvent.press(screen.getByText('Tham gia FamilySpace đã có'));
    await fireEvent.press(screen.getByText('Dùng mã 6 số thay cho QR'));
    await fireEvent.changeText(screen.getByLabelText('Cách gọi bạn'), 'anh Minh');
    await fireEvent.changeText(screen.getByLabelText('Mã mời 6 số'), '000000');
    await fireEvent.press(screen.getByText('Tham gia'));
    await waitFor(() => screen.getByText(/Mã mời không đúng hoặc đã hết hạn/));
    expect(refreshHome).not.toHaveBeenCalled();
    expect(await api.getHome()).toBeNull();
    await fireEvent.press(screen.getByText('Quay lại'));
    expect(screen.getByText('Bạn muốn bắt đầu thế nào?')).toBeTruthy();
  });

  it('tạo mới rồi Quay lại: về màn chính, chưa tạo hộ', async () => {
    const { api } = await setup();
    const spy = jest.spyOn(api, 'familyCreate');
    await render(<BatDau />);
    await fireEvent.press(screen.getByText('Tạo FamilySpace mới'));
    expect(screen.getByLabelText('Cách gọi bạn')).toBeTruthy();
    await fireEvent.press(screen.getByText('Quay lại'));
    expect(screen.getByText('Bạn muốn bắt đầu thế nào?')).toBeTruthy();
    expect(spy).not.toHaveBeenCalled();
  });
});
