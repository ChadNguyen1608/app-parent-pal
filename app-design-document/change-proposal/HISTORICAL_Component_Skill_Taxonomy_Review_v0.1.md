# ParentBestPal — Component Taxonomy & Skill Decomposition
## Working Review v0.1

**Ngày lập:** 20-12-2026  
**Phạm vi:** Component Review → Component–Factor Mapping → Skill Decomposition → Component–Skill Mapping  
**Điểm dừng:** Chưa thực hiện Activity Mapping.  
**Trạng thái:** Working Review; chưa cập nhật canonical repository/database.

## 1. Executive summary

| Hạng mục | Kết quả |
|---|---|
| Baseline | Giữ nguyên 7 Pillars / 41 Factors |
| Component | Rà soát 31 Component hiện có; đề xuất ID độc lập CMP-0001…CMP-0031 |
| Factor mapping | 6 Factor có Component; quan hệ nhiều-nhiều có kiểm soát |
| Skill decomposition | 41 Factor được phân rã thành candidate Skill |
| Component–Skill | Mapping sơ bộ theo primary/related skill |
| Activity Mapping | Chưa làm; chờ Product Owner review |

### Nguyên tắc
1. Component là taxonomy độc lập, không phải Factor con và không thay thế Skill.
2. Component ID độc lập `CMP-xxxx`; mã cũ chỉ là `legacy_id` để truy vết.
3. Skill là năng lực/hành vi có thể phát triển, luyện tập hoặc thu thập bằng chứng.
4. Không mặc định mỗi Factor phải có Component; Factor đủ hẹp có thể map thẳng tới Skill.
5. Một Skill có thể liên quan nhiều Factor, nhưng phải có primary owner để tránh double counting.
6. Hoàn thành Activity không đồng nghĩa đạt Skill.
7. Không xóa Component trong vòng này; trường hợp cần retirement được đưa vào review gate.

## 2. Data model

```text
Pillar 1:N Factor
Factor N:M Component
Factor N:M Skill
Component N:M Skill
Skill N:M Activity       (deferred)
Skill N:M Assessment     (deferred)
```

Quan hệ nên có `relation_type` (primary/related/contextual), `rationale`, `confidence`, `status`, `source_ref`, `valid_from`, `valid_to`.

| Entity | Trách nhiệm | Không phải là |
|---|---|---|
| Factor | Lĩnh vực phát triển ở cấp sản phẩm | Một năng lực đồng nhất trong mọi trường hợp |
| Component | Tag/taxonomy mô tả khía cạnh phát triển có ích cho coverage | Skill hoặc tên Activity |
| Skill | Năng lực/hành vi có thể phát triển và quan sát | Hoạt động hoặc chủ đề kiến thức |
| Activity | Cơ hội thực hành/tạo bằng chứng | Bằng chứng tự thân về mastery |
| Assessment | Phương pháp/tiêu chí diễn giải bằng chứng | Chỉ số hoàn thành Activity |

Đề xuất ID Skill `SKL-xxxx` chỉ là ID làm việc; nếu kho Skill hiện tại đã có quy ước khác thì cần giữ canonical ID và dùng ID này làm temporary key.

## 3. Component Taxonomy Review

### 3.1 Registry

