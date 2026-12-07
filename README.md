# AutoLoc Québec

Application web de location de véhicules. Le projet utilise **Node.js**, **Express**, **MongoDB/Mongoose** et **Socket.IO**. Il comprend une interface Web, une API REST de **15 routes obligatoires** et des données de démonstration.

## 1. Prérequis

Installer les logiciels suivants avant de commencer :

- **Node.js** (version 18 ou plus récente) et npm.
- **MongoDB Community Server**, démarré localement.
- **MongoDB Database Tools** pour disposer de la commande `mongoimport` (nécessaire pour importer les données de démonstration).
- Un navigateur Web.

La connexion MongoDB est configurée dans `src/core/database.js` :

```text
mongodb://127.0.0.1:27017/Autoloc
```

La base de données utilisée est donc `Autoloc`. Le serveur Web écoute sur le port `3000`.

## 2. Installation du projet

1. Décompresser le fichier `AutoLoc.zip`.
2. Ouvrir un terminal dans le dossier `AutoLoc` (le dossier qui contient `package.json`).
3. Installer les dépendances :

```bash
npm install
```

Les dépendances principales (`express`, `mongoose` et `socket.io`) sont déclarées dans `package.json`.

## 3. Démarrer MongoDB

Avant de lancer l'application, vérifier que le service MongoDB est démarré et qu'il accepte les connexions sur `127.0.0.1:27017`.

La base `Autoloc` et les collections seront créées automatiquement par MongoDB lors de l'importation ou de l'enregistrement des premières données.

## 4. Importer les données de démonstration

Les fichiers JSON fournis dans `data/` contiennent les données initiales :

- `data/clients.json`
- `data/vehicules.json`
- `data/locations.json`

Ouvrir un terminal dans le dossier `AutoLoc`, puis importer les collections dans cet ordre. L'ordre est important puisque les locations font référence aux identifiants des clients et des véhicules.

```bash
mongoimport --uri="mongodb://127.0.0.1:27017/Autoloc" --collection=clients --file=data/clients.json --jsonArray --drop

mongoimport --uri="mongodb://127.0.0.1:27017/Autoloc" --collection=vehicules --file=data/vehicules.json --jsonArray --drop

mongoimport --uri="mongodb://127.0.0.1:27017/Autoloc" --collection=locations --file=data/locations.json --jsonArray --drop
```

**Attention :** l'option `--drop` supprime la collection visée avant de la réimporter. Elle est pratique pour réinitialiser les données de démonstration, mais ne doit pas être utilisée si l'on souhaite conserver les données déjà présentes.

Les fichiers utilisent le format JSON étendu de MongoDB (`$oid` et `$date`), pris en charge par `mongoimport`.

Si `mongoimport` n'est pas reconnu, installer les **MongoDB Database Tools**, puis rouvrir le terminal. Il est aussi possible d'importer les trois fichiers avec MongoDB Compass, en choisissant la base `Autoloc` et les collections `clients`, `vehicules` et `locations`.

## 5. Démarrer l'application

Dans le dossier `AutoLoc`, exécuter :

```bash
node server.js
```

Le serveur se connecte d'abord à MongoDB, puis démarre le serveur HTTP et Socket.IO. Lorsque le démarrage est réussi, le terminal affiche :

```text
API : http://localhost:3000
```

Ouvrir ensuite cette adresse dans un navigateur :

[http://localhost:3000](http://localhost:3000)

L'interface permet de consulter les véhicules, d'ajouter un client, de créer une location, de parcourir les locations par pages et de recevoir les notifications Socket.IO lors de la création d'une location.

Pour arrêter le serveur, utiliser `Ctrl + C` dans le terminal.

## 6. Les 15 routes de l'API (obligatoires)

Les routes sont réparties en trois groupes de cinq. Elles sont montées dans `app.js` avec les préfixes `/clients`, `/vehicules` et `/locations`.

### Clients — 5 routes

| Méthode | Adresse | Fonction |
|---|---|---|
| GET | `/clients` | Obtenir la liste des clients |
| GET | `/clients/:id` | Obtenir un client par son identifiant |
| POST | `/clients` | Ajouter un client |
| PATCH | `/clients/:id` | Modifier les champs transmis d'un client |
| DELETE | `/clients/:id` | Supprimer un client s'il n'est associé à aucune location |

### Véhicules — 5 routes

| Méthode | Adresse | Fonction |
|---|---|---|
| GET | `/vehicules` | Obtenir la liste des véhicules |
| GET | `/vehicules/:id` | Obtenir un véhicule par son identifiant |
| POST | `/vehicules` | Ajouter un véhicule |
| PATCH | `/vehicules/:id` | Modifier les champs transmis d'un véhicule |
| DELETE | `/vehicules/:id` | Supprimer un véhicule s'il n'est associé à aucune location |

### Locations — 5 routes

| Méthode | Adresse | Fonction |
|---|---|---|
| GET | `/locations` | Obtenir les locations avec pagination |
| GET | `/locations/:id` | Obtenir une location par son identifiant |
| POST | `/locations` | Créer une location |
| PATCH | `/locations/:id` | Modifier le statut d'une location |
| DELETE | `/locations/:id` | Supprimer une location |

**Total : 15 routes.** Les trois groupes de routes sont enregistrés dans `app.js`. Pour tester les routes qui nécessitent un corps de requête (`POST` et `PATCH`), utiliser un client HTTP comme Postman ou Insomnia, avec le contenu au format JSON et l'en-tête `Content-Type: application/json`.

### Quelques règles de fonctionnement

- Une location exige un client existant, un véhicule existant et un nombre de jours entier supérieur ou égal à 1.
- Un véhicule non disponible ne peut pas être loué.
- Le prix total d'une location est calculé par le serveur à partir du prix journalier et du nombre de jours.
- Le statut d'une location doit être `Confirmée`, `Terminée` ou `Annulée`.
- La suppression d'un client ou d'un véhicule lié à une location est refusée.
- La liste des locations est paginée à raison de cinq locations par page.

## 7. Structure du projet

```text
AutoLoc/
├── app.js
├── server.js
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

## 8. Dépannage

| Problème | Vérification / solution |
|---|---|
| Erreur de connexion MongoDB | Vérifier que MongoDB est démarré et écoute sur `127.0.0.1:27017`. |
| `npm` ou `node` n'est pas reconnu | Installer Node.js, puis rouvrir le terminal. |
| `mongoimport` n'est pas reconnu | Installer MongoDB Database Tools et vérifier le PATH. |
| Le port 3000 est déjà utilisé | Arrêter l'autre processus qui utilise ce port avant de démarrer AutoLoc. |
| L'interface ne charge pas les données | Vérifier que le serveur est actif et que les données ont été importées dans la base `Autoloc`. |

---
Projet **AutoLoc Québec** — guide d'installation, d'importation et de démarrage.
