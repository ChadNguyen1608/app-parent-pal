# packages/algo: bộ xếp lịch v0.13

Bộ xếp lịch cho kế hoạch nhiều tuần, viết theo `app-design-document/agent-design-document/algo.thuat-toan-goi-y-va-xep-lich.md` (v0.9). Hàm thuần: không gọi mạng, không đọc đồng hồ, cùng đầu vào thì cùng kết quả.

- `src/types.ts`: hợp đồng dữ liệu vào và ra. Đổi ở đây thì phải đổi cả bộ mô phỏng.
- `src/index.ts`: `xepLich(yeuCau)`, `deXuatDotXuat(...)` và `loTrinh(...)`.
- `src/de-xuat.ts`: đề xuất chờ duyệt khi ngày đi học quá ít giờ chơi (`deXuatLich`, QD-75) và gợi ý lớp hè (QD-76). Bố mẹ duyệt thì nơi gọi áp `doiLop`, `botViec` vào hồ sơ con rồi xếp lại.
- `src/kiem-dau-vao.ts`: `kiemHoSo(hoSo)`: hồ sơ đã đủ để xếp chưa, còn thiếu thì hỏi gì tiếp (tối đa 3 câu mỗi lượt).
- `src/cho-app.ts`: `choApp(yeuCau, ketQua)`: đổi kết quả thành khuôn cho app Flutter, xem `algo.khuon-lich-app.md`. `src/ten-ngan.ts`: tên ngắn cho ô lưới.
- `src/family-bar.ts`: Family Bar (QD-70, QD-71): tỷ lệ mặc định ba loại ngày, mỗi khối thuộc phần nào, phút nên có của từng phần.
- `src/ky-nang.ts`: kỹ năng con đã có, câu hỏi còn thiếu, chỗ rèn kỹ năng bắt buộc (QD-63, QD-64). Dữ liệu: `data/kiem-ky-nang.v1.json` (nháp, người soạn AI).
- `src/cham-diem.ts`: `chamDiem`, `baiNenLam`: chấm điểm theo dải từ bài test của mọi hoạt động (`baiCuaHoatDong`); `src/theo-diem.ts`: dùng điểm khi chọn hoạt động (QD-88, `algo.cham-diem-theo-dai.md`).
- `src/lo-trinh.ts`: lộ trình nhiều năm (QD-65). Mốc du học: `data/lo-trinh-du-hoc.v1.json` (nháp, người soạn AI).
- `data/dot-giao-trinh.v1.json`: các đợt của giáo trình kỹ năng mềm, sinh bằng `data/sinh-dot-giao-trinh.py`. Không sửa tay.
- Hoạt động, biến thể, Target, tham số đọc thẳng từ kho JSON trong `app-design-document/Database-design-document/`.

Khác `packages/scheduler`: gói đó xếp **một ngày** theo quy tắc lập lịch và đang chạy trong app nấc 1. Gói này chọn hoạt động và xếp **cả kế hoạch**, chưa nối vào app.

Quy tắc đổi ở spec trước, rồi mới sửa mã. Bản thử đang dùng một số mặc định chạy thử, xem bảng TS-17 đến TS-20 và CH-19 trong spec.

```
node --experimental-strip-types --test packages/algo/test/*.test.ts
```
