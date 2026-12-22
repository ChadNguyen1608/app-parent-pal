# ParentBestPal --- Development Coverage Audit

## DCF Inventory V0.2, Factor Mapping V0.2 và Coverage Analysis V0.1

**Trạng thái:** Working report; không phải thay đổi chính thức của 41
Development Factors.\
**Phạm vi:** Bước 1 refine DCF; Bước 2 mapping DCF ↔ 41 Factor; Bước 3
Coverage Analysis.

## 1. Executive Summary

Đã rà soát cấu trúc 15 Development Domains và 136 Capability V0.1, làm
rõ một số ranh giới khái niệm, mapping với 41 Factor baseline và phân
tích coverage.

Kết luận chính:

1.  Không nên xem 136 Capability V0.1 là danh mục bất biến. Inventory có
    cả năng lực, kiến thức, thói quen, quá trình phát triển và kết
    quả/chỉ báo.
2.  41 Factor có độ bao phủ tương đối tốt ở thể chất, vận động, ngôn
    ngữ, cảm xúc, quan hệ xã hội, tự chủ, học tập và kỹ năng đời sống.
3.  Gap nổi bật: Working Memory; Memory/Retrieval; Inhibitory Control;
    Puberty & Reproductive Health Literacy; Health Information Literacy;
    Risk Assessment; Body Autonomy & Consent; Help-seeking; Career/Work
    Readiness.
4.  Factor có nguy cơ cần làm rõ phạm vi: THAN-01, THAN-05, TD-05,
    TD-07, TAM-02, DS-01, DS-03, DS-06, DS-07, DUC-05.
5.  Chưa có cơ sở để tự động thêm Factor. Một số gap phù hợp hơn với
    Knowledge Base, Developmental Indicator, Assessment Criteria hoặc
    nội dung giáo dục.
6.  Giữ nguyên 7 Pillars/41 Factor baseline. Không đổi mã, thêm/xóa/gộp
    Factor; không thay đổi Component, Activity Mapping, Assessment,
    Scheduling Algorithm hoặc Blueprint.

## 2. Quy tắc mapping và coverage

**Quan hệ** - **Direct:** Factor trực tiếp bao hàm Capability. -
**Partial:** Factor bao hàm một phần, còn nội dung đáng kể chưa được đại
diện. - **Related:** Có liên quan nhưng không đủ căn cứ tính là bao
phủ. - **No direct mapping:** Chưa có Factor phù hợp.

**Trạng thái** - **Covered:** Mapping Direct đủ với nội hàm đang xét. -
**Partially Covered:** Có mapping nhưng còn phần thiếu hoặc boundary
chưa rõ. - **Uncovered:** Chưa có Factor đại diện phù hợp. -
**Overlapping:** Nhiều Factor cùng chạm một Capability; cần làm rõ ranh
giới. - **Not Applicable / Reclassify:** Mục là outcome, indicator,
context hoặc process, không phải năng lực độc lập để map trực tiếp.

`Related` không được tính là `Covered`. Mapping nhiều Factor không có
nghĩa tất cả Factor cần mở rộng.

## 3. Bước 1 --- DCF Inventory V0.2

### 3.1 Cấu trúc 15 Domain

  -----------------------------------------------------------------------
  ID                      Domain                  Cách hiểu sau refine
  ----------------------- ----------------------- -----------------------
  DCF-01                  Physical & Biological   Sức khỏe, chức năng
                          Development             sinh học và hành vi
                                                  chăm sóc sức khỏe

  DCF-02                  Sensory & Motor         Xử lý cảm giác, nhận
                          Development             biết cơ thể và phối hợp
                                                  vận động

  DCF-03                  Cognitive Development   Nhận thức, trí nhớ, suy
                                                  luận và xử lý thông tin

  DCF-04                  Language &              Hiểu và sử dụng ngôn
                          Communication           ngữ trong giao tiếp
                          Development             

  DCF-05                  Executive Function &    Điều hành nhận thức và
                          Self-Regulation         tự điều chỉnh hành vi

  DCF-06                  Emotional Development & Nhận biết, biểu đạt,
                          Well-being              điều tiết cảm xúc và
                                                  well-being

  DCF-07                  Social Relationship &   Quan hệ, thấu cảm và
                          Interpersonal           năng lực tương tác
                          Competence              

  DCF-08                  Identity,               Bản sắc, tự nhận thức,
                          Self-awareness & Agency quyền chủ động và tự
                                                  vận động

  DCF-09                  Moral, Ethical & Civic  Lý luận đạo đức, hành
                          Development             vi có trách nhiệm và
                                                  công dân

  DCF-10                  Learning & Knowledge    Động lực, chiến lược,
                          Development             tiếp thu và vận dụng
                                                  tri thức

  DCF-11                  Creativity & Aesthetic  Tưởng tượng, tạo ý
                          Development             tưởng, biểu đạt và cảm
                                                  thụ

  DCF-12                  Autonomy & Practical    Tự chăm sóc, quản lý
                          Life Skills             đời sống và kỹ năng
                                                  thực tế

  DCF-13                  Digital, Media & AI     Sử dụng, đánh giá và
                          Competence              sáng tạo trong môi
                                                  trường số

  DCF-14                  Personal Safety, Health Nhận diện nguy cơ, bảo
                          Literacy & Risk         vệ bản thân và tìm trợ
                          Management              giúp

  DCF-15                  Career, Work & Adult    Khám phá nghề,
                          Transition              readiness và chuyển
                                                  tiếp vai trò trưởng
                                                  thành
  -----------------------------------------------------------------------

