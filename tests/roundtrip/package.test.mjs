import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { exportPackage, importPackage, exportMarkdown } from '../../src/main/export/package.mjs';
const fixture = JSON.parse(readFileSync(new URL('../fixtures/knowledge-tree/manifest.json', import.meta.url)));
const tables = ['nodes','projects','tasks','sources','edges','shortcuts','revisions','source_revisions','citations','bindings','attachments'];
function corpus() {
  const data = Object.fromEntries(tables.map(t => [t, []]));
  data.nodes = fixture.records.map(r => ({id:r.id, workspace_id:'old', type:r.type, title:r.title, parent_id:r.parentId, body_markdown:readFileSync(new URL('../fixtures/knowledge-tree/'+r.path, import.meta.url),'utf8')}));
  data.projects = data.nodes.filter(n=>n.type==='project').map(n=>({node_id:n.id,status:'active'}));
  data.tasks = fixture.records.filter(n=>n.type==='task').map(n=>({node_id:n.id,project_id:n.projectId,status:'doing',due_at:null}));
  data.edges = [{id:'e1',from_id:'f03',to_id:'f02',type:'derived_from'}];
  data.revisions = [{id:'r1',node_id:'f03',number:1,snapshot:{workspace_id:'old',body_markdown:'Đường\r\n\u0000'}}];
  data.bindings = fixture.links;
  const bytes = readFileSync(new URL('../fixtures/knowledge-tree/attachments/so-do.txt',import.meta.url));
  data.attachments = [{id:'a01',blob_key:'attachments/a01.bin'}];
  return {workspace:{id:'old',schema_version:1},data,blobs:new Map([['attachments/a01.bin',bytes]])};
}
test('K01 round trip preserves all data and exact attachment bytes',()=>{
  const original=corpus(), pkg=exportPackage(original), result=importPackage(pkg,{workspaceId:'new'});
  const expected=structuredClone(original.data);
  for(const n of expected.nodes)n.workspace_id='new';
  expected.revisions[0].snapshot.workspace_id='new';
  assert.deepEqual(result.data,expected);
  assert.deepEqual(result.blobs,original.blobs);
  assert.equal(original.data.nodes[0].workspace_id,'old');
});
test('missing and altered attachments are rejected',()=>{
  const pkg=exportPackage(corpus()); pkg.delete('attachments/a01.bin');
  assert.throws(()=>importPackage(pkg,{workspaceId:'new'}),{code:'IMPORT_CONFLICT'});
  const changed=exportPackage(corpus());changed.set('attachments/a01.bin',Buffer.from('bad'));
  assert.throws(()=>importPackage(changed,{workspaceId:'new'}),{code:'IMPORT_CONFLICT'});
});
for(const path of ['../escape','C:/escape','a\\b','/absolute','attachments/A01.bin','a:stream'])test('reject unsafe/extra entry '+path,()=>{
  const pkg=exportPackage(corpus());pkg.set(path,Buffer.from('evil'));
  assert.throws(()=>importPackage(pkg,{workspaceId:'new'}));
});
test('duplicate package and conflicting destination are explicit',()=>{
  const pkg=exportPackage(corpus());
  assert.throws(()=>importPackage(pkg,{workspaceId:'new',destinationExists:true}),{code:'IMPORT_CONFLICT'});
  assert.throws(()=>importPackage(pkg,{workspaceId:'new',previousPackageHashes:[importPackage(pkg,{workspaceId:'new'}).packageHash]}),{code:'DUPLICATE_IMPORT'});
});
test('Markdown contains readable content and limitations',()=>{
  const output=exportMarkdown(corpus());
  assert.match(output.get('README.md').toString(),/live.vault/i);
  assert.match(output.get('nodes/f03.md').toString(),/Đường dẫn API/);
});
