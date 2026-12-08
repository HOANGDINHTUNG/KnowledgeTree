# Hợp đồng miền dữ liệu và IPC — v1

Trạng thái: đặc tả K02 chờ rà soát độc lập, chưa triển khai. Căn cứ [ADR 0001](../adr/0001-storage-and-security.md). `contractVersion=1`, `schema_version=1`, `packageVersion=1` là ba số độc lập. Mọi tên field dưới đây là chuẩn; DTO IPC dùng cùng tên snake_case như schema để tránh mapping mơ hồ.

## Kiểu và schema logic

ID là UUID v4 string; thời gian UTC ISO 8601; version là integer dương bắt đầu 1. Text giữ nguyên Unicode/raw Markdown (không NFC hóa nội dung), search key mới được normalize. Title 1–512 Unicode code points, phải có ký tự không trắng; body tối đa 2 MiB UTF-8. Không đổi type sau create.

| Thực thể | Field chuẩn và invariant |
| --- | --- |
| Workspace | id, name, schema_version, sequence; sequence tăng một lần cho mỗi transaction mutation |
| Node | id, workspace_id, type, title, body_markdown, parent_id:null hoặc ID, version, created_at, updated_at, deleted_at:null hoặc timestamp |
| Project | node_id PK/FK, status: planned/active/completed/archived; chỉ node type project |
| Task | node_id PK/FK, project_id nullable, status: todo/doing/done/cancelled, due_at nullable; chỉ node type task |
| Source | node_id PK/FK, url nullable, collected_at, current_source_revision_id; chỉ type source; URL là metadata http/https, không tự fetch |
| Revision | id, workspace_id, node_id, number, change_kind, snapshot, created_at; unique(node_id,number), bất biến; snapshot gồm Node và subtype, refs quan hệ/citation tại commit; không nhúng bytes blob |
| Edge | id, workspace_id, from_id, to_id, type, origin:user/import, state:accepted, version, deleted_at; self-edge bị cấm |
| Shortcut | id, workspace_id, parent_id nullable, target_node_id, version, deleted_at; không được dùng shortcut làm parent hoặc project |
| Attachment | id, workspace_id, sha256, byte_size, mime, original_name, blob_key; core cấp blob_key nội bộ, DTO không lộ path |
| SourceRevision | id, workspace_id, source_node_id, number, attachment_id nullable, sha256, text_original, extractor_version, created_at; bất biến, unique(source_node_id,number) |
| Citation | id, workspace_id, owner_node_id, source_revision_id, chunk_id nullable, excerpt_original, locator, version, deleted_at |
| LinkBinding | id, workspace_id, owner_revision_id, start, end, raw, target_node_id nullable, state:resolved/ambiguous/broken, candidate_ids; range trên body snapshot, unique(owner_revision_id,start,end) |

Sáu type đóng: topic (chủ đề), note (ghi chú), source (nguồn), question (câu hỏi), project (dự án), task (công việc). Topic/note/question không có subtype; mỗi source/project/task có đúng một hàng subtype tương ứng, tạo atomic cùng Node. Quyết định là nội dung note, Inbox/root là view ảo. Bất kỳ type active nào cũng có thể làm parent; project membership không suy từ cây.

FK dùng (workspace_id,id) để cấm tham chiếu chéo workspace; subtype PK node_id unique. Mọi reference tới Node phải tồn tại; ghi mới chỉ trỏ active node. Source.current_source_revision_id phải thuộc chính Source. Revision/snapshot bất biến không dùng làm con đường phục hồi trực tiếp hàng DB. SourceChunk dự phòng K14: id, source_revision_id, text, locator; nếu chunk_id được dùng phải thuộc đúng source revision. Alpha chunk_id=null.

## Quan hệ, lịch sử và xóa

Edge v1 có `related` đối xứng (lưu from_id < to_id theo chuỗi UUID lowercase), `derived_from` hướng từ node không phải source đến source và `used_in_project` từ topic/note/source/question đến project. Unique active(workspace_id,type,from_id,to_id). Không lưu `belongs_to` hay `task_in_project`: graph suy từ parent_id/Task.project_id. Citation sinh cạnh provenance riêng theo citation ID; không tự thêm Edge derived_from cho cùng thao tác citation. Related/derived_from/used_in_project có thể tạo chu trình; quan hệ prerequisite chưa cho phép ở v1, khi thêm phải có kiểm chu trình riêng. AI proposed chưa được ghi accepted bởi API v1.

