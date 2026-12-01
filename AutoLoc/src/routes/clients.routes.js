import { Router } from 'express';
import { creerClient, listerClients, trouverClient, supprimerClient, modifierClient, clientEstLie } from '../repositories/client.repository.js';

const router = Router();

// GET /clients : Avoir tous les clients
router.get('/', async (req, res, next) => {
    // Essaye de récupérer la liste sinon envoie une erreur
    try { res.json(await listerClients()); }
    catch (e) { next(e); }
});

// GET /clients/:id : Avoir le client à l'id donné
router.get('/:id', async (req, res, next) => {
  // Essaye de récupérer le client sinon envoie une erreur
  try {
    // Si l'id n'est pas valide
    if (!idValide(req.params.id)) {
      return res.status(400).json({ code: 400, erreur: 'Identifiant invalide.' });
    }

    // Si le client n'est pas trouvé
    const client = await trouverClient(req.params.id);
    if (!client) {
      return res.status(404).json({ code: 404, erreur: 'Client introuvable.' });
    }

    // Si l'id est valide et le client est retrouvé
    res.status(200).json(client);
  } catch (err) {
    next(err);
  }
});

// POST /clients : créer un client
router.post('/', async (req, res, next) => {
  try {
    const client = await creerClient(req.body);
    res
      .status(201)
      .location(`/clients/${client._id}`)
      .json(client);
  } catch (err) {
    next(err); // ValidationError -> 422 géré par errors.js
  }
});

// PATCH /clients/:id : modifier les champs transmis
router.patch('/:id', async (req, res, next) => {
  try {
    if (!idValide(req.params.id)) {
      return res.status(400).json({ code: 400, erreur: 'Identifiant invalide.' });
    }

    const client = await modifierClient(req.params.id, req.body);
    if (!client) {
      return res.status(404).json({ code: 404, erreur: 'Client introuvable.' });
    }
    res.status(200).json(client);
  } catch (err) {
    next(err);
  }
});

// DELETE /clients/:id : supprimer, refusé (409) si une location l'utilise
router.delete('/:id', async (req, res, next) => {
  try {
    if (!idValide(req.params.id)) {
      return res.status(400).json({ code: 400, erreur: 'Identifiant invalide.' });
    }
    if (await clientEstLie(req.params.id)) {
      return res.status(409).json({
        code: 409,
        erreur: 'Suppression impossible : client lié à une location.',
      });
    }

    const client = await supprimerClient(req.params.id);
    if (!client) {
      return res.status(404).json({ code: 404, erreur: 'Client introuvable.' });
    }
    res.status(204).end(); // 204 : aucun contenu
  } catch (err) {
    next(err);
  }
});

export default router;