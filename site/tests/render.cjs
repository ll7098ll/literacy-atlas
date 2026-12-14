const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const path=require('node:path'), {pathToFileURL}=require('node:url'), fs=require('node:fs');
async function start(fragment=''){
  const browser=await chromium.launch(process.env.BROWSER_BIN?{executablePath:process.env.BROWSER_BIN}:{channel:'msedge'});
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  const errors=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.setDefaultTimeout(3500);
  const url=(process.env.ATLAS_URL||pathToFileURL(path.resolve('index.html')).href).split('#')[0];
  try {
    await page.goto(url+fragment);
    await page.evaluate(()=>document.fonts.ready);
  } catch (error) {
    await browser.close();
    throw error;
  }
  fs.mkdirSync('site/qa',{recursive:true});
  const shot=name=>page.screenshot({path:'site/qa/'+name+'.png'});
  return {browser,page,shot,errors,url};
}
module.exports=start;
if(require.main===module)(async()=>{
 const {browser,page,shot,errors}=await start('#kind=k&view=list');
 try{
  await shot('catalog');
  if(errors.length)return;
  await page.setViewportSize({width:1280,height:800});
  await shot('laptop');
  await page.setViewportSize({width:390,height:844});
  await shot('mobile');
  await page.locator('.result').first().click();
  await shot('mobile-card');
  await page.setViewportSize({width:1440,height:960});
  await page.locator('[data-query="강습반도 후문"]').click();
  await shot('reading');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
