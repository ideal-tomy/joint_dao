const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {inspectText,allowed}=require('./colors.cjs');
const base='http://127.0.0.1:4186/participant';
const key='panel-01-participant-v1';
(async()=>{
 const b=await chromium.launch({channel:'msedge'});
 try{
  const page=await b.newPage({viewport:{width:360,height:614}});
  page.setDefaultTimeout(6000);
  await page.goto(base);
  const pdf=Buffer.from(await page.pdf({format:'A4'}));
  const attach={name:'会議資料.pdf',mimeType:'application/pdf',buffer:pdf};
  const read=()=>page.evaluate(k=>localStorage.getItem(k),key);
  const press=route=>page.locator('[data-go="'+route+'"]').first().click();
  const open=route=>page.evaluate(r=>{
    const b=document.createElement('button');
    b.dataset.go=r;
    document.body.appendChild(b);
    b.click();
    b.remove();
  },route);
  const submit=()=>page.locator('#screen form button.primary').click();
  await open('write:post');
  await page.fill('textarea','会議用に共有します');await page.setInputFiles('[type=file]',attach);
  assert.equal(await page.locator('#nav').isVisible(),false);
  await submit();await page.waitForSelector('[data-go="doc:doc-1"]');
  await page.reload();await press('home');await page.locator('.home-entry[data-go="docs"]').click();await press('doc:doc-1');
  await press('preview:doc-1');
  assert.equal(await page.locator('#preview iframe').count(),1);
  const saved=Buffer.from(await page.evaluate(async()=>[...new Uint8Array(await (await fetch(document.querySelector('#preview iframe').src)).arrayBuffer())]));
  assert.deepEqual(saved,pdf);
  await page.click('#preview button');await press('post:post-1');await press('doc:doc-1');
  await press('quote:doc:doc-1');await page.fill('textarea','資料の説明を補足します');
  await page.setInputFiles('[type=file]',attach);await submit();await page.waitForSelector('[data-go="doc:doc-2"]');
  await page.reload();await press('chat');await press('doc:doc-2');await press('chat:chat-2');
  await press('home');await press('write:report');await page.fill('textarea','試験の結果');await submit();
  await page.waitForSelector('[data-go^="quote:report:"]');
  const original=await read();
  // Exercise validation at the save boundary even when a control is absent.
  const attempt=async(action,agenda)=>{
   await page.evaluate(({action,agenda})=>{
    const form=document.createElement('form');
    form.dataset.action=action;form.dataset.agenda=agenda;form.dataset.choice='0';
    form.dataset.report='report-3';
    form.innerHTML='<textarea name="text">理由</textarea><button name="result" value="approve">確定</button>';
    document.querySelector('#screen').append(form);
    form.requestSubmit(form.querySelector('button'));
   },{action,agenda});
   await page.waitForSelector('#status.error');
   assert.deepEqual((await page.evaluate(inspectText,allowed)).issues,[]);
  };
  await attempt('review','P-01');assert.equal(await read(),original);
  await page.reload();await attempt('book','P-01');assert.equal(await read(),original);
  const state=JSON.parse(original);
  state.decisions.push({report:'report-3',by:'tanaka',result:'approve',reason:'承認',at:new Date().toISOString()});
  state.grant={by:'mori',report:'report-3',doc:'comparison-v2',agenda:'P-01',reason:'旧版',at:new Date().toISOString()};
  await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,state]);
  await page.reload();await attempt('vote','P-02');assert.equal(await read(),JSON.stringify(state));
  await press('home');await page.getByText('試作案に投票する').waitFor();
  console.log('PDF再読込、引用、自己承認・対象外申込・別議題の拒否、旧版読込 OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
