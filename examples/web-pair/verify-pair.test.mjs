import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPair } from './verify-pair.mjs';

// Minimal metadata only. These objects are deliberately not signed Records.
const sample = new Blob(['abc']);
const bytes = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
const fields = {
  schema: 'ho-evidence/1.0',
  process_evidence: { adapter: 'vscode-text-document' },
  artifact: { size_bytes: 3, sha256: bytes },
  signature: { signature_b64: 'dummy' }
};
const json = (changes = {}) => new Blob([JSON.stringify({ ...fields, ...changes })]);

test('same bytes give a prompt for independent verification, never a verdict', async () => {
  const match = await checkPair(sample, json(), 'en-CA');
  assert.equal(match.code, 'COMPARE_IN_VERIFY');
  assert.equal(match.url, 'https://verify.humanorigin.io/');
  assert.match(match.message, /signature.*not checked/i);
  assert.equal('verified' in match, false);
});

test('fr-CA works and renamed files compare by content', async () => {
  const match = await checkPair(new File(['abc'], 'Été – ①.txt'), json(), 'fr-CA');
  assert.equal(match.code, 'COMPARE_IN_VERIFY');
  assert.match(match.message, /signature.*pas.*vérifiée/i);
  assert.ok(!JSON.stringify(match).includes('Été'));
});

for (const [description, file, record, reason] of [
  ['missing document', null, json(), 'NEED_PAIR'],
  ['missing Record', sample, null, 'NEED_PAIR'],
  ['different length', new Blob(['abcd']), json(), 'DIFFERENT_BYTES'],
  ['one changed byte, same size', new Blob(['abC']), json(), 'DIFFERENT_BYTES'],
  ['invalid JSON', sample, new Blob(['{']), 'BAD_RECORD'],
  ['bad UTF-8', sample, new Blob([new Uint8Array([0xff])]), 'BAD_RECORD'],
  ['unexpected schema', sample, json({ schema: 'other' }), 'BAD_RECORD'],
  ['unknown editor', sample, json({ process_evidence: { adapter: 'other' } }), 'BAD_RECORD'],
  ['no signature field', sample, json({ signature: null }), 'BAD_RECORD'],
  ['short digest', sample, json({ artifact: { sha256: 'abc', size_bytes: 3 } }), 'BAD_RECORD'],
  ['wrong size type', sample, json({ artifact: { sha256: bytes, size_bytes: '3' } }), 'BAD_RECORD'],
  ['oversized Record', sample, new Blob([new Uint8Array(4 * 1024 * 1024 + 1)]), 'TOO_LARGE'],
  ['oversized text', new Blob([new Uint8Array(16 * 1024 * 1024 + 1)]), json(), 'TOO_LARGE']
]) {
  test(description, async () => {
    const result = await checkPair(file, record);
    assert.equal(result.code, reason);
    assert.equal(result.url, null);
  });
}

test('a read failure clears the route to Verify', async () => {
  class Unavailable extends Blob { async arrayBuffer() { throw Error('private/path'); } }
  const result = await checkPair(new Unavailable(['abc']), json());
  assert.equal(result.code, 'READ_ERROR');
  assert.equal(result.url, null);
  assert.ok(!JSON.stringify(result).includes('private/path'));
});

test('metadata cannot set the destination or inject a name', async () => {
  const result = await checkPair(sample, json({
    url: 'https://example.invalid/',
    artifact: { ...fields.artifact, filename: 'private-name.txt' }
  }));
  assert.equal(result.url, 'https://verify.humanorigin.io/');
  assert.ok(!JSON.stringify(result).includes('private-name'));
});
