const mongoose = require('mongoose');
const skillCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true }, // ex: "Red Team"
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true }
});
module.exports = mongoose.model('SkillCategory', skillCategorySchema);