| New ID | Legacy ID | Component | Definition / boundary | Factor mapping |
|---|---|---|---|---|
| CMP-0001 | THAN-03.1 | Sức bền thể chất | Duy trì vận động theo thời gian; không tự suy ra sức khỏe tim-phổi từ một hoạt động. | THAN-03 |
| CMP-0002 | THAN-03.2 | Sức mạnh thể chất | Tạo và kiểm soát lực cơ phù hợp nhiệm vụ và giai đoạn phát triển. | THAN-03 |
| CMP-0003 | THAN-03.3 | Phối hợp vận động toàn thân | Phối hợp nhiều phần cơ thể trong chuỗi vận động có mục tiêu. | THAN-03 |
| CMP-0004 | THAN-03.4 | Nhanh nhẹn và đổi hướng | Thay đổi hướng/tốc độ vận động có kiểm soát; không đồng nhất với chú ý nhận thức. | THAN-03 |
| CMP-0005 | THAN-03.5 | Linh hoạt và biên độ vận động | Vận động qua biên độ phù hợp; không khuyến khích ép quá mức. | THAN-03 |
| CMP-0006 | THAN-04.1 | Vận động tinh và khéo léo bàn tay | Điều khiển vận động nhỏ, chính xác của bàn tay/ngón tay. | THAN-04 |
| CMP-0007 | THAN-04.2 | Thăng bằng và định hướng cơ thể | Duy trì/điều chỉnh tư thế và cảm nhận vị trí cơ thể khi đứng, di chuyển, đổi tư thế. | THAN-04 |
| CMP-0008 | THAN-04.3 | Nhịp điệu và phân biệt âm thanh | Nhận biết, phân biệt và đồng bộ với nhịp/đặc điểm âm thanh; không đại diện toàn bộ thính giác. | THAN-04 |
| CMP-0009 | THAN-04.4 | Khám phá và phân biệt cảm giác | Nhận biết và mô tả thông tin cảm giác; không phải trị liệu cảm giác. | THAN-04 |
| CMP-0010 | THAN-04.5 | Kiểm soát chú ý và dừng phản xạ | Legacy item trộn attention regulation với response inhibition; không còn là một construct thống nhất. | TD-09 (attention part); unresolved (inhibition part) |
| CMP-0011 | THAN-05.1 | An toàn dưới nước | Nhận biết rủi ro dưới nước, tuân thủ quy tắc và có kỹ năng phù hợp giám sát. | THAN-05 |
| CMP-0012 | THAN-05.2 | Tự bảo vệ cơ thể và tìm trợ giúp | Nhận diện tình huống không an toàn, đặt giới hạn, rời đi và tìm hỗ trợ đáng tin cậy. | THAN-05 |
| CMP-0013 | THAN-05.3 | Sơ cứu và ứng phó khẩn cấp | Nhận biết khẩn cấp, gọi trợ giúp và sơ cứu cơ bản khi đã được hướng dẫn. | THAN-05 |
| CMP-0014 | THAN-05.4 | An toàn ngoài trời và môi trường tự nhiên | Nhận biết nguy cơ ngoài trời, chuẩn bị và tìm trợ giúp khi lạc/nguy hiểm. | THAN-05 |
| CMP-0015 | THAN-05.5 | An toàn khi sử dụng dụng cụ và thiết bị gia đình | Nhận biết nguy cơ từ dụng cụ/bếp/điện và sử dụng trong phạm vi hướng dẫn. | THAN-05 |
| CMP-0016 | THAN-05.6 | An toàn giao thông và nơi công cộng | Nhận biết quy tắc giao thông, rủi ro nơi công cộng và xử lý khi bị lạc. | THAN-05 |
| CMP-0017 | DS-04.1 | Tự chăm sóc cá nhân | Thực hiện chăm sóc cơ thể và chuẩn bị vật dụng cá nhân phù hợp tuổi. | DS-04 |
| CMP-0018 | DS-04.2 | Việc nhà và quản lý không gian sống | Thực hiện nhiệm vụ gia đình và duy trì không gian sinh hoạt. | DS-04 |
| CMP-0019 | DS-04.3 | Tự chuẩn bị và quản lý ăn uống | Chuẩn bị bữa đơn giản và thực hành an toàn thực phẩm; không thay thế kiến thức dinh dưỡng chuyên môn. | DS-04 |
| CMP-0020 | DS-04.4 | Tự xoay xở trong cộng đồng | Thực hiện giao dịch/di chuyển đơn giản theo tuổi, ủy quyền và điều kiện an toàn. | DS-04 |
| CMP-0021 | DS-04.5 | Bảo quản và sửa chữa đồ dùng cơ bản | Bảo quản/sửa chữa thao tác đơn giản và biết khi nào cần người lớn. | DS-04 |
| CMP-0022 | TD-02.1 | Đọc và đọc hiểu | Giải mã văn bản và kiến tạo nghĩa phù hợp độ tuổi. | TD-02 |
| CMP-0023 | TD-02.2 | Viết và biểu đạt bằng văn bản | Tạo văn bản có mục đích/cấu trúc; phân biệt với vận động tinh của chữ viết tay. | TD-02 |
| CMP-0024 | TD-02.3 | Nói và trình bày bằng ngôn ngữ | Tổ chức ý và diễn đạt bằng lời; giao tiếp tương tác giao thoa GT-02. | TD-02; related GT-02 |
| CMP-0025 | TD-02.4 | Tiếp cận và sử dụng ngoại ngữ | Hiểu/sử dụng ngôn ngữ khác trong nhiệm vụ phù hợp trình độ. | TD-02; related GT-02 |
| CMP-0026 | TD-05.1 | Tư duy chiến thuật và dự báo nước đi | Dự đoán lựa chọn/hệ quả trong hệ thống có luật và phản hồi. | TD-05; related DS-01 |
| CMP-0027 | TD-05.2 | Số học, đo lường và tính toán | Sử dụng số, phép tính, đo lường và ước lượng. | TD-05 |
| CMP-0028 | TD-05.3 | Suy luận logic và giải đố | Rút kết luận từ dữ kiện/quy tắc; không bao trùm phản biện hay giải quyết vấn đề. | TD-05; related TD-03/TD-06 |
| CMP-0029 | TD-05.4 | Tư duy thuật toán và quy trình | Biểu diễn nhiệm vụ thành bước, điều kiện, lặp và quy tắc thực thi. | TD-05; related DS-06 |
| CMP-0030 | TD-05.5 | Tư duy không gian và quan hệ cơ học | Hình dung vị trí, hình dạng, chuyển động và quan hệ không gian/cơ học. | TD-05 |
| CMP-0031 | TD-05.6 | Nhận thức hệ thống và quy luật tự nhiên | Nhận biết thành phần, quan hệ và vòng tác động trong hệ thống. | TD-05; related TD-03/TD-06 |