### 3.2 Quy tắc phân loại Capability

Mỗi Capability được xem theo một trong các loại: Skill/Capacity;
Knowledge/Literacy; Habit/Behavior; Developmental Process;
Outcome/Indicator; Context-dependent Capability.

Các chỉnh lý chính so với V0.1:

  --------------------------------------------------------------------------
  Capability V0.1         Xử lý V0.2                 Lý do
  ----------------------- -------------------------- -----------------------
  CAP-01-01 Physical      Outcome/Indicator          Tăng trưởng là quá
  Growth & Development                               trình/kết quả, không
                                                     phải năng lực trẻ chủ
                                                     động thực hiện

  CAP-01-02 Nutrition &   Tách cách đọc thành        Biết và thực hành là
  Dietary Awareness       nutrition knowledge và     hai lớp khác nhau
                          healthy eating behavior    

  CAP-01-06 Body          Làm rõ interoceptive       Tránh gộp cảm nhận tín
  Awareness &             awareness và recognition   hiệu với hành vi tự
  Physiological Needs     of physiological needs     chăm sóc

  CAP-01-07 Puberty &     Health Knowledge/Literacy  Là kiến thức sức khỏe
  Reproductive Health                                theo tuổi, không phải
  Awareness                                          một hành vi đơn nhất

  CAP-01-08 Health        Habit/Behavior cluster     Có thể quan sát qua
  Maintenance Habits                                 hành vi phòng ngừa và
                                                     chăm sóc sức khỏe

  CAP-02-06 Hand-Eye      Giữ riêng, cho phép        Là phối hợp tích hợp,
  Coordination            cross-map                  không ép vào gross/fine
                                                     motor duy nhất

  CAP-03-01 Perception &  Tách sensory detection     Cảm nhận giác quan và
  Recognition             khỏi cognitive recognition nhận diện/diễn giải là
                                                     hai tầng khác nhau

  CAP-03-02 Memory        Memory Processes &         Không coi toàn bộ hình
  Formation & Retrieval   Retrieval Capability       thành trí nhớ là kỹ
                                                     năng trực tiếp

  CAP-03-03 Information   Cognitive Process /        Quá rộng, chồng lấn
  Processing              umbrella construct         perception, memory,
                                                     reasoning, attention

  CAP-05-05 Goal-Directed Goal-Directed Action       Là biểu hiện tích hợp
  Behavior                cluster                    của mục tiêu, kế hoạch,
                                                     khởi động, giám sát và
                                                     duy trì

  CAP-05-06 Planning &    Phân biệt personal         Tránh map DS-02 vào mọi
  Organization            planning với               kế hoạch cá nhân
                          project/resource planning  

  CAP-05-09 Performance   Monitoring-to-Adjustment   Là chu trình nhận phản
  Adjustment              Loop                       hồi, so mục tiêu và
                                                     điều chỉnh

  CAP-06-07 Psychological Reclassify thành           Có nguy cơ trùng
  Adaptation              process/capability tùy     resilience và
                          định nghĩa cuối            adaptability

  CAP-07-03 Perspective   Giữ riêng với Empathy      Hiểu góc nhìn không
  Taking                                             đồng nhất với cảm
                                                     nhận/quan tâm cảm xúc

  CAP-08-03 Self-esteem & Self-concept               Không mặc định tương
  Self-worth              construct/outcome          đương TAM-02

  CAP-08-06 Personal      Giữ riêng với Autonomy in  Agency là khởi
  Agency                  Choices                    xướng/tác động;
                                                     autonomy là tự chủ lựa
                                                     chọn

  CAP-09-06 Ethical       Phân biệt với Moral        Judgment là áp dụng
  Judgment                Reasoning                  nguyên tắc vào tình
                                                     huống

  CAP-10-05 Knowledge     Learning Outcome           Tiếp thu kiến thức là
  Acquisition                                        kết quả, không phải
                                                     năng lực đơn nhất

  CAP-10-06 Knowledge     Knowledge Structuring      Có thể quan sát qua
  Organization            Capability                 phân loại, kết nối,
                                                     biểu diễn tri thức

  CAP-12-08 Independent   Integrated Life Outcome    Kết quả tích hợp nhiều
  Living                                             kỹ năng

  CAP-13-01 Digital Tool  Operational Skill          Khác với literacy và
  Operation                                          judgment

  CAP-13-02 Information & Giữ là Literacy Capability Có giao thoa TD-03
  Media Literacy                                     nhưng rộng hơn

  CAP-14-03 Body Autonomy Safety/Rights Literacy     Cần thể hiện rõ trong
  & Consent                                          bảo vệ cơ thể và ranh
                                                     giới cá nhân

  CAP-15-09 Postsecondary Transition Outcome /       Phụ thuộc hệ thống giáo
  Transition              Context                    dục và điều kiện xã hội
  --------------------------------------------------------------------------

Các chỉnh lý trên không xóa Capability khỏi nguồn truy vết; chúng ngăn
việc ép mọi mục thành Factor.

### 3.3 Age Bands

Giữ 5 age bands: AB-01 0--5; AB-02 6--10; AB-03 11--14; AB-04 15--17;
AB-05 18--23. Các mã F/D/A/C chỉ biểu thị xu hướng phát triển, không
phải milestone, ngưỡng đạt/không đạt hay tiêu chí chẩn đoán.

