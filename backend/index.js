const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const skillsRoutes = require('./routes/skills');


dotenv.config();

const app = express();

// Middlewares de base
app.use(express.json());
app.use(cookieParser());
app.use(helmet());

// ⚠️ CORS AVANT les routes (sinon pas d'en-têtes CORS sur /api/profile)
app.use(cors({
  origin: 'http://localhost:5173', // adapte selon ton front
  credentials: true,
}));

// Limiteur anti-brute force pour /api/auth
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  message: 'Trop de tentatives, réessaye plus tard.',
});
app.use('/api/auth', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/skills', skillsRoutes);


// Liveness
app.get('/health', (_, res) => res.json({ ok: true }));

// Démarrage
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('✅ Connecté à MongoDB !');
  app.listen(process.env.PORT || 5000, () => {
    console.log(`🚀 Backend sur http://localhost:${process.env.PORT || 5000}`);
  });
}).catch((err) => {
  console.error('❌ Erreur MongoDB :', err);
  process.exit(1);
});
