# ParentPal FamilySpace – Quy tắc nghiệp vụ V1.0

> Bản chép sang markdown từ file chữ của `FamilySpace_V1.0.docx` (cùng thư mục, tên ASCII `FamilySpace_Business_Logic_V1.0.docx`). Nội dung giữ nguyên; bảng chuyển thành bảng markdown và đặt ngay sau đoạn dẫn tương ứng (file chữ không ghi vị trí bảng, nếu lệch thì bản docx là bản gốc). **Tài liệu nghiệp vụ chuẩn cho FamilySpace (D-77): thay D-68, D-72, D-74 ở mọi điểm mâu thuẫn.**

*Phase 3 · System Design · Mục 8 Business Logic*

FamilySpace là không gian gia đình có một Owner, các Seat thành viên và kho license riêng. Owner quản lý thành viên, thiết bị và quyền trả phí. Một trẻ có thể đổi thiết bị, đổi quyền Free hoặc Subscribed, hoặc tạm ngắt liên kết mà vẫn giữ định danh và hồ sơ.

Tài liệu dùng cho nhóm sản phẩm, thiết kế và kiểm thử khi bàn giao nghiệp vụ FamilySpace, định danh, phân quyền, thiết bị, lịch và quyền riêng tư. Các mã Q dẫn về quyết định trong hội thoại gốc.

## 1  Mô hình FamilySpace và Seat

Quan hệ nghiệp vụ · FamilySpace quản lý Seat và License Pool. Membership gắn Identity vào Seat. License Pool cấp quyền cho Seat. Thiết bị gắn với Identity.

| Khái niệm | Ý nghĩa nghiệp vụ |
|---|---|
| FamilySpace | Không gian gia đình sở hữu Seat và License Pool. Một FamilySpace có đúng một Owner. |
| Seat | Vị trí của một thành viên theo vai trò Owner, Guardian hoặc Child. Trạng thái có người và quyền dịch vụ được quản lý độc lập. |
| Membership | Liên kết giữa Identity và Seat trong FamilySpace. Quyết định trẻ đang được quản lý và đồng bộ trong gia đình nào. |
| Identity và hồ sơ | Identity định danh người dùng. Hồ sơ giữ thông tin và dữ liệu phát triển của trẻ qua các lần đổi thiết bị hoặc tạm ngắt liên kết. |
| License và phân bổ | License là quyền trả phí thuộc FamilySpace. Phân bổ license vào Seat đủ điều kiện sẽ bật quyền Subscribed cho Seat đó. |
| Liên kết thiết bị | Gắn một thiết bị vào Identity để sử dụng ứng dụng trong ngữ cảnh quyền tương ứng. |

FS-01 · Q6–Q7 Mỗi trẻ chỉ có một liên kết FamilySpace hoạt động tại một thời điểm. Khi Owner hết hạn, áp dụng ngoại lệ giữ thành viên hiện hữu theo SUB-01.

| Sức chứa | Owner Free | Owner Subscribed |
|---|---|---|
| Owner | 1 | 1 |
| Guardian | 1 | 2 |
| Child | 1 | 3 |
| Tổng thành viên trong giới hạn | 3 | 6 |

## 2  Vai trò và ma trận quyền

PER-01 · Q1, Q6, Q17 Owner còn gọi là CaregiverF, chịu trách nhiệm lập kế hoạch và quản trị. Guardian là phụ huynh theo dõi, tương ứng Child_supervised trong hội thoại. Guardian sử dụng quyền theo vai trò mà không cần mua license. V1.0 có hai vai trò người lớn là Owner và Guardian.

Dấu “—” biểu thị quyền không được cấp trong phạm vi thao tác nêu ở dòng đó. Quyền thực hiện của Child phụ thuộc Membership và Child License, như ở mục 5.

