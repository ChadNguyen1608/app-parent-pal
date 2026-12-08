// Tên tab trên web có thêm ký tự giữ chỗ "⏷" (biểu tượng chưa đặt), nên so khớp phần cuối tên.
// Luồng phụ huynh (EXPO_PUBLIC_API_MOCK=1: OTP và mã ghép đều 123456).
// FamilySpace (D-77): mock mặc định TRIAL; ?plan=SUBSCRIBED|FREE|TRIAL trên URL chọn gói. Ghép máy không còn phụ thuộc gói.
import { expect, test, type Page } from '@playwright/test';

const shot = (page: Page, name: string) => expect(page).toHaveScreenshot(`${name}.png`);

/** D-76: sau đăng nhập lần đầu là màn thỏa thuận; bấm Đồng ý mới sang bước tạo gia đình. */
async function dongYThoaThuan(page: Page) {
  await expect(page.getByRole('heading', { name: 'Thỏa thuận sử dụng' }).last()).toBeVisible();
  await page.getByRole('button', { name: 'Đồng ý', exact: true }).click();
}

async function dangNhap(page: Page, plan?: 'FREE' | 'TRIAL' | 'SUBSCRIBED') {
  await page.goto(plan ? `/?plan=${plan}` : '/');
  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await page.getByRole('textbox', { name: 'Mã 6 số' }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận' }).click();
  await dongYThoaThuan(page);
}

async function themCon(page: Page) {
  await page.getByRole('button', { name: 'Tạo FamilySpace mới' }).click();
  await page.getByRole('textbox', { name: 'Cách gọi bạn' }).fill('chị Lan');
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await page.getByRole('textbox', { name: 'Tên gọi của con' }).fill('Bin');
  await page.getByRole('textbox', { name: 'Lớp', exact: true }).fill('3');
  await page.getByRole('radio', { name: 'Có' }).click();
}

/** D-73: sau khi thêm con là vào app ngay (không còn màn đồng ý PA-02). */
async function vaoAppNgay(page: Page) {
  await expect(page.getByRole('heading', { name: 'Đồng ý sử dụng' })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: /Gia đình$/ })).toBeVisible();
}

async function vaoGhepMay(page: Page) {
  await dangNhap(page, 'SUBSCRIBED');
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await page.getByRole('button', { name: 'Ghép máy của con' }).click();
  await page.getByRole('button', { name: 'Dùng mã 6 số thay cho QR' }).filter({ visible: true }).click();   // D-80: mã 6 số là đường dự phòng
  await expect(page.getByRole('textbox', { name: /Mã trên máy con/ })).toBeVisible();
}

