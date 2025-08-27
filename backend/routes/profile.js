// backend/routes/profile.js
const express = require('express');
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User'); // <- modèle enrichi (avec skills:ObjectId[])
/**
const Skill = require('../models/Skill');
const SkillCategory = require('../models/SkillCategory');




/* ----------------------------- helpers auth ----------------------------- */

const router = express.Router();

function getUserFromCookie(req, res) {
  const token = req.cookies?.token;
  if (!token) {
    res.status(401).json({ error: 'Non authentifié.' });
    return null;
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return { id: payload.id, email: payload.email };
  } catch {
    res.status(401).json({ error: 'Session invalide ou expirée.' });
    return null;
  }
}

/* ----------------------------- JOI validation --------------------------- */
/** 
 * NB: on valide tous les nouveaux champs :
 * - bio courte ≤ 200
 * - languages: min 1 (obligatoire)
 * - currentPosition: sous-objet
 * - skills: liste d’ObjectId (vers Skill)
 * - enums pour expertiseLevel, profileType, intents, openToOpportunities
 * - on autorise aussi les champs déjà présents (phone, linkedin, etc.)
 */
const objectId = () => Joi.string().custom((v, helpers) => {
  if (!mongoose.Types.ObjectId.isValid(v)) {
    return helpers.error('any.invalid');
  }
  return v;
}, 'ObjectId validation');

const updateSchema = Joi.object({
  // Identité & présentation
  prenom: Joi.string().min(2).max(100),
  nom: Joi.string().min(2).max(100),
  alias: Joi.string().max(100).allow('', null),
  email: Joi.string().email(),
  avatarUrl: Joi.string().uri().allow('', null),
  bio: Joi.string().max(200).allow('', null),          // bio courte
  location: Joi.string().max(120).allow('', null),
  languages: Joi.array().items(Joi.string().trim().min(1)).min(1), // (*)

  // Parcours & activités pro
  currentPosition: Joi.object({
    title: Joi.string().max(120).allow('', null),        // poste actuel
    organization: Joi.string().max(120).allow('', null), // organisation/équipe
    company: Joi.string().max(120).allow('', null),      // entreprise
    sector: Joi.string().max(120).allow('', null),       // secteur d’activité
  }),

  expertiseLevel: Joi.string().valid('novice', 'confirme', 'senior'),
  profileType: Joi.string().valid('etudiant', 'formateur', 'recruteur', 'autre'),

  // Compétences (références vers Skill)
  skills: Joi.array().items(objectId()),

  // Outils / certifs / projets
  tools: Joi.array().items(Joi.string().max(80)),
  certifications: Joi.array().items(Joi.string().max(120)),
  projects: Joi.array().items(Joi.object({
    title: Joi.string().max(160).required(),
    url: Joi.string().uri().allow('', null)
  })),

  // Intentions & opportunités
  objectives: Joi.string().max(1000).allow('', null),
  intents: Joi.array().items(Joi.string().valid('apprendre','contribuer','echanger','recruter','postuler')),
  openToOpportunities: Joi.string().valid('oui','non','freelance'),

  // Champs existants conservés
  phone: Joi.string().max(40).allow('', null),
  linkedin: Joi.string().uri().allow('', null),
  bugBounty: Joi.string().max(200).allow('', null),
  team: Joi.string().valid('red','blue','purple','governance', null),
}).min(1);

/* ------------------------------- GET /me -------------------------------- */
// GET /api/profile et /api/profile/me
router.get(['/', '/me'], async (req, res) => {
  const auth = getUserFromCookie(req, res);
  if (!auth) return;

  try {
    // On peuple skills -> category pour pouvoir calculer la dominante
    const user = await User.findById(auth.id)
      .populate({ path: 'skills', populate: { path: 'category' } })
      .select([
        'prenom', 'nom', 'alias', 'email',
        'avatarUrl', 'bio', 'location', 'languages',
        'currentPosition', 'expertiseLevel', 'profileType',
        'skills', 'tools', 'certifications', 'projects',
        'objectives', 'intents', 'openToOpportunities',
        'phone', 'linkedin', 'bugBounty', 'team',
        'createdAt', 'updatedAt', 'lastLogin'
      ].join(' '));

    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable.' });

    // Calcul catégorie dominante (au cas où le virtual ne serait pas défini côté modèle)
    let dominantCategory = null;
    if (Array.isArray(user.skills) && user.skills.length) {
      const counts = {};
      for (const s of user.skills) {
        const slug = s?.category?.slug;
        if (slug) counts[slug] = (counts[slug] || 0) + 1;
      }
      const entries = Object.entries(counts).sort((a,b) => b[1] - a[1]);
      dominantCategory = entries[0]?.[0] || null;
    }

    // Réponse enrichie
    res.json({
      ...user.toObject(),
      dominantCategory
    });
  } catch (e) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

/* -------------------------------- PUT / --------------------------------- */
// Mise à jour du profil
router.put('/', async (req, res) => {
  const auth = getUserFromCookie(req, res);
  if (!auth) return;

  // Validation & stripUnknown: on ignore les champs non gérés
  const { error, value } = updateSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    return res.status(400).json({ error: 'Validation invalide', details: error.details });
  }

  // Construction dynamique du $set
  const update = {};
  const keys = [
    'prenom','nom','alias','email','avatarUrl','bio','location','languages',
    'currentPosition','expertiseLevel','profileType','skills',
    'tools','certifications','projects','objectives','intents','openToOpportunities',
    'phone','linkedin','bugBounty','team'
  ];
  for (const k of keys) {
    if (value[k] !== undefined) update[k] = value[k];
  }

  try {
    // Unicité email si modifié
    if (update.email) {
      const exists = await User.findOne({ email: update.email, _id: { $ne: auth.id } });
      if (exists) return res.status(409).json({ error: 'Cet email est déjà utilisé.' });
    }

    const user = await User.findByIdAndUpdate(
      auth.id,
      { $set: update },
      {
        new: true,
        runValidators: true,
        fields: [
          'prenom','nom','alias','email',
          'avatarUrl','bio','location','languages',
          'currentPosition','expertiseLevel','profileType',
          'skills','tools','certifications','projects',
          'objectives','intents','openToOpportunities',
          'phone','linkedin','bugBounty','team',
          'createdAt','updatedAt','lastLogin'
        ].join(' ')
      }
    ).populate({ path: 'skills', populate: { path: 'category' } });

    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable.' });

    // Recalcule la dominante dans la réponse
    let dominantCategory = null;
    if (Array.isArray(user.skills) && user.skills.length) {
      const counts = {};
      for (const s of user.skills) {
        const slug = s?.category?.slug;
        if (slug) counts[slug] = (counts[slug] || 0) + 1;
      }
      const entries = Object.entries(counts).sort((a,b) => b[1] - a[1]);
      dominantCategory = entries[0]?.[0] || null;
    }

    res.json({ message: 'Profil mis à jour.', user: { ...user.toObject(), dominantCategory } });
  } catch (e) {
    // 11000 duplication key: email unique
    if (e?.code === 11000 && e?.keyPattern?.email) {
      return res.status(409).json({ error: 'Cet email est déjà utilisé.' });
    }
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;