| Hành động | Owner Free | Owner Subscribed | Guardian | Child |
|---|---|---|---|---|
| Tạo FamilySpace, hồ sơ Child, mời Guardian | Có, theo sức chứa | Có, theo sức chứa | — | — |
| Quản lý thành viên, pairing và thu hồi thiết bị Child | Có | Có | — | — |
| Mua và phân bổ license | Có | Có | — | — |
| Theo dõi lịch của trẻ | Có | Có | Có | Xem lịch của mình |
| Xem báo cáo | Trong phạm vi được phép | Trong phạm vi được phép | Chưa chốt | Xem dữ liệu của mình |
| Tạo, sửa và đồng bộ Bảng 1 | Có, thủ công | Có | — | Nhận và xem |
| Tạo, sửa bảng phụ và dùng AI lập kế hoạch | — | Có | — | Theo quyền cá nhân |
| Duyệt Request | — | Có | Dự kiến, chưa triển khai | Gửi theo quyền |
| Tư vấn với Pal | Giới hạn mỗi ngày | Theo quota gói | Không; chỉ Owner hỏi Pal (PER-03) | AI Companion khi Subscribed |
| Khởi tạo chuyển Owner | Có, theo điều kiện | Có, theo điều kiện | Tiếp nhận nếu đủ điều kiện | — |
| Đọc Journal riêng tư của trẻ | — | — | — | Chủ thể được xác thực |

### Quyền của Owner theo gói

PER-02 · Q17, Q21 Owner Free tạo, chỉnh tay và đồng bộ một bảng cơ bản là Bảng 1. Owner vẫn quản lý FamilySpace, thành viên, thiết bị và license, đồng thời có thể trò chuyện với Pal để nhận tư vấn trong giới hạn ngày. Số lượt chưa chốt.

PER-03 · Chủ sản phẩm chốt 03/12/2026 (sửa cùng ngày). Guardian tải **app người lớn** (cùng app với Owner). Sau khi đăng nhập có hai lựa chọn: **Tham gia bằng QR** vào FamilySpace của một Owner khác với vai trò Guardian, hoặc **Tạo FamilySpace** mới và thành Owner (luồng 4.1). **Chỉ Owner được hỏi Pal (AI).** Guardian theo dõi lịch của trẻ và hỗ trợ duyệt, không trò chuyện với Pal. Khi chuyển quyền Owner (OWN-01), người nhận dùng tiếp trên app đang có, không cài lại, và từ đó có quyền hỏi Pal; Owner cũ trở thành Guardian. Lượt hỏi tính theo hộ (FamilySpace). AI của trẻ là phần riêng, không thuộc Pal của phụ huynh.

> Sửa ngày 03/12/2026 (D-86): Guardian **không** trò chuyện với Pal; Guardian chỉ theo dõi trẻ (lịch, việc đã làm, tin con báo) và, ở gói Subscribe, duyệt yêu cầu của trẻ thay Owner (đợt sau). Phần còn lại của PER-03 giữ nguyên.

Owner Subscribed có thể tạo và sửa bảng phụ, lập kế hoạch chi tiết, dùng Pal để hỗ trợ lộ trình, cột mốc, điều chỉnh kế hoạch và đánh giá phát triển hoặc kết quả. Phạm vi kiểm tra cân bằng cho Bảng 1 cần làm rõ.

## 3  Phân bổ license và chuyển Owner

LIC-01 · Q2, Q22 Owner mua và quản lý license thay mặt FamilySpace. Owner License quyết định quyền quản lý nâng cao và sức chứa. Child License mở quyền cho Child Seat được cấp và có thời hạn độc lập với Owner License. Số license có thể được cấp đồng thời theo sức chứa Subscribed là một Owner License và tối đa ba Child License.

LIC-02 · Q4, Q23 Chuyển license giữa hai Child Seat đang hoạt động không yêu cầu Remove Child. Việc chuyển giữ nguyên Membership, hồ sơ, thiết bị và hạn thuê bao. Downgrade giữ dữ liệu và lịch sử.

LIC-03 · Q23 Giới hạn chuyển license là một lần mỗi tuần. Tổng hợp cuối diễn giải thành cửa sổ 7 ngày liên tục trên từng license. License trả về Pool do Remove Child vẫn giữ cooldown theo phương án này.

Ví dụ · Owner có ba trẻ A, B, C và một license L001. Ngày 01 cấp cho A, ngày 08 chuyển sang B. A vẫn là thành viên Free. Ngày 10 yêu cầu chuyển tiếp sang C bị từ chối. Nếu B bị Remove ngày 10, license về Pool và vẫn giữ cooldown. Ngày 15 có thể chuyển tiếp khi đủ 7 ngày tính từ lần chuyển trước.

