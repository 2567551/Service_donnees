/*
      Auteur            :Kamil Maredj
*/
import mongoose from 'mongoose';

// Définir le schéma pour le modèle Location.
// Tous les champs sont obligatoires
const schema = new mongoose.Schema({
    dateLocation: {type: Date, required: true},
    jours: {type: Number, required: true, min: 1}, // minimum un jour de location
    prixTotal: {type: Number, required: true},
    statut: {type: String, required: true, enum: ['Confirmée', 'Terminée', 'Annulée']},
    
    // le client qui est lié à la location
    // Posséde un id de type ObjectId pour MongoDB
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client', // Lien entre le client et la location
        required: true // Une location à obligatoirement un client
    },

    // le véhicule qui est lié à la location
    // Posséde un id de type ObjectId pour MongoDB
    vehicule: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicule', // Lien entre le véhicule et la location
        required: true // Une location à obligatoirement un véhicule
    }
}, { timestamps: true }); // Date de création automatiques

// Exporter le model 'Location' 
export default mongoose.model('Location', schema);