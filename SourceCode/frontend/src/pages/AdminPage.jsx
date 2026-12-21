import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import AddBoxIcon from "@mui/icons-material/AddBox";
import InventoryIcon from "@mui/icons-material/Inventory";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import SaveIcon from "@mui/icons-material/Save";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ScheduleIcon from "@mui/icons-material/Schedule";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import api from "../api/axiosClient";
import { useLanguage } from "../context/LanguageContext";

export default function AdminPage({ showSnackbar }) {
  const { t } = useLanguage();
  const [tab, setTab] = useState(0);

  // Sekme 1: Yeni Paket Formu
  const [newPlan, setNewPlan] = useState({
    name: "",
    category: "VDS",
    cpu: "",
    ram: "",
    storage: "",
    location: "İstanbul, TR",
    price: "",
    stock: 10,
    description: "",
    liveDemoEnabled: false,
  });
  const [creating, setCreating] = useState(false);

  // Sekme 2: Stok Yönetimi
  const [plans, setPlans] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [planToDelete, setPlanToDelete] = useState(null);
  const [deletingPlan, setDeletingPlan] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [reordering, setReordering] = useState(false);

  // Sekme 3: Kullanıcı Soruları
  const [questions, setQuestions] = useState([]);
  const [answerDrafts, setAnswerDrafts] = useState({});
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState(null);
  const [deletingQuestion, setDeletingQuestion] = useState(false);

  useEffect(() => {
    fetchPlans();
    fetchQuestions();
  }, []);

  const fetchPlans = async () => {
    setLoadingPlans(true);
    try {
      const res = await api.get("/plans");
      setPlans(res.data);
      const drafts = {};
      res.data.forEach((p) => {
        drafts[p.id] = p.stock;
      });
      setStockDrafts(drafts);
    } catch {
      showSnackbar(t("admin.plansLoadError"), "error");
    } finally {
      setLoadingPlans(false);
    }
  };

  const fetchQuestions = async () => {
    setLoadingQuestions(true);
    try {
      const res = await api.get("/admin/questions");
      setQuestions(res.data);
      const drafts = {};
      res.data.forEach((q) => {
        drafts[q.id] = q.answerText || "";
      });
      setAnswerDrafts(drafts);
    } catch {
      showSnackbar(t("admin.questionsLoadError"), "error");
    } finally {
      setLoadingQuestions(false);
    }
  };

  // Sekme 1 İşlemi: Yeni Paket Ekle
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post("/admin/plans", {
        ...newPlan,
        price: Number(newPlan.price),
        stock: Number(newPlan.stock),
      });
      showSnackbar(t("admin.createSuccess"), "success");
      setNewPlan({
        name: "",
        category: "VDS",
        cpu: "",
        ram: "",
        storage: "",
        location: "İstanbul, TR",
        price: "",
        stock: 10,
        description: "",
        liveDemoEnabled: false,
      });
      fetchPlans();
    } catch (err) {
      const msg = err.response?.data?.message || t("admin.createError");
      showSnackbar(msg, "error");
    } finally {
      setCreating(false);
    }
  };

  // Sekme 2 İşlemi: Stok Güncelle
  const handleUpdateStock = async (planId) => {
    const rawStock = stockDrafts[planId];
    if (rawStock === "" || rawStock === null || rawStock === undefined) {
      showSnackbar(t("admin.stockInvalid"), "warning");
      return;
    }

    const parsedStock = Number(rawStock);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      showSnackbar(t("admin.stockNonNegative"), "warning");
      return;
    }

    try {
      await api.put(`/admin/plans/${planId}/stock`, {
        stock: parsedStock,
      });
      showSnackbar(t("admin.stockSuccess"), "success");
      fetchPlans();
    } catch (err) {
      const msg = err.response?.data?.message || t("admin.stockError");
      showSnackbar(msg, "error");
    }
  };

  const handleConfirmDeletePlan = async () => {
    if (!planToDelete) return;
    setDeletingPlan(true);
    try {
      await api.delete(`/admin/plans/${planToDelete.id}`);
      showSnackbar(t("admin.deleteSuccess"), "success");
      setPlanToDelete(null);
      fetchPlans();
      fetchQuestions();
    } catch (err) {
      const msg = err.response?.data?.message || t("admin.deleteError");
      showSnackbar(msg, "error");
    } finally {
      setDeletingPlan(false);
    }
  };

  const handleOpenEditPlan = (plan) => {
    setEditingPlan({
      id: plan.id,
      name: plan.name,
      category: plan.category,
      cpu: plan.cpu,
      ram: plan.ram,
      storage: plan.storage,
      location: plan.location,
      price: String(plan.price),
      stock: String(plan.stock),
      description: plan.description || "",
    });
  };

  const handleSaveEditPlan = async (e) => {
    e.preventDefault();
    if (!editingPlan) return;
    setSavingEdit(true);
    try {
      await api.put(`/admin/plans/${editingPlan.id}`, {
        name: editingPlan.name,
        category: editingPlan.category,
        cpu: editingPlan.cpu,
        ram: editingPlan.ram,
        storage: editingPlan.storage,
        location: editingPlan.location,
        price: Number(editingPlan.price),
        stock: Number(editingPlan.stock),
        description: editingPlan.description,
      });
      showSnackbar(t("admin.editSuccess"), "success");
      setEditingPlan(null);
      fetchPlans();
    } catch (err) {
      const msg = err.response?.data?.message || t("admin.editError");
      showSnackbar(msg, "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleMovePlan = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= plans.length) return;

    const nextPlans = [...plans];
    const [moved] = nextPlans.splice(index, 1);
    nextPlans.splice(targetIndex, 0, moved);

    setPlans(nextPlans);
    setReordering(true);
    try {
      const res = await api.put(
        "/admin/plans/reorder",
        nextPlans.map((p) => p.id)
      );
      setPlans(res.data);
      showSnackbar(t("admin.reorderSuccess"), "success");
    } catch {
      showSnackbar(t("admin.reorderError"), "error");
      fetchPlans();
    } finally {
      setReordering(false);
    }
  };

  const handleConfirmDeleteQuestion = async () => {
    if (!questionToDelete) return;
    setDeletingQuestion(true);
    try {
      await api.delete(`/admin/questions/${questionToDelete.id}`);
      showSnackbar(t("admin.deleteQuestionSuccess"), "success");
      setQuestionToDelete(null);
      fetchQuestions();
    } catch (err) {
      const msg = err.response?.data?.message || t("admin.deleteQuestionError");
      showSnackbar(msg, "error");
    } finally {
      setDeletingQuestion(false);
    }
  };

  // Sekme 3 İşlemi: Soruyu Yanıtla
  const handleAnswerQuestion = async (questionId) => {
    const answerText = answerDrafts[questionId];
    if (!answerText || !answerText.trim()) {
      showSnackbar(t("admin.answerEmpty"), "warning");
      return;
    }
    try {
      await api.put(`/admin/questions/${questionId}/answer`, {
        answerText: answerText.trim(),
      });
      showSnackbar(t("admin.answerSuccess"), "success");
      fetchQuestions();
    } catch {
      showSnackbar(t("admin.answerError"), "error");
    }
  };

  const unansweredCount = questions.filter((q) => !q.answered).length;

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Stack direction="row" spacing={1.5} sx={{ mb: 3, alignItems: "center" }}>
        <AdminPanelSettingsIcon color="warning" sx={{ fontSize: 36 }} />
        <Box>
          <Typography variant="h4" fontWeight={800}>
            {t("admin.title")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("admin.subtitle")}
          </Typography>
        </Box>
      </Stack>

      <Paper
        elevation={0}
        sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden" }}
      >
        {/* Yönetim Sekmeleri */}
        <Tabs
          value={tab}
          onChange={(_, val) => setTab(val)}
          variant="fullWidth"
          sx={{ borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Tab icon={<AddBoxIcon />} iconPosition="start" label={t("admin.tab.addPlan")} />
          <Tab icon={<InventoryIcon />} iconPosition="start" label={t("admin.tab.stock")} />
          <Tab
            icon={
              <Badge badgeContent={unansweredCount} color="error">
                <QuestionAnswerIcon />
              </Badge>
            }
            iconPosition="start"
            label={t("admin.tab.questions")}
          />
        </Tabs>

        <Box sx={{ p: { xs: 2.5, md: 4 } }}>
          {/* SEKME 1: YENİ PAKET EKLEME */}
          {tab === 0 && (
            <Box component="form" onSubmit={handleCreatePlan} maxWidth="md" mx="auto">
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {t("admin.addTitle")}
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2.5,
                  mt: 2,
                }}
              >
                <TextField
                  label={t("admin.field.name")}
                  placeholder={t("admin.field.namePlaceholder")}
                  required
                  value={newPlan.name}
                  onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                />
                <TextField
                  select
                  label={t("admin.field.category")}
                  required
                  value={newPlan.category}
                  onChange={(e) => setNewPlan({ ...newPlan, category: e.target.value })}
                >
                  <MenuItem value="VDS">{t("cat.VDS")}</MenuItem>
                  <MenuItem value="VGPU">{t("cat.VGPU")}</MenuItem>
                  <MenuItem value="WEB_HOSTING">{t("cat.WEB_HOSTING")}</MenuItem>
                  <MenuItem value="GAME_SERVER">{t("cat.GAME_SERVER")}</MenuItem>
                </TextField>

                <TextField
                  label={t("admin.field.cpu")}
                  placeholder={t("admin.field.cpuPlaceholder")}
                  required
                  value={newPlan.cpu}
                  onChange={(e) => setNewPlan({ ...newPlan, cpu: e.target.value })}
                />
                <TextField
                  label={t("admin.field.ram")}
                  placeholder={t("admin.field.ramPlaceholder")}
                  required
                  value={newPlan.ram}
                  onChange={(e) => setNewPlan({ ...newPlan, ram: e.target.value })}
                />

                <TextField
                  label={t("admin.field.storage")}
                  placeholder={t("admin.field.storagePlaceholder")}
                  required
                  value={newPlan.storage}
                  onChange={(e) => setNewPlan({ ...newPlan, storage: e.target.value })}
                />
                <TextField
                  label={t("admin.field.location")}
                  required
                  value={newPlan.location}
                  onChange={(e) => setNewPlan({ ...newPlan, location: e.target.value })}
                />

                <TextField
                  label={t("admin.field.price")}
                  type="number"
                  slotProps={{ htmlInput: { step: "0.01", min: "1" } }}
                  required
                  value={newPlan.price}
                  onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })}
                />
                <TextField
                  label={t("admin.field.stock")}
                  type="number"
                  slotProps={{ htmlInput: { min: "0" } }}
                  required
                  value={newPlan.stock}
                  onChange={(e) => setNewPlan({ ...newPlan, stock: e.target.value })}
                />
              </Box>

              <TextField
                label={t("admin.field.description")}
                multiline
                rows={3}
                fullWidth
                sx={{ mt: 2.5 }}
                value={newPlan.description}
                onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<AddBoxIcon />}
                disabled={creating}
                sx={{ mt: 3 }}
              >
                {creating ? t("admin.creating") : t("admin.createButton")}
              </Button>
            </Box>
          )}

          {/* SEKME 2: STOK MİKTARLARINI GÜNCELLEME */}
          {tab === 1 && (
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {t("admin.stockTitle")}
              </Typography>
              {loadingPlans ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <TableContainer sx={{ mt: 2 }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>{t("admin.col.order")}</strong></TableCell>
                        <TableCell><strong>{t("admin.col.id")}</strong></TableCell>
                        <TableCell><strong>{t("admin.col.name")}</strong></TableCell>
                        <TableCell><strong>{t("admin.col.category")}</strong></TableCell>
                        <TableCell><strong>{t("admin.col.price")}</strong></TableCell>
                        <TableCell><strong>{t("admin.col.currentStock")}</strong></TableCell>
                        <TableCell align="right"><strong>{t("admin.col.newStock")}</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {plans.map((plan, index) => (
                        <TableRow key={plan.id} hover>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Stack direction="row" spacing={0.25} sx={{ alignItems: "center" }}>
                              <Typography
                                variant="caption"
                                fontWeight={700}
                                color="text.secondary"
                                sx={{ minWidth: 16, textAlign: "center" }}
                              >
                                {index + 1}
                              </Typography>
                              <Tooltip title={t("admin.moveUp")}>
                                <span>
                                  <IconButton
                                    size="small"
                                    disabled={index === 0 || reordering}
                                    onClick={() => handleMovePlan(index, -1)}
                                  >
                                    <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </span>
                              </Tooltip>
                              <Tooltip title={t("admin.moveDown")}>
                                <span>
                                  <IconButton
                                    size="small"
                                    disabled={index === plans.length - 1 || reordering}
                                    onClick={() => handleMovePlan(index, 1)}
                                  >
                                    <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                          <TableCell>#{plan.id}</TableCell>
                          <TableCell>
                            <Typography fontWeight={600}>{plan.name}</Typography>
                          </TableCell>
                          <TableCell>
                            <Chip label={plan.category} size="small" variant="outlined" />
                          </TableCell>
                          <TableCell>₺{Number(plan.price).toFixed(2)}</TableCell>
                          <TableCell>
                            <Chip
                              label={t("tx.unit", { count: plan.stock })}
                              color={plan.stock > 0 ? "success" : "error"}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ justifyContent: "flex-end", alignItems: "center" }}
                            >
                              <TextField
                                type="number"
                                size="small"
                                slotProps={{ htmlInput: { min: 0 } }}
                                sx={{ width: 95 }}
                                value={stockDrafts[plan.id] ?? plan.stock}
                                onChange={(e) =>
                                  setStockDrafts({
                                    ...stockDrafts,
                                    [plan.id]: e.target.value,
                                  })
                                }
                              />
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<SaveIcon />}
                                onClick={() => handleUpdateStock(plan.id)}
                              >
                                {t("admin.update")}
                              </Button>
                              <Tooltip title={t("admin.editPlan")}>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleOpenEditPlan(plan)}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title={t("admin.deletePlan")}>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => setPlanToDelete(plan)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* SEKME 3: KULLANICI SORULARINA CEVAP VERME */}
          {tab === 2 && (
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {t("admin.questionsTitle", { count: questions.length })}
              </Typography>

              {loadingQuestions ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                  <CircularProgress />
                </Box>
              ) : questions.length === 0 ? (
                <Alert severity="info" sx={{ mt: 2 }}>
                  {t("admin.noQuestions")}
                </Alert>
              ) : (
                <Stack spacing={2.5} sx={{ mt: 2 }}>
                  {questions.map((q) => (
                    <Paper
                      key={q.id}
                      variant="outlined"
                      sx={{
                        p: 3,
                        borderRadius: 2,
                        borderColor: q.answered ? "divider" : "warning.main",
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        sx={{
                          mb: 1.5,
                          justifyContent: "space-between",
                          alignItems: { sm: "center" },
                        }}
                      >
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Chip label={q.planName} color="primary" size="small" />
                          <Typography variant="subtitle2" fontWeight={700}>
                            {q.userName} ({q.userEmail})
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          {q.answered ? (
                            <Chip
                              icon={<CheckCircleIcon />}
                              label={t("admin.answered")}
                              color="success"
                              size="small"
                            />
                          ) : (
                            <Chip
                              icon={<ScheduleIcon />}
                              label={t("admin.pending")}
                              color="warning"
                              size="small"
                            />
                          )}
                          <Tooltip title={t("admin.deleteQuestion")}>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setQuestionToDelete(q)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </Stack>

                      <Typography variant="body1" sx={{ mb: 2 }}>
                        <strong>{t("admin.questionLabel")}</strong> {q.questionText}
                      </Typography>

                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                        <TextField
                          fullWidth
                          size="small"
                          label={t("admin.answerLabel")}
                          placeholder={t("admin.answerPlaceholder")}
                          value={answerDrafts[q.id] ?? ""}
                          onChange={(e) =>
                            setAnswerDrafts({
                              ...answerDrafts,
                              [q.id]: e.target.value,
                            })
                          }
                        />
                        <Button
                          variant="contained"
                          color={q.answered ? "primary" : "warning"}
                          endIcon={<SendIcon />}
                          onClick={() => handleAnswerQuestion(q.id)}
                          sx={{ minWidth: 150 }}
                        >
                          {q.answered ? t("admin.update") : t("admin.answerButton")}
                        </Button>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Box>
          )}
        </Box>
      </Paper>

      {/* Paket Silme Onay Dialogu */}
      <Dialog
        open={Boolean(planToDelete)}
        onClose={() => !deletingPlan && setPlanToDelete(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={800}>
          {t("admin.deleteConfirmTitle")}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {t("admin.deleteConfirmText", { name: planToDelete?.name || "" })}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setPlanToDelete(null)}
            disabled={deletingPlan}
          >
            {t("admin.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDeletePlan}
            disabled={deletingPlan}
            startIcon={<DeleteIcon />}
          >
            {t("admin.confirmDelete")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Paket Düzenleme Dialogu */}
      <Dialog
        open={Boolean(editingPlan)}
        onClose={() => !savingEdit && setEditingPlan(null)}
        maxWidth="sm"
        fullWidth
      >
        {editingPlan && (
          <Box component="form" onSubmit={handleSaveEditPlan}>
            <DialogTitle fontWeight={800}>
              {t("admin.editPlanTitle")} (#{editingPlan.id})
            </DialogTitle>
            <DialogContent dividers>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <TextField
                  label={t("admin.field.name")}
                  required
                  value={editingPlan.name}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, name: e.target.value })
                  }
                />
                <TextField
                  select
                  label={t("admin.field.category")}
                  required
                  value={editingPlan.category}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, category: e.target.value })
                  }
                >
                  <MenuItem value="VDS">{t("cat.VDS")}</MenuItem>
                  <MenuItem value="VGPU">{t("cat.VGPU")}</MenuItem>
                  <MenuItem value="WEB_HOSTING">{t("cat.WEB_HOSTING")}</MenuItem>
                  <MenuItem value="GAME_SERVER">{t("cat.GAME_SERVER")}</MenuItem>
                </TextField>
                <TextField
                  label={t("admin.field.cpu")}
                  required
                  value={editingPlan.cpu}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, cpu: e.target.value })
                  }
                />
                <TextField
                  label={t("admin.field.ram")}
                  required
                  value={editingPlan.ram}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, ram: e.target.value })
                  }
                />
                <TextField
                  label={t("admin.field.storage")}
                  required
                  value={editingPlan.storage}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, storage: e.target.value })
                  }
                />
                <TextField
                  label={t("admin.field.location")}
                  required
                  value={editingPlan.location}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, location: e.target.value })
                  }
                />
                <TextField
                  label={t("admin.field.price")}
                  type="number"
                  slotProps={{ htmlInput: { step: "0.01", min: "1" } }}
                  required
                  value={editingPlan.price}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, price: e.target.value })
                  }
                />
                <TextField
                  label={t("admin.field.stock")}
                  type="number"
                  slotProps={{ htmlInput: { min: "0" } }}
                  required
                  value={editingPlan.stock}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, stock: e.target.value })
                  }
                />
              </Box>
              <TextField
                label={t("admin.field.description")}
                multiline
                rows={3}
                fullWidth
                sx={{ mt: 2 }}
                value={editingPlan.description}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, description: e.target.value })
                }
              />
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button
                onClick={() => setEditingPlan(null)}
                disabled={savingEdit}
              >
                {t("admin.cancel")}
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={savingEdit}
              >
                {savingEdit ? t("admin.saving") : t("admin.saveChanges")}
              </Button>
            </DialogActions>
          </Box>
        )}
      </Dialog>

      {/* Soru Silme Onay Dialogu */}
      <Dialog
        open={Boolean(questionToDelete)}
        onClose={() => !deletingQuestion && setQuestionToDelete(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={800}>
          {t("admin.deleteQuestionTitle")}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {t("admin.deleteQuestionText")}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setQuestionToDelete(null)}
            disabled={deletingQuestion}
          >
            {t("admin.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDeleteQuestion}
            disabled={deletingQuestion}
            startIcon={<DeleteIcon />}
          >
            {t("admin.confirmDelete")}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
