/**
 * Routes d'authentification
 * Reproduit pages/auth/login.php, register.php, logout.php
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const { query, execute } = require('../db');

const router = express.Router();

/**
 * Remplit la session avec les infos de l'utilisateur (sans le mot de passe).
 * Reproduit le comportement PHP qui stockait tout dans $_SESSION.
 */
function populateSession(req, user) {
  req.session.user_id = user.id;
  req.session.prenom = user.prenom;
  req.session.nom = user.nom;
  req.session.email = user.email;
  req.session.role = user.role;
  req.session.telephone = user.telephone || '';
  req.session.adresse = user.adresse || '';
  req.session.ville = user.ville || '';
  req.session.code_postal = user.code_postal || '';
  req.session.province = user.province || 'QC';
}

/* ─── POST /api/auth/login ─────────────────────────────────── */
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      req.setFlash('error', 'Veuillez remplir tous les champs.');
      return res.redirect('/');
    }

    const rows = await query(
      'SELECT * FROM utilisateurs WHERE email = ? AND actif = 1',
      [email]
    );
    const user = rows[0];

    if (!user || !bcrypt.compareSync(password, user.mot_de_passe)) {
      req.setFlash('error', 'Adresse courriel ou mot de passe incorrect.');
      return res.redirect('/');
    }

    populateSession(req, user);
    req.setFlash('success', `Bon retour, ${user.prenom} !`);

    if (user.role === 'admin') return res.redirect('/pages/admin/dashboard.html');
    return res.redirect('/pages/client/accueil.html');
  } catch (err) {
    console.error('Login error:', err);
    req.setFlash('error', 'Erreur serveur.');
    res.redirect('/');
  }
});

/* ─── POST /api/auth/register ──────────────────────────────── */
router.post('/register', async (req, res) => {
  try {
    const b = req.body;
    const prenom = String(b.prenom || '').trim();
    const nom = String(b.nom || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    const confirm = String(b.confirm_password || '');
    const telephone = String(b.telephone || '').trim();
    const adresse = String(b.adresse || '').trim();
    const ville = String(b.ville || '').trim();
    const code_postal = String(b.code_postal || '').trim();
    const province = String(b.province || 'QC').trim();

    if (!prenom || !nom || !email || !password || !confirm) {
      req.setFlash('error', 'Veuillez remplir tous les champs obligatoires.');
      return res.redirect('/');
    }
    if (password.length < 6) {
      req.setFlash('error', 'Le mot de passe doit faire au moins 6 caractères.');
      return res.redirect('/');
    }
    if (password !== confirm) {
      req.setFlash('error', 'Les mots de passe ne correspondent pas.');
      return res.redirect('/');
    }

    const existing = await query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
    if (existing.length > 0) {
      req.setFlash('error', 'Cette adresse courriel est déjà utilisée.');
      return res.redirect('/');
    }

    const hash = bcrypt.hashSync(password, 10);

    const result = await execute(
      `INSERT INTO utilisateurs
        (email, mot_de_passe, prenom, nom, telephone, adresse, ville, code_postal, province)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [email, hash, prenom, nom, telephone, adresse, ville, code_postal, province]
    );

    const user = {
      id: result.insertId,
      prenom, nom, email, role: 'client',
      telephone, adresse, ville, code_postal, province,
    };
    populateSession(req, user);
    req.setFlash('success', `Bienvenue ${prenom} ! Votre compte a été créé avec succès.`);
    res.redirect('/pages/client/accueil.html');
  } catch (err) {
    console.error('Register error:', err);
    req.setFlash('error', 'Erreur serveur lors de la création du compte.');
    res.redirect('/');
  }
});

/* ─── GET /api/auth/logout ─────────────────────────────────── */
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('ecodelices.sid');
    res.redirect('/');
  });
});

module.exports = router;
