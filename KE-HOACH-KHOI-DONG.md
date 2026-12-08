# KnowledgeTree — Kế hoạch khởi động trên AgentsRoom

Trạng thái: kế hoạch thực thi; chưa phải ứng dụng đã xây xong. Kế hoạch gốc được giữ nguyên tại KE-HOACH-SAN-PHAM.md.

## 1. Mục tiêu và phạm vi đã chọn để bắt đầu

Xây một ứng dụng desktop Windows, cá nhân, tiếng Việt, hoạt động ngoại tuyến. Luồng giá trị đầu tiên: đưa tài liệu vào Inbox → viết ghi chú → đặt vào cây và liên kết → tìm lại kiến thức/nguồn → gắn vào công việc của một dự án → xuất/khôi phục dữ liệu.

Alpha không phụ thuộc AI. Electron + React + TypeScript, SQLite là nguồn dữ liệu chuẩn, CodeMirror và local graph là lựa chọn dự kiến phải qua spike. Cây, graph, search và project dùng cùng ID. Không duy trì hai bản ghi độc lập cho containment hoặc quan hệ task–project.

Chưa làm: mobile, sync, cộng tác realtime, graph 3D, plugin marketplace, OCR, live vault Obsidian hai chiều, AI tự hành ngoài ứng dụng. Chưa cam kết giá tiền/ngày bàn giao. Không mua dịch vụ, push mã lên remote hoặc thay đổi thiết lập tài khoản.

## 2. Các mốc

M0 — Khởi động và giảm rủi ro (K01–K03): workflow, bộ mẫu tiếng Việt, ADR/contracts, spike editor và round-trip. Dự kiến khoảng 1 tuần làm tập trung; có thể kéo dài nếu IME hoặc import không đạt.

M1 — Alpha offline (K04–K13): một lát cắt tạo → sửa → lưu → mở lại trước; tiếp theo tree/import/search/relations/project/export và QA. Ước lượng thêm 4–5 tuần sau M0 với một lập trình viên full-stack có kinh nghiệm.

M2 — Beta AI có nguồn (K14–K16): chỉ sau alpha đạt gate; provenance/retrieval, AI review/consent/budget, kiểm thử và đóng gói. Khung toàn dự án theo kế hoạch gốc là 9–13 tuần với một người làm tập trung; cập nhật sau spike, không phải hẹn bàn giao.

## 3. Sprint khởi động: thứ tự 5 ngày làm việc dự kiến

Ngày 1: K01 — chốt tác vụ người dùng, acceptance và bộ fixture có expected results.
Ngày 2: K02 — ADR SQLite, stable IDs, revisions và hợp đồng IPC/security boundary.
Ngày 3–4: K03 — spike IME/editor và export/reimport; ghi cả thất bại và điều chưa thử.
Ngày 5: review đầu ra M0, giảm scope nếu cần; chỉ mở K04 khi contract và spike có bằng chứng.

Theo yêu cầu cập nhật của người dùng, K01 chạy bằng team multi-agent thật ở chế độ messaging: điều phối → ba nhánh Product/Architect/QA phân tích song song → Integrator tạo artifact → Final QA độc lập. Ba nhánh phân tích chỉ đọc; chỉ Integrator ghi tệp nên không có nhiều agent sửa cùng checkout. Không tự chạy cả epic hay K02–K16. Kết thúc cần gate thật và người điều phối xác minh.

## 4. Vai trò và quyền sở hữu

PM: workflow, phạm vi và fixture K01. Architect: ADR/contracts K02. Backend: dữ liệu, migration, import/export/search. Frontend: editor/tree/graph. Full-stack: tích hợp knowledge→project/task và AI sau này. QA: fixture độc lập, hồi quy/offline/security/restore và gói Windows.

Pha khám phá cho phép ba agent chỉ đọc phân tích song song rồi hội tụ. Code core/UI chỉ chia song song sau khi schema và IPC ổn định. Integrator là người ghi duy nhất của đợt khởi động; QA cuối chỉ đọc và chạy kiểm tra. Thay đổi contract phải được điều phối. Trước khi có repo/commit nền chưa dùng worktree; không bật auto-merge hoặc tracker sync. Agent chỉ thao tác trong thư mục dự án, không sửa cấu hình hệ thống hay kho nguồn của người dùng.

