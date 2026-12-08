import { createHash } from 'node:crypto';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const json = value => Buffer.from(JSON.stringify(value), 'utf8');
const tables = ['nodes','projects','tasks','sources','edges','shortcuts','revisions','source_revisions','citations','bindings','attachments'];
function fail(code) { throw Object.assign(new Error(code), {code}); }
function safe(path) {
  if(typeof path !== 'string' || path.length>240 || path.split('/').some(p=>!p || p==='.' || p==='..' || /[\\:<>"|?*\x00-\x1f]/.test(p) || /[. ]$/.test(p) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(p))) fail('PATH_OUTSIDE_ROOT');
}
function validate(data) {
  if(!data || Object.keys(data).length!==tables.length) fail('VALIDATION_FAILED');
  for(const t of tables) {
    if(!Array.isArray(data[t])) fail('VALIDATION_FAILED');
    const ids=new Set();
    for(const row of data[t]) {
      if(!row || typeof row!=='object') fail('VALIDATION_FAILED');
      const id=row.id ?? row.node_id;
      // Bindings may be unresolved occurrences without a persistent ID.
      if(t!=='bindings' && (typeof id!=='string' || !id || ids.has(id))) fail('IMPORT_CONFLICT');
      ids.add(id);
    }
  }
  const nodes=new Map(data.nodes.map(n=>[n.id,n]));
  const ref=id=>{if(id!=null && !nodes.has(id)) fail('IMPORT_CONFLICT');};
  for(const n of nodes.values()) {
    if(!['topic','note','source','question','project','task'].includes(n.type) || typeof n.title!=='string' || typeof n.body_markdown!=='string') fail('VALIDATION_FAILED');
    const seen=new Set([n.id]); let p=n.parent_id;
    while(p!=null) {ref(p);if(seen.has(p))fail('IMPORT_CONFLICT');seen.add(p);p=nodes.get(p).parent_id;}
  }
  for(const e of data.edges) {ref(e.from_id);ref(e.to_id);if(e.from_id===e.to_id)fail('IMPORT_CONFLICT');}
  for(const t of data.tasks) {ref(t.node_id);ref(t.project_id);if(nodes.get(t.node_id).type!=='task' || (t.project_id!=null && nodes.get(t.project_id).type!=='project'))fail('IMPORT_CONFLICT');}
  for(const r of data.revisions) ref(r.node_id);
}
function entriesCheck(files) {
  if(!(files instanceof Map) || files.size>1000) fail('LIMIT_EXCEEDED');
  let total=0; const seen=new Set();
  for(const [path,bytes] of files) {
    safe(path);const key=path.toLowerCase();if(seen.has(key))fail('IMPORT_CONFLICT');seen.add(key);
    if(!Buffer.isBuffer(bytes))fail('VALIDATION_FAILED');
    total+=bytes.length;if(bytes.length>50*1024*1024 || total>500*1024*1024)fail('LIMIT_EXCEEDED');
  }
}
export function exportPackage({workspace,data,blobs}) {
  validate(data);
  if(workspace?.schema_version!==1 || typeof workspace.id!=='string')fail('UNSUPPORTED_VERSION');
  const files=new Map([['data.json',json(data)]]);
  for(const a of data.attachments) {
    safe(a.blob_key);
    if(!/^attachments\/[a-zA-Z0-9_-]+\.bin$/.test(a.blob_key))fail('PATH_OUTSIDE_ROOT');
    const bytes=blobs.get(a.blob_key);if(!bytes)fail('IMPORT_CONFLICT');
    if(a.sha256 && hash(bytes)!==a.sha256)fail('IMPORT_CONFLICT');
    files.set(a.blob_key,Buffer.from(bytes));
  }
  for(const n of data.nodes) {safe(n.id);files.set(`nodes/${n.id}.md`,Buffer.from(n.body_markdown));}
  entriesCheck(files);
  const manifest={packageVersion:1,schema_version:1,workspace,files:[...files].map(([path,b])=>({path,byte_size:b.length,sha256:hash(b)}))};
  files.set('manifest.json',json(manifest));
  files.set('manifest.sha256',Buffer.from(hash(files.get('manifest.json'))));
  return files;
}
export function importPackage(files,{workspaceId,destinationExists=false,previousPackageHashes=[]}={}) {
  entriesCheck(files);
  if(typeof workspaceId!=='string' || !workspaceId)fail('VALIDATION_FAILED');
  if(destinationExists)fail('IMPORT_CONFLICT');
  const raw=files.get('manifest.json');
  if(!raw || files.get('manifest.sha256')?.toString()!==hash(raw))fail('IMPORT_CONFLICT');
  let manifest,data;
  try {manifest=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));}catch{fail('VALIDATION_FAILED');}
  if(manifest.packageVersion!==1 || manifest.schema_version!==1)fail('UNSUPPORTED_VERSION');
  if(!Array.isArray(manifest.files) || manifest.files.length+2!==files.size)fail('IMPORT_CONFLICT');
  const seen=new Set();
  for(const f of manifest.files) {
    safe(f.path);if(seen.has(f.path.toLowerCase()))fail('IMPORT_CONFLICT');seen.add(f.path.toLowerCase());
    const b=files.get(f.path);if(!b || b.length!==f.byte_size || hash(b)!==f.sha256)fail('IMPORT_CONFLICT');
  }
  try {data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(files.get('data.json')));}catch{fail('VALIDATION_FAILED');}
  validate(data);
  const blobs=new Map();
  for(const a of data.attachments) {
    safe(a.blob_key);if(!/^attachments\/[a-zA-Z0-9_-]+\.bin$/.test(a.blob_key))fail('PATH_OUTSIDE_ROOT');
    const b=files.get(a.blob_key);if(!b || (a.sha256 && hash(b)!==a.sha256))fail('IMPORT_CONFLICT');blobs.set(a.blob_key,Buffer.from(b));
  }
  for(const n of data.nodes) {safe(n.id);if(!files.get(`nodes/${n.id}.md`)?.equals(Buffer.from(n.body_markdown)))fail('IMPORT_CONFLICT');}
  const packageHash=hash(raw);if(previousPackageHashes.includes(packageHash))fail('DUPLICATE_IMPORT');
  function remap(value) {if(!value || typeof value!=='object')return;for(const k of Object.keys(value)){if(k==='workspace_id')value[k]=workspaceId;else remap(value[k]);}}
  remap(data);
  return {workspace:{...manifest.workspace,id:workspaceId},data,blobs,packageHash};
}
export function exportMarkdown(input) {
  validate(input.data);
  const files=new Map([['README.md',Buffer.from('Readable Markdown export. Typed relations, history and citation metadata are omitted. No live-vault compatibility is promised. Use the full package for re-import.\n')]]);
  for(const n of input.data.nodes) {safe(n.id);files.set(`nodes/${n.id}.md`,Buffer.from(`# ${n.title.replace(/[\r\n]/g,' ')}\n\nID: ${n.id}\nType: ${n.type}\nParent: ${n.parent_id ?? ''}\n\n${n.body_markdown}`));}
  return files;
}