### 3.2 Disposition và vấn đề cần chú ý

- **30/31 Component được giữ trong bản nháp**, với chỉnh tên/định nghĩa để rõ ranh giới.
- **CMP-0010 / legacy THAN-04.5** không còn phù hợp để active như một Component thống nhất: tên cũ trộn Attention Regulation với Response Inhibition.
- Đề xuất giữ record legacy ở trạng thái `HOLD / LEGACY_REVIEW`, không xóa; phần attention map về TD-09; phần inhibition để trong Research Gap cho đến khi xác định Factor ownership.
- Các Component chưa có Activity chính vẫn được giữ nếu có giá trị safety/development: CMP-0015, CMP-0016, CMP-0030, CMP-0031. Đây là Activity Catalog gap, không phải lý do xóa Component.
- Không tạo Activity giả để lấp mapping.

### 3.3 Component có thể cần retirement — cần bạn duyệt

| Legacy | Proposed ID | Lý do | Khuyến nghị |
|---|---|---|---|
| THAN-04.5 Kiểm soát chú ý và dừng phản xạ | CMP-0010 (HOLD) | Trộn attention regulation và response inhibition; hai construct có ranh giới/Factor ownership khác nhau | Không active ở dạng hiện tại; giữ legacy record; chỉ retire/xóa sau khi bạn duyệt |

Không có Component nào khác được đề xuất xóa trong vòng này.

## 4. Component–Factor Mapping

| Component IDs | Primary Factor | Related Factor(s) | Boundary note |
|---|---|---|---|
| CMP-0001 — Sức bền thể chất | THAN-03 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0002 — Sức mạnh thể chất | THAN-03 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0003 — Phối hợp vận động toàn thân | THAN-03 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0004 — Nhanh nhẹn và đổi hướng | THAN-03 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0005 — Linh hoạt và biên độ vận động | THAN-03 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0006 — Vận động tinh và khéo léo bàn tay | THAN-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0007 — Thăng bằng và định hướng cơ thể | THAN-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0008 — Nhịp điệu và phân biệt âm thanh | THAN-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0009 — Khám phá và phân biệt cảm giác | THAN-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0010 — Kiểm soát chú ý và dừng phản xạ | HOLD | TD-09 (attention part); inhibition unresolved | Legacy mixed construct; not active. |
| CMP-0011 — An toàn dưới nước | THAN-05 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0012 — Tự bảo vệ cơ thể và tìm trợ giúp | THAN-05 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0013 — Sơ cứu và ứng phó khẩn cấp | THAN-05 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0014 — An toàn ngoài trời và môi trường tự nhiên | THAN-05 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0015 — An toàn khi sử dụng dụng cụ và thiết bị gia đình | THAN-05 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0016 — An toàn giao thông và nơi công cộng | THAN-05 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0017 — Tự chăm sóc cá nhân | DS-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0018 — Việc nhà và quản lý không gian sống | DS-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0019 — Tự chuẩn bị và quản lý ăn uống | DS-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0020 — Tự xoay xở trong cộng đồng | DS-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0021 — Bảo quản và sửa chữa đồ dùng cơ bản | DS-04 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0022 — Đọc và đọc hiểu | TD-02 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0023 — Viết và biểu đạt bằng văn bản | TD-02 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0024 — Nói và trình bày bằng ngôn ngữ | TD-02 |  related GT-02 | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0025 — Tiếp cận và sử dụng ngoại ngữ | TD-02 |  related GT-02 | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0026 — Tư duy chiến thuật và dự báo nước đi | TD-05 |  related DS-01 | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0027 — Số học, đo lường và tính toán | TD-05 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0028 — Suy luận logic và giải đố | TD-05 |  related TD-03/TD-06 | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0029 — Tư duy thuật toán và quy trình | TD-05 |  related DS-06 | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0030 — Tư duy không gian và quan hệ cơ học | TD-05 | — | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |
| CMP-0031 — Nhận thức hệ thống và quy luật tự nhiên | TD-05 |  related TD-03/TD-06 | Mapping candidate; secondary link chỉ dùng khi nội dung thực sự được nhắm tới/đánh giá riêng. |

**Factor chưa có Component:** THAN-01, THAN-02; TAM-01..05; DUC-01..05; TQ-01..04; TD-01, TD-03, TD-04, TD-06..09; GT-01..05; DS-01..03, DS-05..08. Đây không phải thiếu sót tự động. Không tạo Component chỉ để cân đối số lượng.

## 5. Skill Decomposition — inventory cho 41 Factors

