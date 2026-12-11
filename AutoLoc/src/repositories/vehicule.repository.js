/*
      Auteur            :Sevan Mbatchou
*/
import Vehicule from '../models/vehicule.model.js';
import Location from '../models/location.model.js';

// Toutes les opérations MongoDB concernant les véhicules.
export const creerVehicule = (donnees) => Vehicule.create(donnees);

export const listerVehicule = () => Vehicule.find();

// inclureLocations : si vrai, on récupère aussi les locations associées au véhicule.
export const trouverVehicule = (id, inclureLocations = false) => {
  const recherche = Vehicule.findById(id);
  if (inclureLocations) recherche.populate('location');
  return recherche;
};

// Modifie uniquement les champs transmis, avec validation du schéma.
export const modifierVehicule = (id, donnees) =>
  Vehicule.findByIdAndUpdate(id, donnees, { new: true, runValidators: true });

// Nombre de locations qui utilisent ce véhicule 
export const vehiculeEstLie = (id) => Location.countDocuments({ vehicule: id });

export const supprimerVehicule = (id) => Vehicule.findByIdAndDelete(id);