| Thao tác | Điều kiện | Kết quả |
|---|---|---|
| Promote Child Seat | Seat có trẻ hoạt động và có Child License phù hợp để cấp | Seat nhận quyền Subscribed |
| Downgrade Child Seat | Owner thu hồi quyền trả phí hoặc license hết hiệu lực | Seat về Free. Nếu trẻ vẫn là thành viên thì Membership tiếp tục hoạt động. |
| Chuyển Child License | Owner chọn Seat đích có trẻ hoạt động, đủ điều kiện cooldown | Seat nguồn về Free và Seat đích lên Subscribed trong cùng một lần chuyển. |
| Remove Child | Owner ngắt liên kết trẻ khỏi Seat | Membership tạm khóa, Seat trống và Free. License đang cấp trở về Pool. |

### Chuyển quyền sở hữu

OWN-01 · Q8, Q20, Q23 Owner hiện tại khởi tạo và xác thực lại. Guardian đang hoạt động trong cùng FamilySpace xác nhận tiếp nhận. Khi hoàn tất, hai người hoán đổi vai trò. FamilySpace luôn có một Owner và số Guardian giữ nguyên.

OWN-02 Giữ nguyên định danh FamilySpace, license và lịch sử giao dịch của người thanh toán ban đầu. Owner mới tiếp nhận quyền sử dụng Owner License. Phương thức thanh toán không tự chuyển. Lưu lịch sử chuyển quyền để đối soát. Quyền riêng tư không tự mở rộng.

OWN-03 Mốc chuyển Owner là một lần mỗi tháng trong tổng hợp cuối, được diễn giải thành 30 ngày liên tục ở cấp FamilySpace. Owner mới dùng chung mốc chuyển của FamilySpace.

## 4  Định danh thiết bị và vòng đời thành viên

ID-01 · Q10, Q18 Owner tạo hồ sơ Child. ParentPal cấp một Identity riêng cho trẻ. Trẻ dùng QR để bắt đầu sử dụng mà không cần Gmail, mật khẩu, số điện thoại hoặc thao tác đăng nhập thủ công.

Owner tạo QR cho Child Identity trong FamilySpace. QR dùng một lần, có thời hạn ngắn.

Child App quét QR. ParentPal kiểm tra mã, Membership và giới hạn thiết bị trước khi chấp nhận liên kết.

Thiết bị được xác thực cho Child App và tự đăng nhập trong quyền Child. Parent App và Child App có thể cùng cài trên một máy, mỗi app dùng ngữ cảnh xác thực riêng. Phiên Child chỉ có quyền Child.

DEV-01 · Q9, Q19 Tối đa ba thiết bị cho Owner, hai cho Guardian và hai cho Child. Thiết bị dùng chung quyền dịch vụ của Seat tương ứng.

DEV-02 Khi mất hoặc đổi máy, Owner cấp QR mới cho cùng Child Identity. Nếu đã đủ hai máy, Owner chọn máy cũ để thu hồi trước khi kích hoạt máy mới. Thu hồi vô hiệu hóa cả liên kết thiết bị và phiên tương ứng. Ví dụ, trẻ có máy tính bảng và điện thoại bị mất. Owner thu hồi điện thoại, giữ máy tính bảng và ghép nối điện thoại thay thế.

### Vòng đời Membership

MEM-01 · Q11, Q15–Q16, Q22 Membership có thể ở Suspended vô thời hạn cho đến khi được liên kết lại hoặc có yêu cầu xóa riêng. Remove Device chỉ thu hồi thiết bị. Remove Child tạm ngắt quan hệ gia đình. Disconnected vẫn cho phép xem dữ liệu cá nhân qua phiên an toàn và liên kết lại bằng QR.

MEM-02 · Q12 Trẻ đủ 18 tuổi có thể tiếp tục sử dụng theo vai trò hiện tại hoặc ngừng sử dụng. Quyền đồng ý xử lý dữ liệu và quyền riêng tư của người trưởng thành được bảo đảm độc lập với vai trò Child.