## 5. Definition of Done

Mỗi task phải có artifact thật, lệnh kiểm tra đã chạy, output/exit code, danh sách còn thiếu và báo cáo bàn giao. Không chấp nhận “đã xong” chỉ dựa vào mô tả. Bài test chưa chạy phải ghi chưa chạy. Fixture nhân tạo phải được ghi nhãn, không biến thành dữ liệu người dùng thật.

Alpha gate: workflow chạy E2E không AI, autosave/restart không mất nội dung đã báo lưu, Unicode/đ/Đ/NFC/NFD đúng, cycle validation ở core, import không đổi tệp nguồn, export/reimport giữ ID/quan hệ, backup restore thật, offline không gửi dữ liệu nền.

Hiệu năng là mục tiêu chưa đo: 10.000 ghi chú, 50.000 cạnh, search p95 <500 ms, mở ghi chú p95 <300 ms, local graph tối đa 300 nút. Báo cấu hình và workload, không suy từ cảm giác.

Beta gate bổ sung: nguồn gắn revision bất biến; cloud embedding/chat cùng yêu cầu consent/scope; AI đề xuất được duyệt và hoàn tác; người đánh giá xác nhận nguồn thực sự hỗ trợ kết luận; tài liệu độc hại không có quyền ra lệnh.

Stop/reframe: không mở AI nếu round-trip/restore còn mất dữ liệu; không tăng hiệu ứng graph nếu workflow không hữu ích; không ship Q&A nếu citations không hỗ trợ câu trả lời; đánh giá lại plugin nếu nhu cầu thực tế chủ yếu là sửa live vault hiện có.

## 6. Cách giao việc khởi đầu

K01 được team phân tích và tạo workflow, fixture có nhãn, bản kiến trúc DỰ THẢO cùng script kiểm tra tại docs/product/, docs/architecture-draft/, docs/coordination/, tests/fixtures/knowledge-tree/, tests/kickoff/ và scripts/qa/. Product, Architect, Fixture QA gửi phương án bằng handoff; Integrator ghi artifact và làm test-first; Final QA chỉ đọc, chạy lại kiểm tra và phản biện. Chưa scaffold ứng dụng, cài dependency, gọi AI trong sản phẩm, tạo tài khoản hoặc thực hiện K02–K16. Không sửa hai kế hoạch. Bản kiến trúc dự thảo không có nghĩa K02 đã nghiệm thu. Mỗi node tối đa hai lượt, không bỏ qua quota hoặc tự tăng ngân sách; End vẫn chờ điều phối xác nhận.

## 7. Backlog có tiêu chí nghiệm thu

### K01 — Chốt workflow alpha và bộ mẫu tiếng Việt

Mốc: M0; vai trò: pm; phụ thuộc: không.

Phạm vi tệp: docs/product/, tests/fixtures/knowledge-tree/.

Đầu ra: docs/product/ALPHA-WORKFLOW.md; tests/fixtures/knowledge-tree/manifest.json; docs/product/K01-HANDOFF.md.

Nghiệm thu:
- Định nghĩa persona người tự học Backend để làm dự án; mô tả từng bước nguồn → ghi chú → cây/liên kết → tìm lại → công việc áp dụng.
- Bộ mẫu nhân tạo được ghi nhãn rõ, có tiếng Việt đ/Đ, NFC/NFD, tiêu đề trùng, wikilink mơ hồ, liên kết hỏng và attachment vô hại; có expected results.
- Tách alpha bắt buộc, beta AI và ngoài phạm vi; không tự sửa kế hoạch gốc hoặc mở rộng tính năng.
- Liệt kê giả định và câu hỏi cần người dùng quyết định; có hướng dẫn bàn giao cho K02/K03.

Kiểm tra: Kiểm tra manifest JSON đọc được; xác nhận mọi đường dẫn fixture tồn tại; đối chiếu expected results và báo số mẫu thực tế. Chưa có app nên không tuyên bố E2E hay IME đã pass.


### K02 — ADR dữ liệu chuẩn và hợp đồng IPC an toàn

Mốc: M0; vai trò: architect; phụ thuộc: K01.

