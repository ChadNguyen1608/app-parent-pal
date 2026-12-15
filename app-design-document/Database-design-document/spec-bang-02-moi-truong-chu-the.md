# Bảng 2: Môi trường & Chủ thể (v2, 27/11)

Bảng này được tổ chức lại từ bản nháp của người dùng, sau đó đã áp một vòng phản biện độc lập (agent Sonnet: 21 mục phản biện, 11 nguồn tìm được, trong đó 9 nguồn dùng được).
- File duyệt: `human-review-table/cau-truc-bang-02-moi-truong-chu-the.xlsx`
- Dữ liệu: `ai-data-gen/knowledge.moi_truong_chu_the.v2.json`
- Mã sinh bảng: `build_b02.py` (chưa đưa vào repo)

Nguyên tắc: Bảng 2 mô tả điều kiện và con người quanh trẻ, không mô tả đặc điểm của trẻ.

## 02A. Lớp môi trường

| Mã | Lớp |
|---|---|
| MT-01 | Vật lý & không gian sống (gồm đi lại) |
| MT-02 | Gia đình |
| MT-03 | Học đường & bạn bè |
| MT-04 | Không gian số |
| MT-05 | Kết nối giữa các môi trường |
| MT-06 | Biến cố & chuyển tiếp |

Cột `chu_the` của mỗi lớp không nhập tay mà được sinh tự động từ trường `lop` của các chủ thể, để hai bên luôn khớp nhau.

## 02B. Điểm kiểm tra (22 điểm)
- Mỗi điểm chấm theo 3 mức: Cần ưu tiên / Có thể tốt hơn / Đang tốt.
- Trường `an_toan` đánh dấu điểm liên quan đến an toàn. Điểm có cờ này thì có thêm trường `ma_AT`, trỏ sang mã ở `spec-dau-hieu-an-toan`. Khi bố mẹ kể dấu hiệu, Pal chuyển sang lớp an toàn.

| Điểm | Mã AT |
|---|---|
| MT01-5 nước, điện | AT-15* |
| MT01-6 thuốc, hóa chất, pin cúc áo | AT-15* (nuốt nhầm → AT-09) |
| MT01-7 ban công, cửa sổ | AT-15* |
| MT01-8 xe máy, mũ bảo hiểm | AT-09 (khi có tai nạn) |
| MT02-3 đòn roi | AT-04 (AT-03 nếu có xâm hại) |
| MT02-4 sức lực người chăm | AT-16* |
| MT02-5 ở nhà một mình, tự đi học | AT-08 |
| MT03-2 bắt nạt | AT-05 (AT-12 nếu con gây hại bạn) |
| MT04-3 người lạ trên mạng | AT-06 |

(*) mã mới, đang đề xuất.

- MT03-2 chỉ chuyển sang lớp an toàn khi bố mẹ kể dấu hiệu cụ thể. Pal không gắn nhãn bạn của con.
- Giới hạn của nguồn được ghi ngay trong bảng:
  - "Tắt màn hình 1 giờ trước khi ngủ" là gợi ý của Parent-Pal. AAP chỉ nêu nguyên tắc, không nêu số phút.
  - 60 phút vận động là mức trung bình mỗi ngày trong tuần (theo WHO), không phải ngày nào cũng phải đủ.
  - Khuyến nghị của WHO 2020 nói về sức khỏe tâm thần của mẹ. Bảng áp cho người chăm sóc khác, và đó là gợi ý của Parent-Pal.

## 02C. Chủ thể (CT-01..09)

| Mã | Chủ thể |
|---|---|
| CT-01 | Cha mẹ |
| CT-02 | Giáo viên |
| CT-03 | Ông bà |
| CT-04 | Anh chị em |
| CT-05 | Bạn bè |
| CT-06 | Người giúp việc, người trông |
| CT-07 | Huấn luyện viên, người hướng dẫn CLB |
| CT-08 | Gia sư, người dạy thêm |
| CT-09 | Phụ huynh khác, nhóm Zalo lớp |

Pal chỉ nói chuyện với bố mẹ. Câu mẫu dành cho người khác là để bố mẹ dùng.

## 02D. Tham số bối cảnh
Luật viết bằng điều kiện trên các cột của Bảng 3, nên khi thêm hoạt động mới thì luật tự áp dụng.

