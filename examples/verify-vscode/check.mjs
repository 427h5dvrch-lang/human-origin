import { openAsBlob } from 'node:fs';
import { checkPair } from './verify-pair.mjs';

const [document, record, locale = 'en'] = process.argv.slice(2);
try {
  const pair = await Promise.all([document, record].map(p => p ? openAsBlob(p) : null));
  const result = await checkPair(...pair, locale);
  console.log(result.message);
  if (result.url) console.log(result.url);
  else process.exitCode = 1;
} catch {
  console.error(/^fr(?:-|$)/i.test(locale) ? 'Lecture impossible.' : 'Could not read the files.');
  process.exitCode = 2;
}
