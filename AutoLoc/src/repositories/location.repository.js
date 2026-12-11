/*
      Auteur            :Kamil Maredj
*/
import Location from '../models/location.model.js';

// Les champs liés à afficher avec chaque location
const POPULATION = [
  { path: 'client', select: 'nom prenom' },
  { path: 'vehicule', select: 'marque modele' }
];

export const listerLocations = (skip, limit) =>
  Location.find()
    .populate(POPULATION)
    .skip(skip)
    .limit(limit);

export const trouverLocation = (id) => 
    Location.findById(id)
                .populate(POPULATION);

export const creerLocation = (donnees) => Location.create(donnees);

export const modifierStatut = (id, statut) =>
  Location.findByIdAndUpdate(id, { statut }, { new: true, runValidators: true });

export const supprimerLocation = (id) => Location.findByIdAndDelete(id);

export const compterLocations = () => Location.countDocuments();
