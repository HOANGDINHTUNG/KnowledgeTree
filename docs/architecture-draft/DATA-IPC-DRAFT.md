# Dữ liệu và IPC — DỰ THẢO K01

Chưa phải ADR/contract K02 được duyệt; chưa có ứng dụng. Tổng hợp hai handoff Architect, đối chiếu Product và Fixture QA. Windows, một người, offline/no AI. SQLite canonical và shared Node IDs là GIẢ ĐỊNH cần K02 xác nhận; mọi lựa chọn dưới đây offline, có thể đảo ngược.

## Dữ liệu đề nghị

Workspace(id,schema_version,name). Node(id,workspace_id,type,title,body_markdown,parent_id nullable,version,created_at,updated_at,deleted_at nullable). Sáu type: topic/note/source/question/project/task; quyết định là nội dung note, không thêm type. Inbox/root là view. Core cấp opaque UUID không phụ thuộc title/path; biến thể UUID để K02 chọn. ID giữ khi rename/move/restore; title trùng hợp lệ; subtype node_id PK/FK phải khớp type và workspace.

Node.parent_id là nơi ghi containment duy nhất; Task(node_id,project_id nullable,status,due_at nullable) là nơi ghi task membership duy nhất. Graph hai quan hệ này là projection read-only, không Edge song song. project_id phải trỏ project cùng workspace; nullable phục vụ Inbox, workflow hoàn tất phải gán project là đề nghị cần chốt. Shortcut chỉ placement→target_node_id.

Edge(id,workspace_id,from_id,to_id,type,origin,state,version): related đối xứng, lưu cặp ID sắp thứ tự unique; derived_from hướng đến Source cho nguồn chung; used_in_project từ note/source/question/topic đến project. Citation là nơi ghi dẫn chứng đoạn cụ thể, graph không ghi Edge trùng. Alpha user/import accepted; AI/proposed chỉ dự phòng beta, không hiện chính thức trước duyệt. Backlink/index/graph dựng lại được.

Core kiểm parent active/cùng workspace, không self/descendant cycle trong cùng transaction serialized writer; graph related vẫn có thể cycle. Mutation kiểm expectedVersion; aggregate/subtype/revision/relations commit atomic, ACK chỉ sau commit, rollback khi lỗi. Revision(id,node_id,number,snapshot,change_kind,created_at) bất biến; version là concurrency token khác revision ID; undo tạo mutation mới. Batching autosave để K02 chốt.

Trash không cascade ngầm: parent/project có dependents active trả DEPENDENTS_EXIST cho tới khi chọn move/reassign/trash nhóm atomic. Leaf trash giữ ID/revisions/relations, active query ẩn quan hệ tới trashed. Restore kiểm parent/project, trả RESTORE_CONFLICT nếu không hợp lệ. Purge/retention chưa chốt; không xóa blob/revision còn citation.

Source(node_id,url?,attachment_id?,collected_at,current_source_revision_id). Attachment giữ bytes gốc, hash/MIME/size; tên gốc là metadata, core quản lý path. SourceRevision(id,source_node_id,original_attachment_id/hash,extraction_version,text_original), SourceChunk(id,source_revision_id,text,locator), Citation(id,owner_node_id,source_revision_id,chunk_id?,excerpt_original,locator). Nếu gắn owner revision dùng owner_revision_id riêng. Locator đề nghị code point trên text snapshot gốc + page/heading; PDF offset không suy từ bytes. K02 chốt đơn vị/extractor. Nguồn đổi tạo revision/chunks mới; citation cũ mở revision cũ hoặc CITATION_UNAVAILABLE, không retarget. SourceChunk/retrieval đầy đủ thuộc beta K14, không thêm pipeline alpha ở K01.

## Import/export và bản gốc

DB-first nhập BẢN SAO, không sửa live Obsidian vault. Giữ bytes/frontmatter/cú pháp unsupported. Picker → scan/staging read-only → validate/preview warnings và duplicates → user chọn → commit. Không fetch URL. Link raw là lexical text; binding occurrence/revision→target ID cập nhật atomic, rename giữ binding. Ambiguous giữ raw/candidates, broken không tạo dangling FK. Relative path chỉ resolve duy nhất trong root. Hash/title không đồng nhất identity; ID trùng khác nội dung là conflict, remap phải explicit mọi refs.