Mỗi mutation Node/subtype/edge/citation/shortcut tăng version thực thể; thay đổi quan hệ thuộc owner tăng Node.version và thêm owner Revision. Owner của Edge là from_id đã canonicalize, của Citation là owner_node_id, của Shortcut là target_node_id. Snapshot owner chứa toàn bộ refs/version quan hệ do owner đó sở hữu; graph inbound luôn đọc bảng hiện tại. Command quan hệ nhận expected_owner_version, còn delete nhận cả expected_version của quan hệ. Source thay nội dung tăng Node.version, thêm Node Revision và SourceRevision mới cùng transaction. Revision.number bằng Node.version. No-op được từ chối INVALID_STATE; không sinh revision giả.

Move kiểm self và ancestor chain của parent mới trong writer transaction; gặp target/loop trả CYCLE_DETECTED. Node.trash từ chối nếu có con active hoặc Task active trỏ project bị xóa. Kế hoạch nhóm gồm tập trash và reparent/reassign có expected_version từng node; kiểm toàn bộ trạng thái cuối cùng, không sửa ngầm. Cạnh/citation/shortcut không bị xóa khi endpoint trash, chỉ ẩn khỏi active queries. Resolve citation của source trashed vẫn trả snapshot với source_deleted=true nếu owner active và có quyền read. Restore không tự restore dependent/quan hệ đã trash riêng; endpoint active lại thì quan hệ chưa trash xuất hiện lại. Parent/project cũ đã trash phải có override explicit (null hợp lệ), nếu thiếu trả RESTORE_CONFLICT. Không purge, không tái dùng ID.

Citation.locator là `{start,end,page?,heading?}`, range nửa mở theo Unicode code points của text_original (không UTF-16 code units, bytes hoặc text NFC). Điều kiện `0<=start<end<=length`; excerpt_original bằng slice đó. Page là integer 1-based nếu extractor cung cấp; heading là gợi ý, range là chuẩn. SourceRevision.sha256 tính trên UTF-8 text_original; Attachment.sha256 tính trên bytes gốc. URL-only source cần snapshot text khi thêm citation; không có text thì CITATION_UNAVAILABLE. Đổi extractor/text tạo revision mới. Chỉ mục search/chunk mới không được sửa locator cũ.

## IPC: envelope, quyền và giới hạn

Preload expose từng hàm trong bảng, không expose hàm nhận tùy ý tên channel. Request: `{request_id,contract_version:1,workspace_id,command,payload}`. Main giữ session/capability riêng, không tin workspace_id như quyền. Response success: `{request_id,ok:true,data,workspace_sequence}`; failure: `{request_id,ok:false,error:{code,message_key,retryable,field?,details?}}`. Không có committedVersion mơ hồ; DTO trả version cụ thể từng thực thể. Details chỉ ID/field/current_version an toàn, không stack, SQL, path OS hay nội dung tài liệu.

Main kiểm sender webContents/top-frame/origin, workspace grant và command allowlist trước decode nghiệp vụ; strict schema từ chối key lạ và kiểu coercion. Giới hạn envelope 3 MiB; arrays/batch tối đa 100; page size 1–100, cursor opaque ràng buộc workspace/query/sequence (stale trả VERSION_CONFLICT). Graph hops 1–2, limit 1–300. Không cho SQL, regex hay đường dẫn tự do trong payload.

Quyền R=đọc workspace, W=ghi workspace (bao gồm R), I=token picker nguồn chỉ đọc, O=token picker đích chỉ ghi. Grant do main cấp sau native picker/user gesture, ràng buộc webContents/workspace/mục đích, hết hạn 10 phút, dùng một lần khi tạo job. Token/job ID không được dùng ở session khác. Không truyền capability trong nội dung note. Workspace bootstrap do main quản lý bằng native picker; renderer chỉ được nhận workspace đã mở, không có API tự mở đường dẫn.