## 4. Bước 2 --- Mapping DCF ↔ 41 Factor

Bảng dưới đây là mapping audit-level. `Related` không được tính là
Covered.

### DCF-01 --- Physical & Biological Development

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-01-01 Physical      ---                     Outcome/Indicator; Not
  Growth & Development                            a Factor capability

  CAP-01-02 Nutrition &   THAN-01                 Partial; Partially
  Dietary Awareness                               Covered

  CAP-01-03 Sleep &       THAN-02                 Direct; Covered
  Circadian Health                                

  CAP-01-04 Physical      THAN-03                 Direct; Covered
  Fitness & Endurance                             

  CAP-01-05 Strength,     THAN-03                 Direct; Covered
  Mobility & Flexibility                          

  CAP-01-06 Body          THAN-04; THAN-05        Partial/Related;
  Awareness &                                     Partially Covered
  Physiological Needs                             

  CAP-01-07 Puberty &     THAN-05                 Related; Uncovered
  Reproductive Health                             pending scope check
  Awareness                                       

  CAP-01-08 Health        THAN-05; THAN-01;       Partial; Partially
  Maintenance Habits      THAN-02                 Covered
  -----------------------------------------------------------------------

### DCF-02 --- Sensory & Motor Development

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-02-01 Sensory       THAN-04                 Direct; Covered
  Processing                                      

  CAP-02-02 Sensory       THAN-04                 Direct; Covered
  Integration                                     

  CAP-02-03 Body Position THAN-04                 Direct; Covered
  & Movement Awareness                            

  CAP-02-04 Gross Motor   THAN-03                 Direct; Covered
  Coordination                                    

  CAP-02-05 Fine Motor    THAN-04                 Direct; Covered
  Coordination                                    

  CAP-02-06 Hand-Eye      THAN-03; THAN-04        Partial; Partially
  Coordination                                    Covered

  CAP-02-07 Balance &     THAN-04                 Direct; Covered
  Postural Control                                

  CAP-02-08 Rhythm &      THAN-04                 Direct; Covered
  Movement                                        
  Synchronization                                 
  -----------------------------------------------------------------------

### DCF-03 --- Cognitive Development

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-03-01 Perception &  THAN-04; TD-05          Related; boundary
  Recognition                                     review

  CAP-03-02 Memory        ---                     Uncovered
  Formation & Retrieval                           

  CAP-03-03 Information   TD-03; TD-05; TD-06     Related; umbrella
  Processing                                      process, reclassify

  CAP-03-04 Logical       TD-05                   Direct; Covered
  Reasoning                                       

  CAP-03-05 Causal        TD-05                   Direct; Covered
  Reasoning                                       

  CAP-03-06 Critical      TD-03                   Direct; Covered
  Thinking                                        

  CAP-03-07 Spatial       TD-05                   Partial; Partially
  Reasoning                                       Covered

  CAP-03-08 Quantitative  TD-05                   Partial; Partially
  & Mathematical                                  Covered
  Reasoning                                       

  CAP-03-09 Abstract      TD-04; TD-05            Partial; Partially
  Thinking                                        Covered

  CAP-03-10 Problem       TD-06                   Direct; Covered
  Analysis                                        

  CAP-03-11 Pattern       TD-05                   Partial; Partially
  Recognition                                     Covered
  -----------------------------------------------------------------------

### DCF-04 --- Language & Communication Development

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-04-01 Receptive     TD-02; GT-01            Partial; Partially
  Language                                        Covered

  CAP-04-02 Expressive    TD-02; GT-02            Partial; Partially
  Language                                        Covered

  CAP-04-03 Vocabulary    TD-02                   Direct; Covered
  Development                                     

  CAP-04-04 Reading       TD-02                   Direct; Covered
  Comprehension                                   

  CAP-04-05 Writing &     TD-02; GT-02            Partial; Partially
  Written Expression                              Covered

  CAP-04-06 Verbal        GT-02                   Direct; Covered
  Communication                                   

  CAP-04-07 Non-verbal    GT-02                   Direct; Covered
  Communication                                   

  CAP-04-08 Pragmatic     GT-01; GT-02            Partial; Partially
  Communication                                   Covered

  CAP-04-09 Multilingual  TD-02                   Direct; Covered
  Competence                                      
  -----------------------------------------------------------------------

### DCF-05 --- Executive Function & Self-Regulation

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-05-01 Working       ---                     Uncovered
  Memory                                          

  CAP-05-02 Inhibitory    TQ-01; TAM-03           Partial/Related;
  Control                                         Partially Covered

  CAP-05-03 Cognitive     DS-03                   Partial; Partially
  Flexibility                                     Covered

  CAP-05-04 Attention     TD-09                   Direct; Covered
  Regulation                                      

  CAP-05-05 Goal-Directed TQ-01; TQ-02; TQ-04     Partial; Partially
  Behavior                                        Covered

  CAP-05-06 Planning &    TQ-02; DS-02            Partial; Partially
  Organization                                    Covered

  CAP-05-07 Task          TQ-01                   Direct; Covered
  Initiation                                      

  CAP-05-08               TQ-01; TAM-02           Partial; Partially
  Self-Monitoring                                 Covered

  CAP-05-09 Performance   DS-03; TD-06            Partial; Partially
  Adjustment                                      Covered
  -----------------------------------------------------------------------

