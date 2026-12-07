// =====================================================================
// SCRIPT.JS — CODE EXÉCUTÉ DANS LE NAVIGATEUR (AutoLoc Québec)
// Méthode reprise de Défi Gourmand (Fetch + cartes) et de
// Plan de gang Québec (formulaires + Socket.IO).
//
// PARTIE 1 (blocs 1 à 6) : véhicules, listes déroulantes, ajout d'un client.
// PARTIE 2 (blocs 7 à 10) : location, tableau paginé, notifications.
// =====================================================================


// #####################################################################
// ############################  PARTIE 1  #############################
// #####################################################################

// =====================================================================
// BLOC 1 — CONNEXION SOCKET.IO ET ACCÈS AUX ÉLÉMENTS
// io() vient du fichier /socket.io/socket.io.js chargé dans index.html.
// =====================================================================

const socket = io();

// Comme Défi Gourmand : retrouver un élément HTML à partir de son id.
const champ = id => document.getElementById(id);

// Page du tableau des locations actuellement affichée (utilisée en partie 2).
let pageActuelle = 1;

// =====================================================================
// BLOC 2 — LIRE LA RÉPONSE DU SERVEUR
// Comme le bloc 7 de Défi Gourmand.
// Notre API renvoie les erreurs au format { code, erreur } :
// on lit donc donnees.erreur (et non donnees.message).
// =====================================================================

async function lire(reponse) {
    const donnees = await reponse.json(); // Texte JSON → objet ou tableau JS.
    if (!reponse.ok) throw new Error(donnees.erreur); // Exemple : 404, 409, 422.
    return donnees;
}

// =====================================================================
// BLOC 3 — LANCER UNE ACTION ET AFFICHER LES ERREURS
// Comme le bloc 8 de Défi Gourmand.
// Les messages s'affichent dans <p id="resultat">, sans recharger la page.
// =====================================================================

async function executer(action) {
    try { await action(); }
    catch (erreur) { champ('resultat').textContent = 'Erreur : ' + erreur.message; }
}

// =====================================================================
// BLOC 4 — VÉHICULES : GET /vehicules
// 1. Récupérer les véhicules.
// 2. Construire une carte par véhicule dans <section id="liste">.
// 3. Remplir la liste déroulante des véhicules du formulaire de location.
// =====================================================================

async function chargerVehicules() {
    const reponse = await fetch('/vehicules'); // GET est la méthode par défaut.
    const vehicules = await lire(reponse);
    dessinerVehicules(vehicules);
    remplirVehicules(vehicules);
}

function dessinerVehicules(vehicules) {
    // Vider les anciennes cartes pour éviter les doublons.
    champ('liste').replaceChildren();

    for (const v of vehicules) {
        const carte = document.createElement('article');

        // Photographie : la propriété image contient le nom du fichier (ex. vehicule-1.png).
        const photo = document.createElement('img');
        photo.src = 'images/' + v.image;
        photo.alt = v.marque + ' ' + v.modele;

        const titre = document.createElement('h3');
        titre.textContent = v.marque + ' ' + v.modele;

        // textContent écrit du texte, sans l'interpréter comme du code HTML.
        const details = document.createElement('p');
        details.textContent = v.annee + ' · ' + v.categorie + ' · ' + v.transmission;

        const prix = document.createElement('p');
        prix.textContent = v.prixJour + ' $ / jour';

        const dispo = document.createElement('p');
        dispo.textContent = v.disponible ? 'Disponible' : 'Non disponible';

        // Bouton Louer : sélectionne ce véhicule dans le formulaire de location.
        const bouton = document.createElement('button');
        bouton.textContent = 'Louer';
        bouton.disabled = !v.disponible; // Impossible de louer un véhicule non disponible.
        bouton.onclick = () => {
            champ('vehicule').value = v._id; // La valeur des options est l'identifiant.
            champ('jours').focus();          // Placer le curseur dans le champ des jours.
            champ('resultat').textContent = 'Véhicule choisi : ' + v.marque + ' ' + v.modele;
        };

        carte.append(photo, titre, details, prix, dispo, bouton);
        champ('liste').append(carte);
    }
}

function remplirVehicules(vehicules) {
    champ('vehicule').replaceChildren();
    for (const v of vehicules) {
        const option = document.createElement('option');
        option.value = v._id; // On envoie l'identifiant au serveur.
        option.textContent = v.marque + ' ' + v.modele + ' (' + v.prixJour + ' $ / jour)';
        option.disabled = !v.disponible;
        champ('vehicule').append(option);
    }
}

