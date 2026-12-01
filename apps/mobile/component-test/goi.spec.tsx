// D-77, D-78: FamilySpace trong app phụ huynh: tab Gia đình hiện gói, sức chứa và license của từng con; nút dùng thử 10 ngày; màn license (cấp, chuyển, thu hồi, cooldown);
// màn "Cần gói"; ghép máy không còn phụ thuộc gói, chỉ giải thích khi máy chủ báo DEVICE_LIMIT.
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import GhepMay from '../src/app/(parent)/ghep-may';
import GiaDinh from '../src/app/(parent)/(tabs)/gia-dinh';
import CanGoi from '../src/app/(parent)/can-goi';
import License from '../src/app/(parent)/license';
import { MOCK_PAIR_CODE, createMockApi } from '../src/data/mock';
import type { Home, PlanTier } from '../src/data/types';
import { parentWithChild } from './helpers';

const mockUseApp = jest.fn();
const mockPush = jest.fn();
const mockBack = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock('@/state/app', () => ({ useApp: () => mockUseApp() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), back: mockBack, push: mockPush, canGoBack: () => true }),
  useLocalSearchParams: () => mockParams,
  useFocusEffect: (cb: () => void) => require('react').useEffect(cb, []),
}));

async function setup(plan: PlanTier, withPlanInContext: boolean) {
  const { api, home } = await parentWithChild({ plan });
  const space = withPlanInContext ? await api.mySpace() : null;
  mockUseApp.mockReturnValue({ api, home, refreshHome: async () => undefined, plan: space, refreshPlan: async () => undefined });
  return { api, home };
}

beforeEach(() => {
  mockPush.mockClear();
  mockBack.mockClear();
  mockParams = {};
});

