# K12 — lõi chuyển đổi package

Trạng thái: triển khai một phần, chưa nghiệm thu end-to-end. Checkout không có storage K04, node service K05, import K08, task K11 hoặc Electron bootstrap. Không đóng K12 và không coi trạng thái backlog của dependency là bằng chứng code đã có tại checkout.

## API nội bộ

`src/main/export/package.mjs` dùng Node built-ins, không thêm dependency. `exportPackage({workspace,data,blobs})` trả `Map<string,Buffer>` biểu diễn thư mục package mới. `importPackage(files,{workspaceId,destinationExists,previousPackageHashes})` kiểm toàn bộ trước khi trả `{workspace,data,blobs,packageHash}`; không sửa input và không ghi DB. `exportMarkdown(input)` trả Map chứa README và một tệp mỗi node. Đây là API main nội bộ, tuyệt đối không expose nhận path hay Map từ renderer.

Package có `manifest.json`, `manifest.sha256` (hex SHA-256 của bytes manifest), `data.json`, `nodes/<id>.md` giữ raw body UTF-8 và `attachments/<key>.bin`. Manifest liệt kê kích thước/hash mọi tệp payload; hai tệp manifest không tự liệt kê. Schema ở manifest.schema.json; path còn chịu validation runtime (Windows reserved names, traversal, case collision, ADS, absolute path). SHA-256 phát hiện hỏng dữ liệu, không xác thực người tạo.

data chứa đủ 11 collection: nodes/projects/tasks/sources/edges/shortcuts/revisions/source_revisions/citations/bindings/attachments. Không bỏ field hàng hoặc snapshot. Chỉ thay field workspace_id khi import sang workspace mới, giữ ID thực thể; không merge. Attachment metadata có blob_key và có thể có sha256 để kiểm bytes. K01 dùng ID ngắn nên codec chấp nhận ID chuỗi; validator miền UUID v4 và toàn bộ subtype/citation invariants vẫn phải được storage kiểm trước publish. Không coi codec này là validator miền hoàn chỉnh.

Lỗi: VALIDATION_FAILED, UNSUPPORTED_VERSION, IMPORT_CONFLICT (hash, missing bytes, cấu trúc/reference sai, đích đã tồn tại), DUPLICATE_IMPORT (hash manifest đã thấy), PATH_OUTSIDE_ROOT, LIMIT_EXCEEDED. Trần: 1.000 entries, 50 MiB/file, 500 MiB tổng. Chưa hỗ trợ ZIP; không giải nén archive tùy ý.

Markdown có tiêu đề, ID, loại, cha và body; bỏ typed relations, lịch sử, task status/due, citation metadata và attachment bytes. Raw links không được viết lại nên có thể hỏng ở trình đọc khác. Không hứa live-vault compatibility. Full package mới là dữ liệu dùng round-trip.

## Bằng chứng thực chạy

Ngày 2026-12-08, PowerShell trên Windows, cwd KnowledgeTree, Node v22.18.0. Không cài CLI/dependency, không sửa hai kế hoạch gốc.

1. Viết 10 tests và codec stub trước. `node --test tests/roundtrip/package.test.mjs`: exit 1, tests 10/pass 0/fail 10, duration 214.5445 ms. Stub trả null gây TypeError ở round-trip và thao tác Map; test conflict thất bại “Missing expected exception”. Đây là baseline chưa có hành vi, không phải test module missing.
2. Sau triển khai: cùng lệnh exit 0, tests 10/pass 10/fail 0, duration 471.0452 ms. So sánh toàn bộ data với workspace remap, attachment Buffer equality; corpus K01 12 node, NFC/NFD/raw body, ambiguous/broken bindings. Corpus thêm typed edge, task status/due, revision snapshot với CRLF/NUL. Negative: thiếu/sửa attachment, traversal, drive, backslash, absolute, case collision, ADS, duplicate package, đích có sẵn. Kiểm README giới hạn và Markdown tiếng Việt.

## Phần còn thiếu để nghiệm thu

Kiểm tra hồi quy sau tài liệu/schema: `node --test tests/roundtrip/package.test.mjs tests/kickoff/validator.test.mjs` exit 0, tests 40/pass 40/fail 0, duration 1131.1154 ms. OS thực đo: Microsoft Windows NT 10.0.22621.0.

Không có đường chạy ứng dụng để nối IPC export.package/import.preview/import.commit, token/grant/session, job cancellation và worker. Map không chứng minh filesystem publish atomic, no-overwrite, chống symlink/junction/TOCTOU hoặc restart durability. Không tạo migration; không đổi route IPC. Chưa kiểm SQL transaction/FK/subtype/citation invariants hoàn chỉnh, manifest schema bằng thư viện JSON Schema, zip bomb, attachment lớn, corpus 10.000 node, OS permission/disk failure, UI/offline E2E. Không tuyên bố gói đã được lưu/nhập vào workspace SQLite.

Bước tích hợp cần thực hiện trong chính K12 khi dependency có trong checkout: snapshot đọc nhất quán từ storage; đọc blob qua handle an toàn; chạy codec trong worker; stage thư mục dưới grant đích, validate miền/FK/hash rồi publish mới không overwrite; import chỉ workspace mới với transaction, receipt và job theo hợp đồng K02. Không có thay đổi source ngoài src/main/export/, tests/roundtrip/, docs/data-format/; session runtime là ngoại lệ bắt buộc.
