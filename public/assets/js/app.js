/* =========================================
   ÉcoDélices — app.js — Version Node 1.0
   Toutes les URLs API pointent désormais sur l'API Express :
   /api/produit/:id, /api/article/:id, /api/panier, /api/commande
   ========================================= */

/* ---- LOADER ---- */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('siteLoader');
    if (loader) loader.classList.add('out');
  }, 600);
});

/* ---- SCROLL NAVBAR ---- */
window.addEventListener('scroll', () => {
  const nav = document.querySelector('.navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
});

/* ---- MOBILE MENU ---- */
function toggleMobileMenu() {
  const links = document.getElementById('navLinks');
  if (links) links.classList.toggle('open');
}

/* ---- SCROLL REVEAL ---- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

function observeReveals() {
  document.querySelectorAll('.reveal:not(.observed)').forEach(el => {
    el.classList.add('observed');
    revealObserver.observe(el);
  });
}
observeReveals();

/* ---- TOAST NOTIFICATIONS ---- */
function showToast(msg, type = 'ok') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  toast.addEventListener('click', () => dismissToast(toast));
  setTimeout(() => dismissToast(toast), 3500);
}
function dismissToast(toast) {
  toast.style.transition = 'opacity .3s, transform .3s';
  toast.style.opacity = '0';
  toast.style.transform = 'translateX(110%)';
  setTimeout(() => toast.remove(), 320);
}

/* ---- AUTH TABS ---- */
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  const activeTab = document.getElementById('tab-' + tab);
  if (activeTab) activeTab.classList.add('active');
  const loginForm    = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  if (loginForm && registerForm) {
    if (tab === 'login') {
      loginForm.className    = 'form-visible';
      registerForm.className = 'form-hidden';
    } else {
      registerForm.className = 'form-visible';
      loginForm.className    = 'form-hidden';
    }
  }
}

/* ---- CART OPEN / CLOSE ---- */
function openCart() {
  document.getElementById('cartSidebar')?.classList.add('open');
  document.getElementById('cartOverlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cartSidebar')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

/* ---- MODAL OPEN / CLOSE ---- */
function openModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.remove('open'); document.body.style.overflow = ''; }
}
document.addEventListener('click', (e) => {
  if (e.target.classList && e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
    document.body.style.overflow = '';
  }
});
document.addEventListener('click', (e) => {
  if (e.target.classList && e.target.classList.contains('modal-close')) {
    const ov = e.target.closest('.modal-overlay');
    if (ov) { ov.classList.remove('open'); document.body.style.overflow = ''; }
  }
});

/* ---- PRODUCT FILTER ---- */
function filterProducts(catId, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.querySelectorAll('.product-card').forEach(card => {
    const show = catId === 'all' || card.dataset.cat === String(catId);
    card.style.display = show ? '' : 'none';
    if (show) card.style.animation = 'fadeUp .4s ease';
  });
}

/* ---- BLOG FILTER ---- */
function filterBlog(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.querySelectorAll('.blog-card').forEach(card => {
    const show = cat === 'all' || card.dataset.cat === cat;
    card.style.display = show ? '' : 'none';
  });
}

/* ---- PRODUCT DETAILS MODAL ---- */
function showProductDetails(id) {
  fetch(`/api/produit/${id}`, { credentials: 'same-origin' })
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(data => {
      if (data.error) { showToast('Produit introuvable.', 'err'); return; }
      const set = (elId, val) => { const el = document.getElementById(elId); if (el) el.textContent = val; };
      set('modalProdName',   data.nom);
      set('modalProdDesc',   data.description || '');
      set('modalProdIng',    data.ingredients || '');
      set('modalProdFormat', data.format || '');
      set('modalProdPrice',  parseFloat(data.prix).toFixed(2) + ' $');
      const btn = document.getElementById('modalProdBtn');
      if (btn) btn.onclick = () => { addToCart(id, data.nom, data.prix); closeModal('productModal'); };
      openModal('productModal');
    })
    .catch(() => showToast('Erreur lors du chargement du produit.', 'err'));
}