Mọi command đều có lỗi chung G: VALIDATION_FAILED, UNSUPPORTED_VERSION, FORBIDDEN, LIMIT_EXCEEDED, STORAGE_ERROR. Bảng liệt kê lỗi nghiệp vụ bổ sung; không có lỗi = thành công, không dùng success rỗng để giấu lỗi. Mutation lưu request_id + hash payload + kết quả trong transaction receipt của workspace: retry cùng request trả kết quả đã commit; cùng ID khác payload trả REQUEST_CONFLICT. Receipt giữ suốt vòng đời workspace v1; job-start lưu job trước trả ACK. Read dùng request ID mới. Retry IO/timeout sau mất ACK phải cùng request ID; không tự retry VERSION_CONFLICT.

Ký hiệu N=Node DTO kèm subtype, M=`{node:N,revision_id}`, Rel=quan hệ kèm version, Page<T>=`{items:T[],next_cursor:null|string}`. `expected_version` luôn là version Node trừ chỗ chỉ rõ. Input tất cả nằm trong payload, ngoài envelope.

| Command | Input → data output | Quyền | Lỗi ngoài G |
| --- | --- | --- | --- |
| node.create | type,title,body_markdown,parent_id,subtype phù hợp → M | W | INVALID_PARENT, INVALID_PROJECT |
| node.get | id,include_deleted=false → N | R | NOT_FOUND |
| node.list | parent_id hoặc trash=true,types?,cursor?,limit → Page<N> | R | VERSION_CONFLICT |
| node.update | id,expected_version,patch:{title?,body_markdown?},bindings? → M | W | NOT_FOUND, VERSION_CONFLICT, INVALID_STATE, INVALID_REFERENCE |
| node.move | id,parent_id,expected_version → M | W | NOT_FOUND, VERSION_CONFLICT, INVALID_PARENT, CYCLE_DETECTED |
| node.trash | id,expected_version,plan?:{trash:[id,expected_version][],move:[id,parent_id,expected_version][],assign:[id,project_id,expected_version][]} → {changed:M[]} | W | NOT_FOUND, VERSION_CONFLICT, DEPENDENTS_EXIST, INVALID_PARENT, INVALID_PROJECT, CYCLE_DETECTED, INVALID_STATE |
| node.restore | id,expected_version,parent_id_override?,project_id_override? → M | W | NOT_FOUND, VERSION_CONFLICT, RESTORE_CONFLICT, CYCLE_DETECTED, INVALID_STATE |
| revision.list | node_id,cursor?,limit → Page<{id,number,change_kind,created_at}> | R | NOT_FOUND, VERSION_CONFLICT |
| revision.get | node_id,revision_id → Revision snapshot | R | NOT_FOUND |
| sourceRevision.get | source_node_id,source_revision_id,offset=0,limit=100000 → {text,offset,next_offset,attachment_id,sha256,extractor_version} | R | NOT_FOUND, CITATION_UNAVAILABLE |
| task.assignProject | id,project_id nullable,expected_version → M | W | NOT_FOUND, VERSION_CONFLICT, INVALID_PROJECT, INVALID_STATE |
| task.update | id,expected_version,patch:{status?,due_at?} → M | W | NOT_FOUND, VERSION_CONFLICT, INVALID_STATE |
| project.update | id,expected_version,status → M | W | NOT_FOUND, VERSION_CONFLICT, INVALID_STATE |
| source.replace | id,expected_version,text_original,attachment_token?,extractor_version → {node:N,revision_id,source_revision_id} | W,I nếu bytes | NOT_FOUND, VERSION_CONFLICT, INVALID_STATE, IO_ERROR, TOKEN_EXPIRED |
| edge.create | type,from_id,to_id,expected_owner_version → {relation:Rel,owner:M} | W | NOT_FOUND, INVALID_REFERENCE, VERSION_CONFLICT, ALREADY_EXISTS |
| edge.delete | id,expected_version,expected_owner_version → {relation:Rel,owner:M} | W | NOT_FOUND, VERSION_CONFLICT, INVALID_STATE |
| shortcut.create | parent_id,target_node_id,expected_owner_version → {relation:Rel,owner:M} | W | INVALID_PARENT, INVALID_REFERENCE, VERSION_CONFLICT, ALREADY_EXISTS |
| shortcut.delete | id,expected_version,expected_owner_version → {relation:Rel,owner:M} | W | NOT_FOUND, VERSION_CONFLICT, INVALID_STATE |
| citation.add | owner_node_id,expected_owner_version,source_revision_id,excerpt_original,locator → {relation:Rel,owner:M} | W | INVALID_REFERENCE, CITATION_UNAVAILABLE, VERSION_CONFLICT |
| citation.delete | id,expected_version,expected_owner_version → {relation:Rel,owner:M} | W | NOT_FOUND, VERSION_CONFLICT, INVALID_STATE |
| citation.resolve | id → {source_node_id,source_revision_id,excerpt_original,text_original,locator,source_deleted} | R | NOT_FOUND, CITATION_UNAVAILABLE |
| search.query | text(1–512 points),mode:canonical/folded,types?,topic_id?,project_id?,cursor?,limit → Page<{id,title,type}> | R | INVALID_REFERENCE, INDEX_UNAVAILABLE, VERSION_CONFLICT |
| graph.local | id,hops,limit,types? → {nodes:N[],edges:projection[],truncated:boolean} | R | NOT_FOUND |
| picker.source | purpose:import/source/restore → {token,display_names,expires_at} | R, user gesture; cấp I sau picker | CANCELLED, IO_ERROR |
| picker.destination | purpose:export/backup/restore/import_new → {token,display_name,expires_at} | R, user gesture; cấp O sau picker | CANCELLED, IO_ERROR |
| import.preview | source_token → {job_id} | R,I | TOKEN_EXPIRED, IO_ERROR, UNSUPPORTED_FORMAT |
| import.commit | preview_id,choices:[entry_id,action:skip/copy],expected_sequence,target:current/new,destination_token? → {job_id} | W; thêm O khi target=new | NOT_FOUND, IMPORT_CONFLICT, DUPLICATE_IMPORT, VERSION_CONFLICT, INVALID_STATE, TOKEN_EXPIRED, IO_ERROR |
| export.package | destination_token,scope:workspace,format:package/markdown → {job_id} | R,O | TOKEN_EXPIRED, IO_ERROR |
| backup.create | destination_token → {job_id} | R,O | TOKEN_EXPIRED, IO_ERROR |
| backup.restore | source_token,destination_token → {job_id} | R,I,O | TOKEN_EXPIRED, IO_ERROR, UNSUPPORTED_FORMAT |
| job.status | job_id → Job | R và owner session | NOT_FOUND |
| job.cancel | job_id → Job | R và owner session | NOT_FOUND, INVALID_STATE |

