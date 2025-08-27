const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, trim: true, required: true },
  url:   { type: String, trim: true }
}, { _id: false });

const currentPositionSchema = new mongoose.Schema({
  title:        { type: String, trim: true }, // poste actuel
  organization: { type: String, trim: true }, // org/équipe
  company:      { type: String, trim: true }, // entreprise
  sector:       { type: String, trim: true }  // secteur d'activité
}, { _id: false });

const userSchema = new mongoose.Schema({
  // Identité
  prenom:   { type: String, required: true, trim: true },
  nom:      { type: String, required: true, trim: true },
  alias:    { type: String, trim: true },             // alias cyber
  email:    { type: String, unique: true, required: true, lowercase: true, trim: true },

  // Auth
  password:        { type: String, required: true },
  isActive:        { type: Boolean, default: false },
  activationToken: { type: String },

  // Sécurité / sessions
  lastLogin:     { type: Date },
  loginAttempts: { type: Number, default: 0 },
  isLocked:      { type: Boolean, default: false },

  // Profil
  avatarUrl: { type: String, trim: true },               // photo/avatar (URL)
  bio:       { type: String, trim: true, maxlength: 200 }, // bio courte ≤ 200
  location:  { type: String, trim: true },               // localisation
  languages: { type: [String], required: true, default: [] }, // langues parlées (*)

  currentPosition: currentPositionSchema,                // poste/orga/entreprise/secteur
  expertiseLevel: {
    type: String,
    enum: ['novice', 'confirme', 'senior'],
    default: 'novice'
  },
  profileType: {
    type: String,
    enum: ['etudiant', 'formateur', 'recruteur', 'autre'],
    default: 'autre'
  },

  // Compétences (références à la taxonomie)
  skills: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],

  // Outils / certifs / projets
  tools:          [{ type: String, trim: true }],
  certifications: [{ type: String, trim: true }],
  projects:       [projectSchema],

  // Intentions & opportunités
  objectives: { type: String, trim: true }, // objectifs & aspirations (texte libre)
  intents: {
    type: [String],
    enum: ['apprendre', 'contribuer', 'echanger', 'recruter', 'postuler'],
    default: []
  },
  openToOpportunities: {
    type: String,
    enum: ['oui', 'non', 'freelance'],
    default: 'non'
  },

  // Champs existants conservés
  phone:     { type: String, trim: true },
  linkedin:  { type: String, trim: true },
  bugBounty: { type: String, trim: true },
  team: {
    type: String,
    enum: ['red', 'blue', 'purple', 'governance', null],
    default: null
  },
}, { timestamps: true });

userSchema.index({ email: 1 }, { unique: true });

// Catégorie dominante calculée dynamiquement à partir des skills
userSchema.virtual('dominantCategory').get(function () {
  if (!this.populated('skills') || !this.skills?.length) return null;
  const counts = this.skills.reduce((acc, s) => {
    const cat = s?.category?.slug;
    if (cat) acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});
  const best = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
  return best ? best[0] : null;
});

module.exports = mongoose.model('User', userSchema);