test('đăng nhập, làm quen, thêm con, ghép máy lần đầu với PIN (gói trả phí)', async ({ page }) => {
  await page.goto('/?plan=SUBSCRIBED');
  await expect(page.getByRole('heading', { name: 'Chào bạn' })).toBeVisible();
  await shot(page, 'pa01-dang-nhap-email');

  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await expect(page.getByRole('textbox', { name: 'Mã 6 số' })).toBeVisible();
  await shot(page, 'pa01-dang-nhap-ma');

  await page.getByRole('textbox', { name: 'Mã 6 số' }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận' }).click();
  await dongYThoaThuan(page);
  await expect(page.getByRole('heading', { name: 'Bạn muốn bắt đầu thế nào?' })).toBeVisible();   // D-85: màn chính hai lựa chọn
  await shot(page, 'pa04-man-chinh');
  await page.getByRole('button', { name: 'Tạo FamilySpace mới' }).click();
  await expect(page.getByRole('heading', { name: 'Mình gọi bạn là gì?' })).toBeVisible();

  await page.getByRole('textbox', { name: 'Cách gọi bạn' }).fill('chị Lan');
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await expect(page.getByRole('heading', { name: 'Thêm con' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Tên gọi của con' }).fill('Bin');
  await page.getByRole('textbox', { name: 'Lớp', exact: true }).fill('3');
  await page.getByRole('radio', { name: 'Có' }).click();
  await shot(page, 'pa04-them-con');

  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await expect(page.getByText('Bin', { exact: true })).toBeVisible();
  await expect(page.getByText(/Chưa ghép máy/)).toBeVisible();
  await shot(page, 'pa03-gia-dinh');

  // D-80: nút ghép mở màn QR (lần đầu chưa có PIN thì hỏi PIN); đường dự phòng là mã 6 số.
  await page.getByRole('button', { name: 'Ghép máy của con' }).click();
  await expect(page.getByRole('heading', { name: 'Ghép máy của Bin' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: /Đặt PIN/ })).toBeVisible();
  await page.getByRole('button', { name: 'Dùng mã 6 số thay cho QR' }).filter({ visible: true }).click();
  await page.getByRole('textbox', { name: /Mã trên máy con/ }).fill('123456');
  await page.getByRole('button', { name: 'Ghép máy' }).click();
  // PA-13: lần đầu máy chủ đòi PIN, mới hiện ô đặt PIN.
  await expect(page.getByRole('textbox', { name: /Đặt PIN/ })).toBeVisible();
  await shot(page, 'pa13-ghep-may-can-pin');

  // PIN dễ đoán bị từ chối.
  await page.getByRole('textbox', { name: /Đặt PIN/ }).fill('123456');
  await page.getByRole('textbox', { name: 'Nhập lại PIN' }).fill('123456');
  await page.getByRole('button', { name: 'Ghép máy' }).click();
  await expect(page.getByRole('textbox', { name: 'Nhập lại PIN' })).toBeVisible();
  await expect(page.getByText('Đã nhập mã đúng')).toHaveCount(0);

  await page.getByRole('textbox', { name: /Đặt PIN/ }).fill('482915');
  await page.getByRole('textbox', { name: 'Nhập lại PIN' }).fill('482915');
  await page.getByRole('button', { name: 'Ghép máy' }).click();
  await expect(page.getByRole('heading', { name: 'Đã nhập mã đúng' })).toBeVisible();
  await shot(page, 'pa13-da-nhap-ma-dung');
});

// PA-001 Trang chủ (HF-01): 6 ô theo sức chứa (UI-Q3), sao gói ở ô Owner và ô con (UI-Q4), bấm ô con mở trang của con.
test('Trang chủ (HF-01): lời chào theo cách gọi, 6 ô, sao gói, ô con mở trang của con; gói Free có ô khóa', async ({ page }) => {
  await dangNhap(page, 'SUBSCRIBED');
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await expect(page.getByRole('heading', { name: 'Chào chị Lan!' })).toBeVisible();
  await expect(page.getByText('Chọn con để xem dữ liệu riêng')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Xem trang của Bin' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mời Guardian' })).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Thêm con' })).toHaveCount(2);
  await expect(page.getByRole('button', { name: /Xem license của gia đình$/ })).toHaveCount(2);
  await expect(page.getByLabel(/đang khóa/)).toHaveCount(0);
  await shot(page, 'pa001-trang-chu');

  // Gỡ con (BE-04): hai bước xác nhận; thêm lại từ ô Thêm (BE-05).
  await page.getByRole('button', { name: 'Gỡ Bin khỏi gia đình' }).click();
  await expect(page.getByText(/Hồ sơ, cài đặt và lịch của con vẫn được giữ/)).toBeVisible();
  await page.getByRole('button', { name: 'Gỡ Bin', exact: true }).click();
  await page.getByRole('button', { name: 'Tôi chắc chắn, gỡ Bin' }).click();
  // Bin là con duy nhất: gỡ xong app về bước Thêm con, có nút thêm lại (giữ hồ sơ).
  await expect(page.getByRole('heading', { name: 'Thêm con' }).last()).toBeVisible();
  await page.getByRole('button', { name: 'Thêm lại Bin' }).click();
  await expect(page.getByRole('button', { name: 'Xem trang của Bin' })).toBeVisible();

  await page.getByRole('button', { name: /^Bin đang dùng bản Free/ }).click();
  await expect(page.getByRole('heading', { name: 'License của gia đình' }).last()).toBeVisible();
  await page.goBack();
  await page.getByRole('button', { name: 'Xem trang của Bin' }).click();
  await expect(page.getByRole('heading', { name: 'Bin', exact: true })).toBeVisible();
});

// PA-003 trang của con (HF-02): ba tab; lịch, tiến độ, đề xuất từ Api (BE-01..BE-03), bản giả lập có lịch mẫu và một đề xuất mẫu.
test('trang của con (HF-02): Tổng quan Đã xong x/y, 6 ô, Lịch hôm nay và Xong của bố mẹ, Đề xuất Duyệt; hàng chờ ở Kế hoạch', async ({ page }) => {
  await dangNhap(page, 'SUBSCRIBED');
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('button', { name: 'Xem trang của Bin' }).click();
  await expect(page.getByRole('heading', { name: 'Bin', exact: true })).toBeVisible();
  await expect(page.getByText('Lớp 3')).toBeVisible();
  await expect(page.getByText('Chuyển con: Bin')).toBeVisible();
  await expect(page.getByText('Đã xong 0/4')).toBeVisible();
  await expect(page.getByText('Khám phá cùng Bin')).toBeVisible();
  for (const o of ['Mục tiêu', 'Kế hoạch', 'Báo cáo', 'Sức khỏe', 'Kỹ năng', 'Học tập']) await expect(page.getByRole('button', { name: o, exact: true })).toBeVisible();
  await shot(page, 'pa003-tong-quan');

  await page.getByRole('button', { name: 'Kỹ năng', exact: true }).click();
  await expect(page.getByText(/Tính năng này đang được làm/).last()).toBeVisible();
  await page.goBack();

  // Hàng chờ chung ở Kế hoạch (UI-Q5).
  await page.getByRole('button', { name: 'Kế hoạch', exact: true }).click();
  await expect(page.getByText('Mong muốn khác · Bin')).toBeVisible();
  await page.goBack();

  // Lịch hôm nay: khối "Bố mẹ xác nhận" Owner bấm Xong, tiến độ tăng.
  await page.getByRole('tab', { name: 'Lịch' }).click();
  await expect(page.getByText('Đọc sách')).toBeVisible();
  await expect(page.getByText('20:00')).toBeVisible();
  await shot(page, 'pa003-lich');
  await page.getByRole('button', { name: 'Đánh dấu Xong: Bố mẹ ký sổ' }).click();
  await expect(page.getByRole('button', { name: 'Hoàn tác: Bố mẹ ký sổ' })).toBeVisible();
  await page.getByRole('tab', { name: 'Tổng quan' }).click();
  await expect(page.getByText('Đã xong 1/4')).toBeVisible();

  await page.getByRole('tab', { name: /^Đề xuất/ }).click();
  await expect(page.getByText('Con ghi: Con muốn đọc sách lúc 20:30 thay vì 20:00.')).toBeVisible();
  await expect(page.getByText('Chờ duyệt')).toBeVisible();
  await shot(page, 'pa003-de-xuat');
  await page.getByRole('textbox', { name: 'Lời nhắn cho con (không bắt buộc)' }).fill('Được con nhé');
  await page.getByRole('button', { name: 'Duyệt', exact: true }).click();
  await expect(page.getByText('Đã duyệt', { exact: true })).toBeVisible();
  await expect(page.getByText('Lời nhắn: Được con nhé')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Duyệt', exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: 'Quay lại Trang chủ' }).click();
  await expect(page.getByRole('heading', { name: 'Chào chị Lan!' })).toBeVisible();
});

test('Trang chủ gói Free: ô Child 2, Child 3, Guardian 2 khóa', async ({ page }) => {
  await dangNhap(page, 'FREE');
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await expect(page.getByLabel(/^Ô (Child 2|Child 3|Guardian 2) đang khóa/)).toHaveCount(3);
});

test('nhánh lỗi: email sai, mã đăng nhập sai', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('khong-phai-email');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await expect(page.getByText(/email/i).first()).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Mã 6 số' })).toHaveCount(0);

  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await page.getByRole('textbox', { name: 'Mã 6 số' }).fill('000000');
  await page.getByRole('button', { name: 'Xác nhận' }).click();
  await expect(page.getByRole('alert')).toContainText('Mã không đúng hoặc đã hết hạn');
  await expect(page.getByRole('heading', { name: 'Chào bạn' })).toBeVisible();
});

test('thỏa thuận lúc đăng ký (D-76): hiện ngay sau đăng nhập lần đầu, chưa Đồng ý thì không tạo gia đình; Đồng ý mới sang bước tạo gia đình', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await page.getByRole('textbox', { name: 'Mã 6 số' }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận' }).click();
  await expect(page.getByRole('heading', { name: 'Thỏa thuận sử dụng' }).last()).toBeVisible();
  await expect(page.getByText(/Trong quá trình sử dụng dịch vụ, chúng tôi ghi lại thông tin liên quan đến trẻ/)).toBeVisible();
  await expect(page.getByText('BẢN NHÁP, người soạn: AI, chờ luật sư duyệt')).toBeVisible();
  // Chưa Đồng ý: không có bước tạo gia đình, không có thanh tab.
  await expect(page.getByRole('heading', { name: 'Mình gọi bạn là gì?' })).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'Cách gọi bạn' })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: /Gia đình$/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Đồng ý', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bạn muốn bắt đầu thế nào?' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Thỏa thuận sử dụng' })).toHaveCount(0);
});