/* ---- BLOG ARTICLE MODAL ---- */
function showArticle(id) {
  fetch(`/api/article/${id}`, { credentials: 'same-origin' })
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(data => {
      if (data.error) { showToast('Article introuvable.', 'err'); return; }
      const titleEl   = document.getElementById('modalArtTitle');
      const catEl     = document.getElementById('modalArtCat');
      const dateEl    = document.getElementById('modalArtDate');
      const contentEl = document.getElementById('modalArtContent');
      if (titleEl)   titleEl.textContent   = data.titre;
      if (catEl)     catEl.textContent     = data.categorie;
      if (dateEl)    dateEl.textContent    = new Date(data.date_publication).toLocaleDateString('fr-CA',
                                              { year: 'numeric', month: 'long', day: 'numeric' });
      if (contentEl) contentEl.innerHTML   = data.contenu;
      openModal('articleModal');
    })
    .catch(() => showToast("Erreur lors du chargement de l'article.", 'err'));
}

/* ---- CART API ---- */
function cartApiCall(body) {
  return fetch('/api/panier', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(body),
  }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
}

function addToCart(prodId, prodNom, prodPrix) {
  cartApiCall({ action: 'add', produit_id: prodId })
    .then(data => {
      if (data.success) {
        renderCart(data.cart);
        showToast(`${prodNom} ajouté au panier ✓`, 'ok');
        openCart();
      } else {
        showToast(data.message || "Erreur lors de l'ajout.", 'err');
      }
    })
    .catch(() => showToast('Erreur de connexion au serveur.', 'err'));
}

function removeFromCart(prodId) {
  cartApiCall({ action: 'remove', produit_id: prodId })
    .then(data => { if (data.success) renderCart(data.cart); })
    .catch(() => showToast('Erreur de connexion.', 'err'));
}

function changeQty(prodId, delta) {
  cartApiCall({ action: 'qty', produit_id: prodId, delta })
    .then(data => {
      if (data.success) renderCart(data.cart);
      else showToast(data.message || 'Erreur.', 'err');
    })
    .catch(() => showToast('Erreur de connexion.', 'err'));
}

/* ---- RENDER CART ---- */
const PRODUCT_ICONS = {
  'Fraises': '🍓', 'Bleuets': '🫐', 'Abricots': '🍑',
  'Framboises': '🍓', 'Poires': '🍐', 'Citrouille': '🎃'
};
function getProductIcon(name) {
  for (const [key, icon] of Object.entries(PRODUCT_ICONS)) {
    if (name.includes(key)) return icon;
  }
  return '🍯';
}

function renderCart(cart) {
  const bodyEl  = document.getElementById('cartBody');
  const badgeEl = document.querySelector('.cart-badge');
  const totalEl = document.getElementById('cartTotalPrice');
  if (!bodyEl) return;

  const totalQty  = cart.reduce((s, i) => s + parseInt(i.quantite, 10), 0);
  const sousTotal = cart.reduce((s, i) => s + parseFloat(i.prix) * parseInt(i.quantite, 10), 0);
  const taxes     = sousTotal * 0.15;
  const total     = sousTotal + taxes;

  if (badgeEl) badgeEl.textContent = totalQty;
  if (totalEl) totalEl.textContent = total.toFixed(2) + ' $';

  if (cart.length === 0) {
    bodyEl.innerHTML = `
      <div class="cart-empty-state">
        <span class="big-icon">🛒</span>
        <p>Votre panier est vide</p>
      </div>`;
    return;
  }

  const lignes = cart.map(item => {
    const prixUnit  = parseFloat(item.prix);
    const qte       = parseInt(item.quantite, 10);
    const sousLigne = prixUnit * qte;
    return `
    <div class="cart-item">
      <div class="cart-item-icon">${getProductIcon(item.nom)}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.nom}</div>
        <div class="cart-item-price">${prixUnit.toFixed(2)} $ / unité</div>
        <div class="cart-qty-controls">
          <button class="qty-btn" onclick="changeQty(${item.produit_id}, -1)" title="Diminuer">−</button>
          <span class="qty-val">${qte}</span>
          <button class="qty-btn" onclick="changeQty(${item.produit_id}, 1)"  title="Augmenter">+</button>
        </div>
        <div class="cart-item-subtotal">= <strong>${sousLigne.toFixed(2)} $</strong></div>
      </div>
      <button class="cart-remove-btn" onclick="removeFromCart(${item.produit_id})" title="Retirer">✕</button>
    </div>`;
  }).join('');

  const recap = `
    <div class="cart-recap">
      <div class="cart-recap-line"><span>Sous-total (${totalQty} art.)</span><span>${sousTotal.toFixed(2)} $</span></div>
      <div class="cart-recap-line cart-recap-taxes"><span>Taxes (15%)</span><span>${taxes.toFixed(2)} $</span></div>
    </div>`;

  bodyEl.innerHTML = lignes + recap;
}