| Tham số | Giá trị | Pal làm gì |
|---|---|---|
| KG_NHA | Rất chật (dưới 3 m²) | Khóa hoạt động cần `space` ≥ 3 nếu hoạt động đó chỉ làm được trong nhà. Đã bỏ mức "vừa" vì mức này không lọc được gì |
| KG_NGOAI | Không có sân hay công viên | Khóa hoạt động chỉ làm được ngoài trời. Không khóa thói quen như đi bộ sau bữa tối |
| TG_BOME | Bố mẹ rất bận | Dời sang cuối tuần, không bỏ: hoạt động cần người lớn chơi cùng hoặc kèm sát, mỗi buổi trên 15 phút. Không dời thói quen (`tinh_chat` = Thói quen) |
| NS | Gần như 0 đồng | Khóa hoạt động chi phí mức 3. Với mức 2: hạ ưu tiên và gợi ý cách làm rẻ |
| NS | Vừa phải | Hạ ưu tiên hoạt động chi phí mức 3 |
| NGUOI_TRONG | (theo quy tắc R) | Gửi kèm câu mẫu cho người trông: CT-03 nếu là ông bà, CT-06 nếu là người giúp việc |
| AN_TOAN | Ngoại lệ | Bơi lội (HD01-06) và Sơ cứu (HD06-04) không bao giờ bị khóa. Pal gợi ý cách làm gần nhà hoặc rẻ |

Tính khí của trẻ không đặt ở Bảng 2 mà dùng các tình huống SIT-01 (hiếu động), SIT-07 (cầu toàn, sợ sai) và SIT-03 (hướng nội).

## Phản biện không áp
| Phản biện | Lý do không áp |
|---|---|
| Luật xử lý sai hoạt động có nhiều địa điểm | Luật chỉ khóa khi mọi địa điểm đều bị loại, nên không sai |
| Quy tắc tự ở nhà không lọc theo tuổi | Bộ gợi ý đã lọc theo tuổi trước khi áp quy tắc R |
| Đặt điểm xe máy vào lớp Không gian số | Chuyển sang lớp Vật lý (MT01-8) |

## Nguồn tạm (chuyển vào kho NG- ở bước kiểm tra data)
- N1 AASM/AAP 2016, giờ ngủ theo tuổi: https://www.healthychildren.org/English/healthy-living/sleep/Pages/Healthy-Sleep-Habits-How-Many-Hours-Does-Your-Child-Need.aspx
- N2 AAP 2024, kế hoạch dùng màn hình gia đình: https://www.healthychildren.org/English/family-life/Media/Pages/How-to-Make-a-Family-Media-Use-Plan.aspx
- N3 WHO 2020, vận động thể lực: https://www.ncbi.nlm.nih.gov/books/NBK566048/
- N4 WHO 2021, bạo lực với trẻ em: https://www.who.int/news-room/fact-sheets/detail/violence-against-children
- N5 WHO 2020, cải thiện phát triển trẻ thơ: https://www.who.int/publications/i/item/9789240003927
- N6 Raising Children Network, trẻ kén ăn: https://raisingchildren.net.au/toddlers/nutrition-fitness/common-concerns/fussy-eating
- N7 AAP, trẻ ở nhà một mình: https://www.healthychildren.org/English/ages-stages/gradeschool/Pages/Is-Your-Child-Ready-to-Stay-Home-Alone.aspx
- N9 Raising Children Network, chuẩn bị cho con khi có em bé: https://raisingchildren.net.au/newborns/family-life/siblings/preparing-older-children
- N10 UNICEF 2021, hướng dẫn chính sách AI cho trẻ em: https://www.unicef.org/globalinsight/reports/policy-guidance-ai-children
- Không dùng N8 (chỉ có trang chủ báo PLO) và N11 (AAP 2001, quá cũ).

## Việc còn mở
- **Bước kiểm tra data**, các chỗ còn cần nguồn:
  - Đuối nước, ổ điện, thuốc, hóa chất, ban công: cần nguồn của WHO hoặc Bộ Y tế.
  - Quy định mũ bảo hiểm cho trẻ.
  - Bắt nạt.
  - Phối hợp giữa gia đình và nhà trường.
- **Dữ liệu Bảng 3:** 28 hoạt động chưa có `space`. Rà lại `cost_level` của các môn thể thao, ví dụ bóng đá ở sân công cộng có thể chỉ ở mức 1.
- **Duyệt AT-15, AT-16:** thêm vào `spec-dau-hieu-an-toan` dưới dạng đề xuất, chờ chuyên gia duyệt.
