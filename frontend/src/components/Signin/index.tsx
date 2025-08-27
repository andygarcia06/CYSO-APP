import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"; // backend

function validateEmail(email: string) {
  return /\S+@\S+\.\S+/.test(email);
}

const Signin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    if (!validateEmail(email)) return setMsg("Email non valide.");
    if (!password) return setMsg("Mot de passe obligatoire.");
    setLoading(true);

    try {
      await axios.post(
        `${API_URL}/api/auth/signin`,
        { email, password, rememberMe },
        { withCredentials: true }
      );
      setMsg("Connexion réussie !");
      setTimeout(() => navigate("/dashboard"), 800);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setMsg(err.response?.data?.error || "Erreur serveur.");
      } else {
        setMsg("Erreur serveur.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSignin} style={{ maxWidth: 420, margin: "2rem auto", display: "grid", gap: 12 }}>
      <h2>Connexion</h2>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </label>
      <label>
        Mot de passe
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>
      <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
        />
        Se souvenir de moi
      </label>
      <button type="submit" disabled={loading}>{loading ? "Connexion…" : "Se connecter"}</button>
      <div style={{ minHeight: 24, color: msg ? "crimson" : "inherit" }}>{msg}</div>
      <p>Pas encore de compte ? <Link to="/signup">Créer un compte</Link></p>
    </form>
  );
};

export default Signin;
