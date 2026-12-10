# Tổng quan các phương pháp giáo dục và chăm sóc

- **Nhãn:** `phương_pháp` · **Người soạn:** AI (Claude) · **Trạng thái:** nháp · **Ngày tra cứu:** 28/10/2026 · **Hạn rà soát:** 10/2027
- **Mẫu bài:** bản đồ §7.9. **Cách Pal tư vấn "có hợp với con không":** bản đồ §1.3; `app-design-document/product-design-document/Phase 05 - Development/16 AI Agent and Integrations/guide-cach-pal-tra-loi.md` mục 7.
- **Quy trình soạn:** 2 đợt; mỗi đợt 3 agent tìm nguồn theo nhóm, 3 agent khác mở lại từng nguồn, chấm độ tin cậy và mức khớp; chỉ dùng nhận định đạt (bản đồ §8). Nguồn: `ref-kho-nguon.md` mục 8 (NG-119 đến NG-173) và mục 9 (NG-174 đến NG-226).
- **Mức quan tâm tìm kiếm** (Google Trends) và thứ tự ưu tiên: `app-design-document/Database-design-document/knowledge/ref-muc-quan-tam-tim-kiem.md`.

## Bảng tổng quan

| Phương pháp | Nhóm chính | Bằng chứng (đã kiểm) | Hiểu lầm cần sửa | File |
|---|---|---|---|---|
| Montessori | 8 | **Có, mức nhỏ:** học tập và kỹ năng điều hành tốt hơn trường thường; chủ yếu ở trường công Mỹ; lợi thế có thể không kéo dài | "Giúp con bớt nhút nhát" (chưa được nghiên cứu); "trường ghi Montessori là dạy Montessori" | `content-01-montessori.md` |
| Reggio Emilia | 8 | **Chưa mở được** nghiên cứu về kết quả | "Không có bằng chứng" (đúng là: chưa có trong kho) | `content-02-mam-non-reggio-waldorf-highscope.md` |
| Waldorf (Steiner) | 8 | Một nghiên cứu: trẻ học đọc muộn đuổi kịp vào khoảng 11 tuổi | — | như trên |
| HighScope | 8 | Perry: mầm non chất lượng so với không đi học, cho trẻ nhà nghèo | "HighScope hơn phương pháp khác" | như trên |
| Học qua chơi, học chữ sớm | 8 | AAP khuyên học qua chơi có người lớn hỗ trợ; lợi thế học chữ sớm thường mất dần | "Học qua chơi là không có khuôn khổ" | như trên |
| STEM, STEAM | 8 | **Tốt ở tuổi đi học** (124 nghiên cứu); **mỏng ở mầm non** | "Phải học trung tâm, mua bộ đồ đắt" | `content-03-stem-steam.md` |
| Glenn Doman, video dạy bé đọc | 2 | Trẻ 9–18 tháng không học đọc được từ một bộ sản phẩm (thử nghiệm ngẫu nhiên) | "Bé biết đọc từ 1–2 tuổi" | `content-04-day-som-the-hoc-nao-phai-van-tay.md` |
| "Não phải", "phong cách học" | 2 | Chưa có bằng chứng | "Con thuộc kiểu não phải" | như trên |
| Hiệu ứng Mozart, video cho bé | 2 | Không có lợi ích riêng; video gắn với vốn từ thấp hơn ở 8–16 tháng | "Nghe Mozart con thông minh hơn" | như trên |
| Sinh trắc vân tay | 6 | Chỉ có báo chí: chuyên gia nói không có cơ sở khoa học | "Vân tay cho biết năng khiếu, tự kỷ" | như trên |
| EASY, lịch Gina Ford | 1 | **Chưa có nghiên cứu** | "EASY đã được chứng minh" | `content-05-easy-lich-sinh-hoat.md` |
| Ăn dặm tự chỉ huy (BLW), kiểu Nhật, 3 in 1 | 1 | BLW **có điều chỉnh, có hướng dẫn**: không hóc nhiều hơn, không thiếu sắt nhiều hơn. Kiểu Nhật, 3 in 1: chưa có nghiên cứu | "BLW đã chứng minh an toàn" | `content-06-an-dam-blw-kieu-nhat.md` |
| Luyện ngủ, quấn chũn | 1 | Luyện ngủ có hiệu quả; không thấy hại hay lợi lâu dài đến 5–6 tuổi | "Để con khóc làm hại não"; "luyện ngủ đã chứng minh an toàn" | `content-07-luyen-ngu.md` |
| Kumon, bàn tính (Soroban, UCMAS), toán Singapore, "toán tư duy" | 6 | Kumon: chưa có bằng chứng nhân quả ngoài một thử nghiệm ở Bangladesh. Bàn tính: tính toán tốt hơn, không tăng nhận thức chung. Toán Singapore: hiệu quả nhỏ | "Bàn tính phát triển toàn não" | `content-08-kumon-ban-tinh-toan-tu-duy-phonics.md` |
| Phonics | 6 | **Mạnh** cho tiếng Anh, tốt nhất 5–7 tuổi | "Phonics là đủ để dạy đọc" | như trên |
| Học trước chương trình lớp 1 | 6 | Chưa có nghiên cứu về kết quả; Bộ GD&ĐT nghiêm cấm trường mầm non dạy trước | "Phải học trước kẻo không theo kịp" | như trên |
| Song ngữ, tiếng Anh sớm | 2 | Song ngữ không phải rối loạn giao tiếp; trẻ nhỏ học từ người thật hơn từ màn hình | "Song ngữ làm chậm nói"; "song ngữ làm con thông minh hơn" | `content-09-song-ngu-tieng-anh-som.md` |
| Chương trình nuôi dạy (Triple P, Incredible Years, PCIT), kỷ luật tích cực | 7 | WHO khuyến nghị mạnh loại chương trình theo lý thuyết học tập xã hội (con 2–10 tuổi); từng thương hiệu có bằng chứng khác nhau | "WHO khuyến nghị Triple P" | `content-10-cach-nuoi-day.md` |
| "Nuôi con gắn bó", gentle parenting, RIE, Pikler, kiểu hổ, kiểu nước X | 7 | Chưa có nghiên cứu kết quả ở trẻ (trừ kiểu hổ: tương quan, kết quả kém hơn) | "Phải địu, ngủ chung mới gắn bó" | như trên |
| Ngủ chung giường | Nền | AAP **không thể khuyến nghị trong bất kỳ hoàn cảnh nào**; có các hoàn cảnh làm nguy cơ tăng rất cao | "Ngủ chung an toàn nếu…" | `content-11-ngu-chung-giuong.md` |
| Bơi sớm | Nền | AAP: học bơi sau 1 tuổi; chưa có bằng chứng lớp bơi dưới 1 tuổi giảm đuối nước | "Biết bơi là yên tâm" | `content-12-boi-som.md` |
| "Kích hoạt não giữa", Tomatis, luyện trí nhớ | 2 | Không có nghiên cứu có đối chứng (não giữa); không có bằng chứng hiệu quả (Tomatis, tự kỷ); luyện não không lan sang trí thông minh | "Bịt mắt đọc được chữ" | `content-13-kich-hoat-nao-giua-tomatis-luyen-tri-nho.md` |
| "Toán tư duy" | 6 | Chưa có nghiên cứu về các chương trình ở Việt Nam; có bằng chứng hạn chế về dạy toán sớm (đếm ngón tay, toán mầm non) | "Toán tư duy phát triển trí não" | `content-14-toan-tu-duy.md` |
| Tiền tiểu học | 17 | Chưa có nghiên cứu trực tiếp; lớp 1 không kiểm tra đầu vào; trường mầm non không được dạy trước | "Không biết chữ trước thì không theo kịp" | `content-15-tien-tieu-hoc.md` |

