# Projet final — Console de supervision d'alertes

Ce projet est une API REST avec Express, MongoDB, Mongoose, authentification JWT, rôles utilisateurs, statistiques et temps réel avec Socket.IO.

L'interface fournie permet de se connecter, consulter les alertes, créer une alerte, résoudre une alerte, supprimer une alerte et voir les statistiques selon le rôle de l'utilisateur.

---

## 1. Installation

Dans le dossier `serveur` :

```bash
npm install
```

---

## 2. Configuration

Créer un fichier `.env` dans le dossier `serveur`.

Exemple :

```txt
PORT=3000
MONGO_URI=mongodb://localhost:27017/supervision_alertes
JWT_SECRET=12345678901234567890123456789012
JWT_EXPIRATION=2h
CORS_ORIGINES=http://localhost:3000
```

Le fichier `.env` ne doit pas être remis.

Le fichier `.env.example` ou `.env.exemple` doit rester dans le projet.

---

## 3. Démarrage

D'abord, démarrer MongoDB.

Ensuite, dans le dossier `serveur` :

```bash
npm run seed
```

Puis :

```bash
npm start
```

Le serveur démarre sur :

```txt
http://localhost:3000
```

---

## 4. Comptes de démonstration

Tous les comptes utilisent le même mot de passe :

```txt
Motdepasse1!
```

| Courriel | Rôle |
|---|---|
| `lecteur@cours.qc.ca` | lecteur |
| `operateur@cours.qc.ca` | operateur |
| `administrateur@cours.qc.ca` | administrateur |
| `agent@cours.qc.ca` | operateur |

---

## 5. Droits par rôle

| Action | Lecteur | Opérateur | Administrateur |
|---|---:|---:|---:|
| Voir les alertes | oui | oui | oui |
| Voir une alerte | oui | oui | oui |
| Créer une alerte | non | oui | oui |
| Résoudre une alerte | non | oui | oui |
| Remplacer une alerte | non | non | oui |
| Supprimer une alerte | non | non | oui |
| Voir les statistiques | non | non | oui |

---

## 6. Routes d'authentification

### Inscription

```txt
POST /api/auth/inscription
```

Corps JSON :

```json
{
  "courriel": "nouveau@cours.qc.ca",
  "nom": "Nouvel utilisateur",
  "motDePasse": "Motdepasse1!"
}
```

Succès :

```txt
201 Created
```

---

### Connexion

```txt
POST /api/auth/connexion
```

Corps JSON :

```json
{
  "courriel": "administrateur@cours.qc.ca",
  "motDePasse": "Motdepasse1!"
}
```

Succès :

```json
{
  "message": "Connexion réussie.",
  "token": "...",
  "utilisateur": {
    "id": "...",
    "courriel": "administrateur@cours.qc.ca",
    "nom": "Administrateur Demo",
    "role": "administrateur"
  }
}
```

---

### Profil courant

```txt
GET /api/auth/moi
```

Cette route demande un jeton JWT.

Header :

```txt
Authorization: Bearer VOTRE_TOKEN
```

---

## 7. Routes des alertes

Toutes les routes `/api/alertes` demandent un jeton JWT.

Header :

```txt
Authorization: Bearer VOTRE_TOKEN
```

### Lister les alertes

```txt
GET /api/alertes
```

Paramètres acceptés :

```txt
niveau
type
resolue
q
since
until
sort
order
page
limit
```

Exemple :

```txt
GET /api/alertes?niveau=critique&page=1&limit=10
```

---

### Obtenir une alerte

```txt
GET /api/alertes/:id
```

---

### Créer une alerte

Accès : opérateur et administrateur.

```txt
POST /api/alertes
```

Corps JSON :

```json
{
  "source": "Station météo",
  "type": "temperature",
  "niveau": "critique",
  "message": "Température trop élevée détectée dans la salle serveur"
}
```

Le serveur ajoute automatiquement :

```txt
horodatage
resolue
resolueAt
creePar
createdAt
updatedAt
```

---

### Remplacer une alerte

Accès : administrateur seulement.

```txt
PUT /api/alertes/:id
```

Corps JSON :

```json
{
  "source": "Station météo",
  "type": "temperature",
  "niveau": "avertissement",
  "message": "Température élevée"
}
```

---

### Résoudre une alerte

Accès : opérateur et administrateur.

```txt
PATCH /api/alertes/:id/resolue
```

Le serveur ajoute automatiquement :

```txt
resolue: true
resolueAt
resoluePar
```

---

### Supprimer une alerte

Accès : administrateur seulement.

```txt
DELETE /api/alertes/:id
```

Avant la suppression, une trace est conservée dans la collection d'audit.

---

## 8. Audit de suppression

Quand une alerte est supprimée, une trace est enregistrée dans la collection :

```txt
alerteauditsupressions
```

La trace contient :