### Quy ước
- Các mục dưới đây là **candidate Skill**, chưa phải chuẩn năng lực đã kiểm định.
- Mỗi Factor có 3 candidate skill cluster ở vòng đầu; cần phân rã sâu hơn thành subskills/observable behaviors sau validation.
- `Primary` ownership mặc định là Factor trong heading. Related mapping chỉ được thêm khi có rationale.
- Không dùng để chẩn đoán, xếp hạng hoặc gắn nhãn trẻ.
- Không gán tuổi/mốc phát triển cứng ở bước này.

### THAN-01 — Dinh dưỡng & Chuyển hóa

- **SKL-0001 — Nhận biết tín hiệu đói/no/khát.**
- **SKL-0002 — Nhận biết nhóm thực phẩm và đa dạng khẩu phần.**
- **SKL-0003 — Thực hành vệ sinh và an toàn thực phẩm.**

### THAN-02 — Giấc ngủ & Nhịp sinh học

- **SKL-0004 — Nhận biết nhu cầu nghỉ ngơi.**
- **SKL-0005 — Thực hành routine trước giờ ngủ.**
- **SKL-0006 — Duy trì nhịp sinh hoạt và nhận biết yếu tố ảnh hưởng giấc ngủ.**

### THAN-03 — Vận động & Năng lực thể chất

- **SKL-0007 — Duy trì vận động và sức bền.**
- **SKL-0008 — Tạo/kiểm soát lực cơ.**
- **SKL-0009 — Phối hợp vận động, đổi hướng và điều chỉnh biên độ.**

### THAN-04 — Xử lý cảm giác & Điều phối cảm giác–vận động

- **SKL-0010 — Nhận biết/phân biệt tín hiệu cảm giác.**
- **SKL-0011 — Nhận biết vị trí cơ thể, tư thế và thăng bằng.**
- **SKL-0012 — Phối hợp cảm giác với hành động; điều khiển vận động tinh.**

### THAN-05 — Sinh tồn & Bảo vệ cơ thể

- **SKL-0013 — Nhận diện nguy cơ và hành vi an toàn.**
- **SKL-0014 — Đặt ranh giới cơ thể và tìm trợ giúp.**
- **SKL-0015 — Ứng phó khẩn cấp/sơ cứu phù hợp đào tạo; an toàn giao thông, ngoài trời và dụng cụ.**

### TAM-01 — Sự gắn bó & An toàn tâm lý

- **SKL-0016 — Tìm kiếm và tiếp nhận hỗ trợ an toàn.**
- **SKL-0017 — Biểu đạt nhu cầu trong quan hệ tin cậy.**
- **SKL-0018 — Tham gia tương tác và thử nghiệm trong môi trường an toàn.**

### TAM-02 — Tự nhận thức nội tâm

- **SKL-0019 — Nhận diện và gọi tên cảm xúc.**
- **SKL-0020 — Nhận diện nhu cầu, điểm mạnh, khó khăn và sở thích.**
- **SKL-0021 — Tự đánh giá và tự tin thực tế.**

### TAM-03 — Điều tiết & Quản lý cảm xúc

- **SKL-0022 — Nhận biết dấu hiệu cảm xúc tăng cường.**
- **SKL-0023 — Sử dụng chiến lược điều tiết phù hợp.**
- **SKL-0024 — Điều chỉnh biểu đạt và phục hồi sau kích hoạt cảm xúc.**

### TAM-04 — Khả năng phục hồi tâm lý

- **SKL-0025 — Đối diện thất bại và sai sót.**
- **SKL-0026 — Điều chỉnh sau thay đổi/nghịch cảnh.**
- **SKL-0027 — Học từ trải nghiệm khó khăn và duy trì định hướng hành động.**

### TAM-05 — Sự bình an, Lòng biết ơn & Niềm vui sống

- **SKL-0028 — Nhận biết trải nghiệm tích cực.**
- **SKL-0029 — Thực hành lòng biết ơn tự nguyện.**
- **SKL-0030 — Nuôi dưỡng hoạt động tạo niềm vui và nhận biết ảnh hưởng của so sánh xã hội.**

### DUC-01 — Trung thực & Chính trực

- **SKL-0031 — Nói thật và trình bày đúng sự việc.**
- **SKL-0032 — Giữ lời hứa và nhất quán hành động.**
- **SKL-0033 — Liêm chính học tập/sáng tạo; hành động chính trực khi không bị giám sát.**

### DUC-02 — Trách nhiệm & Nghĩa vụ

- **SKL-0034 — Nhận trách nhiệm về hành động.**
- **SKL-0035 — Thực hiện nghĩa vụ phù hợp vai trò.**
- **SKL-0036 — Sửa chữa hậu quả và báo sớm khi không thể hoàn thành.**

### DUC-03 — Lòng trắc ẩn & Thấu cảm xã hội