Phạm vi tệp: docs/adr/, docs/contracts/.

Đầu ra: docs/adr/0001-storage-and-security.md; docs/contracts/domain-and-ipc.md.

Nghiệm thu:
- SQLite là nguồn chuẩn; ID ổn định; parent_id và Task.project_id có một nơi ghi; graph dẫn xuất.
- Định nghĩa 6 kiểu node, edge, revision, source/citation và lỗi IPC; quy tắc transaction, xóa mềm, kiểm tra chu trình.
- Renderer không có filesystem/shell tùy ý; tắt nodeIntegration, bật contextIsolation/sandbox và validate IPC.
- Chốt ranh giới schema trước khi tách UI/core; export không đồng nghĩa sửa live vault Obsidian.

Kiểm tra: Rà lại tạo/sửa/đổi tên/xóa/restore và nguồn đổi phiên bản bằng ví dụ; mọi IPC command có input/output/error và quyền rõ.


### K03 — Spike editor tiếng Việt và round-trip dữ liệu

Mốc: M0; vai trò: frontend; phụ thuộc: K02.

Phạm vi tệp: spikes/editor-ime/, spikes/roundtrip/, docs/spikes/.

Đầu ra: docs/spikes/editor-ime.md; docs/spikes/roundtrip.md; Bản spike chạy được và lệnh tái hiện.

Nghiệm thu:
- Thử editor trên Windows với composition, undo, autosave và mở lại; phân biệt kiểm tra tự động với gõ IME thật.
- Dùng bộ mẫu K01 để chứng minh ID/nội dung/quan hệ không mất khi export rồi import.
- Ghi rõ test fail, chưa kiểm tra và đánh đổi; không triển khai toàn sản phẩm trong spike.

Kiểm tra: Chạy bộ kiểm tra spike, lưu lệnh/output/môi trường; gõ Telex/VNI thật hoặc đánh dấu chưa xác minh nếu không có bộ gõ.


### K04 — Workspace SQLite, migration và backup/restore

Mốc: M1; vai trò: backend; phụ thuộc: K03.

Phạm vi tệp: src/main/storage/, src/main/workspace/, tests/storage/.

Đầu ra: Workspace service và migration đầu; Bộ backup/restore và test failure recovery.

Nghiệm thu:
- Tạo/mở workspace, schema version và transaction hoạt động ngoại tuyến.
- Backup nhất quán; restore sang workspace khác; migration lỗi không phá bản sao cũ.
- Không ghi ngoài workspace được chọn; báo lỗi disk/permission rõ.

Kiểm tra: Unit/integration: create/open/restart, rollback, backup→restore, migration lỗi có phục hồi.


### K05 — Node CRUD, revisions và xóa mềm

Mốc: M1; vai trò: backend; phụ thuộc: K04.

Phạm vi tệp: src/main/nodes/, src/shared/contracts/, tests/nodes/.

Đầu ra: Node commands và revision history; Kiểm thử ID/transaction/xóa mềm.

Nghiệm thu:
- 6 loại node theo contract, ID không đổi khi rename/move.
- Sửa tạo revision; thùng rác khôi phục được; không tạo bản sao nội dung cho view.
- Validate input và transaction không để dữ liệu dở dang.

Kiểm tra: Unit/integration CRUD, rename, version conflict, restart, trash/restore và invalid command.


### K06 — Markdown editor, autosave và recovery tiếng Việt

Mốc: M1; vai trò: frontend; phụ thuộc: K05.

Phạm vi tệp: src/renderer/editor/, src/renderer/workspace/, tests/editor/.

Đầu ra: Lát cắt tạo→sửa→lưu→mở lại; Kiểm thử editor/IME và recovery.

Nghiệm thu:
- Editor gọi IPC đã chốt, báo trạng thái lưu đúng và mở lại giữ nguyên nội dung.
- Composition không mất/nhân đôi dấu; undo không ghi đè dữ liệu mới.
- Markdown preview sanitize, không thực thi script hoặc tự tải tài nguyên ngoài.

Kiểm tra: Component + E2E autosave/restart; test composition, NFC/NFD; manual IME evidence riêng.


### K07 — Cây chủ đề, shortcuts và kiểm tra chu trình

