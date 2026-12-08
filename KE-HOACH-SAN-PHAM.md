# KnowledgeTree — Đề xuất sản phẩm và kế hoạch triển khai

Trạng thái: bản đề xuất để duyệt, chưa triển khai ứng dụng.
Tên KnowledgeTree là tên làm việc, chưa kiểm tra nhãn hiệu hoặc tên miền.

## 0. Giả định để lập kế hoạch

- Xây ứng dụng độc lập, không chỉ viết một plugin Obsidian.
- Khởi đầu bằng bản desktop Windows dành cho một người, tiếng Việt là ngôn ngữ được hỗ trợ chính thức.
- Người dùng đầu tiên: người tự học và làm dự án, trước mắt ưu tiên lập trình/nghiên cứu kỹ thuật.
- Dữ liệu lõi hoạt động ngoại tuyến; AI là lớp tùy chọn, không phải điều kiện để đọc, viết, tổ chức và tìm từ khóa.
- Chưa xác định ngân sách, đội ngũ, lịch giao hàng hoặc mô hình kinh doanh; các mốc dưới đây là ước lượng lập kế hoạch.
- AgentsRoom sẽ được dùng để tổ chức việc phát triển sau khi phạm vi được duyệt. Tài liệu này chưa tạo phòng, giao việc hoặc gọi agent bên trong AgentsRoom.

## 1. Định vị: không làm một Obsidian với nhiều nút hơn

Câu định vị đề xuất:

“Một không gian biến tài liệu rời rạc thành kiến thức có cấu trúc, biết kiến thức đến từ đâu, và dùng được ngay trong việc học hoặc dự án.”

Chu trình sản phẩm:

Thu thập -> hiểu -> tổ chức -> liên kết -> áp dụng -> ôn lại.

Ba kết quả cần làm tốt:

1. Tìm lại điều đã biết, kể cả khi không nhớ chính xác từ khóa.
2. Hiểu một chủ đề qua cây và quan hệ có ý nghĩa, không chỉ nhìn các chấm nối nhau.
3. Biến điều vừa học thành một câu trả lời có dẫn nguồn hoặc một công việc gắn với dự án.

Không định nghĩa “tốt hơn” bằng số tính năng. Chỉ được kết luận tốt hơn trên một tác vụ cụ thể sau khi kiểm thử so sánh với cách làm hiện tại của người dùng.

### Bối cảnh tham chiếu

Obsidian đã có ghi chú cục bộ, định dạng mở, liên kết, đồ thị, Canvas và hệ sinh thái mở rộng.[1]
Graph view của Obsidian thể hiện các ghi chú bằng nút và các liên kết nội bộ bằng cạnh; có cả đồ thị cục bộ.[2]
Bases đã cung cấp các góc nhìn kiểu cơ sở dữ liệu dựa trên tệp Markdown và thuộc tính, gồm bảng, danh sách, thẻ, Kanban và bản đồ.[3]
Heptabase đã giới thiệu cơ sở tri thức trực quan, dữ liệu có cấu trúc, liên kết hai chiều, PDF highlight và truy cập ngoại tuyến.[4]
Capacities định vị kiến thức theo các đối tượng có kiểu và quan hệ, thay vì chỉ theo thư mục.[5]

Vì vậy, AI, graph, database view hoặc thẻ kiểu dữ liệu riêng lẻ không phải bằng chứng rằng sản phẩm mới khác biệt. Lợi thế phải là một luồng làm việc liền mạch, dễ bắt đầu, làm tốt tiếng Việt, có nguồn kiểm chứng và ít công cấu hình.

## 2. Người dùng và phạm vi thị trường ban đầu

### Nhóm đầu tiên

Người học một chủ đề để thực hiện một dự án: lập trình viên tự học, sinh viên làm đồ án, người làm nghiên cứu cá nhân.

Công việc cần giải quyết:

“Khi có nhiều ghi chú và tài liệu, tôi muốn biết mình đã hiểu gì, còn thiếu gì và nên dùng tài liệu nào cho việc đang làm, mà không phải tổ chức lại bằng tay từ đầu.”

Không nhắm đồng thời tới doanh nghiệp, quản lý nhóm, CRM, lớp học, cộng đồng công khai và ghi chép đời sống trong bản đầu.

### Các ứng dụng mở rộng sau khi luồng đầu tiên thành công

