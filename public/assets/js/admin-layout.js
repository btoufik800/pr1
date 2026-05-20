/**
 * Injecte la sidebar et la topbar admin sur toutes les pages /pages/admin/
 * À inclure AVANT app.js.
 */
(function injectAdminLayout() {
  const active = document.body.dataset.adminMenu || '';
  const heading = document.body.dataset.adminTitle || 'Administration';

  const items = [
    ['Principal', [
      ['dashboard',    '📊', 'Dashboard',    '/pages/admin/dashboard.html'],
      ['utilisateurs', '👥', 'Utilisateurs', '/pages/admin/utilisateurs.html'],
      ['commandes',    '📦', 'Commandes',    '/pages/admin/commandes.html'],
    ]],
    ['Contenu', [
      ['produits', '🍓', 'Produits', '/pages/admin/produits.html'],
      ['messages', '✉️', 'Messages', '/pages/admin/messages.html'],
    ]],
    ['Compte', [
      ['site',   '🌐', 'Voir le site', '/pages/client/accueil.html'],
      ['logout', '🚪', 'Déconnexion',  '/api/auth/logout'],
    ]],
  ];

  const navHtml = items.map(([section, links]) => `
    <div class="admin-nav-section">${section}</div>
    ${links.map(([k, ico, lbl, href]) => `
      <a href="${href}" class="${k === active ? 'active' : ''}" data-key="${k}">
        <span>${ico}</span> ${lbl}
        ${k === 'messages' ? '<span class="admin-nav-badge" id="msgBadge" style="display:none"></span>' : ''}
      </a>
    `).join('')}
  `).join('');

  const html = `
    <div class="loader-wrap" id="siteLoader"><div class="loader-logo">Admin</div></div>
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="admin-sidebar-logo">
          <h2>🍓 ÉcoDélices</h2>
          <p>Interface Administrateur</p>
        </div>
        <nav class="admin-nav">${navHtml}</nav>
      </aside>
      <main class="admin-main">
        <div class="admin-topbar">
          <div>
            <div class="admin-page-title">${heading}</div>
            <div style="color:var(--text-med);font-size:.88rem;">Bienvenue, <span id="adminGreeting">Admin</span> 👋</div>
          </div>
          <div class="admin-user-row">
            <span id="adminUserFull">👑 Admin</span>
            <a href="/api/auth/logout" class="btn-nav btn-nav-outline" style="font-size:.8rem;padding:.45rem 1rem;">Déconnexion</a>
          </div>
        </div>
        <div id="adminContent"></div>
      </main>
    </div>`;

  const root = document.getElementById('adminLayout');
  if (root) root.innerHTML = html;

  // Hydrater l'utilisateur courant + flash
  fetch('/api/me', { credentials: 'same-origin' })
    .then(r => r.json())
    .then(d => {
      if (d.loggedIn) {
        document.getElementById('adminGreeting').textContent = d.user.prenom;
        document.getElementById('adminUserFull').textContent = `👑 ${d.user.prenom} ${d.user.nom}`;
      }
      if (d.flash) showToast(d.flash.msg, d.flash.type === 'success' ? 'ok' : 'err');
    });

  // Récupérer le nombre de messages non-lus pour le badge sidebar
  fetch('/api/admin/messages', { credentials: 'same-origin' })
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d) return;
      const nb = (d.messages || []).filter(m => m.lu === 0).length;
      const badge = document.getElementById('msgBadge');
      if (badge && nb > 0) {
        badge.textContent = nb;
        badge.style.display = '';
      }
    });
})();