Mốc: M1; vai trò: frontend; phụ thuộc: K06.

Phạm vi tệp: src/renderer/tree/, src/main/tree/, tests/tree/.

Đầu ra: Tree/Inbox có keyboard navigation; Cycle validation và shortcuts.

Nghiệm thu:
- Expand/collapse/rename/move, Inbox và shortcut mở cùng ID.
- Không cho move vào chính nó/hậu duệ; validate ở core không chỉ UI.
- Đổi parent không tạo cạnh containment trùng; focus/keyboard dùng được.

Kiểm tra: Unit cycle + component keyboard + E2E move/rename/restart và shortcut identity.


### K08 — Nhập Markdown/TXT/PDF text và attachment an toàn

Mốc: M1; vai trò: backend; phụ thuộc: K06.

Phạm vi tệp: src/main/import/, src/main/attachments/, tests/import/.

Đầu ra: Import pipeline có báo cáo; Fixture ambiguity/duplicate/unsafe path.

Nghiệm thu:
- Giữ nguyên tệp nguồn, xử lý frontmatter/link cơ bản; unsupported syntax và PDF scan có cảnh báo.
- Tên trùng/wikilink mơ hồ không tự nối sai; nhập lặp báo duplicate.
- Chặn path traversal, tệp quá lớn, zip bomb; tác vụ nặng không khóa editor.

Kiểm tra: Integration bằng K01 fixtures; unsafe paths, PDF lỗi/scan, duplicate và cancellation.


### K09 — Tìm từ khóa có dấu/không dấu và bộ lọc

Mốc: M1; vai trò: backend; phụ thuộc: K06.

Phạm vi tệp: src/main/search/, src/renderer/search/, tests/search/.

Đầu ra: SQLite FTS5 và chỉ mục tiếng Việt; Search UI có bộ lọc.

Nghiệm thu:
- NFC/NFD và đ/Đ tìm đúng danh sách expected; giữ nội dung gốc.
- Lọc theo type/topic/project; index có thể xây lại.
- Ghi p95 trên workload và phần cứng thật, mục tiêu dưới 500 ms không coi là đã đạt trước đo.

Kiểm tra: Corpus query expected-set tests; rebuild index; benchmark 10.000 notes với workload công bố.


### K10 — Quan hệ có kiểu, backlinks và local graph

Mốc: M1; vai trò: frontend; phụ thuộc: K07.

Phạm vi tệp: src/main/edges/, src/renderer/relations/, src/renderer/graph/, tests/edges/.

Đầu ra: Typed edge commands/backlinks; Local graph giới hạn và list tương đương.

Nghiệm thu:
- Containment lấy từ parent_id, không có hai nơi ghi; related không hiển thị thành nhân quả.
- Graph chỉ local 1–2 hops, tối đa 300 nodes; có bộ lọc và danh sách.
- Dangling edges, rename/delete/restore xử lý theo contract.

Kiểm tra: Unit edge invariants + E2E identity/backlinks; kiểm tra graph không khóa editor.


### K11 — Dự án/công việc gắn với ghi chú và nguồn

Mốc: M1; vai trò: fullstack; phụ thuộc: K09, K10.

Phạm vi tệp: src/main/tasks/, src/renderer/projects/, tests/projects/.

Đầu ra: Project detail và task list tối thiểu; Liên kết nguồn/ghi chú/quyết định.

Nghiệm thu:
- Từ ghi chú tạo hoặc gắn task vào dự án, cùng ID và nguồn.
- Task.project_id là nguồn chuẩn; hạn tùy chọn, trạng thái đơn giản.
- Không mở rộng thành Jira/CRM/lịch; hoàn thành workflow K01.

Kiểm tra: E2E note→project→task→status→restart và cập nhật kiến thức dùng chung.


### K12 — Export package và kiểm thử re-import đầy đủ

Mốc: M1; vai trò: backend; phụ thuộc: K08, K11.

Phạm vi tệp: src/main/export/, tests/roundtrip/, docs/data-format/.

Đầu ra: Markdown export và full-fidelity package; Schema manifest và round-trip tests.

