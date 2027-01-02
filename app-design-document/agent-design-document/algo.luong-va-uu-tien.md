# Luồng tư vấn và ưu tiên kỹ năng trong thuật toán

- **Ngày:** 16/12/2026 · **Người soạn:** AI (Claude) · **Trạng thái:** nháp; nội dung các quy tắc giữ nguyên, chỉ chuyển chỗ (chủ sản phẩm 16/12/2026)
- **Chuyển từ:** `pal/spec-luong-tu-van.md` (LT-12, L2-, L3-06/08/12/15, việc mở về luật Q) và `Database-design-document/spec-bang-uu-tien-ky-nang.md` (UT-R01..R06, UT-R10). Mã quy tắc giữ nguyên.
- **25/12/2026:** UT-R03 áp cho mọi lớp, Pal tự đề xuất đợt, bố mẹ đổi hoặc bỏ được (QD-49, D-103).
- **Quan hệ:** quy tắc lập lịch chuẩn ở `algo.quy-tac-lap-lich.md`; cách chạy ở `algo.thuat-toan-goi-y-va-xep-lich.md`. Hai file khác nhau thì theo `algo.quy-tac-lap-lich.md`.

## 1. Ai làm gì

| Bước | Ai làm | Ở đâu |
|---|---|---|
| Tách thông tin từ lời bố mẹ, chọn luồng (1 xử lý nhanh, 2 kế hoạch ngắn hạn, 3 lộ trình dài hạn) | Pal (AI) | `pal/spec-luong-tu-van.md` mục 1 |
| Luồng 2: dựng kế hoạch, lịch ngày và tuần | Thuật toán | Mục 2 dưới đây; `algo.thuat-toan-goi-y-va-xep-lich.md` |
| Luồng 3: hồ sơ định hướng, mốc, bảng mục tiêu | Pal (AI) | `pal/spec-luong-tu-van.md` mục 4 |
| Luồng 3 → luồng 2: mỗi học kỳ lấy trải nghiệm mới, đợt kỹ năng, mục tiêu làm đầu vào xếp lịch | Thuật toán | Mục 3 |
| Mức ưu tiên kỹ năng khi chọn hoạt động, xếp đợt | Thuật toán, đọc bảng UT của kho | Mục 4; dữ liệu `Database-design-document/spec-bang-uu-tien-ky-nang.md`, `knowledge.uu_tien_ky_nang.v1.json` |
| Trình bày kết quả (thẻ, câu chữ, số câu hỏi) | Pal (AI) | `pal/spec-luong-tu-van.md` mục 2 |

Luồng là đầu vào của thuật toán, Pal không tự xếp lịch. Luồng 1 không chạy xếp lịch.

## 2. Luồng 2 · Kế hoạch ngắn hạn

