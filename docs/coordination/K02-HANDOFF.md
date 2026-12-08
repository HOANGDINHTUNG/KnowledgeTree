# Bàn giao K02 — ADR và hợp đồng IPC

Ngày 2026-12-08. Tác giả đã tạo artifact; chờ review độc lập và điều phối nghiệm thu. Không chuyển done, không chạy K03.

## Đầu ra và quyết định

- [ADR](../adr/0001-storage-and-security.md): SQLite canonical, UUID v4, writer transaction, version/revision, xóa mềm, blob recovery, ranh giới Electron và đánh đổi.
- [Contract](../contracts/domain-and-ipc.md): sáu type, schema logic/FK, quan hệ chuẩn/dẫn xuất, source snapshot/citation Unicode, danh mục IPC với input/output/quyền/lỗi, retry/cancel/quotas và sáu ví dụ oracle.

Đã đối chiếu kế hoạch sản phẩm/khởi động, backlog JSON, workflow, handoff K01, draft và manifest qua validator. Core sở hữu parent_id/Task.project_id; UI chỉ DTO. Không thêm tính năng runtime, test hay dependency. Không thay corpus K01. Đường dẫn bổ sung docs/coordination/K02-HANDOFF.md được cập nhật ticket lúc 15:38:35 UTC cho phép; ngoài ra chỉ cập nhật session file bắt buộc của agent. Hai kế hoạch gốc không bị sửa.

## Môi trường và bằng chứng thực chạy

Windows NT 10.0.22621.0, PowerShell, Node.js v22.18.0; cwd thư mục KnowledgeTree. Lệnh đồng bộ, không cài đặt/server/network sản phẩm.

| Lệnh | Output và exit code |
| --- | --- |
| `git status --short` | exit 0; baseline toàn bộ kế hoạch/docs/scripts/tests và .gitignore untracked, không có commit nền để suy diff |
| `rg --files -g AGENTS.md -g CLAUDE.md` | không có output, exit 1 nghĩa không tìm thấy tệp hướng dẫn trong repo |
| `node --test tests/kickoff/validator.test.mjs` | exit 0; TAP tests 30, pass 30, fail 0, cancelled/skipped/todo 0, duration_ms 862.2642 |
| `node scripts/qa/validate-kickoff.mjs` | exit 0; PASS K01: 12 records, 1 attachment, 13 fixture files, 4 links, 10 query expected sets; harness only |
| `node --version` | exit 0; v22.18.0 |
| `[System.Environment]::OSVersion.VersionString` | exit 0; Microsoft Windows NT 10.0.22621.0 |
| `Get-FileHash KE-HOACH-SAN-PHAM.md,KE-HOACH-KHOI-DONG.md` | exit 0; hashes bên dưới trùng bằng chứng K01 |

SHA256 sản phẩm: `06AEF487F8E1D036194F64A14D5B6E0D351410D6498BF57F47B71AF3BBBE1169`.
SHA256 khởi động: `A377CF24FF2D6E200CA54E95C6A4C2B472B33751A4D1DCBFC4E41D61B256A29F`.

Lần kiểm artifact bằng `node --input-type=module -e` exit 1: PowerShell làm mất dấu nháy trong import, Node báo `SyntaxError: Unexpected token '.'`; không phải lỗi nội dung artifact. Đã sửa cách truyền bằng here-string pipe, không thay validator:

```powershell
@'
import {validateKickoff} from './scripts/qa/validate-kickoff.mjs';
import fs from 'node:fs';
const artifacts=['docs/adr/0001-storage-and-security.md','docs/contracts/domain-and-ipc.md'];
const errors=validateKickoff(process.cwd(),{artifacts});
for(const p of artifacts){const s=fs.readFileSync(p,'utf8');if(s.includes('\ufffd'))errors.push('invalid Unicode '+p);}
console.log(JSON.stringify({artifacts,errors}));
process.exitCode=errors.length?1:0;
'@ | node --input-type=module
```

Kết quả exit 0: `{"artifacts":["docs/adr/0001-storage-and-security.md","docs/contracts/domain-and-ipc.md"],"errors":[]}`. Kiểm này xác nhận tồn tại/đọc được và hồi quy fixture, không chứng minh semantics IPC hoặc SQL.

## Rà soát và giới hạn

Đã rà bằng văn bản tạo/sửa/rename/version conflict, move cycle, trash dependent/restore override, nguồn đổi revision, import ambiguity và giả quyền IPC; oracle chi tiết cuối contract. Chốt single owner cho quan hệ, revision tăng cùng version, receipt chống ghi lặp, offset code point và nguồn cũ bất biến. SourceRevision đọc có phân trang; citation chỉ trả cửa sổ hạn chế.

Chưa có runtime nên chưa chạy SQLite transaction/crash/WAL/flush, Electron sandbox/sender/CSP, CRUD thực, IME Telex/VNI, PDF extraction, traffic offline, export/reimport hay backup restore. Không có test tính năng mới để trình diễn đỏ→xanh: thay đổi chỉ tài liệu. Suite 30 tests là hồi quy harness K01, không phải 30 tests K02. Các giới hạn import là trần thiết kế chưa benchmark. Reviewer cần phản biện semantics contract và xác nhận artifact thật; chỉ điều phối đóng K02 sau review độc lập. Không tự khởi động agent/reviewer hay task tiếp theo.

## Bổ sung tác giả khi tiếp nhận lại K02 ngày 2026-12-08

Đã đọc lại ticket #5 và ba internal comments: ticket vẫn in_progress, chưa có reviewer/team-run thực thi. Hai artifact tồn tại; không tạo người ghi thứ hai. Tự rà soát bổ sung không thay review độc lập.

Làm rõ contract: picker cấp token sau user gesture (không đòi token trước picker); purpose restore/import_new; import.commit target=new cho full package; job tiếp tục thuộc session khởi tạo; DTO graph projection; version/revision của plan nhóm; số revision nguồn độc lập với rename; preview không có preload/grant. Đây là phần đặc tả K02, không thêm runtime hay sửa kế hoạch. Có thay đổi chữ ký import.commit và enum picker trong bản nháp chưa duyệt; người triển khai phải dùng bản contract mới này.

Chạy lại trên cùng Windows/PowerShell/Node v22.18.0, cwd KnowledgeTree:

| Lệnh | Kết quả thực chạy |
| --- | --- |
| `node --test tests/kickoff/validator.test.mjs` | exit 0; tests 30, pass 30, fail 0, duration_ms 533.7121 |
| `node scripts/qa/validate-kickoff.mjs` | exit 0; PASS K01: 12 records, 1 attachment, 13 fixture files, 4 links, 10 query expected sets; harness only |
| Here-string gate artifact ở trên | exit 0; cùng danh sách hai artifact, errors=[] |
| `node --version` và `[System.Environment]::OSVersion.VersionString` | exit 0; v22.18.0, Microsoft Windows NT 10.0.22621.0 |
| `Get-FileHash KE-HOACH-SAN-PHAM.md,KE-HOACH-KHOI-DONG.md` | exit 0; hai SHA256 giữ nguyên như bảng đầu |

Các giới hạn/chưa kiểm runtime ở trên vẫn giữ nguyên. Không tuyên bố review độc lập đạt hoặc ticket hoàn tất. Điều phối cần tổ chức reviewer chỉ đọc và nghiệm thu; không tự khởi động agent hoặc K03.