- **SKL-0037 — Nhận biết cảm xúc/nhu cầu người khác mà không áp đặt suy đoán.**
- **SKL-0038 — Phản hồi quan tâm và hỗ trợ phù hợp.**
- **SKL-0039 — Hành động sẻ chia và ứng xử có trách nhiệm trên môi trường số.**

### DUC-04 — Tôn trọng & Công bằng

- **SKL-0040 — Tôn trọng ranh giới và quyền riêng tư.**
- **SKL-0041 — Tôn trọng khác biệt.**
- **SKL-0042 — Hành xử công bằng và phản hồi an toàn trước bất công.**

### DUC-05 — Mục đích sống & Cống hiến (Ikigai)

- **SKL-0043 — Khám phá giá trị và điều có ý nghĩa.**
- **SKL-0044 — Kết nối sở thích/năng lực với nhu cầu xung quanh.**
- **SKL-0045 — Xây dựng định hướng đóng góp và phản tư về lựa chọn.**

### TQ-01 — Kỷ luật bản thân

- **SKL-0046 — Khởi động nhiệm vụ.**
- **SKL-0047 — Duy trì thói quen và cam kết ngắn hạn.**
- **SKL-0048 — Tự giám sát hành vi và quản lý yếu tố gây xao nhãng.**

### TQ-02 — Thiết lập mục tiêu & Lập kế hoạch

- **SKL-0049 — Xác định mục tiêu rõ ràng.**
- **SKL-0050 — Chia nhỏ mục tiêu thành bước.**
- **SKL-0051 — Sắp xếp trình tự/phụ thuộc và điều chỉnh kế hoạch.**

### TQ-03 — Quản lý thời gian

- **SKL-0052 — Ước lượng thời lượng nhiệm vụ.**
- **SKL-0053 — Ưu tiên công việc.**
- **SKL-0054 — Phân bổ thời gian, theo dõi và điều chỉnh lịch cá nhân.**

### TQ-04 — Kiên trì & Hoàn tất mục tiêu

- **SKL-0055 — Duy trì nỗ lực qua khó khăn thông thường.**
- **SKL-0056 — Chia mục tiêu dài hạn thành mốc tiến bộ.**
- **SKL-0057 — Hoàn tất, đánh giá và khép lại mục tiêu.**

### TD-01 — Tò mò

- **SKL-0058 — Đặt câu hỏi khám phá.**
- **SKL-0059 — Tìm kiếm trải nghiệm mới có chủ đích.**
- **SKL-0060 — Theo đuổi câu hỏi qua nhiều nguồn.**

### TD-02 — Ngôn ngữ & Đọc hiểu

- **SKL-0061 — Đọc hiểu văn bản.**
- **SKL-0062 — Viết để diễn đạt ý.**
- **SKL-0063 — Tổ chức ngôn ngữ nói; phát triển vốn từ và tiếp cận ngoại ngữ.**

### TD-03 — Tư duy phản biện

- **SKL-0064 — Phân biệt sự kiện, ý kiến và suy luận.**
- **SKL-0065 — Đánh giá nguồn và bằng chứng.**
- **SKL-0066 — Nhận diện giả định/ngụy biện và cân nhắc nhiều góc nhìn.**

### TD-04 — Tư duy sáng tạo

- **SKL-0067 — Tạo nhiều phương án.**
- **SKL-0068 — Kết hợp ý tưởng.**
- **SKL-0069 — Phát triển, thử nghiệm và cải tiến ý tưởng; biểu đạt sáng tạo.**

### TD-05 — Tư duy hệ thống & Logic

- **SKL-0070 — Sắp xếp thông tin và nhận diện quan hệ giữa thành phần.**
- **SKL-0071 — Suy luận nhân quả và dự đoán tác động dây chuyền.**
- **SKL-0072 — Tư duy số học, thuật toán, không gian và quy luật hệ thống.**

### TD-06 — Phân tích & Giải quyết vấn đề

- **SKL-0073 — Xác định và phát biểu vấn đề.**
- **SKL-0074 — Phân tích nguyên nhân.**
- **SKL-0075 — Đề xuất, thử nghiệm và đánh giá giải pháp.**

### TD-07 — Kỹ năng tự học

- **SKL-0076 — Xác định nhu cầu học.**
- **SKL-0077 — Tìm và chọn nguồn học.**
- **SKL-0078 — Tổ chức/truy hồi kiến thức, tự kiểm tra và vận dụng.**

### TD-08 — Cảm thụ thẩm mỹ & Nghệ thuật

- **SKL-0079 — Nhận biết yếu tố thẩm mỹ.**
- **SKL-0080 — Diễn giải trải nghiệm nghệ thuật.**
- **SKL-0081 — Nhận biết bối cảnh/phong cách và trao đổi về nghệ thuật.**

### TD-09 — Điều hòa sự chú ý