Source create subtype nhận text_original, extractor_version, collected_at, url? và attachment_token?; tạo SourceRevision đầu tiên cùng transaction (I nếu bytes). Node.create source có thêm lỗi TOKEN_EXPIRED/IO_ERROR như source.replace. Snapshot text nhập tay tối đa 2 MiB; text trích xuất lớn được worker lưu rồi phân trang qua sourceRevision.get (offset/limit code points, tối đa 100.000 points, output kèm next_offset); citation.resolve chỉ trả excerpt và locator, text_original trong bảng là phần cửa sổ tối đa 100.000 points bao quanh excerpt kèm window_start. Excerpt tối đa 16.384 points; không trả toàn PDF qua một IPC response. Task create mặc định todo/project_id=null/due_at=null; Project planned. Các subtype field khác trên node.create bị từ chối. Source.replace chỉ từ worker/picker đã xác minh, không cho renderer tự khai extractor tin cậy; text người dùng nhập dùng extractor_version=manual-v1. `bindings` là danh sách range/raw/state/target/candidates của body mới; core parse và kiểm lại, không tin kết quả renderer. Không gửi bindings khi chỉ rename thì giữ nguyên; khi body đổi core tính lại và chỉ giữ binding cho occurrence đã đối chiếu chính xác, ambiguity giữ raw và chờ người chọn qua lần node.update tiếp theo. Không tự chọn theo title.

## Job, import/export và lỗi

### Làm rõ DTO và thao tác atomic

`contract_version` là tên field trên wire; contractVersion ở phần mở đầu chỉ tên khái niệm. UUID nhận và trả ở dạng lowercase chuẩn có dấu gạch nối. Subtype mang workspace_id để dùng FK kép như Node. `change_kind` đóng ở create/update/move/trash/restore/task_update/project_update/source_replace/relation_create/relation_delete. SourceRevision.number tăng riêng theo lần thay snapshot nguồn, không bằng Node.version khi chỉ rename nguồn.

