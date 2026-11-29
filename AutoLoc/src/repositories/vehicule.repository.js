import Vehicule from '../models/vehicule.model.js';
// Toutes les opérations MongoDB concernant les ateliers.
export const creerVehicule = (donnees) => Vehicule.create(donnees);
export const listerVehicule = () => Vehicule.find();
//inclureInscriptions : un paramètre booléen  qui indique si on souhaite récupérer également les inscriptions associées à cet atelier.
export const trouverVehicule = (id, inclureLocations = false) => {
  const recherche = Vehicule.findById(id);
  // TODO 2 : si inclureInscriptions est vrai, utiliser populate('inscriptions').
  if (inclureLocations) recherche.populate('location');
  return recherche;
};
export const modifierVehicule = (id, marque, modele, categorie, transmission, image, annee, jour) => 
    Client.findByIdAndUpdate(id,marque, modele, categorie, transmission, image, annee, jour);

export const supprimerVehicule = (id) => Client.findByIdAndDelete(id);
