'use strict';
window.PanelApp = window.PanelApp || {};
window.PanelApp.createPanelApp = function createPanelApp(options = {}) {
const mode = options.mode || (document.body.classList.contains('admin') ? 'admin' : 'participant');
const admin = mode === 'admin' || mode === 'stage-admin';
const stageMode = mode === 'stage-phone' || mode === 'stage-admin';
const useHistory = !stageMode;
const el = options.elements || {};
const root = el.root || document.body;
const H = PanelHistory;



const key = 'panel-01-participant-v1';
const people = {
  sato:['佐藤','みなと医療センター','現場調整担当'],
  ito:['伊藤','設計チーム','設計者'],
  tanaka:['田中','みなと医療センター','現場責任者'],
  mori:['森','共同開発事務局','運営者'],
  aoba:['青葉基金','青葉基金','資金支援者'],
  kitano:['北野製作所','北野製作所','試作担当']
};
const choices = ['ボタン間隔を広げる','押下時の反応を強める'];
const icons = {
  home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
  progress:'<path d="M4 19V5m0 14h16M8 15V9m4 6V7m4 8v-4"/>',
  agenda:'<path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  chat:'<path d="M4 4h16v12H9l-5 4zM8 9h8m-8 3h5"/>',
  me:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  report:'<path d="M9 3.5h6v2H9z"/><path d="M8 4h8a1 1 0 0 1 1 1v15H7V5a1 1 0 0 1 1-1z"/><path d="M9 11h6M9 15h4"/><path d="M15 16.5l1.5 1.5 3-3"/>',
  ballot:'<path d="M4 9h11v11H4z"/><path d="M7 13h5M7 16h3"/><path d="M16 6h5v12h-6"/><path d="M17.5 9.5h2"/>',
  idea:'<path d="M9 18h6M10 21h4"/><path d="M12 2.5a6 6 0 0 0-3.4 10.9c.5.5 1 1.2 1 2h4.8c0-.8.5-1.5 1-2A6 6 0 0 0 12 2.5z"/>',
  chart:'<path d="M4 19V5M4 19h16"/><path d="M7.5 15.5 11 11l3 2.2 4.5-6"/>',
  folder:'<path d="M3 7.5h5.5L11 10h10v10H3z"/>',
  merit:'<circle cx="8" cy="8" r="2.2"/><circle cx="16" cy="8" r="2.2"/><path d="M3.8 19c.5-2.5 2.1-4 4.2-4s3.7 1.5 4.2 4M11.8 19c.5-2.5 2.1-4 4.2-4s3.7 1.5 4.2 4"/>',
  pact:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h5"/>'
};
const homeEntries = [
  ['活動報告','entry-report','reports','report'],
  ['投票','entry-agenda','agenda','ballot'],
  ['改善提案','entry-improve','improve','idea'],
  ['開発状況','entry-trace','trace','chart'],
  ['チャット','entry-chat','chat','chat'],
  ['共有資料','entry-docs','docs','folder'],
  ['貢献実績','entry-merit','merit','merit'],
  ['参加条件','entry-pact','pact','pact']
];
const icon = name => '<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24">' + icons[name] + '</svg></span>';
const screen = el.screen || document.querySelector('#screen');
const nav = el.nav || document.querySelector('#nav');
const menu = el.menu || document.querySelector('#menu');
const preview = el.preview || document.querySelector('#preview');
const identity = el.identity || document.querySelector('#identity');
const status = el.status || document.querySelector('#status');
const recordEl = el.record || document.querySelector('#record');
const staffEl = el.staff || document.querySelector('#staff');
const shellEl = el.shell || root.querySelector('.shell') || root;
const nameOf = id => people[id]?.[0] || '';
const honor = id => { const name = nameOf(id); return name.length <= 2 ? name + 'さん' : name; };
const date = value => new Date(value).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
const now = () => new Date().toISOString();
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const btn = (label, route, cls = '') => '<button type="button" class="' + cls + '" data-go="' + escape(route) + '">' + escape(label) + '</button>';
const forward = (label, route) => '<button type="button" class="primary" data-go="' + escape(route) + '">' + escape(label) + ' ' + icon('arrow') + '</button>';
const section = (title, content) => '<section class="panel"><h2>' + title + '</h2>' + content + '</section>';
const list = (items, empty) => items.length ? '<ul class="list">' + items.map(item => '<li>' + item + '</li>').join('') + '</ul>' : '<p class="meta">' + empty + '</p>';
const bodyText = text => '<p class="copy">' + escape(text) + '</p>';

function seed() {
  const at = '2026-12-05T09:00:00+09:00';
  return {
    demoMode:'start',
    funding:{by:'mori',to:'aoba',at,reason:'試作費の支援を確認',slots:1},
    posts:[{id:'post-seed',by:'ito',at,text:'夜勤の検証に向け、試作比較メモ v2 を共有します。',doc:'comparison-v2'}],
    docs:[{id:'comparison-v2',name:'試作比較メモ',version:'v2',by:'ito',at,source:'post:post-seed',
      note:'比較条件は手袋着用。A案はボタン間隔を広げ、B案は押下時の反応を強める。次回の現場評価で優先して試す案をP-01で決める。'}],
    reports:[], decisions:[], messages:[], thanks:[], grant:null, vote:null, booking:null,
    opinions:[], endorsements:[], agendaOpenedFrom:null, adoption:null, checks:[], sequence:0
  };
}

function seedOperating() {
  const t = (day, time) => '2026-' + day + 'T' + time + ':00+09:00';
  const note = '比較条件は手袋着用。A案はボタン間隔を広げ、B案は押下時の反応を強める。次回の現場評価で優先して試す案をP-01で決める。';
  return {
    demoMode:'live',
    funding:{by:'mori',to:'aoba',at:t('11-18','10:00'),reason:'試作費の支援を確認',slots:1},
    posts:[
      {id:'post-budget',by:'mori',at:t('11-18','10:05'),text:'試作費の確認メモを共有します。説明会の枠は1つで、現場の投票権とは別です。',doc:'budget-note'},
      {id:'post-procedure',by:'tanaka',at:t('11-21','16:00'),text:'夜勤検証の手順です。手袋を着けた状態だけを見ます。',doc:'check-procedure'},
      {id:'post-layout',by:'ito',at:t('11-21','11:20'),text:'操作パネル配置案 v1 です。隣のボタンとの間隔を描いています。',doc:'panel-layout-v1'},
      {id:'post-spec',by:'ito',at:t('12-01','15:10'),text:'比較条件を固定しました。Aはボタン間隔、Bは押したときの反応です。',doc:'button-spec-v1'},
      {id:'post-seed',by:'ito',at:t('12-05','09:00'),text:'夜勤の検証に向け、試作比較メモ v2 を共有します。',doc:'comparison-v2'}
    ],
    docs:[
      {id:'budget-note',name:'試作費の確認メモ',version:'v1',by:'mori',at:t('11-18','10:05'),source:'post:post-budget'},
      {id:'check-procedure',name:'夜勤検証の手順',version:'v1',by:'tanaka',at:t('11-21','16:00'),source:'post:post-procedure'},
      {id:'panel-layout-v1',name:'操作パネル配置案',version:'v1',by:'ito',at:t('11-21','11:20'),source:'post:post-layout'},
      {id:'button-spec-v1',name:'ボタン寸法の比較条件',version:'v1',by:'ito',at:t('12-01','15:10'),source:'post:post-spec'},
      {id:'comparison-v2',name:'試作比較メモ',version:'v2',by:'ito',at:t('12-05','09:00'),source:'post:post-seed',note},
      {id:'glove-notes',name:'手袋での操作メモ',version:'v1',by:'sato',at:t('11-28','21:40'),source:'chat:msg-7'}
    ],
    messages:[
      {id:'msg-1',by:'tanaka',at:t('11-20','09:10'),text:'夜勤帯で、操作パネルの使い勝手を見たいです。手袋をしたまま押せるかを優先します。',doc:null,ref:null},
      {id:'msg-2',by:'ito',at:t('11-20','09:32'),text:'承知しました。ボタン間隔と、押したときの反応のどちらを先に試すか、資料にまとめます。',doc:null,ref:null},
      {id:'msg-3',by:'ito',at:t('11-21','11:24'),text:'操作パネル配置案 v1 を共有します。',doc:'panel-layout-v1',ref:null},
      {id:'msg-4',by:'sato',at:t('11-21','22:15'),text:'夜勤だと、隣のボタンに触れてしまうことがあります。間隔の方を先に見たいです。',doc:null,ref:null},
      {id:'msg-5',by:'mori',at:t('11-22','10:05'),text:'試作費は青葉基金の支援で確認できています。説明会の枠は1つです。投票権とは別です。',doc:null,ref:null},
      {id:'msg-6',by:'aoba',at:t('11-22','11:40'),text:'支援の範囲は試作費です。説明会で結果を聞く枠として使います。',doc:null,ref:null},
      {id:'msg-7',by:'sato',at:t('11-28','21:40'),text:'手袋での操作メモを添付します。指が隣のボタンにかかった場面を書きました。',doc:'glove-notes',ref:null},
      {id:'msg-8',by:'tanaka',at:t('11-28','21:55'),text:'そのメモを、次の検証手順に残してください。条件は手袋着用で揃えます。',doc:null,ref:'chat:msg-7'},
      {id:'msg-9',by:'ito',at:t('12-01','15:20'),text:'配置案を比較条件に反映します。Aは間隔、Bは反応です。',doc:'button-spec-v1',ref:null},
      {id:'msg-10',by:'ito',at:t('12-05','09:08'),text:'試作比較メモ v2 を共有しました。',doc:'comparison-v2',ref:null},
      {id:'msg-11',by:'kitano',at:t('12-08','13:10'),text:'試作に入る前に、現場で優先する案を決めてください。こちらは図面を待っています。',doc:null,ref:null},
      {id:'msg-12',by:'mori',at:t('12-10','16:00'),text:'検証は12月15日の夜勤前に始めます。報告は佐藤さん、確認は田中さんです。',doc:null,ref:null},
      {id:'msg-13',by:'tanaka',at:t('12-12','18:20'),text:'佐藤さん、手袋を着けた状態で、押し間違いが起きた場面を報告してください。',doc:null,ref:null},
      {id:'msg-14',by:'sato',at:t('12-14','07:50'),text:'今夜の夜勤で確認します。結果は明日の朝に報告します。',doc:null,ref:null}
    ],
    opinions:[
      {id:'op-1',by:'sato',at:t('12-08','21:10'),text:'手袋のまま押すと隣に触れます。次の試作は、ボタン間隔を広げる案を優先して検証したいです。'},
      {id:'op-2',by:'ito',at:t('12-09','10:30'),text:'押したときの反応が弱いと、押したつもりが未入力になります。反応を強める案も比較に残したいです。'},
      {id:'op-3',by:'kitano',at:t('12-10','13:40'),text:'試作は1案ずつが確実です。先にどちらを作るかは、現場の報告のあとで決めたいです。'},
      {id:'op-4',by:'tanaka',at:t('12-12','18:30'),text:'検証では、手袋ありとなしを混ぜないでください。条件は手袋着用に揃えます。'}
    ],
    endorsements:[{opinionId:'op-1',by:'ito',at:t('12-09','11:00')}],
    reports:[], decisions:[], thanks:[], grant:null, vote:null, booking:null,
    agendaOpenedFrom:null, adoption:null, checks:[], sequence:24
  };
}

function read() {
  const saved = localStorage.getItem(key);
  return saved ? {...seed(),...JSON.parse(saved)} : seed();
}

let data;
try { data = read(); } catch { data = seed(); status.textContent = '保存データを読み込めません。デモ設定から初期化できます。'; }
let person = admin?'tanaka':'sato';
let page = 'home';
let busy = false;
let emphasize = false;
let previewUrl;
let asOf = Infinity;
let ui = {step:null, person:'sato', agenda:'p01', ballot:null};

const peers = (window.PanelApp.peers = window.PanelApp.peers || []);
function syncFromPeer() {
  try { data = read(); } catch { return; }
  if (screen.querySelector('form') && page !== 'home') {
    status.textContent = '別の画面で案件が更新されました。最新の履歴はホームで確認できます。';
    return;
  }
  render();
}
function notifyPeers() {
  for (const peer of peers) {
    if (peer.root === root) continue;
    peer.syncFromPeer();
  }
}
function mutate(update) {
  const fresh = read();
  update(fresh);
  localStorage.setItem(key, JSON.stringify(fresh));
  data = fresh;
  notifyPeers();
}

const currentReport = state => state.reports.at(-1);
const decisionFor = (state, id) => state.decisions.find(item => item.report === id);
function rights(state, actor) {
  const report = currentReport(state);
  const decision = report && decisionFor(state,report.id);
  const approved = decision?.result === 'approve';
  const grant = actor === 'sato' && state.grant?.agenda === 'P-01' ? state.grant : null;
  const vote = grant ? state.vote : null;
  return {
    report, decision, approved, grant, vote,
    canReport:actor === 'sato' && (!report || decision?.result === 'return'),
    canReview:actor === 'tanaka' && !!report && !decision,
    canGrant:actor === 'mori' && approved && !!H.adoption(state) && !state.grant,
    canAdopt:actor==='mori' && approved && !H.adoption(state),
    canCheck:actor==='tanaka' && !!state.vote,
    points:actor === 'sato' && approved ? 10 : 0,
    votes:grant && !vote ? 1 : 0,
    canBook:actor === 'aoba' && !state.booking
  };
}
const reportRoute = report => 'report:' + report.id;
const kindLabel = {trace:'確認記録',post:'投稿',report:'検証報告',chat:'チャット'};
function openPage(route, moveFocus = true) {
  if (menu.open) menu.close();
  if(useHistory&&route!==page && !route.startsWith('write:'))history.pushState({route,person},'');
  page = route;
  render(moveFocus);
}
function render(focus = false) {
  const [view,id] = page.split(':');
  (stageMode ? shellEl : document.body).dataset.view=view;
  const r = rights(data,person);
  const views = {trace:traceView,trial:trialView,check:checkView,home:homeView,case:caseView,docs:docsView,doc:docView,post:postView,
    report:reportView,chat:chatView,agenda:agendaView,confirm:confirmView,me:meView,
    demo:demoView,booking:bookingView,write:writeView,reports:reportsView,improve:improveView,merit:meritView,pact:pactView,
    overview:overviewView,people:peopleView};
  identity.textContent = honor(person) + ' · ' + people[person][2];
  screen.innerHTML = (views[view] || homeView)(r,id);
  for(const f of screen.querySelectorAll('form'))f.dataset.report=r.report?.id||'';
  if(admin)adminView(r);
  if(view==='trial')calculate(true);
  (stageMode ? shellEl : document.body).classList.toggle('editing',view==='trial'||view==='check'||view === 'write' || view === 'confirm' || view === 'report' && (r.canReview||r.canGrant||r.canAdopt) && id === r.report.id);
  const tab = view === 'home' ? 'home'
    : view === 'chat' ? 'chat'
    : view === 'me' ? 'me'
    : (view === 'agenda' || view === 'confirm') ? 'agenda'
    : view === 'demo' ? ''
    : 'progress';
  if (admin && !stageMode) {
    const adminTab = view === 'trace' || view === 'check' ? 'trace'
      : view === 'merit' ? 'merit'
      : view === 'agenda' || view === 'confirm' ? 'agenda'
      : view === 'people' || view === 'pact' ? 'people'
      : view === 'trial' ? 'trial'
      : 'home';
    nav.innerHTML = [['home','概要'],['trace','開発状況'],['merit','貢献評価'],['agenda','投票'],['people','参加者'],['trial','評価ルール']]
      .map(([route, label]) => '<button type="button" data-go="' + route + '"' +
        (route === adminTab ? ' aria-current="page"' : '') + '>' + escape(label) + '</button>').join('');
  } else {
    nav.innerHTML = [['home','ホーム'],['progress','進捗'],['agenda','投票'],['chat','チャット'],['me','マイページ']]
      .map(([route,label]) => '<button type="button" data-go="' + (route === 'progress' ? 'trace' : route) + '"' +
        (route === tab ? ' aria-current="page"' : '') + '>' + icon(route === 'progress' ? 'progress' : route) + escape(label) + '</button>').join('');
  }
  if (focus) {
    if(!stageMode)window.scrollTo(0,0); else screen.scrollTop=0;
    const heading = screen.querySelector('h1, .home-project');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
  }
  bindFigureDrag();
  const log = screen.querySelector('.chat-log');
  if (log) log.scrollTop = log.scrollHeight;
}

function bindFigureDrag() {
  const fig = screen.querySelector('.step-figure');
  if (!fig || fig.dataset.drag) return;
  fig.dataset.drag = '1';
  let down = false, moved = false, sx = 0, sl = 0;
  fig.addEventListener('pointerdown', event => {
    if (event.button !== 0 || fig.scrollWidth <= fig.clientWidth + 1) return;
    down = true;
    moved = false;
    sx = event.clientX;
    sl = fig.scrollLeft;
    fig.setPointerCapture(event.pointerId);
  });
  fig.addEventListener('pointermove', event => {
    if (!down) return;
    const dx = event.clientX - sx;
    if (Math.abs(dx) > 3) moved = true;
    fig.scrollLeft = sl - dx;
  });
  const end = () => { down = false; };
  fig.addEventListener('pointerup', end);
  fig.addEventListener('pointercancel', end);
  fig.addEventListener('click', event => {
    if (!moved) return;
    event.preventDefault();
    event.stopPropagation();
    moved = false;
  }, true);
}

function taskFor(r) {
  if (person === 'sato') {
    if (r.vote) return ['試作案への投票は完了しています。','投票内容を見る','agenda'];
    if (r.votes) return ['試作案に使える1票があります。','試作案に投票する','agenda'];
    if (r.canReport) return r.report ? ['田中さんから差し戻しが届きました。','報告を修正する',reportRoute(r.report)] :
      ['操作パネルの検証結果を報告してください。','検証結果を報告する','write:report'];
    return [r.approved ? '報告を確認し、10ptを確定しました。' : '田中さんが確認しています。',
      r.approved ? '貢献実績を見る' : '提出した報告を見る', r.approved ? 'merit' : reportRoute(r.report)];
  }
  if (r.canReview) return ['佐藤さんの検証報告が届いています。','検証報告を確認する',reportRoute(r.report)];
  if (r.canCheck&&!data.docs.some(d=>d.by==='kitano'&&d.source.startsWith('post:')))return ['北野製作所の試作資料を待っています。','共有された資料を見る','docs'];
  if (r.canCheck) return data.checks?.length?['試作後の確認結果を記録しました。','確認結果を見る','trace']:['投票した案の使いやすさを記録します。','試作後の結果を記録する','check'];
  if (r.canAdopt) return ['確認済みの報告について、改善案を記録できます。','改善案の採用を記録する',reportRoute(r.report)];
  if (person==='mori'&&data.grant)return ['佐藤さんに試作案の投票権を付与しました。','開発状況を見る','trace'];
  if (r.canGrant) return ['改善案を記録しました。投票権はまだありません。','投票権を付与する',reportRoute(r.report)];
  if (person === 'aoba') return r.canBook ? ['試作結果の説明会に使える枠が1つあります。','説明会に申し込む','booking'] :
    ['説明会の申し込みは完了しています。','申込内容を見る','booking'];
  if (person === 'kitano') return ['試作したパネルの資料を共有できます。','試作資料を共有する','write:share'];
  if (person === 'ito' && r.report) return ['検証報告を設計の参考にできます。','検証報告を読む',reportRoute(r.report)];
  return ['参加中のプロジェクトを確認できます。','開発状況を見る','trace'];
}

function homeMetrics(r) {
  const stats = H.evaluate(data, asOf, 100);
  const activities = person === 'sato' ? (stats.approved ? 1 : 0) : data.reports.filter(x => Date.parse(x.at) <= asOf).length;
  const points = person === 'sato' ? stats.confirmed : 0;
  const ballots = r.votes;
  return {activities, points, ballots};
}

function stageLabel() {
  if (data.checks?.length) return '成果確認';
  if (data.docs.some(d => d.by === 'kitano' && d.source.startsWith('post:'))) return '試作';
  if (data.vote) return '採決済み';
  if (data.grant || data.agendaOpenedFrom) return '投票受付中';
  if (H.adoption(data)) return '改善案';
  if (data.decisions.some(d => d.result === 'approve')) return '確認';
  if (data.reports.length) return '確認待ち';
  return '検証';
}

function phaseShort() {
  return {
    検証:'現場検証',
    確認待ち:'報告の確認',
    確認:'報告の確認',
    改善案:'改善案の採用',
    投票受付中:'試作案の投票',
    採決済み:'試作案の投票',
    試作:'試作・共有',
    成果確認:'成果の確認'
  }[stageLabel()] || stageLabel();
}

function homeView(r) {
  if (admin) return overviewView(r);
  const [label, action, route] = taskFor(r);
  const m = homeMetrics(r);
  const updates = [
    ...data.thanks.filter(item => item.to === person).map(item => ({...item,
      content:nameOf(item.by) + 'さんから感謝が届きました',route:'report:' + item.report})),
    ...data.messages.filter(item => item.by !== person).map(item => ({...item,
      content:honor(item.by) + 'からメッセージ',route:'chat:' + item.id})),
    ...data.decisions.filter(() => person === 'sato').map(item => ({...item,
      content:nameOf(item.by) + 'さんが検証報告を' + (item.result === 'approve' ? '確認しました' : '差し戻しました'),route:'report:' + item.report}))
  ];
  updates.sort((a,b) => b.at.localeCompare(a.at));
  if (data.checks?.length && person === 'sato') updates.unshift({content:'試作後の記録が追加されました',route:'merit'});
  if (r.grant && !r.vote) updates.unshift({content:'試作案で使える1票が付きました',route:'agenda'});
  if (data.agendaOpenedFrom) updates.unshift({content:'意見が議題になりました',route:'agenda'});
  const highlight = emphasize && r.votes;
  emphasize = false;
  const profile = people[person];
  const notices = updates.length
    ? section('お知らせ', list(updates.slice(0,3).map(item => btn(item.content, item.route, 'link')), ''))
    : '';
  return (stageMode ? '<header class="home-appbar"><p class="home-app-title">医療機器共同開発</p></header>' : '') +
    '<div class="home-profile"><span class="home-avatar" aria-hidden="true">' + escape(profile[0].slice(0,1)) + '</span>' +
    '<div><p class="home-name">' + escape(profile[0]) + 'さん</p><p class="home-role">' + escape(profile[1]) + '・' + escape(profile[2]) + '</p></div></div>' +
    '<div class="home-metrics" role="group" aria-label="貢献の概要">' +
    '<button type="button" data-go="merit"><span>貢献実績</span><strong>' + m.activities + '件</strong></button>' +
    '<button type="button" data-go="merit"><span>ポイント</span><strong>' + m.points + 'pt</strong></button>' +
    '<button type="button" data-go="agenda"><span>投票できる議題</span><strong>' + m.ballots + '件</strong></button></div>' +
    '<section class="task home-task' + (highlight ? ' changed' : '') + '"><div class="home-task-head"><h1>対応が必要なこと</h1>' +
    (label ? '<span class="home-count">1件</span>' : '') + '</div>' +
    '<button type="button" class="primary" data-go="' + escape(route) + '">' + escape(action) + '</button></section>' +
    '<nav class="home-grid" aria-label="機能">' + homeEntries.map(([labelText, cls, go, glyph]) =>
      '<button type="button" class="home-entry ' + cls + '" data-go="' + go + '"><span class="home-entry-icon" aria-hidden="true">' + icon(glyph) + '</span><span class="home-entry-label">' + escape(labelText) + '</span></button>'
    ).join('') + '</nav>' +
    '<section class="home-project-card"><h2>参加中のプロジェクト</h2>' +
    '<button type="button" class="home-project-row" data-go="trace"><span><strong>操作パネルの改良</strong>' +
    '<small>現在の工程：' + escape(phaseShort()) + '</small></span></button></section>' +
    notices;
}
function progressPercent() {
  const steps = [data.reports.length, data.decisions.some(d => d.result === 'approve'), H.adoption(data), data.vote, data.docs.some(d => d.by === 'kitano'), data.checks?.length];
  return Math.round(steps.filter(Boolean).length / 6 * 100);
}

function fileLink(id) {
  const doc = data.docs.find(item => item.id === id);
  return doc ? btn(doc.name + ' ・ ' + doc.version,'doc:' + id,'link') : '';
}

function visibleAt(item) {
  return !item || Date.parse(item.at) <= asOf;
}

function caseView(r) {
  return reportsView(r);
}

function reportsView(r) {
  const items = [...data.reports].filter(visibleAt).reverse();
  return '<header class="page-head"><h1>活動報告</h1></header>' +
    '<div class="page-meta-line"><span>対象：操作パネルの改良</span><span>確認する人：田中さん</span></div>' +
    (r.canReport ? forward(r.report ? '修正して再提出する' : '検証結果を報告する', 'write:report') : '') +
    (items.length
      ? '<ul class="report-list">' + items.map(item => {
        const decision = decisionFor(data, item.id);
        const state = decision ? (decision.result === 'approve' ? '確認済み' : '差し戻し') : '確認待ち';
        const stateCls = decision ? (decision.result === 'approve' ? 'is-ok' : 'is-return') : 'is-wait';
        return '<li><button type="button" class="report-row" data-go="' + reportRoute(item) + '">' +
          '<span class="report-row-top"><small>' + date(item.at) + '</small><span class="state-tag ' + stateCls + '">' + state + '</span></span>' +
          '<span class="report-row-text">' + escape(item.text.slice(0, 72)) + (item.text.length > 72 ? '…' : '') + '</span></button></li>';
      }).join('') + '</ul>'
      : '<p class="empty-note">まだ報告はありません。</p>') +
    btn('ホームへ戻る','home','link');
}

function docsView() {
  const docs = [...data.docs].filter(visibleAt).reverse();
  return '<header class="page-head"><h1>共有資料</h1></header>' +
    (docs.length
      ? '<ul class="doc-list">' + docs.map(doc =>
        '<li><button type="button" class="doc-row" data-go="doc:' + doc.id + '"><strong>' + escape(doc.name) +
        '</strong><small>' + escape(doc.version) + ' ・ ' + nameOf(doc.by) + 'さん</small></button></li>').join('') + '</ul>'
      : '<p class="empty-note">共有された資料はまだありません。</p>') +
    forward('資料を共有する','write:share') + btn('ホームへ戻る','home','link');
}

function improveView(r) {
  const adopted = H.adoption(data);
  return '<header class="page-head"><h1>改善提案</h1></header>' +
    (adopted && visibleAt(adopted)
      ? '<section class="improve-body"><h2>記録された改善案</h2>' + bodyText(adopted.reason) + fileLink(adopted.doc) +
        '<p class="page-meta-line">' + nameOf(adopted.by) + 'さん ・ ' + date(adopted.at) + '</p></section>'
      : '<p class="improve-empty">記録された改善案はまだありません。</p>') +
    (r.canAdopt ? forward('採用の理由を記録する', reportRoute(r.report)) : '<p class="page-meta-line">採用を記録しても、投票権は自動では付きません。</p>') +
    btn('ホームへ戻る','home','link');
}

function meritRows() {
  const stats = H.evaluate(data, asOf, 100);
  const rows = [];
  for (const d of data.decisions.filter(x => x.result === 'approve' && visibleAt(x))) {
    rows.push({at:d.at, kind:'活動時の評価', cls:'', detail:'確定 10pt', note:'承認で確定した点数です。あとから減らしません。'});
  }
  if (H.adoption(data) && visibleAt(H.adoption(data))) {
    rows.push({at:H.adoption(data).at, kind:'波及の記録', cls:'is-extra', detail:'改善案を記録', note:'ポイントは増えません。'});
  }
  if (data.grant && visibleAt(data.grant)) {
    rows.push({at:data.grant.at, kind:'追加の評価', cls:'is-extra', detail:'P-01 に1票', note:'投票権の付与です。点数とは別です。'});
  }
  for (const c of (data.checks || []).filter(visibleAt)) {
    rows.push({at:c.at, kind:'試作後の確認', cls:'is-check', detail:c.result, note:'成果の記録です。確定した点数は変わりません。'});
  }
  if (stats.approved && stats.actual === '未確認' && !data.checks?.length) {
    rows.push({at:data.decisions.find(d => d.result === 'approve').at, kind:'未確認', cls:'is-unknown', detail:'成果は未確認', note:'試作後の結果はまだありません。未確認は0点ではありません。'});
  }
  rows.sort((a,b) => Date.parse(b.at) - Date.parse(a.at));
  return {stats, rows};
}

const roster = [
  ['sato','夜勤の手配'], ['tanaka','課題と検証環境'], ['ito','設計'],
  ['kitano','試作の場と試作品'], ['aoba','試作費'], ['mori','運営と記録']
];
const flowNames = ['現場検証','報告の確認','改善案の採用','試作案の投票','試作・共有','成果の確認'];
const flowOwners = ['佐藤さん','田中さん','森さん','佐藤さん','北野製作所','田中さん'];
const flowCopy = [
  '手袋を着けた状態で、押し間違いが起きた場面を報告します。',
  '報告の内容と添付を確認し、承認するか差し戻します。',
  '次の試作で検証する課題を記録します。投票権は別に付与します。',
  '次の試作品で優先して検証する案を選びます。',
  '試作の図面と試作品を共有します。',
  '試作した案の使いやすさを、現場で確認します。未確認は0点ではありません。'
];
const flowMissing = [
  '現場の検証報告がまだありません。',
  '検証報告が届くと、確認できます。',
  '報告の承認のあと、改善案を記録できます。',
  '票の付与、または別の人の賛同が2人集まると受付になります。',
  '北野製作所の試作資料はまだありません。',
  '投票した案の使いやすさは未確認です。未確認は0点ではありません。'
];
function flowIndex() {
  const steps = stageSteps();
  const current = steps.findIndex(([, st]) => !['完了','確認済み','記録済み','採決済み','資料共有済み'].includes(st));
  return current < 0 ? steps.length - 1 : current;
}
function stepLabel(st, i, idx) {
  return i === idx && ['未着手','未共有','未記録'].includes(st) ? '進行中' : st;
}
function stepAction(r, i) {
  if (i === 0 && r.canReport) return [r.report ? '報告を修正する' : '検証結果を報告する', 'write:report'];
  if (i === 1 && r.canReview) return ['報告を確認する', reportRoute(r.report)];
  if (i === 2 && r.canAdopt) return ['改善案の採用を記録する', reportRoute(r.report)];
  if (i === 3 && r.votes) return ['試作案に投票する', 'agenda'];
  if (i === 5 && r.canCheck) return [(data.checks || []).length ? '結果を再確認して追記する' : '試作後の結果を記録する', 'check'];
  return null;
}
function voteWord(id) {
  if (id !== 'sato') return '0票';
  if (data.vote && visibleAt(data.vote)) return '使用済み';
  if (data.grant && visibleAt(data.grant)) return '1票';
  return '0票';
}
function pointWord(id, stats) {
  if (id === 'kitano') return data.docs.some(d => d.by === 'kitano' && d.source.startsWith('post:') && visibleAt(d)) ? '提供記録' : '未確認';
  if (id !== 'sato') return '点数の対象外';
  return stats.approved ? stats.confirmed + 'pt' : '未確定';
}
function dayLabel(value) {
  return new Date(value).toLocaleDateString('ja-JP', {month:'long', day:'numeric'});
}
function meritCells(id, stats) {
  const docs = data.docs.filter(d => d.by === id && visibleAt(d)).length;
  const granted = data.grant && visibleAt(data.grant);
  if (id === 'sato') return [stats.approved ? '報告 1件' : '報告はまだない', stats.approved ? stats.confirmed + 'pt' : '未確定', stats.approved ? stats.actual : '未確認', voteWord(id)];
  if (id === 'ito') return [docs ? '資料 ' + docs + '件' : '資料はまだない', '対象外', '提供の記録', '0票'];
  if (id === 'kitano') return [docs ? '資料 ' + docs + '件' : '資料はまだない', '対象外', docs ? '提供の記録' : '未確認', '0票'];
  if (id === 'aoba') return [data.funding ? '支援 1件' : '支援はまだない', '対象外', data.booking ? '説明会 申込済み' : '説明会枠 1', '0票'];
  if (id === 'tanaka') return [stats.approved ? '承認 1件' : '確認はまだない', '対象外', stats.approved ? '成果は未確認' : '確認者', '0票'];
  return [granted ? '付与 1件' : (data.funding ? '資金確認 1件' : '運営の記録'), '対象外', '運営の記録', '0票'];
}
function personStory(id) {
  const docs = data.docs.filter(d => d.by === id && visibleAt(d));
  const opinions = (data.opinions || []).filter(o => o.by === id && visibleAt(o));
  if (id === 'sato') {
    if (data.decisions.some(d => d.result === 'approve' && visibleAt(d))) return '報告は承認済みです。成果は未確認です。';
    const bits = [];
    if (docs[0]) bits.push(dayLabel(docs[0].at) + 'に' + docs[0].name + 'を添付し');
    if (opinions[0]) bits.push(dayLabel(opinions[0].at) + 'に意見を出しています');
    return (bits.join('、') || '活動の記録はこれから') + (data.reports.some(visibleAt) ? '。' : '。報告はまだです。');
  }
  if (id === 'tanaka') return '現場の課題と検証環境を出し、報告の確認を担当します。';
  if (id === 'ito') return docs.length ? '設計資料が' + docs.length + '件あります。この議題の票は0です。' : '設計資料はまだありません。';
  if (id === 'kitano') return docs.length ? '試作資料が共有されています。点は付きません。' : '試作品の資料はまだ共有されていません。';
  if (id === 'aoba') return '試作費の支援を確認しています。説明会の枠は1つで、現場の票は0です。';
  return data.grant && visibleAt(data.grant) ? '採用のあと、票を別に付与しています。' : '資金の確認と運営の記録です。票の付与はまだです。';
}
const personOffer = {
  sato: '夜勤の手配と、手袋を着けた検証の報告。受け取る点は、承認後に最大10pt。',
  tanaka: '現場の課題と検証環境。報告の確認と、試作後の記録を担当します。',
  ito: '比較条件と配置案。今回の追加の票は0です。',
  kitano: '試作品と試作条件。資料が届くまで、試作後の確認は始まりません。',
  aoba: '試作費。説明会に参加できる枠が1つ。現場の票は0です。',
  mori: '採用の記録と、票の付与。付与は採用とは別の操作です。'
};

function meritView() {
  const {stats, rows} = meritRows();
  if (admin) return adminMerit(stats);
  const label = person !== 'sato' ? '対象外' : (stats.approved ? stats.confirmed + 'pt' : '未確定');
  return '<header class="page-head"><h1>貢献実績</h1></header>' +
    '<section class="merit-hero"><span>確定したポイント</span><strong>' + escape(label) + '</strong></section>' +
    (rows.length
      ? '<ul class="merit-timeline">' + rows.map(row =>
        '<li class="merit-row"><small>' + date(row.at) + '</small><span class="merit-fact"><span class="merit-kind ' + row.cls + '">' +
        escape(row.kind) + '</span><strong>' + escape(row.detail) + '</strong></span><details><summary>詳細を見る</summary><p>' +
        escape(row.note) + '</p></details></li>').join('') + '</ul>'
      : '<p class="empty-note">確定した点はまだありません。チャットや資料は点数の履歴ではありません。</p>') +
    btn('ホームへ戻る','home','link');
}

function adminMerit(stats) {
  const selected = people[ui.person] ? ui.person : 'sato';
  const cells = stats.approved
    ? [['報告','1件'],['確定ポイント', stats.confirmed + 'pt'],['成果', stats.actual],['追加で見込める点','成果確認後']]
    : [['評価の対象','報告なし', true],['確定ポイント','まだない', true],['成果','未確認'],['追加で見込める点','まだない', true]];
  const approvedAt = data.decisions.find(d => d.result === 'approve' && visibleAt(d));
  const chart = stats.approved && approvedAt
    ? '<div class="merit-chart"><span class="merit-dot" aria-hidden="true"></span><strong>' + dayLabel(approvedAt.at) + '</strong><span>' + stats.confirmed + 'pt</span></div><p class="note">この1件だけが確定です。会話と資料の共有は、点の推移に入れていません。</p>'
    : '<p class="fine">確定後に、日付と点数を出します。</p>';
  const breakdown = '<div class="line-rows">' + roster.map(([id]) =>
    '<div><span>' + escape(honor(id)) + '</span><span>' + escape(meritCells(id, stats)[1]) + '</span></div>').join('') +
    '</div><p class="note">1件の10ptを、関係者へ重ねて配っていません。</p>';
  const table = '<table class="data-table"><thead><tr><th>参加者</th><th>活動</th><th>確定</th><th>成果・提供</th><th>票</th></tr></thead><tbody>' +
    roster.map(([id]) => {
      const cells = meritCells(id, stats);
      return '<tr data-pick="person" data-id="' + id + '"' + (id === selected ? ' class="is-on"' : '') + '><td>' +
        escape(nameOf(id)) + '</td>' + cells.map(cell => '<td>' + escape(cell) + '</td>').join('') + '</tr>';
    }).join('') + '</tbody></table>';
  const basis = selected !== 'sato' ? '点数の根拠になる承認は、この人にはありません。'
    : stats.approved ? '田中さんの承認です。承認時の割合100%で' + stats.confirmed + 'pt。成果は' + stats.actual + 'のため、追加も取消もしていません。'
    : '承認が無いため、確定の根拠はまだありません。';
  const pending = selected === 'sato'
    ? (stats.approved ? '試作後の成果は未確認です。確定した点は残します。' : '検証報告はまだ届いていません。')
    : '将来の追加評価は、この人の点数としては置いていません。';
  return '<header class="page-head"><h1>貢献評価</h1><span class="page-aside">規則 v0.2</span></header>' +
    '<div class="stat-row">' + cells.map(([k, v, plain]) => '<div><span>' + k + '</span><strong' + (plain ? ' class="body"' : '') + '>' + escape(v) + '</strong></div>').join('') + '</div>' +
    '<div class="merit-two"><section class="overview-card"><h2>確定ポイントの推移</h2>' + chart +
    '</section><section class="overview-card"><h2>点数の内訳</h2>' + breakdown + '</section></div>' +
    table +
    '<div class="merit-three"><section class="overview-card"><h2>' + escape(honor(selected)) + '</h2>' +
    '<p class="note">' + escape(people[selected][1]) + '・' + escape(people[selected][2]) + '</p>' +
    '<p class="note">' + (selected === 'sato' ? (stats.approved ? '確定 ' + stats.confirmed + 'pt。成果は' + escape(stats.actual) + '。' : '確定した点はまだありません。') : 'この人の活動に、貢献ptは付いていません。') + '</p>' +
    '<p class="note">' + (selected === 'sato' ? (data.grant && !data.vote ? 'P-01 に1票。点とは別です。' : 'この議題の票はまだありません。') : (selected === 'aoba' ? '現場の票は0。説明会の枠が1つあります。' : 'この議題の票は0です。')) + '</p></section>' +
    '<section class="overview-card"><h2>根拠と規則</h2><p class="note">' + escape(basis) + '</p><p class="note">試算でこの欄は変わりません。</p></section>' +
    '<section class="overview-card"><h2>確認待ちと将来</h2><p class="note">' + escape(pending) + '</p><p class="note">数か月後の再確認は、まだ期間前です。</p></section></div>';
}

function pactRows() {
  const satoVotes = data.grant && !data.vote ? 1 : 0;
  return [
    ['青葉基金','試作費','現場評価 0票', data.booking ? '説明会 申込済み' : '説明会 1枠'],
    ['田中','課題と検証環境','P-01 の投票は0票','環境提供の記録'],
    ['伊藤','設計','P-01 は0票','設計提供の記録'],
    ['北野製作所','試作の場と試作品','P-01 は0票','試作提供の記録'],
    ['佐藤','夜勤の手配はこれから', satoVotes + '票', data.decisions.some(d => d.result === 'approve') ? '活動実績1件・10pt' : '確認後に10pt'],
    ['森','運営と記録','付与を確定する','配分は受けない']
  ];
}

function pactView() {
  return '<header class="page-head"><h1>参加条件</h1></header>' +
    '<p class="page-meta-line">ポイントと議決権は別です。円には換算しません。</p>' +
    '<div class="pact-grid">' + pactRows().map(([who, offer, vote, reward]) =>
      '<article class="pact-card' + (who === nameOf(person) ? ' is-self' : '') + '"><strong>' + escape(who) + '</strong><dl>' +
      '<div><dt>最初に出すもの</dt><dd>' + escape(offer) + '</dd></div>' +
      '<div><dt>この議題の票</dt><dd>' + escape(vote) + '</dd></div>' +
      '<div><dt>受け取るもの</dt><dd>' + escape(reward) + '</dd></div></dl></article>'
    ).join('') + '</div>' +
    '<section class="detail-block"><h2>予定の議題</h2><p><strong>P-01</strong> 次に試す操作（A／B）</p><p><strong>P-02</strong> 説明会の開催日　未実施</p></section>' +
    btn('ホームへ戻る','home','link');
}

function peopleView() {
  if (!admin) return pactView();
  const selected = people[ui.person] ? ui.person : 'sato';
  const offer = Object.fromEntries(roster);
  return '<header class="page-head"><h1>参加者</h1><span class="page-aside">6名・組織</span></header><div class="people-split"><table class="data-table"><thead><tr><th>名前</th><th>所属</th><th>役割</th><th>提供内容</th><th>票</th></tr></thead><tbody>' +
    roster.map(([id]) => '<tr data-pick="person" data-id="' + id + '"' + (id === selected ? ' class="is-on"' : '') + '><td>' +
      escape(nameOf(id)) + '</td><td>' + escape(people[id][1]) + '</td><td>' + escape(people[id][2]) + '</td><td>' +
      escape(offer[id]) + '</td><td>' + voteWord(id) + '</td></tr>').join('') +
    '</tbody></table><section class="overview-card person-card"><div class="head-row"><div><h2>' + escape(nameOf(selected)) +
    '</h2><p class="note">' + escape(people[selected][1]) + '</p></div><span class="pill wait">' + escape(people[selected][2]) +
    '</span></div><dl class="person-facts"><div><dt>参加条件</dt><dd>' + escape(personOffer[selected]) +
    '</dd></div><div><dt>活動</dt><dd>' + escape(personStory(selected)) + '</dd></div><div><dt>この議題の票</dt><dd>' +
    (selected === 'sato' && data.grant && !data.vote && visibleAt(data.grant) ? 'P-01 に1票' : voteWord(selected)) +
    '</dd></div></dl></section></div>';
}

function stepFigureHtml() {
  const steps = stageSteps();
  const names = ['現場検証','報告の確認','改善案の採用','試作案の投票','試作・共有','成果の確認'];
  const current = steps.findIndex(([, st]) => !['完了','確認済み','記録済み','採決済み','資料共有済み'].includes(st));
  const idx = current < 0 ? steps.length - 1 : current;
  return '<ol class="step-figure">' + steps.map(([, st], i) =>
    '<li class="' + (i < idx ? 'is-done' : '') + (i === idx ? ' is-current' : '') + '"><span class="step-mark">' + (i + 1) +
    '</span><span class="step-name">' + names[i] + '</span><span class="step-state">' + escape(st) + '</span></li>'
  ).join('') + '</ol>';
}

function stageSteps() {
  const report = data.reports.filter(visibleAt).at(-1);
  const decision = report && decisionFor(data, report.id);
  const approved = decision?.result === 'approve';
  const adopted = !!H.adoption(data) && visibleAt(H.adoption(data));
  const kitano = data.docs.some(d => d.by === 'kitano' && d.source.startsWith('post:') && visibleAt(d));
  const check = (data.checks || []).filter(visibleAt).at(-1);
  return [
    ['検証', report ? '完了' : '未着手'],
    ['確認', !report ? '未着手' : !decision ? '確認待ち' : decision.result === 'return' ? '差し戻し' : '確認済み'],
    ['改善案', adopted ? '記録済み' : approved ? '未記録' : '未着手'],
    ['投票', data.vote && visibleAt(data.vote) ? '採決済み' : (data.grant || data.agendaOpenedFrom) ? '投票受付中' : '準備中'],
    ['試作', kitano ? '資料共有済み' : '未共有'],
    ['成果確認', check ? (['悪化','判断できない'].includes(check.result) ? '再確認' : '記録済み') : '未確認']
  ];
}

function overviewNotice(r) {
  const alert = (title, detail, action) => '<div class="overview-alert"><strong>' + title + '</strong>' +
    (detail ? '<p>' + detail + '</p>' : '') + '</div>' + (action || '');
  if (r.report && !r.decision && visibleAt(r.report)) {
    return alert('検証報告が届いています', '担当：' + escape(nameOf(r.report.by)) + 'さん（' + escape(people[r.report.by][1]) + '）',
      forward('報告を確認する', reportRoute(r.report)));
  }
  if (r.canAdopt) return alert('改善案の採用を記録できます', '確認済みの報告について、次の試作課題を記録します。',
    forward('改善案の採用を記録する', reportRoute(r.report)));
  if (r.canGrant) return alert('投票権を付与できます', '改善案は記録済みです。佐藤さんの票はまだありません。',
    forward('投票権を付与する', reportRoute(r.report)));
  if (r.canCheck && !(data.checks || []).some(visibleAt)) return alert('試作後の使いやすさを記録できます', '投票した案の使い勝手を、現場で確認します。',
    forward('試作後の結果を記録する', 'check'));
  if ((data.checks || []).some(visibleAt)) return alert('試作後の確認を記録しました', '確定したポイントは、この記録では変わりません。', btn('開発状況を見る', 'trace', 'link'));
  if (data.vote && visibleAt(data.vote)) return alert('試作案の投票を受け付けました', '選択：' + escape(choices[data.vote.choice]), btn('投票の内容を見る', 'agenda', 'link'));
  if (data.grant && visibleAt(data.grant)) return alert('佐藤さんに、試作案で使える1票が付きました', '議題は、次に試す操作（P-01）です。', btn('投票の受付を見る', 'agenda', 'link'));
  if (H.adoption(data) && visibleAt(H.adoption(data))) return alert('改善案を記録しました', '投票権は、まだ付与していません。', btn('開発状況を見る', 'trace', 'link'));
  if (r.approved) return alert('検証報告を確認し、10ptを確定しました', '佐藤さん（' + escape(people.sato[1]) + '）', btn('検証報告を開く', reportRoute(r.report), 'link'));
  if (r.decision?.result === 'return') return alert('検証報告を差し戻しました', '修正を待っています。', btn('検証報告を開く', reportRoute(r.report), 'link'));
  return alert('現場の検証報告を待っています', '担当：佐藤さん（' + escape(people.sato[1]) + '）', btn('担当者・報告状況を確認する', 'people', 'link'));
}

function recentActivity() {
  const rows = timeline().filter(item => Date.parse(item.at) <= asOf).slice(-4).reverse();
  if (!rows.length) return '<p>まだ活動はありません。</p>';
  return '<ul class="activity-list">' + rows.map(item => {
    const body = '<span class="activity-mark" aria-hidden="true">' + escape(nameOf(item.by).slice(0, 1)) + '</span><span><strong>' +
      escape(nameOf(item.by)) + '</strong><small>' + escape(item.title) + '</small></span>';
    return item.route
      ? '<li><button type="button" class="activity-open" data-go="' + escape(item.route) + '">' + body + '</button></li>'
      : '<li>' + body + '</li>';
  }).join('') + '</ul>';
}

function overviewView(r) {
  const waiting = data.reports.filter(rep => visibleAt(rep) && !decisionFor(data, rep.id)).length;
  const voting = (data.grant && !data.vote) || data.agendaOpenedFrom ? 1 : 0;
  const figures = [
    ['参加企業・機関', '6', '組織'],
    ['活動報告', String(data.reports.filter(visibleAt).length), '件'],
    ['確認待ち', String(waiting), '件'],
    ['投票受付中', String(voting), '件']
  ];
  const ruleButton = r.report && ['tanaka','mori'].includes(person)
    ? btn('評価ルールを見る', 'trial', 'primary')
    : btn('貢献評価を見る', 'merit', 'primary');
  return '<header class="overview-head"><div><p class="overview-kicker">プロジェクト概要</p><h1>操作パネルの改良</h1></div>' +
    '<p class="overview-phase">' + escape(phaseShort()) + '</p></header>' +
    '<div class="overview-stats">' + figures.map(([k, n, unit]) =>
      '<div><span>' + k + '</span><strong>' + n + '<em>' + unit + '</em></strong></div>').join('') + '</div>' +
    '<section class="overview-card"><h2>開発工程</h2>' + stepFigureHtml() + '</section>' +
    '<div class="overview-split"><section class="overview-card"><h2>対応・確認事項</h2>' + overviewNotice(r) + '</section>' +
    '<section class="overview-card"><h2>最近の活動</h2>' + recentActivity() + '</section></div>' +
    '<section class="overview-next"><div><h2>貢献評価・長期成果の確認</h2><p>活動報告が承認されると、貢献実績と評価の根拠を確認できます。</p></div>' +
    ruleButton + '</section>';
}

function docView(r,id) {
  const doc = data.docs.find(item => item.id === id);
  if (!doc) return missing();
  return '<h1>' + escape(doc.name) + '</h1>' + section('資料の詳細',
    '<p class="meta">' + escape(doc.version) + ' ・ 共有者 ' + nameOf(doc.by) + ' ・ ' + date(doc.at) + '</p>' +
    (doc.note ? bodyText(doc.note) : '') + '<div class="row">' +
    (doc.file ? btn('添付を表示','preview:' + id) : '') +
    btn('元の' + kindLabel[doc.source.split(':')[0]],doc.source) + btn('資料を引用して相談','quote:doc:' + id) +
    '</div>') + '<div class="row">' + btn('資料一覧へ','docs') + btn('投票へ','agenda') + '</div>';
}

function postView(r,id) {
  const post = data.posts.find(item => item.id === id);
  if (!post) return missing();
  return '<h1>案件への投稿</h1>' + section(nameOf(post.by) + ' ・ ' + date(post.at),bodyText(post.text) + fileLink(post.doc)) +
    btn('ホームへ戻る','home','link');
}

function reportView(r,id) {
  const report = data.reports.find(item => item.id === id);
  if (!report) return missing();
  const decision = decisionFor(data,id);
  const latest = r.report?.id === id;
  const label = decision ? decision.result === 'approve' ? '田中さんが承認済み' : '田中さんから差し戻し' : '田中さんが確認中';
  const stateCls = decision ? (decision.result === 'approve' ? 'is-ok' : 'is-return') : 'is-wait';
  const thanks = data.thanks.filter(item => item.report === id && [item.to,item.by].includes(person));
  const onward = '<div class="report-actions">' +
    btn('報告を引用して相談する','quote:report:' + id,'link') +
    (report.by !== person && !data.thanks.some(t => t.by === person && t.to === report.by) ? btn('感謝を送る','thank:' + id,'link') : '') +
    (admin ? '' : btn('開発状況を見る','trace','link')) +
    btn('ホームへ戻る','home','link') + '</div>';
  return '<header class="page-head"><h1>検証結果の報告</h1><span class="state-tag ' + stateCls + '">' + label + '</span></header>' +
    '<p class="page-meta-line"><span>' + nameOf(report.by) + 'さん</span><span>' + date(report.at) + '</span><span>第' + report.revision + '版</span></p>' +
    (decision?.result === 'return' ? '<p class="return-reason">差し戻し理由：' + escape(decision.reason) + '</p>' : '') +
    '<section class="detail-block">' + bodyText(report.text) + citeCard(report.doc ? 'doc:' + report.doc : '') +
    (report.previous ? btn('前回提出した報告を見る','report:' + report.previous,'link') : '') + '</section>' +
    (decision?.result === 'approve' ? '<p class="ok-note"><span>確認の言葉</span>' + escape(decision.reason) + '<small>' + date(decision.at) + '</small></p>' : '') +
    (latest && r.canReport ? forward('修正して再提出する','write:report') : '') +
    (latest && r.canReview ? section('現場責任者の判断',decisionForm('review')) : '') +
    (latest&&r.canAdopt ? section('改善案の採用','<p>次の試作で検証する課題を決めます。投票権は別に付与します。</p>'+decisionForm('adopt')):'')+
    (latest&&H.adoption(data)?section('採用した改善案',bodyText(H.adoption(data).reason)+fileLink(H.adoption(data).doc)):'')+
    (latest && r.canGrant ? section('佐藤さんに投票権を付与','<p>次の試作案を選ぶ議題（P-01）だけに使える1票です。</p>'+decisionForm('grant')) : '') +
    (!admin && latest && ['mori','tanaka'].includes(person)?btn('条件を変えて試す','trial'):'')+
    (thanks.length ? section('この報告に届いた感謝',thanksList(thanks, false)) : '') + onward;
}

function decisionForm(action) {
  return '<form data-agenda="P-01" data-action="' + action + '">' + (action==='adopt'?docSelect('design','根拠にした設計資料','ito'):'')+'<label class="field">判断理由<textarea name="text" required maxlength="1200"></textarea></label>' +
    (action === 'review' ? '<div class="stack"><button class="primary" name="result" value="approve">報告を承認する（実績1件・10点）</button>' +
      '<button name="result" value="return">理由を添えて差し戻す</button></div>' :
      '<button class="primary">'+(action==='adopt'?'改善案の採用を記録する':'佐藤さんに1票を付与する')+'</button>') + '</form>';
}

function citeCard(ref) {
  if (!ref) return '';
  const [kind, id] = ref.split(':');
  if (kind === 'doc') {
    const doc = data.docs.find(item => item.id === id);
    if (!doc) return '';
    return '<button type="button" class="cite" data-go="doc:' + escape(id) + '"><small>' + (doc.file ? '添付ファイル' : '共有資料') +
      '</small><strong>' + escape(doc.name) + ' ' + escape(doc.version) + '</strong></button>';
  }
  if (kind === 'report') {
    const rep = data.reports.find(item => item.id === id);
    const title = rep ? rep.text.slice(0, 42) + (rep.text.length > 42 ? '…' : '') : '検証報告';
    return '<button type="button" class="cite" data-go="' + escape(ref) + '"><small>検証報告</small><strong>' + escape(title) + '</strong></button>';
  }
  const message = data.messages.find(item => item.id === id);
  if (!message) return '';
  return '<button type="button" class="cite" data-go="' + escape(ref) + '"><small>' + escape(honor(message.by)) + 'のメッセージ</small><strong>' +
    escape(message.text.slice(0, 42)) + (message.text.length > 42 ? '…' : '') + '</strong></button>';
}

function chatView(r,highlightId) {
  const messages = data.messages.filter(visibleAt);
  let lastDay = '';
  const rows = messages.map(item => {
    const day = new Date(item.at).toLocaleDateString('ja-JP', {month:'numeric', day:'numeric'});
    const chip = day === lastDay ? '' : '<li class="day-chip">' + escape(day) + '</li>';
    lastDay = day;
    const mine = item.by === person;
    return chip + '<li class="chat-row' + (mine ? ' is-self' : '') + '"><span class="ava" aria-hidden="true">' +
      escape(nameOf(item.by).slice(0, 1)) + '</span><div class="chat-stack"><article id="msg-' + item.id + '" class="chat-bubble' +
      (mine ? ' is-self' : '') + (highlightId === item.id ? ' quote' : '') + '"><small>' +
      (mine ? '自分（' + nameOf(item.by) + '）' : honor(item.by)) + ' ・ ' + date(item.at) + '</small>' +
      bodyText(item.text) + '</article>' + citeCard(item.ref) + citeCard(item.doc ? 'doc:' + item.doc : '') +
      '<button type="button" class="reply" data-go="quote:chat:' + escape(item.id) + '">返信</button></div></li>';
  }).join('');
  const quoted = context.quote ? '<div class="composer-cite"><p>返信先</p>' + citeCard(context.quote) + '</div>' : '';
  return '<div class="chat-screen"><header class="page-head"><div><h1>操作パネルの改良</h1><p class="page-meta-line">参加メンバー 6名</p></div></header>' +
    '<div class="chat-log">' + (messages.length ? '<ul class="chat-thread">' + rows + '</ul>' :
      '<p class="empty-note">まだ会話はありません。報告や資料を引用して送れます。</p>') + '</div>' +
    '<form class="chat-composer" data-action="chat">' + quoted +
    '<label class="chat-plus">＋<input class="sr-only" type="file" name="file" accept="image/*,application/pdf"></label>' +
    '<textarea name="text" required maxlength="1200" rows="1" placeholder="メッセージを入力"></textarea>' +
    '<button class="primary send" aria-label="送信">→</button><span id="filename" hidden></span>' +
    btn('添付を取り消す', 'clear-file').replace('type="button"', 'type="button" hidden id="clearAttachment"') +
    '</form></div>';
}

function opinionItems() {
  const openId = data.agendaOpenedFrom;
  return H.opinionsOf(data).filter(visibleAt).map(op => {
    const n = H.endorsementCount(data, op.id);
    const endorse = H.canEndorse(data, person, op.id)
      ? '<form data-action="endorse" data-opinion="' + escape(op.id) + '"><button class="endorse">議題にすることに賛同</button></form>'
      : '<p class="note">' + (op.by === person ? '自分の意見には賛同できません。' : '賛同済みです。') + '</p>';
    return {op, n, opened: openId === op.id, endorse};
  });
}
function opinionForm() {
  return '<form class="slim-form" data-action="opinion"><label class="field">意見を書く<textarea name="text" required maxlength="1200" rows="2" placeholder="検証や試作について共有したいことを書きます"></textarea></label><button class="endorse">意見を送る</button></form>';
}
const opinionShort = {
  'op-1': '間隔を優先して検証したい',
  'op-2': '反応を強める案も残したい',
  'op-3': '試作は報告のあとで決めたい',
  'op-4': '条件は手袋着用に揃える'
};
function agendaView(r) {
  return admin ? adminAgenda(r) : phoneAgenda(r);
}
function phoneAgenda(r) {
  const items = opinionItems();
  const open = !!(data.grant || data.agendaOpenedFrom || r.votes || r.vote);
  const tab = ui.ballot || (open ? 'inbox' : 'ideas');
  const source = data.grant?.report ?? (r.approved ? r.report?.id : null);
  const docId = data.vote?.doc ?? data.grant?.doc ?? H.adoption(data)?.doc ?? 'comparison-v2';
  const tabs = [['inbox','受付中'],['ideas','提案・意見'],['history','投票履歴']].map(([id, label]) =>
    '<button type="button" data-pick="ballot" data-tab="' + id + '"' + (tab === id ? ' aria-pressed="true"' : '') + '>' + label + '</button>').join('');
  const docBits = '<div class="row">' + fileLink(docId) + (source ? btn('元の検証報告を見る','report:' + source,'link') : '') + '</div>';
  const inbox = (r.votes ? '<p class="flow-tag">現在投票できる議題 1件</p>' : '<p class="kicker">P-01・' + (open ? '受付中' : '付与前') + '</p><h2>次に試す操作</h2>') +
    (r.votes || r.vote ? '<p class="page-meta-line">P-01 ・ 次に試す操作を選ぶ</p>' + docBits : '<p>A　' + choices[0] + '</p><p>B　' + choices[1] + '</p>') +
    (r.vote ? '<p>投票済み　' + choices[r.vote.choice] + ' ・ 1票使用</p><p class="note">' + date(r.vote.at) + '</p>' + docBits :
      r.votes ? '<form data-action="choose"><fieldset><legend>優先する案を選ぶ</legend>' +
        choices.map((choice, index) => '<label class="choice-card"><input type="radio" name="choice" value="' + index + '" required><span><strong>' +
          choice + '</strong><small>' + (index ? '押したときの反応を強くする' : '隣のボタンとの間隔を広くする') + '</small></span></label>').join('') +
        '</fieldset><p>使用する投票権 1票</p><button class="primary">この内容で投票する</button></form>' +
        '<button type="button" class="endorse" data-pick="ballot" data-tab="ideas">新しい改善案を提案する</button>' :
        '<p class="note">' + (open ? 'この議題に使える票はありません。' : '票は、報告の承認と、森さんの付与のあとで1票付きます。いま確定する票はありません。') + '</p>');
  const ideas = (items.length ? items.map(item => '<article class="opinion-card"><div class="line"><span>' + honor(item.op.by) + '・' + date(item.op.at) +
    '</span><span>賛同 ' + item.n + '/2</span></div>' + bodyText(item.op.text) + item.endorse + '</article>').join('') :
    '<p class="empty-note">まだ意見はありません。</p>') + opinionForm();
  const history = data.vote
    ? '<p>採決済み　' + choices[data.vote.choice] + ' ・ 1票</p>'
    : '<p>この案件の採決はまだありません。</p><p class="page-meta-line">チャットの合意は採決ではありません。</p>';
  const body = tab === 'ideas' ? ideas : tab === 'history' ? history : inbox;
  return '<header class="page-head"><h1>投票</h1></header><div class="seg" role="tablist">' + tabs + '</div><section class="ballot-card">' + body + '</section>';
}
function adminAgenda(r) {
  const items = opinionItems();
  const open = !!(data.grant || data.agendaOpenedFrom || r.votes || r.vote);
  const selected = ui.agenda;
  const status = data.vote ? '採決済み' : open ? '受付中' : '準備中';
  const side = (id, label, st) => '<button type="button" data-pick="agenda" data-id="' + id + '"' +
    (selected === id ? ' aria-pressed="true"' : '') + '><span>' + label + '<small>' + st + '</small></span></button>';
  const list = '<p class="side-label">議題</p>' + side('p01', 'P-01 次に試す操作', status) + side('p02', 'P-02 説明会の開催日', '未実施') +
    '<p class="side-label">議題になっていない意見</p>' + items.map(item => side(item.op.id, escape(opinionShort[item.op.id] || item.op.text.slice(0, 16)), '賛同 ' + item.n + '/2')).join('');
  const current = items.find(item => item.op.id === selected);
  let detail;
  if (current) {
    detail = '<div class="head-row"><h2>意見</h2><span class="pill wait">議題の前</span></div><p class="note">' +
      escape(honor(current.op.by)) + '・' + dayLabel(current.op.at) + '</p>' + bodyText(current.op.text) +
      '<p class="note">賛同 ' + current.n + '/2' + (current.opened ? '。議題になりました。' : '。議題ではありません。') + ' 賛同は投票ではありません。</p>' + current.endorse;
  } else if (selected === 'p02') {
    detail = '<div class="head-row"><h2>説明会の開催日</h2><span class="pill wait">未実施</span></div>' +
      '<p class="note">P-02は閲覧だけです。票は配っていません。青葉基金の説明会枠とは別の決定です。</p><h3>投票結果</h3><p class="note">開催日はまだ決まっていません。</p>';
  } else {
    const source = data.grant?.report ?? (r.approved ? r.report?.id : null);
    const rights = data.grant && !data.vote ? '佐藤さん 1票。ほかの参加者は0票です。' : (data.vote ? '佐藤さんが1票を使いました。' : '付与前です。佐藤さんを含め、この議題の票はまだありません。');
    detail = '<div class="head-row"><h2>次に試す操作</h2><span class="pill' + (open && !data.vote ? '' : ' wait') + '">' + status + '</span></div>' +
      '<div class="meta-pair"><div><span>議題</span><strong>P-01</strong></div><div><span>期間</span><strong>実演中</strong></div></div>' +
      '<p class="note">' + rights + '</p><div class="choice-mini"><div>ボタンの間隔を広げる<span class="diagram" aria-hidden="true"><i></i><b>↔</b><i></i></span></div>' +
      '<div>押したときの反応を強める<span class="diagram press" aria-hidden="true"><i></i><i></i></span></div></div>' +
      (items.length ? '<h3>関連する改善提案</h3><div class="line-rows">' + items.slice(0, 2).map(item =>
        '<div><span>' + escape(opinionShort[item.op.id] || item.op.text.slice(0, 16)) + '</span><span>賛同 ' + item.n + '/2</span></div>').join('') + '</div>' : '') +
      '<h3>投票結果</h3>' + (data.vote ? '<p class="note">結果：' + choices[data.vote.choice] + ' ・ 1票</p>' :
        '<p class="note">まだ投票がありません。</p><p class="fine">確定したあとで、選択と使用した票を公開します。</p>') +
      '<div class="row">' + fileLink(data.vote?.doc ?? data.grant?.doc ?? 'comparison-v2') +
      (source ? btn('元の検証報告を見る','report:' + source,'link') : '') + '</div>' +
      (r.votes ? '<form data-action="choose"><fieldset><legend>優先する案を選ぶ</legend>' +
        choices.map((choice, index) => '<label class="choice-card"><input type="radio" name="choice" value="' + index + '" required><span>' + choice + '</span></label>').join('') +
        '</fieldset><button class="primary">この内容で投票する</button></form>' : '');
  }
  return '<header class="page-head"><h1>投票</h1><span class="page-aside">開票は確定後</span></header><div class="work-split"><div class="side-list">' + list +
    '</div><section class="overview-card">' + detail + '</section></div>' + opinionForm();
}

function confirmView(r,id) {
  if (!r.votes || !Object.hasOwn(choices,id)) return agendaView(r);
  return '<header class="page-head"><h1>投票の内容を確認する</h1></header><section class="ballot-card"><h2>次に試す操作を選ぶ</h2>' +
    '<p>議題：P-01</p><p>選択：<strong>' + choices[id] + '</strong></p><p>使う票：1票</p>' +
    '<form data-action="vote" data-agenda="P-01" data-choice="' + id + '"><button class="primary">投票を確定する</button></form></section>' +
    btn('修正する','agenda');
}

function thanksList(items, showSource = true) {
  return list(items.map(item => '<small>' + nameOf(item.by) + ' → ' + nameOf(item.to) + ' ・ ' +
    date(item.at) + '</small>' + bodyText(item.text) +
    (showSource ? btn('元の検証報告を見る','report:' + item.report,'link') : '')),'感謝の履歴はまだありません。');
}

function meView(r) {
  const profile = people[person];
  const stats = H.evaluate(data, asOf, 100);
  const points = person !== 'sato' ? '対象外' : (stats.approved ? stats.confirmed + 'pt' : '未確定');
  const contrib = person !== 'sato' ? '対象外' : (stats.approved ? '1件' : '未提出');
  const ballots = r.votes ? '1件' : '0件';
  const thanks = data.thanks.filter(item => item.to === person || item.by === person);
  const docs = data.docs.filter(item => item.by === person && visibleAt(item)).length;
  const outcome = (data.checks || []).filter(visibleAt).at(-1);
  const recent = outcome ? outcome.result : '試作後の成果は未確認';
  const row = (label, value, route) => '<button type="button" class="me-row" data-go="' + route + '"><span>' + label + '</span><strong>' + value + '</strong></button>';
  return '<header class="page-head"><h1>マイページ</h1></header>' +
    '<div class="me-profile"><span class="home-avatar" aria-hidden="true">' + escape(profile[0].slice(0, 1)) + '</span>' +
    '<div><p class="home-name">' + escape(honor(person)) + '</p><p class="home-role">' + escape(profile[1]) + '・' + escape(profile[2]) + '</p></div></div>' +
    '<section class="me-hero"><p>獲得ポイント</p><strong>' + escape(points) + '</strong>' +
    '<div class="me-hero-split"><span>貢献実績　' + escape(contrib) + '</span><span>投票できる議題　' + ballots + '</span></div>' +
    '<button type="button" class="me-open" data-go="merit">ポイントの内訳を見る</button></section>' +
    '<div class="me-rows">' + row('貢献実績', contrib, 'merit') + row('投票履歴', r.vote ? '投票済み' : ballots, 'agenda') +
    '<details class="me-fold"><summary><span>感謝のメッセージ</span><strong>' + (thanks.length ? thanks.length + '件' : 'まだ届いていません') + '</strong></summary>' +
    thanksList(thanks) + '</details>' + row('参加条件', 'ポイントと票は別', 'pact') + row('共有した資料', docs + '件', 'docs') +
    (person === 'aoba' ? row('説明会', r.canBook ? '残り1枠' : '残り0枠', 'booking') : '') + '</div>' +
    '<button type="button" class="me-row" data-go="trace"><span>最近の評価</span><strong>' + escape(recent) + '</strong></button>' +
    (r.grant ? section('付与の理由', bodyText(r.grant.reason) + btn('元の活動を見る', 'report:' + r.grant.report, 'link')) : '');
}

function bookingView(r) {
  if (person !== 'aoba') return missing();
  return '<h1>試作結果の説明会</h1>' + section(r.canBook ? '説明会に使える1枠' : '申込済み',
    '<p>森さんが'+date(data.funding.at)+'に試作費の支援を確認し、説明会の参加枠を付与しました。P-01の議決権は0票です。</p>' +
    (r.canBook ? '<form data-action="book"><button class="primary">1枠を使って申し込む</button></form>' :
      '<p class="meta">青葉基金 ・ 1枠使用 ・ 残り0枠 ・ ' + date(data.booking.at) + '</p>')) + btn('ホームへ戻る','home','link');
}

function demoView() {
  const links = stageMode
    ? '<a href="/">参加者のみ</a>　<a href="/admin">管理のみ</a>　<a href="/stage">体験に戻る</a>'
    : (admin?'<a href="/">参加者の画面を開く</a>　<a href="?sample">従来の状態見本を開く</a>':'<a href="/admin">管理画面を開く</a>　<a href="/stage">体験（左右同時）</a>');
  return '<h1>デモ設定</h1>'+section('画面を切り替える',links) + section('発表者用・人物切替',
    '<label class="field">操作する人物<select id="person">' +
    Object.entries(people).map(([id,profile]) => '<option value="' + id + '"' + (person === id ? ' selected' : '') + '>' +
      profile[0] + ' ／ ' + profile[2] + '</option>').join('') + '</select></label>') +
    section('デモデータ','<p>この案件の投稿・履歴・添付を消去します。管理画面と参加者画面の両方に反映されます。</p>' +
      btn('デモを初期化する','reset'));
}

function missing() {
  return '<h1>参照先を開けません</h1>' + btn('ホームへ戻る','home','link');
}

const writeTypes = {
  post:['案件に投稿する','案件の関係者全員に共有','投稿する'],
  report:['活動を報告する','提出先：操作パネルの改良 ／ 確認者：田中さん','田中さんに提出する'],
  share:['資料を共有する','案件の関係者全員に共有','資料を共有する'],
  chat:['メッセージを書く','案件の関係者全員が閲覧','メッセージを送る'],
  thank:['感謝を送る','元の報告と一緒に記録','お礼を送る']
};
let context = {};

function writeView(r,type) {
  if (!Object.hasOwn(writeTypes,type) || (type === 'report' && !r.canReport)) return missing();
  const [title,destination,send] = writeTypes[type];
  const isRevision = type === 'report' && r.report;
  const existing = isRevision && data.docs.find(item => item.id === r.report.doc);
  const source = data.reports.find(item => item.id === context.thanksReport);
  const tip = type === 'thank' && source ? nameOf(source.by) + 'さんへ ／ ' : '';
  const reportTitle = type === 'report' ? (isRevision ? '検証報告を修正する' : '検証結果を報告する') : title;
  const reportSend = type === 'report' ? (isRevision ? '修正して再提出する' : '検証結果を提出する') : send;
  return '<header class="page-head"><h1>' + reportTitle + '</h1></header><p class="page-meta-line">' + tip + destination + '</p>' +
    (isRevision ? '<p class="return-reason">差し戻し理由：' + escape(r.decision.reason) + '</p>' : '') +
    (type === 'chat' && context.quote ? '<div class="composer-cite"><p>返信先</p>' + citeCard(context.quote) + '</div>' : '') +
    '<form class="compose-form" data-action="' + type + '">' +
    (type === 'share' ? '<label class="field">資料名<input type="text" name="title" required maxlength="80"></label>' : '') +
    '<label class="field">' + (type === 'share' ? '資料の説明' : type==='report'?'検証した内容と結果':type==='thank'?'お礼の言葉':'本文') + '<textarea name="text" maxlength="2000"' +
    (type === 'share' ? '' : ' required') + '>' + (isRevision ? escape(r.report.text) : '') + '</textarea></label>' +
    (type === 'thank' ? '' :
      '<div class="filebox"><label class="field">画像またはPDFを添付<input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,application/pdf"' +
      (type === 'share' ? ' required' : '') + '></label><small>1ファイル・最大750 KB</small><div class="row"><span id="filename">' +
      (existing ? '引き継ぐ添付 ' + escape(existing.name) : '') + '</span><button type="button" id="clearAttachment" data-go="clear-file"' +
      (existing ? '' : ' hidden') + '>添付を取り消す</button></div>' +
      '<label class="field">資料の版<input type="text" name="version" value="v1" maxlength="24"></label></div>') +
    '<button class="primary">' + reportSend + '</button></form>' + btn('入力をやめる',context.back || 'home');
}

function chooseCreate() {
  const r = rights(data,person);
  menu.innerHTML = '<h2>操作パネルの改良に作成</h2><div class="stack">' +
    btn('投稿する','write:post') + (r.canReport ? btn('活動を報告する','write:report') :
      '<p class="meta">' + (person === 'sato' ? '提出済みの報告は案件から確認できます。' : '活動報告は佐藤さんが提出します。') + '</p>') +
    btn('資料を共有する','write:share') + '<form method="dialog"><button>閉じる</button></form></div>';
  menu.showModal();
}

function showAttachment(id) {
  const doc = data.docs.find(item => item.id === id);
  if (!doc?.file) return;
  const [prefix,encoded] = doc.file.url.split(',');
  const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
  previewUrl = URL.createObjectURL(new Blob([bytes],{type:prefix.split(';')[0].slice(5)}));
  preview.innerHTML = '<h2>' + escape(doc.name) + '</h2>' +
    (doc.file.type === 'application/pdf' ? '<iframe title="PDF資料" src="' + previewUrl + '"></iframe>' :
      '<img alt="' + escape(doc.file.name) + '" src="' + previewUrl + '">') +
    '<div class="row">' + (doc.file.type === 'application/pdf' ?
      '<a href="' + previewUrl + '" target="_blank" rel="noopener">PDFを別タブで開く</a>' : '') +
    '<a href="' + previewUrl + '" download="' + escape(doc.file.name) + '">添付をダウンロード</a>' +
    '<form method="dialog"><button>閉じる</button></form></div>';
  preview.showModal();
}

function startWriting(type,extras = {}) {
  context = {back:page, ...extras};
  openPage('write:' + type);
}

const lock = task => navigator.locks ? navigator.locks.request(key,task) : Promise.resolve().then(task);

root.addEventListener('click',async event => {
  if(!root.contains(event.target)) return;
  const picked = event.target.closest('[data-pick]');
  if (picked && !event.target.closest('[data-go]')) {
    if (busy) return;
    const kind = picked.dataset.pick;
    if (kind === 'step') ui.step = Number(picked.dataset.index);
    if (kind === 'person') ui.person = picked.dataset.id;
    if (kind === 'agenda') ui.agenda = picked.dataset.id;
    if (kind === 'ballot') ui.ballot = picked.dataset.tab;
    render(false);
    return;
  }
  const control = event.target.closest('[data-go]');
  if (!control || busy) return;
  const route = control.dataset.go;
  status.classList.remove('error');
  status.textContent = '';
  if (route === 'add') return chooseCreate();
  if (route === 'progress') return openPage('trace');
  if (route.startsWith('preview:')) return showAttachment(route.slice(8));
  if (route.startsWith('quote:')) {
    context = {back:'chat', quote:route.slice(6)};
    return openPage('chat');
  }
  if (route.startsWith('thank:')) return startWriting('thank',{thanksReport:route.slice(6)});
  if (route.startsWith('write:')) return startWriting(route.slice(6));
  if (route === 'clear-file') {
    context.dropFile = true;
    screen.querySelector('[name=file]').value = '';
    screen.querySelector('#filename').textContent = '';
    control.hidden = true;
    screen.querySelector('[name=file]').focus();
    return;
  }
  if (route === 'reset') {
    if (!window.confirm('この案件で追加した投稿や添付、判断の履歴を消去し、両画面を初期状態に戻しますか？')) return;
    try {
      await lock(() => { localStorage.removeItem(key); data = seed(); });
      person = admin?'tanaka':'sato';
      context = {};
      status.textContent = '初期状態に戻しました。';
      notifyPeers();
      openPage('home');
    } catch { status.textContent = '初期化できませんでした。'; }
    return;
  }
  openPage(route);
  if (route.startsWith('chat:')) {
    document.getElementById('msg-' + route.slice(5))?.scrollIntoView({block:'nearest'});
  }
});

preview.addEventListener('close',() => {
  preview.replaceChildren();
  URL.revokeObjectURL(previewUrl);
});

root.addEventListener('change',event => {
  if(!root.contains(event.target)) return;
  if (event.target.id === 'person' || event.target === staffEl || event.target.id === 'staff') {
    if(busy){event.target.value=person;return;}
    const next = event.target.value;
    if (!Object.hasOwn(people,next)) return;
    try { data = read(); } catch { status.textContent = '保存データを読み込めませんでした。'; }
    person = next;context={};status.textContent='';
    emphasize = Boolean(rights(data,person).votes);
    openPage('home');
  }
  if (event.target.name === 'file') {
    const file = event.target.files[0];
    if (!file) return;
    screen.querySelector('#filename').textContent = file.name;
    screen.querySelector('#clearAttachment').hidden = false;
  }
});

const accepted = new Set(['image/png','image/jpeg','image/webp','image/gif','image/avif','application/pdf']);
function readFile(file) {
  if (!file?.size) return Promise.resolve(null);
  if (!accepted.has(file.type) || file.size > 750000) throw new Error('750 KB以下のPNG、JPEG、WebP、GIF、AVIF、PDFを選んでください。');
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({name:file.name,type:file.type,url:reader.result});
    reader.onerror = () => reject(new Error('添付を読み込めませんでした。'));
    reader.readAsDataURL(file);
  });
}

