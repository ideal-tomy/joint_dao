'use strict';
// One approved report, one shared outcome. Timestamps describe when information became available.
const PanelHistory = (() => {
  const results = ['改善','変化なし','悪化','判断できない'];
  const adoption = s => s.adoption || (s.grant && {...s.grant,legacy:true});
  const until = (item,at) => item && Date.parse(item.at)<=at;
  const opinionsOf = s => s.opinions || [];
  const endorsementsOf = s => s.endorsements || [];
  const endorsementCount = (s, opinionId) => endorsementsOf(s).filter(x => x.opinionId === opinionId).length;
  function canEndorse(s, actor, opinionId) {
    const op = opinionsOf(s).find(x => x.id === opinionId);
    if (!op || op.by === actor) return false;
    return !endorsementsOf(s).some(x => x.opinionId === opinionId && x.by === actor);
  }
  function addOpinion(s, actor, text, at) {
    const body = String(text || '').trim();
    if (!body || !actor) return false;
    s.opinions = opinionsOf(s);
    s.endorsements = endorsementsOf(s);
    s.sequence = (s.sequence || 0) + 1;
    const id = 'op-' + s.sequence;
    s.opinions.push({id, by: actor, text: body, at});
    return id;
  }
  function endorse(s, actor, opinionId, at) {
    if (!canEndorse(s, actor, opinionId)) return false;
    s.endorsements = endorsementsOf(s);
    s.endorsements.push({opinionId, by: actor, at});
    if (endorsementCount(s, opinionId) >= 2) s.agendaOpenedFrom = opinionId;
    return true;
  }
  function evaluate(s,at,percent,scenario='記録どおり'){
    if (!Number.isInteger(percent)||percent<0||percent>100) throw Error('割合は0〜100%で指定してください。');
    const report=s.reports.filter(x=>until(x,at)).at(-1);
    const review=report&&s.decisions.find(x=>x.report===report.id&&until(x,at));
    const approved=review?.result==='approve';
    const adopted=!!(approved&&until(adoption(s),at));
    const check=adopted&&(s.checks||[]).filter(x=>x.report===report.id&&until(x,at)).at(-1);
    const actual=check?.result||'未確認';
    const outcome=adopted&&scenario!=='記録どおり'?scenario:actual;
    const hold=['悪化','判断できない'].includes(outcome)||
      !!(scenario==='記録どおり'&&check?.other);
    const initial=approved?Math.floor(10*percent/100):0;
    const later=approved?10-initial:0;
    const confirmed=initial+(outcome==='改善'&&!hold?later:0);
    const excluded=outcome==='変化なし'&&!hold?later:0;
    return {report:report?.id,approved:!!approved,adopted,actual,outcome,hold,initial,confirmed,
      pending:approved?10-confirmed-excluded:0,excluded,limit:approved?10:0,
      votes:until(s.grant,at)&&!until(s.vote,at)?1:0,
      slots:until(s.booking,at)||(s.funding&&!until(s.funding,at))?0:1,thanks:s.thanks.filter(x=>until(x,at)&&x.to==='sato').length};
  }

  function decide(s,actor,action,v,at){
    const report=s.reports.at(-1);
    const approved=report&&s.decisions.some(x=>x.report===report.id&&x.result==='approve');
    const reason=v.text?.trim();
    const item={at,by:actor,rule:'v0.2',report:report?.id,reason};
    if(!approved||!reason||report.id!==v.expectedReport||actor===report.by)return false;
    if(action==='adopt'&&actor==='mori'&&!adoption(s)){
      if(!s.docs.some(d=>d.id===v.design&&d.by==='ito'))return false;
      s.adoption={...item,doc:v.design};
    }else if(action==='grant'&&actor==='mori'&&adoption(s)&&!s.grant&&v.agenda==='P-01'){
      s.grant={...item,to:report.by,agenda:'P-01',doc:adoption(s).doc};
    }else if(action==='check'&&actor==='tanaka'&&s.vote&&adoption(s)&&results.includes(v.result)){
      const proof=s.docs.find(d=>d.id===v.proof&&d.by==='kitano');
      const design=s.docs.find(d=>d.id===(v.prototypeDesign||adoption(s).doc)&&d.by==='ito');
      const previous=s.checks?.at(-1);
      if(!proof||!design||!v.file||v.previous!==(previous?.id||'')||!v.observed||
         !/^\d{4}-\d{2}-\d{2}$/.test(v.observed)||!Number.isFinite(Date.parse(v.observed))||day(v.observed)!==v.observed||
         v.observed>day(at)||v.observed<day(adoption(s).at)||v.observed<day(design.at)||v.observed<day(proof.at)||v.observed<day(s.vote.at))return false;
      if(previous&&previous.reason===reason&&previous.result===v.result&&previous.other===v.other&&previous.proof===proof.id&&previous.observed===v.observed)return false;
      const id='check-'+(++s.sequence),doc='evidence-'+s.sequence;
      s.docs.push({id:doc,at,by:actor,name:v.file.name,file:v.file,version:'v1',source:'trace'});
      (s.checks??=[]).push({...item,id,doc,prototypeDesign:design.id,design:adoption(s).doc,proof:proof.id,observed:v.observed,
        result:v.result,other:v.other,previous:previous?.id,choice:s.vote.choice});
    }else return false;
    return true;
  }

  function day(at){
    return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date(at));
  }
  return {evaluate,decide,adoption,results,day,opinionsOf,endorsementsOf,endorsementCount,canEndorse,addOpinion,endorse};
})();
if(typeof module!=='undefined')module.exports=PanelHistory;