// =====================================================================
// BLOC 5 — CLIENTS : GET /clients
// Remplir la liste déroulante des clients avec leurs identifiants.
// =====================================================================

async function chargerClients() {
    const reponse = await fetch('/clients');
    const clients = await lire(reponse);

    champ('client').replaceChildren();
    for (const c of clients) {
        const option = document.createElement('option');
        option.value = c._id;
        option.textContent = c.prenom + ' ' + c.nom;
        champ('client').append(option);
    }
}

// =====================================================================
// BLOC 6 — AJOUTER UN CLIENT : POST /clients
// Comme le formulaire de Plan de gang Québec (TODO 4) :
// preventDefault empêche le rechargement de la page.
// =====================================================================

champ('clientForm').onsubmit = (event) => {
    event.preventDefault();
    executer(() => ajouterClient(event.target));
};

async function ajouterClient(formulaire) {
    // Les champs du formulaire ont un attribut name (nom, prenom, ...).
    // querySelector retrouve chaque champ à l'intérieur du formulaire.
    const client = {};
    for (const nom of ['nom', 'prenom', 'courriel', 'telephone', 'ville']) {
        client[nom] = formulaire.querySelector('[name=' + nom + ']').value.trim();
    }

    const reponse = await fetch('/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, // Format envoyé.
        body: JSON.stringify(client)                     // Objet JavaScript → texte JSON.
    });
    const nouveau = await lire(reponse); // 422 (invalide) ou 409 (courriel déjà utilisé) → catch.

    formulaire.reset();                // Vider le formulaire.
    await chargerClients();            // Actualiser la liste des clients.
    champ('client').value = nouveau._id; // Sélectionner le nouveau client.
    champ('resultat').textContent = 'Client ajouté : ' + nouveau.prenom + ' ' + nouveau.nom;
}


// #####################################################################
// ############################  PARTIE 2  #############################
// ############################   (TODO)   #############################
// #####################################################################
// Fonctions déjà disponibles (partie 1) :
//   champ(id)        → document.getElementById(id)
//   lire(reponse)    → lit le JSON ; lance une erreur si le code HTTP n'est pas 2xx
//   executer(action) → lance l'action et affiche l'erreur dans #resultat
//   pageActuelle     → page du tableau actuellement affichée
//   socket           → connexion Socket.IO déjà ouverte
//
// Éléments HTML à utiliser (index.html) :
//   #form (formulaire), #client, #vehicule, #jours, #resultat,
//   #locations (ul), #prev, #page, #next, #notifications (ul)
// =====================================================================

// =====================================================================
// BLOC 7 — NOUVELLE LOCATION : POST /locations
// Cours : Plan de gang Québec, public/app.js, TODO 4 (fetch POST en JSON)
//         Défi Gourmand, app.js, BLOC 4 (ajouter)
// =====================================================================

champ('form').onsubmit = (event) => {
    event.preventDefault();
    executer(creerLocation);
};

async function creerLocation() {
    // TODO 7.1 : construire l'objet à envoyer avec 3 propriétés :
    //   client   → champ('client').value
    //   vehicule → champ('vehicule').value
    //   jours    → Number(champ('jours').value)
    //   ATTENTION : sans Number(), jours est un texte ("3") et le serveur répond 422.
    const location = {
        client: champ('client').value,
        vehicule: champ('vehicule').value,
        jours: Number(champ('jours').value),
    }

    // TODO 7.2 : envoyer l'objet avec fetch('/locations', { method: 'POST', headers, body }).
    //   Même forme que ajouterClient (bloc 6).
    const reponse = await fetch('/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, // Format envoyé.
        body: JSON.stringify(location)                     // Objet JavaScript → texte JSON.
    });

    // TODO 7.3 : lire la réponse avec lire(reponse) pour obtenir la location créée.
    //   En cas d'erreur (404, 409, 422), lire() lance une erreur : executer l'affiche.
    const nouveau = await lire(reponse); // 422 (invalide) ou 409 (courriel déjà utilisé) → catch.

    // TODO 7.4 : afficher le prix total calculé par le serveur dans #resultat.
    //   Exemple : 'Location confirmée : ' + location.prixTotal + ' $'
    champ('resultat').textContent = 'Location confirmée : ' + nouveau.prixTotal + ' $';

    // TODO 7.5 : actualiser le tableau avec await chargerLocations(1).
    //   (La notification Socket.IO est gérée au bloc 10, pas ici.)
    await chargerLocations(1);
}

