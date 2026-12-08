# Workflow alpha — K01

Đặc tả tương lai, CHƯA kiểm thử ứng dụng. Căn cứ: KE-HOACH-SAN-PHAM.md, KE-HOACH-KHOI-DONG.md và docs/planning/BACKLOG-KHOI-DONG.json. Không thay đổi kế hoạch gốc.

## Persona và kết quả

Người tự học Backend trên Windows để làm dự án quản lý công việc cá nhân. Tài liệu phân tán; cần tự giải thích HTTP/REST/xác thực, tìm lại nguồn và áp dụng vào thiết kế đăng nhập. Persona là giả định chưa được nghiên cứu người dùng xác nhận. Vòng làm việc: nguồn → ghi chú bằng lời riêng → cây/liên kết → tìm lại → công việc áp dụng. Alpha dành cho một người, local-first, thủ công, không AI.

## Các bước và tiêu chí tương lai

| Bước | Given | When | Then |
| --- | --- | --- | --- |
| W1 Workspace/Inbox | Chưa có workspace | Tạo Học Backend | Inbox rỗng cho thêm nguồn/ghi chú, không bắt tài khoản; lỗi quyền/đĩa báo rõ |
| W2 Nguồn | Có MD/TXT/PDF text | Nhập bản sao vào Inbox | Giữ nguồn gốc; báo từng tệp thành công/lỗi/không hỗ trợ; nhập lại báo trùng, không tự overwrite; không fetch URL |
| W3 Ghi chú | Đọc nguồn HTTP | Viết REST API có đ/Đ, gắn nguồn, lưu | ACK sau commit; mở lại giữ nguyên văn bản; lỗi giữ bản đang soạn và trạng thái chưa lưu; truy lại đúng nguồn |
| W4 Cây | Note ở Inbox | Đặt dưới Backend/HTTP, thêm shortcut | Cùng ID ở mọi view; rename/move không nhân bản; core từ chối self/descendant cycle; không ép phân loại nguồn |
| W5 Liên kết | Note REST và câu hỏi về session | Tạo wikilink/quan hệ | Backlink/local graph và list mở đúng ID; tên trùng cần ngữ cảnh hoặc người chọn; ambiguous không tự chọn, broken giữ raw và cảnh báo |
| W6 Tìm lại | Corpus cùng manifest | Tìm có/không dấu, NFC/NFD, đ/Đ và lọc | Đúng tập ID expected, giữ dấu hiển thị; tách không kết quả khỏi lỗi index; không cam kết ranking |
| W7 Áp dụng | Note REST và dự án Backend | Gắn tri thức, tạo Thiết kế đăng nhập | Task thuộc đúng project, mở lại cùng note/nguồn ID; quyết định do người dùng viết |
| W8 Cập nhật | Task đang làm | Đổi trạng thái, ghi điều áp dụng/còn chưa rõ | Tree/search/project cùng nội dung và ID; bộ trạng thái để K02 chốt |
| W9 Rời ứng dụng | Workspace đã lưu | Export package/reimport sang workspace thử; restore backup riêng | So ID/raw content/quan hệ/task/attachment; báo conflict/missing file; Markdown dễ đọc công bố mất ngữ nghĩa; không hứa live vault |

W1–W9 chưa chạy. Corpus K01 chỉ có MD/TXT và attachment TXT, chưa có PDF; W2 PDF cần fixture bổ sung trong task triển khai. W6 harness chỉ title substring với filter type/project; topic filter và FTS thực chưa kiểm tra. W9 round-trip khác restore, cả hai chưa kiểm tra.

## Phạm vi

Alpha bắt buộc: 6 kiểu topic/note/source/question/project/task, Markdown autosave/revisions, Inbox/tree/shortcut, liên kết thủ công/backlink/local graph có list, keyword tiếng Việt/bộ lọc, import MD/TXT/PDF text, project/task tối thiểu, trash/restore/backup/export, offline và telemetry mặc định tắt. Ưu tiên bảo toàn nội dung/ID/khôi phục trước tổ chức/tìm lại và áp dụng.

Beta AI: tóm tắt/Q&A có nguồn, semantic search, đề xuất cây/liên kết có lý do, duyệt diff/undo, consent/scope/budget cho cloud chat lẫn embedding; ôn tập khi core ổn định.

Ngoài phạm vi: mobile/sync/realtime, OCR/audio/video, web clipper, live Obsidian hai chiều, marketplace/plugin/graph 3D, Jira/CRM/calendar và agent tự email/shell/publish. K01 chỉ tài liệu, fixture, draft và validator; không scaffold hoặc thực hiện K02–K16.

## Giả định và câu hỏi mở

SQLite canonical và ID dùng chung là GIẢ ĐỊNH THIẾT KẾ cần K02 chốt, chưa phải triển khai. Node.parent_id và Task.project_id mỗi loại chỉ có một nguồn ghi. ID fixture f01–f12/a01 chỉ là nhãn expected, không chọn thuật toán ID sản phẩm. Chuẩn hóa chỉ search key, không sửa Unicode gốc. Manifest K01 không phải schema export chính thức.

Các câu hỏi không chặn K01: persona Backend/app quản lý công việc có đúng ưu tiên? Windows và bộ gõ Telex/VNI nào? Nhập lại bỏ qua/tạo bản riêng/cập nhật có xác nhận? Giới hạn PDF/attachment? Search đ→d mở rộng kết quả có phù hợp? Tạm không overwrite, không cam kết giới hạn chưa đo, không gộp hai ID vì title chuẩn hóa giống nhau.

Rủi ro ưu tiên: báo đã lưu sai/mất dấu (W3/W6), nối nhầm nguồn (W5), nhân bản giữa view (W4/W7/W8), nhập đè/export thiếu (W2/W9), ép phân loại quá sớm (W1/W4). Không tuyên bố vượt trội công cụ cũ hoặc phần trăm hiểu biết.