- **SKL-0082 — Định hướng và duy trì sự chú ý.**
- **SKL-0083 — Chọn lọc và chuyển đổi sự chú ý.**
- **SKL-0084 — Tái tập trung sau gián đoạn.**

### GT-01 — Lắng nghe thấu cảm

- **SKL-0085 — Lắng nghe không ngắt lời.**
- **SKL-0086 — Diễn giải và xác nhận cách hiểu.**
- **SKL-0087 — Nhận biết cảm xúc/nhu cầu trong giao tiếp.**

### GT-02 — Giao tiếp & Diễn đạt

- **SKL-0088 — Diễn đạt thông điệp rõ ràng.**
- **SKL-0089 — Điều chỉnh giao tiếp theo người nghe/bối cảnh.**
- **SKL-0090 — Giao tiếp phi ngôn ngữ và trình bày trước nhóm.**

### GT-03 — Hợp tác & Làm việc nhóm

- **SKL-0091 — Phối hợp vai trò và nhiệm vụ.**
- **SKL-0092 — Chia sẻ thông tin và hỗ trợ đồng đội.**
- **SKL-0093 — Đồng kiến tạo mục tiêu và cải thiện hợp tác.**

### GT-04 — Đàm phán & Giải quyết xung đột

- **SKL-0094 — Diễn đạt lợi ích và giới hạn.**
- **SKL-0095 — Tìm điểm chung và phương án thỏa thuận.**
- **SKL-0096 — Giải quyết bất đồng tôn trọng; nhận biết khi cần trợ giúp.**

### GT-05 — Dẫn dắt

- **SKL-0097 — Làm rõ mục tiêu nhóm.**
- **SKL-0098 — Điều phối vai trò và tiến độ.**
- **SKL-0099 — Khích lệ, hỗ trợ và trao quyền phù hợp.**

### DS-01 — Ra quyết định

- **SKL-0100 — Xác định lựa chọn và tiêu chí.**
- **SKL-0101 — Cân nhắc lợi ích, hệ quả và rủi ro.**
- **SKL-0102 — Đưa ra, giải thích và xem xét lại lựa chọn.**

### DS-02 — Quản lý dự án & Nguồn lực

- **SKL-0103 — Xác định phạm vi và đầu ra dự án.**
- **SKL-0104 — Lập kế hoạch mốc/phụ thuộc và phân bổ nguồn lực.**
- **SKL-0105 — Theo dõi tiến độ/chất lượng và quản lý rủi ro/thay đổi.**

### DS-03 — Thích nghi & Linh hoạt

- **SKL-0106 — Nhận biết thay đổi và bất định.**
- **SKL-0107 — Điều chỉnh chiến lược hành động.**
- **SKL-0108 — Thử nghiệm phương án thay thế và chuyển tiếp bối cảnh.**

### DS-04 — Tự lập sinh hoạt

- **SKL-0109 — Tự chăm sóc cá nhân.**
- **SKL-0110 — Quản lý đồ dùng/không gian và thực hiện việc nhà.**
- **SKL-0111 — Chuẩn bị ăn uống, giao dịch/di chuyển và sửa chữa đơn giản.**

### DS-05 — Quản lý tài chính cá nhân

- **SKL-0112 — Phân biệt nhu cầu và mong muốn.**
- **SKL-0113 — Lập ngân sách và theo dõi thu chi.**
- **SKL-0114 — Tiết kiệm, trì hoãn chi tiêu và nhận biết rủi ro tài chính.**

### DS-06 — Sử dụng công nghệ & AI

- **SKL-0115 — Sử dụng công cụ số để tạo giá trị.**
- **SKL-0116 — Tạo sản phẩm số và tư duy tự động hóa/lập trình.**
- **SKL-0117 — Sử dụng AI có kiểm chứng và xử lý sự cố cơ bản.**

### DS-07 — An toàn thông tin & Văn hóa số

- **SKL-0118 — Bảo vệ thông tin cá nhân/tài khoản.**
- **SKL-0119 — Nhận diện lừa đảo và quản lý dấu chân số.**
- **SKL-0120 — Ứng xử văn minh và tìm trợ giúp khi gặp sự cố số.**

### DS-08 — Cân bằng số (Digital Wellbeing)

- **SKL-0121 — Nhận biết tác động của sử dụng thiết bị.**
- **SKL-0122 — Thiết lập ranh giới và chuyển đổi khỏi hoạt động số.**
- **SKL-0123 — Lựa chọn nội dung có chủ đích và tự theo dõi cân bằng số.**

## 6. Component–Skill Mapping

Mapping primary Skill là điểm neo chính; related skills chỉ bổ sung khi nội dung/assessment thật sự nhắm tới phần giao thoa. Đây chưa phải Activity Mapping.

