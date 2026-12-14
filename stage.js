'use strict';

(function () {
  const SESSION_KEY = 'panel-01-stage-v1';
  const defaultSession = () => ({
    pane: 'phone',
    flash: false,
    notice: '',
    noticeSeen: false,
    noticeId: '',
    adminTab: 'home',
    phase: 'idle',
  });

  function loadSession() {
    try {
      const raw = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      return {...defaultSession(), ...(raw && typeof raw === 'object' ? raw : {})};
    } catch {
      return defaultSession();
    }
  }

  function saveSession(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  let session = loadSession();
  let noticeHold = false;
  let phoneApp;
  let adminApp;

  function clock() {
    return new Intl.DateTimeFormat('ja-JP', {hour: '2-digit', minute: '2-digit', hour12: false}).format(new Date());
  }

  function judgeHeadline() {
    if (!adminApp) return '佐藤さんの報告はまだ届いていません。';
    const data = adminApp.getData();
    const r = adminApp.rights('tanaka');
    const sato = adminApp.rights('sato');
    if (session.adminTab === 'trial') return '試算は履歴を変えません。閉じると元の点数と票に戻ります。';
    if (data.vote) return '試作案への投票を受け付けました。試作後の確認に進めます。';
    if (data.grant) return '1票が届きました。スマホに通知します。';
    if (PanelHistory.adoption(data)) return '改善案は採用済みです。投票権の付与はこれから判断します。';
    if (r.approved) return '10点は確定しましたが、改善案の採用はこれから判断します。';
    if (r.decision?.result === 'return') return '差し戻し理由がスマホに届いています。修正して再提出できます。';
    if (r.report && !r.decision) return '届いた報告は未承認です。人が認めるまでリワードは付きません。';
    if (data.thanks?.length && !r.report) return '感謝や連絡は履歴に残ります。リワードや票は増えません。';
    if (sato.canReport || !r.report) return '佐藤さんの報告はまだ届いていません。';
    return '案件の判断を、右側で確認します。';
  }

  function syncChrome() {
    const root = document.getElementById('stage-root');
    root.dataset.pane = session.pane;
    document.querySelectorAll('[data-stage-pane]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.stagePane === session.pane));
    });
    document.querySelectorAll('[data-stage-admin]').forEach(btn => {
      if (btn.dataset.stageAdmin === session.adminTab) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    const headline = document.getElementById('stage-headline');
    if (headline) headline.textContent = judgeHeadline();
    const clockEl = document.getElementById('phone-clock');
    if (clockEl) clockEl.textContent = clock();

    const notice = document.getElementById('phone-notice');
    if (notice) {
      if (session.notice === 'wait' && !noticeHold) {
        session.notice = 'show';
        saveSession(session);
      }
      if (session.notice === 'show' && !session.noticeSeen) {
        notice.hidden = false;
        const labels = {
          approve: '承認されました',
          grant: '1票が使えるようになりました',
          return: '差し戻しが届きました',
          vote: '投票を受け付けました',
          check: '試作後の記録が届きました',
        };
        notice.innerHTML = (labels[session.noticeId] || 'お知らせが届きました') +
          '<small>ホームで内容を確認できます</small>';
      } else {
        notice.hidden = true;
        notice.replaceChildren();
      }
    }
  }

  function setAdminTab(tab) {
    session.adminTab = tab;
    session.flash = false;
    saveSession(session);
    if (!adminApp) return;
    if (tab === 'trial') {
      const r = adminApp.rights();
      if (r.report && ['tanaka', 'mori'].includes(adminApp.getPerson())) adminApp.openPage('trial', false);
      else adminApp.openPage('home', false);
    } else if (tab === 'trace') {
      adminApp.openPage('trace', false);
    } else {
      const r = adminApp.rights();
      if (r.canReview || r.canAdopt || r.canGrant) adminApp.openPage('report:' + r.report.id, false);
      else adminApp.openPage('home', false);
    }
    syncChrome();
  }

  function queueNotice(id) {
    session.notice = 'wait';
    session.noticeSeen = false;
    session.noticeId = id;
    noticeHold = true;
    saveSession(session);
    syncChrome();
    window.setTimeout(() => {
      session.notice = 'show';
      noticeHold = false;
      if (window.matchMedia('(max-width: 1099px)').matches) session.pane = 'phone';
      saveSession(session);
      syncChrome();
      if (id === 'grant' && phoneApp) {
        phoneApp.setPerson('sato');
      }
      phoneApp?.refresh();
    }, 700);
  }

  function afterPhoneSend() {
    session.phase = 'arrived';
    session.flash = true;
    session.adminTab = 'home';
    saveSession(session);
    adminApp?.refresh();
    setAdminTab('home');
    if (window.matchMedia('(max-width: 1099px)').matches) {
      window.setTimeout(() => {
        session.pane = 'admin';
        saveSession(session);
        syncChrome();
      }, 800);
    } else {
      syncChrome();
    }
  }

  function bindStageUi() {
    document.getElementById('stage-root').addEventListener('click', event => {
      const pane = event.target.closest('[data-stage-pane]');
      if (pane) {
        session.pane = pane.dataset.stagePane;
        saveSession(session);
        syncChrome();
        return;
      }
      const adminTab = event.target.closest('[data-stage-admin]');
      if (adminTab) {
        setAdminTab(adminTab.dataset.stageAdmin);
        return;
      }
      if (event.target.closest('[data-stage-open-home]')) {
        session.noticeSeen = true;
        session.notice = '';
        saveSession(session);
        phoneApp?.openPage('home');
        syncChrome();
      }
    });

    const phoneRoot = document.getElementById('phone-root');
    phoneRoot.addEventListener('submit', event => {
      const form = event.target.closest('form');
      if (!form || form.dataset.action === 'trial' || form.dataset.action === 'choose') return;
      session.phase = 'sending';
      saveSession(session);
      window.setTimeout(() => afterPhoneSend(), 640);
    }, true);

    const adminRoot = document.getElementById('admin-root');
    adminRoot.addEventListener('change', event => {
      if (event.target.id === 'admin-staff') {
        window.setTimeout(() => setAdminTab('home'), 0);
      }
    });
    adminRoot.addEventListener('submit', event => {
      const form = event.target.closest('form');
      if (!form) return;
      const action = form.dataset.action;
      if (action === 'trial' || action === 'choose') return;
      const result = event.submitter?.value;
      window.setTimeout(() => {
        adminApp?.refresh();
        phoneApp?.refresh();
        if (action === 'review' && result === 'approve') queueNotice('approve');
        else if (action === 'review' && result === 'return') queueNotice('return');
        else if (action === 'grant') queueNotice('grant');
        else if (action === 'vote') queueNotice('vote');
        else if (action === 'check') queueNotice('check');
        else if (action === 'adopt') {
          session.flash = true;
          saveSession(session);
          setAdminTab('home');
          syncChrome();
        } else {
          session.flash = true;
          saveSession(session);
          syncChrome();
        }
        if (action !== 'adopt') setAdminTab(session.adminTab === 'trial' ? 'home' : session.adminTab);
      }, 400);
    }, true);

    // Refresh headline when either side finishes a navigation-ish render
    const mo = new MutationObserver(() => syncChrome());
    mo.observe(document.getElementById('admin-screen'), {childList: true, subtree: true});
    mo.observe(document.getElementById('phone-screen'), {childList: true, subtree: true});
  }

  phoneApp = window.PanelApp.createPanelApp({
    mode: 'stage-phone',
    elements: {
      root: document.getElementById('phone-root'),
      shell: document.getElementById('phone-root'),
      screen: document.getElementById('phone-screen'),
      nav: document.getElementById('phone-nav'),
      menu: document.getElementById('phone-menu'),
      preview: document.getElementById('phone-preview'),
      identity: document.getElementById('phone-identity'),
      status: document.getElementById('phone-status'),
    },
  });

  adminApp = window.PanelApp.createPanelApp({
    mode: 'stage-admin',
    elements: {
      root: document.getElementById('admin-root'),
      shell: document.getElementById('admin-root'),
      screen: document.getElementById('admin-screen'),
      nav: document.getElementById('admin-nav'),
      menu: document.getElementById('admin-menu'),
      preview: document.getElementById('admin-preview'),
      identity: document.createElement('span'),
      status: document.getElementById('admin-status'),
      record: document.getElementById('admin-record'),
      staff: document.getElementById('admin-staff'),
    },
  });

  bindStageUi();
  setAdminTab(session.adminTab || 'home');
  syncChrome();
  window.setInterval(() => {
    const el = document.getElementById('phone-clock');
    if (el) el.textContent = clock();
  }, 30000);
})();