| Mã tạm | Quy tắc | Rút ra từ |
|---|---|---|
| L2-01 | Kế hoạch chỉ trong đúng khoảng bố mẹ hỏi (ví dụ học kỳ 2: khoảng 11/1–22/5/2027, ngày cụ thể theo tỉnh). Ngoại lệ: việc thuộc sàn sức khỏe (giờ ngủ) được đề xuất bắt đầu ngay, Pal nói rõ lý do | Góp ý 28/11 |
| L2-02 | Luôn có thẻ "Một ngày": từ lúc dậy, cả buổi sáng trước giờ học, đến lúc ngủ. Buổi sáng chỉ có vận động nhẹ và tự phục vụ, không có việc học (C4) | Góp ý 28/11: thiếu buổi sáng |
| L2-03 | Thẻ "Một ngày" có thanh 24 giờ chia theo các phần của Family bar hoặc Standard bar (D0–D3), di chuyển là phần riêng, tổng giờ từng phần, phần **thời gian để trống**, và lịch cuối tuần riêng | Góp ý 28/11: bố mẹ chưa thấy tổng thể |
| L2-04 | Giờ ngủ: lịch xếp ngay từ đầu ≥ mức khuyến nghị theo tuổi (C1), không dời dần. Bố mẹ được đặt thấp hơn cho trường hợp đặc biệt, không dưới ngưỡng cứng (QD-34) | Lỗi ở bản đầu: 21h30–6h00 chỉ có 8,5 giờ |
| L2-05 | Kế hoạch từ một học kỳ trở lên chia thành chặng 3–5 tuần. Phần nền giữ nguyên, phần còn lại đổi theo chặng. Mỗi chặng kiểm cân đối riêng (luật Q, không có tỷ lệ cứng) | Góp ý 28/11: thiếu đa dạng |
| L2-06 | Khi con ít vận động, vận động được tính vào phần nền sức khỏe và không tính khi kiểm cân đối giữa sở thích / nhóm B / khám phá (luật Q, không có tỷ lệ cứng, QD-09). Nhóm A của bảng ưu tiên cũng không tính (UT-R04) | Tính lại cân đối 28/11; v0.5 |
| L2-07 | Độ phủ trụ cột chỉ tính hoạt động ngoài giờ học. Pal nói rõ điều này, và nói vì sao một trụ cột chiếm cao (ví dụ vẽ được tính vào Trí) | Góp ý 28/11: Trí cao |
| L2-08 | Con không thích một hoạt động thì đổi sang hoạt động khác cùng yếu tố, và nêu lý do các hoạt động bị loại (con không thích, thiếu chỗ…) | Ca nhảy dây |
| L2-10 | Mỗi kế hoạch học kỳ nêu đợt kỹ năng nhóm B của học kỳ đó (UT-R03). **Buổi của đợt được xếp như một buổi học**, ưu tiên mức 2, ngay sau sàn và lịch cố định (QD-35; F9 trong `algo.quy-tac-lap-lich.md`); có thể thêm hoạt động có sẵn (họp gia đình, việc nhà) làm cửa vào. Nhóm A nằm trong phần nền | v0.5, 29/11; sửa 11/12 |
| L2-09 | Tuần nghỉ lễ và tuần kiểm tra dùng preset riêng (Nghỉ lễ, Thi cử nhẹ). Các sàn vẫn giữ | |

## 3. Luồng 3 nối sang lịch

| Mã tạm | Quy tắc | Rút ra từ |
|---|---|---|
| L3-06 | **Không dựng kế hoạch theo sở thích hiện tại của trẻ nhỏ.** Sở thích hiện tại được giữ như một việc con đang thích. Mỗi học kỳ con thử 2 trải nghiệm mới, xoay qua 7 nhóm (`nhom_trai_nghiem`): thể thao, nghệ thuật, khoa học công nghệ, thiên nhiên, cộng đồng, nghề và kinh doanh (gồm bếp núc), trí tuệ (thêm 15/12/2026). Đến hết tiểu học, mỗi nhóm con đã thử ít nhất 2 lần. Hoạt động để trống `nhom_trai_nghiem` (31 hoạt động: việc rèn hằng ngày, nếp sinh hoạt; chủ sản phẩm 15/12) không vào danh sách nếm thử và không tính khi xoay nhóm, nhưng vẫn được gợi ý như mọi hoạt động khác; HD02-13 "Thử một việc mới mỗi tuần" là chính cách nếm thử. | Góp ý 28/11: đang dựng trục theo sở thích |
| L3-08 | Mỗi trải nghiệm kéo dài 4–8 tuần. Con dừng sau 4 tuần không bị coi là bỏ cuộc. Số lớp có phí mỗi học kỳ theo ngân sách bố mẹ đã nói | |
| L3-12 | **Rộng trước, sâu sau.** Đến hết lớp 9: trải nghiệm rộng, nhiều câu lạc bộ. Từ lớp 10: chuyển sang 2–3 hoạt động chiều sâu gắn với hướng con chọn, con giữ vai trò khởi xướng hoặc dẫn dắt | Cẩm nang du học mục 3.1–3.2; dùng chung cho mọi hướng |
| L3-15 | **Mỗi học kỳ có 2 phần song song:** 2 trải nghiệm mới (L3-06) và 1–2 đợt kỹ năng mềm theo lịch của giáo trình, trong đó **ít nhất một đợt thuộc nhóm B**; chọn kỹ năng ★ chưa đạt trước (UT-R03). Đến hết mỗi cấp, 5 kỹ năng ★ đều đã có đợt. Pal nói tên đợt và mã UT sẽ rèn trong học kỳ đó. Lịch giáo trình theo cấp: <br>• Tiểu học: năm A, năm B, hè lớp 5. <br>• THCS: năm A, năm B, lớp 9. <br>• THPT: lớp 10 theo lịch, lớp 11 con chọn đợt | Góp ý 29/11; v0.5 |

