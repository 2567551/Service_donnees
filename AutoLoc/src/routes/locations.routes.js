import { Router } from 'express';
// Communiquer avec MongoDB pour les locations
import { creerLocation, listerLocations, compterLocations, trouverLocation, modifierStatut, supprimerLocation } from '../repositories/location.repository.js';
// Communiquer avec MongoDB pour vérifier les références
import { trouverClient } from '../repositories/client.repository.js';
import { trouverVehicule } from '../repositories/vehicule.repository.js';
// Calculer les paramètres de pagination
import { pagination } from '../middlewares/pagination.js';

const router = Router();

// ROUTE GET : liste paginée. Exemple : /locations?page=2
router.get('/', async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1); // Défaut : première page
    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ code: 400, erreur: 'page doit être un entier >= 1' });
    }
    const limit = 5;                    // Cinq locations par page
    const skip = (page - 1) * limit;
    const total = await compterLocations();
    const pages = Math.max(1, Math.ceil(total / limit));
    // Une page au-delà de la dernière est invalide.
    if (page > pages) return res.status(400).json({ code: 400, erreur: `Page invalide (${pages} page(s))` });
    const locations = await listerLocations(skip, limit);
    res.json({ page, total, pages, locations });
  } catch (e) { next(e); }
});

// ROUTE GET : une location à partir de son ID (avec client et véhicule).
router.get('/:id', async (req, res, next) => {
  try {
    const location = await trouverLocation(req.params.id);
    if (!location) return res.status(404).json({ code: 404, erreur: 'Location introuvable' });
    res.json(location);
  } catch (e) { next(e); } // ID mal formé -> CastError -> 400 (errors.js)
});

// ROUTE POST : créer une location. Le corps contient client, vehicule et jours.
router.post('/', async (req, res, next) => {
  try {
    const { client, vehicule, jours } = req.body;

    // Vérifier le JSON reçu AVANT d'interroger la base.
    // Un identifiant mal formé est traité par errors.js (CastError -> 400).
    if (!client || !vehicule) {
      return res.status(422).json({ code: 422, erreur: 'client et vehicule sont obligatoires' });
    }
    if (!Number.isInteger(jours) || jours < 1) {
      return res.status(422).json({ code: 422, erreur: 'jours doit être un entier positif' });
    }

    // Vérifier les références.
    const leClient = await trouverClient(client);
    if (!leClient) return res.status(404).json({ code: 404, erreur: 'Client introuvable' });
    const leVehicule = await trouverVehicule(vehicule);
    if (!leVehicule) return res.status(404).json({ code: 404, erreur: 'Véhicule introuvable' });

    // Vérifier la disponibilité (champ manuel : il n'est pas modifié ici).
    if (!leVehicule.disponible) return res.status(409).json({ code: 409, erreur: 'Véhicule non disponible' });

    // Le prix total, la date et le statut sont fixés par le serveur.
    const nouvelle = await creerLocation({
      client, vehicule, jours,
      prixTotal: leVehicule.prixJour * jours,
      dateLocation: new Date(),
      statut: 'Confirmée'
    });

    // Seulement après l'enregistrement réussi : diffuser à tous les navigateurs.
    // io est enregistré dans server.js avec app.set('io', io).
    req.app.get('io').emit('nouvelleLocation', {
      texte: `Nouvelle location enregistrée : ${leVehicule.marque} ${leVehicule.modele}.`
    });

    // Retourner la location avec populate() et l'en-tête Location.
    const location = await trouverLocation(nouvelle.id);
    const lien = `/locations/${location.id}`;
    res.location(lien).status(201).json(location);
  } catch (e) { next(e); } // ValidationError -> 422 (errors.js)
});

// ROUTE PATCH : modifier le statut uniquement (Confirmée, Terminée ou Annulée).
router.patch('/:id', async (req, res, next) => {
  try {
    const { statut } = req.body;
    if (statut === undefined) return res.status(422).json({ code: 422, erreur: 'statut obligatoire' });
    // Les autres champs transmis sont ignorés.
    const location = await modifierStatut(req.params.id, statut);
    if (!location) return res.status(404).json({ code: 404, erreur: 'Location introuvable' });
    res.json(location);
  } catch (e) { next(e); } // statut hors de l'enum -> ValidationError -> 422
});

// ROUTE DELETE : supprimer une location. 204 = aucun contenu.
router.delete('/:id', async (req, res, next) => {
  try {
    const location = await supprimerLocation(req.params.id);
    if (!location) return res.status(404).json({ code: 404, erreur: 'Location introuvable' });
    res.status(204).end();
  } catch (e) { next(e); }
});

export default router;