| Bước | Kết quả nghiệp vụ |
|---|---|
| Active | Seat có thành viên. Child App nhận và đồng bộ dữ liệu theo quyền của Membership và license. |
| Remove Child → Suspended | Dừng đồng bộ và gửi nhận Request với gia đình. Seat trống, về Free và trả license về Pool. Identity và hồ sơ được giữ. Child App chuyển sang Disconnected. |
| Reactivate → Active | Kiểm tra Seat hợp lệ, sức chứa và giới hạn một FamilySpace đang hoạt động. Dùng lại Identity và pairing lại nếu cần. Trẻ trở về Free, Owner chủ động cấp license hợp lệ để Promote. |
| Delete hồ sơ | Hành động riêng, xử lý dữ liệu theo chính sách quyền riêng tư. |

## 5  Quyền sử dụng của trẻ và vòng đời thuê bao

| Tính năng Child App | Active Free | Active Subscribed | Disconnected |
|---|---|---|---|
| Nhận và xem lịch đang đồng bộ từ Owner đủ quyền | Có | Có | — |
| Xem lịch sử cá nhân và Journal | Có | Có | Có, qua phiên an toàn |
| Viết Journal thủ công | Có¹ | Có¹ | Chưa chốt |
| Cảnh báo an toàn | Có¹ | Có¹ | Chưa chốt |
| Đánh dấu hoàn thành, báo cáo kết quả | — | Có | — |
| Nhắc việc tự động, báo thức nâng cao | — | Có | — |
| AI Companion, AI lập kế hoạch và phân tích, AI cho Journal | — | Có | — |
| Gửi Request tới gia đình | Theo quyền² | Có | — |
| Khôi phục liên kết FamilySpace | — | — | Có, qua Reactivate và pairing nếu cần |

¹ Các quyền cơ bản được giữ từ ma trận trong hội thoại. ² Ma trận Q16 để điều kiện gửi Request ở Active Free theo quyền, phạm vi cụ thể chưa chốt.

SUB-01 · Q2, Q13, Q24 Owner License hết hạn đưa FamilySpace về giới hạn Free đối với việc thêm hoặc Reactivate. Thành viên và Seat đang có người được giữ, kể cả khi vượt ngưỡng Free. Owner tiếp tục quản lý và phân bổ Child License còn hiệu lực cho Seat đang có người theo cooldown.

SUB-02 Child License hết hạn đưa Child Seat về Free và giữ Membership, hồ sơ và lịch sử. Gia hạn Owner khôi phục sức chứa Subscribed và mở khóa các bảng bị Frozen do hết hạn. Gia hạn hoặc cấp lại Child License hợp lệ khôi phục quyền Subscribed cho Seat.

Ví dụ · Gia đình có ba Child và hai Guardian khi Owner hết hạn. Cả năm người vẫn là thành viên. Nếu một Child rời, hai Child còn lại đã vượt giới hạn Free, nên Owner chưa thể thêm hoặc Reactivate Child. Child License còn hạn tiếp tục hoạt động.

## 6  Bảng Frozen và quyền riêng tư

PLN-01 · Q17, Q21 Khi Owner License hết hạn, Bảng 1 vẫn được chỉnh tay và đồng bộ theo quyền Free. Bảng phụ được giữ nguyên ở trạng thái Frozen, có thể xem theo quyền. Owner không tạo thêm bảng phụ. Owner và AI không sửa cấu trúc hoặc nội dung bảng Frozen.

PLN-02 · Q2, Q25 Child còn license và Membership hoạt động được xem bảng Frozen, thực hiện nhiệm vụ đã lên lịch, nhận nhắc việc, đánh dấu hoàn thành, báo cáo kết quả và gửi Request. Các hành động thực thi không làm thay đổi nội dung kế hoạch. Owner Free không duyệt Request và hệ thống không tự động duyệt thay. Gia hạn Owner mở khóa các bảng đã giữ.

| Owner | Child | Kết quả chính |
|---|---|---|
| Subscribed | Subscribed | Owner lập và đồng bộ kế hoạch, duyệt Request. Child nhận và thực thi với quyền trả phí. |
| Subscribed | Free | Owner lập và đồng bộ lịch. Child nhận, xem lịch theo quyền Free. |
| Free | Subscribed | Owner chỉnh tay và đồng bộ Bảng 1. Child tiếp tục quyền trả phí và thực thi bảng phụ đã Frozen. Owner không duyệt Request. |
| Free | Free | Owner chỉnh tay và đồng bộ Bảng 1. Child xem lịch, dùng các quyền Free. |

