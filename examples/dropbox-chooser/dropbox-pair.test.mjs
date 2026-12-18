import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseDropboxPair } from './dropbox-pair.mjs';

// No real SDK, URL credential, user file or network. Fake metadata, no signature.
const recordText = JSON.stringify({
  schema:'ho-evidence/1.0', process_evidence:{ adapter:'vscode-text-document' },
  signature:{ signature_b64:'dummy' },
  artifact:{ size_bytes:3, sha256:'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad' }
});
const root = 'https://dl.dropboxusercontent.com/';
const doc = { isDir:false, id:'1', name:'PRIVATE.txt', bytes:3, link:root+'fake1?temporary=never-log' };
const rec = { isDir:false, id:'2', name:'PRIVATE.JSON', bytes:recordText.length, link:root+'fake2' };
const data = (url, body, extra={}) => Object.assign({
  url, status:200, redirected:false, headers:new Headers(), body:new Blob([body]).stream()
}, extra);

function fixture(t, picks=[doc,rec], reply=url=>data(url, url===doc.link ? 'abc' : recordText)) {
  const calls = [];
  const original = globalThis.Dropbox;
  globalThis.Dropbox = { choose(settings) {
    if (typeof picks === 'function') picks(settings);
    else settings.success(picks);
  }};
  t.after(() => {
    if (original === undefined) delete globalThis.Dropbox;
    else globalThis.Dropbox=original;
  });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({url, options});
    return reply(url, options);
  });
  return calls;
}
async function expectCode(code, options) {
  const result = await chooseDropboxPair(options);
  assert.equal(result.code,code);
  assert.ok(result.message);
  assert.equal(result.url, code === 'COMPARE_IN_VERIFY' ? 'https://verify.humanorigin.io/' : null);
  assert.deepEqual(Object.keys(result).sort(),['code','message','url']);
  assert.doesNotMatch(JSON.stringify(result),/dropboxusercontent|PRIVATE|never-log|signature_b64/);
  return result;
}

