/*
      Auteur            :Sevan Mbatchou
*/

import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import vehiculesRoutes from './src/routes/vehicules.routes.js';
import clientsRoutes from './src/routes/clients.routes.js';
import locationsRoutes from './src/routes/locations.routes.js';
import { errors } from './src/middlewares/errors.js';

// Dossier du projet 
const dossier = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// Lire les données JSON envoyées dans le corps des requêtes 
app.use(express.json());

// Dossier public : index.html, script.js, style.css, images/.
app.use(express.static(path.join(dossier, 'public')));

// Les trois routeurs de l'API.
app.use('/vehicules', vehiculesRoutes);
app.use('/clients', clientsRoutes);
app.use('/locations', locationsRoutes);

// Aucune route ne correspond : 404.
app.use((req, res) => {
  res.status(404).json({ code: 404, erreur: 'Ressource introuvable' });
});

// Gestion des erreurs : toujours APRÈS les routes.
app.use(errors);

export default app;