### DCF-06 --- Emotional Development & Well-being

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-06-01 Emotion       TAM-02; TAM-03          Partial; Partially
  Recognition                                     Covered

  CAP-06-02 Emotion       TAM-02; GT-02           Partial; Partially
  Expression                                      Covered

  CAP-06-03 Emotion       TAM-03                  Direct; Covered
  Regulation                                      

  CAP-06-04 Stress        TAM-03; TAM-04          Partial; Partially
  Management                                      Covered

  CAP-06-05 Emotional     TAM-04                  Direct; Covered
  Resilience                                      

  CAP-06-06 Frustration   TAM-03; TAM-04          Partial; Partially
  Tolerance                                       Covered

  CAP-06-07 Psychological TAM-04; DS-03           Partial/Related;
  Adaptation                                      Partially Covered

  CAP-06-08 Positive      TAM-05                  Direct; Covered
  Well-being                                      

  CAP-06-09 Help-seeking  TAM-01; GT-02           Related; gap remains
  for Emotional Needs                             
  -----------------------------------------------------------------------

### DCF-07 --- Social Relationship & Interpersonal Competence

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-07-01 Attachment &  TAM-01                  Direct; Covered
  Relationship Formation                          

  CAP-07-02 Empathy       DUC-03; GT-01           Partial; Partially
                                                  Covered

  CAP-07-03 Perspective   DUC-03; GT-01           Partial; Partially
  Taking                                          Covered

  CAP-07-04 Social        GT-01; GT-02            Partial; Partially
  Interaction                                     Covered

  CAP-07-05 Cooperation & GT-03                   Direct; Covered
  Collaboration                                   

  CAP-07-06 Conflict      GT-04                   Direct; Covered
  Resolution                                      

  CAP-07-07 Negotiation   GT-04                   Direct; Covered

  CAP-07-08 Social        DUC-04; TAM-01          Partial; Partially
  Boundary Awareness                              Covered

  CAP-07-09 Leadership &  GT-05; GT-03            Partial; Partially
  Group Participation                             Covered

  CAP-07-10 Relationship  TAM-01; GT-03; DUC-03   Partial; Partially
  Maintenance                                     Covered
  -----------------------------------------------------------------------

### DCF-08 --- Identity, Self-awareness & Agency

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-08-01               TAM-02                  Direct; Covered
  Self-awareness                                  

  CAP-08-02 Strength &    TAM-02                  Direct; Covered
  Limitation Awareness                            

  CAP-08-03 Self-esteem & TAM-02; TAM-05          Partial; Partially
  Self-worth                                      Covered

  CAP-08-04 Personal      TAM-02; DUC-05          Partial; Partially
  Identity Formation                              Covered

  CAP-08-05 Personal      DUC-05; DUC-01          Partial; Partially
  Values Awareness                                Covered

  CAP-08-06 Personal      DS-01; TQ-01; DUC-02    Related; Partially
  Agency                                          Covered

  CAP-08-07 Autonomy in   DS-01; TQ-02            Partial; Partially
  Choices                                         Covered

  CAP-08-08 Purpose &     DUC-05                  Direct; Covered
  Meaning Exploration                             

  CAP-08-09 Self-advocacy GT-02; DUC-04; DS-01    Related; Partially
                                                  Covered
  -----------------------------------------------------------------------

### DCF-09 --- Moral, Ethical & Civic Development

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-09-01 Moral         DUC-04; DUC-01          Partial; Partially
  Reasoning                                       Covered

  CAP-09-02 Honesty &     DUC-01                  Direct; Covered
  Integrity                                       

  CAP-09-03               DUC-02                  Direct; Covered
  Responsibility                                  

  CAP-09-04 Fairness &    DUC-04                  Direct; Covered
  Justice Awareness                               

  CAP-09-05 Respect for   DUC-04; DUC-03          Partial; Partially
  Rights & Diversity                              Covered

  CAP-09-06 Ethical       DUC-01; DUC-04; DS-01   Partial; Partially
  Judgment                                        Covered

  CAP-09-07 Social        DUC-02; DUC-03; DUC-05  Partial; Partially
  Responsibility                                  Covered

  CAP-09-08 Civic         DUC-03; DUC-05          Related; gap/context
  Participation                                   review

  CAP-09-09 Environmental DUC-05; DUC-02          Partial; Partially
  Responsibility                                  Covered
  -----------------------------------------------------------------------

### DCF-10 --- Learning & Knowledge Development

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-10-01 Curiosity &   TD-01                   Direct; Covered
  Inquiry                                         

  CAP-10-02 Learning      TD-01; TAM-05           Partial; Partially
  Motivation                                      Covered

  CAP-10-03 Learning      TD-07                   Direct; Covered
  Strategies                                      

  CAP-10-04 Independent   TD-07                   Direct; Covered
  Learning                                        

  CAP-10-05 Knowledge     TD-07; TD-02            Related; learning
  Acquisition                                     outcome

  CAP-10-06 Knowledge     TD-07; TD-05            Partial; Partially
  Organization                                    Covered

  CAP-10-07 Knowledge     TD-07; TD-06            Partial; Partially
  Application                                     Covered

  CAP-10-08 Metacognition TD-07; TAM-02           Partial; Partially
                                                  Covered

  CAP-10-09 Learning      TD-07; TAM-02           Partial; Partially
  Reflection                                      Covered
  -----------------------------------------------------------------------