function requireState(condition,message = '状態が変わりました。最新の画面で操作し直してください。') {
  if (!condition) throw new Error(message);
}

function saveAction(state,action,values) {
  const {text,title,version,file,result,choice,expectedReport} = values;
  const r = rights(state,person);
  const at = now();
  const by = person;
  const base = {at,by,rule:'v0.2'};
  requireState(['adopt','grant','check','review','report','post','share','chat','thank','book','vote','opinion','endorse'].includes(action));
  if (action === 'opinion') {
    requireState(!!text);
    requireState(!!H.addOpinion(state, by, text, at));
    return ['agenda','意見を送りました。'];
  }
  if (action === 'endorse') {
    requireState(H.endorse(state, by, values.opinionId, at),'賛同できないか、すでに賛同済みです。');
    const opened = state.agendaOpenedFrom === values.opinionId;
    return ['agenda', opened ? '意見が議題になりました。' : '賛同を記録しました。'];
  }
  if(['adopt','grant','check'].includes(action)){
    requireState(H.decide(state,person,action,values,at),'確認内容が重複しているか、条件が変わりました。日付・資料と最新の履歴をご確認ください。');
    return action==='check'?['trace','試作後の確認結果を記録しました。']:
      [reportRoute(r.report),action==='adopt'?'採用を記録しました。まだ投票権は付与されていません。':'佐藤さんに1票を付与しました。'];
  }
  if (action === 'review') {
    requireState(r.canReview && text && r.report.by!==person && r.report.id === expectedReport && ['approve','return'].includes(result));
    state.decisions.push({...base,report:r.report.id,result,reason:text});
    return [reportRoute(r.report),result === 'approve' ? '承認を記録しました。' : '差し戻しを記録しました。'];
  }

  if (action === 'vote') {
    requireState(r.votes && values.agenda==='P-01' && ['0','1'].includes(choice));
    state.vote = {...base,agenda:'P-01',choice,used:1,doc:state.grant.doc,report:state.grant.report};
    return ['agenda','投票を記録しました。'];
  }
  if (action === 'book') {
    requireState(r.canBook);
    state.booking = {...base,slots:1};
    return ['booking','説明会の申し込みを記録しました。'];
  }
  if (action === 'thank') {
    const report = state.reports.find(item => item.id === context.thanksReport);
    requireState(text&&report && report.by !== by&&!state.thanks.some(t=>t.by===by&&t.to===report.by),'この活動にはすでにお礼を送っています。');
    state.thanks.push({...base,to:report.by,report:report.id,text});
    return [reportRoute(report),'感謝を送りました。'];
  }
  if (action === 'report') requireState(r.canReport && (r.report?.id ?? null) === expectedReport);
  if (action === 'share') requireState(file && title,'資料名と添付を指定してください。');
  const kind = action === 'share' ? 'post' : action;
  const id = kind + '-' + (++state.sequence);
  const route = kind + ':' + id;
  let doc = null;
  if (file) {
    doc = 'doc-' + state.sequence;
    state.docs.push({...base,id:doc,name:title || file.name,version:version || 'v1',source:route,file});
  } else if (kind === 'report' && !context.dropFile) {
    doc = r.report?.doc ?? null;
  }
  const record = {...base,id,text,doc};
  if(kind==='post'||kind==='chat'){
    const source=kind==='chat'?state.messages:state.posts;
    const same=source.find(x=>x.by===by&&x.text.trim()===text.trim()&&(kind!=='chat'||(x.ref??null)===(context.quote??null))&&
      (!file?!x.doc:state.docs.some(d=>d.id===x.doc&&d.file?.url===file.url&&d.name===(title||file.name)&&d.version===(version||'v1'))));
    requireState(!same,'同じ内容をすでに共有しています。前の投稿やメッセージをご確認ください。');
  }
  if(kind==='report')requireState(text&&(!state.reports.length||r.decision?.result==='return'));
  if (kind === 'report') {
    state.reports.push({...record,revision:(r.report?.revision ?? 0) + 1,previous:r.report?.id ?? null});
    return [route,'提出しました。田中さんが確認中です。'];
  }
  if (kind === 'chat') {
    if (context.quote) {
      const [refKind,refId] = context.quote.split(':');
      const records = {doc:state.docs,report:state.reports,chat:state.messages};
      requireState(records[refKind]?.some(item => item.id === refId),'引用先が見つかりません。');
    }
    state.messages.push({...record,ref:context.quote ?? null});
    return ['chat','メッセージを送りました。'];
  }
  state.posts.push(record);
  return [route,action === 'share' ? '資料を共有しました。' : '案件に投稿しました。'];
}