test('direct links only, no cookie, storage, referrer or redirect', async t=>{
  let options;
  const calls=fixture(t, opts=>{options=opts; opts.success([rec,doc]);});
  const result=await expectCode('COMPARE_IN_VERIFY',{locale:'fr-CA'});
  assert.match(result.message,/signature.*pas.*vérifiée/i);
  assert.equal(options.linkType,'direct');
  assert.equal(options.multiselect,true);
  assert.equal(options.folderselect,false);
  assert.equal(options.sizeLimit,16777216);
  assert.deepEqual(calls.map(c=>c.url),[rec.link,doc.link]);
  for(const call of calls) {
    const {signal,...rest}=call.options;
    assert.equal(signal.aborted,true);
    assert.deepEqual(rest, {method:'GET',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
  }
});

test('one byte changed', async t=>{
  fixture(t, [doc,rec], url=>data(url,url===doc.link ? 'abd' : recordText));
  await expectCode('DIFFERENT_BYTES');
});
test('not a supported Record', async t=>{
  fixture(t, [doc,{...rec,bytes:2}], url=>data(url,url===doc.link ? 'abc' : '{}'));
  await expectCode('BAD_RECORD');
});
test('regional content address', async t=>{
  const eu={...doc,link:'https://dl-eu.dropboxusercontent.com/sample'};
  fixture(t, [eu,rec], url=>data(url,url===eu.link?'abc':recordText));
  await expectCode('COMPARE_IN_VERIFY');
});

for (const [label,picks,code='NEED_PAIR'] of [
  ['no selection',[]], ['only one',[doc]], ['three',[doc,rec,rec]], ['no Record',[doc,doc]],
  ['both JSON',[{...doc,name:'another.json'},rec]], ['directory',[doc,{...rec,isDir:true}]],
  ['missing size',[{...doc,bytes:undefined},rec]], ['negative size',[{...doc,bytes:-1},rec]],
  ['fraction',[doc,{...rec,bytes:2.5}]], ['same id',[{...doc,id:rec.id},rec]],
  ['same address',[{...doc,link:rec.link},rec]],
  ['large document',[{...doc,bytes:16*1024*1024+1},rec],'TOO_LARGE'],
  ['large Record',[doc,{...rec,bytes:4*1024*1024+1}],'TOO_LARGE']
]) test(label+' refused before transfer', async t=>{
  const calls=fixture(t,picks); await expectCode(code); assert.equal(calls.length,0);
});

for (const link of [
  'https://dl.dropboxusercontent.com.evil.invalid/test',
  'https://evil.dl.dropboxusercontent.com/test',
  'https://dl.dropboxusercontent.com@external.invalid/test',
  'https://external.invalid@dl.dropboxusercontent.com/test',
  'https://dl.dropboxusercontent.com:8443/path',
  'https://www.dropbox.com/s/test',
  'http://dl.dropboxusercontent.com/test',
  'https://dl.dropboxusercontent.com/test#fragment',
  'https://dl.dropboxusercontent.com./test',
  'https://dl.dropboxusercontent.com/',
  'https://dl.dropboxusercontent.com%40external.invalid/test',
  'data:text/plain,abc', 'javascript:void(0)'
]) test('refuse '+link, async t=>{
  const calls=fixture(t,[{...doc,link},rec]); await expectCode('UNSUPPORTED_LINK'); assert.equal(calls.length,0);
});

for(const [label,reply] of [
  ['redirect',url=>data(url,recordText,{redirected:true})],
  ['different URL',()=>data(doc.link,recordText)],
  ['expired link',url=>data(url,'',{status:403})],
  ['partial content',url=>data(url,recordText,{status:206})],
  ['HTML preview',url=>data(url,recordText,{headers:new Headers({'content-type':'text/html; charset=utf-8'})})],
  ['content length',url=>data(url,recordText,{headers:new Headers({'content-length':'1000000000'})})],
  ['short stream',url=>data(url,'a')],
  ['oversized stream',url=>data(url,recordText+'!')],
  ['network error',url=>{throw new Error('PRIVATE '+url);}]
]) test(label+' stops after first request',async t=>{
  const calls=fixture(t,[doc,rec],reply); await expectCode('READ_ERROR'); assert.equal(calls.length,1);
});

test('no SDK',async t=>{fixture(t); delete globalThis.Dropbox;await expectCode('NO_CHOOSER');});
test('popup failed',async t=>{fixture(t,()=>{throw new Error('PRIVATE');});await expectCode('NO_CHOOSER');});
test('cancellation discards late callbacks',async t=>{
  const calls=fixture(t,o=>{o.cancel();o.success([doc,rec]);});
  await expectCode('CANCELLED'); assert.equal(calls.length,0);
});
test('duplicate callbacks never cause another download',async t=>{
  const calls=fixture(t,o=>{o.success([doc,rec]);o.success([rec,doc]);o.cancel();});
  await expectCode('COMPARE_IN_VERIFY'); assert.equal(calls.length,2);
});
test('abort before selection',async t=>{
  const calls=fixture(t); await expectCode('CANCELLED',{signal:AbortSignal.abort()});assert.equal(calls.length,0);
});
test('abort while downloading suppresses second request',async t=>{
  const c=new AbortController();
  const calls=fixture(t, [doc,rec], url=>{c.abort();return data(url,recordText);});
  await expectCode('CANCELLED',{signal:c.signal}); assert.equal(calls.length,1);
  assert.equal(calls[0].options.signal.aborted,true);
});
test('picker expiry', async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const calls=fixture(t,()=>{});
  const p=expectCode('TIMEOUT');t.mock.timers.tick(120001);await p;
  assert.equal(calls.length,0);
});
test('transfer expiry', async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const calls=fixture(t, [doc,rec], ()=>new Promise(()=>{}));
  const p=expectCode('TIMEOUT');t.mock.timers.tick(30001);await p;
  assert.equal(calls.length,1);assert.equal(calls[0].options.signal.aborted,true);
});