### DCF-11 --- Creativity & Aesthetic Development

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-11-01 Imagination   TD-04                   Direct; Covered

  CAP-11-02 Divergent     TD-04                   Direct; Covered
  Thinking                                        

  CAP-11-03 Idea          TD-04                   Direct; Covered
  Generation                                      

  CAP-11-04 Creative      TD-04; TD-06            Partial; Partially
  Problem Solving                                 Covered

  CAP-11-05               TD-04; TD-06            Partial; Partially
  Experimentation                                 Covered

  CAP-11-06 Artistic      TD-08; GT-02            Partial; Partially
  Expression                                      Covered

  CAP-11-07 Aesthetic     TD-08                   Direct; Covered
  Perception                                      

  CAP-11-08 Creative      TD-04; TD-08            Partial; Partially
  Production                                      Covered
  -----------------------------------------------------------------------

### DCF-12 --- Autonomy & Practical Life Skills

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ
  ----------------------- ----------------------- -----------------------
  CAP-12-01 Personal      DS-04; THAN-05          Partial
  Hygiene & Self-care                             

  CAP-12-02 Daily Living  DS-04                   Direct
  Skills                                          

  CAP-12-03 Household     DS-04; DUC-02           Partial
  Management                                      

  CAP-12-04 Time &        TQ-03; TQ-01            Partial
  Routine Management                              

  CAP-12-05 Personal      DS-05                   Direct
  Finance                                         

  CAP-12-06 Practical     TD-06; DS-03            Partial
  Problem Solving                                 

  CAP-12-07 Resource      DS-02; DS-05            Partial
  Management                                      

  CAP-12-08 Independent   DS-04; DS-05; THAN-05   Integrated outcome
  Living                                          

  CAP-12-09 Service &     DS-04; DS-05; GT-02     Partial
  Transaction Skills                              
  -----------------------------------------------------------------------

### DCF-13 --- Digital, Media & AI Competence

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ
  ----------------------- ----------------------- -----------------------
  CAP-13-01 Digital Tool  DS-06                   Direct
  Operation                                       

  CAP-13-02 Information & TD-03; DS-07            Partial
  Media Literacy                                  

  CAP-13-03 Digital       GT-02; DS-07            Partial
  Communication                                   

  CAP-13-04 Digital       GT-03; DS-06            Partial
  Collaboration                                   

  CAP-13-05 Digital       DS-06; TD-04; TD-08     Partial
  Content Creation                                

  CAP-13-06 Computational DS-06; TD-05            Partial
  Thinking                                        

  CAP-13-07 AI Literacy   DS-06; TD-03; DUC-01    Partial

  CAP-13-08 Digital       DS-07                   Direct
  Safety & Privacy                                

  CAP-13-09 Digital       DS-07; DUC-01; DUC-03;  Partial
  Citizenship             DUC-04                  

  CAP-13-10 Digital       DS-08; TAM-03; TAM-05   Partial
  Well-being                                      
  -----------------------------------------------------------------------

### DCF-14 --- Personal Safety, Health Literacy & Risk Management

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ / Coverage
  ----------------------- ----------------------- -----------------------
  CAP-14-01 Danger        THAN-05; DS-07          Partial
  Recognition                                     

  CAP-14-02 Personal      THAN-05; DUC-04         Partial
  Protection                                      

  CAP-14-03 Body Autonomy DUC-04; THAN-05         Partial
  & Consent                                       

  CAP-14-04 Health        THAN-05; TD-03          Related; Uncovered
  Information Literacy                            pending scope

  CAP-14-05 Risk          DS-01; THAN-05          Partial
  Assessment                                      

  CAP-14-06 Emergency     THAN-05                 Direct only if explicit
  Response                                        in definition

  CAP-14-07 Help-seeking  TAM-01; GT-02; THAN-05  Related; Partially
  & Support Access                                Covered

  CAP-14-08 Personal      DUC-04; THAN-05         Partial
  Boundary Protection                             
  -----------------------------------------------------------------------

### DCF-15 --- Career, Work & Adult Transition

  -----------------------------------------------------------------------
  Capability              Factor                  Quan hệ
  ----------------------- ----------------------- -----------------------
  CAP-15-01 Interest &    TD-01; DUC-05           Partial
  Career Exploration                              

  CAP-15-02 Career        DUC-05; TD-07           Related
  Awareness                                       

  CAP-15-03 Career        DS-01; DUC-05           Partial
  Decision-making                                 

  CAP-15-04 Work          DUC-02; TQ-01; DS-02    Related
  Readiness                                       

  CAP-15-05 Professional  GT-02; GT-03            Partial
  Communication                                   

  CAP-15-06 Workplace     GT-03; GT-04; GT-05     Partial
  Collaboration                                   

  CAP-15-07 Professional  DUC-01; DUC-02          Partial
  Responsibility                                  

  CAP-15-08 Career        DS-03; TQ-04            Partial
  Adaptability                                    

  CAP-15-09 Postsecondary ---                     Context/Outcome; not a
  Transition                                      standalone Factor

  CAP-15-10 Adult Role &  DUC-02; DUC-03; DUC-05; Related
  Social Participation    DS-04                   
  -----------------------------------------------------------------------

## 5. Bước 3 --- Coverage Analysis

### 5.1 Vùng coverage tương đối rõ

