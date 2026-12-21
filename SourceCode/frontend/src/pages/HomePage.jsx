import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MemoryIcon from "@mui/icons-material/Memory";
import SpeedIcon from "@mui/icons-material/Speed";
import StorageIcon from "@mui/icons-material/Storage";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SearchIcon from "@mui/icons-material/Search";
import DnsIcon from "@mui/icons-material/Dns";
import CheckIcon from "@mui/icons-material/Check";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient";
import { useLanguage } from "../context/LanguageContext";

const CATEGORY_KEYS = ["ALL", "VDS", "VGPU", "WEB_HOSTING", "GAME_SERVER"];

function IsometricServerIllustration({ t }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Box
        component="svg"
        viewBox="0 0 360 270"
        sx={{
          width: "100%",
          maxWidth: 340,
          height: "auto",
          filter: "drop-shadow(0 18px 36px rgba(0, 0, 0, 0.35))",
        }}
        aria-label={t("home.hero.svgAlt")}
      >
        <defs>
          <linearGradient id="baseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0b1528" />
          </linearGradient>
          <linearGradient id="layerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5eead4" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0f766e" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="pillarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Arka plan dikey veri sütunları */}
        <polygon points="55,75 78,62 101,75 78,88" fill="#2dd4bf" fillOpacity="0.22" />
        <rect x="55" y="75" width="46" height="95" fill="url(#pillarGrad)" />

        <polygon points="262,55 288,40 314,55 288,70" fill="#2dd4bf" fillOpacity="0.24" />
        <rect x="262" y="55" width="52" height="125" fill="url(#pillarGrad)" />

        <polygon points="295,120 314,109 333,120 314,131" fill="#38bdf8" fillOpacity="0.2" />
        <rect x="295" y="120" width="38" height="75" fill="url(#pillarGrad)" />

        {/* Taban sunucu bloğu */}
        <polygon
          points="180,128 282,184 180,240 78,184"
          fill="url(#baseGrad)"
          stroke="#14b8a6"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <polygon points="78,184 180,240 180,256 78,200" fill="#091120" />
        <polygon points="282,184 180,240 180,256 282,200" fill="#13223b" />
        <circle cx="196" cy="238" r="2.3" fill="#4ade80" />
        <circle cx="206" cy="232" r="2.3" fill="#2dd4bf" />
        <circle cx="216" cy="227" r="2.3" fill="#38bdf8" />

        {/* Alt sanallaştırma katmanı */}
        <polygon
          points="180,104 252,144 180,184 108,144"
          fill="url(#layerGrad)"
          fillOpacity="0.55"
          stroke="#5eead4"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        {/* Orta sanallaştırma katmanı */}
        <polygon
          points="180,76 252,116 180,156 108,116"
          fill="url(#layerGrad)"
          fillOpacity="0.72"
          stroke="#5eead4"
          strokeOpacity="0.75"
          strokeWidth="1.3"
        />
        {/* Üst sanallaştırma katmanı */}
        <polygon
          points="180,48 252,88 180,128 108,88"
          fill="url(#layerGrad)"
          stroke="#99f6e4"
          strokeWidth="1.6"
        />
      </Box>

      {/* Güven rozetleri */}
      <Box
        sx={{
          display: "flex",
          gap: 1.2,
          flexWrap: "wrap",
          justifyContent: "center",
          mt: 1.5,
        }}
      >
        {["home.badge.uptime", "home.badge.dc", "home.badge.instant"].map((key) => (
          <Chip
            key={key}
            label={t(key)}
            size="small"
            sx={{
              color: "#e2e8f0",
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(94, 234, 212, 0.3)",
              fontWeight: 600,
              fontSize: "0.75rem",
            }}
          />
        ))}
      </Box>
    </Box>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCategory = (searchParams.get("category") || "ALL").toUpperCase();
  const category = CATEGORY_KEYS.includes(rawCategory) ? rawCategory : "ALL";
  const heroTitle = t(`home.hero.${category}.title`);
  const heroBullets = t(`home.hero.${category}.bullets`);

  useEffect(() => {
    fetchPlans();
  }, [category]);

  const handleCategoryChange = (nextCategory) => {
    if (nextCategory === "ALL") {
      setSearchParams({});
    } else {
      setSearchParams({ category: nextCategory });
    }
  };

  const fetchPlans = async () => {
    setLoading(true);
    setError(false);
    try {
      const url = category === "ALL" ? "/plans" : `/plans?category=${category}`;
      const res = await api.get(url);
      setPlans(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const filteredPlans = plans.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase())
  );

  const getCategoryLabel = (cat) => {
    const key = `catShort.${cat}`;
    const label = t(key);
    return label === key ? cat : label;
  };

  const scrollToPlans = () => {
    const el = document.getElementById("plans-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Box>
      {/* Hero Bölümü */}
      <Box
        sx={{
          py: { xs: 5, md: 7 },
          px: 2,
          color: "#ffffff",
          background:
            "linear-gradient(125deg, #0b1d3a 0%, #0d3b5c 52%, #0b5d69 100%)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.15fr 0.85fr" },
              gap: { xs: 4, md: 6 },
              alignItems: "center",
            }}
          >
            {/* Sol Kolon: Başlık + Tik Listesi */}
            <Box>
              <Typography
                variant="h3"
                fontWeight={800}
                gutterBottom
                sx={{
                  fontSize: { xs: "2rem", md: "2.75rem" },
                  letterSpacing: -0.5,
                  mb: 2.5,
                }}
              >
                {heroTitle}
              </Typography>

              <Stack spacing={1.25} sx={{ mb: 3.5 }}>
                {Array.isArray(heroBullets) &&
                  heroBullets.map((item) => (
                    <Box
                      key={item}
                      sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                    >
                      <CheckIcon sx={{ color: "#4ade80", fontSize: 20, flexShrink: 0 }} />
                      <Typography
                        variant="body1"
                        sx={{ color: "rgba(255, 255, 255, 0.92)", fontWeight: 500 }}
                      >
                        {item}
                      </Typography>
                    </Box>
                  ))}
              </Stack>

              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowDownwardIcon />}
                onClick={scrollToPlans}
                sx={{
                  backgroundColor: "#14b8a6",
                  color: "#ffffff",
                  fontWeight: 700,
                  textTransform: "none",
                  px: 3,
                  py: 1.2,
                  "&:hover": {
                    backgroundColor: "#0d9488",
                  },
                }}
              >
                {t("home.hero.cta")}
              </Button>
            </Box>

            {/* Sağ Kolon: İzometrik Sunucu İllüstrasyonu */}
            <IsometricServerIllustration t={t} />
          </Box>
        </Container>
      </Box>

      {/* Paketler, Filtreleme ve Arama */}
      <Container id="plans-section" maxWidth="lg" sx={{ py: 5 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{
            mb: 4,
            justifyContent: "space-between",
            alignItems: { xs: "stretch", md: "center" },
          }}
        >
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
            {CATEGORY_KEYS.map((key) => (
              <Chip
                key={key}
                label={t(`cat.${key}`)}
                clickable
                color={category === key ? "primary" : "default"}
                variant={category === key ? "filled" : "outlined"}
                onClick={() => handleCategoryChange(key)}
                sx={{ fontWeight: 600 }}
              />
            ))}
          </Stack>

          <TextField
            size="small"
            placeholder={t("home.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: { md: 280 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {t("home.loadError")}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
            <CircularProgress />
          </Box>
        ) : filteredPlans.length === 0 ? (
          <Alert severity="info">{t("home.empty")}</Alert>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 3,
            }}
          >
            {filteredPlans.map((plan) => (
              <Card
                key={plan.id}
                elevation={0}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 3,
                  transition: "transform 0.2s, box-shadow 0.2s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: 6,
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Stack
                    direction="row"
                    sx={{
                      mb: 1.5,
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Chip
                      icon={<DnsIcon />}
                      label={getCategoryLabel(plan.category)}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={
                        plan.stock > 0
                          ? t("home.capacity", { count: plan.stock })
                          : t("home.soldOut")
                      }
                      size="small"
                      color={plan.stock > 0 ? "primary" : "error"}
                      variant="outlined"
                    />
                  </Stack>

                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {plan.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2, minHeight: 42 }}
                  >
                    {plan.description}
                  </Typography>

                  <Divider sx={{ my: 1.5 }} />

                  <Stack spacing={1} sx={{ my: 2 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <SpeedIcon fontSize="small" color="primary" />
                      <Typography variant="body2">{plan.cpu}</Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <MemoryIcon fontSize="small" color="primary" />
                      <Typography variant="body2">{plan.ram}</Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <StorageIcon fontSize="small" color="primary" />
                      <Typography variant="body2">{plan.storage}</Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <LocationOnIcon fontSize="small" color="primary" />
                      <Typography variant="body2">{plan.location}</Typography>
                    </Stack>
                  </Stack>
                </CardContent>

                <Divider />

                <CardActions
                  disableSpacing
                  sx={{
                    p: 2.5,
                    flexDirection: "column",
                    alignItems: "stretch",
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "center",
                      gap: 0.75,
                    }}
                  >
                    <Typography variant="h5" fontWeight={800} color="primary">
                      ₺{Number(plan.price).toFixed(2)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t("home.perMonth")}
                    </Typography>
                  </Box>
                  <Button
                    fullWidth
                    disableElevation
                    variant={plan.stock > 0 ? "contained" : "outlined"}
                    onClick={() => navigate(`/plans/${plan.id}`)}
                    sx={
                      plan.stock > 0
                        ? {
                            textTransform: "none",
                            fontSize: "0.98rem",
                            fontWeight: 600,
                            py: 1.1,
                            borderRadius: 1.5,
                            backgroundColor: "#14b8a6",
                            color: "#061826",
                            "&:hover": {
                              backgroundColor: "#0d9488",
                              color: "#ffffff",
                            },
                          }
                        : {
                            textTransform: "none",
                            fontSize: "0.98rem",
                            fontWeight: 600,
                            py: 1.1,
                            borderRadius: 1.5,
                          }
                    }
                  >
                    {plan.stock > 0
                      ? `${t("home.inspectAndRent")} >`
                      : `${t("home.inspectOutOfStock")} >`}
                  </Button>
                </CardActions>
              </Card>
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
}
