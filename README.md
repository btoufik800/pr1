# ÉcoDélices — Site vitrine + blog + e-commerce (Node.js)

Site web complet pour ÉcoDélices, petite entreprise de confitures artisanales bio.
Conversion fidèle de la version PHP originale vers une stack 100 % JavaScript.

## Stack technique

| Couche       | Technologie                                                              |
|--------------|--------------------------------------------------------------------------|
| Frontend     | HTML5 + CSS3 + JavaScript vanille (pas de framework, pas de build)       |
| Backend      | Node.js (≥ 18) + Express 4                                               |
| Base de données | MySQL / MariaDB (schéma fourni)                                       |
| Sessions     | `express-session` (cookie httpOnly)                                      |
| Mots de passe | `bcryptjs` (hash compatible avec les hash PHP `$2y$`)                   |

Aucune ligne de PHP. Toute la logique métier (panier, commandes, blog, admin)
est portée vers des routes Express qui exposent une API JSON, consommée par les pages HTML
via `fetch()`.

---

## 1. Pré-requis

- **Node.js 18 ou plus** — vérifier avec `node -v`
- **MySQL ou MariaDB** — via XAMPP, WAMP, MAMP, ou installation native
- Un éditeur de texte (VS Code recommandé)

---

## 2. Installation

```bash
# Dans un terminal, dans le dossier du projet :
cd ecodelices_node

# 1) Installer les dépendances Node
npm install

# 2) Configurer l'environnement
copy .env.example .env       # Windows
# cp .env.example .env       # macOS / Linux
# puis éditer .env pour mettre votre mot de passe MySQL
```

---

## 3. Création de la base de données

Démarrer MySQL (XAMPP / WAMP / service) puis :

### Option A — via phpMyAdmin
1. Ouvrir `http://localhost/phpmyadmin`
2. Cliquer sur **Importer**
3. Sélectionner `database/schema.sql`
4. Cliquer sur **Exécuter**

### Option B — via la ligne de commande
```bash
mysql -u root -p < database/schema.sql
```

Cela crée la base `ecodelices_db`, toutes les tables et y insère :
- 1 compte administrateur (`admin@ecodelices.ca` / `admin123`)
- 4 catégories de saisons
- 6 produits de démo
- 3 articles de blog

---

## 4. Démarrage du serveur

```bash
npm start
```

Sortie attendue :

```
🌿 ÉcoDélices — serveur démarré
   ► http://localhost:3000
✓ Connexion MySQL OK (base : ecodelices_db)
```

Ouvrir **http://localhost:3000** dans le navigateur.

Connexion admin de test : `admin@ecodelices.ca` / `admin123`.

Pour le développement (rechargement automatique sur Node 18+) :
```bash
npm run dev
```

---

## 5. Arborescence du projet

```
ecodelices_node/
├── server.js                     # Point d'entrée Express
├── package.json
├── .env.example                  # Variables d'environnement à copier en .env
├── database/
│   └── schema.sql                # Création BDD + données de démo
├── src/
│   ├── db.js                     # Pool MySQL2
│   ├── middleware/
│   │   └── auth.js               # requireLogin / requireAdmin / requireApi*
│   └── routes/
│       ├── auth.js               # POST /api/auth/login, /register, GET /logout
│       ├── api.js                # produits, articles, panier, commande
│       ├── client.js             # /api/client/profil, /contact
│       └── admin.js              # /api/admin/* (CRUD complet)
└── public/
    ├── index.html                # Login + inscription (page d'accueil)
    ├── assets/
    │   ├── css/style.css         # Charte graphique complète (vert / beige)
    │   └── js/
    │       ├── app.js            # Logique commune (panier, modals, toast…)
    │       ├── partials.js       # Injecte navbar/footer dans pages client
    │       └── admin-layout.js   # Injecte sidebar/topbar dans pages admin
    └── pages/
        ├── client/
        │   ├── accueil.html
        │   ├── produits.html
        │   ├── blog.html
        │   ├── apropos.html
        │   ├── contact.html
        │   └── profil.html
        └── admin/
            ├── dashboard.html
            ├── commandes.html
            ├── produits.html
            ├── utilisateurs.html
            └── messages.html
```

---

## 6. Endpoints API

Tous les endpoints `/api/*` (sauf `/auth/login`, `/auth/register`, `/me`) exigent une session active.
Les endpoints `/api/admin/*` exigent en plus le rôle administrateur.