-   **Physical & Motor:** THAN-02, THAN-03 và THAN-04 tạo coverage rõ
    cho giấc ngủ, thể lực/vận động và xử lý cảm giác/cảm giác-vận động.
    THAN-01 và THAN-05 cần xác minh định nghĩa đầy đủ trước khi chốt
    dinh dưỡng và health habits.
-   **Language & Communication:** TD-02 (ngôn ngữ/đọc hiểu), GT-01 (tiếp
    nhận và hiểu người đối thoại), GT-02 (truyền đạt) là bộ ba hợp lý;
    cần giữ boundary.
-   **Emotional & Social:** TAM-01..05 và GT-01..05 cùng DUC-03/04 bao
    phủ phần lớn cảm xúc, quan hệ và tương tác; help-seeking,
    perspective-taking và social boundary vẫn cần định nghĩa rõ.
-   **Personal Management & Learning:** TQ-01..04, TD-07, DS-04/05 tạo
    nền cho tự quản, học tập độc lập và đời sống. Goal-directed
    behavior, independent living và work readiness là năng lực tích hợp,
    không map một-một.

### 5.2 Coverage Gaps đáng chú ý

  ------------------------------------------------------------------------------
  Gap               Mức độ              Ý nghĩa           Hướng xử lý
  ----------------- ------------------- ----------------- ----------------------
  Working Memory    Cao                 Thành phần EF cốt Xác định cần Factor
                                        lõi; không suy ra riêng hay capability
                                        từ TD-07/TQ-02    nền

  Memory /          Cao                 Tự học không đồng Giữ gap, kiểm tra vai
  Retrieval                             nghĩa trí nhớ     trò trong framework

  Cognitive         Trung bình-cao      TQ-01 là điều     Làm rõ TQ-01, chưa
  Inhibition                            chỉnh hành vi,    thêm Factor
                                        không đồng nhất   
                                        inhibitory        
                                        control           

  Cognitive         Trung bình-cao      DS-03 thích nghi  Boundary Review DS-03
  Flexibility                           rộng, chưa chắc   
                                        bao hàm chuyển    
                                        đổi tư duy        

  Puberty &         Cao ở tuổi phù hợp  Nội dung sức khỏe Kiểm tra THAN-05; có
  Reproductive                          vị thành niên     thể là knowledge layer
  Health Literacy                       chưa rõ trong     
                                        Factor            

  Health            Cao                 Đánh giá và sử    Kiểm tra THAN-05/TD-03
  Information                           dụng thông tin    
  Literacy                              sức khỏe không    
                                        đồng nhất với     
                                        safety            

  Risk Assessment   Trung bình-cao      DS-01 có cân nhắc Boundary Review
                                        rủi ro nhưng      DS-01/THAN-05
                                        scope cần xác     
                                        minh              

  Body Autonomy &   Cao                 Bảo vệ cơ thể và  Kiểm tra
  Consent                               quyền đồng thuận  DUC-04/THAN-05
                                        cần rõ theo tuổi  

  Help-seeking      Trung bình-cao      Năng lực tìm trợ  Kiểm tra
                                        giúp quan trọng   GT-02/TAM-01/THAN-05
                                        cho an toàn và    
                                        agency            

  Civic             Trung bình          Lòng trắc ẩn/cống Kiểm tra DUC-05; có
  Participation                         hiến chưa chắc    thể là context
                                        bao gồm tham gia  
                                        công dân          

  Career & Work     Trung bình-cao      Phạm vi nghề lớn  Xác định sản phẩm phát
  Readiness                             hơn Ikigai và ra  triển năng lực hay chỉ
                                        quyết định        hướng nghiệp

  Adult Transition  Context-dependent   Phụ thuộc hệ      Không tạo Factor chỉ
                                        thống giáo dục,   để đại diện outcome
                                        gia đình và cơ    
                                        hội               
  ------------------------------------------------------------------------------

### 5.3 Overlap và Boundary Risks

  -----------------------------------------------------------------------
  Nhóm                                Ranh giới cần giữ
  ----------------------------------- -----------------------------------
  THAN-03 / THAN-04                   Gross motor/physical capacity vs
                                      sensory integration, fine motor,
                                      balance; hand-eye là giao thoa

  THAN-04 / TD-09                     Sensory processing khác cognitive
                                      attention regulation

  TAM-03 / TD-09                      Emotional regulation khác attention
                                      regulation

  TQ-01 / TQ-04                       Điều chỉnh hành vi thực hiện cam
                                      kết khác duy trì nỗ lực dài hạn

  TQ-02 / TQ-03                       Lập mục tiêu/kế hoạch khác phân bổ
                                      thời gian

  TQ-02 / DS-02                       Kế hoạch cá nhân khác điều phối dự
                                      án/nguồn lực

  TQ-01 / DUC-02                      Tự điều chỉnh hành vi khác nhận
                                      trách nhiệm

  TAM-02 / DCF-08                     Tự nhận thức nội tâm không mặc định
                                      bao gồm toàn bộ identity/agency

  TAM-04 / DS-03                      Phục hồi tâm lý khác thích nghi
                                      hành động với thay đổi

  TD-03 / TD-05 / TD-06               Phản biện, hiểu cấu trúc/quy luật,
                                      và phân tích/giải quyết vấn đề là
                                      ba năng lực khác nhau

  TD-05 / TD-06                       System/logic model khác xử lý một
                                      vấn đề cụ thể

  TD-07 / TD-05                       Tự chủ quá trình học khác năng lực
                                      suy luận

  TD-04 / TD-08                       Sáng tạo khác cảm thụ thẩm mỹ

  DUC-03 / GT-01                      Định hướng quan tâm đến người khác
                                      khác kỹ năng lắng nghe

  DUC-04 / GT-04                      Nguyên tắc tôn trọng/công bằng khác
                                      kỹ năng giải quyết xung đột

  DUC-05 / DS-01                      Ý nghĩa/giá trị sống khác lựa chọn
                                      có cân nhắc

  DS-06 / TD-03 / DUC-01              Sử dụng AI khác đánh giá thông tin
                                      khác chuẩn mực liêm chính

  DS-07 / DUC-04                      An toàn/văn hóa số khác giá trị tôn
                                      trọng phổ quát
  -----------------------------------------------------------------------

