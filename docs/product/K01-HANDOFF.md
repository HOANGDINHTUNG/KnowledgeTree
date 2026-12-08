# Bàn giao K01

Đã tổng hợp Product, Architect và Fixture QA; Integrator là người ghi duy nhất. Chờ Final QA độc lập và điều phối xác minh, chưa đóng ticket/finalize run.

Rework lượt 2 theo Final QA: validator nay từ chối mất coverage query/link, ID rỗng, parent cycle và project membership sai type; số CLI tính từ manifest đã kiểm. 9 regression tests mới đều thất bại trước sửa, sau sửa suite chuẩn đạt 30/30 exit0; CLI exit0. Bằng chứng chi tiết trong INTEGRATION-REPORT.md, gồm EPERM tại môi trường QA và cách chạy không isolation do QA báo. Chờ QA lượt 2, không coi kết quả harness là nghiệm thu app.

Artifact: [workflow](ALPHA-WORKFLOW.md), [draft dữ liệu/IPC](../architecture-draft/DATA-IPC-DRAFT.md), [manifest](../../tests/fixtures/knowledge-tree/manifest.json), [bằng chứng tích hợp](../coordination/INTEGRATION-REPORT.md), scripts/qa/validate-kickoff.mjs và tests/kickoff/validator.test.mjs.

Corpus NHÂN TẠO: 12 records, 1 attachment TXT vô hại = 13 tệp mẫu (không tính manifest); 4 links và 10 query expected sets. f03/f04 khác Unicode raw nhưng bằng sau NFC; f05/f06 title trùng; f07 có ambiguous/broken/resolved links; f11 có đ/Đ; f12 body rỗng về ngữ nghĩa nhưng vẫn có nhãn/heading. Không dùng dữ liệu thật. Chưa có PDF.

Oracle chỉ title substring: canonical=NFC+lowercase; folded thêm NFD/bỏ combining marks/đ→d. Filter type/projectId, so tập ID chính xác, không ranking. Giả định này có thể đảo, không phải FTS hay export contract chính thức. Mọi file manifest phải tồn tại; broken raw link là dữ liệu expected, không phải file path bắt buộc tồn tại.

K02 đọc workflow/manifest/draft rồi chốt ADR identity/revisions/schema/IPC, single writer parent_id/Task.project_id, duplicate import, save/conflict/errors, trash/restore. SQLite canonical/shared IDs là giả định cần chốt. Không coi draft là K02 hoàn tất.

K03 sau K02 giữ corpus gốc bất biến, so ID/raw Unicode/bytes/quan hệ/task/attachment trước-sau rename/reopen/export/reimport; Windows IME composition/Enter/undo/autosave/Telex/VNI cần evidence thật riêng. Round-trip và backup restore là hai gate khác nhau, đều chưa chạy.

Câu hỏi mở và giả định nằm trong workflow: persona, bộ gõ/Windows, nhập lại, giới hạn PDF/attachment và search đ→d. Không có quyết định credential/chi phí hoặc hành động không đảo ngược ở K01.

Phạm vi mở rộng do cập nhật ticket cho phép docs/architecture-draft/, docs/coordination/, tests/kickoff/, scripts/qa/. Không sửa kế hoạch gốc, cấu hình agent hoặc tệp điều phối. Không scaffold, install, push, gọi dịch vụ hay thực hiện K02–K16. Chưa kiểm app import, IME, E2E, round-trip, restore, offline traffic, hiệu năng hoặc người dùng thật; JSON/harness pass không thay các gate này.