/* ---- CHECKOUT ---- */
function showCheckout() {
  const badge = document.querySelector('.cart-badge');
  if (!badge || parseInt(badge.textContent, 10) === 0) {
    showToast('Votre panier est vide.', 'err');
    return;
  }
  fetch('/api/panier', { credentials: 'same-origin' })
    .then(r => r.json())
    .then(data => {
      const cart     = data.cart || [];
      const subtotal = cart.reduce((s, i) => s + parseFloat(i.prix) * i.quantite, 0);
      const taxes    = subtotal * 0.15;
      const total    = subtotal + taxes;
      const itemsEl  = document.getElementById('chkItems');
      if (itemsEl) {
        itemsEl.innerHTML = cart.map(i =>
          `<div class="order-line"><span>${i.nom} × ${i.quantite}</span><span>${(parseFloat(i.prix) * i.quantite).toFixed(2)} $</span></div>`
        ).join('');
      }
      const setEl = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setEl('chkSubtotal', subtotal.toFixed(2) + ' $');
      setEl('chkTaxes',    taxes.toFixed(2) + ' $');
      setEl('chkTotal',    total.toFixed(2) + ' $');
    });
  closeCart();
  openModal('checkoutModal');
}

/* ---- CHECKOUT FORM SUBMIT (AJAX) ---- */
document.addEventListener('submit', async (e) => {
  if (e.target && e.target.id === 'checkoutForm') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());
    try {
      const r = await fetch('/api/commande', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (data.success) {
        showToast(`Commande ${data.numero} confirmée 🎉`, 'ok');
        closeModal('checkoutModal');
        setTimeout(() => { window.location.href = data.redirect || '/pages/client/profil.html'; }, 800);
      } else {
        showToast(data.message || 'Erreur lors de la commande.', 'err');
      }
    } catch (err) {
      showToast('Erreur de connexion au serveur.', 'err');
    }
  }
});

/* ---- CARD NUMBER FORMATTING ---- */
document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'cardNumber') {
    e.target.value = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
  }
  if (e.target && e.target.id === 'cardExpiry') {
    e.target.value = e.target.value.replace(/\D/g, '').replace(/^(.{2})(.+)$/, '$1/$2').slice(0, 5);
  }
});

/* ---- LOAD CART ON PAGE LOAD (if user is logged in) ---- */
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('cartBody')) {
    fetch('/api/panier', { credentials: 'same-origin' })
      .then(r => r.json())
      .then(data => { if (data.success && data.cart) renderCart(data.cart); })
      .catch(() => {});
  }
});

/* ---- HELPER : échappement HTML simple ---- */
function escapeHtml(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/* ---- HELPER : afficher un flash après navigation ---- */
function showFlashFromSession() {
  fetch('/api/me', { credentials: 'same-origin' })
    .then(r => r.json())
    .then(d => {
      if (d.flash) showToast(d.flash.msg, d.flash.type === 'success' ? 'ok' : 'err');
    })
    .catch(() => {});
}

/* ---- LIBELLÉS STATUTS COMMANDE ---- */
const STATUT_LABELS = {
  en_attente:    { lab: 'En attente',    icon: '⏳' },
  confirmee:     { lab: 'Confirmée',     icon: '✓'  },
  en_preparation:{ lab: 'En préparation', icon: '⚙'  },
  expedie:       { lab: 'Expédiée',      icon: '🚚' },
  livree:        { lab: 'Livrée',        icon: '✓'  },
  annulee:       { lab: 'Annulée',       icon: '❌' },
};
