import React from "react";
import {
  AppBar, Toolbar, Typography, Button, Box, Container, Paper,
  Card, CardContent, CardActions, Avatar, Menu, MenuItem, IconButton,
  Chip, Stack, Divider
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default",
      backgroundImage: "linear-gradient(180deg, rgba(25,118,210,0.06), rgba(0,0,0,0) 30%)" }}>
      <AppBar position="sticky" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, letterSpacing: 0.2 }}>
            Mon Dashboard
          </Typography>

          <Button
            color="inherit"
            onClick={() => navigate("/profile")}
            sx={{ border: "1px solid rgba(255,255,255,0.4)", px: 2, borderRadius: 2, textTransform: "none", fontWeight: 600 }}
          >
            Mon Profil
          </Button>

          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 1 }}>
            <Avatar sx={{ bgcolor: "secondary.main", fontWeight: 700 }}>U</Avatar>
          </IconButton>
          <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
            <MenuItem onClick={() => { setAnchorEl(null); navigate("/profile"); }}>Voir le profil</MenuItem>
            <MenuItem onClick={() => { setAnchorEl(null); /* navigate('/settings') */ }}>Paramètres</MenuItem>
            <MenuItem onClick={() => { setAnchorEl(null); /* TODO: logout */ }}>Déconnexion</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Paper elevation={0} sx={{
          p: { xs: 3, md: 4 }, mb: 4, borderRadius: 3,
          background: "linear-gradient(135deg, rgba(25,118,210,0.08), rgba(25,118,210,0.02))",
          border: "1px solid", borderColor: "divider"
        }}>
          <Stack direction={{ xs: "column", md: "row" }} alignItems={{ md: "center" }} spacing={3}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Bienvenue 🚀</Typography>
              <Typography variant="body1" color="text.secondary">
                Accède à tes informations et complète ton profil pour personnaliser ton expérience.
              </Typography>
              <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
                <Chip label="Sécurisé" color="success" variant="outlined" />
                <Chip label="Rapide" color="primary" variant="outlined" />
                <Chip label="Personnalisable" variant="outlined" />
              </Stack>
            </Box>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <Button variant="contained" size="large" onClick={() => navigate("/profile")}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, px: 3 }}>
                Compléter mon profil
              </Button>
              <Button variant="outlined" size="large" onClick={() => navigate("/dashboard")}
                sx={{ textTransform: "none", borderRadius: 2, px: 3 }}>
                Actualiser
              </Button>
            </Stack>
          </Stack>
        </Paper>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 3 }}>
          <Card variant="outlined" sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Profil</Typography>
              <Typography variant="body2" color="text.secondary">
                Consulte et mets à jour tes informations personnelles (nom, bio, etc.).
              </Typography>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2 }}>
              <Button onClick={() => navigate("/profile")} size="small">Gérer mon profil</Button>
            </CardActions>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Sécurité</Typography>
              <Typography variant="body2" color="text.secondary">
                Renforce la sécurité de ton compte (mot de passe, sessions, etc.).
              </Typography>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2 }}>
              <Button size="small" onClick={() => { /* navigate('/security') */ }}>Ouvrir</Button>
            </CardActions>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Activité</Typography>
              <Typography variant="body2" color="text.secondary">
                Suis ton activité récente et garde un œil sur les nouveautés.
              </Typography>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2 }}>
              <Button size="small" onClick={() => { /* navigate('/activity') */ }}>Voir plus</Button>
            </CardActions>
          </Card>
        </Box>

        <Divider sx={{ my: 4 }} />
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, textAlign: "center", color: "text.secondary" }}>
          <Typography variant="body2">Astuce : personnalise ce Dashboard avec des widgets.</Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default Dashboard;