describe('Tab Gia đình theo gói (D-77)', () => {
  it('TRIAL: hiện gói, sức chứa, license của con (chưa có) và lối vào quản lý license; nút ghép máy mở bình thường', async () => {
    const { home } = await setup('TRIAL', true);
    await render(<GiaDinh />);
    expect(screen.getByText('Gói: Dùng thử')).toBeTruthy();
    expect(screen.getByText('Con: 1/3. Người lớn theo dõi: 0/2.')).toBeTruthy();
    expect(screen.getByText('Chưa có license (quyền miễn phí).')).toBeTruthy();
    await fireEvent.press(screen.getByText('Quản lý license'));
    expect(mockPush).toHaveBeenCalledWith('/(parent)/license');
    await fireEvent.press(screen.getByText('Ghép máy của con'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/(parent)/ghep-may', params: { childId: home!.children[0].id } });
  });

  it('FREE: nói rõ lập được bảng lịch cơ bản; ghép máy không bị khóa theo gói; có nút Dùng thử 10 ngày dẫn tới màn "Cần gói"', async () => {
    await setup('FREE', true);
    await render(<GiaDinh />);
    expect(screen.getByText('Gói: Miễn phí')).toBeTruthy();
    expect(screen.getByText('Bạn lập, chỉnh tay và đồng bộ một bảng lịch cơ bản cho con.')).toBeTruthy();
    expect(screen.getByText('Ghép máy của con')).toBeTruthy();
    expect(screen.queryByText(/cần gói/)).toBeNull();
    await fireEvent.press(screen.getByText('Dùng thử 10 ngày'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/(parent)/can-goi', params: { rule: 'FS-CAP.child' } });
  });

  it('không có nút Dùng thử khi gói không phải FREE hoặc hộ đã dùng thử', async () => {
    await setup('TRIAL', true);
    const view = await render(<GiaDinh />);
    expect(screen.queryByText(/^Dùng thử \d+ ngày$/)).toBeNull();
    view.unmount();
    await setup('SUBSCRIBED', true);
    await render(<GiaDinh />);
    expect(screen.getByText('Gói: Trả phí')).toBeTruthy();
    expect(screen.queryByText(/^Dùng thử \d+ ngày$/)).toBeNull();
  });

  it('chưa nạp được gói (null): không đoán, không hiện thẻ gói, vẫn ghép máy được', async () => {
    await setup('TRIAL', false);
    await render(<GiaDinh />);
    expect(screen.queryByText(/^Gói:/)).toBeNull();
    expect(screen.getByText('Ghép máy của con')).toBeTruthy();
  });
});

describe('Màn license (D-77, LIC-02, LIC-03)', () => {
  async function twoKids() {
    const { api, home } = await parentWithChild({ plan: 'SUBSCRIBED' });
    await api.childCreate({ householdId: home!.householdId, callName: 'Na', grade: 5, hasDevice: false });
    return api;
  }
  async function show(api: Awaited<ReturnType<typeof twoKids>>) {
    const live = { current: await api.mySpace() };
    const refreshPlan = jest.fn(async () => { live.current = await api.mySpace(); });
    mockUseApp.mockImplementation(() => ({ api, home: homeOf, plan: live.current, refreshPlan }));
    return { live, refreshPlan };
  }
  let homeOf: Home = null;

  it('cấp license từ kho cho con (không chờ); chuyển lần đầu được ngay; sau khi chuyển thì nút chuyển khóa và ghi ngày được chuyển lại (D-82)', async () => {
    const api = await twoKids();
    homeOf = await api.getHome();
    const { refreshPlan } = await show(api);
    const view = await render(<License />);
    expect(screen.getByText('License chưa cấp cho con: 3')).toBeTruthy();
    await fireEvent.press(screen.getByText('Cấp license cho Bin'));
    await waitFor(() => expect(refreshPlan).toHaveBeenCalled());
    view.unmount();
    const again = await show(api);
    const v2 = await render(<License />);
    expect(await screen.findByText(/^Có license trả phí, hết hạn/)).toBeTruthy();
    expect(screen.queryByText(/^Chuyển lại được sau/)).toBeNull();
    expect(screen.getByText('License chưa cấp cho con: 2')).toBeTruthy();
    await fireEvent.press(screen.getByText('Chuyển license sang Na'));
    await waitFor(() => expect(again.refreshPlan).toHaveBeenCalled());
    v2.unmount();
    await show(api);
    await render(<License />);
    expect(await screen.findByText(/^Chuyển lại được sau \d\d\/\d\d\/\d{4}\.$/)).toBeTruthy();
    const move = screen.getByText('Chuyển license sang Bin');
    expect(move.props.accessibilityState?.disabled ?? move.parent?.props.accessibilityState?.disabled).toBeTruthy();
  });


  it('trả license về kho: con về quyền miễn phí; lỗi từ máy chủ hiện bằng lời tiếng Việt, không popup', async () => {
    const api = await twoKids();
    homeOf = await api.getHome();
    const sp = await api.mySpace();
    const lic = sp.licenses.find((l) => l.kind === 'CHILD')!;
    await api.licenseAssign(lic.id, sp.children[0].childId);
    const { refreshPlan } = await show(api);
    await render(<License />);
    await fireEvent.press(screen.getByText('Trả license về kho'));
    await waitFor(() => expect(refreshPlan).toHaveBeenCalled());
    expect((await api.mySpace()).children[0].tier).toBe('FREE');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('chưa nạp được gói: báo thử lại sau, không có nút nào', async () => {
    mockUseApp.mockReturnValue({ api: {}, home: null, plan: null, refreshPlan: async () => undefined });
    await render(<License />);
    expect(screen.getByText(/Chưa đọc được thông tin gói/)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Màn ghép máy và màn "Cần gói"', () => {
  it('gói FREE vẫn thấy ô nhập mã ghép máy (D-77: ghép máy không phụ thuộc gói)', async () => {
    await setup('FREE', true);
    await render(<GhepMay />);
    expect(screen.getByLabelText(/Mã trên máy con/)).toBeTruthy();
  });

  it('máy chủ báo DEVICE_LIMIT (con đã đủ máy) thì chuyển sang màn giải thích (không lỗi đỏ, không đòi PIN, không mời dùng thử)', async () => {
    const { api, home } = await setup('SUBSCRIBED', false);
    jest.spyOn(api, 'pairConfirm').mockRejectedValue(Object.assign(new Error('DEVICE_LIMIT'), { message: 'DEVICE_LIMIT', details: 'DEV-01', hint: 'Con này đã ghép đủ 2 máy.' }));
    mockParams = { childId: home!.children[0].id };
    await render(<GhepMay />);
    await fireEvent.changeText(screen.getByLabelText(/Mã trên máy con/), '123456');
    await fireEvent.press(screen.getByText('Ghép máy'));
    await waitFor(() => expect(screen.getByText('Con đã ghép đủ máy')).toBeTruthy());
    expect(screen.getByText(/tối đa 2 máy/)).toBeTruthy();
    expect(screen.queryByText(/Đặt PIN/)).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it.each([
    ['FS-CAP.child', 'Gia đình đã đủ số con của gói'],
    ['DEV-01', 'Con đã ghép đủ máy'],
    ['ma-la', 'Cần gói trả phí'],
    [undefined, 'Cần gói trả phí'],
  ])('màn can-goi với quy tắc %s: tiêu đề "%s", có lời về thanh toán', async (rule, title) => {
    mockParams = rule ? { rule } : {};
    mockUseApp.mockReturnValue({ api: {}, plan: null, refreshPlan: async () => undefined });
    await render(<CanGoi />);
    expect(screen.getByText(title)).toBeTruthy();
    expect(screen.getByText(/chưa có thanh toán/)).toBeTruthy();
  });
});

describe('Dùng thử trên màn "Cần gói" (D-78)', () => {
  it('FREE chưa dùng thử: có nút "Dùng thử 10 ngày"; bấm thì gọi trialStart, nạp lại gói rồi quay lại; không hiện lỗi', async () => {
    const { api } = await setup('FREE', true);
    const spy = jest.spyOn(api, 'trialStart');
    const refreshPlan = jest.fn(async () => undefined);
    mockParams = { rule: 'FS-CAP.child' };
    mockUseApp.mockReturnValue({ api, plan: await api.mySpace(), refreshPlan });
    await render(<CanGoi />);
    expect(screen.getByText(/được thêm tối đa 3 con và cấp license cho 1 con/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Dùng thử 10 ngày'));
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    expect(spy).toHaveBeenCalledTimes(1);
    expect(refreshPlan).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
    expect((await api.mySpace()).tier).toBe('TRIAL');
  });

  it('máy hoặc email đã dùng thử (TRIAL_USED): hiện lời tiếng Việt của máy chủ, không quay lại, không đổi gói', async () => {
    const api = createMockApi({ latencyMs: 0, termsAccepted: true, plan: 'FREE', trialClaimed: true });
    await api.auth.sendEmailOtp('test.gia@example.com');
    await api.auth.verifyEmailOtp('test.gia@example.com', '123456');
    await api.familyCreate('chị Lan');
    mockUseApp.mockReturnValue({ api, plan: await api.mySpace(), refreshPlan: async () => undefined });
    await render(<CanGoi />);
    await fireEvent.press(screen.getByText('Dùng thử 10 ngày'));
    await waitFor(() => expect(screen.getByText('Máy này hoặc email này đã dùng thử rồi.')).toBeTruthy());
    expect(mockBack).not.toHaveBeenCalled();
    expect((await api.mySpace()).tier).toBe('FREE');
  });

  it('không mời dùng thử khi: lý do là hết số máy, gói không phải FREE, hộ đã dùng thử, hoặc chưa biết gói', async () => {
    const free = createMockApi({ latencyMs: 0, termsAccepted: true, plan: 'FREE' });
    await free.auth.sendEmailOtp('a@b.vn');
    await free.auth.verifyEmailOtp('a@b.vn', '123456');
    const freePlan = await free.mySpace();
    const cases: Array<[Record<string, string>, unknown]> = [
      [{ rule: 'DEV-01' }, freePlan],
      [{}, { ...freePlan, tier: 'TRIAL', trialAvailable: false }],
      [{}, { ...freePlan, trialAvailable: false }],
      [{}, null],
    ];
    for (const [params, plan] of cases) {
      mockParams = params;
      mockUseApp.mockReturnValue({ api: free, plan, refreshPlan: async () => undefined });
      const view = await render(<CanGoi />);
      expect(screen.queryByText(/^Dùng thử \d+ ngày$/)).toBeNull();
      view.unmount();
    }
  });
});