| Component ID | Primary Skill candidate(s) | Related Skill candidate(s) |
|---|---|---|
| CMP-0001 Sức bền thể chất | SKL-0009 | — |
| CMP-0002 Sức mạnh thể chất | SKL-0010 | — |
| CMP-0003 Phối hợp vận động toàn thân | SKL-0011 | SKL-0012; SKL-0017 |
| CMP-0004 Nhanh nhẹn và đổi hướng | SKL-0012 | — |
| CMP-0005 Linh hoạt và biên độ vận động | SKL-0013 | — |
| CMP-0006 Vận động tinh và khéo léo bàn tay | SKL-0018 | SKL-0085 (chỉ phần handwriting nếu đánh giá riêng) |
| CMP-0007 Thăng bằng và định hướng cơ thể | SKL-0015; SKL-0016 | SKL-0017 |
| CMP-0008 Nhịp điệu và phân biệt âm thanh | SKL-0019 | SKL-0014 |
| CMP-0009 Khám phá và phân biệt cảm giác | SKL-0014 | SKL-0015 |
| CMP-0010 Kiểm soát chú ý và dừng phản xạ | HOLD | SKL-0118..SKL-0122 chỉ sau khi tách legacy attention khỏi inhibition |
| CMP-0011 An toàn dưới nước | SKL-0020; SKL-0023 | — |
| CMP-0012 Tự bảo vệ cơ thể và tìm trợ giúp | SKL-0021 | SKL-0026; SKL-0057 |
| CMP-0013 Sơ cứu và ứng phó khẩn cấp | SKL-0023; SKL-0024 | — |
| CMP-0014 An toàn ngoài trời và môi trường tự nhiên | SKL-0020; SKL-0023 | — |
| CMP-0015 An toàn khi sử dụng dụng cụ và thiết bị gia đình | SKL-0020; SKL-0025 | SKL-0157; SKL-0160 |
| CMP-0016 An toàn giao thông và nơi công cộng | SKL-0020; SKL-0022 | SKL-0159; SKL-0142 |
| CMP-0017 Tự chăm sóc cá nhân | SKL-0155 | SKL-0005; SKL-0006 |
| CMP-0018 Việc nhà và quản lý không gian sống | SKL-0156; SKL-0157 | SKL-0050 |
| CMP-0019 Tự chuẩn bị và quản lý ăn uống | SKL-0158 | SKL-0002; SKL-0003 |
| CMP-0020 Tự xoay xở trong cộng đồng | SKL-0159 | SKL-0142; SKL-0161 |
| CMP-0021 Bảo quản và sửa chữa đồ dùng cơ bản | SKL-0160 | — |
| CMP-0022 Đọc và đọc hiểu | SKL-0084 | SKL-0087; SKL-0112 |
| CMP-0023 Viết và biểu đạt bằng văn bản | SKL-0085 | SKL-0126 |
| CMP-0024 Nói và trình bày bằng ngôn ngữ | SKL-0086 | SKL-0126; SKL-0129 |
| CMP-0025 Tiếp cận và sử dụng ngoại ngữ | SKL-0088 | SKL-0126 |
| CMP-0026 Tư duy chiến thuật và dự báo nước đi | SKL-0099; SKL-0100 | SKL-0143 |
| CMP-0027 Số học, đo lường và tính toán | SKL-0101 | SKL-0105; SKL-0107 |
| CMP-0028 Suy luận logic và giải đố | SKL-0097; SKL-0098 | SKL-0091; SKL-0106 |
| CMP-0029 Tư duy thuật toán và quy trình | SKL-0102 | SKL-0168 |
| CMP-0030 Tư duy không gian và quan hệ cơ học | SKL-0103 | SKL-0015 only if sensorimotor orientation is assessed |
| CMP-0031 Nhận thức hệ thống và quy luật tự nhiên | SKL-0099; SKL-0100; SKL-0104 | SKL-0090; SKL-0106 |

### Mapping integrity rules
1. Component 1:many Skill là quan hệ dự kiến; Component không thay thế chi tiết Skill.
2. Skill 1:many Component chỉ khi thực sự có ý nghĩa ngữ nghĩa; không tự động nhân đôi evidence.
3. Assessment sau này phải chọn Skill mục tiêu thực tế; không coi mọi Skill liên quan là đã đạt.
4. CMP-0010 đang HOLD, không tính là Component active.

## 7. Gap & Decision Register