screen.addEventListener('submit',async event => {
  event.preventDefault();
  if (busy) return;
  const form = event.target;
  const action = form.dataset.action;
  const values = new FormData(form,event.submitter);
  if (action === 'trial')return;
  if (action === 'choose') return openPage('confirm:' + values.get('choice'));
  const text = String(values.get('text') ?? '').trim();
  if (form.querySelector('textarea[required]') && !text) {
    status.classList.add('error');status.textContent = '空白以外の文字を入力してください。';status.scrollIntoView();
    return;
  }
  busy = true;
  const buttons = [...form.querySelectorAll('button')];
  buttons.forEach(button => { button.disabled = true; });
  try {
    const expectedReport = form.dataset.report||null;
    const sender=person;
    const file = await readFile(values.get('file'));
    const settings = {
      text,file,expectedReport,agenda:form.dataset.agenda,design:values.get('design'),proof:values.get('proof'),
      prototypeDesign:values.get('prototypeDesign'),observed:values.get('observed'),other:values.has('other'),previous:form.dataset.previous,
      title:String(values.get('title') ?? '').trim(),
      version:String(values.get('version') ?? '').trim(),
      result:values.get('result'),choice:form.dataset.choice,
      opinionId:form.dataset.opinion || null
    };
    const [route,message] = await lock(() => {
      let outcome;
      mutate(state => { requireState(sender===person); outcome = saveAction(state,action,settings); });
      return outcome;
    });
    if (action === 'chat') context.quote = null;
    status.classList.remove('error');status.textContent = message;
    openPage(route);
  } catch (error) {
    status.classList.add('error');
    status.textContent = error.name === 'QuotaExceededError'
      ? '保存容量を使い切りました。小さいファイルでやり直してください。'
      : error instanceof SyntaxError?'保存内容を読み込めません。別のタブで状態をご確認ください。':error.message;
  } finally {
    busy = false;
    buttons.forEach(button => { button.disabled = false; });
    if(status.classList.contains('error'))status.scrollIntoView();
  }
});

