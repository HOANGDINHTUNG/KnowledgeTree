import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateKickoff } from '../../scripts/qa/validate-kickoff.mjs';

const root = new URL('../../', import.meta.url);
const manifest = () => JSON.parse(readFileSync(new URL('tests/fixtures/knowledge-tree/manifest.json', root), 'utf8'));
test('valid corpus', () => assert.deepEqual(validateKickoff(root), []));
const mutations = {
  'empty queries': m => { m.queries = []; },
  'empty links': m => { m.links = []; },
  'lost query coverage with same count': m => { m.queries[1] = structuredClone(m.queries[0]); m.queries[1].id = 'q02'; },
  'lost link coverage with same count': m => { m.links[1] = structuredClone(m.links[0]); },
  'empty id': m => { m.records[11].id = ''; },
  'whitespace id': m => { m.records[11].id = '  '; },
  'self parent': m => { m.records[0].parentId = 'f01'; },
  'parent cycle': m => { m.records[0].parentId = 'f03'; },
  'topic project membership': m => { m.records[0].projectId = 'f09'; },
  'invalid manifest': m => { m.schemaVersion = 99; },
  'missing label': m => { m.synthetic = false; },
  'invalid record shape': m => { m.records[0].title = null; },
  'missing file': m => { m.records[0].path = 'absent.md'; },
  'directory as file': m => { m.records[0].path = 'nodes'; },
  'parent traversal': m => { m.records[0].path = '../outside.md'; },
  'drive path': m => { m.records[0].path = 'C:/outside.md'; },
  'UNC path': m => { m.records[0].path = '//server/share/file'; },
  'backslash path': m => { m.records[0].path = 'nodes\\f01.md'; },
  'duplicate id': m => { m.records[1].id = m.records[0].id; },
  'duplicate path': m => { m.records[1].path = m.records[0].path; },
  'wrong count': m => { m.expected.recordCount++; },
  'unknown expected id': m => { m.queries[0].expectedIds = ['unknown']; },
  'wrong existing expected id': m => { m.queries[0].expectedIds = ['f01']; },
  'wrong unicode form': m => { m.records[3].unicodeForm = 'NFC'; },
  'unknown link id': m => { m.links[0].candidateIds = ['unknown']; },
  'ambiguous target': m => { m.links[0].targetId = 'f05'; },
  'wrong resolved target': m => { m.links[2].targetId = 'f01'; },
};
for (const [name, mutate] of Object.entries(mutations)) test(name, () => {
  const m = manifest(); mutate(m);
  assert.ok(validateKickoff(root, { manifest: m }).length > 0);
});
test('malformed JSON', () => assert.ok(validateKickoff(root, { manifestText: '{' }).length));
test('missing artifact', () => assert.ok(validateKickoff(root, { artifacts: ['docs/product/absent.md'] }).length));
