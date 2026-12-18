// A loopback-only demo server. No source directory, form handler or filesystem routes.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const path = name => fileURLToPath(new URL(name, import.meta.url));
const { outputFiles } = await build({
  entryPoints: [path('main.tsx')], bundle: true, write: false, format: 'esm',
  platform: 'browser', jsx: 'automatic', target: 'es2022',
  define: { 'process.env.NODE_ENV': '"production"' }
});
const assets = new Map([
  ['/', ['text/html', await readFile(path('index.html'))]],
  ['/style.css', ['text/css', await readFile(path('style.css'))]],
  ['/demo.js', ['text/javascript', outputFiles[0].contents]]
]);
const host = '127.0.0.1:4178';
createServer((req, res) => {
  const asset = assets.get(req.url.split('?')[0]);
  if (req.headers.host !== host || !asset || !['HEAD', 'GET'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    'Content-Type': asset[0] + '; charset=utf-8',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"
  });
  res.end(req.method === 'HEAD' ? undefined : asset[1]);
}).listen(4178, '127.0.0.1', () => console.log('HumanOrigin · http://' + host + '/'));