if(useHistory)window.addEventListener('popstate',e=>{
  if(menu.open)menu.close();
  if(preview.open)preview.close();
  data=read();
  page=e.state?.person===person?e.state.route:'home';
  status.textContent='';
  render(true);
});
window.addEventListener('pageshow',event => {
  if (!event.persisted) return;
  data = read();
  render();
});
function docSelect(name,title,owner){
  const docs=data.docs.filter(d=>d.by===owner&&d.source.startsWith('post:'));
  return `<label class="field">${title}<select name="${name}" required>${docs.map(d=>`<option value="${escape(d.id)}">${escape(d.name)} ・ ${escape(d.version)}</option>`).join('')}</select></label>`;
}
function adminView(){
  if(staffEl){
    staffEl.innerHTML=Object.entries(people).map(([id,p])=>`<option value="${id}" ${person===id?'selected':''}>${p[0]} ／ ${p[2]}</option>`).join('');
  }
  if(!recordEl) return;
  if(page.split(':')[0]==='trial') return;
  recordEl.replaceChildren();
}

function timeline(){
  const rows=[];
  const add=(item,title,detail,route)=>{if(item)rows.push({at:item.at,by:item.by,title,detail,route})};
  add(data.funding,'青葉基金の試作費支援を確認','説明会に参加できる1枠を付与');
  for(const r of data.reports)add(r,'検証報告 第'+r.revision+'版',r.text,reportRoute(r));
  for(const d of data.decisions)add(d,d.result==='approve'?'報告を承認 ・ 10点を付与':'報告を差し戻し',d.reason,'report:'+d.report);
  for(const d of data.docs.filter(x=>['kitano','ito'].includes(x.by)&&x.source.startsWith('post:')))add(d,d.by==='ito'?'設計資料の共有':'試作資料の共有',d.name+' ・ '+d.version,'doc:'+d.id);
  for(const t of data.thanks)add(t,'佐藤さんに感謝を送付',t.text,'report:'+t.report);
  const adopted=H.adoption(data);
  if(adopted)add(adopted,'改善案を採用',adopted.reason,'doc:'+adopted.doc);
  if(data.grant)add(data.grant,'佐藤さんに1票を付与',data.grant.reason,'agenda');
  if(data.vote)add(data.vote,'優先する試作案に投票',choices[data.vote.choice],'agenda');
  if(data.booking)add(data.booking,'説明会に申込み','参加枠を1枠使用');
  for(const c of data.checks||[])add(c,c.previous?'確認結果の更新':'試作後の確認',c.observed+'　'+c.result+' ／ '+c.reason,'doc:'+c.doc);
  return rows.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
}

