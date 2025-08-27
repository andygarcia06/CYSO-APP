// src/components/ProfileForm/index.tsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box, TextField, Button, Typography, Paper, Stack, Alert,
  Chip, MenuItem, Checkbox, FormControlLabel,
  LinearProgress, Autocomplete, Card, FormGroup, FormLabel
} from "@mui/material";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const http = axios.create({ baseURL: API_URL, withCredentials: true });

type Team = "red" | "blue" | "purple" | "governance" | null;
type SkillItem = { _id: string; name: string; slug: string };
type SkillGroup = {
  category: { _id: string; name: string; slug: string };
  skills: SkillItem[];
};

const INTENTS = [
  { value: "apprendre", label: "📚 Apprendre", desc: "Développer mes compétences" },
  { value: "contribuer", label: "🤝 Contribuer", desc: "Partager mes connaissances" },
  { value: "echanger", label: "💬 Échanger", desc: "Networker avec la communauté" },
  { value: "recruter", label: "🎯 Recruiter", desc: "Trouver des talents" },
  { value: "postuler", label: "💼 Postuler", desc: "Chercher des opportunités" }
];

export default function ProfileForm() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state?: { user?: any } };
  
  const [values, setValues] = useState({
    prenom: "", nom: "", email: "", alias: "", bio: "",
    location: "", languages: ["fr"] as string[], tools: [] as string[],
    certifications: [] as string[], projects: [] as any[],
    phone: "", linkedin: "", bugBounty: "", team: null as Team,
    currentPosition: { title: "", company: "", organization: "", sector: "" },
    expertiseLevel: "novice", profileType: "autre", objectives: "",
    intents: [] as string[], openToOpportunities: "non", avatarUrl: ""
  });
  
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    Promise.all([
      state?.user 
        ? Promise.resolve(state.user)
        : http.get("/api/profile/me").then(({ data }) => data).catch(() => null),
      http.get<SkillGroup[]>("/api/skills").then(({ data }) => data).catch(() => [])
    ]).then(([userData, skills]) => {
      if (userData) {
        setValues(prev => ({ 
          ...prev, 
          ...userData,
          languages: userData.languages?.length ? userData.languages : ["fr"],
          currentPosition: userData.currentPosition || prev.currentPosition,
          intents: userData.intents || []
        }));
        setSelectedSkills(userData.skills?.map((s: any) => s._id) || []);
      }
      setSkillGroups(skills);
      setLoading(false);
    });
  }, [state]);

  const handleChange = (field: string, value: any) => {
    setValues(prev => ({ ...prev, [field]: value }));
  };

  const toggleIntent = (intent: string) => {
    setValues(prev => ({
      ...prev,
      intents: prev.intents.includes(intent) 
        ? prev.intents.filter(i => i !== intent)
        : [...prev.intents, intent]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    
    if (!values.prenom.trim() || !values.nom.trim() || !values.email.trim()) {
      setMsg("Prénom, nom et email sont requis");
      return;
    }
    
    if (!values.languages.length) {
      setMsg("Au moins une langue est requise");
      return;
    }
    
    const payload = {
      prenom: values.prenom.trim(),
      nom: values.nom.trim(),
      email: values.email.trim(),
      alias: values.alias?.trim() || null,
      bio: values.bio?.trim() || null,
      location: values.location?.trim() || null,
      languages: values.languages.filter(l => l?.trim()),
      avatarUrl: values.avatarUrl?.trim() || null,
      currentPosition: {
        title: values.currentPosition?.title?.trim() || null,
        company: values.currentPosition?.company?.trim() || null,
        organization: values.currentPosition?.organization?.trim() || null,
        sector: values.currentPosition?.sector?.trim() || null
      },
      expertiseLevel: values.expertiseLevel,
      profileType: values.profileType,
      tools: values.tools.filter(t => t?.trim()),
      certifications: values.certifications.filter(c => c?.trim()),
      projects: values.projects
        .filter(p => p.title?.trim())
        .map(p => ({ title: p.title.trim(), url: p.url?.trim() || null })),
      objectives: values.objectives?.trim() || null,
      intents: values.intents,
      openToOpportunities: values.openToOpportunities,
      phone: values.phone?.trim() || null,
      linkedin: values.linkedin?.trim() || null,
      bugBounty: values.bugBounty?.trim() || null,
      team: values.team || null,
      skills: selectedSkills
    };

    setSaving(true);
    try {
      await http.put("/api/profile", payload);
      setMsg("Profil mis à jour ✅");
      setTimeout(() => navigate("/profile"), 500);
    } catch (err: any) {
      console.error("Erreur:", err.response?.data);
      setMsg(err.response?.data?.error || "Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LinearProgress />;

  const steps = [
    {
      title: "👤 Identité",
      content: (
        <>
          <Stack direction="row" spacing={2}>
            <TextField
              label="Prénom *"
              value={values.prenom}
              onChange={e => handleChange("prenom", e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Nom *"
              value={values.nom}
              onChange={e => handleChange("nom", e.target.value)}
              required
              fullWidth
            />
          </Stack>
          <Stack direction="row" spacing={2}>
            <TextField
              label="Email *"
              type="email"
              value={values.email}
              onChange={e => handleChange("email", e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Alias cyber"
              value={values.alias || ""}
              onChange={e => handleChange("alias", e.target.value)}
              placeholder="h4ck3r"
              fullWidth
            />
          </Stack>
          <TextField
            label="Bio courte"
            value={values.bio || ""}
            onChange={e => handleChange("bio", e.target.value.slice(0, 200))}
            multiline
            rows={3}
            helperText={`${values.bio?.length || 0}/200 caractères`}
            fullWidth
          />
          <Autocomplete
            multiple
            freeSolo
            options={["fr", "en", "es", "de", "it", "ar", "zh", "ru", "pt"]}
            value={values.languages}
            onChange={(_, newValue) => handleChange("languages", newValue)}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} size="small" />
              ))
            }
            renderInput={params => (
              <TextField {...params} label="Langues parlées *" helperText="Tapez et Entrée" />
            )}
          />
        </>
      )
    },
    {
      title: "🎯 Intentions & Objectifs",
      content: (
        <>
          <Box>
            <FormLabel component="legend" sx={{ mb: 2 }}>
              Pourquoi êtes-vous sur CYSO ? (plusieurs choix possibles)
            </FormLabel>
            <Stack spacing={1.5}>
              {INTENTS.map(intent => (
                <Card 
                  key={intent.value}
                  variant="outlined"
                  sx={{ 
                    p: 1.5, 
                    cursor: 'pointer',
                    bgcolor: values.intents.includes(intent.value) ? 'action.selected' : 'transparent',
                    '&:hover': { bgcolor: 'action.hover' }
                  }}
                  onClick={() => toggleIntent(intent.value)}
                >
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Checkbox checked={values.intents.includes(intent.value)} />
                    <Box flex={1}>
                      <Typography variant="subtitle1">{intent.label}</Typography>
                      <Typography variant="caption" color="text.secondary">{intent.desc}</Typography>
                    </Box>
                  </Stack>
                </Card>
              ))}
            </Stack>
          </Box>
          
          <TextField
            label="Vos objectifs & aspirations"
            value={values.objectives || ""}
            onChange={e => handleChange("objectives", e.target.value)}
            multiline
            rows={3}
            helperText="Décrivez ce que vous recherchez"
            fullWidth
          />

          <TextField
            select
            label="Ouvert aux opportunités ?"
            value={values.openToOpportunities}
            onChange={e => handleChange("openToOpportunities", e.target.value)}
            fullWidth
          >
            <MenuItem value="non">❌ Non</MenuItem>
            <MenuItem value="oui">✅ Oui, toutes opportunités</MenuItem>
            <MenuItem value="freelance">💼 Freelance uniquement</MenuItem>
          </TextField>
        </>
      )
    },
    {
      title: "💼 Professionnel",
      content: (
        <>
          <Stack direction="row" spacing={2}>
            <TextField
              label="Poste actuel"
              value={values.currentPosition.title}
              onChange={e => handleChange("currentPosition", {...values.currentPosition, title: e.target.value})}
              fullWidth
            />
            <TextField
              label="Entreprise"
              value={values.currentPosition.company}
              onChange={e => handleChange("currentPosition", {...values.currentPosition, company: e.target.value})}
              fullWidth
            />
          </Stack>
          
          <Stack direction="row" spacing={2}>
            <TextField
              select
              label="Niveau"
              value={values.expertiseLevel}
              onChange={e => handleChange("expertiseLevel", e.target.value)}
              fullWidth
            >
              <MenuItem value="novice">🌱 Novice</MenuItem>
              <MenuItem value="confirme">💪 Confirmé</MenuItem>
              <MenuItem value="senior">🚀 Senior</MenuItem>
            </TextField>
            
            <TextField
              select
              label="Type de profil"
              value={values.profileType}
              onChange={e => handleChange("profileType", e.target.value)}
              fullWidth
            >
              <MenuItem value="etudiant">🎓 Étudiant</MenuItem>
              <MenuItem value="formateur">👨‍🏫 Formateur</MenuItem>
              <MenuItem value="recruteur">🎯 Recruteur</MenuItem>
              <MenuItem value="autre">👤 Autre</MenuItem>
            </TextField>
          </Stack>

          <TextField
            select
            label="Équipe de spécialité"
            value={values.team || ""}
            onChange={e => handleChange("team", e.target.value || null)}
            fullWidth
          >
            <MenuItem value="">Aucune équipe</MenuItem>
            <MenuItem value="red">🔴 Red Team (Offensive)</MenuItem>
            <MenuItem value="blue">🔵 Blue Team (Defensive)</MenuItem>
            <MenuItem value="purple">🟣 Purple Team (Mixte)</MenuItem>
            <MenuItem value="governance">⚖️ Gouvernance & Compliance</MenuItem>
          </TextField>
        </>
      )
    },
    {
      title: "🛠️ Compétences",
      content: (
        <>
          {skillGroups.map(group => (
            <Box key={group.category._id}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                {group.category.name}
              </Typography>
              <FormGroup row sx={{ mb: 2 }}>
                {group.skills.map(skill => (
                  <FormControlLabel
                    key={skill._id}
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedSkills.includes(skill._id)}
                        onChange={e => {
                          if (e.target.checked) {
                            setSelectedSkills([...selectedSkills, skill._id]);
                          } else {
                            setSelectedSkills(selectedSkills.filter(id => id !== skill._id));
                          }
                        }}
                      />
                    }
                    label={skill.name}
                    sx={{ mr: 2 }}
                  />
                ))}
              </FormGroup>
            </Box>
          ))}
          
          <Autocomplete
            multiple
            freeSolo
            options={[]}
            value={values.tools}
            onChange={(_, newValue) => handleChange("tools", newValue)}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip label={option} {...getTagProps({ index })} key={option} size="small" />
              ))
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Outils maîtrisés"
                helperText="Ex: Metasploit, Wireshark..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    // évite le submit du <form> quand on ajoute un tag
                    e.preventDefault();
                  }
                }}
              />
            )}
          />
        </>
      )
    }

  ];

  return (
    <Paper sx={{ p: 3, maxWidth: 700, mx: "auto", mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        {currentStep === 0 ? "Complétez votre profil" : steps[currentStep].title}
      </Typography>
      
      {msg && <Alert severity={msg.includes("✅") ? "success" : "error"} sx={{ mb: 2 }}>{msg}</Alert>}
      
      <Box sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1}>
          {steps.map((_, idx) => (
            <Box
              key={idx}
              sx={{
                height: 4,
                flex: 1,
                bgcolor: idx <= currentStep ? "primary.main" : "grey.300",
                borderRadius: 1
              }}
            />
          ))}
        </Stack>
      </Box>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={3} sx={{ minHeight: 400 }}>
          {steps[currentStep].content}
        </Stack>

        <Stack direction="row" spacing={2} justifyContent="space-between" sx={{ mt: 4 }}>
          <Button
            onClick={() => currentStep > 0 ? setCurrentStep(currentStep - 1) : navigate("/profile")}
            disabled={saving}
          >
            {currentStep === 0 ? "Annuler" : "Précédent"}
          </Button>
          
          {currentStep < steps.length - 1 ? (
            <Button variant="contained" onClick={() => setCurrentStep(currentStep + 1)}>
              Suivant
            </Button>
          ) : (
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Sauvegarde..." : "Enregistrer"}
            </Button>
          )}
        </Stack>
      </Box>
    </Paper>
  );
}