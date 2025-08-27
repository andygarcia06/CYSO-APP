const express = require('express');
const bcrypt = require('bcrypt');           // ⬅️ utilise bcrypt (pas bcryptjs)
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const Joi = require('joi');

const User = require('../models/User');

const router = express.Router();

// JOI
const signinSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  rememberMe: Joi.boolean()
});

const signupSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  prenom: Joi.string().min(2).max(40).required(),
  nom: Joi.string().min(2).max(40).required(),
  captcha: Joi.string().allow('').optional() // accepté mais ignoré côté serveur
});

// Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: false,
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
});

// Signup
router.post('/signup', async (req, res) => {
  const { error } = signupSchema.validate(req.body);
  if (error) return res.status(400).json({ error: 'Entrée invalide.' });

  const { email, password, prenom, nom } = req.body;

  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Compte déjà existant.' });

    const activationToken = crypto.randomBytes(32).toString('hex');
    const hash = await bcrypt.hash(password, 12);

    await User.create({
      email,
      password: hash,
      prenom,
      nom,
      isActive: false,
      activationToken
    });

    const activationUrl = `http://localhost:5173/activate?token=${activationToken}`;
    try {
      await transporter.sendMail({
        from: `"Mon App" <andy.garcia@appvanguard.fr>`,
        to: email,
        subject: 'Activation de votre compte',
        html: `
          <h1>Bienvenue ${prenom} !</h1>
          <p>Cliquez pour activer votre compte :</p>
          <a href="${activationUrl}">Activer mon compte</a>
        `
      });
    } catch (mailErr) {
      console.error('Erreur mail d’activation :', mailErr);
    }

    return res.status(201).json({ message: 'Inscription réussie ! Vérifiez votre email pour activer votre compte.' });
  } catch (e) {
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// Activation
router.get('/activate', async (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).json({ error: 'Token manquant.' });

  try {
    const user = await User.findOne({ activationToken: token });
    if (!user) return res.status(400).json({ error: 'Lien invalide ou expiré.' });

    user.isActive = true;
    user.activationToken = undefined;
    await user.save();

    return res.json({ message: 'Compte activé ! Vous pouvez vous connecter.' });
  } catch (e) {
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// Signin
router.post('/signin', async (req, res) => {
  const { error } = signinSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { email, password, rememberMe } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Identifiants invalides.' });
    if (!user.isActive) return res.status(403).json({ error: 'Compte non activé. Vérifiez vos emails.' });
    if (user.isLocked) return res.status(403).json({ error: 'Compte temporairement verrouillé, réessaye plus tard.' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 5) {
        user.isLocked = true;
        await user.save();
        return res.status(403).json({ error: "Compte verrouillé suite à trop d'échecs. Essaie dans 10 minutes." });
      }
      await user.save();
      res.clearCookie('token');
      return res.status(400).json({ error: 'Identifiants invalides.' });
    }

    user.loginAttempts = 0;
    user.isLocked = false;
    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: rememberMe ? '7d' : '2h'
    });

    // MaxAge du cookie aligné avec rememberMe
    const cookieMaxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;

    res.cookie('token', token, {
      httpOnly: true,
      secure: false,      // true uniquement en prod HTTPS
      sameSite: 'lax',    // 'none' en prod si front sur autre domaine + HTTPS
      maxAge: cookieMaxAge
    });

    return res.json({
      message: 'Connexion réussie.',
      user: { id: user._id, email: user.email, prenom: user.prenom, nom: user.nom, lastLogin: user.lastLogin }
    });
  } catch (e) {
    res.clearCookie('token');
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;
