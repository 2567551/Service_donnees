import mongoose from 'mongoose';
import Client from '../models/client.model.js';
import Vehicule from '../models/vehicule.model.js';
import Location from '../models/location.model.js';

export const listerLocations = (skip) => 
    Location.find()
    .populate({ path: 'client', select: 'nom prenom' },
              { path: 'vehicule', select: 'marque modele' })
    .skip(skip);

export const trouverLocation = (id) => 
    Location.findById(id)
            .populate({ path: 'client', select: 'nom prenom' },
                      { path: 'vehicule', select: 'marque modele' });

export const creerLocation = async ({ client, vehicule, jours }) => {

  if (!mongoose.isValidObjectId(client) || !mongoose.isValidObjectId(vehicule)) {
    return { erreur: 400, message: 'Client ou véhicule invalide' };
  }

  if (!Number.isInteger(jours) || jours <= 0) {
    return { erreur: 400, message: 'Les jours doivent être un entier positif' };
  }

  // Vérifier que le client et le véhicule existent
  const clientTrouve = await Client.findById(client);
  const vehiculeTrouve = await Vehicule.findById(vehicule);

  if (!clientTrouve) return { erreur: 404, message: 'Client introuvable' };
  if (!vehiculeTrouve) return { erreur: 404, message: 'Véhicule introuvable' };

  if (!vehiculeTrouve.disponible) {
    return { erreur: 409, message: "Le véhicule n'est pas disponible" };
  }

  // Calculer le prix total
  const prixTotal = vehiculeTrouve.prixJour * jours;

  // Crée la location avec le statut 'Confirmée' par défaut
  const location = await Location.create({ client, vehicule, jours, prixTotal });

  // Retourne la location avec les infos du client et du véhicule
  return { location: await location.populate([
    { path: 'client', select: 'nom prenom' },
    { path: 'vehicule', select: 'marque modele' }
  ]) };
};

export const modifierStatut = (id, donnees) =>
  Location.findByIdAndUpdate(id, donnees);

export const supprimerLocation = (id) => Location.findByIdAndDelete(id);

export const compterLocations = () => Location.countDocuments();