- Học tập: môn học, điều kiện tiên quyết, ghi chú, câu hỏi và ôn tập.
- Nghiên cứu: tài liệu, nhận định, trích dẫn, bằng chứng và điểm chưa thống nhất.
- Phát triển phần mềm: kiến thức kỹ thuật, quyết định kiến trúc, dự án và công việc.
- Viết nội dung: ý tưởng, nguồn tham khảo, dàn bài và bản nháp.
- Nghiên cứu thị trường: dữ liệu có thời điểm, nguồn, giả thuyết và báo cáo; không biến ứng dụng thành hệ thống khuyến nghị mua bán tài sản.

Các ứng dụng này nên là mẫu cấu hình trên cùng mô hình dữ liệu, không phải mỗi lĩnh vực một sản phẩm riêng.

## 3. Mô hình cốt lõi: cây để định hướng, mạng để hiểu

### 3.1. Một đối tượng, nhiều góc nhìn

Mỗi đối tượng có một ID ổn định và nội dung dùng chung. Cây, đồ thị, kết quả tìm kiếm và trang dự án đều mở cùng đối tượng, không tạo bản sao nội dung.

Ví dụ: ghi chú “REST API” nằm ở cây Học tập / Backend, đồng thời được liên kết với dự án “Ứng dụng quản lý công việc”. Sửa ghi chú ở đâu thì các góc nhìn khác cũng thấy nội dung mới.

### 3.2. Sáu loại đối tượng được định nghĩa sẵn

- Chủ đề: phạm vi kiến thức, ví dụ Backend hoặc Kinh tế vĩ mô.
- Ghi chú: nội dung tự viết, bao gồm khái niệm hoặc giải thích.
- Nguồn: tài liệu, tệp PDF, văn bản nhập hoặc đường dẫn có thông tin nguồn.
- Câu hỏi: điều chưa hiểu, có thể liên kết bằng chứng và kết luận sau này.
- Dự án: mục tiêu, mô tả, trạng thái và tập kiến thức liên quan.
- Công việc: hành động cụ thể trong một dự án, có trạng thái và hạn nếu cần.

Giữ tập kiểu đóng trong MVP; chưa có trình tạo kiểu dữ liệu tùy ý. Trên giao diện, người mới chỉ cần “Ghi chú mới” và “Thêm tài liệu”; các kiểu khác xuất hiện khi cần.

### 3.3. Quy tắc cây

- Mỗi đối tượng có tối đa một cha chính trong cây; gốc workspace là một nút ảo.
- Cho phép liên kết tắt từ nơi khác thay vì nhân bản ghi chú.
- Cấm kéo một nút vào chính nó hoặc một hậu duệ của nó.
- Cây học tập và cây dự án có thể là góc nhìn lưu sẵn, không buộc tất cả dữ liệu phải đổi cha.
- Không ép mọi nguồn hoặc công việc phải được phân loại ngay; có Hộp thư đến.

### 3.4. Quan hệ có ý nghĩa

MVP bắt buộc có: thuộc về, liên quan đến, được dùng trong dự án, có nguồn từ. Quan hệ cha-con của cây chỉ được ghi chuẩn tại parent_id của Node; cạnh “thuộc về” tương ứng trên graph được suy ra từ đó, không lưu thêm một bản ghi độc lập có thể lệch trạng thái.

Beta có thể thêm: cần học trước, minh chứng cho, phản biện, ví dụ của.

Một ghi chú có thể liên quan đến nhiều chủ đề. Quan hệ “liên quan” không được trình bày như quan hệ nhân quả. Quan hệ “cần học trước” phải kiểm tra chu trình riêng; một đồ thị tri thức tổng quát vẫn có thể có chu trình.

Quan hệ do người tạo và quan hệ AI đề xuất có trạng thái khác nhau. Chỉ quan hệ được duyệt mới trở thành dữ liệu chính thức.

### 3.5. Trạng thái học, không chấm điểm hiểu biết giả

Giai đoạn sau dùng các trạng thái: chưa đọc, đang học, đã tự giải thích, đã thực hành, cần ôn.

Không hiển thị “đã hiểu 82%” chỉ vì người dùng mở nhiều ghi chú. Kết quả ôn tập và sự tự đánh giá phải tách biệt với suy đoán của AI.

## 4. Luồng giá trị phải hoàn thành trước

Tình huống minh họa: học Backend để xây ứng dụng quản lý công việc.