### 5.4 Factor cần ưu tiên Definition Completeness Review

1.  **THAN-01:** dinh dưỡng gồm knowledge, hành vi ăn uống, tín hiệu
    đói/no và nhận biết sinh lý đến đâu?
2.  **THAN-05:** safety gồm phòng ngừa, nhận diện nguy cơ, tự bảo vệ, sơ
    cứu, sức khỏe sinh sản, body autonomy và health literacy đến đâu?
3.  **TD-05:** "Logic" gồm quantitative, spatial, abstract reasoning và
    pattern recognition hay chỉ logic hệ thống/nhân quả?
4.  **TD-07:** tự học có bao gồm metacognition, reflection và knowledge
    organization không? Không được mở rộng thành trí nhớ.
5.  **TAM-02:** self-awareness có bao gồm self-worth, identity, agency
    và self-advocacy đến đâu?
6.  **DS-01:** decision-making có bao gồm risk assessment, career
    decision và ethical decision không?
7.  **DS-03:** adaptability có bao gồm cognitive flexibility hay chỉ
    thay đổi hành vi/kế hoạch theo hoàn cảnh?
8.  **DS-06:** AI literacy có vượt quá sử dụng công cụ để tối ưu học
    tập/năng suất không?
9.  **DS-07:** có bao gồm digital citizenship, quyền riêng tư, bảo mật
    và trách nhiệm số không?
10. **DUC-05:** purpose/contribution có bao gồm civic engagement,
    environmental responsibility và career purpose không?

### 5.5 Đánh giá tổng thể

-   Chưa có bằng chứng đủ mạnh để kết luận phải thay đổi số lượng 41
    Factor ngay.
-   Một số gap có thể giải quyết bằng định nghĩa rõ hơn, Knowledge Base,
    Developmental Indicators, Assessment Criteria hoặc
    Component/Activity Mapping.
-   Chỉ đề xuất Factor mới khi năng lực độc lập, có utility rõ, không
    thể đặt hợp lý dưới Factor hiện tại và có thể mô tả/quan sát/đánh
    giá theo tuổi.
-   Không dùng một framework phát triển duy nhất làm bằng chứng rằng mọi
    capability phải trở thành Factor của ParentBestPal.

## 6. Change Proposal Backlog

  ------------------------------------------------------------------------------------
  ID             Đối tượng      Vấn đề                Loại proposal     Ưu tiên
  -------------- -------------- --------------------- ----------------- --------------
  CP-001         THAN-01        Phạm vi nutrition     Definition        Cao
                                knowledge, behavior,  clarification     
                                physiological                           
                                awareness                               

  CP-002         THAN-05        Safety, health        Scope/boundary    Rất cao
                                literacy, puberty,    review            
                                consent, emergency                      
                                response                                

  CP-003         TD-05          Spatial,              Definition        Cao
                                quantitative,         clarification     
                                abstract reasoning,                     
                                pattern recognition                     

  CP-004         TD-07          Metacognition,        Definition        Cao
                                knowledge             clarification     
                                organization,                           
                                reflection; không gồm                   
                                memory                                  

  CP-005         TAM-02         Self-worth, identity, Boundary review   Cao
                                agency, self-advocacy                   

  CP-006         DS-01          General decision vs   Definition        Cao
                                risk/career/ethical   clarification     
                                decision                                

  CP-007         DS-03          Behavioral            Boundary review   Cao
                                adaptability vs                         
                                cognitive flexibility                   

  CP-008         DCF / 41       Working Memory và     Structural gap    Cao
                 Factors        Memory Retrieval chưa assessment        
                                có mapping trực tiếp                    

  CP-009         DCF / 41       Inhibitory Control    Structural gap    Trung bình-cao
                 Factors        chưa có mapping trực  assessment        
                                tiếp rõ                                 

  CP-010         THAN-05 /      Puberty &             Knowledge/scope   Cao
                 Knowledge Base Reproductive Health   review            
                                Literacy                                

  CP-011         THAN-05 /      Health Information    Scope/content     Cao
                 TD-03          Literacy và           review            
                                Help-seeking                            

  CP-012         DUC-05         Civic participation,  Scope             Trung bình
                                environmental         clarification     
                                responsibility,                         
                                purpose                                 

  CP-013         DS-06 / DS-07  AI literacy và        Definition        Trung bình-cao
                                digital citizenship   clarification     

  CP-014         TD-08          Aesthetic perception  Definition        Trung bình
                                và artistic           completion        
                                expression cần tiêu                     
                                chí rõ                                  
  ------------------------------------------------------------------------------------

## 7. Các quyết định cần người dùng review

Ưu tiên các quyết định có tác động trực tiếp đến 41 Factor:

