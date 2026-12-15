'use strict';

(function () {
  const SESSION_KEY = 'panel-01-stage-v1';
  const defaultSession = () => ({
    pane: 'phone',
    flash: false,
    notice: '',
    noticeSeen: false,
    noticeId: '',
    adminTab: 'overview',
    phase: 'idle',
    asof: 'now',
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

  function asOfMillis() {
    const data = adminApp?.getData() || phoneApp?.getData();
    if (!data || session.asof === 'now') return Infinity;
    if (session.asof === 'seed') return Date.parse('2026-12-05T23:59:59+09:00');
    if (session.asof === 'approve') {
      const d = data.decisions?.find(x => x.result === 'approve');
      return d ? Date.parse(d.at) : Infinity;
    }
    if (session.asof === 'grant') return data.grant ? Date.parse(data.grant.at) : Infinity;
    if (session.asof === 'vote') return data.vote ? Date.parse(data.vote.at) : Infinity;
    return Infinity;
  }

  function applyAsOf() {
    const at = asOfMillis();
    phoneApp?.setAsOf(at);
    adminApp?.setAsOf(at);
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
    const clockEl = document.getElementById('phone-clock');
    if (clockEl) clockEl.textContent = clock();
    const asof = document.getElementById('stage-asof');
    if (asof) asof.value = session.asof || 'now';
    const mode = document.getElementById('stage-mode');
    if (mode && phoneApp) mode.value = phoneApp.getData()?.demoMode === 'live' ? 'live' : 'start';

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
          agenda: '意見が議題になりました',
        };
        const next = {
          approve: 'ホームで内容を確認できます。',
          grant: 'ホームから試作案に投票できます。',
          return: '理由を読んで、再提出できます。',
          vote: 'ホームで内容を確認できます。',
          check: '貢献実績で経緯を確認できます。',
          agenda: '投票で内容を確認できます。',
        };
        notice.innerHTML = (labels[session.noticeId] || 'お知らせが届きました') +
          '<small>' + (next[session.noticeId] || 'ホームで内容を確認できます。') + '</small>';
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
    if (tab === 'rules') {
      if (['tanaka', 'mori'].includes(adminApp.getPerson())) adminApp.openPage('trial', false);
      else {
        session.adminTab = 'overview';
        saveSession(session);
        adminApp.openPage('home', false);
      }
    } else if (tab === 'progress') {
      adminApp.openPage('trace', false);
    } else if (tab === 'merit') {
      adminApp.openPage('merit', false);
    } else if (tab === 'ballot') {
      adminApp.openPage('agenda', false);
    } else if (tab === 'people') {
      adminApp.openPage('people', false);
    } else {
      adminApp.openPage('home', false);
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
    session.adminTab = 'overview';
    saveSession(session);
    adminApp?.refresh();
    setAdminTab('overview');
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

  function fillPersonSelect(select, current) {
    if (!select || !phoneApp) return;
    select.innerHTML = Object.entries(phoneApp.people).map(([id, p]) =>
      '<option value="' + id + '"' + (id === current ? ' selected' : '') + '>' + p[0] + ' ／ ' + p[2] + '</option>'
    ).join('');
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

    document.getElementById('stage-phone-person')?.addEventListener('change', event => {
      phoneApp?.setPerson(event.target.value);
      syncChrome();
    });
    document.getElementById('admin-staff')?.addEventListener('change', event => {
      adminApp?.setPerson(event.target.value);
      setAdminTab('overview');
      syncChrome();
    });
    document.getElementById('stage-mode')?.addEventListener('change', event => {
      const kind = event.target.value === 'live' ? 'live' : 'start';
      const current = phoneApp?.getData()?.demoMode === 'live' ? 'live' : 'start';
      if (kind === current) return;
      if (!window.confirm('開始状態を切り替えます。いまの投稿と判断は、選んだ状態の記録に置き換わります。')) {
        event.target.value = current;
        return;
      }
      phoneApp.loadStart(kind);
      adminApp.refresh();
      session.asof = 'now';
      saveSession(session);
      applyAsOf();
      setAdminTab('overview');
    });
    document.getElementById('stage-asof')?.addEventListener('change', event => {
      session.asof = event.target.value;
      saveSession(session);
      applyAsOf();
      syncChrome();
    });
    document.getElementById('stage-reset')?.addEventListener('click', () => {
      if (!window.confirm('この案件の投稿と権利の履歴を消します。消したあとは戻せません。')) return;
      localStorage.removeItem('panel-01-participant-v1');
      sessionStorage.removeItem(SESSION_KEY);
      location.reload();
    });

    const phoneRoot = document.getElementById('phone-root');
    phoneRoot.addEventListener('submit', event => {
      const form = event.target.closest('form');
      if (!form || form.dataset.action === 'trial' || form.dataset.action === 'choose') return;
      session.phase = 'sending';
      saveSession(session);
      window.setTimeout(() => {
        afterPhoneSend();
        if (form.dataset.action === 'endorse' || form.dataset.action === 'opinion') {
          const data = phoneApp?.getData();
          if (data?.agendaOpenedFrom) queueNotice('agenda');
        }
      }, 640);
    }, true);

    const adminRoot = document.getElementById('admin-root');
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
          setAdminTab('overview');
          syncChrome();
        } else {
          session.flash = true;
          saveSession(session);
          syncChrome();
        }
        if (action !== 'adopt') setAdminTab(session.adminTab === 'rules' ? 'overview' : session.adminTab);
      }, 400);
    }, true);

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

  fillPersonSelect(document.getElementById('stage-phone-person'), phoneApp.getPerson());
  bindStageUi();
  applyAsOf();
  setAdminTab(session.adminTab || 'overview');
  syncChrome();
  window.setInterval(() => {
    const el = document.getElementById('phone-clock');
    if (el) el.textContent = clock();
  }, 30000);
})();