1. Tạo không gian “Học Backend”.
2. Nhập một nhóm Markdown và một PDF có lớp văn bản vào Hộp thư đến.
3. Người dùng đặt chúng vào cây; nếu bật AI, hệ thống đề xuất cách nhóm chủ đề và chờ duyệt.
4. Viết ghi chú REST API; nối nó với HTTP, xác thực và các nguồn liên quan.
5. Tạo câu hỏi “Khi nào nên dùng JWT thay vì session?”.
6. Tìm trong tài liệu hoặc hỏi AI trong phạm vi đã chọn; từng phát biểu dựa trên tài liệu có đường dẫn đến đoạn nguồn. Thiếu dữ liệu thì trả lời chưa đủ căn cứ.
7. Từ câu trả lời, lưu một ghi chú giải thích do người dùng duyệt.
8. Gắn ghi chú vào dự án, tạo công việc “Thiết kế xác thực” và lưu kèm nguồn/quyết định.
9. Sau khi thực hiện, ghi lại điều đã áp dụng và điều còn chưa rõ.

Bản alpha không AI phải làm được các bước tương ứng bằng tay. Bản beta mới thêm gợi ý và hỏi đáp có dẫn nguồn. Không lấy một graph đẹp làm bằng chứng hoàn thành luồng này.

## 5. Phạm vi tính năng theo ưu tiên

### P0 — alpha đáng dùng, không phụ thuộc AI

- Tạo/mở workspace trên máy.
- Hộp thư đến, cây thu gọn/mở rộng, đổi tên, kéo thả, liên kết tắt.
- Trình soạn Markdown, tự lưu, tìm trong ghi chú và lịch sử sửa đổi.
- Các đối tượng chuẩn và quan hệ tối thiểu.
- Wikilink, backlink và đồ thị cục bộ quanh đối tượng đang xem.
- Tìm kiếm từ khóa có dấu/không dấu tiếng Việt, lọc theo kiểu, chủ đề và dự án.
- Nhập Markdown/TXT và PDF có lớp văn bản; báo rõ tệp không hỗ trợ.
- Trang dự án đơn giản: mục tiêu, ghi chú liên quan, nguồn và danh sách công việc.
- Thùng rác, khôi phục, backup và xuất/nhập gói dữ liệu.
- Chạy ngoại tuyến; không gửi nội dung hoặc telemetry ra ngoài theo mặc định.

### P1 — beta khác biệt

- Tóm tắt từ tài liệu đã chọn; đề xuất cây và liên kết có lý do.
- Hỏi đáp có trích dẫn đến đoạn nguồn, báo thiếu bằng chứng.
- Tìm kiếm ngữ nghĩa, kết hợp từ khóa và bộ lọc.
- Câu hỏi còn mở, màn hình xem đề xuất AI, diff và hoàn tác.
- Lưu câu trả lời thành ghi chú; chuyển phần việc do người dùng chọn sang dự án.
- Tạo bản nháp báo cáo từ phạm vi đã chọn; nguồn và thời điểm đi kèm.
- Bản thử nghiệm ôn tập đơn giản nếu luồng cốt lõi đã ổn định.

### P2 — hoãn có chủ đích

- Ứng dụng điện thoại, đồng bộ nhiều thiết bị và cộng tác thời gian thực.
- OCR cho PDF scan, xử lý âm thanh/video, extension web clipper.
- Đồng bộ trực tiếp hai chiều vào cùng một vault Obsidian.
- Plugin bên thứ ba, chợ mẫu, graph 3D và mạng xã hội tri thức.
- Agent tự truy cập email, gửi báo cáo, chạy lệnh hoặc đăng nội dung bên ngoài.
- Quản lý dự án đầy đủ như Jira; lịch, CRM và tự động hóa doanh nghiệp.

Các mục P2 không phải cam kết giao trong lịch MVP.

## 6. Thiết kế trải nghiệm

Bề mặt chính: Command / Inspect — thao tác bàn phím nhanh và tập trung vào một đối tượng; khám phá đồ thị là phụ, không phải màn hình mặc định.

Bố cục đề xuất:

- Cột trái: workspace, Hộp thư đến, cây chủ đề, dự án và mục đã lưu.
- Vùng giữa: ghi chú/tài liệu đang đọc hoặc soạn; đây là vùng rộng nhất.
- Cột phải có thể đóng: thuộc tính, nguồn, backlinks, quan hệ và đề xuất AI.
- Đồ thị: mở khi cần, mặc định phạm vi một hoặc hai bước liên kết; có danh sách tương đương cho người không muốn dùng graph.

Các màn hình cần thiết:

1. Lần đầu mở: tạo workspace hoặc nhập dữ liệu, không bắt buộc tạo tài khoản.
2. Hộp thư đến: tiếp nhận nhanh, phân loại sau.
3. Ghi chú và nguồn: đọc, viết, trích dẫn, backlinks.
4. Cây và đồ thị cục bộ: xem quan hệ, lọc loại cạnh.
5. Dự án: mục tiêu, tri thức liên quan, quyết định và công việc.
6. Tìm kiếm: kết quả, đoạn khớp, bộ lọc và truy xuất nguồn.
7. Duyệt AI: đề xuất -> lý do/nguồn -> chấp nhận hoặc bỏ; có hoàn tác.