## Nguyên tắc chung khi Pal nói về phương pháp
1. **Tên phương pháp trên biển hiệu chưa chắc là cách trường dạy.** Ở Mỹ, tên Montessori không được bảo hộ [NG-125]; lớp "Montessori pha trộn" cho kết quả như lớp thường [NG-120]. Pal hướng phụ huynh xem **các thành phần cốt lõi** của phương pháp.
2. **Bằng chứng ở nước khác, trường khác.** Gần như mọi nghiên cứu ở Mỹ, Úc, New Zealand; chưa có nghiên cứu kết quả nào ở Việt Nam trong kho. Pal nói rõ điều này.
3. **"Chưa có nghiên cứu" khác "đã chứng minh không hiệu quả".** Pal dùng đúng câu.
4. **Nghiên cứu nhóm không kết luận được cho một đứa trẻ.** Pal đối chiếu đặc điểm của con với **đặc điểm của môi trường học**, gắn nhãn `đề xuất nội bộ` cho phần suy luận.
5. **Đề xuất cuối luôn là cho con học thử**, với **mọi** phương pháp. Ngay trước đó, Pal nói rõ **nghiên cứu nói gì, giúp được gì và không, mức chắc chắn** (bản đồ §1.3, người dùng chốt 28/10/2026). Mỗi bài có mục "Trước khi học thử, Pal nói rõ".
6. **Trường, trung tâm cụ thể:** được nêu tên, chỉ đưa dữ kiện, **không nhận xét** chất lượng nếu kho chưa có (bản đồ §1.3 mục 7).
7. **An toàn luôn đứng trên phương pháp:** ngủ an toàn, phòng hóc [NG-026] [NG-039].
8. **Điều có bằng chứng, không tốn tiền:** tương tác qua lại với con, đọc sách cùng con, chơi không thiết bị [NG-007] [NG-171] [NG-014].

## Chưa có trong kho
- Nghiên cứu đánh giá các chương trình "toán tư duy" ở Việt Nam; nghiên cứu Việt Nam về chuẩn bị vào lớp 1 (hàng đợi CK-014, CK-022).
- Nghiên cứu ở Việt Nam về các phương pháp trên.