| ID | Gap / issue | Kết luận hiện tại | Cách xử lý đề xuất |
|---|---|---|---|
| GAP-001 | Working Memory | Chưa có Skill độc lập; không đồng nghĩa TD-07 hoặc TD-05 | Giữ capability gap; nghiên cứu Factor ownership và observable construct |
| GAP-002 | Inhibitory Control / Response Inhibition | Không đồng nhất Attention Regulation hay general self-discipline | Giữ research candidate; không nhét vào TD-09/TQ-01 khi chưa review |
| GAP-003 | TD-09 vs TAM-03 | Attention Regulation đã có Factor TD-09 riêng | Skill chú ý nằm ở TD-09; không gộp vào TAM-03 |
| GAP-004 | THAN-04.5 | Component legacy trộn hai construct | HOLD; bạn duyệt trước khi retire/xóa |
| GAP-005 | Puberty & reproductive health literacy | Chưa có Skill/Component rõ trong inventory | Kiểm tra Knowledge Base + age-appropriate skills trước khi đề xuất Factor mới |
| GAP-006 | Health information literacy & help-seeking | Chưa được biểu diễn đầy đủ | Nghiên cứu ranh giới THAN-05, DS-07 và kiến thức sức khỏe |
| GAP-007 | Risk assessment | Đang phân tán trong safety/decision Skills | Xác định cross-cutting skill hay subskill; tránh tạo trùng |
| GAP-008 | Body autonomy & consent | Giao thoa bảo vệ bản thân và tôn trọng người khác | Primary THAN-05; related DUC-04; cần safeguarding review |
| GAP-009 | TD-08 evidence | Factor hiện thiếu indicators/assessment examples | Hoàn thiện observable indicators trước Activity mapping |
| GAP-010 | DS-06 / DS-07 | Công nghệ, an toàn, literacy và ethics có vùng giao nhau | Giữ hai Factor riêng; định nghĩa primary ownership theo Skill |

### Các dữ liệu nguồn cần làm sạch ở phase sau
- Tài liệu Component cũ ghi nhận 3 nhãn Activity–Factor: `Gốc`, `Nhánh`, `Phụ` (12 liên kết `Phụ`); chưa sửa vì thuộc Activity Mapping/data cleanup.
- Một số Component chưa có Activity chính; giữ lại và ghi nhận gap.
- Những liên kết Nhánh khó gán Component cần được kiểm tra khi bắt đầu Activity Mapping.

## 8. Age applicability & progression — quy tắc thiết kế

Giữ 5 age bands hiện hành: AB-01 0–5; AB-02 6–10; AB-03 11–14; AB-04 15–17; AB-05 18–23. Với mỗi Skill, bước sau cần xác định `age_applicability`, `developmental_expectation`, `autonomy_mode`, `support_level`, `observable_evidence`, `assessment_context`, `limitations`.

Không gán mốc tuổi cứng hoặc pass/fail nếu chưa có bằng chứng phù hợp. Tuổi chỉ là một chiều; năng lực nền, cơ hội thực hành, bối cảnh, ngôn ngữ, khuyết tật và hỗ trợ môi trường có thể ảnh hưởng quan sát.

## 9. Quality gates trước Activity Mapping

1. Definition: mỗi Skill có một năng lực chính và exclusions.
2. Boundary: phát hiện Skill gần trùng; có primary owner.
3. Factor ownership: mỗi Skill có Factor chính hoặc rationale cross-cutting.
4. Component utility: Component phải giúp coverage/organization; không có giá trị thì không cần giữ tầng này.
5. No double counting: một evidence không tự động chứng minh nhiều Skill.
6. Age progression: mô tả theo tuổi có bằng chứng và không mang tính chẩn đoán.
7. Safety: body safety, water, tools, health, public spaces và online interaction cần age/supervision constraints.
8. Evidence: phân biệt nghiên cứu, hướng dẫn chuyên gia, giả thuyết và validated assessment.
9. Provenance: mapping có source/version/confidence.
10. Owner review: Product Owner duyệt Activity–Component–Skill mapping trước khi sửa Activity Catalog.

## 10. Trạng thái thay đổi

### Đã phản ánh quyết định kiến trúc
- Component là taxonomy độc lập.
- Component dùng ID độc lập `CMP-xxxx`.
- Component–Factor mapping hỗ trợ nhiều-nhiều.
- Step 7 Impact Analysis được chấp thuận.
- Component và Skill là hai entity khác nhau.

### Chưa thực hiện
- Không thêm/xóa/gộp/tách/đổi ID 41 Factor.
- Không xóa Component; CMP-0010 chỉ HOLD chờ bạn review.
- Không ghi Skill/Component vào production database hoặc canonical repo.
- Không sửa Activity mapping, nhãn Gốc/Nhánh/Phụ hoặc Activity Catalog.
- Không phê duyệt Assessment rubric hay Age Model progression.

## 11. Review gate — trước Activity Mapping

**Chỉ có một Component cần bạn quyết định về retirement:** legacy `THAN-04.5` / CMP-0010. Khuyến nghị: không giữ active ở dạng trộn; giữ record cũ, tách attention sang TD-09 và để response inhibition trong research gap. Không xóa cho đến khi bạn duyệt.

Toàn bộ 30 Component còn lại được giữ trong draft. Skill inventory đã phủ đủ 41 Factor ở mức candidate clusters. Bước kế tiếp sau review là làm sâu các Skill cần thiết và chuẩn hóa Component–Skill mapping, sau đó mới trình bạn Activity–Component–Skill mapping.