`projection` trong graph là `{id,from_id,to_id,type,directed,origin,relation_id}`; type đóng ở belongs_to/task_in_project/related/derived_from/used_in_project/citation/wikilink. belongs_to hướng child→parent, task_in_project hướng task→project, citation hướng owner→source, wikilink hướng owner→target đã resolve. ID dẫn xuất là chuỗi namespace + ID bản ghi chuẩn (hoặc ID child/task cho hai FK), không phải UUID mới. origin là parent/task/edge/citation/binding; relation_id là ID bản ghi gốc. Chỉ related có directed=false. Chỉ đưa endpoint active và binding thuộc revision hiện tại vào graph; không suy diễn quyền ghi Edge từ projection. Node.get trả subtype và các quan hệ do node sở hữu (kèm version); revision snapshot chứa các quan hệ đó. Projection không phải bảng ghi chuẩn.

Trong node.trash có plan, mỗi node chỉ xuất hiện một lần trong tập trash và tối đa một lần ở mỗi tập move/assign; expected_version của mọi entry là version trước transaction. Core hợp nhất thay đổi cùng node, kiểm trạng thái cuối rồi tăng mỗi node đúng một version/revision; changed trả đủ mọi node bị tác động, mỗi ID đúng một lần. Plan chứa ID lặp trong cùng tập hoặc không thay đổi trạng thái trả INVALID_STATE. Rollback toàn bộ nếu bất kỳ invariant/version nào thất bại. Restore override project chỉ áp dụng task, field sai type trả VALIDATION_FAILED.

Token I/O là quyền được picker cấp, không phải điều kiện phải có trước khi gọi picker; R và user gesture vẫn bắt buộc. Token phải khớp purpose của job, sai purpose trả FORBIDDEN. source.replace nhận token purpose=source; import.preview nhận import; backup.restore nhận restore; import.commit target=new nhận import_new. Bootstrap native main cho phép chọn workspace trước khi có R; các IPC này chỉ hoạt động sau bootstrap. Preview tài liệu chạy trong renderer riêng không có preload API/grant workspace.

Import package dùng preview hiện tại rồi import.commit target=new với destination_token; giữ ID thực thể, cấp workspace ID mới và remap workspace_id trong mọi hàng/snapshot, không merge vào workspace đang mở. choices phải chọn trọn package; copy ở đây giữ ID vì namespace workspace mới. File thường dùng target=current; target=new chỉ hỗ trợ full package ở v1. expected_sequence kiểm workspace đang điều khiển job, không ghi dữ liệu package vào workspace đó. Result của import mới thêm new_workspace_id; token đích phải trỏ vị trí mới, không overwrite. Job.status/cancel của restore/import mới vẫn được điều khiển từ session/workspace khởi tạo, không đòi mở workspace mới trước khi nhận kết quả. Sequence dữ liệu chỉ tăng khi canonical data đổi; receipt/job metadata không tự tăng sequence. Receipt của job-start trả lại cùng job_id khi mất ACK, kể cả job đã kết thúc.

Job=`{id,kind,state:queued/running/cancelling/cancelled/succeeded/failed,phase,progress:{done,total?},result?,error?}`. Preview result=`{preview_id,expires_at,entries:[{entry_id,display_name,detected_type,duplicate_ids,warnings}],errors:[]}`. Preview giữ bản stage đã hash, sống 10 phút; commit không đọc lại path nguồn. Import result=`{created_ids,skipped_entries,warnings}`; export/backup result=`{display_name,sha256,byte_size,warnings}`; restore result=`{new_workspace_id,warnings}`. Worker có thể trả các lỗi G và IO_ERROR, PATH_OUTSIDE_ROOT, UNSUPPORTED_FORMAT, IMPORT_CONFLICT, DUPLICATE_IMPORT, CITATION_UNAVAILABLE; job failed lưu error envelope, không giả thành công từng phần. Preview báo từng entry lỗi; commit chỉ tập entry hợp lệ được chọn và atomic toàn tập. Package full v1 chỉ nhập vào workspace mới; nhập workspace hiện có trả IMPORT_CONFLICT. File thường duplicate mặc định skip, copy explicit cấp ID mới; không có overwrite v1.

