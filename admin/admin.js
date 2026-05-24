/* ================================================================
   LUMEN ADMIN — control panel
   Tenant management, user management, subscription lifecycle
   ================================================================ */
(() => {
  'use strict';

  /* ============ MOCK DATA ============ */
  const COMPANIES = [
    { id: 'wsp_acme', name: 'Acme Corp', avatar: 'A', color: 1, owner: 'diane.reyes@acme.com', plan: 'Team', status: 'active', users: 12, sources: 5, usage: 84, mrr: 2880, renews: '2026-06-18' },
    { id: 'wsp_glbx', name: 'Globex Inc', avatar: 'G', color: 2, owner: 'eliot@globex.com', plan: 'Enterprise', status: 'active', users: 38, sources: 12, usage: 62, mrr: 14800, renews: '2026-12-01' },
    { id: 'wsp_init', name: 'Initech', avatar: 'I', color: 3, owner: 'bill.lumbergh@initech.com', plan: 'Team', status: 'past_due', users: 8, sources: 3, usage: 38, mrr: 1920, renews: '2026-05-22' },
    { id: 'wsp_umbr', name: 'Umbrella', avatar: 'U', color: 4, owner: 'wesker@umbrella.com', plan: 'Enterprise', status: 'active', users: 22, sources: 8, usage: 92, mrr: 9600, renews: '2026-08-15' },
    { id: 'wsp_strk', name: 'Stark Industries', avatar: 'S', color: 5, owner: 'pepper@stark.com', plan: 'Team', status: 'active', users: 14, sources: 6, usage: 71, mrr: 3360, renews: '2026-07-04' },
    { id: 'wsp_hool', name: 'Hooli', avatar: 'H', color: 2, owner: 'gavin@hooli.xyz', plan: 'Starter', status: 'trial', users: 3, sources: 1, usage: 22, mrr: 0, renews: '2026-06-04' },
    { id: 'wsp_pipr', name: 'Pied Piper', avatar: 'P', color: 1, owner: 'richard@piedpiper.com', plan: 'Team', status: 'active', users: 6, sources: 2, usage: 54, mrr: 1440, renews: '2026-09-12' },
    { id: 'wsp_wonk', name: 'Wonka Industries', avatar: 'W', color: 3, owner: 'willy@wonka.com', plan: 'Team', status: 'paused', users: 9, sources: 4, usage: 0, mrr: 2160, renews: '2026-07-30' },
    { id: 'wsp_soyl', name: 'Soylent Corp', avatar: 'S', color: 4, owner: 'admin@soylent.com', plan: 'Starter', status: 'cancelled', users: 4, sources: 1, usage: 0, mrr: 0, renews: '—' },
    { id: 'wsp_dund', name: 'Dunder Mifflin', avatar: 'D', color: 5, owner: 'michael@dundermifflin.com', plan: 'Team', status: 'active', users: 18, sources: 4, usage: 48, mrr: 4320, renews: '2026-11-09' },
    { id: 'wsp_nova', name: 'Novastack', avatar: 'N', color: 2, owner: 'jihad@novastack.io', plan: 'Enterprise', status: 'active', users: 28, sources: 9, usage: 88, mrr: 11200, renews: '2027-02-14' },
    { id: 'wsp_cyrn', name: 'Cyberdyne', avatar: 'C', color: 4, owner: 'miles@cyberdyne.net', plan: 'Enterprise', status: 'active', users: 42, sources: 16, usage: 74, mrr: 16800, renews: '2026-10-22' },
  ];

  const USERS = [
    { id: 'u_001', name: 'Diane Reyes',   email: 'diane.reyes@acme.com',     workspace: 'Acme Corp',        role: 'Owner', status: 'active', last: '2m ago', mfa: true,  color: 1, av: 'D' },
    { id: 'u_002', name: 'Marco Diaz',    email: 'marco@acme.com',           workspace: 'Acme Corp',        role: 'Admin', status: 'active', last: '28m ago', mfa: true,  color: 2, av: 'M' },
    { id: 'u_003', name: 'Eliot Anderson',email: 'eliot@globex.com',         workspace: 'Globex Inc',       role: 'Owner', status: 'active', last: '1h ago',  mfa: true,  color: 2, av: 'E' },
    { id: 'u_004', name: 'Bill Lumbergh', email: 'bill.lumbergh@initech.com',workspace: 'Initech',          role: 'Owner', status: 'active', last: '3h ago',  mfa: false, color: 3, av: 'B' },
    { id: 'u_005', name: 'Pepper Potts',  email: 'pepper@stark.com',         workspace: 'Stark Industries', role: 'Owner', status: 'active', last: '5m ago',  mfa: true,  color: 5, av: 'P' },
    { id: 'u_006', name: 'Wesker A.',     email: 'wesker@umbrella.com',      workspace: 'Umbrella',         role: 'Owner', status: 'active', last: '4h ago',  mfa: true,  color: 4, av: 'W' },
    { id: 'u_007', name: 'Richard Hendricks', email: 'richard@piedpiper.com',workspace: 'Pied Piper',       role: 'Owner', status: 'active', last: '1d ago',  mfa: true,  color: 1, av: 'R' },
    { id: 'u_008', name: 'Gavin Belson',  email: 'gavin@hooli.xyz',          workspace: 'Hooli',            role: 'Owner', status: 'active', last: 'just now',mfa: false, color: 2, av: 'G' },
    { id: 'u_009', name: 'Sara Olin',     email: 'sara@acme.com',            workspace: 'Acme Corp',        role: 'Editor',status: 'invited',last: 'never',   mfa: false, color: 5, av: 'S' },
    { id: 'u_010', name: 'Aisha Kahn',    email: 'aisha@acme.com',           workspace: 'Acme Corp',        role: 'Editor',status: 'active', last: '3h ago',  mfa: true,  color: 3, av: 'A' },
    { id: 'u_011', name: 'Liam Park',     email: 'liam@acme.com',            workspace: 'Acme Corp',        role: 'Viewer',status: 'active', last: '1d ago',  mfa: true,  color: 4, av: 'L' },
    { id: 'u_012', name: 'Michael Scott', email: 'michael@dundermifflin.com',workspace: 'Dunder Mifflin',   role: 'Owner', status: 'active', last: '2h ago',  mfa: true,  color: 5, av: 'M' },
    { id: 'u_013', name: 'Willy Wonka',   email: 'willy@wonka.com',          workspace: 'Wonka Industries', role: 'Owner', status: 'suspended', last: '14d ago', mfa: true, color: 3, av: 'W' },
  ];

  const AUDIT = [
    { when: 'just now', actor: 'Jihad C.', action: 'paused', target: 'Initech',         reason: 'payment-pending', ip: '10.4.2.18' },
    { when: '38m ago',  actor: 'Marco',    action: 'upgraded plan', target: 'Acme Corp · Team → Enterprise', reason: 'customer-request', ip: '10.4.2.42' },
    { when: '2h ago',   actor: 'Aisha',    action: 'cancelled', target: 'Soylent Corp', reason: 'customer-request', ip: '10.4.2.18' },
    { when: '4h ago',   actor: 'Marco',    action: 'created',    target: 'Hooli (trial)', reason: 'manual onboarding', ip: '10.4.2.42' },
    { when: '6h ago',   actor: 'System',   action: 'resumed',    target: 'Wonka Industries', reason: 'payment-received', ip: 'system' },
    { when: '8h ago',   actor: 'Aisha',    action: 'reset password', target: 'eliot@globex.com', reason: 'support-ticket-2841', ip: '10.4.2.18' },
    { when: '1d ago',   actor: 'Jihad C.', action: 'impersonated', target: 'Acme Corp', reason: 'debug-issue-4129', ip: '10.4.2.18' },
    { when: '1d ago',   actor: 'Marco',    action: 'invited staff', target: 'noor@lumen.ai', reason: '—', ip: '10.4.2.42' },
    { when: '2d ago',   actor: 'System',   action: 'auto-suspended', target: 'Wonka Industries · user: willy@wonka.com', reason: 'failed-login-attempts-5', ip: 'system' },
    { when: '2d ago',   actor: 'Aisha',    action: 'refunded', target: 'Globex Inc · $1,480', reason: 'overcharge-correction', ip: '10.4.2.18' },
  ];

  /* ============ STATE ============ */
  const state = {
    companies: [...COMPANIES],
    selectedCompany: null,
  };

  /* ============ VIEW SWITCHING ============ */
  const views = document.querySelectorAll('.view');
  const breadcrumb = document.getElementById('breadcrumb');

  const viewMeta = {
    overview:         ['Lumen', 'Admin', 'Overview'],
    companies:        ['Lumen', 'Admin', 'Companies'],
    'company-detail': ['Lumen', 'Admin', 'Companies', '__name__'],
    users:            ['Lumen', 'Admin', 'Users'],
    subscriptions:    ['Lumen', 'Admin', 'Subscriptions'],
    audit:            ['Lumen', 'Admin', 'Audit log'],
    incidents:        ['Lumen', 'Admin', 'Incidents'],
    permissions:      ['Lumen', 'Admin', 'Permissions'],
    quotas:           ['Lumen', 'Admin', 'Quotas & usage'],
    quality:          ['Lumen', 'Admin', 'Data quality'],
    certifications:   ['Lumen', 'Admin', 'Certifications'],
    staff:            ['Lumen', 'Admin', 'Staff & roles'],
    settings:         ['Lumen', 'Admin', 'Settings'],
  };

  const showView = (name, ctx = {}) => {
    if (!viewMeta[name]) name = 'overview';
    views.forEach(v => v.classList.toggle('active', v.dataset.view === name));

    document.querySelectorAll('.sb-link[data-view]').forEach(l => {
      const v = l.dataset.view;
      let active = v === name;
      if (v === 'companies' && name === 'company-detail') active = true;
      l.classList.toggle('active', active);
    });

    let crumbs = viewMeta[name].slice();
    if (name === 'company-detail' && ctx.name) {
      crumbs = crumbs.map(c => c === '__name__' ? ctx.name : c);
    }
    breadcrumb.innerHTML = crumbs.map((c, i) => {
      const cls = i === crumbs.length - 1 ? 'crumb current' : 'crumb';
      const sep = i === crumbs.length - 1 ? '' : '<span class="sep">/</span>';
      return `<span class="${cls}">${c}</span>${sep}`;
    }).join('');

    document.querySelector('.main').scrollTo({ top: 0, behavior: 'instant' });
  };

  /* ============ TOAST ============ */
  const toastStack = document.getElementById('toastStack');
  const toast = (type, title, body) => {
    const icons = {
      success: '<svg viewBox="0 0 12 12" fill="none"><path d="M3 6l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      danger:  '<svg viewBox="0 0 12 12" fill="none"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
      info:    '<svg viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="currentColor" stroke-width="1.5"/></svg>',
    };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<div class="toast-icon">${icons[type] || icons.info}</div><div><div class="text-base" style="font-weight:500">${title}</div>${body ? `<div class="text-sm text-muted">${body}</div>` : ''}</div>`;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 200ms, transform 200ms';
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      setTimeout(() => el.remove(), 220);
    }, 3800);
  };

  /* ============ MODAL ============ */
  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalIcon = document.getElementById('modalIcon');
  const modalConfirm = document.getElementById('modalConfirm');

  let modalCallback = null;

  const openModal = ({ title, body, icon = 'warning', confirmLabel = 'Confirm', confirmVariant = 'btn-primary', onConfirm }) => {
    modalTitle.textContent = title;
    modalBody.innerHTML = body;
    modalIcon.className = `modal-icon ${icon}`;
    modalIcon.innerHTML = icon === 'danger'
      ? '<svg viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
      : icon === 'success'
      ? '<svg viewBox="0 0 16 16" fill="none"><path d="M4 8l3 3 6-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
      : '<svg viewBox="0 0 16 16" fill="none"><path d="M8 2L14 13H2L8 2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 7v3M8 12v0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    modalConfirm.textContent = confirmLabel;
    modalConfirm.className = `btn btn-sm ${confirmVariant}`;
    modalCallback = onConfirm;
    modal.classList.add('open');
  };
  const closeModal = () => { modal.classList.remove('open'); modalCallback = null; };

  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.querySelectorAll('[data-modal-close]').forEach(b => b.addEventListener('click', closeModal));
  modalConfirm.addEventListener('click', () => {
    if (modalCallback) modalCallback();
    closeModal();
  });

  /* ============ RENDER COMPANIES ============ */
  const fmtMoney = (n) => n === 0 ? '$0' : '$' + n.toLocaleString();
  const fmtDate = (d) => d === '—' ? d : new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const renderCompanies = (filter = 'all', search = '') => {
    const tbody = document.querySelector('#companyTable tbody');
    const filtered = state.companies.filter(c => {
      if (filter !== 'all' && c.status !== filter) return false;
      if (search) {
        const s = search.toLowerCase();
        if (!c.name.toLowerCase().includes(s) && !c.owner.toLowerCase().includes(s) && !c.id.toLowerCase().includes(s)) return false;
      }
      return true;
    });

    tbody.innerHTML = filtered.map(c => {
      const usageClass = c.usage > 85 ? 'critical' : c.usage > 70 ? 'high' : '';
      const canStart = c.status === 'paused' || c.status === 'cancelled';
      const canPause = c.status === 'active';
      const canResume = c.status === 'paused';

      return `
        <tr class="row-link" data-company-id="${c.id}">
          <td><div class="checkbox" data-checkbox></div></td>
          <td>
            <div style="display:flex; align-items:center; gap:10px">
              <div class="avatar avatar-sm color-${c.color}">${c.avatar}</div>
              <div>
                <div style="font-weight:500">${c.name}</div>
                <div class="text-xs text-faded">${c.owner}</div>
              </div>
            </div>
          </td>
          <td class="text-muted">${c.plan}</td>
          <td><span class="status ${c.status}"></span>${c.status.replace('_', ' ').replace(/^./, s => s.toUpperCase())}</td>
          <td class="text-mono">${c.users}</td>
          <td class="text-mono">${c.sources}</td>
          <td>
            <div class="usage-bar">
              <div class="usage-track"><div class="usage-fill ${usageClass}" style="width:${c.usage}%"></div></div>
              <div class="usage-text">${c.usage}%</div>
            </div>
          </td>
          <td class="text-mono">${fmtMoney(c.mrr)}</td>
          <td class="text-muted text-sm">${fmtDate(c.renews)}</td>
          <td>
            <div class="menu-trigger">
              <button class="btn btn-ghost btn-icon btn-sm" data-menu-toggle>⋯</button>
              <div class="menu">
                <div class="menu-label">Quick actions</div>
                <div class="menu-item" data-row-action="view" data-id="${c.id}"><svg viewBox="0 0 12 12" fill="none"><path d="M2 6s1.5-3 4-3 4 3 4 3-1.5 3-4 3-4-3-4-3z" stroke="currentColor" stroke-width="1.3"/><circle cx="6" cy="6" r="1.5" fill="currentColor"/></svg>View details</div>
                <div class="menu-item" data-row-action="impersonate" data-id="${c.id}"><svg viewBox="0 0 12 12" fill="none"><circle cx="6" cy="4" r="2" stroke="currentColor" stroke-width="1.3"/><path d="M2 11c0-2.2 1.8-4 4-4s4 1.8 4 4" stroke="currentColor" stroke-width="1.3"/></svg>Open as customer</div>
                <div class="menu-divider"></div>
                <div class="menu-label">Subscription</div>
                ${canStart ? `<div class="menu-item" data-row-action="start" data-id="${c.id}"><svg viewBox="0 0 12 12" fill="none"><path d="M4 2v8l6-4z" fill="currentColor"/></svg>Start / Reactivate</div>` : ''}
                ${canPause ? `<div class="menu-item" data-row-action="pause" data-id="${c.id}"><svg viewBox="0 0 12 12" fill="none"><rect x="3" y="2" width="2" height="8" fill="currentColor"/><rect x="7" y="2" width="2" height="8" fill="currentColor"/></svg>Pause subscription</div>` : ''}
                ${canResume ? `<div class="menu-item" data-row-action="resume" data-id="${c.id}"><svg viewBox="0 0 12 12" fill="none"><path d="M4 2v8l6-4z" fill="currentColor"/></svg>Resume subscription</div>` : ''}
                <div class="menu-item" data-row-action="change-plan" data-id="${c.id}"><svg viewBox="0 0 12 12" fill="none"><path d="M2 6h8M6 2l4 4-4 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>Change plan</div>
                <div class="menu-divider"></div>
                <div class="menu-item danger" data-row-action="cancel" data-id="${c.id}"><svg viewBox="0 0 12 12" fill="none"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>Cancel subscription</div>
              </div>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('rowCount').textContent = filtered.length;
  };

  /* ============ RENDER USERS ============ */
  const renderUsers = (filter = 'all', search = '') => {
    const tbody = document.querySelector('#userTable tbody');
    const filtered = USERS.filter(u => {
      if (filter !== 'all' && u.status !== filter) return false;
      if (search) {
        const s = search.toLowerCase();
        if (!u.name.toLowerCase().includes(s) && !u.email.toLowerCase().includes(s) && !u.workspace.toLowerCase().includes(s)) return false;
      }
      return true;
    });

    tbody.innerHTML = filtered.map(u => `
      <tr class="row-link">
        <td><div class="checkbox" data-checkbox></div></td>
        <td>
          <div style="display:flex; align-items:center; gap:10px">
            <div class="avatar avatar-sm color-${u.color}">${u.av}</div>
            <div>
              <div style="font-weight:500">${u.name}</div>
              <div class="text-xs text-faded">${u.email}</div>
            </div>
          </div>
        </td>
        <td class="text-muted">${u.workspace}</td>
        <td><span class="badge">${u.role}</span></td>
        <td><span class="status ${u.status === 'invited' ? 'trial' : u.status === 'suspended' ? 'past_due' : 'active'}"></span>${u.status.charAt(0).toUpperCase() + u.status.slice(1)}</td>
        <td class="text-muted text-sm">${u.last}</td>
        <td>${u.mfa ? '<span class="badge badge-success badge-dot">On</span>' : '<span class="badge badge-warning badge-dot">Off</span>'}</td>
        <td>
          <div class="menu-trigger">
            <button class="btn btn-ghost btn-icon btn-sm" data-menu-toggle>⋯</button>
            <div class="menu">
              <div class="menu-item">View profile</div>
              <div class="menu-item">Reset password</div>
              <div class="menu-item">Reset 2FA</div>
              <div class="menu-item">Impersonate</div>
              <div class="menu-divider"></div>
              ${u.status === 'suspended'
                ? '<div class="menu-item">Unsuspend</div>'
                : '<div class="menu-item danger">Suspend</div>'}
              <div class="menu-item danger">Delete user</div>
            </div>
          </div>
        </td>
      </tr>
    `).join('');

    document.getElementById('userCount').textContent = filtered.length;
  };

  /* ============ RENDER SUBSCRIPTIONS ============ */
  const renderSubs = () => {
    const tbody = document.querySelector('#subTable tbody');
    tbody.innerHTML = state.companies.map(c => {
      const canStart = c.status === 'paused' || c.status === 'cancelled';
      const canPause = c.status === 'active';

      let actionBtns = '';
      if (canStart) {
        actionBtns += `<button class="btn btn-secondary btn-sm" data-row-action="start" data-id="${c.id}">▶ Start</button>`;
      }
      if (canPause) {
        actionBtns += `<button class="btn btn-secondary btn-sm" data-row-action="pause" data-id="${c.id}">⏸ Pause</button>`;
      }
      if (c.status === 'active' || c.status === 'paused' || c.status === 'past_due') {
        actionBtns += `<button class="btn btn-danger btn-sm" data-row-action="cancel" data-id="${c.id}">Cancel</button>`;
      }

      return `
        <tr>
          <td class="text-mono text-sm">sub_${c.id.replace('wsp_', '')}</td>
          <td>
            <div style="display:flex; align-items:center; gap:10px">
              <div class="avatar avatar-sm color-${c.color}">${c.avatar}</div>
              <div>
                <div style="font-weight:500">${c.name}</div>
                <div class="text-xs text-faded">${c.owner}</div>
              </div>
            </div>
          </td>
          <td class="text-muted">${c.plan}</td>
          <td><span class="status ${c.status}"></span>${c.status.replace('_', ' ').replace(/^./, s => s.toUpperCase())}</td>
          <td class="text-mono">${fmtMoney(c.mrr)}</td>
          <td class="text-muted text-sm">${fmtDate(c.renews === '—' ? '2025-03-18' : '2025-03-18')}</td>
          <td class="text-muted text-sm">${fmtDate(c.renews)}</td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap">${actionBtns || '<span class="text-faded text-sm">—</span>'}</div>
          </td>
        </tr>
      `;
    }).join('');
  };

  /* ============ RENDER AUDIT ============ */
  const renderAudit = () => {
    const tbody = document.getElementById('auditTable');
    tbody.innerHTML = AUDIT.map(a => `
      <tr>
        <td class="text-muted text-sm">${a.when}</td>
        <td>${a.actor === 'System' ? '<span class="badge">System</span>' : '<strong style="font-weight:500">' + a.actor + '</strong>'}</td>
        <td><span class="badge ${a.action.includes('cancel') || a.action.includes('suspend') || a.action.includes('refund') ? 'badge-danger' : a.action.includes('pause') ? 'badge-warning' : a.action.includes('created') || a.action.includes('upgrade') || a.action.includes('resumed') ? 'badge-success' : ''}">${a.action}</span></td>
        <td>${a.target}</td>
        <td class="text-muted text-sm">${a.reason}</td>
        <td class="text-mono text-sm text-muted">${a.ip}</td>
      </tr>
    `).join('');
  };

  /* ============ SUBSCRIPTION ACTIONS ============ */
  const updateCompanyStatus = (id, newStatus, opts = {}) => {
    const c = state.companies.find(x => x.id === id);
    if (!c) return;
    c.status = newStatus;
    if (opts.zeroMrr) c.mrr = 0;
    renderCompanies();
    renderSubs();
  };

  const actionStart = (c) => {
    openModal({
      icon: 'success',
      title: `Reactivate ${c.name}?`,
      body: `<p>The subscription will move to <strong>Active</strong>. The customer will be billed on their next renewal date.</p><p>Plan: <code>${c.plan}</code> · MRR: <code>${fmtMoney(c.mrr || 2880)}</code></p>`,
      confirmLabel: 'Reactivate',
      confirmVariant: 'btn-brand',
      onConfirm: () => {
        updateCompanyStatus(c.id, 'active');
        toast('success', 'Subscription reactivated', `${c.name} is now active.`);
      }
    });
  };

  const actionPause = (c) => {
    openModal({
      icon: 'warning',
      title: `Pause ${c.name}?`,
      body: `
        <p>The workspace will be inaccessible to users. Billing will be suspended. You can resume anytime.</p>
        <div style="background:var(--bg-2); border:1px solid var(--border); border-radius:var(--r-2); padding:12px; margin-top:8px">
          <label class="text-xs uppercase text-faded" style="display:block; margin-bottom:6px">Reason</label>
          <select class="input" id="pauseReason">
            <option value="payment-pending">Payment pending</option>
            <option value="customer-request">Customer request</option>
            <option value="ToS-violation">ToS violation</option>
            <option value="security-incident">Security incident</option>
            <option value="other">Other</option>
          </select>
        </div>
      `,
      confirmLabel: 'Pause subscription',
      confirmVariant: 'btn-primary',
      onConfirm: () => {
        const reason = document.getElementById('pauseReason').value;
        updateCompanyStatus(c.id, 'paused');
        toast('info', 'Subscription paused', `${c.name} · reason: ${reason}`);
      }
    });
  };

  const actionResume = (c) => {
    openModal({
      icon: 'success',
      title: `Resume ${c.name}?`,
      body: `<p>The workspace will be immediately accessible. Billing will resume on the next cycle.</p>`,
      confirmLabel: 'Resume',
      confirmVariant: 'btn-brand',
      onConfirm: () => {
        updateCompanyStatus(c.id, 'active');
        toast('success', 'Subscription resumed', `${c.name} is now active again.`);
      }
    });
  };

  const actionCancel = (c) => {
    openModal({
      icon: 'danger',
      title: `Cancel ${c.name}?`,
      body: `
        <p><strong style="color:var(--danger)">This will end the subscription.</strong> The workspace will become read-only at the end of the current billing period (${fmtDate(c.renews)}), then deleted after 30 days.</p>
        <p>Lost revenue: <code>${fmtMoney(c.mrr * 12)}</code> ARR.</p>
        <div style="background:var(--bg-2); border:1px solid var(--border); border-radius:var(--r-2); padding:12px; margin-top:8px">
          <label class="text-xs uppercase text-faded" style="display:block; margin-bottom:6px">Reason</label>
          <select class="input" id="cancelReason">
            <option value="customer-request">Customer request</option>
            <option value="non-payment">Non-payment</option>
            <option value="downgrade-to-starter">Downgrading to Starter</option>
            <option value="business-shutdown">Business shut down</option>
            <option value="switched-competitor">Switched to competitor</option>
            <option value="other">Other</option>
          </select>
        </div>
      `,
      confirmLabel: 'Cancel subscription',
      confirmVariant: 'btn-danger',
      onConfirm: () => {
        const reason = document.getElementById('cancelReason').value;
        updateCompanyStatus(c.id, 'cancelled', { zeroMrr: true });
        toast('danger', 'Subscription cancelled', `${c.name} · reason: ${reason}`);
      }
    });
  };

  const actionChangePlan = (c) => {
    openModal({
      icon: 'warning',
      title: `Change plan for ${c.name}`,
      body: `
        <p>Current plan: <code>${c.plan}</code>. Pick a new plan; pro-rated billing applies automatically.</p>
        <div style="background:var(--bg-2); border:1px solid var(--border); border-radius:var(--r-2); padding:12px; margin-top:8px">
          <label class="text-xs uppercase text-faded" style="display:block; margin-bottom:6px">New plan</label>
          <select class="input" id="newPlan">
            <option value="Starter" ${c.plan==='Starter'?'selected':''}>Starter — Free</option>
            <option value="Team" ${c.plan==='Team'?'selected':''}>Team — $24 per user / mo</option>
            <option value="Enterprise" ${c.plan==='Enterprise'?'selected':''}>Enterprise — Custom</option>
          </select>
        </div>
      `,
      confirmLabel: 'Change plan',
      confirmVariant: 'btn-primary',
      onConfirm: () => {
        const newPlan = document.getElementById('newPlan').value;
        const cc = state.companies.find(x => x.id === c.id);
        const oldPlan = cc.plan;
        cc.plan = newPlan;
        renderCompanies();
        renderSubs();
        toast('success', 'Plan changed', `${c.name} · ${oldPlan} → ${newPlan}`);
      }
    });
  };

  const actionImpersonate = (c) => {
    toast('info', 'Opening as customer', `Impersonation logged in audit. Switching to ${c.name}…`);
  };

  /* ============ EVENT DELEGATION — table actions ============ */
  document.addEventListener('click', (e) => {

    // sidebar nav
    const sbLink = e.target.closest('.sb-link[data-view]');
    if (sbLink) {
      e.preventDefault();
      showView(sbLink.dataset.view);
      return;
    }

    // breadcrumb overview link (for audit)
    const auditLink = e.target.closest('[data-view="audit"]');
    if (auditLink && !sbLink) {
      showView('audit');
    }

    // segment buttons
    const segBtn = e.target.closest('.segment button');
    if (segBtn) {
      segBtn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      segBtn.classList.add('active');
      // apply filter if data-filter
      const filter = segBtn.dataset.filter;
      if (filter) {
        const table = segBtn.closest('.table-card').querySelector('table');
        if (table.id === 'companyTable') renderCompanies(filter, document.getElementById('companySearch').value);
        if (table.id === 'userTable') renderUsers(filter, document.getElementById('userSearch').value);
      }
    }

    // tabs
    const tabBtn = e.target.closest('.tabs .tab');
    if (tabBtn) {
      tabBtn.parentElement.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tabBtn.classList.add('active');
    }

    // checkbox
    const cb = e.target.closest('.checkbox');
    if (cb) {
      e.stopPropagation();
      cb.classList.toggle('checked');
      // bulk: header checks all
      if (cb.hasAttribute('data-checkbox-all')) {
        const tbl = cb.closest('table');
        tbl.querySelectorAll('tbody [data-checkbox]').forEach(c => c.classList.toggle('checked', cb.classList.contains('checked')));
      }
    }

    // row menu toggle
    const menuBtn = e.target.closest('[data-menu-toggle]');
    if (menuBtn) {
      e.stopPropagation();
      const menu = menuBtn.nextElementSibling;
      // close all others
      document.querySelectorAll('.menu.open').forEach(m => { if (m !== menu) m.classList.remove('open'); });
      menu.classList.toggle('open');
      return;
    }
    // close menus on outside click
    document.querySelectorAll('.menu.open').forEach(m => {
      if (!m.contains(e.target)) m.classList.remove('open');
    });

    // row actions (from menu OR from action buttons)
    const action = e.target.closest('[data-row-action]');
    if (action) {
      e.stopPropagation();
      const id = action.dataset.id;
      const company = state.companies.find(c => c.id === id);
      if (!company) return;
      const a = action.dataset.rowAction;

      if (a === 'view')           showView('company-detail', { name: company.name });
      else if (a === 'start')     actionStart(company);
      else if (a === 'pause')     actionPause(company);
      else if (a === 'resume')    actionResume(company);
      else if (a === 'cancel')    actionCancel(company);
      else if (a === 'change-plan') actionChangePlan(company);
      else if (a === 'impersonate') actionImpersonate(company);

      // close menu
      const menu = action.closest('.menu');
      if (menu) menu.classList.remove('open');
      return;
    }

    // row click → company detail
    const row = e.target.closest('tr[data-company-id]');
    if (row && !e.target.closest('.menu-trigger') && !e.target.closest('.checkbox')) {
      const company = state.companies.find(c => c.id === row.dataset.companyId);
      if (company) showView('company-detail', { name: company.name });
    }

    // detail page actions (header buttons)
    const detailAction = e.target.closest('#cdActions [data-action], aside [data-action]');
    if (detailAction) {
      const a = detailAction.dataset.action;
      const fakeCompany = state.companies[0]; // Acme
      if (a === 'pause') actionPause(fakeCompany);
      else if (a === 'cancel') actionCancel(fakeCompany);
      else if (a === 'change-plan') actionChangePlan(fakeCompany);
      else if (a === 'impersonate') actionImpersonate(fakeCompany);
    }

    // settings nav
    const sn = e.target.closest('.settings-nav a');
    if (sn) {
      e.preventDefault();
      sn.parentElement.querySelectorAll('a').forEach(a => a.classList.remove('active'));
      sn.classList.add('active');
    }

    // toggle switches
    const sw = e.target.closest('[data-toggle]');
    if (sw) sw.classList.toggle('on');
  });

  /* ============ SEARCH ============ */
  const companySearch = document.getElementById('companySearch');
  if (companySearch) {
    companySearch.addEventListener('input', () => {
      const filter = document.querySelector('#companyTable').closest('.table-card').querySelector('.segment .active')?.dataset.filter || 'all';
      renderCompanies(filter, companySearch.value);
    });
  }
  const userSearch = document.getElementById('userSearch');
  if (userSearch) {
    userSearch.addEventListener('input', () => {
      const filter = document.querySelector('#userTable').closest('.table-card').querySelector('.segment .active')?.dataset.filter || 'all';
      renderUsers(filter, userSearch.value);
    });
  }

  /* ============ COMMAND PALETTE ============ */
  const cmdk = document.getElementById('cmdk');
  const cmdkOpenBtn = document.getElementById('cmdkOpen');
  const openCmdk = () => { cmdk.classList.add('open'); setTimeout(() => cmdk.querySelector('input').focus(), 50); };
  const closeCmdk = () => cmdk.classList.remove('open');

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdk.classList.contains('open') ? closeCmdk() : openCmdk();
    }
    if (e.key === 'Escape') { closeCmdk(); }
  });
  if (cmdkOpenBtn) cmdkOpenBtn.addEventListener('click', openCmdk);
  cmdk.addEventListener('click', (e) => { if (e.target === cmdk) closeCmdk(); });
  cmdk.querySelectorAll('.cmdk-item').forEach(item => {
    item.addEventListener('click', () => {
      const v = item.dataset.cmdView;
      if (v) { showView(v); closeCmdk(); }
      else closeCmdk();
    });
  });

  // arrow nav in palette
  let cmdkSel = 0;
  const cmdkSelectionUpdate = () => {
    const items = cmdk.querySelectorAll('.cmdk-item');
    items.forEach((it, i) => it.classList.toggle('selected', i === cmdkSel));
    items[cmdkSel] && items[cmdkSel].scrollIntoView({ block: 'nearest' });
  };
  cmdk.addEventListener('keydown', (e) => {
    const items = cmdk.querySelectorAll('.cmdk-item');
    if (e.key === 'ArrowDown') { e.preventDefault(); cmdkSel = Math.min(cmdkSel + 1, items.length - 1); cmdkSelectionUpdate(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cmdkSel = Math.max(cmdkSel - 1, 0); cmdkSelectionUpdate(); }
    else if (e.key === 'Enter') { e.preventDefault(); items[cmdkSel] && items[cmdkSel].click(); }
  });

  /* ============ INIT ============ */
  renderCompanies();
  renderUsers();
  renderSubs();
  renderAudit();
  showView('overview');

})();