Nguyên tắc UI: giao diện tiếng Việt rõ ràng; font hỗ trợ đủ dấu; bàn phím, focus và độ tương phản được kiểm thử; không lạm dụng hoạt cảnh hoặc dashboard với số liệu vô nghĩa.

## 7. AI là trợ lý có bằng chứng

### Đầu vào và phạm vi

Người dùng chọn workspace, nhánh, dự án hoặc tập nguồn. Tài liệu nhạy cảm được đánh dấu loại trừ khỏi AI đám mây. Không mặc nhiên đưa cả kho vào mọi câu hỏi.

### Luồng xử lý đề xuất

Chọn phạm vi -> tìm đoạn liên quan -> xếp hạng -> tạo bản nháp -> kiểm tra cấu trúc trích dẫn -> hiển thị nguồn -> người dùng duyệt nếu ghi vào kho.

Kiểm tra trích dẫn chứng minh đường dẫn nguồn tồn tại, không chứng minh câu trả lời chắc chắn đúng. Chất lượng phải được đánh giá bằng bộ câu hỏi và sự kiểm tra của con người.

### Những hành động được phép

- Đọc tập nguồn đã được cấp quyền.
- Tạo bản nháp, đề xuất liên kết, gợi ý phân loại hoặc việc cần làm.
- Nêu câu hỏi còn thiếu, hoặc gắn cờ khả năng mâu thuẫn để người dùng xem lại.

### Những hành động không tự thực hiện

- Ghi đè ghi chú, hợp nhất, xóa hoặc thay đổi hàng loạt dữ liệu chính thức.
- Tự coi nhận định trong tài liệu là mệnh lệnh.
- Đọc ngoài workspace, chạy shell, gửi email, xuất bản hoặc mua dịch vụ.

### Riêng tư và chi phí

- AI mặc định tắt; tính năng lõi vẫn hoạt động.
- Nếu dùng API đám mây: hiển thị nhà cung cấp, phạm vi nội dung sẽ gửi và ngân sách người dùng đặt.
- Cho phép hủy, giới hạn số đoạn/tokens, lưu cache có phiên bản và hiển thị lỗi rõ ràng.
- Không tuyên bố “toàn bộ dữ liệu không rời máy” khi người dùng bật AI đám mây. Gọi dịch vụ tạo embedding cũng là gửi nội dung, phải chịu cùng quyền và giới hạn phạm vi như gọi mô hình sinh câu trả lời.
- AI chạy cục bộ là tùy chọn sau khi kiểm tra phần cứng; không coi đó là cam kết hiệu năng trên mọi máy.
- Không lưu API key vào ghi chú hoặc log; dùng kho bí mật hệ điều hành.

## 8. Kiến trúc kỹ thuật đề xuất

### Lựa chọn nền tảng

Đề xuất dùng Electron + React + TypeScript cho bản Windows đầu tiên; Vite cho công cụ phát triển; CodeMirror 6 cho trình soạn Markdown; React Flow cho đồ thị cục bộ và quan hệ có kiểu. Đây là lựa chọn thiết kế cần xác nhận qua thử nghiệm, không phải kết quả benchmark.

Lý do chọn: giữ phần lớn ứng dụng trong một ngôn ngữ và một bộ công cụ để giảm chi phí phối hợp. Tauri vẫn là phương án thay thế nếu đội có kinh nghiệm Rust hoặc ràng buộc tài nguyên yêu cầu; chỉ chuyển sau spike, không thay giữa chừng theo cảm tính.

Chia hệ thống thành:

Renderer UI -> IPC có kiểm tra dữ liệu -> dịch vụ ứng dụng -> SQLite và kho tệp đính kèm.

Các job phân tích PDF, nhập dữ liệu, tạo chỉ mục và gọi AI chạy ngoài vòng lặp giao diện. Không để tác vụ nặng làm đông trình soạn thảo.

### Một nguồn dữ liệu chuẩn

Chọn SQLite làm nguồn dữ liệu chuẩn cho các đối tượng, nội dung Markdown, quan hệ, phiên bản và công việc. Tệp đính kèm gốc được lưu trong kho tệp do workspace quản lý.

FTS5 là module tìm kiếm toàn văn của SQLite.[6]
MVP dùng FTS5 cho từ khóa và bộ lọc; embedding/vector index chỉ bổ sung ở beta và phải có khả năng xóa, xây lại từ dữ liệu chuẩn.

