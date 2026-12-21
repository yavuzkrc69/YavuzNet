import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

export default function RegisterPage({ showSnackbar }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError(t("register.passwordShort"));
      return;
    }

    setSubmitting(true);
    try {
      const userProfile = await register(email, password, fullName);
      showSnackbar(t("register.success", { name: userProfile.fullName }), "success");
      navigate("/");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError(t("register.emailInUse"));
      } else {
        setError(t("register.error", { message: err.message }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper
        elevation={0}
        sx={{ p: 4, border: "1px solid", borderColor: "divider", borderRadius: 3 }}
      >
        <Typography variant="h5" fontWeight={800} gutterBottom sx={{ textAlign: "center" }}>
          {t("register.title")}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 3, textAlign: "center" }}
        >
          {t("register.subtitle")}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <TextField
              label={t("register.fullName")}
              fullWidth
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <TextField
              label={t("register.email")}
              type="email"
              fullWidth
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              label={t("register.password")}
              type="password"
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              startIcon={<PersonAddIcon />}
              disabled={submitting}
            >
              {submitting ? t("register.submitting") : t("register.submit")}
            </Button>
          </Stack>
        </Box>

        <Typography variant="body2" sx={{ mt: 3, textAlign: "center" }}>
          {t("register.hasAccount")}{" "}
          <Link component={RouterLink} to="/login" fontWeight={700}>
            {t("register.loginLink")}
          </Link>
        </Typography>
      </Paper>
    </Container>
  );
}
