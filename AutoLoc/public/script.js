const socket = io();
const voitures = document.getElementById('liste');
const statut = document.getElementById('statut');
const champ = document.getElementById('texte');
const personnage = document.getElementById('personnage');
const messages = document.getElementById('messages');

function afficherVehicule(vehicules) {
  catalogue.replaceChildren();
  for (const vehicule of vehicules) {
    const ligne = document.createElement('ul');
    ligne.textContent = document.createElement('li') + vehicule.nom + ' · ' + vehicule.categorie + ' · ' + vehicule.prix + ' $';
    catalogue.append(ligne);
  }
}

async function chargerVehicules() {
  // CORRIGÉ 3 — Lire le catalogue sans recharger la page.
  const reponse = await fetch('/api/vehicules');
  if (!reponse.ok) throw new Error('Impossible de charger les véhicules.');
  const vehicules = await reponse.json();
  afficherVehicule(vehicules);
}