Cancel trước điểm commit/publish kết thúc cancelled và dọn stage; sau điểm đó trả INVALID_STATE hoặc trạng thái succeeded thực tế, không hứa rollback. Export chỉ publish thư mục mới khi đủ checksums, không overwrite đích có sẵn. Package bao gồm nodes/subtypes/edges/shortcuts/revisions/source revisions/citations/bindings/unresolved/original bytes và hash manifest; không lưu projection như bảng chuẩn. Bản Markdown công bố mất typed relations/history/citation metadata. Restore verify DB integrity, FK, cycle, subtype, hash và schema trước publish; giữ bản backup nguyên vẹn.

Quota v1 là trần phòng vệ cần đo lại: 50 MiB/file, 500 MiB tổng import, 1.000 files, 1.000 trang/PDF, 512 MiB giải nén, 30 giây xử lý/file. Quá trần trả LIMIT_EXCEEDED, không truncate ngầm. Không hỗ trợ archive tùy ý ngoài package chuẩn; chặn absolute/drive/UNC/.., NUL, symlink/junction escape, Windows case collision và archive traversal; kiểm realpath root và mở file chống thay thế giữa kiểm/đọc. Tên gốc chỉ metadata; blob path core tạo. Không cho openExternal/shell API trong v1.

Lỗi không retry tự động: VALIDATION_FAILED (shape/range), UNSUPPORTED_VERSION/FORMAT, FORBIDDEN, NOT_FOUND, VERSION_CONFLICT (đọc lại/merge), REQUEST_CONFLICT, INVALID_PARENT/PROJECT/REFERENCE/STATE, CYCLE_DETECTED, ALREADY_EXISTS, DEPENDENTS_EXIST, RESTORE_CONFLICT, CITATION_UNAVAILABLE, DUPLICATE_IMPORT, IMPORT_CONFLICT, PATH_OUTSIDE_ROOT, LIMIT_EXCEEDED, CANCELLED, TOKEN_EXPIRED. IO_ERROR/STORAGE_ERROR/INDEX_UNAVAILABLE có retryable=true chỉ khi main biết là tạm thời (busy chẳng hạn), mặc định false. Mất blob không đổi citation sang nguồn mới. Mọi mutation thêm REQUEST_CONFLICT ngoài G theo receipt rule.

## Ví dụ rà soát hợp đồng (oracle, chưa phải kết quả chạy app)

1. Tạo note A dưới topic B: UUID A, version=1, revision=1. Sửa body có NFD/đ → version=2 giữ nguyên raw. Rename title → version=3 cùng ID; binding từ note khác trỏ A còn đúng. Gửi lại request rename cùng ID trả receipt v3; gửi body khác với request ID đó trả REQUEST_CONFLICT.
2. Hai cửa sổ cùng đọc A v3: cửa sổ một sửa thành v4; cửa sổ hai gửi expected_version=3 nhận VERSION_CONFLICT, không ghi revision và không mất draft. Move B vào A bị CYCLE_DETECTED vì A dưới B; số version/sequence không đổi sau rollback.
3. Project P có Task T active: trash P trả DEPENDENTS_EXIST dù T ở Inbox. Assign T.project_id=null rồi trash P thành công, không đổi parent T. Restore P giữ ID. Trash leaf A ẩn khỏi graph/search, revision còn nguyên; nếu B bị trash sau đó, restore A thiếu override trả RESTORE_CONFLICT; explicit parent_id_override=null thành công. Restore không tạo node mới.
4. Source S có snapshot r1=`Đường dẫn`, citation C range [0,5) excerpt=`Đường`. Replace S bằng r2=`API mới`: resolve C vẫn ra r1/Đường; source trash trả source_deleted=true. Mất blob/text r1 trả CITATION_UNAVAILABLE, không đọc r2 thay thế. Với `a` + combining accent, offset đếm hai code points, không chuẩn hóa trước slice.
5. Import hai title `Xác thực` giữ hai ID; wikilink mơ hồ giữ candidates và raw. Rename không chọn lại binding đã resolve. Gói export→workspace mới phải giữ node ID, raw text, quan hệ, revision và attachment bytes; workspace ID mới. Đây là gate K03/K12 chưa chạy, tách biệt backup→restore K04.
6. Renderer giả workspace_id hoặc gọi channel fs/shell bị FORBIDDEN; iframe không được gọi command kể cả payload hợp lệ. Token khác session/hết hạn không được đọc file; import traversal bị PATH_OUTSIDE_ROOT trước commit. Đây là oracle security cho test triển khai, chưa có Electron để thực thi.