// =====================================================================
// BLOC 8 — TABLEAU DES LOCATIONS : GET /locations?page=N
// Cours : Défi Gourmand, app.js, BLOC 2 (afficher) et BLOC 10 (dessiner)
//         TP Ateliers, inscriptions.routes.js (réponse paginée)
// Le serveur renvoie : { page, total, pages, locations }
// Grâce à populate(), chaque location contient :
//   location.client.prenom, location.client.nom,
//   location.vehicule.marque, location.vehicule.modele,
//   location.jours, location.prixTotal, location.statut
// =====================================================================

async function chargerLocations(page) {
    // TODO 8.1 : faire le GET avec fetch('/locations?page=' + page), puis lire(reponse).
    const reponse = await fetch('/locations?page=' + page);
    const donnees = await lire(reponse);

    // TODO 8.2 : mémoriser la page reçue dans pageActuelle (donnees.page).
    pageActuelle = donnees.page;

    // TODO 8.3 : vider la liste avec champ('locations').replaceChildren().
    champ('locations').replaceChildren();

    // TODO 8.4 : pour chaque location de donnees.locations :
    //   - créer un <li> avec document.createElement('li') ;
    //   - écrire dans textContent : client · véhicule · jours · total · statut
    //     Exemple : 'Sarah Tremblay · Toyota RAV4 · 3 jour(s) · 255 $ · Confirmée'
    //   - l'ajouter avec champ('locations').append(li).
    for (const location of donnees.locations) {
        const li = document.createElement('li');
        li.textContent =
            `${location.client.prenom} ${location.client.nom} · ` +
            `${location.vehicule.marque} ${location.vehicule.modele} · ` +
            `${location.jours} jour(s) · ${location.prixTotal} $ · ${location.statut}`;
        champ('locations').append(li);
    }

    // TODO 8.5 : afficher 'Page X / Y' dans #page (donnees.page et donnees.pages).
    champ('page').textContent = `Page ${donnees.page} / ${donnees.pages}`;

    // TODO 8.6 : empêcher d'aller au-delà des pages disponibles :
    //   champ('prev').disabled = (page 1 ?)
    //   champ('next').disabled = (dernière page ?)
    champ('prev').disabled = donnees.page <= 1;
    champ('next').disabled = donnees.page >= donnees.pages;
}

// =====================================================================
// BLOC 9 — BOUTONS PRÉCÉDENT ET SUIVANT
// Charger la page voisine sans recharger toute la page.
// =====================================================================

champ('prev').onclick = () => executer(() => chargerLocations(pageActuelle - 1))
champ('next').onclick = () => executer(() => chargerLocations(pageActuelle + 1))

// =====================================================================
// BLOC 10 — NOTIFICATIONS EN TEMPS RÉEL (Socket.IO)
// Cours : Plan de gang Québec, public/app.js, TODO 8 (socket.on)
//         et afficherMessage (createElement('li') + append).
// Le serveur (locations.routes.js) fait, après l'enregistrement réussi :
//   io.emit('nouvelleLocation', { texte: 'Nouvelle location enregistrée : Toyota RAV4.' })
// Il ne s'agit PAS d'un clavardage : le navigateur écoute seulement (pas de socket.emit).
// =====================================================================

// TODO 10.1 : écouter l'événement 'nouvelleLocation' avec socket.on(...).
//   Le nom doit être EXACTEMENT le même que dans io.emit côté serveur.
// TODO 10.2 : créer un <li>, y écrire message.texte, l'ajouter dans #notifications.
// Test : ouvrir deux onglets, créer une location dans un seul,
//        la notification doit apparaître dans les deux.
socket.on('nouvelleLocation', (message) => {
  const li = document.createElement('li');
  li.textContent = message.texte;
  champ('notifications').append(li);
});


// =====================================================================
// PREMIER CHARGEMENT
// Dès que script.js est exécuté, remplir les cartes, les listes et le tableau.
// =====================================================================

executer(chargerVehicules);
executer(chargerClients);
executer(() => chargerLocations(1));