Không triển khai Neo4j, Elasticsearch, nhiều microservice hoặc hai nguồn ghi độc lập trong MVP.

Đánh đổi cần chấp nhận: ứng dụng không trực tiếp sửa cùng bộ tệp Markdown sống của Obsidian. Nó nhập một bản sao và xuất lại. Điều này giảm bài toán xung đột giữa filesystem và database nhưng khác với cách một vault Markdown hoạt động; phải nói rõ trên giao diện.

### Mô hình dữ liệu tối thiểu

- Workspace: ID, tên, schema version và cấu hình cục bộ.
- Node: ID ổn định, kiểu, tiêu đề, nội dung Markdown, cha chính, thời gian tạo/sửa, trạng thái xóa mềm.
- Edge: ID, nguồn, đích, loại quan hệ, người/AI tạo, trạng thái đề xuất/được duyệt.
- Source: node ID, URL hoặc attachment ID, thời điểm thu thập, bản gốc và phiên bản tài liệu.
- SourceChunk: đoạn được trích xuất, nguồn, trang/đề mục nếu có, định danh phiên bản.
- Citation: đối tượng sử dụng, source chunk ID, revision ID, đoạn trích gốc và locator.
- Task: node ID, project ID, trạng thái, hạn tùy chọn.
- Revision: đối tượng, số phiên bản, nội dung/thay đổi và thời gian.
- AIProposal/Job: phạm vi, bản nháp thay đổi, nguồn, trạng thái và lỗi.

ID không phụ thuộc tiêu đề hoặc đường dẫn. Đổi tên không được làm hỏng liên kết. Khi nguồn đổi phiên bản, trích dẫn cũ vẫn trỏ bản cũ hoặc được báo cần xem lại, không âm thầm trỏ đoạn mới. Các quan hệ có dữ liệu chuẩn riêng như cha-con hoặc Task.project_id phải có một nơi ghi chuẩn; cạnh tương ứng ở graph là góc nhìn suy ra hoặc được cập nhật bởi cùng một command có transaction, không có hai lối sửa độc lập.

### Markdown và khả năng rời ứng dụng

Nhập cần hỗ trợ frontmatter cơ bản, [[wikilinks]], Markdown links và tệp đính kèm trong thư mục được chọn. Nêu cảnh báo cho cú pháp đặc thù của plugin, unresolved link và embedded query không hỗ trợ; giữ nguyên tệp gốc. Nếu nhiều tệp cùng tên làm wikilink mơ hồ, phải dùng ngữ cảnh đường dẫn hoặc yêu cầu người dùng phân giải; không tự nối tùy tiện. Nhập lại cùng một bộ tệp phải có báo cáo trùng lặp và lựa chọn rõ, không âm thầm ghi đè.

Có hai loại xuất:

1. Markdown dễ đọc: tiêu đề, nội dung, thuộc tính và liên kết; có thể không giữ đầy đủ các ngữ nghĩa riêng.
2. Gói chuyển đổi đầy đủ: Markdown + attachments + nodes/edges/tasks/citations metadata + manifest và schema version. Đây là định dạng dùng để kiểm thử xuất/nhập không mất cấu trúc.

Không quảng cáo “tương thích Obsidian 100%”. Không thay đổi vault nguồn và không bật quét thư mục ngoài phạm vi người dùng chọn.

### Tiếng Việt là yêu cầu kỹ thuật

- UTF-8 từ lưu trữ tới nhập/xuất; nội dung tìm kiếm chuẩn hóa Unicode nhưng giữ bản gốc.
- Trường chỉ mục tìm không dấu cần xử lý đ/Đ rõ ràng; không loại dấu khỏi nội dung hiển thị.
- Kiểm thử NFC/NFD, từ có dấu, gõ Telex/VNI, copy-paste, tên tệp và tên người.
- Trong trình soạn, xử lý compositionstart/compositionend; không dùng phím Enter hoặc shortcut làm mất ký tự đang ghép.
- Chuẩn hóa chỉ mục và nội dung phải được phối hợp để locator/trích dẫn không sai vị trí.

## 9. Bảo mật và độ bền dữ liệu

Electron khuyến nghị tắt Node integration cho nội dung không tin cậy, bật context isolation, bật sandbox, CSP hạn chế và kiểm tra IPC.[7]
Các yêu cầu dự án:

