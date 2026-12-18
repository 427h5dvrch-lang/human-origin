import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PairCheck, listenForPair } from './PairCheck.ts';
import { checkPair } from '../web-pair/verify-pair.mjs';
import { sampleRecord } from './sample.ts';

test('React can render the host on a server with no document or file props', () => {
  const html = renderToStaticMarkup(createElement(PairCheck, {
    lang: 'fr-CA', onStatus() { assert.fail(); }, file: 'do-not-expose'
  }));
  assert.equal(html, '<humanorigin-pair-check lang="fr-CA"></humanorigin-pair-check>');
});

test('one listener per host and cleanup, only the current status is forwarded', () => {
  const a = new EventTarget(), b = new EventTarget(), seen = [];
  const detach = listenForPair(a, (...args) => seen.push(args));
  const stop = listenForPair(b, () => assert.fail());
  a.code = 'CHECKING';
  a.dispatchEvent(new CustomEvent('humanorigin-pair', {
    detail: { code: 'COMPARE_IN_VERIFY', file: new Blob(['sample']) }
  }));
  a.code = 'DIFFERENT_BYTES';
  a.dispatchEvent(new Event('humanorigin-pair'));
  detach();
  a.dispatchEvent(new Event('humanorigin-pair'));
  stop();
  b.dispatchEvent(new Event('humanorigin-pair'));
  assert.deepEqual(seen, [['CHECKING'], ['DIFFERENT_BYTES']]);
});

test('samples differ by one byte and compare with the same unsigned example', async () => {
  assert.equal((await checkPair(new Blob(['09:00']), sampleRecord)).code, 'COMPARE_IN_VERIFY');
  assert.equal((await checkPair(new Blob(['08:00']), sampleRecord)).code, 'DIFFERENT_BYTES');
});
