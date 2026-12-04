import http from 'node:http';
import { Server } from 'socket.io';
import app from './app.js';
import connecter from './src/core/database.js';

const PORT = 3000;

// Comme Plan de gang Québec : le serveur HTTP reçoit l'application Express
// et Socket.IO est associé à ce serveur.
const serveur = http.createServer(app);
const io = new Server(serveur);

// Rendre io accessible dans les routes avec req.app.get('io').
app.set('io', io);

// Comme le TP Ateliers : connexion à MongoDB avant le démarrage du serveur.
await connecter();

serveur.listen(PORT, () => console.log(`API : http://localhost:${PORT}`));