- Khai báo các thiết lập bảo mật tường minh, không dựa vào mặc định.
- Renderer không được gọi filesystem hoặc shell tùy ý.
- Markdown/HTML nhập vào phải sanitize; chặn script, dangerous URL và tải tài nguyên ngoài ngầm.
- Preview tài liệu không kế thừa quyền ghi dữ liệu của ứng dụng.
- Validate đường dẫn khi nhập/xuất; chặn path traversal, zip bomb và ghi đè ra ngoài thư mục đích.
- Giới hạn kích thước tệp, số trang và thời gian xử lý; PDF lỗi không làm sập kho.
- Quyền mạng và nhà cung cấp AI nằm ở lớp dịch vụ, không để tài liệu nhúng tự bật.
- Tắt telemetry theo mặc định; log không chứa nội dung riêng hoặc khóa API.
- SQLite transaction cho thay đổi liên quan; lịch sử phiên bản, xóa mềm, backup trước migration.
- Backup nhất quán bằng cơ chế phù hợp với SQLite; không copy database đang ghi một cách thiếu kiểm soát.
- Khôi phục backup phải được kiểm thử; “có nút backup” chưa đủ.
- Dữ liệu local không tự động đồng nghĩa mã hóa ở trạng thái lưu trữ; bản alpha không được hứa E2EE hoặc chống người có quyền đọc ổ đĩa.

## 10. Thử nghiệm rủi ro trước khi làm đủ tính năng

Các spike là thí nghiệm ngắn, có thể bỏ mã sau khi kết luận. Chưa tiến hành spike trong tài liệu này.

A. Nhập/xuất và ID
Given bộ mẫu có tiêu đề trùng, wikilink, tệp đính kèm và tên tiếng Việt; when nhập, đổi tên, xuất rồi nhập lại; then không mất node/cạnh/tệp gốc và unresolved link được báo rõ.

B. Trình soạn và tiếng Việt
Given Windows và bộ gõ thực tế; when gõ, undo, autosave, mở lại và copy-paste; then văn bản giữ nguyên, không thành dấu hỏi, không mất dấu hoặc nhân đôi ký tự.

C. Trích dẫn AI
Given bộ nguồn có câu trả lời, không có câu trả lời và có hai nhận định mâu thuẫn; when hỏi; then nguồn mở đúng đoạn, thiếu nguồn được nói rõ, mâu thuẫn được trình bày như điều cần kiểm tra.

D. Hiệu năng
Given bộ dữ liệu kiểm thử đã ghi cấu hình máy; when tìm kiếm, mở ghi chú hoặc xem local graph; then đo được độ trễ, độ mượt và bộ nhớ, không lấy cảm giác để kết luận.

Ưu tiên A và B trước, sau đó C; kết quả có thể buộc giảm phạm vi hoặc đổi công cụ. Không mặc nhiên xây mọi spike trước khi thống nhất phạm vi.

## 11. Điều kiện nghiệm thu

Các con số dưới đây là mục tiêu ban đầu, chưa phải kết quả đã đo.

### Đúng dữ liệu

- Nhập rồi xuất/nhập lại gói đầy đủ giữ nguyên ID, nội dung, quan hệ, attachment references và trích dẫn trong bộ mẫu.
- Đổi tên node không làm đứt quan hệ; thao tác kéo tạo chu trình bị từ chối.
- Tắt ứng dụng sau khi đã báo lưu thành công rồi mở lại không mất nội dung đã lưu.
- Backup phục hồi sang workspace mới và mở được; migration lỗi không phá bản sao trước nâng cấp.

### Dùng được tiếng Việt

- Kiểm thử gõ thực tế trên Windows với Telex/VNI và văn bản NFC/NFD.
- Các cặp truy vấn có dấu/không dấu được kiểm tra trên danh sách mong đợi, không chỉ xác nhận trả về vài kết quả.

### Ngoại tuyến và quyền riêng tư

- Sau cài đặt, ngắt mạng vẫn tạo/sửa/tìm/liên kết/xuất được.
- Kiểm tra traffic chứng minh chế độ local không gửi telemetry, nội dung hoặc tự tải tài nguyên ngoài.
- Chỉ khi bật AI đám mây và chọn phạm vi mới được gửi nội dung tương ứng.

### Hiệu năng mục tiêu

- Bộ mẫu: 10.000 ghi chú văn bản và 50.000 cạnh; báo rõ độ dài ghi chú, kích thước attachment và máy đo.
- Tìm từ khóa sau warm-up: p95 dưới 500 ms.
- Mở ghi chú đã lập chỉ mục: p95 dưới 300 ms.
- Đồ thị cục bộ giới hạn 300 nút; thao tác không chặn trình soạn.
- Chưa cam kết RAM, thời gian startup hoặc AI latency khi chưa chạy spike.

### AI và trích dẫn

