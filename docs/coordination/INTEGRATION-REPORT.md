# Báo cáo tích hợp K01

## Rework sau Final QA — lượt 2

Final QA lượt 1 chưa duyệt vì queries=[]/links=[] và ID rỗng vẫn pass; output đếm hardcode. QA xác nhận corpus Unicode đúng và hash kế hoạch khớp. Tại môi trường QA, `node --test tests/kickoff/*.test.mjs` exit 1 do spawn EPERM; `node --test --experimental-test-isolation=none tests/kickoff/*.test.mjs` pass21/fail0 exit0, duration415.8088ms (bằng chứng do QA báo, không phải lệnh Integrator chạy). CLI QA exit0.

Integrator bổ sung 9 regression tests TRƯỚC sửa: empty queries/links; thay query/link bằng bản trùng vẫn cùng count; empty/whitespace ID; self parent; parent cycle; topic có projectId. `node --test --test-reporter=dot tests/kickoff/*.test.mjs` exit1, output `.XXXXXXXXX..........` rồi `..........`; cả 9 test mới thất bại ERR_ASSERTION vì validator trả [] thay vì errors. 21 test cũ vẫn pass.

Sau sửa tối thiểu: bắt buộc đủ 10 query signatures (raw NFC/NFD/case/folded/no-result/filter) và 4 link occurrences của corpus K01; ID nonempty sau trim, không trùng; ancestor walk chặn cycle; chỉ task được có projectId. Đây là validation fixture theo draft, không triển khai core sản phẩm. CLI dùng fixtureCounts từ manifest đã kiểm, không in số hardcode. Signature coverage cố định thuộc corpus K01, không khóa schema/FTS của sản phẩm.

`node --test tests/kickoff/*.test.mjs`: exit0, TAP tests30/suites0/pass30/fail0/cancelled0/skipped0/todo0, duration_ms1059.1766. Mọi test đều ok; lệnh chuẩn chạy được trong môi trường Integrator. `node scripts/qa/validate-kickoff.mjs`: exit0, output:

```text
PASS K01: 12 records, 1 attachment, 13 fixture files, 4 links, 10 query expected sets; harness only
```

`Get-FileHash KE-HOACH-SAN-PHAM.md,KE-HOACH-KHOI-DONG.md`: exit0, cả hai SHA256 vẫn khớp bảng trước/sau bên dưới. Không thay fixture, workflow hoặc architecture; chỉ validator/tests, báo cáo và bàn giao cập nhật. Chờ Final QA lượt 2; không đóng ticket/finalize. Các giới hạn app/IME/round-trip/junction OS bên dưới vẫn giữ nguyên.

Ngày đo 2026-12-08, cwd C:/Users/Admin/Documents/KnowledgeTree. Windows NT 10.0.22621.0, PowerShell login:false, Node v22.18.0; không cài dependencies, chỉ Node built-ins. Thời điểm ghi nhận cuối 2026-12-08T22:20:13.5912121+07:00. Không có ứng dụng để nghiệm thu.

## Đối chiếu ba nhánh

Product cung cấp persona Backend và W1–W9 cùng scope; Architect cung cấp hai phần schema/IPC; Fixture QA cung cấp 12 records + attachment, 10 query và negative gate. Đã đọc đủ ba handoff/team notes/inbox; team_read_diff không có lỗi. Các nhánh chỉ đọc, Integrator ghi artifact. Điểm thống nhất: Windows/local-first/no AI; SQLite/shared IDs là giả định K02; một nơi ghi containment/task membership; Unicode gốc không chuẩn hóa mất dữ liệu.

Đã điều hòa tên task thành “Thiết kế đăng nhập” theo manifest. Workflow có PDF/topic filter nhưng corpus hiện chỉ MD/TXT và filter type/project: ghi rõ thiếu coverage, không tự mở rộng sản phẩm. Architecture là DỰ THẢO, không tạo ADR K02. K01 fixture manifest không phải full-fidelity export contract.

## Lệnh và kết quả thực tế