## 4. Ưu tiên kỹ năng

| Mã tạm | Quy tắc |
|---|---|
| LT-12 | **Mức ưu tiên kỹ năng lấy từ bảng UT**, theo thứ tự hệ thống → chuyên đề (nếu kích hoạt) → gia đình (UT-R01). Nhóm A chỉ được nâng, không được hạ (UT-R02). Khi chọn hoạt động, bài luyện ở cả 3 luồng, Pal ưu tiên những cái có yếu tố nhóm A, B |
| UT-R01 | Thứ tự xác định mức cuối: hệ thống (bảng UT) → chuyên đề nếu đang kích hoạt (UTN) → gia đình (hồ sơ định hướng, Bảng 06). Lớp sau ghi đè lớp trước. |
| UT-R02 | Nhóm A chỉ được nâng (sớm hơn, mốc cao hơn), không lớp nào được hạ hay bỏ. |
| UT-R03 | Mỗi học kỳ có ít nhất một đợt nhóm B, **ở mọi lớp, kể cả lớp 1–3**; Pal tự đưa vào đề xuất theo dữ liệu, bố mẹ đổi hoặc bỏ được (QD-49). Trước đó xét theo thứ tự bố mẹ chọn, điều bố mẹ lo, kỹ năng con còn yếu (QD-86); không có gì trong ba điều này mới chọn theo lịch cấp học. Chọn đợt có yếu tố "Ưu tiên cao" chưa đạt trước, rồi đến "Ưu tiên tiếp theo". "Chưa đạt" = mốc của cấp học hiện tại trong bảng mục tiêu luồng 3 (`knowledge.muc_tieu_luong_3.v3.json`) chưa được bố mẹ xác nhận, hoặc con chưa học đợt đó (D-90). Buổi của đợt đang chạy được xếp lịch như một buổi học, ưu tiên mức 2 (QD-29, QD-35; F9 trong `algo.quy-tac-lap-lich.md`). |
| UT-R04 | Nhóm A rèn trong nếp hằng ngày, không tính khi kiểm cân đối của luật Q (luật Q không còn tỷ lệ cứng, QD-09) (giống phần nền). |
| UT-R05 | Nhóm C chỉ vào kế hoạch khi bố mẹ hoặc con nêu nhu cầu, có tình huống cụ thể, hoặc chuyên đề nâng mức. |
| UT-R06 | Nhóm D không xếp hạng, không đặt đợt riêng; Pal nêu nó đi kèm trong đợt hoặc việc nhà có liên quan. |
| UT-R10 | Lớp gia đình lưu trong hồ sơ của con: mã UT, mức mới, lý do, từ học kỳ nào đến học kỳ nào. Hết hạn thì tự về mức hệ thống. |

Nhóm, mức và ba lớp (hệ thống, chuyên đề, gia đình) định nghĩa ở `spec-bang-uu-tien-ky-nang.md` mục 2–3. UT-R07 (hiển thị bảng mục tiêu), UT-R08 (kiểm độ phủ), UT-R09 (đổi phiên bản) ở lại file đó.

## 5. Việc còn mở

1. **Luật Q cho trẻ 6–11 tuổi ở luồng 3:** đề xuất nâng phần khám phá lên khoảng 30%. Chờ chủ sản phẩm duyệt.