test('thỏa thuận (D-76): không đồng ý thì không đi tiếp, chỉ đăng xuất về màn đăng nhập; đăng nhập lại vẫn bị hỏi', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await page.getByRole('textbox', { name: 'Mã 6 số' }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận' }).click();
  await expect(page.getByRole('heading', { name: 'Thỏa thuận sử dụng' }).last()).toBeVisible();
  await page.getByRole('button', { name: 'Không đồng ý, đăng xuất' }).click();
  await expect(page.getByRole('heading', { name: 'Chào bạn' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mình gọi bạn là gì?' })).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await page.getByRole('textbox', { name: 'Mã 6 số' }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận' }).click();
  await expect(page.getByRole('heading', { name: 'Thỏa thuận sử dụng' }).last()).toBeVisible();
});

test('tham gia FamilySpace (D-86): nhập tên và mã mời 6 số, vào với vai Guardian; không có tab AI Trợ lý, không quản lý gói, PIN', async ({ page }) => {
  await dangNhap(page);
  await page.getByRole('button', { name: 'Tham gia FamilySpace đã có' }).click();
  await expect(page.getByRole('heading', { name: 'Tham gia FamilySpace đã có' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Cách gọi bạn' }).fill('anh Minh');
  await page.getByRole('button', { name: 'Dùng mã 6 số thay cho QR' }).click();
  await page.getByRole('textbox', { name: 'Mã mời 6 số' }).fill('000000');
  await page.getByRole('button', { name: 'Tham gia', exact: true }).click();
  await expect(page.getByText(/Mã mời không đúng hoặc đã hết hạn/)).toBeVisible();
  await page.getByRole('textbox', { name: 'Mã mời 6 số' }).fill('246810');
  await page.getByRole('button', { name: 'Tham gia', exact: true }).click();
  // Trang chủ của Guardian: không có sao gói, không có nút gỡ (D-86, UI-Q4).
  await expect(page.getByRole('heading', { name: 'Chào anh Minh!' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Xem license của gia đình/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /khỏi gia đình$/ })).toHaveCount(0);
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await expect(page.getByText(/Bạn là Guardian của gia đình này/).filter({ visible: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: /AI Trợ lý$/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /PIN/ }).filter({ visible: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Thông báo của con/ }).filter({ visible: true }).first()).toBeVisible();
});

test('mời Guardian (D-86): Owner mở Người lớn trong gia đình, Mời Guardian hiện QR, đổi sang mã 6 số, hủy lời mời', async ({ page }) => {
  await dangNhap(page, 'SUBSCRIBED');
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await page.getByRole('button', { name: 'Người lớn trong gia đình' }).filter({ visible: true }).click();
  await expect(page.getByText('Gia đình chưa có Guardian.').filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Mời Guardian' }).filter({ visible: true }).click();
  await expect(page.getByLabel('Mã QR mời Guardian').filter({ visible: true })).toBeVisible();
  await expect(page.getByText(/^Mã hết hạn lúc \d\d:\d\d\.$/).filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Dùng mã 6 số thay cho QR' }).filter({ visible: true }).click();
  await expect(page.getByText('246810').filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Hủy lời mời' }).filter({ visible: true }).click();
  await expect(page.getByText('246810').filter({ visible: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Mời Guardian' }).filter({ visible: true })).toBeVisible();
});

test('đăng nhập (D-85): báo mã dùng được 10 phút, nút gửi lại mã chờ 60 giây', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await expect(page.getByText(/Mã dùng được trong 10 phút/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Gửi lại mã sau \d+ giây/ })).toBeDisabled();
});

test('nhánh lỗi: thiếu tên gọi, thiếu lớp hoặc tuổi, chưa chọn máy riêng', async ({ page }) => {
  await dangNhap(page);
  await page.getByRole('button', { name: 'Tạo FamilySpace mới' }).click();
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await expect(page.getByRole('heading', { name: 'Mình gọi bạn là gì?' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Cách gọi bạn' }).fill('chị Lan');
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await page.getByRole('button', { name: 'Lưu' }).click();
  await expect(page.getByRole('heading', { name: 'Thêm con' })).toBeVisible();
  await expect(page.getByText('Bạn chọn một đáp án nhé.')).toBeVisible();
});

test('nhánh lỗi: mã ghép sai báo một câu chung (sau khi đặt PIN lần đầu)', async ({ page }) => {
  await vaoGhepMay(page);
  await page.getByRole('textbox', { name: /Mã trên máy con/ }).fill('999999');
  await page.getByRole('button', { name: 'Ghép máy' }).click();
  // Lần đầu máy chủ kiểm PIN trước mã: hiện ô đặt PIN, chưa tính là sai mã.
  await expect(page.getByRole('textbox', { name: /Đặt PIN/ })).toBeVisible();
  await page.getByRole('textbox', { name: /Đặt PIN/ }).fill('482915');
  await page.getByRole('textbox', { name: 'Nhập lại PIN' }).fill('482915');
  await page.getByRole('button', { name: 'Ghép máy' }).click();
  await expect(page.getByText('Mã không đúng hoặc đã hết hạn.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Đã nhập mã đúng' })).toHaveCount(0);
});

// PA-22: Pal tư vấn (D-69) ở chế độ giả lập. Không chụp ảnh so sánh: không thêm ảnh chuẩn mới.
test('Trò chuyện với Pal: lời giới thiệu, hỏi một câu, lượt giảm; câu nguy cấp ra số hỗ trợ và không trừ lượt', async ({ page }) => {
  await dangNhap(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await page.getByRole('tab', { name: /AI Trợ lý$/ }).click();
  await expect(page.getByRole('heading', { name: 'Trò chuyện với Pal' })).toBeVisible();
  await expect(page.getByText(/không phải tư vấn tâm lý và không thay thế việc khám bệnh/)).toBeVisible();
  await expect(page.getByText('Hôm nay bạn còn 20 lượt hỏi Pal.')).toBeVisible();

  await page.getByRole('textbox', { name: 'Nhắn cho Pal' }).fill('Con mình hay quấy vào buổi tối');
  await page.getByRole('button', { name: 'Gửi' }).click();
  await expect(page.getByText('Con mình hay quấy vào buổi tối')).toBeVisible();
  await expect(page.getByText(/Mình nghe chị/)).toBeVisible();
  await expect(page.getByText('Hôm nay bạn còn 19 lượt hỏi Pal.')).toBeVisible();

  await page.getByRole('textbox', { name: 'Nhắn cho Pal' }).fill('Mình muốn chết');
  await page.getByRole('button', { name: 'Gửi' }).click();
  await expect(page.getByText(/gọi 115 \(cấp cứu\)/).last()).toBeVisible();
  await expect(page.getByText('Hôm nay bạn còn 19 lượt hỏi Pal.')).toBeVisible();
});

// D-77: tab Gia đình hiện gói, sức chứa, license của từng con; màn license cấp/chuyển/thu hồi; dùng thử 10 ngày. Không chụp ảnh (không thêm ảnh chuẩn).
async function giaDinhVoiGoi(page: Page, plan?: 'FREE' | 'TRIAL' | 'SUBSCRIBED', query = '') {
  await page.goto(`/?plan=${plan ?? 'TRIAL'}${query}`);
  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await page.getByRole('textbox', { name: 'Mã 6 số' }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận' }).click();
  await dongYThoaThuan(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await expect(page.getByText('Bin', { exact: true })).toBeVisible();
}

test('gói dùng thử (mặc định): hiện gói, sức chứa và license của con; ghép máy mở bình thường', async ({ page }) => {
  await giaDinhVoiGoi(page);
  await expect(page.getByText('Gói: Dùng thử')).toBeVisible();
  await expect(page.getByText('Con: 1/3. Người lớn theo dõi: 0/2.')).toBeVisible();
  await expect(page.getByText('Chưa có license (quyền miễn phí).')).toBeVisible();
  await page.getByRole('button', { name: 'Ghép máy của con', exact: true }).click();
  await page.getByRole('button', { name: 'Dùng mã 6 số thay cho QR' }).filter({ visible: true }).click();
  await expect(page.getByRole('textbox', { name: /Mã trên máy con/ })).toBeVisible();
  await page.getByRole('textbox', { name: /Mã trên máy con/ }).fill('123456');
  await page.getByRole('button', { name: 'Ghép máy', exact: true }).click();
  await page.getByRole('textbox', { name: /Đặt PIN/ }).fill('482915');
  await page.getByRole('textbox', { name: 'Nhập lại PIN' }).fill('482915');
  await page.getByRole('button', { name: 'Ghép máy', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Đã nhập mã đúng' })).toBeVisible();
});

test('gói miễn phí: lập được bảng lịch cơ bản, ghép máy không bị khóa; bấm Dùng thử 10 ngày thì được mời, bấm tiếp vào gói dùng thử', async ({ page }) => {
  await giaDinhVoiGoi(page, 'FREE');
  await expect(page.getByText('Gói: Miễn phí')).toBeVisible();
  await expect(page.getByText('Bạn lập, chỉnh tay và đồng bộ một bảng lịch cơ bản cho con.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ghép máy của con', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Dùng thử 10 ngày' }).click();
  await expect(page.getByRole('heading', { name: 'Gia đình đã đủ số con của gói' })).toBeVisible();
  await page.getByRole('button', { name: 'Dùng thử 10 ngày' }).filter({ visible: true }).click();
  await expect(page.getByText('Gói: Dùng thử')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Dùng thử \d+ ngày$/ })).toHaveCount(0);
});

test('dùng thử: máy hoặc email đã dùng thử -> lời từ chối tiếng Việt, vẫn gói miễn phí', async ({ page }) => {
  await page.goto('/?plan=FREE&trial=used');
  await page.getByRole('textbox', { name: 'Email của bạn' }).fill('test.gia@example.com');
  await page.getByRole('button', { name: 'Gửi mã cho mình' }).click();
  await page.getByRole('textbox', { name: 'Mã 6 số' }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận' }).click();
  await dongYThoaThuan(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await page.getByRole('button', { name: 'Dùng thử 10 ngày' }).click();
  // Tab Gia đình vẫn nằm trong DOM (ẩn) khi màn Cần gói mở: chỉ bấm nút đang hiện.
  await expect(page.getByRole('heading', { name: 'Gia đình đã đủ số con của gói' })).toBeVisible();
  await page.getByRole('button', { name: 'Dùng thử 10 ngày' }).filter({ visible: true }).click();
  await expect(page.getByText('Máy này hoặc email này đã dùng thử rồi.')).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page.getByText('Gói: Miễn phí')).toBeVisible();
});

test('license (gói trả phí): cấp license từ kho cho con (không chờ), nút chuyển/ trả về kho hiện; trả về kho thì con về quyền miễn phí', async ({ page }) => {
  await giaDinhVoiGoi(page, 'SUBSCRIBED');
  await expect(page.getByText('Gói: Trả phí').filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Quản lý license' }).filter({ visible: true }).click();
  await expect(page.getByText('License chưa cấp cho con: 3').filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Cấp license cho Bin' }).filter({ visible: true }).click();
  await expect(page.getByText(/^Có license trả phí, hết hạn/).filter({ visible: true })).toBeVisible();
  await expect(page.getByText(/^Chuyển lại được sau/).filter({ visible: true })).toHaveCount(0);   // D-82: cấp lần đầu không đặt mốc
  await expect(page.getByText('License chưa cấp cho con: 2').filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Trả license về kho' }).filter({ visible: true }).click();
  await expect(page.getByText('Chưa có license (quyền miễn phí).').filter({ visible: true })).toBeVisible();
  await expect(page.getByText('License chưa cấp cho con: 3').filter({ visible: true })).toBeVisible();
});

test('đồng ý mặc định (D-73): thêm con là vào app ngay; Cài đặt dữ liệu tắt/bật từng mục; PA-32 tuyên bố và điều khoản', async ({ page }) => {
  await dangNhap(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  // Không có màn đồng ý: thẳng vào khung chính.
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Cá nhân$/ }).click();
  await page.getByRole('button', { name: 'Cài đặt dữ liệu' }).click();
  await expect(page.getByRole('switch', { name: 'Lưu thông tin sức khỏe của con' })).toBeChecked();
  await expect(page.getByRole('switch', { name: 'Cho con báo bố mẹ ngay' })).toBeChecked();
  await expect(page.getByRole('switch', { name: 'Trò chuyện AI trên máy con' })).not.toBeChecked();
  await shot(page, 'cai-dat-du-lieu');

  // Tắt một mục: hỏi trước, rồi rút; mục kia không đổi. Bật lại là đồng ý lại.
  await page.getByRole('switch', { name: 'Cho con báo bố mẹ ngay' }).click();
  await expect(page.getByText(/dữ liệu cũ của mục này được ẩn ngay/)).toBeVisible();
  await page.getByRole('button', { name: 'Tắt', exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Cho con báo bố mẹ ngay' })).not.toBeChecked();
  await expect(page.getByRole('switch', { name: 'Lưu thông tin sức khỏe của con' })).toBeChecked();
  await page.getByRole('switch', { name: 'Cho con báo bố mẹ ngay' }).click();
  await expect(page.getByRole('switch', { name: 'Cho con báo bố mẹ ngay' })).toBeChecked();
  await page.getByRole('switch', { name: 'Trò chuyện AI trên máy con' }).click();
  await expect(page.getByRole('switch', { name: 'Trò chuyện AI trên máy con' })).toBeChecked();

  // PA-32: tuyên bố nguyên văn, ghi chú chờ duyệt, nút Đồng ý, khung cuộn điều khoản nháp.
  await page.goBack();
  await page.getByRole('button', { name: 'Quyền riêng tư và điều khoản' }).click();
  await expect(page.getByText(/Trong quá trình sử dụng dịch vụ, chúng tôi ghi lại thông tin liên quan đến trẻ/)).toBeVisible();
  await expect(page.getByText('Câu chữ chờ duyệt.')).toBeVisible();
  await expect(page.getByText('BẢN NHÁP, người soạn: AI, chờ luật sư duyệt')).toBeVisible();
  await expect(page.getByRole('switch')).toHaveCount(0);
  await shot(page, 'pa32-quyen-rieng-tu');
  await page.getByRole('button', { name: 'Đồng ý', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Cài đặt dữ liệu' })).toBeVisible();
});

test('sức khỏe của con (D-66, D-73): vào là thấy danh sách, thêm ghi chú có nguồn, sửa, tắt, xóa; tắt lưu ở Cài đặt dữ liệu thì chỉ đường tới đó', async ({ page }) => {
  await dangNhap(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page); // MD-SUCKHOE đã ghi mặc định, không hỏi đồng ý
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await page.getByRole('button', { name: 'Sức khỏe của Bin' }).click();
  await expect(page.getByRole('button', { name: 'Đồng ý lưu thông tin sức khỏe' })).toHaveCount(0);
  await expect(page.getByText('Chưa có ghi chú nào.')).toBeVisible();

  await page.getByRole('button', { name: 'Thêm ghi chú' }).click();
  await page.getByRole('radio', { name: 'Dị ứng' }).click();
  await page.getByRole('button', { name: 'Lưu' }).click(); // nội dung trống
  await expect(page.getByText(/Bạn nhập nội dung ghi chú nhé/)).toBeVisible();
  await page.getByRole('textbox', { name: 'Nội dung' }).fill('Dị ứng tôm');
  await page.getByRole('textbox', { name: 'Nguồn (không bắt buộc)' }).fill('theo giấy khám');
  await page.getByRole('button', { name: 'Lưu' }).click();
  await expect(page.getByText('Dị ứng tôm', { exact: true })).toBeVisible();
  await expect(page.getByText(/chị Lan \(người quản lý chính\) khai, \d{2}\/\d{2}\/\d{4}/)).toBeVisible();
  await expect(page.getByText('Nguồn: theo giấy khám')).toBeVisible();
  await shot(page, 'pa06-suc-khoe-danh-sach');

  await page.getByRole('button', { name: 'Sửa' }).click();
  await page.getByRole('textbox', { name: 'Nội dung' }).fill('Dị ứng tôm và cua');
  await page.getByRole('button', { name: 'Lưu' }).click();
  await expect(page.getByText('Dị ứng tôm và cua', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tắt', exact: true }).click();
  await expect(page.getByText('Dị ứng · đang tắt')).toBeVisible();
  await page.getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect(page.getByText(/Xóa ghi chú này\? Không khôi phục được/)).toBeVisible();
  await page.getByRole('button', { name: 'Xóa', exact: true }).last().click();
  await expect(page.getByText('Chưa có ghi chú nào.')).toBeVisible();

  // Tắt lưu sức khỏe ở Cài đặt dữ liệu thì vào lại màn này chỉ thấy đường tới Cài đặt (không có nút đồng ý).
  await page.goBack();
  await page.getByRole('tab', { name: /Cá nhân$/ }).click();
  await page.getByRole('button', { name: 'Cài đặt dữ liệu' }).click();
  await page.getByRole('switch', { name: 'Lưu thông tin sức khỏe của con' }).click();
  await page.getByRole('button', { name: 'Tắt', exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Lưu thông tin sức khỏe của con' })).not.toBeChecked();
  await page.goBack();
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await page.getByRole('button', { name: 'Sức khỏe của Bin' }).click();
  await expect(page.getByRole('button', { name: 'Mở cài đặt dữ liệu' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thêm ghi chú' })).toHaveCount(0);
});

test('báo của con (D-67, D-73): MD-CONBAO bật mặc định nên thấy danh sách báo và đánh dấu đã xem', async ({ page }) => {
  await dangNhap(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  // Mock tạo sẵn một báo mẫu khi bật MD-CONBAO (hai app giả lập không thấy nhau).
  await page.getByRole('button', { name: 'Thông báo của con (1 chưa xem)' }).click();
  await expect(page.getByText('Bin: Con thấy không khỏe')).toBeVisible();
  await expect(page.getByText(/Chưa xem/)).toBeVisible();
  await shot(page, 'pa15-thong-bao-con');
  await page.getByRole('button', { name: 'Đánh dấu đã xem' }).click();
  await expect(page.getByText(/· Đã xem/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Đánh dấu đã xem' })).toHaveCount(0);
});

test('tắt MD-CONBAO ở Cài đặt dữ liệu: tab Gia đình không còn lối vào Thông báo của con', async ({ page }) => {
  await dangNhap(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await expect(page.getByRole('button', { name: /Thông báo của con/ })).toBeVisible();
  await page.getByRole('tab', { name: /Cá nhân$/ }).click();
  await page.getByRole('button', { name: 'Cài đặt dữ liệu' }).click();
  await page.getByRole('switch', { name: 'Cho con báo bố mẹ ngay' }).click();
  await page.getByRole('button', { name: 'Tắt', exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Cho con báo bố mẹ ngay' })).not.toBeChecked();
  await page.goBack();
  await page.getByRole('tab', { name: /Gia đình$/ }).click();
  await expect(page.getByRole('button', { name: 'Sức khỏe của Bin' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Thông báo của con/ })).toHaveCount(0);
});

test('xóa dữ liệu một con (từ Cài đặt dữ liệu): gõ XÓA, hai lần xác nhận theo máy chủ, hồ sơ bị ẩn', async ({ page }) => {
  await dangNhap(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Cá nhân$/ }).click();
  await page.getByRole('button', { name: 'Cài đặt dữ liệu' }).click();
  await page.getByRole('button', { name: 'Xóa dữ liệu của Bin' }).click();
  await expect(page.getByRole('heading', { name: 'Xóa tài khoản' }).last()).toBeVisible();
  await shot(page, 'pa35-xoa');

  // Chưa gõ XÓA thì chưa qua lần 1.
  await page.getByRole('button', { name: 'Xác nhận lần 1' }).click();
  await expect(page.getByText(/Bạn gõ XÓA/)).toBeVisible();
  await page.getByRole('textbox', { name: 'Gõ XÓA để xác nhận' }).fill('XÓA');
  await page.getByRole('button', { name: 'Xác nhận lần 1' }).click();
  await expect(page.getByRole('heading', { name: 'Xác nhận lần hai' })).toBeVisible();
  await expect(page.getByText(/Rút đồng ý: .*Phần cốt lõi/)).toBeVisible();
  await expect(page.getByText(/chưa bị xóa hẳn ngay/)).toBeVisible();
  await shot(page, 'pa36-xac-nhan-lan-hai');

  await page.getByRole('button', { name: 'Xác nhận lần 2' }).click();
  await expect(page.getByRole('heading', { name: 'Đã nhận yêu cầu' })).toBeVisible();
  await expect(page.getByText(/đã xóa hết/i)).toHaveCount(0);
  await page.getByRole('button', { name: 'Xong' }).click();

  // Hồ sơ đã ẩn: không còn con nào, app báo đã nhận yêu cầu xóa.
  await expect(page.getByText(/Đã nhận yêu cầu xóa hồ sơ của con/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Thêm con' })).toBeVisible();
});

test('xóa dữ liệu cả gia đình (từ Cài đặt dữ liệu): chọn sẵn "Xóa gia đình", hai bước, rồi đăng xuất', async ({ page }) => {
  await dangNhap(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Cá nhân$/ }).click();
  await page.getByRole('button', { name: 'Cài đặt dữ liệu' }).click();
  await page.getByRole('button', { name: 'Xóa dữ liệu của cả gia đình' }).click();
  await page.getByRole('textbox', { name: 'Gõ XÓA để xác nhận' }).fill('XÓA');
  await page.getByRole('button', { name: 'Xác nhận lần 1' }).click();
  await expect(page.getByRole('heading', { name: 'Xác nhận lần hai' })).toBeVisible();
  await expect(page.getByText('• Ngắt kết nối máy của con')).toBeVisible(); // nhánh gia đình (không phải nhánh một con tên Bin)
  await page.getByRole('button', { name: 'Xác nhận lần 2' }).click();
  await expect(page.getByRole('heading', { name: 'Đã nhận yêu cầu' })).toBeVisible();
  await expect(page.getByText(/đã xóa hết/i)).toHaveCount(0);
});

test('xuất dữ liệu: máy chủ báo chưa mở ở bản thử', async ({ page }) => {
  await dangNhap(page);
  await themCon(page);
  await page.getByRole('button', { name: 'Lưu' }).click();
  await vaoAppNgay(page);
  await page.getByRole('tab', { name: /Cá nhân$/ }).click();
  await page.getByRole('button', { name: 'Dữ liệu của gia đình' }).click();
  await page.getByRole('button', { name: 'Yêu cầu xuất dữ liệu' }).click();
  await page.getByRole('button', { name: 'Gửi yêu cầu xuất' }).click();
  await expect(page.getByRole('alert')).toContainText('Xuất dữ liệu chưa mở ở bản thử.');
});

test('ghép máy bằng QR (D-80): lần đầu đặt PIN rồi hiện mã QR dùng một lần, có giờ hết hạn và lối dùng mã 6 số', async ({ page }) => {
  await giaDinhVoiGoi(page, 'SUBSCRIBED');
  await page.getByRole('button', { name: 'Ghép máy của con' }).filter({ visible: true }).click();
  await expect(page.getByRole('heading', { name: 'Ghép máy của Bin' })).toBeVisible();
  await page.getByRole('textbox', { name: /Đặt PIN/ }).fill('482915');
  await page.getByRole('textbox', { name: 'Nhập lại PIN' }).fill('482915');
  await page.getByRole('button', { name: 'Tạo mã QR' }).click();
  await expect(page.getByRole('img', { name: 'Mã QR để ghép máy của Bin' })).toBeVisible();
  await expect(page.getByText(/^Mã dùng một lần, hết hạn lúc \d\d:\d\d\.$/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Dùng mã 6 số thay cho QR' }).filter({ visible: true })).toBeVisible();
  await shot(page, 'pa13-ghep-qr');
});
