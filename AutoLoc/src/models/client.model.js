import mongoose from 'mongoose';

// Le schema d'un client
const schema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  courriel: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    // Format de courriel valide (vue en technologie web)
    match: [/^\S+@\S+\.\S+$/, 'Le courriel doit être valide']
  },
  telephone: { type: String, required: true, trim: true },
  ville: { type: String, required: true, trim: true }
}, { timestamps: true, toJSON: { virtuals: true } });

schema.virtual('location', {
  ref: 'Location',
  localField: '_id',    // L'identifiant du client
  foreignField: 'client'   // La reférence au champ client dans location
});

export default mongoose.model('Client', schema);