Ví dụ · Bảng 1 có lịch sinh hoạt, Bảng 2 có lịch luyện đàn. Sau khi Owner hết hạn, Owner vẫn đổi giờ sinh hoạt ở Bảng 1 và đồng bộ. Child còn license vẫn nhận nhắc và báo kết quả luyện đàn ở Bảng 2. Đề nghị đổi giờ luyện đàn có thể được gửi nhưng Owner Free không duyệt được.

### Quyền riêng tư và lưu trữ

PRV-01 · Q18 Child App có thể dùng PIN riêng để bảo vệ truy cập trên thiết bị. Quyền tạo QR, đổi máy hoặc chuyển Owner không cấp quyền đọc Journal. Trẻ phải được xác thực an toàn trước khi dữ liệu riêng tư được khôi phục trên máy mới hoặc truy cập trong Disconnected Mode.

PRV-02 · Q5, Q14–Q15 Mốc 60 ngày áp dụng cho dọn dữ liệu dịch vụ hết hạn. Membership Suspended và dữ liệu cốt lõi tiếp tục được giữ theo chính sách tương ứng. Xóa hồ sơ là một hành động riêng theo chính sách quyền riêng tư.

| Nhóm dữ liệu | Xử lý theo chính sách hết hạn |
|---|---|
| Identity, Membership, hồ sơ phát triển, lịch sử kế hoạch và kết quả, Child Journal | Giữ dữ liệu cốt lõi |
| File tạm và bộ nhớ đệm AI | Dọn sau 60 ngày hết hạn dịch vụ |
| Dữ liệu dẫn xuất có thể tái tạo | Dọn sau 60 ngày nếu không còn cần thiết |
| Hội thoại AI | Theo chính sách lưu trữ áp dụng, thời hạn cụ thể chưa chốt |
| License hết hạn và thông tin giao dịch | Giữ thông tin giao dịch |

Ví dụ · Child hết license quá 60 ngày. ParentPal dọn dữ liệu tạm thuộc dịch vụ hết hạn, vẫn giữ hồ sơ phát triển, lịch sử kết quả và Journal. Nếu Owner đã Remove Child, Membership vẫn Suspended cho tới khi có thao tác phù hợp.

## 7  Checklist nghiệm thu nghiệp vụ

Tạo FamilySpace Free và Subscribed. Kiểm tra một Owner, sức chứa Child 1 hoặc 3 và Guardian 1 hoặc 2 theo gói. Thử liên kết cùng một Child vào FamilySpace thứ hai khi liên kết đầu còn hoạt động.

Xác minh Guardian theo dõi lịch bằng quyền vai trò và luồng duyệt Request của Guardian chưa có trong V1.0. Kiểm tra Owner Free xem báo cáo trong phạm vi được phép.

Cấp một license vào một Child Seat. Chuyển sang Seat khác khi đủ thời gian, giữ cả hai trẻ Active, giữ hạn license và lịch sử. Thử chuyển sớm và thử trả license về Pool rồi cấp lại trong cooldown.

Remove Child đang Subscribed. Kiểm tra Seat trống về Free, license về Pool, dừng sync và Request, Child chuyển Disconnected nhưng giữ dữ liệu cá nhân. Reactivate khi đủ sức chứa và kiểm tra trẻ trở về Free.

Ghép nối Child bằng QR một lần. Thử mã đã dùng hoặc hết hạn. Thử máy thứ ba và xác nhận Owner chọn máy thu hồi. Kiểm tra phiên máy cũ mất hiệu lực và phiên Child chỉ có quyền Child.

Chuyển Owner sang Guardian đang hoạt động với xác nhận hai bên. Xác minh hoán đổi vai trò, giữ FamilySpace và license, giữ lịch sử, không chuyển phương thức thanh toán, áp dụng cooldown chung.

