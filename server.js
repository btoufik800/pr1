/**
 * ÉcoDélices — serveur principal
 * Stack : Node.js + Express + MySQL (mysql2)
 *
 * Lancer en développement :
 *   npm install
 *   importer database/schema.sql dans MySQL
 *   copier .env.example en .env et adapter les valeurs
 *   npm start  (puis ouvrir http://localhost:3000)
 */
const path = require('path');
const express = require('express');
const session = require('express-session');
require('dotenv').config();

const { testConnection } = require('./src/db');
const { isLoggedIn, isAdmin, requireLogin, requireAdmin } = require('./src/middleware/auth');

const authRoutes = require('./src/routes/auth');
const apiRoutes = require('./src/routes/api');
const clientRoutes = require('./src/routes/client');
const adminRoutes = require('./src/routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

/* ─── Parsers ───────────────────────────────────────────────── */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ─── Sessions (remplace $_SESSION PHP) ─────────────────────── */
app.use(session({
  secret: process.env.SESSION_SECRET || 'ecodelices-dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,           // mettre true derrière HTTPS en prod
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 jours
    sameSite: 'lax',
  },
  name: 'ecodelices.sid',
}));

/* ─── Flash messages (équivalent setFlash/getFlash PHP) ─────── */
app.use((req, res, next) => {
  // Helper pour stocker un flash
  req.setFlash = (type, msg) => {
    req.session.flash = { type, msg };
  };
  // Helper pour récupérer + détruire un flash
  req.getFlash = () => {
    if (!req.session.flash) return null;
    const f = req.session.flash;
    delete req.session.flash;
    return f;
  };
  next();
});

/* ─── Endpoint pratique : état de session côté client ───────── */
app.get('/api/me', (req, res) => {
  if (!isLoggedIn(req)) return res.json({ loggedIn: false });
  res.json({
    loggedIn: true,
    user: {
      user_id: req.session.user_id,
      prenom: req.session.prenom,
      nom: req.session.nom,
      email: req.session.email,
      role: req.session.role,
      telephone: req.session.telephone || '',
      adresse: req.session.adresse || '',
      ville: req.session.ville || '',
      code_postal: req.session.code_postal || '',
      province: req.session.province || 'QC',
    },
    flash: req.getFlash(),
  });
});

/* ─── Routes API et auth ────────────────────────────────────── */
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/admin', adminRoutes);

/* ─── Routes pour servir les pages HTML protégées ───────────── */
const send = (file) => (req, res) => res.sendFile(path.join(PUBLIC_DIR, file));

// Page racine = login/inscription si non connecté, sinon redirige
app.get('/', (req, res) => {
  if (isAdmin(req)) return res.redirect('/pages/admin/dashboard.html');
  if (isLoggedIn(req)) return res.redirect('/pages/client/accueil.html');
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// Pages client (protégées par requireLogin)
app.get('/pages/client/accueil.html', requireLogin, send('pages/client/accueil.html'));
app.get('/pages/client/produits.html', requireLogin, send('pages/client/produits.html'));
app.get('/pages/client/profil.html', requireLogin, send('pages/client/profil.html'));
app.get('/pages/client/blog.html', requireLogin, send('pages/client/blog.html'));
app.get('/pages/client/contact.html', requireLogin, send('pages/client/contact.html'));
app.get('/pages/client/apropos.html', requireLogin, send('pages/client/apropos.html'));

// Pages admin (protégées par requireAdmin)
app.get('/pages/admin/dashboard.html', requireAdmin, send('pages/admin/dashboard.html'));
app.get('/pages/admin/commandes.html', requireAdmin, send('pages/admin/commandes.html'));
app.get('/pages/admin/produits.html', requireAdmin, send('pages/admin/produits.html'));
app.get('/pages/admin/utilisateurs.html', requireAdmin, send('pages/admin/utilisateurs.html'));
app.get('/pages/admin/messages.html', requireAdmin, send('pages/admin/messages.html'));

/* ─── Statique : CSS, JS, images ────────────────────────────── */
app.use(express.static(PUBLIC_DIR));

/* ─── 404 ───────────────────────────────────────────────────── */
app.use((req, res) => {
  res.status(404).send(`
    <div style="font-family:sans-serif;padding:3rem;text-align:center">
      <h1>404 — Page introuvable</h1>
      <p><a href="/">← Retour à l'accueil</a></p>
    </div>`);
});

/* ─── Gestion d'erreurs globale ─────────────────────────────── */
app.use((err, req, res, next) => {
  console.error('Erreur serveur :', err);
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
  res.status(500).send('Erreur serveur.');
});

/* ─── Démarrage ─────────────────────────────────────────────── */
app.listen(PORT, async () => {
  console.log('\n🌿 ÉcoDélices — serveur démarré');
  console.log(`   ► http://localhost:${PORT}`);
  await testConnection();
  console.log('\nCompte admin par défaut : admin@ecodelices.ca / admin123\n');
});
