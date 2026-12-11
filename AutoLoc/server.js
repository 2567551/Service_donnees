/*
      Auteur            :Kamil Maredj
*/
import http from 'node:http';
import { Server } from 'socket.io';
import app from './app.js';
import connecter from './src/core/database.js';

const PORT = 3000;


const serveur = http.createServer(app);
const io = new Server(serveur);

// Rendre io accessible dans les routes 
app.set('io', io);

await connecter();

serveur.listen(PORT, () => console.log(`API : http://localhost:${PORT}`));