1. Đọc hai kế hoạch theo đoạn 200 dòng, backlog JSON, instruction files; git status --short: exit 0. Baseline có .gitignore, hai kế hoạch và docs/ untracked; không suy diff trống là không đổi nguồn. memory_list/skills_list trả 0 note/skill.
2. Viết tests trước với validateKickoff stub trả []; `node --test tests/kickoff/*.test.mjs`: exit 1, TAP tests 21/pass 1/fail 20, duration 256.8668 ms. Hai mươi rejection assertions thất bại do thiếu hành vi (không phải import/module missing). Bao gồm schema/label/shape, missing file/directory, traversal/drive/UNC/backslash, duplicate ID/path, count, expected ID lạ và ID hợp lệ nhưng sai tập, Unicode, link target/candidates, malformed JSON và missing artifact.
3. Triển khai validator; `node --test --test-reporter=dot tests/kickoff/*.test.mjs` và CLI: exit 1, missing ALPHA-WORKFLOW.md. Sau tạo docs, chạy test/CLI vẫn exit 1: tests 21/pass 20/fail 1, duration 634.3352 ms; valid corpus báo manifest/file label, q03/q05/q07, NFC/NFD pair và đ/Đ coverage. Đây là lỗi thật: PowerShell pipe tạo fixture mất ký tự Unicode. Không thay expected để che lỗi.
4. Tạo lại fixture bằng script UTF-8 qua apply_patch rồi Node; script tạo tạm trong scripts/qa/ đã xóa khỏi deliverable. `node --test tests/kickoff/*.test.mjs`: exit 0. TAP: tests 21, suites 0, pass 21, fail 0, cancelled 0, skipped 0, todo 0, duration_ms 1197.9976. Mỗi subtest đều ok, gồm valid corpus và 20 trường hợp từ chối nêu trên.
5. `node scripts/qa/validate-kickoff.mjs`: exit 0. Output thật:

```text
PASS K01: 12 records, 1 attachment, 13 fixture files, 4 links, 10 query expected sets; harness only
```

6. `node --version`: v22.18.0, exit 0. `[System.Environment]::OSVersion.VersionString`: Microsoft Windows NT 10.0.22621.0. `Get-ChildItem tests/fixtures/knowledge-tree -Recurse -File | Measure-Object`: Count 14, exit 0, gồm manifest và 13 file mẫu. JSON được parse bởi validator; mọi path được stat/read UTF-8 fatal/realpath containment. 10 expected sets được recompute trên title; 4 link expected được đối chiếu với occurrence và candidate/path thực.

## Không đổi kế hoạch

`Get-FileHash KE-HOACH-SAN-PHAM.md,KE-HOACH-KHOI-DONG.md` trước/sau đều exit 0 và cùng SHA256:

| Tệp | SHA256 trước = sau |
| --- | --- |
| KE-HOACH-SAN-PHAM.md | 06AEF487F8E1D036194F64A14D5B6E0D351410D6498BF57F47B71AF3BBBE1169 |
| KE-HOACH-KHOI-DONG.md | A377CF24FF2D6E200CA54E95C6A4C2B472B33751A4D1DCBFC4E41D61B256A29F |

## Giới hạn và bàn giao Final QA

Validator chỉ đọc, không tạo cache, JSON invalid/missing artifact/fixture invalid trả errors và CLI exit 1 (đã quan sát khi missing artifact/Unicode invalid). API negative tests không sửa corpus. Realpath containment có code kiểm symlink/junction, nhưng chưa tạo junction OS để thử; không tuyên bố gate đó đã được chứng minh. Chưa test toàn bộ schema adversarial, NUL/path case collision, hoặc mọi lỗi IO. Không benchmark validator thành benchmark app.

Chưa kiểm app import/search, IME Windows thật, composition/Telex/VNI, E2E, export/reimport, restore, offline traffic, security runtime, performance hay persona với người dùng. Attachment TXT vô hại không chứng minh sandbox preview. Chưa có PDF hoặc fixture zip/scan. Final QA chạy lại hai lệnh, kiểm các negative tests thực sự từ chối lỗi cụ thể và phản biện tài liệu; có phát hiện thì trả rework. Chưa đóng backlog/finalize; K02–K16 chưa thực hiện.

Đường dẫn bàn giao: docs/product/ALPHA-WORKFLOW.md; docs/product/K01-HANDOFF.md; docs/architecture-draft/DATA-IPC-DRAFT.md; tests/fixtures/knowledge-tree/manifest.json và 13 file mẫu; scripts/qa/validate-kickoff.mjs; tests/kickoff/validator.test.mjs; báo cáo này. Tất cả nằm trong scope mở rộng được ticket cho phép; ngoại lệ runtime duy nhất là session file bắt buộc của agent.
