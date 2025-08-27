import { Box, Typography, Button, Stack } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

const Homepage = () => (
  <Box
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    minHeight="80vh"
    sx={{ gap: 2, p: 2 }}
  >
    <Typography variant="h3" gutterBottom>
      Bienvenue sur la page d’accueil
    </Typography>
    <Stack direction="row" spacing={2}>
      <Button variant="outlined" component={RouterLink} to="/signin">
        Se connecter
      </Button>
      <Button variant="contained" component={RouterLink} to="/signup">
        Créer un compte
      </Button>
    </Stack>
  </Box>
);

export default Homepage;
