/* ================================================================
   LUMEN — Workspace interactions
   ================================================================ */
(() => {
  'use strict';

  /* ============ VIEW SWITCHING ============ */
  const views = document.querySelectorAll('.view');
  const sbLinks = document.querySelectorAll('[data-view]');
  const breadcrumb = document.getElementById('breadcrumb');

  const viewTitles = {
    home: 'Home',
    ask: 'Ask',
    boards: 'Boards',
    'board-detail': 'Boards / Revenue overview',
    watch: 'Watch',
    spark: 'Spark',
    forecast: 'Forecast',
    bridge: 'Sources',
    models: 'Models',
    settings: 'Settings',
  };

  const showView = (name) => {
    // map boards → board-detail for direct browse
    const target = name === 'boards' ? 'board-detail' : name;
    views.forEach(v => v.classList.toggle('active', v.dataset.view === target));

    // update sidebar active state
    document.querySelectorAll('.sb-link').forEach(l => {
      const matches = l.dataset.view === name || l.dataset.view === target;
      l.classList.toggle('active', matches);
    });

    // breadcrumb
    const label = viewTitles[name] || viewTitles[target] || name;
    const parts = label.split(' / ');
    breadcrumb.innerHTML = `<span>Workspace</span><span class="bc-sep">/</span>` +
      parts.map((p, i) => i === parts.length - 1
        ? `<span class="bc-current">${p}</span>`
        : `<span>${p}</span><span class="bc-sep">/</span>`
      ).join('');

    // scroll active view to top
    const active = document.querySelector('.view.active');
    if (active) active.scrollTo({ top: 0, behavior: 'instant' });
  };

  sbLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const v = link.dataset.view;
      if (v) {
        e.preventDefault();
        showView(v);
      }
    });
  });

  /* ============ COMMAND PALETTE ============ */
  const cmdk = document.getElementById('cmdkOverlay');
  const openCmdk = () => {
    cmdk.classList.add('open');
    const input = cmdk.querySelector('input');
    setTimeout(() => input && input.focus(), 50);
  };
  const closeCmdk = () => cmdk.classList.remove('open');

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmdk();
    }
    if (e.key === 'Escape') closeCmdk();
  });
  cmdk.addEventListener('click', (e) => {
    if (e.target === cmdk) closeCmdk();
  });

  /* ============ ASK SUGGESTIONS → DEMO ============ */
  document.querySelectorAll('.qa-sug, .ask-sug').forEach(s => {
    s.addEventListener('click', () => {
      showView('ask');
    });
  });

  /* ============ NOTIFICATION CYCLE ON HOME ============ */
  // small touch: live-update the "active users" KPI
  const liveKpi = document.querySelector('.kpi-card .kpi-value');
  // (left intentionally static for clarity; uncomment to animate)

  /* ============ INITIAL ============ */
  showView('home');

})();
