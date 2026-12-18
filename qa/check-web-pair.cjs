const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const http = require('node:http');
const {readFileSync} = require('node:fs');
const {createHash} = require('node:crypto');
const {pathToFileURL} = require('node:url');
const root = 'examples/web-pair/';
const types = {mjs:'text/javascript',html:'text/html',css:'text/css'};
const local = http.createServer((req,res)=>{
  const path = req.url.split('?')[0].slice(1);
  if(!['index.html','demo.css','demo.mjs','verify-pair.mjs','humanorigin-pair-check.mjs'].includes(path))return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':types[path.split('.').pop()]+'; charset=utf-8'});
  res.end(readFileSync(root+path));
});
const data = Buffer.from('09:00');
const doc = {name:'fictional.txt',mimeType:'text/plain',buffer:data};
const record = {name:'fictional.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({
  schema:'ho-evidence/1.0', process_evidence:{adapter:'vscode-text-document'},
  signature:{signature_b64:'fictional-not-a-signature'},
  artifact:{size_bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')}
}))};
async function run(){
  await new Promise(resolve=>local.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+local.address().port;
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    console.log('Chrome',browser.version());
    for(const mode of ['module','standalone'])for(const [width,locale] of [[320,'fr-CA'],[390,'en-GB'],[1280,'fr-FR'],[1440,'en-US']]){
      const lang=locale.slice(0,2);
      const page=await browser.newPage({locale,viewport:{width,height:820}});
      const issues=[];
      page.setDefaultTimeout(5000);
      page.on('pageerror',err=>issues.push(err.message));
      page.on('console',m=>{ if(m.type()==='error')issues.push(m.text()) });
      await page.route(/^https?:/,r=>{
        if(mode==='module' && r.request().url().startsWith(origin+'/') && r.request().method()==='GET')return r.continue();
        issues.push('Unexpected request');return r.abort();
      });
      await page.goto(mode==='module'?origin+'/index.html':pathToFileURL(root+'HumanOrigin-Check.html').href);
      const panel=page.locator('humanorigin-pair-check');
      const code=async c=>panel.locator('#status[data-code="'+c+'"]').waitFor();
      const link=panel.locator('#verify');
      const choose=(id,data)=>panel.locator('#'+id).setInputFiles(data);
      await code('NEED_PAIR');
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await panel.locator('#reset').isDisabled(),true);
      for(const [button,expected] of [['match','COMPARE_IN_VERIFY'],['change','DIFFERENT_BYTES']]){
        await page.locator('#sample-'+button).click();
        await page.locator('#sample-result[data-code="'+expected+'"]').waitFor();
        await code('NEED_PAIR');
      }
      await panel.evaluate(el=>{
        const form=document.createElement('form');
        el.parentElement.insertBefore(form,el);form.append(el);
        window.testEvents=[];
        form.addEventListener('humanorigin-pair',e=>window.testEvents.push(e.detail));
      });
      await choose('record',record);
      await code('NEED_PAIR');
      await choose('document',doc);
      await code('COMPARE_IN_VERIFY');
      assert.equal(await link.getAttribute('href'),'https://verify.humanorigin.io/');
      assert.deepEqual(await page.locator('form').evaluate(f=>Array.from(new FormData(f).entries())),[]);
      assert.match(await panel.locator('#status').innerText(),lang==='fr'?/signature n.a pas/:/signature was not/);
      await page.locator('#'+(lang==='fr'?'en':'fr')).click();
      await code('COMPARE_IN_VERIFY');
      assert.match(await panel.locator('#status').innerText(),lang==='fr'?/signature was not/:/signature n.a pas/);
      await choose('document',{...doc,buffer:Buffer.from('09:30'),name:'x'.repeat(160)+'.txt'});
      await code('DIFFERENT_BYTES');
      assert.equal(await link.isVisible(),false);
      assert.equal(await link.getAttribute('href'),null);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow');
      await choose('record',{...record,buffer:Buffer.from('{')});
      await code('BAD_RECORD');
      await page.locator('form').evaluate(form=>form.reset());
      await code('NEED_PAIR');
      for(const id of ['document','record'])assert.equal(await panel.locator('#'+id).evaluate(e=>e.files.length),0);
      await choose('document',doc);await choose('record',record);
      await code('COMPARE_IN_VERIFY');
      await panel.locator('#reset').click();
      await code('NEED_PAIR');
      assert.equal(await link.getAttribute('href'),null);
      const events=await page.evaluate(()=>window.testEvents);
      assert.ok(events.length>6 && events.every(d=>Object.keys(d).join()==='code' && /^[A-Z_]+$/.test(d.code)));
      assert.deepEqual(issues,[]);
      console.log('PASS',mode,width,locale,'· sample / handoff / locale / bad pair / reset / private form');
      await page.close();
    }
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>local.close());