function relatedHtml(step) {
  const preferred = ['glove-notes','check-procedure','comparison-v2','button-spec-v1','panel-layout-v1'];
  const docs = data.docs.filter(visibleAt).slice().sort((a, b) => {
    const ai = preferred.indexOf(a.id), bi = preferred.indexOf(b.id);
    if (step === 0 && ai >= 0 && bi >= 0) return preferred.indexOf(a.id) - preferred.indexOf(b.id);
    return Date.parse(b.at) - Date.parse(a.at);
  });
  const shown = (step === 0 ? docs.filter(d => preferred.includes(d.id)) : docs).slice(0, 4);
  const rows = [];
  for (const rep of data.reports.filter(visibleAt)) {
    const title = rep.text.slice(0, 48) + (rep.text.length > 48 ? '…' : '');
    rows.push('<li><button type="button" class="doc-row" data-go="report:' + escape(rep.id) + '"><small>検証報告</small><strong>' +
      escape(title) + '</strong><small>' + escape(honor(rep.by)) + '・' + dayLabel(rep.at) + '</small></button></li>');
  }
  for (const doc of shown) {
    rows.push('<li><button type="button" class="doc-row" data-go="doc:' + escape(doc.id) + '"><small>' + (doc.file ? '添付ファイル' : '共有資料') +
      '</small><strong>' + escape(doc.name) + ' ' + escape(doc.version) + '</strong><small>' + escape(honor(doc.by)) + '・' + dayLabel(doc.at) + '</small></button></li>');
  }
  if (!rows.length) return '<p class="note">' + escape(flowMissing[step] || '関連する資料はまだありません。') + '</p>';
  return '<ul class="doc-list">' + rows.join('') + '</ul>';
}
function stepSentence(step, idx) {
  if (step === 0) {
    const rep = data.reports.filter(visibleAt).at(-1);
    if (rep) return rep.text;
  }
  if (step === 1) {
    const decision = data.decisions.filter(visibleAt).at(-1);
    if (decision) return (decision.result === 'approve' ? '承認しました。' : '差し戻しました。') + decision.reason;
  }
  if (step === 2) {
    const adopted = H.adoption(data);
    if (adopted && visibleAt(adopted)) return adopted.reason;
  }
  if (step === 3 && data.vote && visibleAt(data.vote)) return choices[data.vote.choice] + 'に1票を使いました。';
  if (step === 5) {
    const check = (data.checks || []).filter(visibleAt).at(-1);
    if (check) return check.reason;
  }
  return step > idx ? flowMissing[step] : flowCopy[step];
}
function checkBlockHtml() {
  const c = (data.checks || []).filter(visibleAt).at(-1);
  if (!c) return '';
  return section('試作後の確認結果', '<h3>' + escape(c.result) + (c.other || ['判断できない','悪化'].includes(c.result) ? ' ・ 再確認が必要です' : '') + '</h3>' +
    '<p class="page-meta-line">確認日 ' + escape(c.observed) + ' ／ ' + honor(c.by) + '</p>' +
    bodyText(c.reason) + (c.other ? '<p>ほかの要因も考えられます。</p>' : '') +
    '<p>試作した案　' + choices[c.choice] + '</p><div class="stack">' + btn('元の検証報告を開く', 'report:' + c.report) +
    '<b>採用の根拠</b>' + fileLink(c.design) + '<b>試作に使った設計と試作資料</b>' + fileLink(c.prototypeDesign || c.design) +
    fileLink(c.proof) + '<b>検証資料</b>' + fileLink(c.doc) + '</div>');
}
function traceView(r) {
  const steps = stageSteps();
  const idx = flowIndex();
  const selected = Number.isInteger(ui.step) ? ui.step : idx;
  if (admin) {
    const action = selected === idx ? stepAction(r, selected) : null;
    const state = stepLabel(steps[selected][1], selected, idx);
    const list = steps.map(([, st], i) => '<button type="button" data-pick="step" data-index="' + i + '"' +
      (i === selected ? ' aria-pressed="true"' : '') + '><span class="num' + (i === idx ? ' on' : '') + '">' + (i + 1) +
      '</span><span>' + flowNames[i] + '<small>' + escape(stepLabel(st, i, idx)) + '</small></span></button>').join('');
    return '<header class="page-head"><h1>開発状況</h1><span class="page-aside">操作パネルの改良</span></header><div class="work-split"><div class="side-list">' + list +
      '</div><section class="overview-card"><div class="head-row"><h2>' + flowNames[selected] + '</h2><span class="pill' +
      (selected === idx ? '' : ' wait') + '">' + escape(state) + '</span></div>' +
      '<p class="step-lead">' + escape(stepSentence(selected, idx)) + '</p>' +
      '<div class="meta-pair"><div><span>担当</span><strong>' +
      flowOwners[selected] + '</strong></div><div><span>状態</span><strong>' + escape(state) + '</strong></div></div>' +
      (selected === 5 ? checkBlockHtml() : '') +
      (action ? forward(action[0], action[1]) : '') +
      '<h3 class="materials-title">関連する資料</h3>' + relatedHtml(selected) + '</section></div>';
  }
  const action = stepAction(r, idx);
  const events = data.docs.filter(visibleAt).slice().sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 3);
  const rows = steps.map(([, st], i) => {
    if (i === idx) return '';
    const label = '<span>' + flowNames[i] + '</span><small>' + escape(stepLabel(st, i, idx)) + '</small>';
    return i < idx
      ? '<button type="button" class="flow-step" data-pick="step" data-index="' + i + '">' + label + '</button>'
      : '<div class="flow-step is-future">' + label + '</div>';
  }).join('');
  const phoneSelected = Number.isInteger(ui.step) && ui.step !== idx ? ui.step : idx;
  const shown = phoneSelected;
  return '<header class="page-head"><h1>開発状況</h1></header><section class="flow-card"><p class="flow-kicker">操作パネルの改良</p>' +
    '<h2>開発工程 ' + (idx + 1) + '/6</h2><div class="flow-bar" aria-hidden="true"><span style="width:' + Math.round((idx + 1) / 6 * 100) + '%"></span></div>' +
    '<div class="flow-now"><p class="flow-tag">' + escape(stepLabel(steps[shown][1], shown, idx)) + '</p><h3>' + flowNames[shown] +
    '</h3><p class="step-lead">' + escape(stepSentence(shown, idx)) + '</p><p class="note">担当：' + flowOwners[shown] + '</p>' +
    (shown === idx && action ? forward(action[0], action[1]) : '') + '</div>' + rows + '</section>' +
    (shown === 5 ? checkBlockHtml() : '') +
    '<h2>最近の記録</h2>' + (events.length ? '<ul class="activity-list">' + events.map(doc =>
      '<li><button type="button" class="activity-open" data-go="doc:' + escape(doc.id) + '"><span><strong>' +
      escape(doc.name) + ' ' + escape(doc.version) + '</strong><small>' + escape(honor(doc.by)) + '・' + date(doc.at) +
      '</small></span></button></li>').join('') + '</ul>' : '<p class="empty-note">まだ記録はありません。</p>');
}

