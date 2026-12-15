const {test}=require('node:test');
const assert=require('node:assert/strict');
const H=require('./history.js');
const time=n=>'2026-12-0'+n+'T10:00:00+09:00';
const sample=()=>({reports:[{id:'r',by:'sato',at:time(1)}],
 decisions:[{report:'r',result:'approve',at:time(2),by:'tanaka'}],
 docs:[{id:'v2',by:'ito',at:time(1)},{id:'proto',by:'kitano',at:time(4)}],
 thanks:[{at:time(1),to:'sato'}],adoption:{doc:'v2',report:'r',at:time(3)},sequence:0});
const score=(s,n,ratio,scenario)=>H.evaluate(s,Date.parse(time(n)),ratio,scenario);
const values=v=>[v.confirmed,v.pending,v.excluded];
test('未承認、承認、採用、改善、変化なし',()=>{
 const s=sample(),copy=structuredClone(s);
 assert.deepEqual(values(score(s,1,60)),[0,0,0]);
 for(const n of [2,3]){
   assert.deepEqual(values(score(s,n,100)),[10,0,0]);
   assert.deepEqual(values(score(s,n,60)),[6,4,0]);
 }
 assert.deepEqual(values(score(s,4,60,'改善')),[10,0,0]);
 assert.deepEqual(values(score(s,4,60,'変化なし')),[6,0,4]);
 assert.deepEqual(values(score(s,4,69,'悪化')),[6,4,0]);
 assert.equal(score(s,4,60,'判断できない').hold,true);
 assert.deepEqual(s,copy);
});
test('全割合で上限10点、他の権利に影響なし',()=>{
 const s=sample();s.grant={at:time(3),agenda:'P-01'};
 for(let i=0;i<=100;i++)for(const outcome of ['未確認',...H.results]){
   const v=score(s,4,i,outcome);
   assert.equal(v.initial,Math.floor(i/10));assert.equal(v.confirmed+v.pending+v.excluded,10);
   assert.deepEqual([v.votes,v.thanks,v.slots],[1,1,1]);
 }
});
test('役割外、異なる議題、重複確定を拒否。後日判明したことを過去に反映しない',()=>{
 const s=sample();delete s.adoption;
 const args={expectedReport:'r',text:'確認済み',design:'v2',agenda:'P-01'};
 const act=(who,op,v=args)=>H.decide(s,who,op,v,time(3));
 assert.equal(act('mori','grant'),false);
 assert.equal(act('sato','adopt'),false);
 assert.equal(act('mori','adopt'),true);
 assert.equal(s.grant,undefined);
 assert.equal(act('mori','grant',{...args,agenda:'P-02'}),false);
 assert.equal(act('ito','grant'),false);assert.equal(act('mori','grant'),true);
 assert.equal(act('mori','grant'),false);
 s.vote={at:time(4),choice:'0'};
 const old=score(s,4,60);
 const v={...args,result:'改善',observed:'2026-12-04',proof:'proto',file:{name:'a'},previous:'',other:true};
 assert.equal(H.decide(s,'ito','check',v,time(5)),false);
 assert.equal(H.decide(s,'tanaka','check',v,time(5)),true);
 assert.deepEqual(old,score(s,4,60));
 assert.deepEqual(values(score(s,5,60)),[6,4,0]);
 assert.equal(H.decide(s,'tanaka','check',v,time(5)),false);
 assert.equal(H.decide(s,'tanaka','check',{...v,other:false,previous:s.checks[0].id},time(6)),true);
 assert.deepEqual(values(score(s,6,60)),[10,0,0]);assert.equal(s.checks.length,2);
 assert.deepEqual(values(score(s,5,60)),[6,4,0]);
});
test('意見と別人2人の賛同で議題が開き、自己賛同は拒否',()=>{
 const s={opinions:[],endorsements:[],sequence:0};
 const id=H.addOpinion(s,'sato','隣のボタンに触れた',time(1));
 assert.ok(id);
 assert.equal(H.canEndorse(s,'sato',id),false);
 assert.equal(H.endorse(s,'sato',id,time(1)),false);
 assert.equal(H.endorse(s,'tanaka',id,time(2)),true);
 assert.equal(s.agendaOpenedFrom,undefined);
 assert.equal(H.endorse(s,'ito',id,time(3)),true);
 assert.equal(s.agendaOpenedFrom,id);
 assert.equal(H.endorse(s,'ito',id,time(4)),false);
 assert.equal(H.endorsementCount(s,id),2);
});