Nghiệm thu:
- Gói đầy đủ giữ ID/content/edges/tasks/revisions/attachment refs; schema version rõ.
- Xuất Markdown dễ đọc có công bố giới hạn; không hứa live-vault compatibility.
- Re-import không mất cấu trúc, báo trùng/xung đột; kiểm tra đường dẫn an toàn.

Kiểm tra: Round-trip equality bằng fixture K01 và corpus bổ sung, byte/content assertions; missing attachment và package độc hại.


### K13 — Nghiệm thu alpha E2E, offline và dữ liệu bền

Mốc: M1; vai trò: qa; phụ thuộc: K12.

Phạm vi tệp: tests/e2e/, docs/releases/alpha/, docs/qa/.

Đầu ra: Alpha acceptance report; Bản Windows thử nghiệm và hướng dẫn.

Nghiệm thu:
- Chạy trọn nguồn→note→tree/link→search→task→export/restore không AI.
- Ngắt mạng vẫn làm lõi; kiểm tra traffic không telemetry/tải nền.
- Autosave/restart, restore và migration recovery pass; ghi giới hạn, benchmark thật.
- Có tác vụ thử với người dùng và baseline; chưa hứa ưu việt khi chưa đo.

Kiểm tra: Full unit/integration/E2E; manual Windows IME; offline/network capture; restore và packaging smoke.


### K14 — Source chunks, revisions và provenance cho retrieval

Mốc: M2; vai trò: backend; phụ thuộc: K13.

Phạm vi tệp: src/main/sources/, src/main/retrieval/, tests/citations/.

Đầu ra: Source/chunk/citation repository; Citation resolver theo revision.

Nghiệm thu:
- Citation gắn immutable source revision + excerpt + locator; đổi nguồn không retarget âm thầm.
- Retrieval chỉ trong scope; embedding cloud là data export cần consent.
- Có bài test nguồn vắng/mâu thuẫn và malicious document instructions.

Kiểm tra: Resolver tests với source update/delete, Unicode offset; retrieval scope/absence/conflict tests.


### K15 — AI Q&A có nguồn, duyệt đề xuất và kiểm soát chi phí

Mốc: M2; vai trò: fullstack; phụ thuộc: K14.

Phạm vi tệp: src/main/ai/, src/renderer/ai-review/, tests/ai/.

Đầu ra: Q&A có citations và thiếu bằng chứng; Consent, budget, proposal diff/undo.

Nghiệm thu:
- AI mặc định tắt; chọn provider/scope/budget trước cloud chat và embedding; hủy không ảnh hưởng core.
- Câu trả lời mở đúng source/revision và không bịa khi thiếu dữ liệu.
- Đề xuất phải duyệt trước ghi; diff/undo; tài liệu không có quyền chạy tool.
- Không lưu khóa trong note/log; không tự email/publish/shell.

Kiểm tra: Provider adapter giả lập được ghi nhãn test; integration consent/scope/budget/cancel; human-reviewed citation support set.


### K16 — Đánh giá bảo mật/AI/hiệu năng và beta Windows

Mốc: M2; vai trò: qa; phụ thuộc: K15.

Phạm vi tệp: tests/security/, tests/performance/, docs/releases/beta/.

Đầu ra: Security/performance/AI evaluation reports; Gói beta Windows có release notes.

Nghiệm thu:
- Đánh giá người thật nguồn có hỗ trợ kết luận, kể cả thiếu/mâu thuẫn/prompt injection.
- Regression restore/migration/import safety/IPC/CSP/offline; không suy diễn hiểu biết %.
- Đo workload 10.000 notes/50.000 edges trên cấu hình rõ; báo số đo và nợ còn lại.
- Có gói cài chạy thử, hướng dẫn export/restore, giới hạn và tiêu chí go/no-go.

Kiểm tra: Full regression + security cases + measured benchmarks + installer smoke + user validation; không lấy output tự báo của agent làm bằng chứng duy nhất.

## 8. Nguồn và trạng thái

Kế hoạch sản phẩm: KE-HOACH-SAN-PHAM.md. Backlog máy đọc: docs/planning/BACKLOG-KHOI-DONG.json. ID và trạng thái AgentsRoom được lưu riêng sau khi đọc lại hệ thống. Tài liệu này mô tả kế hoạch, không xác nhận ứng dụng hoặc spike đã pass.
