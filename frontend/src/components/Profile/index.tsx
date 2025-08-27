// src/components/Profile/index.tsx
import React, { useEffect, useState } from "react";
import {
  AppBar, Toolbar, Typography, Button, Box, Paper, Avatar,
  Stack, Chip, CircularProgress, Link as MLink, Card, CardContent,
  LinearProgress, Tooltip
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const http = axios.create({ baseURL: API_URL, withCredentials: true });

type Team = "red" | "blue" | "purple" | "governance" | null;

type UserProfile = {
  prenom: string;
  nom: string;
  alias?: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  languages: string[];
  currentPosition?: { title?: string; organization?: string; company?: string; sector?: string };
  expertiseLevel?: "novice" | "confirme" | "senior";
  profileType?: "etudiant" | "formateur" | "recruteur" | "autre";
  skills?: Array<{ _id: string; name: string; slug: string; category?: { _id: string; name: string; slug: string } }>;
  dominantCategory?: string | null;
  tools?: string[];
  certifications?: string[];
  projects?: Array<{ title: string; url?: string }>;
  objectives?: string;
  intents?: Array<"apprendre" | "contribuer" | "echanger" | "recruter" | "postuler">;
  openToOpportunities?: "oui" | "non" | "freelance";
  phone?: string;
  linkedin?: string;
  bugBounty?: string;
  team?: Team;
};

const TEAM_CONFIG = {
  red: { color: "error", label: "Red Team", icon: "🔴", desc: "Offensive Security" },
  blue: { color: "primary", label: "Blue Team", icon: "🔵", desc: "Defensive Security" },
  purple: { color: "secondary", label: "Purple Team", icon: "🟣", desc: "Red + Blue" },
  governance: { color: "default", label: "Gouvernance", icon: "⚖️", desc: "GRC & Compliance" }
};

const INTENT_LABELS: Record<string, { icon: string; label: string }> = {
  apprendre: { icon: "📚", label: "Apprendre" },
  contribuer: { icon: "🤝", label: "Contribuer" },
  echanger: { icon: "💬", label: "Échanger" },
  recruter: { icon: "🎯", label: "Recruter" },
  postuler: { icon: "💼", label: "Cherche opportunités" }
};

const LEVEL_CONFIG = {
  novice: { icon: "🌱", label: "Novice", color: "success" },
  confirme: { icon: "💪", label: "Confirmé", color: "primary" },
  senior: { icon: "🚀", label: "Senior", color: "error" }
};

const PROFILE_TYPE_CONFIG = {
  etudiant: { icon: "🎓", label: "Étudiant" },
  formateur: { icon: "👨‍🏫", label: "Formateur" },
  recruteur: { icon: "🎯", label: "Recruteur" },
  autre: { icon: "👤", label: "Professionnel" }
};

const OPPORTUNITY_CONFIG = {
  oui: { icon: "✅", label: "Ouvert aux opportunités", color: "success" },
  non: { icon: "❌", label: "Non disponible", color: "error" },
  freelance: { icon: "💼", label: "Freelance uniquement", color: "info" }
};

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [completionScore, setCompletionScore] = useState(0);

  useEffect(() => {
    http.get<UserProfile>("/api/profile/me")
      .then(({ data }) => {
        setUser(data);
        calculateCompletion(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const calculateCompletion = (profile: UserProfile) => {
    let score = 0;
    const fields = [
      profile.prenom, profile.nom, profile.email, profile.bio,
      profile.location, profile.languages?.length,
      profile.currentPosition?.title, profile.skills?.length,
      profile.tools?.length, profile.projects?.length,
      profile.intents?.length, profile.objectives
    ];
    fields.forEach(field => { if (field) score += 100 / fields.length; });
    setCompletionScore(Math.round(score));
  };

  if (loading) return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
      <CircularProgress />
    </Box>
  );

  if (!user) return <Typography sx={{ p: 3 }}>Erreur de chargement</Typography>;

  const fullName = `${user.prenom} ${user.nom}`;
  const isUrl = (v?: string) => { try { return v ? Boolean(new URL(v)) : false; } catch { return false; } };

  // Grouper les compétences par catégorie
  const skillsByCategory = new Map<string, { name: string; skills: string[] }>();
  user.skills?.forEach(s => {
    const catName = s.category?.name || "Autres";
    if (!skillsByCategory.has(catName)) {
      skillsByCategory.set(catName, { name: catName, skills: [] });
    }
    skillsByCategory.get(catName)!.skills.push(s.name);
  });

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Mon Profil CYSO</Typography>
          <Button
            color="inherit"
            onClick={() => navigate("/profile/edit", { state: { user } })}
            variant="outlined"
            sx={{ borderColor: "rgba(255,255,255,0.5)" }}
          >
            ✏️ Modifier
          </Button>
        </Toolbar>
      </AppBar>

      {/* >>> Fix ici : fermeture de la balise Box <<< */}
      <Box sx={{ maxWidth: 900, mx: "auto", p: { xs: 2, md: 3 } }}>
        {/* Header Card */}
        <Card sx={{ mb: 3, background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
          <CardContent sx={{ color: "white" }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems={{ sm: "center" }}>
              <Avatar
                src={user.avatarUrl}
                sx={{
                  width: 100,
                  height: 100,
                  border: "4px solid rgba(255,255,255,0.3)",
                  fontSize: "2rem"
                }}
              >
                {fullName.split(" ").map(n => n[0]).join("")}
              </Avatar>

              <Box flex={1}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {fullName}
                  {user.alias && (
                    <Chip
                      label={`@${user.alias}`}
                      size="small"
                      sx={{ ml: 2, bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                    />
                  )}
                </Typography>

                <Typography variant="body1" sx={{ opacity: 0.9, mt: 0.5 }}>
                  {user.email}
                </Typography>

                <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap">
                  {user.team && (
                    <Tooltip title={TEAM_CONFIG[user.team].desc}>
                      <Chip
                        label={`${TEAM_CONFIG[user.team].icon} ${TEAM_CONFIG[user.team].label}`}
                        sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                      />
                    </Tooltip>
                  )}
                  {user.expertiseLevel && (
                    <Chip
                      label={`${LEVEL_CONFIG[user.expertiseLevel].icon} ${LEVEL_CONFIG[user.expertiseLevel].label}`}
                      sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                    />
                  )}
                  {user.profileType && (
                    <Chip
                      label={`${PROFILE_TYPE_CONFIG[user.profileType].icon} ${PROFILE_TYPE_CONFIG[user.profileType].label}`}
                      sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                    />
                  )}
                </Stack>
              </Box>

              <Box sx={{ textAlign: "center" }}>
                <Typography variant="h3" sx={{ fontWeight: 700 }}>{completionScore}%</Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>Profil complété</Typography>
                <LinearProgress
                  variant="determinate"
                  value={completionScore}
                  sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: "rgba(255,255,255,0.2)" }}
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Intentions */}
        {user.intents && user.intents.length > 0 && (
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>🎯 Présent sur CYSO pour</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {user.intents.map(intent => (
                <Chip
                  key={intent}
                  label={`${INTENT_LABELS[intent].icon} ${INTENT_LABELS[intent].label}`}
                  color="primary"
                  variant="outlined"
                  sx={{ mb: 1 }}
                />
              ))}
            </Stack>
          </Paper>
        )}

        {/* Main Content Grid */}
        <Stack spacing={2}>
          {/* Bio & Objectifs */}
          {(user.bio || user.objectives) && (
            <Card variant="outlined">
              <CardContent>
                {user.bio && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      💬 À propos
                    </Typography>
                    <Typography>{user.bio}</Typography>
                  </Box>
                )}
                {user.objectives && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      🎯 Objectifs & Aspirations
                    </Typography>
                    <Typography>{user.objectives}</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {/* Position */}
          {user.currentPosition?.title && (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  💼 Expérience professionnelle
                </Typography>
                <Typography variant="h6">
                  {user.currentPosition.title}
                </Typography>
                <Typography color="text.secondary">
                  {[user.currentPosition.company, user.currentPosition.organization]
                    .filter(Boolean).join(" • ")}
                </Typography>
                {user.currentPosition.sector && (
                  <Chip label={user.currentPosition.sector} size="small" sx={{ mt: 1 }} />
                )}
              </CardContent>
            </Card>
          )}

          {/* Compétences */}
          {skillsByCategory.size > 0 && (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  🛠️ Compétences techniques
                </Typography>
                {Array.from(skillsByCategory.entries()).map(([key, val]) => (
                  <Box key={key} sx={{ mb: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                      {val.name}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {val.skills.map(skill => (
                        <Chip key={skill} label={skill} size="small" sx={{ mb: 0.5 }} />
                      ))}
                    </Stack>
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Outils & Certifications */}
          {(user.tools?.length || user.certifications?.length) && (
            <Card variant="outlined">
              <CardContent>
                <Stack spacing={2}>
                  {user.tools && user.tools.length > 0 && (
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        🔧 Outils maîtrisés
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        {user.tools.map(t => (
                          <Chip key={t} label={t} variant="outlined" size="small" sx={{ mb: 0.5 }} />
                        ))}
                      </Stack>
                    </Box>
                  )}
                  {user.certifications && user.certifications.length > 0 && (
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        🏆 Certifications
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        {user.certifications.map(c => (
                          <Chip key={c} label={c} color="success" variant="outlined" size="small" sx={{ mb: 0.5 }} />
                        ))}
                      </Stack>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Projets */}
          {user.projects && user.projects.length > 0 && (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  🚀 Projets & Contributions
                </Typography>
                <Stack spacing={1}>
                  {user.projects.map((p, i) => (
                    <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography>• {p.title}</Typography>
                      {p.url && (
                        <MLink href={p.url} target="_blank" rel="noreferrer">
                          🔗
                        </MLink>
                      )}
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Contact & Opportunités */}
          <Card variant="outlined">
            <CardContent>
              <Stack spacing={2}>
                {user.openToOpportunities && (
                  <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 1 }}>
                    <Chip
                      label={`${OPPORTUNITY_CONFIG[user.openToOpportunities].icon} ${OPPORTUNITY_CONFIG[user.openToOpportunities].label}`}
                      color={OPPORTUNITY_CONFIG[user.openToOpportunities].color as any}
                    />
                  </Box>
                )}

                <Stack direction="row" spacing={3} flexWrap="wrap">
                  {user.location && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">📍 Localisation</Typography>
                      <Typography variant="body2">{user.location}</Typography>
                    </Box>
                  )}
                  {user.languages && user.languages.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">🌍 Langues</Typography>
                      <Typography variant="body2">{user.languages.join(", ")}</Typography>
                    </Box>
                  )}
                  {user.phone && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">📱 Téléphone</Typography>
                      <Typography variant="body2">
                        <MLink href={`tel:${user.phone}`}>{user.phone}</MLink>
                      </Typography>
                    </Box>
                  )}
                  {user.linkedin && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">💼 LinkedIn</Typography>
                      <Typography variant="body2">
                        <MLink
                          href={isUrl(user.linkedin) ? user.linkedin : `https://linkedin.com/in/${user.linkedin}`}
                          target="_blank"
                        >
                          Voir profil
                        </MLink>
                      </Typography>
                    </Box>
                  )}
                  {user.bugBounty && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">🐛 Bug Bounty</Typography>
                      <Typography variant="body2">{user.bugBounty}</Typography>
                    </Box>
                  )}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
};

export default Profile;
