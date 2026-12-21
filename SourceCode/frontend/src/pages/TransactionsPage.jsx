import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import DnsIcon from "@mui/icons-material/Dns";
import PrintIcon from "@mui/icons-material/Print";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

export default function TransactionsPage({ showSnackbar }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const navigate = useNavigate();
  const { profile, firebaseUser } = useAuth();
  const { t, locale } = useLanguage();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/orders/my");
      setOrders(res.data);
    } catch {
      showSnackbar(t("tx.loadError"), "error");
    } finally {
      setLoading(false);
    }
  };

  const getInvoiceMeta = (order) => {
    const start = new Date(order.orderDate);
    const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
    const year = start.getFullYear();
    const invoiceNo = `YN-${year}-${String(order.id).padStart(4, "0")}`;
    const qty = Math.max(1, Number(order.quantity) || 1);
    const unitPrice = Number(order.totalPrice) / qty;
    return { start, end, invoiceNo, qty, unitPrice };
  };

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          mb: 4,
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
        }}
      >
        <Box>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ mb: 1, alignItems: "center" }}
          >
            <ReceiptLongIcon color="primary" sx={{ fontSize: 32 }} />
            <Typography variant="h4" fontWeight={800}>
              {t("tx.title")}
            </Typography>
          </Stack>
          <Typography variant="body1" color="text.secondary">
            {t("tx.subtitle")}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<DnsIcon />}
          onClick={() => navigate("/services")}
        >
          {t("tx.goServices")}
        </Button>
      </Stack>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : orders.length === 0 ? (
        <Alert severity="info">{t("tx.empty")}</Alert>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}
        >
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ whiteSpace: "nowrap" }}><strong>{t("tx.col.order")}</strong></TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}><strong>{t("tx.col.date")}</strong></TableCell>
                <TableCell><strong>{t("tx.col.plan")}</strong></TableCell>
                <TableCell align="center" sx={{ whiteSpace: "nowrap" }}><strong>{t("tx.col.quantity")}</strong></TableCell>
                <TableCell align="right" sx={{ whiteSpace: "nowrap" }}><strong>{t("tx.col.total")}</strong></TableCell>
                <TableCell align="center" sx={{ whiteSpace: "nowrap" }}><strong>{t("tx.col.status")}</strong></TableCell>
                <TableCell align="right" sx={{ whiteSpace: "nowrap" }}><strong>{t("tx.col.services")}</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>#{order.id}</TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    {new Date(order.orderDate).toLocaleString(locale)}
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={700} variant="body2">
                      {order.planName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {order.cpu} • {order.ram} • {order.location}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={t("tx.unit", { count: order.quantity })}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight={700} color="primary">
                      ₺{Number(order.totalPrice).toFixed(2)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={
                        order.status === "CANCELLED"
                          ? t("tx.status.CANCELLED")
                          : t("tx.status.ACTIVE")
                      }
                      color={order.status === "CANCELLED" ? "error" : "success"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ justifyContent: "flex-end", alignItems: "center", flexWrap: "nowrap" }}
                    >
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ReceiptLongIcon />}
                        onClick={() => setInvoiceOrder(order)}
                        sx={{ whiteSpace: "nowrap", textTransform: "none", fontWeight: 600 }}
                      >
                        {t("tx.invoice")}
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<DnsIcon />}
                        disabled={order.status === "CANCELLED"}
                        onClick={() => navigate("/services")}
                        sx={{ whiteSpace: "nowrap", textTransform: "none", fontWeight: 600 }}
                      >
                        {t("tx.manageServers")}
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dinamik Fatura Özeti Modalı */}
      <Dialog
        open={Boolean(invoiceOrder)}
        onClose={() => setInvoiceOrder(null)}
        maxWidth="sm"
        fullWidth
      >
        {invoiceOrder && (() => {
          const meta = getInvoiceMeta(invoiceOrder);
          const isCancelled = invoiceOrder.status === "CANCELLED";

          return (
            <>
              <DialogContent sx={{ p: 3.5 }}>
                <Stack
                  direction="row"
                  sx={{
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    mb: 2.5,
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Typography variant="h5" fontWeight={800}>
                      Yavuz
                      <Box component="span" sx={{ color: "primary.main" }}>
                        Net
                      </Box>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t("tx.invoiceTitle")}
                    </Typography>
                  </Box>
                  <Stack spacing={0.75} sx={{ alignItems: "flex-end" }}>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ fontFamily: "monospace" }}>
                      {t("tx.invoiceNo")}: {meta.invoiceNo}
                    </Typography>
                    <Chip
                      label={isCancelled ? t("tx.status.REFUNDED") : t("tx.status.PAID")}
                      color={isCancelled ? "error" : "success"}
                      size="small"
                    />
                  </Stack>
                </Stack>

                <Divider sx={{ mb: 2.5 }} />

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                    mb: 2.5,
                  }}
                >
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      {t("tx.customer")}
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {profile?.fullName || "-"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {profile?.email || firebaseUser?.email || "-"}
                    </Typography>
                  </Box>

                  <Box sx={{ textAlign: { sm: "right" } }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      {t("tx.invoiceDate")}
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {meta.start.toLocaleString(locale)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t("tx.billingPeriod")}: {meta.start.toLocaleDateString(locale)} –{" "}
                      {meta.end.toLocaleDateString(locale)}
                    </Typography>
                  </Box>
                </Box>

                <TableContainer variant="outlined" component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>{t("tx.col.plan")}</strong></TableCell>
                        <TableCell align="center"><strong>{t("tx.col.quantity")}</strong></TableCell>
                        <TableCell align="right"><strong>{t("tx.unitPrice")}</strong></TableCell>
                        <TableCell align="right"><strong>{t("tx.col.total")}</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell>
                          <Typography variant="body2" fontWeight={700}>
                            {invoiceOrder.planName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {invoiceOrder.cpu} • {invoiceOrder.ram} • {invoiceOrder.location}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">{meta.qty}</TableCell>
                        <TableCell align="right">₺{meta.unitPrice.toFixed(2)}</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={800} color="primary">
                            ₺{Number(invoiceOrder.totalPrice).toFixed(2)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </DialogContent>

              <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button
                  startIcon={<PrintIcon />}
                  variant="outlined"
                  onClick={() => window.print()}
                >
                  {t("tx.print")}
                </Button>
                <Button variant="contained" onClick={() => setInvoiceOrder(null)}>
                  {t("tx.close")}
                </Button>
              </DialogActions>
            </>
          );
        })()}
      </Dialog>
    </Container>
  );
}
