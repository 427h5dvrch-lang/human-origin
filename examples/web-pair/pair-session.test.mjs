import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createPairSession } from './humanorigin-pair-check.mjs';

const original = new Blob(['09:00']);
const amended = new Blob(['09:30']);
const moduleText = await readFile(new URL('./demo.mjs', import.meta.url), 'utf8');
const digest = moduleText.match(/sha256:'([a-f0-9]{64})'/)[1];
const record = new Blob([JSON.stringify({
  schema:'ho-evidence/1.0', process_evidence:{ adapter:'vscode-text-document' },
  artifact:{ size_bytes:5, sha256:digest }, signature:{ signature_b64:'dummy' }
})]);

function make() {
  const updates = [];
  return { updates, select: createPairSession(code => updates.push(code)) };
}
function slow() {
  const { promise, resolve } = Promise.withResolvers();
  class PendingRecord extends Blob { arrayBuffer() { return promise; } }
  return { pending: new PendingRecord([]), finish: async () => resolve(await record.arrayBuffer()) };
}

test('the fictional example differs by one digit only', async () => {
  const {updates, select} = make();
  await select(original, record);
  const reading = select(amended, record);
  assert.deepEqual(updates,['CHECKING','COMPARE_IN_VERIFY','CHECKING']);
  await reading;
  assert.equal(updates.at(-1), 'DIFFERENT_BYTES');
});
test('a late match cannot replace a newer mismatch', async () => {
  const {updates, select} = make(), {pending, finish} = slow();
  const old = select(original, pending);
  await select(amended,record);
  await finish();
  await old;
  assert.deepEqual(updates,['CHECKING','CHECKING','DIFFERENT_BYTES']);
});
test('clearing either input invalidates a late result', async () => {
  for (const empty of [[null,null],[null,record],[original,null]]) {
    const {updates,select} = make(), {pending,finish} = slow();
    const old = select(original,pending);
    await select(...empty);
    await finish();
    await old;
    assert.deepEqual(updates,['CHECKING','NEED_PAIR']);
  }
});
test('a malformed selection cannot keep the last match', async () => {
  const {updates,select} = make();
  await select(original,record);
  await select(original,new Blob(['{']));
  assert.deepEqual(updates,['CHECKING','COMPARE_IN_VERIFY','CHECKING','BAD_RECORD']);
});
test('two instances are independent', async () => {
  const a = make(), b = make();
  await Promise.all([a.select(original,record),b.select(amended,record)]);
  assert.equal(a.updates.at(-1),'COMPARE_IN_VERIFY');
  assert.equal(b.updates.at(-1),'DIFFERENT_BYTES');
});
test('reset from a CHECKING listener invalidates the pending selection', async () => {
  const updates = [];
  const select = createPairSession(code => {
    updates.push(code);
    if (code === 'CHECKING') select(null,null);
  });
  await select(original,record);
  assert.deepEqual(updates,['CHECKING','NEED_PAIR']);
});