function checkView(r){
  if(!r.canCheck)return missing();
  const previous=data.checks?.at(-1);
  const ready=data.docs.some(d=>d.by==='kitano'&&d.source.startsWith('post:'));
  return '<h1>試作後の使いやすさ</h1>'+section('確認する試作案',bodyText(choices[data.vote.choice])+fileLink(data.grant.doc))+
    (ready?`<form class="panel stack" data-action="check" data-previous="${previous?.id||''}">
    ${docSelect('prototypeDesign','試作に使った設計資料','ito')}
    ${docSelect('proof','北野製作所の試作資料','kitano')}
    <label>結果を確認した日<input type="date" name="observed" required min="${H.day(data.vote.at)}" max="${H.day(now())}" value="${H.day(now())}"></label>
    <label>以前と比べた使いやすさ<select required name="result"><option value="">選んでください</option>${H.results.map(t=>'<option>'+t+'</option>').join('')}</select></label>
    <label><input name="other" type="checkbox"> 設計変更以外の影響も考えられる</label>
    <label>確認した内容と判断の理由<textarea name="text" required maxlength="1200"></textarea></label>
    <label>確認資料（画像またはPDF、750 KBまで）<input type="file" name="file" accept="image/*,application/pdf" required></label>
    <div id="filename"></div>${btn('添付を取り消す','clear-file').replace('type="button"','type="button" hidden id="clearAttachment"')}
    <p>結果は案件に1件として記録します。佐藤さんの確定済みの点数は変わりません。</p>
    <button class="primary">${previous?'前の記録を残して追記する':'確認結果を記録する'}</button></form>`:
    '<p>北野製作所から試作資料が届くと、確認結果を記録できます。</p>'+btn('資料を見る','docs'))+btn('開発状況に戻る','trace');
}