Cho Owner License hết hạn khi đang vượt sức chứa Free. Giữ các thành viên hiện tại, chặn thêm hoặc Reactivate vượt ngưỡng và kiểm tra Child còn license vẫn hoạt động. Gia hạn Owner để khôi phục sức chứa.

Xác minh Owner Free chỉnh tay và đồng bộ Bảng 1, nhận tư vấn Pal theo giới hạn ngày. Bảng phụ Frozen giữ nội dung, hoạt động thực thi của Child Subscribed tiếp tục và Request không được tự duyệt.

Kiểm tra Child Free có thể xem lịch nhưng không đánh dấu hoàn thành, báo cáo hay nhận nhắc tự động. Kiểm tra Child hết license vẫn giữ Membership và hồ sơ.

Thử đổi máy qua QR và chuyển Owner. Kiểm tra quyền truy cập Journal vẫn cần xác thực của trẻ, kể cả khi Disconnected.

Qua mốc 60 ngày sau hết hạn, xác minh dọn đúng dữ liệu dịch vụ hết hạn và giữ dữ liệu cốt lõi. Kiểm tra hành động Delete riêng và không tự đổi vai trò khi trẻ đủ 18 tuổi.

### Nội dung cần đặc tả sau

Chốt cách đếm cửa sổ 7 và 30 ngày, thời điểm bắt đầu, biên thời gian và việc cấp lại từ Pool. Xác nhận cách hiểu mốc chuyển Owner theo tháng và áp dụng cooldown cho lần cấp đầu.

Chốt thời hạn QR, giới hạn tần suất, xử lý ghép nối đồng thời, khôi phục khi Owner mất tài khoản và cách bảo vệ Journal khi đổi máy hoặc mất PIN.

Chốt quota Pal, đơn vị tính lượt, mốc đặt lại ngày và quy tắc kiểm tra cân bằng cho Bảng 1.

Chốt phạm vi Request của Child Free, luồng xử lý Request tồn đọng sau gia hạn, quyền báo cáo của Guardian và Journal thủ công khi Disconnected.

Chốt danh mục dọn dữ liệu chi tiết, thời hạn hội thoại AI, quy trình Delete và kiểm thử quyền riêng tư.

## 7b  Quyết định bổ sung của chủ sản phẩm (01/12/2026, D-82)

Các điểm dưới đây thay cách hiểu ở mục 3 (LIC-03), mục 7 ("Nội dung cần đặc tả sau") và phần dùng thử. Nguồn: `Owner_Decision_Log_20261115.md`, dòng D-82.

| Điểm | Quyết định |
|---|---|
| Cooldown chuyển Child License | 7 ngày liên tục, tính từ **lần chuyển gần nhất** của license đó. Cấp lần đầu không đặt mốc, nên lần chuyển đầu tiên làm được ngay. |
| Thế nào là "chuyển" | License đổi sang con khác con giữ nó lần trước, kể cả khi đi qua Pool (trả về kho rồi cấp con khác, hoặc Remove Child rồi cấp con khác). Trả về kho rồi cấp lại đúng con cũ không phải chuyển. |
| Dùng thử | Mỗi FamilySpace một lần: 1 Owner License + 1 Child License, 10 ngày. Chỉ bật được **từ ngày thứ 3** kể từ ngày tạo FamilySpace (ngày tạo là ngày 1, theo giờ Việt Nam). Vẫn chặn máy hoặc email đã dùng thử. |
| Child License dùng thử | Phụ huynh chọn Seat để kích hoạt. Không chọn thì license nằm trong Pool, phụ huynh cấp sau ở màn License. Không tự gán cho con nào. |
| Owner License hết hạn | Owner vẫn cấp, chuyển, trả về Pool các Child License còn hạn (theo cooldown). Chỉ bị giới hạn Free khi thêm con hoặc Reactivate. |
| Child License hết hạn | Con về bản Free (xem lịch, check-in, "Báo bố mẹ ngay"). Hồ sơ và máy đã ghép giữ nguyên. |
| Trần token Pal mỗi ngày | 30k / 60k / 90k (Free / Dùng thử / Trả phí) là số tạm; chốt sau khi test. Lượt hỏi 10 / 20 / 30 câu đã chốt (D-81). |

