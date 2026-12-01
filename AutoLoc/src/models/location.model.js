// Importer Mongoose pour communiquer avec MongoDB.
import mongoose from 'mongoose';

// Définir le schéma pour le modèle Location.
const schema = new mongoose.Schema({
    dateLocation: {type: Date, required: true},
    jours: {type: Number, required: true, min: 1},
    prixTotal: {type: Number, required: true, min: 1},
    status: {type: String, required: true, enum: ['Confirmée', 'Terminée', 'Annulée']},
    

})