/*
      Auteur            :Sevan Mbatchou
*/
import mongoose from 'mongoose';

// Le schema d'un client
const schema = new mongoose.Schema({
  marque: { type: String, required: true, trim: true },
  modele: { type: String, required: true, trim: true },
  categorie: { type: String, required: true, trim: true },
  transmission: { type: String, required: true, enum: ['Automatique', 'Manuelle'] },
  image: { type: String, required: true, trim: true },
  annee: { type: Number, required: true, min: 1900 },
  prixJour: { type: Number, required: true, min: 1 },
  disponible: { type: Boolean , default:true }
}, { timestamps: true, toJSON: { virtuals: true } });

schema.virtual('location', {
  ref:'Location',
  localField: '_id',    // L'identifiant du vehicule
  foreignField: 'vehicule'   // La reférence au champ vehicule dans location
});

export default mongoose.model('Vehicule', schema);