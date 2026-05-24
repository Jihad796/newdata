/* ================================================================
   LUMEN v2 — App interactions
   ================================================================ */
(() => {
  'use strict';

  /* ============ VIEW SWITCHING ============ */
  const views = document.querySelectorAll('.view');
  const sbLinks = document.querySelectorAll('.sb-link[data-view]');
  const breadcrumb = document.getElementById('breadcrumb');

  const viewMeta = {
    home:           { crumbs: ['Novastack', 'Home'] },
    ask:            { crumbs: ['Novastack', 'Ask'] },
    boards:         { crumbs: ['Novastack', 'Boards'] },
    'board-detail': { crumbs: ['Novastack', 'Boards', 'Revenue overview'] },
    templates:      { crumbs: ['Novastack', 'Templates'] },
    goals:          { crumbs: ['Novastack', 'Goals'] },
    scenarios:      { crumbs: ['Novastack', 'Scenarios'] },
    watch:          { crumbs: ['Novastack', 'Watch'] },
    spark:          { crumbs: ['Novastack', 'Spark'] },
    forecast:       { crumbs: ['Novastack', 'Forecast'] },
    workflows:      { crumbs: ['Novastack', 'Workflows'] },
    sources:        { crumbs: ['Novastack', 'Sources'] },
    models:         { crumbs: ['Novastack', 'Semantic models'] },
    lineage:        { crumbs: ['Novastack', 'Lineage'] },
    quality:        { crumbs: ['Novastack', 'Data quality'] },
    cost:           { crumbs: ['Novastack', 'Cost'] },
    integrations:   { crumbs: ['Novastack', 'Integrations'] },
    embedded:       { crumbs: ['Novastack', 'Embedded SDK'] },
    chartlib:       { crumbs: ['Novastack', 'Chart library'] },
    settings:       { crumbs: ['Novastack', 'Settings'] },
  };

  const renderBreadcrumb = (crumbs) => {
    breadcrumb.innerHTML = crumbs.map((c, i) => {
      const isLast = i === crumbs.length - 1;
      const cls = isLast ? 'crumb current' : 'crumb';
      const sep = isLast ? '' : '<span class="sep">/</span>';
      return `<span class="${cls}">${c}</span>${sep}`;
    }).join('');
  };

  const showView = (name) => {
    let target = name;
    if (!viewMeta[target]) target = 'home';

    views.forEach(v => v.classList.toggle('active', v.dataset.view === target));

    sbLinks.forEach(l => {
      const v = l.dataset.view;
      let isActive = v === target;
      // Boards link should highlight on both list and detail
      if (v === 'boards' && target === 'board-detail') isActive = true;
      l.classList.toggle('active', isActive);
    });

    renderBreadcrumb(viewMeta[target].crumbs);
    document.querySelector('.main').scrollTo({ top: 0, behavior: 'instant' });
  };

  // sidebar nav
  document.querySelectorAll('[data-view]').forEach(el => {
    el.addEventListener('click', (e) => {
      const v = el.dataset.view;
      if (v && viewMeta[v]) {
        e.preventDefault();
        showView(v);
      }
    });
  });

  /* ============ COMMAND PALETTE ============ */
  const cmdk = document.getElementById('cmdk');
  const cmdkOpenBtn = document.getElementById('cmdkOpen');
  const askTrigger = document.getElementById('askTrigger');

  const openCmdk = () => {
    cmdk.classList.add('open');
    setTimeout(() => {
      const input = cmdk.querySelector('input');
      input && input.focus();
    }, 50);
  };
  const closeCmdk = () => cmdk.classList.remove('open');

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdk.classList.contains('open') ? closeCmdk() : openCmdk();
    }
    if (e.key === 'Escape' && cmdk.classList.contains('open')) closeCmdk();
  });

  cmdk.addEventListener('click', (e) => {
    if (e.target === cmdk) closeCmdk();
  });

  if (cmdkOpenBtn) cmdkOpenBtn.addEventListener('click', openCmdk);
  if (askTrigger) askTrigger.addEventListener('click', openCmdk);

  // command items
  cmdk.querySelectorAll('.cmdk-item').forEach(item => {
    item.addEventListener('click', () => {
      const v = item.dataset.cmdView;
      if (v) {
        showView(v);
        closeCmdk();
      } else {
        // any "question" item — jump to Ask
        showView('ask');
        closeCmdk();
      }
    });
  });

  // keyboard nav inside palette
  let selectedIdx = 0;
  const updateSelection = () => {
    const items = cmdk.querySelectorAll('.cmdk-item');
    items.forEach((it, i) => it.classList.toggle('selected', i === selectedIdx));
    const sel = items[selectedIdx];
    if (sel) sel.scrollIntoView({ block: 'nearest' });
  };
  cmdk.addEventListener('keydown', (e) => {
    const items = cmdk.querySelectorAll('.cmdk-item');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIdx = Math.min(selectedIdx + 1, items.length - 1);
      updateSelection();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIdx = Math.max(selectedIdx - 1, 0);
      updateSelection();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      items[selectedIdx] && items[selectedIdx].click();
    }
  });

  /* ============ SUGGESTION CHIPS ============ */
  document.querySelectorAll('.chip, .ah-item').forEach(c => {
    c.addEventListener('click', (e) => {
      // ah-items live inside the ask sidebar — selecting them just highlights
      if (c.classList.contains('ah-item')) {
        document.querySelectorAll('.ah-item').forEach(i => i.classList.remove('active'));
        c.classList.add('active');
        return;
      }
      // chips on home → jump to ask
      showView('ask');
    });
  });

  /* ============ TABS ============ */
  document.querySelectorAll('.tabs').forEach(tabGroup => {
    tabGroup.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabGroup.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });
  });

  /* ============ SWITCHES ============ */
  document.querySelectorAll('[data-toggle]').forEach(sw => {
    sw.addEventListener('click', () => {
      sw.classList.toggle('on');
    });
  });

  /* ============ SETTINGS NAV ============ */
  document.querySelectorAll('.settings-nav a').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.settings-nav a').forEach(l => l.classList.remove('active'));
      a.classList.add('active');
    });
  });

  /* ============ INITIAL ============ */
  showView('home');

})();
