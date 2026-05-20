/**
 * Injecte la navbar, le footer, le panier latéral et les modals communs
 * dans toutes les pages client. À inclure AVANT app.js.
 *
 * Chaque page doit définir sur <body> un attribut data-current="produits"
 * (ou autre) pour activer le lien correspondant dans la navbar.
 */
(function injectClientLayout() {
  const current = document.body.dataset.current || '';
  const links = [
    ['accueil',  'Accueil'],
    ['produits', 'Nos produits'],
    ['blog',     'Blogue'],
    ['apropos',  'À propos'],
    ['contact',  'Contact'],
    ['profil',   'Mon profil'],
  ];
  const isActive = (k) => k === current ? 'active' : '';

  /* ─── LOADER + NAVBAR ─── */
  const loader = `
    <div class="loader-wrap" id="siteLoader">
      <div class="loader-logo">Éco<span>Délices</span></div>
    </div>`;

  const navbar = `
    <nav class="navbar" id="mainNav">
      <div class="nav-inner">
        <a class="nav-logo" href="/pages/client/accueil.html">
          <span class="eco">Éco</span><span class="del">Délices</span>
        </a>
        <ul class="nav-links" id="navLinks">
          ${links.map(([k, lbl]) => `<li><a href="/pages/client/${k}.html" class="${isActive(k)}">${lbl}</a></li>`).join('')}
        </ul>
        <div class="nav-actions">
          <span class="nav-greeting" id="navGreeting">👋</span>
          <button class="nav-cart-btn" onclick="openCart()" aria-label="Panier">
            🛒<span class="cart-badge" id="cartBadge">0</span>
          </button>
          <a href="/api/auth/logout" class="btn-nav btn-nav-outline">Déconnexion</a>
        </div>
        <button class="mob-toggle" onclick="toggleMobileMenu()" aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>`;

  /* ─── PANIER LATÉRAL + MODALS ─── */
  const cart = `
    <div class="cart-overlay" id="cartOverlay" onclick="closeCart()"></div>
    <div class="cart-sidebar" id="cartSidebar">
      <div class="cart-header">
        <h2>🛒 Mon Panier</h2>
        <button class="cart-close-btn" onclick="closeCart()" aria-label="Fermer">×</button>
      </div>
      <div class="cart-body" id="cartBody">
        <div class="cart-empty-state">
          <span class="big-icon">🛒</span>
          <p>Votre panier est vide</p>
        </div>
      </div>
      <div class="cart-footer">
        <div class="cart-total-row">
          <span>Total TTC</span>
          <span class="cart-total-price" id="cartTotalPrice">0.00 $</span>
        </div>
        <div style="font-family:'Montserrat',sans-serif;font-size:.74rem;color:var(--text-light);text-align:right;margin-top:-.5rem;margin-bottom:.75rem;">
          taxes (15%) incluses
        </div>
        <button class="btn-checkout" onclick="showCheckout()">Commander →</button>
      </div>
    </div>`;

  const productModal = `
    <div class="modal-overlay" id="productModal">
      <div class="modal-box">
        <div class="modal-head">
          <h2 id="modalProdName">Produit</h2>
          <button class="modal-close" onclick="closeModal('productModal')">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-label">Description</div><div class="detail-value" id="modalProdDesc"></div>
          <div class="detail-label">Ingrédients</div><div class="detail-value" id="modalProdIng"></div>
          <div class="detail-label">Format</div><div class="detail-value" id="modalProdFormat"></div>
          <div class="detail-label">Prix</div><div class="detail-price" id="modalProdPrice"></div>
          <button class="btn-submit" id="modalProdBtn" style="margin-top:1.5rem">🛒 Ajouter au panier</button>
        </div>
      </div>
    </div>`;

  const articleModal = `
    <div class="modal-overlay" id="articleModal">
      <div class="modal-box modal-lg">
        <div class="modal-head">
          <h2 id="modalArtTitle">Article</h2>
          <button class="modal-close" onclick="closeModal('articleModal')">×</button>
        </div>
        <div class="modal-body">
          <div style="display:flex;gap:1rem;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;">
            <span id="modalArtCat" style="font-family:Montserrat,sans-serif;font-size:.76rem;font-weight:800;padding:.2rem .75rem;background:var(--primary-xlight);color:var(--primary);border-radius:20px;text-transform:uppercase;letter-spacing:.4px;"></span>
            <span id="modalArtDate" style="color:var(--text-light);font-size:.85rem;"></span>
          </div>
          <div id="modalArtContent" style="line-height:1.85;color:var(--text-med);"></div>
        </div>
      </div>
    </div>`;

  const checkoutModal = `
    <div class="modal-overlay" id="checkoutModal">
      <div class="modal-box modal-lg">
        <div class="modal-head">
          <h2>Finaliser ma commande</h2>
          <button class="modal-close" onclick="closeModal('checkoutModal')">×</button>
        </div>
        <div class="modal-body">
          <form id="checkoutForm">
            <div class="order-summary">
              <div id="chkItems"></div>
              <div style="margin-top:.75rem;padding-top:.75rem;border-top:1px solid var(--border);">
                <div class="order-line"><span>Sous-total</span><span id="chkSubtotal">0.00 $</span></div>
                <div class="order-line"><span>Taxes (TPS+TVQ 15%)</span><span id="chkTaxes">0.00 $</span></div>
              </div>
              <div class="order-total"><span>Total</span><span id="chkTotal">0.00 $</span></div>
            </div>

            <div class="chk-section">
              <h3>📍 Adresse de livraison</h3>
              <div class="form-row">
                <div class="form-group"><label>Prénom *</label><input type="text" name="prenom" id="chkPrenom" required></div>
                <div class="form-group"><label>Nom *</label><input type="text" name="nom" id="chkNom" required></div>
              </div>
              <div class="form-row">
                <div class="form-group"><label>Courriel *</label><input type="email" name="email" id="chkEmail" required></div>
                <div class="form-group"><label>Téléphone *</label><input type="tel" name="telephone" id="chkTel" required></div>
              </div>
              <div class="form-group"><label>Adresse *</label><input type="text" name="adresse" id="chkAdresse" required></div>
              <div class="form-row">
                <div class="form-group"><label>Ville *</label><input type="text" name="ville" id="chkVille" required></div>
                <div class="form-group"><label>Code postal *</label><input type="text" name="code_postal" id="chkCP" required></div>
              </div>
              <div class="form-group"><label>Province *</label>
                <select name="province" id="chkProvince" required>
                  <option value="QC">Québec</option><option value="ON">Ontario</option>
                  <option value="BC">Colombie-Britannique</option><option value="AB">Alberta</option>
                  <option value="MB">Manitoba</option><option value="SK">Saskatchewan</option>
                  <option value="NS">Nouvelle-Écosse</option><option value="NB">Nouveau-Brunswick</option>
                </select>
              </div>
            </div>

            <div class="chk-section">
              <h3>💳 Informations de paiement</h3>
              <div class="form-group"><label>Numéro de carte *</label><input type="text" name="card_number" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" required></div>
              <div class="form-row">
                <div class="form-group"><label>Date d'expiration *</label><input type="text" name="card_expiry" id="cardExpiry" placeholder="MM/AA" maxlength="5" required></div>
                <div class="form-group"><label>CVV *</label><input type="text" name="card_cvv" placeholder="123" maxlength="3" pattern="\\d{3,4}" required></div>
              </div>
              <div class="form-group"><label>Nom sur la carte *</label><input type="text" name="card_name" placeholder="JEAN DUPONT" required></div>
              <p class="secure-notice">🔒 Paiement 100% simulé — aucune donnée bancaire réelle n'est transmise</p>
            </div>

            <button type="submit" class="btn-submit">✅ Confirmer et payer</button>
          </form>
        </div>
      </div>
    </div>`;

  /* ─── FOOTER ─── */
  const footer = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="footer-brand"><span class="eco">Éco</span>Délices</div>
            <p class="footer-desc">Confitures artisanales biologiques fabriquées avec passion à partir de fruits biologiques locaux, récoltés à maturité au Québec.</p>
          </div>
          <div>
            <div class="footer-col-title">Navigation</div>
            <ul class="footer-links">
              <li><a href="/pages/client/accueil.html">Accueil</a></li>
              <li><a href="/pages/client/produits.html">Nos produits</a></li>
              <li><a href="/pages/client/blog.html">Blogue</a></li>
              <li><a href="/pages/client/apropos.html">À propos</a></li>
              <li><a href="/pages/client/contact.html">Contact</a></li>
            </ul>
          </div>
          <div>
            <div class="footer-col-title">Mon compte</div>
            <ul class="footer-links">
              <li><a href="/pages/client/profil.html">Mon profil</a></li>
              <li><a href="/api/auth/logout">Déconnexion</a></li>
            </ul>
          </div>
          <div>
            <div class="footer-col-title">Contact</div>
            <div class="footer-contact-item">📍 123 Rue des Vergers<br>Montréal, QC H2X 1Y4</div>
            <div class="footer-contact-item">📞 (514) 555-0123</div>
            <div class="footer-contact-item">✉️ info@ecodelices.ca</div>
            <div class="footer-contact-item">🕐 Lun–Ven, 9h–17h</div>
          </div>
        </div>
        <div class="footer-bottom">© 2026 ÉcoDélices — Tous droits réservés. Fait avec 💚 au Québec.</div>
      </div>
    </footer>`;

  /* ─── INSERTION DANS LE DOM ─── */
  const layoutTop    = document.getElementById('layoutTop');
  const layoutBottom = document.getElementById('layoutBottom');
  if (layoutTop)    layoutTop.innerHTML    = loader + navbar + cart + productModal + articleModal + checkoutModal;
  if (layoutBottom) layoutBottom.innerHTML = footer;

  /* ─── Hydrater la session (greeting + pré-remplir checkout) ─── */
  fetch('/api/me', { credentials: 'same-origin' })
    .then(r => r.json())
    .then(d => {
      if (!d.loggedIn) return;
      const u = d.user;
      const g = document.getElementById('navGreeting');
      if (g) g.textContent = '👋 ' + u.prenom;
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
      set('chkPrenom', u.prenom);
      set('chkNom', u.nom);
      set('chkEmail', u.email);
      set('chkTel', u.telephone);
      set('chkAdresse', u.adresse);
      set('chkVille', u.ville);
      set('chkCP', u.code_postal);
      const prov = document.getElementById('chkProvince');
      if (prov && u.province) prov.value = u.province;

      if (d.flash) showToast(d.flash.msg, d.flash.type === 'success' ? 'ok' : 'err');
    })
    .catch(() => {});
})();
