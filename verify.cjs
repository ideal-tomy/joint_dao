const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const {inspectText,allowed,controls}=require('./colors.cjs');
const url='http://127.0.0.1:4186',key='panel-01-participant-v1';
const file={name:'検証写真.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')};
fs.mkdirSync('検証画像',{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const ctx=await browser.newContext(),p=await ctx.newPage(),a=await ctx.newPage();
 let count=0,total=0,issues=[];
 const check=async(page,label,pic=false)=>{
   const {checked,issues:found}=await page.evaluate(inspectText,allowed);
   const width=page.viewportSize().width;
   issues.push(...found.map(x=>({label,width,...x})));
   count++;total+=checked;
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(overflow>0)issues.push({label,width,overflow});
   if(pic&&!process.env.FAST){await page.bringToFront();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'検証画像/'+label+'-'+width+'.png',fullPage:width>=1000,timeout:25000})}
 };
 const go=async(p,to)=>{await p.bringToFront();return p.locator('[data-go="'+to+'"]:visible').first().click()};
 const role=async(p,id)=>{if(p===a)return p.selectOption('#staff',id);await go(p,'demo');await p.selectOption('#person',id)};
 const task=p=>p.locator('.task button').click();
 const text=(p,s)=>p.locator('textarea').fill(s);
 const submit=p=>p.locator('form button.primary').first().click();
 const wait=(p,s)=>p.locator(s).first().waitFor();
 const read=()=>p.evaluate(k=>localStorage.getItem(k),key);
 const twice=el=>el.evaluate(b=>{b.click();b.click()});
 const attach=async p=>{await p.setInputFiles('input[type=file]',file)};
 for(const page of [a,p]){page.setDefaultTimeout(5500);page.on('pageerror',e=>{console.log(e.message);issues.push(e.message)})}
 try{
 await controls(browser);
 await p.setViewportSize({width:390,height:780});await a.setViewportSize({width:1280,height:900});
 await p.goto(url);await a.goto(url+'/admin');await check(p,'home',true);
 await task(p);await check(p,'empty-input');await text(p,'   ');await submit(p);await check(p,'blank-error');await text(p,'夜勤の手袋着用試験では、隣のボタンにも触れることがありました。');
 await attach(p);await go(p,'clear-file');assert.equal(await p.inputValue('input[type=file]'),'');await attach(p);
 await check(p,'report',true);await submit(p);await wait(p,'[data-go^="quote:report"]');
 await a.getByText('検証報告を確認する').waitFor();await task(a);await check(a,'review',true);
 await text(a,'試行回数を教えてください。');await a.click('[value=return]');await wait(p,'[data-go="write:report"]');
 await go(p,'write:report');await text(p,'手袋を着けて10回試し、2回は隣のボタンにも触れました。');await submit(p);
 await wait(p,'[data-go^="quote:report"]');await p.reload();
 await role(p,'ito');await task(p);await p.locator('[data-go^="quote:report"]').click();
 await text(p,'どのボタンが押しづらかったですか？');await submit(p);await wait(p,'[data-go^="quote:chat"]');
 await role(p,'sato');await go(p,'chat');await p.locator('[data-go^="quote:chat"]').click();await text(p,'写真の右側のボタンです。');await attach(p);await submit(p);await wait(p,'.list article');
 await check(p,'chat',true);await role(p,'ito');await task(p);await p.locator('[data-go^="thank:"]').click();
 await text(p,'夜勤の皆さんとの調整、ありがとうございました。');await submit(p);await wait(p,'[data-go^="quote:report"]');
 await role(p,'sato');await go(a,'home');await task(a);await text(a,'試行回数と写真を確認しました。');
 await twice(a.locator('[value=approve]'));await a.getByText('田中さんが承認済み').waitFor();
 await role(a,'mori');await task(a);await text(a,'手袋を着けたときの誤操作を次の試作で検証します。');await submit(a);
 await wait(a,'[data-action=grant]');assert.equal(JSON.parse(await read()).grant,null);
 await text(a,'夜勤スタッフの意見を取りまとめた佐藤さんに、優先案を選んでもらうため。');await submit(a);
 await p.getByText('試作案に投票する').waitFor();await check(p,'vote-home',true);await task(p);await go(p,'doc:comparison-v2');await go(p,'agenda');
 await p.check('[name=choice][value="0"]');await submit(p);await check(p,'ballot',true);
 await twice(p.locator('[data-action=vote] button'));await wait(p,'#screen h2:has-text("投票済み")');
 await p.goBack();await p.reload();await go(p,'me');await check(p,'profile',true);
 const share=async(id,name,version)=>{await role(p,id);await go(p,'add');await p.click('#menu [data-go="write:share"]');await p.fill('[name=title]',name);await p.fill('[name=version]',version);await attach(p);await submit(p);await wait(p,'[data-go^="doc:"]')};
 await share('ito','試作比較メモ','v3');await share('kitano','試作パネルの寸法図','v1');
 await role(a,'tanaka');await task(a);await wait(a,'[data-action=check]');await a.selectOption('[name=result]','改善');await a.selectOption('[name=prototypeDesign]',{index:1});
 await text(a,'同じ条件で再検証し、隣のボタンに触れる回数が減りました。');await attach(a);await check(a,'evaluation',true);await submit(a);
 await wait(a,'#screen h1:has-text("開発の経緯")');await check(a,'timeline',true);
 await role(p,'sato');await task(p);await wait(p,'[data-go="doc:comparison-v2"]');
 await go(p,'doc:comparison-v2');await go(p,'agenda');await p.locator('[data-go^="report:"]').first().click();await p.locator('[data-go^="doc:"]').first().click();
 await p.locator('[data-go^="preview:"]').click();await p.waitForFunction(()=>document.querySelector('#preview img')?.naturalWidth>0);await p.click('#preview button');
 const stored=await read();await go(a,'trial');assert.equal(await a.innerText('#ratioValue'),'60%');await check(a,'trial',true);
 await a.locator('[name=ratio]').press('Home');assert.equal(await a.innerText('#ratioValue'),'0%');
 await a.locator('[name=ratio]').press('End');assert.equal(await a.innerText('#ratioValue'),'100%');
 await a.locator('[name=ratio]').evaluate(el=>{el.value='60';el.dispatchEvent(new Event('input',{bubbles:true}))});
 await a.fill('[name=day]','2026-12-04');assert.match(await a.innerText('#estimate'),/報告前/);await check(a,'before-report');
 await a.fill('[name=day]',await a.getAttribute('[name=day]','max'));
 await a.selectOption('[name=scenario]','変化なし');assert.match(await a.innerText('#estimate'),/付与対象外 4点/);
 await check(a,'unchanged');await a.selectOption('[name=scenario]','悪化');assert.match(await a.innerText('#estimate'),/再確認/);
 const position=await a.locator('[name=moment] option').evaluateAll(xs=>xs.find(x=>x.textContent.includes('改善案を採用')).value);
 await a.selectOption('[name=moment]',position);await a.selectOption('[name=scenario]','記録どおり');
 assert.match(await a.innerText('#estimate'),/保留 4点/);
 for(const width of [360,390,1280]){
  await a.setViewportSize({width,height:width===1280?900:740});
  await a.evaluate(()=>document.activeElement.blur());await check(a,'pending',true);
  if(width===390){await a.locator('#estimate').scrollIntoViewIfNeeded();await a.screenshot({path:'検証画像/result-390.png'});}
  await p.setViewportSize({width,height:770});await go(p,'home');await check(p,'home');await go(p,'case');await check(p,'case');
  await go(p,'docs');await check(p,'docs');await go(p,'me');await check(p,'me');
 }
 await a.locator('#screen [data-go^="report:"]').first().click();assert.equal(await read(),stored);
 await role(p,'aoba');await go(p,'case');await go(p,'agenda');assert.equal(await p.locator('[name=choice]').count(),0);
 await go(p,'home');await task(p);await twice(p.locator('[data-action=book] button'));await p.getByText(/残り0枠/).first().waitFor();
 const s=JSON.parse(await read());assert.equal(s.decisions.length,2);assert.equal(s.vote.used,1);assert.equal(s.vote.doc,'comparison-v2');assert.equal(s.booking.slots,1);assert.equal(s.checks.length,1);assert.notEqual(s.checks[0].prototypeDesign,s.vote.doc);assert.equal(s.thanks.length,1);
 await p.setViewportSize({width:360,height:700});await go(p,'me');await p.addStyleTag({content:'html{font-size:200%}'});await check(p,'zoom');
 await a.goto(url+'/admin?sample');await a.selectOption('#role',{index:2});await a.click('[data-command=compare]');await check(a,'legacy');
 await a.goto(url+'/admin');await a.evaluate(()=>localStorage.setItem('another-demo','preserved'));await go(a,'demo');
 a.once('dialog',dialog=>dialog.accept());await go(a,'reset');await a.waitForFunction(k=>localStorage.getItem(k)===null,key);
 assert.equal(await a.evaluate(()=>localStorage.getItem('another-demo')),'preserved');

 await a.setViewportSize({width:1280,height:900});
 await a.goto(url+'/stage');
 await a.evaluate(()=>{localStorage.removeItem('panel-01-participant-v1');sessionStorage.clear()});
 await a.reload();
 await a.getByRole('button',{name:'検証結果を報告する'}).waitFor();
 await check(a,'stage-home');
 await a.getByRole('button',{name:'検証結果を報告する'}).click();
 await a.locator('#phone-screen textarea').fill('夜勤に手袋で10回試し、2回隣のボタンに触れました');
 await a.setInputFiles('#phone-screen input[type=file]',file);
 await a.locator('#phone-screen form button.primary').click();
 await a.getByText('届いた報告は未承認です').waitFor({timeout:10000});
 await a.locator('#admin-screen textarea').fill('試行回数と写真を確認しました。');
 await a.locator('#admin-screen [value=approve]').click();
 await a.getByText('承認されました').waitFor({timeout:10000});
 await a.selectOption('#admin-staff','mori');
 await a.waitForFunction(()=>!!document.querySelector('#admin-screen form[data-action=adopt]'),null,{timeout:10000});
 await a.locator('#admin-screen form[data-action=adopt] textarea').fill('手袋を着けたときの誤操作を次の試作で検証します。');
 await a.locator('#admin-screen form[data-action=adopt] button.primary').click();
 await a.waitForFunction(()=>!!document.querySelector('#admin-screen form[data-action=grant]'),null,{timeout:10000});
 await a.locator('#admin-screen form[data-action=grant] textarea').fill('優先案を選んでもらうため1票を付与します。');
 await a.locator('#admin-screen form[data-action=grant] button.primary').click();
 await a.getByText('1票が使えるようになりました').waitFor({timeout:15000});
 const stageMetrics=await a.evaluate(()=>{
   const device=document.querySelector('.stage-device').getBoundingClientRect();
   const pc=document.querySelector('.stage-pc').getBoundingClientRect();
   const page=document.querySelector('.stage-page');
   return {x:Math.round(device.x),gap:Math.round(pc.x-(device.x+device.width)),pageScroll:page.scrollHeight>page.clientHeight+1};
 });
 assert.ok(stageMetrics.x<=8,JSON.stringify(stageMetrics));
 assert.ok(stageMetrics.gap<=12,JSON.stringify(stageMetrics));
 assert.equal(stageMetrics.pageScroll,false);
 await check(a,'stage-flow');
 await a.setViewportSize({width:390,height:780});
 await a.click('[data-stage-pane="admin"]');
 await a.getByRole('heading',{name:/票|点|報告/}).first().waitFor();
 await check(a,'stage-narrow');

 console.log(count,total,'issues',issues.length);if(issues.length)console.log(JSON.stringify(issues.slice(0,4)));assert.equal(issues.length,0);
 }catch(err){console.log((await p.innerText('body')).slice(0,200),(await a.innerText('body')).slice(0,210),issues.slice(0,2));throw err}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
