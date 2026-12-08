# ADR 0001 — Dữ liệu chuẩn và ranh giới bảo mật

Ngày: 2026-12-08. Trạng thái: quyết định thiết kế K02, chờ rà soát độc lập; chưa phải bằng chứng runtime.

## Bối cảnh

Căn cứ hai kế hoạch gốc, `docs/planning/BACKLOG-KHOI-DONG.json`, workflow/handoff và `docs/architecture-draft/DATA-IPC-DRAFT.md` của K01. Kho hiện chỉ có tài liệu, fixture nhân tạo và validator Node.js; chưa có Electron, SQLite hay editor. ADR này thay các giả định dữ liệu/IPC của bản dự thảo K01; không sửa hai kế hoạch và không thực hiện K03.

## Quyết định

1. SQLite là nguồn chuẩn cho workspace cá nhân ngoại tuyến. Markdown là nội dung và định dạng trao đổi, không phải cơ sở dữ liệu thứ hai. Blob nguyên bản bất biến được lưu trong vùng core quản lý, SQLite giữ manifest/hash và tham chiếu. Cây, graph, backlink, search và trang dự án dùng cùng node ID; chỉ mục có thể dựng lại.
2. Core cấp UUID v4 ngẫu nhiên cho mọi thực thể, không suy từ tên, đường dẫn, hash hay Unicode chuẩn hóa. Rename/move/trash/restore không đổi ID. Import gói vào workspace mới giữ ID; workspace có ID trùng phải báo xung đột, không upsert ngầm. Workspace ID mới bao quanh tập node ID được giữ nguyên.
3. Chỉ `Node.parent_id` ghi containment. Chỉ `Task.project_id` ghi membership task–project; hai thuộc tính độc lập. Graph suy ra hai loại cạnh này; không có API Edge để ghi chúng. Task có thể ở Inbox với project null, nhưng hoàn tất workflow áp dụng phải gán project. Shortcut chỉ là vị trí trỏ ID, không sao chép node.
4. Một hàng đợi writer trong core; transaction SQLite `BEGIN IMMEDIATE`, foreign keys bật trên mọi connection, WAL và synchronous FULL cho dữ liệu chuẩn. Kiểm quyền, phiên bản và toàn bộ invariant trong transaction; ACK sau commit. Mutation thành công tăng version và tạo snapshot revision bất biến. Không coi timer autosave là ACK; chưa gửi nội dung đang composition, mỗi lần lưu được ACK là một revision, không gộp lịch sử đã ACK. Undo là mutation mới có expectedVersion.
5. Xóa mềm không cascade. Cha/project còn dependent active trả lỗi; người dùng phải move/reassign hoặc dùng kế hoạch nhóm atomic đã nêu rõ từng ID/version. Restore giữ identity và kiểm lại parent/project/cycle. Không có purge ở contract v1. Giữ revisions/blob còn tham chiếu; source đổi phiên bản không đổi citation cũ.
6. Main/preload là ranh giới đặc quyền; renderer chỉ gọi API định kiểu allowlist. Cấu hình bắt buộc `nodeIntegration: false`, `contextIsolation: true`, `sandbox: true`, `webSecurity: true`. Không expose ipcRenderer/raw invoke, filesystem, SQL, shell, process hoặc đường dẫn OS. Main xác minh top-frame, webContents, origin ứng dụng cố định và capability workspace do main giữ; payload không tự cấp quyền.
7. Nội dung nhập là dữ liệu không tin cậy. Preview sanitize, CSP mặc định chỉ tài nguyên ứng dụng, không inline script/eval/remote loads; chặn navigation/window.open/webview và URL nguy hiểm. Không tự mở attachment, fetch URL hoặc gửi telemetry. Alpha không có network/AI API. Local không có nghĩa mã hóa; mã hóa ổ đĩa/backup chưa được cung cấp bởi ADR này.
8. Import là bản sao; export vào thư mục đích mới qua picker, không ghi live vault Obsidian. Full package và backup là hai chức năng khác nhau: package có schema trao đổi, backup là SQLite snapshot nhất quán kèm manifest blob. Không copy riêng file DB đang WAL để làm backup.

## Blob và phục hồi lỗi

Stage bytes → kiểm hash/kích thước → publish blob bất biến bằng atomic rename cùng volume → commit DB refs. Flush dữ liệu trước ACK. Lỗi DB sau publish có thể để orphan; startup đối chiếu manifest, cách ly orphan và chỉ dọn sau lần đối chiếu thành công, không xóa file chưa xác định. Không ACK nếu publish/flush/commit thất bại. Backup giữ snapshot transaction và pin blob cho tới khi copy/hash xong; restore vào workspace mới, verify toàn bộ trước publish. Migration có bản backup đã verify, cập nhật schema trong transaction; lỗi giữ nguyên bản cũ, không mở workspace với schema mới hơn để ghi.

## Lựa chọn và đánh đổi

| Phương án | Đánh đổi và kết luận |
| --- | --- |
| Markdown/live vault làm nguồn chuẩn | Dễ mở ngoài app nhưng rename, transaction nhiều tệp và quan hệ khó nhất quán; không chọn cho alpha |
| SQLite và bản sao Markdown ghi đồng thời | Hai nguồn có thể lệch khi crash; chỉ export theo yêu cầu |
| UUID v4 thay ID theo path/hash | Cần lưu metadata mapping khi export; giữ identity khi rename và cho phép hai nguồn cùng bytes |
| Single writer + optimistic version | Có hàng đợi và xung đột cần UI xử lý; đổi lại tránh lost update/cycle race |
| Xóa không cascade, không purge v1 | Thêm bước xử lý dependent và tăng dung lượng; ưu tiên khả năng khôi phục/citation |

## Ranh giới giao việc và điều bị phá vỡ

Contract [domain-and-ipc](../contracts/domain-and-ipc.md) là chuẩn chung trước khi tách UI/core. Core sở hữu schema/migration/validation/repository; shared sở hữu DTO, enum và validator; preload chỉ adapter; UI không định nghĩa schema riêng. Đổi kiểu, invariant, error hoặc ý nghĩa command phải sửa contract và qua điều phối; thay đổi phá tương thích tăng contractVersion, migration schema riêng biệt. Chưa chọn thư viện SQLite, editor hay extractor cụ thể.

Thiết kế này loại bỏ ghi trực tiếp vault, đổi tên bằng path, Edge containment/task membership song song, last-write-wins và citation tự chạy theo nguồn mới. Fixture f01–f12 là nhãn kiểm tra K01, không phải UUID sản phẩm; spike phải có mapping explicit, không sửa corpus gốc. SourceChunk/retrieval/AI dành K14–K15; alpha chỉ cần source snapshot và citation thủ công, không xây pipeline beta.

## Các bước giao tiếp theo (không tự khởi chạy)

K03 kiểm identity/Unicode/round-trip và IME; K04 hiện thực storage/migration/recovery; K05–K12 hiện thực API theo contract. Mỗi thay đổi code tính năng cần test thất bại trước, thay đổi nhỏ, chạy lại. Gate bắt buộc gồm concurrency, crash, cycle, IPC sender/capability, import traversal, citation revision và backup restore thật. K02 chỉ rà soát tài liệu và hồi quy harness K01; bằng chứng lệnh nằm trong `docs/coordination/K02-HANDOFF.md`.
