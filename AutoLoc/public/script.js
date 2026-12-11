/* 

PARTIE 1: Sevan Mbatchou (blocs 1 à 6) : véhicules, listes déroulantes, ajout d'un client.
PARTIE 2: Kamil Maredj (blocs 7 à 10) : location, tableau paginé, notifications.

*/ 


// =====================================================================
// ========================= PARTIE 1 ==================================
// =====================================================================


// =====================================================================
// BLOC 1 — CONNEXION SOCKET.IO ET ACCÈS AUX ÉLÉMENTS
// =====================================================================

const socket = io();

// Retrouver un élément HTML à partir de son id.
const champ = id => document.getElementById(id);

// Page du tableau des locations actuellement affichée
let pageActuelle = 1;

// =====================================================================
// BLOC 2 — LIRE LA RÉPONSE DU SERVEUR
// =====================================================================

async function lire(reponse) {
    const donnees = await reponse.json();
    if (!reponse.ok) throw new Error(donnees.erreur); 
    return donnees;
}

// =====================================================================
// BLOC 3 — LANCER UNE ACTION ET AFFICHER LES ERREURS
// =====================================================================

async function executer(action) {
    try { await action(); }
    catch (erreur) { champ('resultat').textContent = 'Erreur : ' + erreur.message; }
}

// =====================================================================
// BLOC 4 — VÉHICULES : GET /vehicules
// =====================================================================

async function chargerVehicules() {
    const reponse = await fetch('/vehicules'); 
    const vehicules = await lire(reponse);
    dessinerVehicules(vehicules);
    remplirVehicules(vehicules);
}

function dessinerVehicules(vehicules) {
    // Vider les anciennes cartes pour éviter les doublons.
    champ('liste').replaceChildren();

    for (const v of vehicules) {
        const carte = document.createElement('article');

        // La propriété image contient le nom du fichier 
        const photo = document.createElement('img');
        photo.src = 'images/' + v.image;
        photo.alt = v.marque + ' ' + v.modele;

        const titre = document.createElement('h3');
        titre.textContent = v.marque + ' ' + v.modele;

        // textContent écrit du texte
        const details = document.createElement('p');
        details.textContent = v.annee + ' · ' + v.categorie + ' · ' + v.transmission;

        const prix = document.createElement('p');
        prix.textContent = v.prixJour + ' $ / jour';

        const dispo = document.createElement('p');
        dispo.textContent = v.disponible ? 'Disponible' : 'Non disponible';

        // Bouton Louer : sélectionne ce véhicule dans le formulaire de location.
        const bouton = document.createElement('button');
        bouton.textContent = 'Louer';
        bouton.disabled = !v.disponible; 
        bouton.onclick = () => {
            champ('vehicule').value = v._id; 
            champ('jours').focus();          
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
        // On envoie l'identifiant au serveur.
        option.value = v._id; 
        option.textContent = v.marque + ' ' + v.modele + ' (' + v.prixJour + ' $ / jour)';
        option.disabled = !v.disponible;
        champ('vehicule').append(option);
    }
}

// =====================================================================
// BLOC 5 — CLIENTS : GET /clients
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
// =====================================================================

champ('clientForm').onsubmit = (event) => {
    event.preventDefault();
    executer(() => ajouterClient(event.target));
};

async function ajouterClient(formulaire) {
    // Les champs du formulaire ont un attribut name 
    const client = {};
    for (const nom of ['nom', 'prenom', 'courriel', 'telephone', 'ville']) {
        client[nom] = formulaire.querySelector('[name=' + nom + ']').value.trim();
    }

    const reponse = await fetch('/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(client)                     
    });
    const nouveau = await lire(reponse);

    formulaire.reset();                
    await chargerClients();          
    champ('client').value = nouveau._id; 
    champ('resultat').textContent = 'Client ajouté : ' + nouveau.prenom + ' ' + nouveau.nom;
}

// =====================================================================
// ========================= PARTIE 2 ==================================
// =====================================================================

// =====================================================================
// BLOC 7 — NOUVELLE LOCATION : POST /locations
// =====================================================================

champ('form').onsubmit = (event) => {
    event.preventDefault();
    executer(creerLocation);
};

async function creerLocation() {
    const location = {
        client: champ('client').value,
        vehicule: champ('vehicule').value,
        jours: Number(champ('jours').value),
    }

    const reponse = await fetch('/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(location)                     
    });

    const nouveau = await lire(reponse); 

    champ('resultat').textContent = 'Location confirmée : ' + nouveau.prixTotal + ' $';

    await chargerLocations(1);
}

// =====================================================================
// BLOC 8 — TABLEAU DES LOCATIONS : GET /locations?page=N
// =====================================================================

async function chargerLocations(page) {

    const reponse = await fetch('/locations?page=' + page);
    const donnees = await lire(reponse);

    
    pageActuelle = donnees.page;

    
    champ('locations').replaceChildren();

    
    for (const location of donnees.locations) {
        const li = document.createElement('li');
        li.textContent =
            `${location.client.prenom} ${location.client.nom} · ` +
            `${location.vehicule.marque} ${location.vehicule.modele} · ` +
            `${location.jours} jour(s) · ${location.prixTotal} $ · ${location.statut}`;
        champ('locations').append(li);
    }

 
    champ('page').textContent = `Page ${donnees.page} / ${donnees.pages}`;

    
    champ('prev').disabled = donnees.page <= 1;
    champ('next').disabled = donnees.page >= donnees.pages;
}

// =====================================================================
// BLOC 9 — BOUTONS PRÉCÉDENT ET SUIVANT
// =====================================================================

champ('prev').onclick = () => executer(() => chargerLocations(pageActuelle - 1))
champ('next').onclick = () => executer(() => chargerLocations(pageActuelle + 1))

// =====================================================================
// BLOC 10 — NOTIFICATIONS EN TEMPS RÉEL (Socket.IO)
// =====================================================================


socket.on('nouvelleLocation', (message) => {
  const li = document.createElement('li');
  li.textContent = message.texte;
  champ('notifications').append(li);
});


// =====================================================================
// PREMIER CHARGEMENT
// =====================================================================

executer(chargerVehicules);
executer(chargerClients);
executer(() => chargerLocations(1));