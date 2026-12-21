import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import DnsIcon from "@mui/icons-material/Dns";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PersonIcon from "@mui/icons-material/Person";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const NAV_CATEGORIES = [
  { key: "WEB_HOSTING", labelKey: "nav.webHosting" },
  { key: "VDS", labelKey: "nav.vds" },
  { key: "VGPU", labelKey: "nav.vgpu" },
  { key: "GAME_SERVER", labelKey: "nav.gameServer" },
];

export default function Navbar({ mode, toggleMode }) {
  const { firebaseUser, profile, isAdmin, logout } = useAuth();
  const { lang, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const currentCategory =
    location.pathname === "/" ? searchParams.get("category") || "ALL" : "";

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: "#0b1d3a",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        color: "#ffffff",
      }}
    >
      {/* Üst Yardımcı Şerit */}
      <Box
        sx={{
          backgroundColor: "#06101e",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          py: 0.6,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 1.25,
              flexWrap: "wrap",
            }}
          >
            {/* TR / EN Dil Seçici */}
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid rgba(94, 234, 212, 0.35)",
                borderRadius: 1.5,
                p: 0.25,
                gap: 0.25,
                backgroundColor: "rgba(15, 29, 50, 0.6)",
              }}
            >
              {["tr", "en"].map((code) => (
                <Button
                  key={code}
                  size="small"
                  onClick={() => setLanguage(code)}
                  sx={{
                    minWidth: 32,
                    px: 0.85,
                    py: 0.2,
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    lineHeight: 1.4,
                    borderRadius: 1,
                    color: lang === code ? "#ffffff" : "rgba(94, 234, 212, 0.78)",
                    backgroundColor: lang === code ? "#14b8a6" : "transparent",
                    "&:hover": {
                      backgroundColor:
                        lang === code ? "#0d9488" : "rgba(255,255,255,0.08)",
                    },
                  }}
                >
                  {code.toUpperCase()}
                </Button>
              ))}
            </Box>

            {/* Tema Değiştirici */}
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid rgba(94, 234, 212, 0.35)",
                borderRadius: 1.5,
                p: 0.25,
                gap: 0.25,
                backgroundColor: "rgba(15, 29, 50, 0.6)",
              }}
            >
              <Tooltip title={t("nav.lightTheme")}>
                <IconButton
                  size="small"
                  onClick={() => toggleMode("light")}
                  sx={{
                    p: 0.45,
                    borderRadius: 1,
                    color: mode === "light" ? "#ffffff" : "rgba(94, 234, 212, 0.75)",
                    backgroundColor: mode === "light" ? "#14b8a6" : "transparent",
                    "&:hover": {
                      backgroundColor:
                        mode === "light" ? "#0d9488" : "rgba(255,255,255,0.08)",
                    },
                  }}
                >
                  <LightModeIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title={t("nav.darkTheme")}>
                <IconButton
                  size="small"
                  onClick={() => toggleMode("dark")}
                  sx={{
                    p: 0.45,
                    borderRadius: 1,
                    color: mode === "dark" ? "#ffffff" : "rgba(94, 234, 212, 0.75)",
                    backgroundColor: mode === "dark" ? "#14b8a6" : "transparent",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark" ? "#0d9488" : "rgba(255,255,255,0.08)",
                    },
                  }}
                >
                  <DarkModeIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Kullanıcı Alanı */}
            {firebaseUser ? (
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  border: "1px solid rgba(94, 234, 212, 0.35)",
                  borderRadius: 1.5,
                  p: 0.25,
                  pl: 1,
                  gap: 0.75,
                  backgroundColor: "rgba(15, 29, 50, 0.6)",
                }}
              >
                <PersonIcon sx={{ fontSize: 15, color: "#5eead4" }} />
                <Typography
                  sx={{
                    fontSize: "0.76rem",
                    fontWeight: 600,
                    color: "#ffffff",
                    lineHeight: 1.2,
                  }}
                >
                  {profile ? profile.fullName : firebaseUser.email}
                </Typography>
                {profile?.role && (
                  <Box
                    sx={{
                      px: 0.75,
                      py: 0.15,
                      borderRadius: 1,
                      fontSize: "0.66rem",
                      fontWeight: 700,
                      lineHeight: 1.3,
                      color: isAdmin ? "#0b1d3a" : "#5eead4",
                      backgroundColor: isAdmin
                        ? "#f59e0b"
                        : "rgba(20, 184, 166, 0.25)",
                    }}
                  >
                    {profile.role}
                  </Box>
                )}
                <Box
                  sx={{
                    width: "1px",
                    height: 16,
                    backgroundColor: "rgba(255, 255, 255, 0.14)",
                  }}
                />
                <Tooltip title={t("nav.logout")}>
                  <IconButton
                    onClick={handleLogout}
                    size="small"
                    sx={{
                      p: 0.4,
                      borderRadius: 1,
                      color: "#f87171",
                      "&:hover": {
                        backgroundColor: "rgba(248, 113, 113, 0.16)",
                      },
                    }}
                  >
                    <LogoutIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Button
                  component={RouterLink}
                  to="/login"
                  size="small"
                  startIcon={<LoginIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    color: "#5eead4",
                    textTransform: "none",
                    fontWeight: 600,
                    py: 0.25,
                    "&:hover": { color: "#ffffff" },
                  }}
                >
                  {t("nav.login")}
                </Button>
                <Button
                  component={RouterLink}
                  to="/register"
                  size="small"
                  variant="outlined"
                  startIcon={<PersonAddIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    color: "#ffffff",
                    borderColor: "rgba(20, 184, 166, 0.6)",
                    textTransform: "none",
                    fontWeight: 600,
                    py: 0.25,
                    "&:hover": {
                      borderColor: "#14b8a6",
                      backgroundColor: "rgba(20, 184, 166, 0.15)",
                    },
                  }}
                >
                  {t("nav.register")}
                </Button>
              </Box>
            )}
          </Box>
        </Container>
      </Box>

      {/* Ana Navigasyon Satırı */}
      <Container maxWidth="lg">
        <Toolbar
          disableGutters
          sx={{
            gap: 2,
            flexWrap: "wrap",
            py: 1.1,
            minHeight: { xs: "auto", md: 64 },
          }}
        >
          {/* Logo */}
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
              color: "#ffffff",
              mr: { xs: "auto", md: 2 },
            }}
          >
            <Typography
              variant="h5"
              fontWeight={800}
              letterSpacing={-0.4}
              sx={{ lineHeight: 1 }}
            >
              Yavuz
              <Box component="span" sx={{ color: "#14b8a6", fontWeight: 700 }}>
                Net
              </Box>
            </Typography>
          </Box>

          {/* Kategori Linkleri */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 0.5, sm: 1 },
              flexWrap: "wrap",
              mr: "auto",
            }}
          >
            {NAV_CATEGORIES.map((cat) => {
              const isActive = currentCategory === cat.key;
              return (
                <Button
                  key={cat.key}
                  component={RouterLink}
                  to={`/?category=${cat.key}`}
                  sx={{
                    textTransform: "none",
                    fontSize: "0.95rem",
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? "#ffffff" : "rgba(94, 234, 212, 0.85)",
                    borderBottom: isActive
                      ? "2px solid #14b8a6"
                      : "2px solid transparent",
                    borderRadius: 0,
                    px: 1.25,
                    py: 0.75,
                    "&:hover": {
                      color: "#ffffff",
                      backgroundColor: "rgba(255, 255, 255, 0.04)",
                    },
                  }}
                >
                  {t(cat.labelKey)}
                </Button>
              );
            })}
          </Box>

          {/* Giriş yapmış kullanıcı sayfaları */}
          {firebaseUser && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Button
                component={RouterLink}
                to="/services"
                startIcon={<DnsIcon />}
                size="small"
                sx={{
                  textTransform: "none",
                  fontWeight: location.pathname === "/services" ? 700 : 600,
                  color:
                    location.pathname === "/services"
                      ? "#ffffff"
                      : "rgba(94, 234, 212, 0.9)",
                  backgroundColor:
                    location.pathname === "/services"
                      ? "rgba(20, 184, 166, 0.25)"
                      : "transparent",
                  border: "1px solid",
                  borderColor:
                    location.pathname === "/services"
                      ? "#14b8a6"
                      : "rgba(255, 255, 255, 0.12)",
                  px: 1.5,
                  "&:hover": {
                    backgroundColor: "rgba(20, 184, 166, 0.2)",
                    color: "#ffffff",
                  },
                }}
              >
                {t("nav.services")}
              </Button>

              <Button
                component={RouterLink}
                to="/transactions"
                startIcon={<ReceiptLongIcon />}
                size="small"
                sx={{
                  textTransform: "none",
                  fontWeight: location.pathname === "/transactions" ? 700 : 600,
                  color:
                    location.pathname === "/transactions"
                      ? "#ffffff"
                      : "rgba(255, 255, 255, 0.85)",
                  backgroundColor:
                    location.pathname === "/transactions"
                      ? "rgba(20, 184, 166, 0.25)"
                      : "transparent",
                  border: "1px solid",
                  borderColor:
                    location.pathname === "/transactions"
                      ? "#14b8a6"
                      : "rgba(255, 255, 255, 0.12)",
                  px: 1.5,
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    color: "#ffffff",
                  },
                }}
              >
                {t("nav.transactions")}
              </Button>

              {isAdmin && (
                <Button
                  component={RouterLink}
                  to="/admin"
                  variant="outlined"
                  color="warning"
                  size="small"
                  startIcon={<AdminPanelSettingsIcon />}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  {t("nav.admin")}
                </Button>
              )}
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