### Authentification
| Méthode | URL                   | Description                              |
|---------|------------------------|------------------------------------------|
| POST    | `/api/auth/login`      | Connexion (form url-encoded)             |
| POST    | `/api/auth/register`   | Création de compte                       |
| GET     | `/api/auth/logout`     | Déconnexion                              |
| GET     | `/api/me`              | Renvoie l'utilisateur courant + flash    |

### API client (utilisateur connecté)
| Méthode | URL                          |
|---------|------------------------------|
| GET     | `/api/accueil`               |
| GET     | `/api/produits`              |
| GET     | `/api/produit/:id`           |
| GET     | `/api/articles`              |
| GET     | `/api/article/:id`           |
| GET     | `/api/panier`                |
| POST    | `/api/panier` (action add/remove/qty) |
| POST    | `/api/commande`              |
| GET     | `/api/client/profil`         |
| POST    | `/api/client/profil`         |
| POST    | `/api/client/contact`        |

### API admin
| Méthode | URL                              |
|---------|----------------------------------|
| GET     | `/api/admin/dashboard`           |
| GET     | `/api/admin/commandes`           |
| POST    | `/api/admin/commande/statut`     |
| GET     | `/api/admin/produits`            |
| POST    | `/api/admin/produits` (add/edit/delete/restore) |
| GET     | `/api/admin/utilisateurs`        |
| POST    | `/api/admin/utilisateur`         |
| GET     | `/api/admin/messages`            |
| POST    | `/api/admin/message`             |
| GET/POST| `/api/admin/articles`            |

---

## 7. Logique métier reprise du PHP original

- **Taxes** : 15 % du sous-total (TPS+TVQ Québec arrondi), arrondi à 2 décimales.
- **Numéro de commande** : `CMD-AAAAMMJJ-NNNN` (NNNN = nombre aléatoire 4 chiffres),
  vérifié unique par boucle.
- **Stock** : décrémenté à la commande via `GREATEST(0, stock - ?)`.
- **Soft delete** des produits/articles via la colonne `actif`.
- **Hash mot de passe** : `bcryptjs` (compatible `$2y$` PHP).
- **Sessions** persistantes 7 jours.

---

## 8. Dépannage

### « Cannot connect to MySQL »
- Vérifier que MySQL est démarré.
- Vérifier les valeurs `DB_*` dans `.env`.
- Sur XAMPP, le mot de passe par défaut est souvent vide ou `root`.

### « Port 3000 already in use »
- Modifier `PORT=3001` (ou autre) dans `.env`.

### Le mot de passe admin ne fonctionne pas
- Le hash bcrypt fourni dans `schema.sql` correspond bien à `admin123`.
- Si la base a été migrée depuis l'ancienne version PHP, l'ancien hash (`$2y$10$92IXUNpkjO0...`)
  est lui aussi compatible — bcryptjs accepte `$2y$`, `$2a$`, `$2b$`.

### Session perdue à chaque rafraîchissement
- En dev, vérifier que le navigateur accepte les cookies sur `http://localhost`.
- En production HTTPS, passer `cookie.secure = true` dans `server.js`.

---

## 9. Différences avec la version PHP

| Aspect              | PHP                              | Node.js                                  |
|---------------------|----------------------------------|------------------------------------------|
| Rendu des pages     | Server-side (chaque page = .php) | HTML statique + données via fetch()      |
| Sessions            | `$_SESSION`                      | `express-session` (cookie signé)         |
| Connexion BDD       | PDO                              | mysql2/promise (pool)                    |
| Mot de passe        | `password_hash` / `password_verify` | `bcryptjs` (compatible PHP)           |
| API JSON            | Endpoints `.php` séparés         | Routes Express groupées                  |
| Contact (client)    | POST sur `contact.php` (page)    | POST `/api/client/contact` (JSON, AJAX)  |
| Checkout            | Soumission HTML classique        | Soumission AJAX → JSON                   |

Le résultat utilisateur final est identique : même charte graphique, même flux,
mêmes URLs lisibles (`/pages/client/produits.html` au lieu de `produits.php`).

---

## 10. Pour aller plus loin

- Ajouter un upload d'images produits (multer)
- Ajouter une newsletter (table `newsletter_emails`)
- Mettre l'application derrière HTTPS + `cookie.secure = true`
- Externaliser la session dans Redis pour le scaling
- Ajouter une vraie passerelle de paiement (Stripe)

Bonne dégustation ! 🍯
#   p r 1  
 