function trialView(r){
  if(!['mori','tanaka'].includes(person))return missing();
  const stats = H.evaluate(data, asOf, 100);
  const nowRule = stats.approved
    ? '<div><span>いまの割合</span><strong>100%</strong></div><div><span>確定</span><strong>' + stats.confirmed + 'pt</strong></div><div><span>承認時</span><strong>' + stats.initial + 'pt</strong></div><div><span>成果確認時</span><strong>' + (stats.confirmed - stats.initial) + 'pt</strong></div><div><span>保留</span><strong>' + stats.pending + 'pt</strong></div><div><span>成果</span><strong>' + escape(stats.actual) + '</strong></div>'
    : '<div><span>付与</span><strong>なし</strong></div><div><span>未確認</span><strong>0ptにしない</strong></div>';
  return '<header class="page-head"><h1>評価ルール</h1><span class="page-aside">保存されない試算</span></header>'+
    '<div class="rules-layout"><section class="overview-card"><h2>いまの規則</h2><div class="line-rows"><div><span>承認1件</span><strong>最大 10pt</strong></div>'+nowRule+'<div><span>感謝・票・説明会枠</span><strong>点数と別</strong></div></div><p class="note">確定した10ptは、あとの試算で減らしません。</p></section>'+
    '<form class="compose-form stack" data-action="trial" id="trial">'+
    '<h2>変える条件</h2>'+
    `<label>基準日<input type="date" name="day" value="${H.day(now())}" max="${H.day(now())}"></label>
    <label>比較する時点<select name="moment"></select></label>
    <label class="ratio-field">承認時に確定する割合<output id="ratioValue">60%</output>
    <input name="ratio" type="range" min="0" max="100" value="60"></label>
    <label>試作後の結果<select name="scenario">${['記録どおり','未確認',...H.results].map(t=>'<option>'+t+'</option>').join('')}</select></label>
    <p class="note">成果の仮定は未確定です。採用前は、改善や変化なしを選べません。この操作は保存されません。</p></form>
    <div id="estimate" aria-live="polite"></div></div>`+
    '<div class="ai-bar"><p>活動時の評価と、その後に確認された成果を比較します。</p><details><summary>改善案を見る</summary><p class="note">割合を動かしても、確定した点と票と説明会枠は保存されたままです。</p></details></div>'+
    btn('閉じる', admin || !r.report ? 'home' : reportRoute(r.report));
}
function calculate(reset){
  const form=screen.querySelector('#trial');
  if(!form)return;
  const {day,moment,ratio,scenario}=form.elements;
  if(reset){
    const end=day.validity.valid?Date.parse(day.value+'T23:59:59.999+09:00'):NaN;
    moment.innerHTML='<option value="'+end+'">その日の終わり</option>'+timeline().filter(e=>Date.parse(e.at)<=end)
      .map(e=>`<option value="${Date.parse(e.at)}">${date(e.at)}　${e.title}</option>`).join('');
    scenario.selectedIndex=0;
  }
  const at=Number(moment.value),percent=Number(ratio.value);
  screen.querySelector('#ratioValue').textContent=percent+'%';
  if(!day.value||!day.validity.valid||!Number.isFinite(at)){
    screen.querySelector('#estimate').innerHTML='<p>今日までの日付を選んでください。</p>';
    if(admin&&recordEl)recordEl.replaceChildren();
    return;
  }
  const original=H.evaluate(data,at,100);
  scenario.disabled=!original.adopted;
  if(scenario.disabled)scenario.selectedIndex=0;
  const sample=H.evaluate(data,at,percent,scenario.value);
  if(admin&&recordEl) recordEl.replaceChildren();
  const column=(label,v)=>`<article><h3>${label}</h3><strong>${v.confirmed}点確定</strong>
    <p>承認時 ${v.initial}点<br>成果確認時 ${v.confirmed-v.initial}点<br>保留 ${v.pending}点<br>付与対象外 ${v.excluded}点</p></article>`;
  screen.querySelector('#estimate').innerHTML=section('佐藤さんのリワード',
    !original.approved?'<p>この時点では'+(original.report?'未承認':'報告前')+'のため、どちらの案も付与はありません。</p>':
    `<p>改善案は${original.adopted?'採用済み':'未採用'}。記録上の結果は「${original.actual}」です。</p>
    ${scenario.value==='記録どおり'?'':'<p>変更案と現行案の両方で「'+sample.outcome+'」を仮定しています。</p>'}
    <div class="comparison">${column('現行案 100%',original)}${column('変更案 '+percent+'%',sample)}</div>
    <p>${percent===100?'現行案と同じ割合です。':'変更案では承認時に受け取る分が'+(10-sample.initial)+'点減ります。端数は切り捨てます。'}</p>
    <p>${percent===100?'成果の確認を待たずに全額が確定します。':sample.hold?'悪化やほかの要因も考えられるため、残りは再確認まで保留します。':sample.outcome==='未確認'?'検証に時間がかかるほど、手配を終えた人も残りの点を長く待つことになります。':sample.outcome==='変化なし'?'変化がなければ、検証を手配しても成果分は付きません。':'改善を確認したため、どちらの案でも合計10点です。'}</p>`)+
    section('どちらの案でも変わらないもの',`<p>佐藤さんに届いた感謝　${sample.thanks}件</p><p>試作案に使える票　残り${sample.votes}票</p><p>青葉基金の説明会　残り${sample.slots}枠</p>`);
}
screen.addEventListener('input',e=>{if(e.target.closest('#trial'))calculate(e.target.name==='day')});
window.addEventListener('storage',event=>{
  if(event.key!==key)return;
  data=read();
  if(!event.newValue){page='home';context={};render();return}
  if(screen.querySelector('form')&&page!=='home'){
    status.textContent='別の画面で案件が更新されました。最新の履歴はホームで確認できます。';
    return;
  }
  render();
});
render();
  const api = {
    mode, admin, stageMode, root, screen, nav, menu, preview, identity, status, recordEl, staffEl,
    render, openPage,
    refresh() { try { data = read(); } catch {} render(); },
    getPerson() { return person; },
    setPerson(id) {
      if (!Object.hasOwn(people, id)) return;
      person = id; context = {}; status.textContent = '';
      emphasize = Boolean(rights(data, person).votes);
      openPage('home');
    },
    getPage() { return page; },
    getData() { return data; },
    getAsOf() { return asOf; },
    setAsOf(value) {
      asOf = Number.isFinite(value) ? value : Infinity;
      render();
    },
    rights(actor) { return rights(data, actor || person); },
    loadStart(kind) {
      const next = kind === 'live' ? seedOperating() : seed();
      localStorage.setItem(key, JSON.stringify(next));
      data = next;
      ui = {step:null, person:'sato', agenda:'p01', ballot:null};
      context = {};
      notifyPeers();
      openPage('home');
    },
    read, mutate, people, nameOf, stageSteps, stageLabel,
  };
  peers.push({root, syncFromPeer});
  if (typeof options.onReady === 'function') options.onReady(api);
  return api;

};

if (!document.body.classList.contains('stage-host') && (location.search !== '?sample' || !document.body.classList.contains('admin'))) {
  window.PanelApp.createPanelApp({
    mode: document.body.classList.contains('admin') ? 'admin' : 'participant',
    elements: {
      root: document.body,
      shell: document.querySelector('.shell'),
      screen: document.querySelector('#screen'),
      nav: document.querySelector('#nav'),
      menu: document.querySelector('#menu'),
      preview: document.querySelector('#preview'),
      identity: document.querySelector('#identity'),
      status: document.querySelector('#status'),
      record: document.querySelector('#record'),
      staff: document.querySelector('#staff'),
    },
  });
}
