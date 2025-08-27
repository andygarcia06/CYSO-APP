require('dotenv').config();
const mongoose = require('mongoose');
const SkillCategory = require('../models/SkillCategory');
const Skill = require('../models/Skill');

const taxonomy = {
  'red-team': {
    name: 'Red Team',
    skills: ['pentest','social-engineering','osint','edr','siem','redteam']
  },
  'blue-team': {
    name: 'Blue Team',
    skills: ['soc','isem','threat-hunting','analyse-logs','reponse-incidents','surveillance-reseau','forensic','edr']
  },
  'purple-team': {
    name: 'Purple Team',
    skills: ['simulation-attaque-defense','mitre-attack-mapping']
  },
  'gouvernance': {
    name: 'GRC/Gouvernance/Stratégie/RSSI',
    skills: ['pilotage-cyber','ebios','pssi','iam','rgpd-dpo-cnil','pca-pra','audits','passi','formation','sensibilisation']
  },
  'securite-technique': {
    name: 'Sécu Technique & Infrastructure',
    skills: ['securite-reseaux','architecture-securisee','zero-trust','securite-industrielle-ot-scada','securite-mobile-iot']
  }
};

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  for (const [slug, { name, skills }] of Object.entries(taxonomy)) {
    const cat = await SkillCategory.findOneAndUpdate(
      { slug }, { name, slug }, { upsert: true, new: true }
    );
    for (const s of skills) {
      await Skill.findOneAndUpdate(
        { slug: s },
        { slug: s, name: s.replace(/-/g,' ').replace(/\b\w/g, c=>c.toUpperCase()), category: cat._id },
        { upsert: true, new: true }
      );
    }
  }
  console.log('✅ Taxonomie seedée');
  process.exit(0);
})();
