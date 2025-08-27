const express = require('express');
const Skill = require('../models/Skill');
const SkillCategory = require('../models/SkillCategory');
const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const cats = await SkillCategory.find().lean();
    const skills = await Skill.find().populate('category').lean();
    const grouped = cats.map(c => ({
      category: { _id: c._id, name: c.name, slug: c.slug },
      skills: skills.filter(s => s.category?._id?.toString() === c._id.toString())
                    .map(s => ({ _id: s._id, name: s.name, slug: s.slug }))
    }));
    res.json(grouped);
  } catch (e) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;