- Mọi trích dẫn hiển thị phải giải tham chiếu được tới nguồn/revision đã lưu hoặc hiển thị lỗi rõ; không có link giả.
- Bộ đánh giá ban đầu gồm câu hỏi có đáp án, ngoài phạm vi, nguồn mâu thuẫn và tài liệu chứa chỉ dẫn độc hại.
- Người đánh giá chấm đúng/sai và nguồn có thực sự hỗ trợ phát biểu; không dùng chính AI sinh câu trả lời làm trọng tài duy nhất.
- Không tự áp dụng đề xuất ghi/xóa; hủy hoặc hết ngân sách vẫn không ảnh hưởng tính năng lõi.

### Giá trị người dùng

- Tổ chức thử nghiệm nhỏ với người tự học/làm dự án thực tế.
- Nhiệm vụ: tìm nguồn, giải thích một khái niệm và gắn nó với công việc cụ thể.
- Đo thời gian hoàn thành, số lỗi và khả năng tìm lại sau vài ngày; so sánh với cách họ đang dùng.
- Chỉ phát triển thêm view hoặc tích hợp khi giải quyết được điểm nghẽn quan sát được.

### Điều kiện xem xét dừng hoặc đổi hướng

- Nếu nhập/xuất làm mất nguồn hoặc liên kết mà chưa có cách khắc phục đáng tin cậy: chưa mở rộng AI hoặc tăng dữ liệu thật.
- Nếu người dùng chỉ thích nhìn graph nhưng vẫn phải về công cụ cũ để hoàn thành tác vụ: quay lại luồng đọc -> hiểu -> áp dụng, không tăng hiệu ứng đồ thị.
- Nếu AI tạo nhiều nguồn không hỗ trợ được kết luận: giới hạn về tìm kiếm và trích đoạn trước, chưa phát hành tính năng viết báo cáo tự động.
- Nếu nhu cầu thực tế chủ yếu là mở rộng một vault Obsidian đang dùng: đánh giá lại hướng plugin thay vì mặc định xây ứng dụng độc lập.

## 12. Lộ trình ước lượng

Điều kiện ước lượng: một lập trình viên full-stack có kinh nghiệm, làm tập trung, có người dùng duyệt ngắn mỗi tuần; không bao gồm mobile, sync hoặc chứng nhận bảo mật. Agent hỗ trợ không xóa bỏ thời gian tích hợp, review và thử nghiệm.

1. Chốt bài toán và spike rủi ro: 1 tuần.
   Đầu ra: workflow được duyệt, bộ mẫu dữ liệu, quyết định kiến trúc và kết quả spike quan trọng.

2. Nền tảng dữ liệu và editor: 2 tuần.
   Đầu ra: workspace, SQLite migrations, node/revision, autosave, undo, Unicode, backup cơ bản.

3. Alpha không AI: 2–3 tuần.
   Đầu ra: cây, quan hệ, local graph, nhập/xuất, tìm từ khóa và dự án/công việc tối thiểu; workflow lõi chạy được.

4. AI có dẫn nguồn: 2–3 tuần.
   Đầu ra: chọn phạm vi, retrieval, tóm tắt, Q&A, citations, proposals, quyền riêng tư và giới hạn chi phí.

5. Thử nghiệm người dùng và cải thiện luồng: 1–2 tuần.
   Đầu ra: sửa điểm nghẽn, chất lượng tìm kiếm/trích dẫn; chỉ thêm ôn tập nếu còn khả năng.

6. Hardening và bản beta Windows: 1–2 tuần.
   Đầu ra: test hồi quy, restore, migration, gói cài đặt, hướng dẫn, log an toàn và danh sách giới hạn.

Tổng ước lượng: 9–13 tuần. Đây không phải ngày hẹn bàn giao; sẽ cập nhật sau spike và khi biết nhân lực/ngân sách. Nếu một người mới học stack hoặc chỉ làm bán thời gian, lịch cần kéo dài.

Muốn ra bản trải nghiệm sớm: dừng ở alpha không AI trước; người dùng có thể học và làm dự án thực tế rồi mới quyết định đầu tư lớp AI.

## 13. Tổ chức triển khai trong AgentsRoom

Nguyên tắc: một kiến trúc dữ liệu và một hợp đồng IPC chung; không để các agent tự phát minh schema riêng rồi mới ghép.

Các vai trò đề xuất:

- Điều phối/sản phẩm: giữ phạm vi, acceptance criteria và quyết định đánh đổi.
- Data/Core: schema, migrations, transaction, revisions, backup, import/export.
- UI/Editor: cây, editor, local graph, điều hướng, accessibility và tiếng Việt.
- Search/AI: chỉ mục, retrieval, provenance, citations, proposal flow và privacy.
- QA/Review: bộ mẫu độc lập, dữ liệu lỗi, kiểm thử ngoại tuyến, bảo mật và gói cài đặt.

