if(location.search==='?sample'){
 document.body.replaceChildren(document.querySelector('#original').content.cloneNode(true));

const role = document.querySelector('#role');
const phase = document.querySelector('#phase');
const action = document.querySelector('#action');
const record = document.querySelector('#record');
let report = '夜勤スタッフの検証を手配し、手袋で押しづらい箇所を特定した。';
const outcomes = ['A ボタン間隔を広げる', 'B 押下時の反応を強める'];
const phaseLabels = ['未提出','通常承認済み','議決権付与済み','投票済み','承認待ち','差し戻し'];
let vote = 0;
let claimed = false;
let comparison = false;

function button(label, command, primary = true) {
  return '<button type="button" class="' + (primary ? 'primary' : '') + '" data-command="' + command + '">' + label + '</button>';
}

function escapeText(value) {
  const text = document.createElement('span');
  text.textContent = value;
  return text.innerHTML;
}

function render(focus = false, emphasize = false) {
  const step = phase.selectedIndex;
  const approved = step >= 1 && step <= 3;
  const granted = step === 2 || step === 3;
  const person = role.selectedIndex;
  let body = '';

  if (person === 0) {
    if (step === 0 || step === 5) {
      body = '<h2>' + (step === 5 ? '検証報告を再提出' : '検証結果を報告') + '</h2>' +
        (step === 5 ? '<p>田中の差し戻し理由。手袋を着けた状態での試行回数を追記してください。</p>' : '') +
        '<label for="report">活動内容</label><textarea id="report">' + escapeText(report) + '</textarea>' + button('報告を提出', 'submit');
    } else if (step === 4) {
      body = '<h2>現場責任者の確認を待っています</h2><p>田中が検証内容を確認します。現在の有効票は0票です。</p>';
    } else if (step === 1) {
      body = '<h2>検証報告が承認されました</h2><p>活動実績1件とリワード10点が記録されました。改善案の採用判断を待っています。</p><button disabled>現在の有効票 0票</button>';
    } else if (step === 2) {
      body = '<h2>次の試作案に投票</h2><p>現場評価 P-01 に使える議決権が1票あります。</p><form id="ballot"><fieldset><legend>次回の現場評価で優先する案</legend>' +
        outcomes.map((label, i) => '<label><input type="radio" name="choice" value="' + i + '" required> ' + label + '</label>').join('') +
        '</fieldset><button class="primary">1票で投票を確定</button></form>';
    } else {
      body = '<div class="' + (emphasize ? 'result' : '') + '"><h2>投票を受け付けました</h2><p>現場評価 P-01 ／ ' + outcomes[vote] + 'に1票</p><button disabled>投票済み</button></div>';
    }
  } else if (person === 1) {
    body = step === 4
      ? '<h2>検証報告を確認</h2><p>' + escapeText(report) + '</p><p>検証条件　夜勤・手袋着用</p><div class="actions">' +
        button('承認する', 'approve') + button('差し戻す', 'return', false) + '</div>'
      : '<h2>現場確認</h2><p>' + (approved ? '検証報告を承認しました。' : '確認する報告はありません。') + '</p>';
  } else if (person === 2) {
    body = '<h2>運営会議の判断</h2><p>' + (step === 1 ? '承認済みの報告を改善案に採用し、佐藤に現場評価 P-01 の1票を付与します。' : granted ? '採用理由と議決権を記録しました。' : '現場責任者の承認後に採用を判断できます。') + '</p>' +
      (step === 1 ? button('採用・1票を確定', 'grant') : '') +
      '<div class="entry"><h3>ルール比較</h3><p>同じ承認・採用済みサンプルで試算します。</p>' +
      button(comparison ? '比較を閉じる' : '変更案を試算', 'compare', false) +
      (comparison ? '<table><thead><tr><th scope="col">比較項目</th><th scope="col">現行</th><th scope="col">変更案</th></tr></thead><tbody><tr><th scope="row">佐藤の議決権</th><td>1票</td><td>2票</td></tr><tr><th scope="row">リワード</th><td>10点</td><td>15点</td></tr></tbody></table><p>現在の確定分は' + (granted ? '1票' : '0票') + '・' + (approved ? '10点' : '0点') + 'です。</p>' : '') + '</div>';
  } else if (person === 3) {
    body = '<h2>試作結果の説明会</h2><p>試作費支援の特典として、説明会の参加枠を1枠利用できます。現場評価 P-01 の議決権は0票です。</p>' +
      (claimed ? '<p>参加枠を申し込みました。</p>' : button('説明会枠を申し込む','claim'));
  } else {
    body = '<h2>' + (person === 4 ? '設計案' : '比較用の試作品') + '</h2><p>次回の現場評価の候補</p><ul>' + outcomes.map(label => '<li>' + label + '</li>').join('') + '</ul>';
  }
  action.innerHTML = '<p class="chip">' + phaseLabels[step] + '</p>' + body;

  const rows = [];
  if (step !== 0) rows.push(['V-01 検証手配の報告', escapeText(report), '']);
  if (step === 5) rows.push(['差し戻し・田中', '手袋を着けた状態での試行回数を追記してください。', '']);
  if (approved) rows.push(['活動実績 1件・リワード 10点', '田中が検証完了を承認。元の活動 V-01 ／ ルール v0.1', '']);
  if (granted) rows.push(['現場評価の議決権 1票', '手袋着用時の検証結果を次の試作に反映するため森が追加付与。元の活動 V-01 ／ ルール v0.1 ／ 投票先 P-01', emphasize && step === 2 ? 'highlight' : '']);
  if (step === 3) rows.push(['P-01 投票済み', outcomes[vote] + ' ／ 1票使用', '']);
  rows.push(['試作費の支援・青葉基金', '試作結果の説明会 1枠 ／ P-01 の議決権 0票', '']);
  record.innerHTML = '<dl>' + rows.map(([name, details, appearance]) => '<div class="' + appearance + '"><dt>' + name + '</dt><dd>' + details + '</dd></div>').join('') + '</dl>';
  if (focus) {
    const heading = action.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus();
  }
}

role.addEventListener('change', () => render(false, role.selectedIndex === 0 && phase.selectedIndex === 2));
phase.addEventListener('change', () => render(false, true));
action.addEventListener('click', event => {
  const command = event.target.dataset.command;
  if (!command) return;
  if (command === 'submit') {
    const input = action.querySelector('#report');
    input.setCustomValidity(input.value.trim() ? '' : '活動内容を入力してください。');
    if (!input.reportValidity()) return;
    report = input.value.trim();
  }
  const next = {submit: 4, approve: 1, return: 5, grant: 2};
  if (Object.hasOwn(next, command)) phase.selectedIndex = next[command];
  if (command === 'compare') comparison = !comparison;
  if (command === 'claim') claimed = true;
  render(true, command === 'grant');
});
action.addEventListener('input', event => event.target.setCustomValidity(''));
action.addEventListener('submit', event => {
  event.preventDefault();
  vote = Number(new FormData(event.target).get('choice'));
  phase.selectedIndex = 3;
  render(true, true);
});
render();

}