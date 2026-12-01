import Client from '../models/client.model.js';
import Location from '../models/location.model.js';

// Toutes les opérations MongoDB concernant les clients.
export const creerClient = (donnees) => Client.create(donnees);
export const listerClients = () => Client.find();

export const trouverClient = (id, inclureLocations = false) => {
  const recherche = Client.findById(id);

  if(inclureLocations) {
    recherche.populate(location);
  }

  return recherche;
};

export const modifierClient = (id, donees) => 
    Client.findByIdAndUpdate(id, donees, { new: true, runValidators: true });

// Vérifie si au moins une location utilise ce client (pour retourner 409).
export const clientEstLie = (id) => Location.exists({ vehicule: id });

export const supprimerClient = (id) => Client.findByIdAndDelete(id);