import { useState, useRef } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import ReCAPTCHA from "react-google-recaptcha";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || ""; // mets la clé site dans .env

function validateEmail(email: string) { return /\S+@\S+\.\S+/.test(email); }
function validatePassword(password: string) { return password.length >= 8; }

const Signup = () => {
  const [email, setEmail] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaValue, setCaptchaValue] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");

    if (!validateEmail(email)) return setMsg("Email non valide.");
    if (prenom.trim().length < 2) return setMsg("Prénom trop court.");
    if (nom.trim().length < 2) return setMsg("Nom trop court.");
    if (!validatePassword(password)) return setMsg("Mot de passe trop court (min 8 caractères).");
    if (password !== password2) return setMsg("Les mots de passe ne correspondent pas.");
    if (RECAPTCHA_SITE_KEY && !captchaValue) return setMsg("Veuillez valider le reCAPTCHA.");

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/api/auth/signup`,
        { email, password, prenom, nom, captcha: captchaValue ?? "" },
        { withCredentials: true }
      );
      setMsg("Inscription réussie, vérifiez vos mails !");
      setTimeout(() => navigate("/signin"), 1200);
    } catch (err) {
      if (axios.isAxiosError(err)) setMsg(err.response?.data?.error || "Erreur serveur.");
      else setMsg("Erreur serveur.");
      recaptchaRef.current?.reset();
      setCaptchaValue(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSignup} style={{ maxWidth: 420, margin: "2rem auto", display: "grid", gap: 12 }}>
      <h2>Créer un compte</h2>
      <label>Prénom
        <input value={prenom} onChange={(e) => setPrenom(e.target.value)} minLength={2} required />
      </label>
      <label>Nom
        <input value={nom} onChange={(e) => setNom(e.target.value)} minLength={2} required />
      </label>
      <label>Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
      </label>
      <label>Mot de passe
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} required />
      </label>
      <label>Confirmer le mot de passe
        <input type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" minLength={8} required />
      </label>

      {RECAPTCHA_SITE_KEY && (
        <div>
          <ReCAPTCHA ref={recaptchaRef} sitekey={RECAPTCHA_SITE_KEY} onChange={(v) => setCaptchaValue(v)} />
        </div>
      )}

      <button type="submit" disabled={loading}>{loading ? "Création…" : "S’inscrire"}</button>
      <div style={{ minHeight: 24, color: msg ? "crimson" : "inherit" }}>{msg}</div>
      <p>Déjà un compte ? <Link to="/signin">Se connecter</Link></p>
    </form>
  );
};

export default Signup;