```txt
alerteId
supprimeePar
supprimeeLe
apercuSource
apercuNiveau
createdAt
updatedAt
```

Exemple de vérification dans MongoDB :

```bash
mongosh
```

Puis :

```js
use supervision_alertes
db.alerteauditsupressions.find().pretty()
```

---

## 9. Statistiques

Accès : administrateur seulement.

```txt
GET /api/statistiques
```

Réponse attendue :

```json
{
  "alertesParNiveau": {
    "info": 2,
    "avertissement": 3,
    "critique": 3
  },
  "alertesResoluesVsOuvertes": {
    "resolues": 3,
    "ouvertes": 4
  },
  "topSources": [
    {
      "source": "Station météo",
      "compte": 2
    }
  ],
  "totalAlertes24h": 7
}
```

Les chiffres peuvent changer selon les tests faits.

---

## 10. Socket.IO

Socket.IO est branché sur le même serveur HTTP que Express.

Le client doit envoyer le jeton JWT pendant la connexion socket.

Événements envoyés par le serveur :

| Événement | Moment |
|---|---|
| `alerte:nouvelle` | après création d'une alerte |
| `alerte:resolue` | après résolution d'une alerte |
| `alerte:supprimee` | après suppression d'une alerte |

Avec Socket.IO, le tableau de bord se met à jour automatiquement sans F5.

---

## 11. Agent météo simulé

Le dossier `agent-alertes` contient un agent simulé.

Il se connecte avec :

```txt
agent@cours.qc.ca
Motdepasse1!
```

Puis il lit des capteurs simulés :

```txt
temperature
humidite
vent
pression
```

Si une valeur dépasse les seuils, il publie une alerte avec :

```txt
POST /api/alertes
```

Pour démarrer l'agent, ouvrir un deuxième terminal :

```bash
cd ../agent-alertes
node publier.js
```

Le serveur doit déjà être démarré dans un autre terminal.

---

## 12. Scénario de démonstration

### Étape 1 — Préparer le projet

Dans `serveur` :

```bash
npm install
npm run seed
npm start
```

### Étape 2 — Ouvrir l'interface

Ouvrir :

```txt
interface-fournie/index.html
```

### Étape 3 — Tester lecteur

Connexion :

```txt
lecteur@cours.qc.ca
Motdepasse1!
```

Résultat attendu :

```txt
Le lecteur peut voir les alertes.
Le lecteur ne peut pas créer, résoudre ou supprimer.
```

### Étape 4 — Tester opérateur

Connexion :

```txt
operateur@cours.qc.ca
Motdepasse1!
```

Résultat attendu :

```txt
L'opérateur peut voir les alertes.
L'opérateur peut créer une alerte.
L'opérateur peut résoudre une alerte.
L'opérateur ne peut pas supprimer.
```

### Étape 5 — Tester administrateur

Connexion :

```txt
administrateur@cours.qc.ca
Motdepasse1!
```

Résultat attendu :

```txt
L'administrateur peut tout faire.
Il peut voir les statistiques.
Il peut supprimer une alerte.
La suppression crée une trace d'audit.
```

### Étape 6 — Tester Socket.IO

Ouvrir deux onglets du tableau de bord.

Créer ou résoudre une alerte dans un onglet.

Résultat attendu :

```txt
L'autre onglet se met à jour automatiquement sans F5.
```

### Étape 7 — Tester l'agent météo

Dans un deuxième terminal :

```bash
cd agent-alertes
node publier.js
```

Résultat attendu :

```txt
Agent connecté.
Lecture : ... OK
Publication : ALERTE ...
```

Les alertes publiées par l'agent apparaissent automatiquement dans le tableau de bord.

---

## 13. Structure du serveur

```txt
serveur/
├── app.js
├── socket.js
├── package.json
├── package-lock.json
├── README.md
├── .env.example
├── .gitignore
├── config/
│   ├── bd.js
│   └── config.js
├── modeles/
│   ├── Alerte.js
│   ├── Utilisateur.js
│   └── AlerteAuditSupression.js
├── services/
│   ├── alertes.service.js
│   ├── auth.service.js
│   ├── requete.js
│   └── statistiques.service.js
├── controleurs/
│   ├── alertes.controleur.js
│   ├── auth.controleur.js
│   ├── statistiques.controleur.js
│   └── erreurs.js
├── middlewares/
│   └── auth.middleware.js
├── routes/
│   ├── alertes.routes.js
│   ├── auth.routes.js
│   └── statistiques.routes.js
├── donnees/
│   └── seed.js
└── tests-insomnia/
    └── collection-projet-final.json
```

---

## 14. Remise

À remettre :

```txt
serveur/
agent-alertes/
interface-fournie/
```

Ne pas remettre :

```txt
node_modules/
.env
```

À garder dans la remise :

```txt
.env.example
.gitignore
README.md
package.json
package-lock.json
```

Le fichier `.gitignore` doit contenir :

```txt
node_modules/
.env
```
