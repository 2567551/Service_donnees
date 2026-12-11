/*
      Auteur            :Sevan Mbatchou
*/
import { Router } from 'express';
import { creerVehicule,trouverVehicule, listerVehicule, modifierVehicule, supprimerVehicule, vehiculeEstLie } from '../repositories/vehicule.repository.js';
const router = Router();


// Fonction qui retourne tout les vehicules
router.get('/', async (req, res, next) => {
    // Récupérer la liste sinon envoie une erreur
    try { res.json(await listerVehicule()); }
    catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const vehicule = await trouverVehicule(req.params.id);
    if (!vehicule) {
      return res.status(404).json({ code: 404, erreur: 'Véhicule introuvable.' });
    }
    res.status(200).json(vehicule);
  } catch (err) {
    next(err);
  }
});
// POST /vehicules 
router.post('/', async (req, res, next) => {
  try {
    const vehicule = await creerVehicule(req.body);
    res
      .status(201)
      .location(`/vehicules/${vehicule._id}`)
      .json(vehicule);
  } catch (err) {
    next(err); // ValidationError -> 422 géré par errors.js
  }
});

// PATCH /vehicules/:id afin de modifier les champs transmis
router.patch('/:id', async (req, res, next) => {
  try {
    const vehicule = await modifierVehicule(req.params.id, req.body);
    if (!vehicule) {
      return res.status(404).json({ code: 404, erreur: 'Véhicule introuvable.' });
    }
    res.status(200).json(vehicule);
  } catch (err) {
    next(err);
  }
});

// DELETE /vehicules/:id pour supprimer, refusé (409) si une location l'utilise
router.delete('/:id', async (req, res, next) => {
  try {
    if (await vehiculeEstLie(req.params.id)) {
      return res.status(409).json({
        code: 409,
        erreur: 'Suppression impossible : véhicule lié à une location.',
      });
    }
    const vehicule = await supprimerVehicule(req.params.id);
    if (!vehicule) {
      return res.status(404).json({ code: 404, erreur: 'Véhicule introuvable.' });
    }
    res.status(204).end(); 
  } catch (err) {
    next(err);
  }
});

// Un identifiant mal formé provoque une CastError : errors.js retourne 400.
export default router;