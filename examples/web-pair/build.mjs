// Run node build.mjs to generate a self-contained offline page in this folder.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const read = file => readFileSync(new URL(file,import.meta.url), 'utf8');
const integrity = text => "'sha256-" + createHash('sha256').update(text).digest('base64') + "'";
const css = read('demo.css');
const js = ['verify-pair.mjs','humanorigin-pair-check.mjs','demo.mjs']
  .map(read).map(s => s.replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n');
assert.doesNotMatch(js, /<\/script\b/i);
assert.doesNotMatch(css, /<\/style\b/i);
const page = read('index.html').replace("script-src 'self'; style-src 'self'", "script-src " + integrity(js) + "; style-src " + integrity(css))
  .replace('<link rel="stylesheet" href="./demo.css">', () => '<style>' + css + '</style>')
  .replace('<script type="module" src="./demo.mjs"></script>', () => '<script type="module">' + js + '</script>')
  .replace('href="./README.md"', 'href="https://github.com/427h5dvrch-lang/human-origin/tree/main/examples/web-pair"');
assert.ok(page.includes(integrity(js)) && page.includes(integrity(css)) && page.includes('<script type="module">'));
assert.doesNotMatch(page, /<script[^>]+src=|href="\.\//);
writeFileSync(new URL('HumanOrigin-Check.html',import.meta.url),page);
