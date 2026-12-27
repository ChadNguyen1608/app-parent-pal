# packages/simulation: thử bộ xếp lịch trên gia đình giả lập

Mọi gia đình ở đây là dữ liệu tự sinh, không có dữ liệu thật của trẻ.

| File | Việc |
|---|---|
| `src/ba-ca.ts`, `src/chay-ba-ca.ts` | **Bản thử mặc định:** An, Minh, Vy; kế hoạch 2 tháng, có mốc và ngân sách |
| `caDaiHan` trong `src/ba-ca.ts` | Ca Khang, lớp 1 đến du học năm 16 tuổi (D-110). Thêm `+xa` để xem khi bố mẹ không có mặt cuối tuần (QD-68); `tapthe` in trò chơi tập thể và câu hỏi từng tuần. Chạy riêng, không nằm trong ba ca mặc định |
| `src/bao-cao.ts` | Xuất phần bắt buộc của báo cáo (D-108): timeline mỗi ca, bảng thời gian theo ngày, số trung bình của ba ca (`tong`) |
| `src/theo-thang.ts` | Ca Khang xếp thử cả 114 tháng, từ lớp 1 đến 16 tuổi (D-115): tuần mẫu, hoạt động và kỹ năng mềm từng tháng, số trung bình từng lớp, Family Bar so với tỷ lệ. Các năm sau dùng giả định, chỉ để xem trước. Thêm thư mục ra để xuất CSV |
| `src/mau-app.ts` | Xuất lịch mẫu của An, Minh, Vy, Khang theo khuôn app vào `mau-app/` |
| `src/sinh.ts` | Sinh gia đình: 25 ca bắt buộc (spec 13.3), 5 kiểu khai báo, 65 ca phủ cặp, ca ngẫu nhiên có hạt giống |
| `src/kiem.ts` | Bộ kiểm **độc lập**: tự tính lại từ khối trên lịch và từ kho. `cung` là hỏng ca, `mem` là chưa tốt |
| `src/chay.ts` | Chạy tất cả, in tỉ lệ đạt và lỗi theo nhóm |
| `src/dien-rong.ts` | Thử diện rộng (28/12/2026, 500 ca): sinh gia đình ở mức lời khai, đi qua bước hỏi lại rồi mới xếp; phủ mọi cặp của 24 điều kiện. File câu hỏi bố mẹ (nếu có) để ngoài repo |
| `src/da-dang.ts` | Hoạt động nào bị đề xuất cho mọi nhà, sở thích có được xếp không, số buổi vận động |
| `src/on-dinh.ts` | Đổi nhẹ đầu vào thì lịch giữ được bao nhiêu phần |
| `src/xem.ts` | In lịch của một ca để đọc tay |

```
cd packages/simulation
mkdir -p .tam && python3 src/sinh-cap.py > .tam/cap.json     # một lần, và mỗi khi kho đổi
node --experimental-strip-types --no-warnings src/chay-ba-ca.ts
node --experimental-strip-types --no-warnings src/bao-cao.ts An svg "Tiêu đề timeline"   # hoặc: An bang · An hoi · Minh+boi bang · tong
node --experimental-strip-types --no-warnings src/chay.ts 1000   # chỉ khi chủ sản phẩm yêu cầu (D-107)
node --experimental-strip-types --no-warnings src/dien-rong.ts 500 /tmp/ra    # chỉ khi chủ sản phẩm yêu cầu (D-107)
node --experimental-strip-types --no-warnings src/xem.ts "An lớp 2" 0 c1
```

**Bộ kiểm không được import mã của `packages/algo` ngoài kiểu dữ liệu**: hai bên phải tính riêng thì mới bắt được lỗi của nhau. Đạt hết luật cứng chưa có nghĩa là lịch hay; luôn đọc tay vài lịch và xem `da-dang.ts`.
