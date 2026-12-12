/*
      Auteur            :Kamil Maredj
*/
import mongoose from 'mongoose';

// Le schema d'un client
// Tous les champs sont obligatoires
// Trim: pour effacer les espaces avant et aprés
const schema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  courriel: {
    type: String,
    required: true,
    trim: true,
    lowercase: true, // Doit être écrit en miniscule
    unique: true, // Doit être unique
    // Format de courriel valide (vue en technologie web)
    match: [/^\S+@\S+\.\S+$/, 'Le courriel doit être valide']
  },
  telephone: { type: String, required: true, trim: true },
  ville: { type: String, required: true, trim: true }
}, { timestamps: true, toJSON: { virtuals: true } }); // Virtual pour le lien avec location

// Liste des locations du client
schema.virtual('location', {
  ref: 'Location',
  localField: '_id',    // L'identifiant du client
  foreignField: 'client'   // La reférence au champ client dans location
});

export default mongoose.model('Client', schema);