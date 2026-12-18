const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
 console.log(browser.version());
 for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:800}});
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route(/^https?:/,r=>{errors.push('external request');return r.abort()});
  await page.goto(pathToFileURL("examples/HumanOrigin-Compare.html").href);
  await page.click('#method');
  await page.waitForSelector('#reference',{state:'visible'});
  for(const lang of ['fr','en']){
   await page.click('#'+lang);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   for(const correct of [1,0]){
    for(const choice of [0,1]){
     await page.click('#choose'+choice);
     await page.waitForSelector('#card'+correct+'[data-state="yes"]');
     assert.equal(await page.locator('#card'+(1-correct)).getAttribute('data-state'),'no');
     assert.equal(await page.locator('#hash'+correct).innerText(),await page.locator('#reference').innerText());
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.click('#reset');
    assert.equal(await page.locator('#message').innerText(),'');
   }
  }
  assert.deepEqual(errors,[]);
  console.log('COMPARE_PASS',width,'8 choices');
  await page.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