1.  **THAN-05:** có chủ đích bao gồm sức khỏe sinh sản, body
    autonomy/consent, health literacy và risk management không, hay chỉ
    tập trung sinh tồn/phòng vệ thể chất?
2.  **Working Memory / Memory:** xem đây là gap ở cấp Development Factor
    hay capability nền phản ánh qua các Factor học tập/tư duy?
3.  **TD-05:** phạm vi Logic có gồm quantitative, spatial, abstract
    reasoning và pattern recognition?
4.  **TAM-02:** self-awareness bao gồm self-worth/identity/agency đến
    mức nào?
5.  **Career & Adult Transition:** ParentBestPal muốn phát triển năng
    lực nền cho chuyển tiếp nghề hay chỉ hỗ trợ khám phá/định hướng nghề
    như ứng dụng của Factor hiện có?

Chưa cần quyết định toàn bộ ngay. Các điểm này sẽ trở thành Change
Proposal chính thức sau khi review.

## 8. Giới hạn và mức độ tin cậy

-   Đây là mapping khái niệm Capability ↔ Factor, không phải
    psychometric validation hoặc kiểm định thực nghiệm.
-   Một số định nghĩa Factor gốc chưa có đủ nội dung trong nguồn đối
    chiếu, đặc biệt một số Factor thuộc Pillar Thân. Kết luận liên quan
    THAN-01/THAN-05 vì vậy còn provisional.
-   Capability có thể cần nhiều Factor cùng đóng góp; mapping không phải
    quan hệ một-một.
-   Các khái niệm memory, perception và executive function có cơ sở khoa
    học, nhưng cách phân loại cụ thể thay đổi giữa các framework.
-   Age bands không dùng để chẩn đoán hoặc gán nhãn chậm phát triển.
-   Cần tiếp tục đối chiếu bối cảnh Việt Nam, mục tiêu sản phẩm, khả
    năng đo lường và giới hạn an toàn ParentBestPal.

## 9. Nguồn tham chiếu

Các nguồn hỗ trợ cấu trúc miền phát triển và một số thành phần năng lực;
chúng không xác nhận DCF là taxonomy duy nhất.

1.  WHO --- Nurturing Care / Early Childhood Development. Phân biệt điều
    kiện đầu vào như chăm sóc đáp ứng, dinh dưỡng, an toàn và cơ hội học
    sớm với kết quả phát triển.\
    https://www.who.int/docs/default-source/mca-documents/child/q-a-on-child-care.pdf
2.  UNICEF --- Child development overview. Mô tả phát triển thể chất,
    nhận thức, ngôn ngữ và xã hội-cảm xúc; nhấn mạnh tính liên kết giữa
    các miền.\
    https://www.unicef.org/pacificislands/media/6271/file
3.  Harvard Center on the Developing Child --- InBrief: Executive
    Function. Nêu working memory, mental flexibility và self-control là
    các thành phần nền tảng.\
    https://developingchild.harvard.edu/resources/inbrief/inbrief-executive-function/
4.  Harvard Center on the Developing Child --- Enhancing and Practicing
    Executive Function Skills. Tài liệu chi tiết về working memory,
    inhibitory control và cognitive flexibility.\
    https://developingchild.harvard.edu/wp-content/uploads/2024/10/Enhancing-and-Practicing-Executive-Function-Skills-with-Children-from-Infancy-to-Adolescence-1.pdf
5.  WHO --- Adolescent health. Mô tả phát triển thể chất, nhận thức và
    tâm lý-xã hội trong tuổi vị thành niên; nhấn mạnh thông tin phù hợp
    tuổi, life skills, dịch vụ và môi trường hỗ trợ.\
    https://www.who.int/en/health-topics/adolescent-health
6.  WHO --- Adolescent well-being framework. Khung well-being đa miền và
    vai trò của gia đình, nhà trường, cộng đồng, xã hội.\
    https://www.who.int/health-topics/adolescent-health/promoting-adolescent-well-being
7.  UNICEF Viet Nam --- Integrated Early Childhood Development. Tiếp cận
    tích hợp thể chất, xã hội, cảm xúc, nhận thức và ngôn ngữ trong bối
    cảnh Việt Nam.\
    https://www.unicef.org/vietnam/integrated-early-childhood-development

## 10. Trạng thái công việc

  -----------------------------------------------------------------------
  Workstream                          Trạng thái
  ----------------------------------- -----------------------------------
  Bước 1 --- Refine DCF               Hoàn thành bản V0.2 ở cấp taxonomy
                                      và quy tắc phân loại

  Bước 2 --- Mapping DCF ↔ 41 Factor  Hoàn thành mapping audit-level cho
                                      15 Domain / 136 Capability V0.1

  Bước 3 --- Coverage Analysis        Hoàn thành gap, overlap, definition
                                      risk và Change Proposal

  Sửa 41 Factor baseline              Chưa thực hiện

  Đổi mã / thêm / xóa / gộp Factor    Chưa thực hiện

  Thay đổi Component / Activity /     Chưa thực hiện
  Scheduling                          

  Cập nhật Blueprint / Git repository Chưa thực hiện
  -----------------------------------------------------------------------

**Kết luận:** Audit xác định được vùng coverage tốt, gap thực chất và
Factor cần làm rõ. Bước tiếp theo là review Change Proposal có tác động
đến 41 Factor; không cần quay lại duyệt từng Capability trong DCF.
