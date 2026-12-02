import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import vehiculesRoutes from './src/routes/vehicules.routes.js';
import clientsRoutes from './src/routes/clients.routes.js';
import locationsRoutes from './src/routes/locations.routes.js';
import { errors } from './src/middlewares/errors.js';

// Dossier du projet (pour trouver « public » peu importe d'où on lance node).
const dossier = path.dirname(fileURLToPath(import.meta.url));

// app.js configure l'application Express.
// Le serveur HTTP, Socket.IO et MongoDB sont gérés dans server.js.
const app = express();

// 1. Lire les données JSON envoyées dans le corps des requêtes (req.body).
app.use(express.json());

// 2. Dossier public : index.html, script.js, style.css, images/.
app.use(express.static(path.join(dossier, 'public')));

// 3. Les trois routeurs de l'API.
app.use('/vehicules', vehiculesRoutes);
app.use('/clients', clientsRoutes);
app.use('/locations', locationsRoutes);

// 4. Aucune route ne correspond : 404.
app.use((req, res) => {
  res.status(404).json({ code: 404, erreur: 'Ressource introuvable' });
});

// 5. Gestion des erreurs : toujours APRÈS les routes.
app.use(errors);

export default app;
