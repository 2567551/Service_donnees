/*
      Auteur            :Kamil Maredj
*/
import Client from '../models/client.model.js';
import Location from '../models/location.model.js';

// Toutes les opérations MongoDB concernant les clients.

// Création d'un client
export const creerClient = (donnees) => Client.create(donnees);

// Récuperation des clients
export const listerClients = () => Client.find();

// inclureLocations : si vrai, on récupère aussi les locations associées au client.
export const trouverClient = (id, inclureLocations = false) => {
  // Trouver le client grâce à l'id
  const recherche = Client.findById(id);

  // Ajouter la location, si le client en a une
  if(inclureLocations) {
    recherche.populate(location);
  }

  // Retourner le client
  return recherche;
};

// Modification du client selon les champs renseignés
export const modifierClient = (id, donnees) => 
    Client.findByIdAndUpdate(id, donnees, { new: true, runValidators: true });

// Suppression d'un client grâce à son id
export const supprimerClient = (id) => Client.findByIdAndDelete(id);

// Vérifie si au moins une location utilise ce client (pour retourner 409).
export const clientEstLie = (id) => Location.exists({ client: id });