Filesystem khác DB transaction: stage/verify → publish immutable blob → commit DB refs. Crash có thể orphan nhưng không committed ref trỏ blob chưa publish; recovery K02 chốt. Package versioned giữ nodes/parent/edges/tasks/revisions/sources/citations/bindings/unresolved/originals/checksums, không canonicalize projection. Export staging mới, không overwrite nguồn. Markdown dễ đọc có giới hạn semantic. Backup cần SQLite snapshot nhất quán + blob manifest, restore sang workspace mới. Chưa kiểm tra round-trip/restore.

## IPC đề nghị

Renderer → preload allowlist → main validate sender/frame/origin/workspace capability → core. Không raw invoke/SQL/fs/shell. nodeIntegration=false, contextIsolation=true, sandbox=true; CSP/sanitize preview, chặn script/dangerous URL/remote loads. Tài liệu là data. Request {requestId,contractVersion,workspaceId,command,payload}; response {requestId,ok:true,data,committedVersion?} hoặc {requestId,ok:false,error:{code,messageKey,field?,retryable,details?}}. Không lộ stack/path/nội dung riêng; requestId correlation, dedup/retry để K02 chốt.

| Command | Input → output | Quyền |
| --- | --- | --- |
| node.create | type,title,body,parentId → Node/version | write |
| node.get / revision.list | id → snapshot/history | read |
| node.update / node.move | id,patch hoặc parentId,expectedVersion → committed Node/revision | write |
| node.trash / node.restore | id,expectedVersion,explicitPlan? → committed result | write |
| task.assignProject / task.update | taskId,projectId hoặc status/dueAt,expectedVersion → Task/version | write |
| edge.create / edge.delete | allowlisted type/from/to hoặc id/expectedVersion → accepted/deleted relation | write |
| citation.add / citation.resolve | owner/source revision/excerpt/locator hoặc id → Citation hoặc immutable excerpt | write/read |
| search.query / graph.local | text/filters/cursor hoặc id/hops/limit → bounded DTO, graph ≤300 nodes | read |
| import.preview / import.commit | picker token hoặc previewId/choices → report/jobId | chosen-files read/workspace write |
| export.package | destinationToken/scope → jobId/report; Markdown export riêng có warning | approved destination write |
| job.status / job.cancel | jobId → actual job state; cancel sau commit không giả rollback | scoped job |

Errors: VALIDATION_FAILED, UNSUPPORTED_VERSION/FORMAT, NOT_FOUND, FORBIDDEN, VERSION_CONFLICT, CYCLE_DETECTED, INVALID_PARENT/PROJECT/STATE/REFERENCE, ALREADY_EXISTS, DEPENDENTS_EXIST, RESTORE_CONFLICT, CITATION_UNAVAILABLE, DUPLICATE_IMPORT/IMPORT_CONFLICT, PATH_OUTSIDE_ROOT, LIMIT_EXCEEDED, CANCELLED, IO_ERROR, STORAGE_ERROR. Ambiguous/broken có thể là warning của import thành công. Mỗi command cần K02 chốt DTO/error applicability cụ thể.

Core chặn traversal/absolute/drive/UNC/archive paths, symlink/junction escape và Windows case collision. Quotas bytes/files/pages/decompressed size/time chưa chốt. Không tự execute attachment/mở URL; attachment TXT không chứng minh preview an toàn. Network/telemetry alpha tắt là yêu cầu chưa đo; local không đồng nghĩa encrypted.

## Bàn giao

K02 chốt UUID/schema/FK, nullable project/parent độc lập, relation cardinality, trash/restore/purge, revision batching, Unicode locator, link binding, collision policy, blob recovery, IPC capability/error/retry/cancel và quotas. K03 sau K02 thử identity/rename/cycle/conflict/citation revision/ambiguity/round-trip và IME Telex/VNI thật riêng. K01 không tạo ADR/contracts hoặc spike; chưa kiểm app, E2E, IME, security runtime, traffic hay benchmark.
