import * as fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const artifacts = ['docs/product/ALPHA-WORKFLOW.md', 'docs/product/K01-HANDOFF.md', 'docs/architecture-draft/DATA-IPC-DRAFT.md', 'docs/coordination/INTEGRATION-REPORT.md'];
const label = 'DỮ LIỆU NHÂN TẠO — K01';
// Required K01 corpus coverage, not a product search or export contract.
const requiredQueries = [
  ['Đường dẫn API','canonical',{}], ['Đường dẫn API'.normalize('NFD'),'canonical',{}],
  ['duong dan api','folded',{}], ['ĐƯỜNG DẪN API','canonical',{}],
  ['xac thuc','folded',{}], ['đ và Đ','canonical',{}], ['d va d','folded',{}],
  ['không có kết quả','folded',{}], ['backend','folded',{type:'project'}],
  ['đăng nhập','canonical',{type:'task',projectId:'f09'}],
];
const requiredLinks = ['[[Xác thực]]','[[Chưa tồn tại]]','[Nguồn](f02.txt)','[Sơ đồ](../attachments/so-do.txt)'];
export function fixtureCounts(m) {
  return { records:m.records.length, attachments:m.attachments.length,
    files:m.records.length+m.attachments.length, links:m.links.length, queries:m.queries.length };
}
const same = (a,b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const key = (s, mode) => {
  s = s.normalize('NFC').toLowerCase();
  return mode === 'folded' ? s.normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d') : s;
};
function inside(root, target) {
  const r = path.relative(root,target);
  return r !== '..' && !r.startsWith('..'+path.sep) && !path.isAbsolute(r);
}
export function validateKickoff(projectRoot, options = {}) {
  const errors = [];
  const check = (ok, message) => { if (!ok) errors.push(message); };
  try {
    const project = projectRoot instanceof URL ? fileURLToPath(projectRoot) : path.resolve(projectRoot);
    const root = path.join(project,'tests/fixtures/knowledge-tree');
    for (const a of options.artifacts ?? artifacts) check(fs.statSync(path.join(project,a)).isFile(),`artifact: ${a}`);
    const decode = p => new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(p));
    const m = options.manifest ?? JSON.parse(options.manifestText ?? decode(path.join(root,'manifest.json')));
    check(m.schemaVersion === 1 && m.synthetic === true && m.label === label,'manifest schema/label');
    if (![m.records,m.attachments,m.links,m.queries].every(Array.isArray)) throw Error('manifest arrays required');
    check(m.queries.length===requiredQueries.length && requiredQueries.every(([text,mode,filters],i)=>
      m.queries.some(q=>q.id==='q'+String(i+1).padStart(2,'0') && q.text===text && q.mode===mode &&
        JSON.stringify(q.filters)===JSON.stringify(filters))), 'required query coverage');
    check(m.links.length===requiredLinks.length && requiredLinks.every(raw=>m.links.some(l=>l.fromId==='f07' && l.raw===raw)), 'required link coverage');
    const all = [...m.records,...m.attachments], ids = new Set(), paths = new Set(), contents = new Map();
    for (const r of all) {
      check(typeof r.id === 'string' && r.id.trim().length>0 && !ids.has(r.id),'duplicate/invalid id'); ids.add(r.id);
      const p = r.path;
      if (typeof p !== 'string' || !p || /[\\:\0]/.test(p) || p.startsWith('/') || p.split('/').some(s=>s==='..'||s==='.'||!s)) { errors.push('invalid path'); continue; }
      check(!paths.has(p),'duplicate path'); paths.add(p);
      try {
        const resolved = fs.realpathSync(path.join(root,p));
        if (!inside(fs.realpathSync(root),resolved)) throw Error('path outside root');
        if (!fs.statSync(resolved).isFile()) throw Error('not a file');
        const body = decode(resolved); contents.set(r.id,body);
        check(body.normalize('NFC').startsWith(label),'file synthetic label');
        if (r.unicodeForm) check(['NFC','NFD'].includes(r.unicodeForm) && body.normalize(r.unicodeForm) === body,'file Unicode form');
      } catch(e) { errors.push(`${p}: ${e.message}`); }
    }
    for (const r of m.records) {
      check(['topic','source','note','question','project','task'].includes(r.type) && typeof r.title==='string' && ['NFC','NFD'].includes(r.unicodeForm),'record fields');
      if (typeof r.title==='string') {
        check(r.title.normalize(r.unicodeForm)===r.title,'title Unicode form');
        check(contents.get(r.id)?.includes('# '+r.title),'title differs from file');
      }
      check(r.parentId===null || m.records.some(n=>n.id===r.parentId),'parent reference');
      check(r.projectId===null || (r.type==='task' && m.records.some(n=>n.id===r.projectId && n.type==='project')),'project reference');
      const ancestors=new Set([r.id]);
      let parent=r.parentId;
      while (parent!==null && parent!==undefined) {
        if (ancestors.has(parent)) { errors.push('parent cycle'); break; }
        ancestors.add(parent); parent=m.records.find(n=>n.id===parent)?.parentId;
      }
    }
    for (const a of m.attachments) check(a.synthetic===true && a.mediaType==='text/plain','attachment metadata');
    check(m.expected?.recordCount===m.records.length && m.expected?.attachmentCount===m.attachments.length && m.expected?.fileCount===all.length,'counts');
    for (const q of m.queries) {
      if (!['canonical','folded'].includes(q.mode) || typeof q.text!=='string' || !Array.isArray(q.expectedIds) || !same(q.fields ?? [],['title'])) { errors.push('query shape'); continue; }
      const actual = m.records.filter(r=>Object.entries(q.filters ?? {}).every(([k,v])=>['type','projectId'].includes(k) && r[k]===v) && key(r.title,q.mode).includes(key(q.text,q.mode))).map(r=>r.id);
      check(same(actual,q.expectedIds),'query expected IDs: '+q.id);
    }
    for (const l of m.links) {
      const source = m.records.find(r=>r.id===l.fromId);
      check(source && contents.get(l.fromId)?.includes(l.raw),'link occurrence');
      let candidates=[];
      const wiki = /^\[\[(.*)\]\]$/.exec(l.raw);
      if (wiki) candidates=m.records.filter(r=>key(r.title,'canonical')===key(wiki[1],'canonical')).map(r=>r.id);
      else {
        const rel=/\]\(([^)]+)\)$/.exec(l.raw)?.[1];
        if (source && rel) { const target=path.posix.normalize(path.posix.join(path.posix.dirname(source.path),rel)); candidates=all.filter(r=>r.path===target).map(r=>r.id); }
      }
      const status=candidates.length===0?'broken':candidates.length===1?'resolved':'ambiguous';
      check(Array.isArray(l.candidateIds) && same(candidates,l.candidateIds) && l.status===status && l.targetId===(status==='resolved'?candidates[0]:null),'link expected results');
    }
    const a=m.records.find(r=>r.id==='f03'), b=m.records.find(r=>r.id==='f04');
    check(a && b && a.title!==b.title && a.title.normalize('NFC')===b.title.normalize('NFC'),'NFC/NFD pair');
    check([...contents.values()].some(t=>t.includes('đ') && t.includes('Đ')),'đ/Đ coverage');
  } catch(e) { errors.push(e.message); }
  return errors;
}
if (process.argv[1] && fileURLToPath(import.meta.url)===path.resolve(process.argv[1])) {
  const errors=validateKickoff(new URL('../../',import.meta.url));
  if (errors.length) { console.error(errors.join('\n')); process.exitCode=1; }
  else {
    const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(new URL('../../tests/fixtures/knowledge-tree/manifest.json',import.meta.url))));
    const c=fixtureCounts(m);
    console.log(`PASS K01: ${c.records} records, ${c.attachments} attachment, ${c.files} fixture files, ${c.links} links, ${c.queries} query expected sets; harness only`);
  }
}