Ví dụ theo D-82 · License L001, ba con A, B, C. Ngày 01 cấp cho A (không đặt mốc). Ngày 02 chuyển sang B (được ngay, đặt mốc ngày 02). Ngày 05 trả về Pool. Ngày 06 cấp lại cho B: được (cùng con). Ngày 06 cấp cho C: bị từ chối, chuyển được từ ngày 09.

## 8  Đối chiếu các quyết định Q1 đến Q25

Nguồn quyết định · Hội thoại “Phân biệt thiết bị bố mẹ con cái”, các lượt chốt Q1–Q25.

| Mã | Quyết định áp dụng trong V1.0 | Tham chiếu |
|---|---|---|
| Q1 | Owner quản lý và điều chỉnh. Guardian theo dõi, không cần license, duyệt Request là tính năng tương lai. | PER-01 |
| Q2 | Child License độc lập. Owner hết hạn không duyệt Request. Quyền lịch được làm rõ ở Q21 và Q25. | SUB-01, PLN-01–02 |
| Q3 | Child Free không đánh dấu hoàn thành hoặc báo cáo. | Mục 5 |
| Q4 | Owner được chuyển license. Q23 thay thế điều kiện Remove Child trước khi chuyển. | LIC-02 |
| Q5 | Giữ mốc 60 ngày. Q14 xác định phạm vi dữ liệu được dọn. | PRV-02 |
| Q6 | Owner là CaregiverF, bỏ Co-Parent. Free 1 Child và 1 Guardian, Subscribed 3 Child và 2 Guardian. | FS-01, PER-01 |
| Q7 | Một Child chỉ có một FamilySpace hoạt động tại một thời điểm. | FS-01 |
| Q8 | Chuyển Owner có xác thực, xác nhận, bảo toàn FamilySpace, license, lịch sử và quyền riêng tư. | OWN-01–02 |
| Q9 | Owner chọn thiết bị cần thu hồi khi đã đủ giới hạn. | DEV-02 |
| Q10 | Child ghép nối bằng QR trực tiếp, không cần Gmail hay đăng nhập thủ công. | ID-01 |
| Q11 | Remove tạm khóa Membership và dừng đồng bộ cho tới khi liên kết lại. | MEM-01 |
| Q12 | Đủ 18 tuổi không tự đổi vai trò hoặc tách gia đình. | MEM-02 |
| Q13 | Hết hạn Owner giữ thành viên và áp dụng giới hạn Free cho thêm hoặc kích hoạt lại. | SUB-01 |
| Q14 | Giữ dữ liệu cốt lõi và dọn dữ liệu dịch vụ hết hạn sau 60 ngày. | PRV-02 |
| Q15 | Suspend vô thời hạn, Delete là hành động riêng. | MEM-01 |
| Q16 | Child App chuyển Disconnected khi Membership bị Suspend. | MEM-01, mục 5 |
| Q17 | Owner Free có tư vấn Pal giới hạn hằng ngày và một bảng thủ công có đồng bộ. | PER-02 |
| Q18 | QR một lần, thời hạn ngắn, PIN cục bộ và bảo vệ Journal khi khôi phục. | ID-01, PRV-01 |
| Q19 | Giới hạn thiết bị lần lượt là Owner 3, Guardian 2 và Child 2. | DEV-01 |
| Q20 | Chỉ chuyển Owner sang Guardian đang hoạt động. Owner cũ trở thành Guardian. | OWN-01 |
| Q21 | Đóng băng bảng phụ, giữ quyền chỉnh tay và đồng bộ Bảng 1. | PLN-01 |
| Q22 | FamilySpace quản lý license theo Seat. Remove Child trả license về Pool và Seat về Free. | LIC-01, MEM-01 |
| Q23 | Chuyển license giữ Membership, giới hạn theo tuần. Chuyển Owner có giới hạn theo tháng. | LIC-02–03, OWN-03 |
| Q24 | Giữ thành viên và Child License còn hiệu lực khi Owner hết hạn. Kiểm tra sức chứa khi thêm hoặc Reactivate. | SUB-01 |
| Q25 | Child còn license tiếp tục thực thi kế hoạch Frozen. Nội dung bảng vẫn bị khóa. | PLN-02 |

