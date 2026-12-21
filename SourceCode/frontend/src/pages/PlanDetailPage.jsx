import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import SendIcon from "@mui/icons-material/Send";
import SpeedIcon from "@mui/icons-material/Speed";
import MemoryIcon from "@mui/icons-material/Memory";
import StorageIcon from "@mui/icons-material/Storage";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ScheduleIcon from "@mui/icons-material/Schedule";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

export default function PlanDetailPage({ showSnackbar }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { firebaseUser } = useAuth();
  const { t, locale } = useLanguage();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [plan, setPlan] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [questionText, setQuestionText] = useState("");
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [planRes, qRes] = await Promise.all([
        api.get(`/plans/${id}`),
        api.get(`/questions/plan/${id}`),
      ]);
      setPlan(planRes.data);
      setQuestions(qRes.data);
    } catch {
      showSnackbar(t("detail.loadError"), "error");
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!firebaseUser) {
      showSnackbar(t("detail.loginToBuy"), "warning");
      navigate("/login");
      return;
    }
    setBuying(true);
    try {
      await api.post("/orders", {
        hostingPlanId: plan.id,
        quantity: Number(quantity),
      });
      showSnackbar(t("detail.buySuccess"), "success");
      await loadData();
      setTimeout(() => navigate("/services"), 1200);
    } catch (err) {
      const msg = err.response?.data?.message || t("detail.buyError");
      showSnackbar(msg, "error");
    } finally {
      setBuying(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!firebaseUser) {
      showSnackbar(t("detail.loginToAsk"), "warning");
      navigate("/login");
      return;
    }
    if (!questionText.trim()) return;

    setAsking(true);
    try {
      await api.post("/questions", {
        hostingPlanId: plan.id,
        questionText: questionText.trim(),
      });
      setQuestionText("");
      showSnackbar(t("detail.askSuccess"), "success");
      const qRes = await api.get(`/questions/plan/${id}`);
      setQuestions(qRes.data);
    } catch {
      showSnackbar(t("detail.askError"), "error");
    } finally {
      setAsking(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!plan) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Alert severity="error">{t("detail.notFound")}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/")}
        sx={{ mb: 3 }}
      >
        {t("detail.back")}
      </Button>

      {/* Üst Kısım: Teknik Özellikler + Satın Alma Kartı */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" },
          gap: 3,
          mb: 5,
        }}
      >
        <Paper
          elevation={0}
          sx={{ p: 4, border: "1px solid", borderColor: "divider", borderRadius: 3 }}
        >
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Chip label={plan.category} color="primary" size="small" />
          </Stack>

          <Typography variant="h4" fontWeight={800} gutterBottom>
            {plan.name}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {plan.description}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            {t("detail.specsTitle")}
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
              mt: 2,
            }}
          >
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <SpeedIcon color="primary" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t("detail.cpu")}
                  </Typography>
                  <Typography fontWeight={600}>{plan.cpu}</Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <MemoryIcon color="primary" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t("detail.ram")}
                  </Typography>
                  <Typography fontWeight={600}>{plan.ram}</Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <StorageIcon color="primary" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t("detail.storage")}
                  </Typography>
                  <Typography fontWeight={600}>{plan.storage}</Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <LocationOnIcon color="primary" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t("detail.location")}
                  </Typography>
                  <Typography fontWeight={600}>{plan.location}</Typography>
                </Box>
              </Stack>
            </Paper>
          </Box>
        </Paper>

        {/* Satın Alma Kutusu */}
        <Card
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "primary.main",
            borderRadius: 3,
            height: "fit-content",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography variant="overline" color="text.secondary">
              {t("detail.monthlyFee")}
            </Typography>
            <Typography variant="h3" fontWeight={800} color="primary" gutterBottom>
              ₺{Number(plan.price).toFixed(2)}
            </Typography>

            <Chip
              label={
                plan.stock > 0
                  ? t("detail.availableCapacity", { count: plan.stock })
                  : t("detail.capacityDepleted")
              }
              color={plan.stock > 0 ? "success" : "error"}
              variant="outlined"
              sx={{ mb: 3 }}
            />

            <TextField
              label={t("detail.quantityLabel")}
              type="number"
              fullWidth
              size="small"
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(1, Math.min(plan.stock || 1, Number(e.target.value))))
              }
              slotProps={{ htmlInput: { min: 1, max: plan.stock } }}
              disabled={plan.stock <= 0}
              sx={{ mb: 2 }}
            />

            <Stack
              direction="row"
              sx={{
                mb: 3,
                p: 1.5,
                bgcolor: "action.hover",
                borderRadius: 2,
                justifyContent: "space-between",
              }}
            >
              <Typography fontWeight={600}>{t("detail.totalPrice")}</Typography>
              <Typography fontWeight={800} color="primary">
                ₺{(Number(plan.price) * Number(quantity)).toFixed(2)}
              </Typography>
            </Stack>

            <Button
              variant="contained"
              size="large"
              fullWidth
              startIcon={<ShoppingCartIcon />}
              disabled={plan.stock <= 0 || buying}
              onClick={handlePurchase}
            >
              {buying ? t("detail.buying") : t("detail.buyButton")}
            </Button>
          </CardContent>
        </Card>
      </Box>

      {/* Ürün Soru-Cevap (Q&A) Bölümü */}
      <Paper
        elevation={0}
        sx={{ p: 4, border: "1px solid", borderColor: "divider", borderRadius: 3 }}
      >
        <Stack direction="row" spacing={1} sx={{ mb: 3, alignItems: "center" }}>
          <QuestionAnswerIcon color="primary" />
          <Typography variant="h5" fontWeight={700}>
            {t("detail.qaTitle", { count: questions.length })}
          </Typography>
        </Stack>

        {/* Soru Sorma Formu */}
        <Box component="form" onSubmit={handleAskQuestion} sx={{ mb: 4 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              fullWidth
              placeholder={
                firebaseUser
                  ? t("detail.qaPlaceholderAuth")
                  : t("detail.qaPlaceholderGuest")
              }
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              disabled={!firebaseUser || asking}
            />
            <Button
              type="submit"
              variant="contained"
              endIcon={<SendIcon />}
              disabled={!firebaseUser || asking || !questionText.trim()}
              sx={{
                minWidth: 150,
                textTransform: "none",
                fontWeight: 700,
                px: 3,
              }}
            >
              {asking ? t("detail.asking") : t("detail.askButton")}
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Soru Listesi */}
        {questions.length === 0 ? (
          <Typography color="text.secondary" sx={{ textAlign: "center", py: 3 }}>
            {t("detail.noQuestions")}
          </Typography>
        ) : (
          <Stack spacing={2.5}>
            {questions.map((q) => (
              <Paper
                key={q.id}
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 2.5,
                  border: "1px solid",
                  borderColor: isDark
                    ? "rgba(255, 255, 255, 0.08)"
                    : "rgba(15, 23, 42, 0.1)",
                  backgroundColor: isDark
                    ? "rgba(8, 18, 32, 0.5)"
                    : "#f8fafc",
                }}
              >
                <Stack
                  direction="row"
                  sx={{
                    mb: 1,
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 1.5,
                  }}
                >
                  <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        fontSize: "0.85rem",
                        fontWeight: 700,
                        bgcolor: isDark
                          ? "rgba(56, 189, 248, 0.18)"
                          : "rgba(2, 132, 199, 0.14)",
                        color: "secondary.main",
                      }}
                    >
                      {(q.userName || "?").charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {q.userName}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(q.askedAt).toLocaleString(locale)}
                  </Typography>
                </Stack>

                <Typography
                  variant="body1"
                  sx={{
                    pl: { xs: 0, sm: 5.5 },
                    mb: 2,
                    lineHeight: 1.6,
                  }}
                >
                  {q.questionText}
                </Typography>

                {q.answered ? (
                  <Box
                    sx={{
                      ml: { xs: 0, sm: 5.5 },
                      p: 2,
                      borderRadius: 2,
                      border: "1px solid",
                      borderColor: isDark
                        ? "rgba(20, 184, 166, 0.35)"
                        : "rgba(13, 148, 136, 0.3)",
                      backgroundColor: isDark
                        ? "rgba(20, 184, 166, 0.08)"
                        : "rgba(13, 148, 136, 0.06)",
                    }}
                  >
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1,
                        gap: 1,
                        flexWrap: "wrap",
                      }}
                    >
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.6,
                          px: 1,
                          py: 0.25,
                          borderRadius: 1,
                          backgroundColor: isDark
                            ? "rgba(20, 184, 166, 0.2)"
                            : "rgba(13, 148, 136, 0.14)",
                        }}
                      >
                        <CheckCircleIcon
                          sx={{ fontSize: 15, color: "primary.main" }}
                        />
                        <Typography
                          variant="caption"
                          fontWeight={700}
                          sx={{ color: "primary.main" }}
                        >
                          {t("detail.adminReply")}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(q.answeredAt).toLocaleString(locale)}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                      {q.answerText}
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ ml: { xs: 0, sm: 5.5 } }}>
                    <Chip
                      icon={<ScheduleIcon />}
                      label={t("detail.awaitingReply")}
                      size="small"
                      variant="outlined"
                      color="warning"
                    />
                  </Box>
                )}
              </Paper>
            ))}
          </Stack>
        )}
      </Paper>
    </Container>
  );
}