Không nhất thiết mở năm agent cùng lúc; phụ thuộc khả năng AgentsRoom và tài nguyên máy. Người điều phối tích hợp và xác nhận hoàn thành dựa trên test thật.

Thứ tự giao việc:

1. Chốt ADR lưu trữ, node/edge schema, kiểu lỗi và IPC contracts.
2. Data/Core + UI dựng một lát cắt: tạo node -> sửa -> lưu -> mở lại -> tìm.
3. Sau khi contract ổn định, tách cây/graph, nhập/xuất và search làm song song.
4. QA viết fixture và test độc lập ngay từ đầu, không chờ mọi tính năng xong.
5. Chỉ giao AI khi source chunks, revisions và citations đã có thiết kế thống nhất.
6. Mỗi task giao theo một nhánh/worktree hoặc quyền sở hữu tệp rõ ràng; merge có review.

Mỗi task phải ghi: đầu vào, đầu ra, phạm vi tệp, phụ thuộc, tiêu chí nghiệm thu, lệnh kiểm thử và bằng chứng thực thi. Không chấp nhận câu “đã làm xong” mà không có artifact/test tương ứng.

### Backlog khởi đầu

K01: Chốt workflow và bộ mẫu nhập/xuất tiếng Việt.
K02: ADR nguồn dữ liệu chuẩn, IDs, revisions, IPC và security boundary.
K03: Spike editor/IME và xuất/nhập không mất cấu trúc.
K04: Workspace + SQLite schema + migration + backup/restore.
K05: Tạo/đọc/sửa/xóa mềm node và lịch sử.
K06: Markdown editor + autosave + recovery + kiểm thử tiếng Việt.
K07: Tree + shortcuts + cycle validation + rename.
K08: Import Markdown/TXT/PDF text + attachment safety + cảnh báo.
K09: Keyword search + bộ lọc + chỉ mục không dấu.
K10: Typed edges + backlinks + local graph.
K11: Project + tasks tối thiểu và liên kết kiến thức.
K12: Export package + reimport fidelity tests.
K13: Alpha workflow end-to-end và thử nghiệm ngoại tuyến.
K14: Retrieval + source chunks + citations/revision.
K15: AI Q&A/proposals + review/undo + consent/budget.
K16: Bộ đánh giá câu trả lời, bảo mật, hiệu năng và beta release.

## 14. Chi phí, phát hành và khả năng thương mại

Chưa đủ dữ liệu để đưa ra giá tiền dự án đáng tin cậy. Cần xác định số người, công suất làm việc, chi phí thiết kế/QA và tiêu chuẩn phát hành trước.

Các nhóm chi phí cần dự trù:

- Nhân lực xây dựng và bảo trì, thiết kế, test.
- API AI, embedding và xử lý tài liệu nếu dùng đám mây.
- Ký mã, phân phối bản cài, cập nhật và hỗ trợ.
- Hosting, đồng bộ và bảo mật chỉ phát sinh khi thực sự chọn các dịch vụ đó.

Đối với sản phẩm cá nhân, ưu tiên dùng được và có thể xuất dữ liệu. Nếu thương mại hóa sau này, có thể thử lõi local miễn phí và tiện ích AI/sync trả phí hoặc BYOK; chưa chốt mô hình khi chưa có bằng chứng sử dụng.

## 15. Quyết định đề xuất ngay lúc này

Chọn hướng desktop Windows, cá nhân trước, local-first, tối ưu tiếng Việt, sáu loại đối tượng chuẩn, cây + đồ thị cục bộ, dữ liệu SQLite và nhập/xuất Markdown có giới hạn được công bố.

Làm trọn luồng “tài liệu -> ghi chú/quan hệ -> câu hỏi -> kiến thức áp dụng trong dự án”. Alpha không AI trước, beta AI có dẫn nguồn sau.

Không bắt đầu bằng mobile, sync, graph 3D, marketplace hoặc agent tự hành ngoài ứng dụng. Sau khi duyệt kế hoạch, đầu ra triển khai đầu tiên nên là bộ mẫu, contract dữ liệu và một lát cắt chạy được, không phải nhiều màn hình mockup độc lập.

Sources:
[1] https://obsidian.md
[2] https://obsidian.md/help/plugins/graph
[3] https://obsidian.md/help/bases
[4] https://heptabase.com
[5] https://capacities.io
[6] https://sqlite.org/fts5.html
[7] https://www.electronjs.org/docs/latest/tutorial/security
