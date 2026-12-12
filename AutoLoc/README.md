# AutoLoc Québec

Application web de location de véhicules. On utilise **Node.js**, **Express**, **MongoDB/Mongoose** et **Socket.IO**. Il y a aussi une interface Web avec une API REST de **15 routes** dont 5 avec une visualisation dans l'interface.

## 1. Avant démarrage

logiciels à installer avant de commencer :

- **Node.js** (version 18 ou plus récente) et npm.
- **MongoDB Community Server**, démarré localement.
- **MongoDB Database Tools** pour la commande `mongoimport` (nécessaire pour importer les données de démonstration).
- Un navigateur Web.

La connexion MongoDB est dans `src/core/database.js` :

```text
mongodb://127.0.0.1:27017/autoloc
```

La base de données est `autoloc` et le serveur écoute sur le port `3000`.

## 2. Installation

1. Décompresser le fichier `AutoLoc.zip`.
2. Ouvrir un terminal dans le dossier `AutoLoc` qui contient `package.json`.
3. Installer les dépendances :

```bash
npm install express
npm install mongoose
npm install socket.io
```
4. Changer le type du fichier dans `package.json` en `module` :

```text
"type": "module"
```

## 3. Création de la BD

Vérifier que le service MongoDB est démarré et qu'il accepte les connexions sur `127.0.0.1:27017`.

Créer ensuite la base `autoloc` ainsi que ses collections `clients`, `locations`, `vehicules` en important les données conservées dans le dossier `data/` du projet.

Les fichiers dans `data/` avec les données initiales sont :

- `data/clients.json`
- `data/vehicules.json`
- `data/locations.json`

## 4. Démarrer l'application

Dans le terminal du dossier `AutoLoc`, exécuter :

```bash
node server.js
```

Le serveur se connecte à MongoDB, puis démarre le serveur HTTP et Socket.IO. Lorsque le démarrage est réussi, le terminal affiche :

```text
API : http://localhost:3000
```

Ouvrir ensuite cette adresse dans un navigateur :

[http://localhost:3000](http://localhost:3000)

L'interface permet de consulter les véhicules, d'ajouter un client, de créer une location, de parcourir les locations par pages et de recevoir les notifications Socket.IO lors de la création d'une location.

Pour arrêter le serveur, utiliser `Ctrl + C` dans le terminal.

## 5. Les 15 routes de l'API

Les routes sont réparties selon un model de 5 routes par collection. Elles sont utilisées dans `app.js` avec les préfixes `/clients`, `/vehicules` et `/locations`.

### Véhicules — 5 routes

| Méthode | Adresse | Fonction | Interface |
|---|---|---|---|
| GET | `/vehicules` | Lister tout les véhicules | Oui |
| GET | `/vehicules/:id` | Lister un véhicule par son identifiant | Non |
| POST | `/vehicules` | Créer un véhicule | Non |
| PATCH | `/vehicules/:id` | Modifier les champs transmis d'un véhicule | Non |
| DELETE | `/vehicules/:id` | Supprimer un véhicule | Non |

### Clients — 5 routes

| Méthode | Adresse | Fonction | Interface |
|---|---|---|---|
| GET | `/clients` | Lister tout les clients | Oui |
| GET | `/clients/:id` | Lister un client par son identifiant | Non |
| POST | `/clients` | Créer un client | Oui |
| PATCH | `/clients/:id` | Modifier les champs transmis d'un client | Non |
| DELETE | `/clients/:id` | Supprimer un client | Non |

### Locations — 5 routes

| Méthode | Adresse | Fonction | Interface |
|---|---|---|---|
| GET | `/locations` | Lister tout locations avec pagination | Oui | 
| GET | `/locations/:id` | Lister une location par son identifiant | Non |
| POST | `/locations` | Créer une location | Oui |
| PATCH | `/locations/:id` | Modifier seulement le statut d'une location | Non |
| DELETE | `/locations/:id` | Supprimer une location | Non |

**Total : 15 routes.** Pour tester les routes avec un corps de requête (`POST` et `PATCH`), utiliser un client HTTP comme Postman ou ThunderClient, avec le contenu au format JSON.

### Quelques règles pour les testes

- Une location exige un client existant, un véhicule existant et un nombre de jours entier supérieur ou égal à 1.
- Un véhicule non disponible ne peut pas être loué.
- Le prix total d'une location est calculé par le serveur à partir du prix journalier et du nombre de jours.
- Le statut d'une location doit être `Confirmée`, `Terminée` ou `Annulée`.
- La suppression d'un client ou d'un véhicule lié à une location est refusée.
- La liste des locations est paginée de cinq locations par page.

## 6. Structure du projet

Ne contient pas le dossier `node_modules`

```text
AutoLoc/
├── app.js
├── server.js
├── README.md
├── Plan_test_AutoLoc.xlsx
├── package.json
├── package-lock.json
├── data/
│   ├── clients.json
│   ├── locations.json
│   └── vehicules.json
├── public/
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   └── images/
│       ├── vehicule-1.png
│       ├── vehicule-2.png
│       ├── vehicule-3.png
│       ├── vehicule-4.png
│       ├── vehicule-5.png
│       └── vehicule-6.png
└── src/
    ├── core/
    │   └── database.js
    ├── middlewares/
    │   └── errors.js
    ├── models/
    │   ├── client.model.js
    │   ├── location.model.js
    │   └── vehicule.model.js
    ├── repositories/
    │   ├── client.repository.js
    │   ├── location.repository.js
    │   └── vehicule.repository.js
    └── routes/
        ├── clients.routes.js
        ├── locations.routes.js
        └── vehicules.routes.js
```

- `server.js` : connecte MongoDB, crée le serveur HTTP et initialise Socket.IO.
- `app.js` : configure Express, les fichiers statiques, les routeurs et la gestion des erreurs.
- `src/models/` : définit les schémas Mongoose.
- `src/repositories/` : regroupe les opérations effectuées dans MongoDB.
- `src/routes/` : contient les 15 routes de l'API.
- `public/` : contient l'interface Web, ses scripts, ses styles et ses images.
- `data/` : contient les données de démonstration à importer.

## 7. Erreurs possibles

| Problème | Vérification / solution |
|---|---|
| Erreur de connexion MongoDB | Vérifier que MongoDB est démarré et écoute sur `127.0.0.1:27017`. |
| `npm` ou `node` n'est pas reconnu | Installer Node.js |
| `mongoimport` n'est pas reconnu | Installer MongoDB Database Tools et vérifier le PATH. |
| L'interface ne charge pas les données | Vérifier que le serveur est actif et que les données ont été importées dans la base `autoloc`. Il est important d'avoir le même nom de BD et de connexion `127.0.0.1:27017/autoloc` |

---
Projet **AutoLoc Québec** — guide d'installation, d'importation et de démarrage.
