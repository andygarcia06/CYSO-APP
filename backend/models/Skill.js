const mongoose = require('mongoose');
const skillSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },  // ex: "PenTest"
  slug:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'SkillCategory', required: true }
});
module.exports = mongoose.model('Skill', skillSchema);
