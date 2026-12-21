import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import DnsIcon from "@mui/icons-material/Dns";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import CloseIcon from "@mui/icons-material/Close";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import SouthIcon from "@mui/icons-material/South";
import NorthIcon from "@mui/icons-material/North";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ScheduleIcon from "@mui/icons-material/Schedule";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosClient";
import { formatUptime, useLanguage } from "../context/LanguageContext";

function SegmentedBar({ value = 0, segments = 28, color = "#14b8a6" }) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const filledCount = Math.round((clamped / 100) * segments);
  const emptyBg =
    theme.palette.mode === "dark"
      ? "rgba(255, 255, 255, 0.09)"
      : "rgba(15, 23, 42, 0.1)";

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: `repeat(${segments}, 1fr)`,
        gap: "3px",
        width: "100%",
      }}
    >
      {Array.from({ length: segments }).map((_, index) => (
        <Box
          key={index}
          sx={{
            height: 8,
            borderRadius: "2px",
            backgroundColor: index < filledCount ? color : emptyBg,
            transition: "background-color 0.25s ease",
          }}
        />
      ))}
    </Box>
  );
}

function getServerPassword(orderId, instanceIndex) {
  return `YavuzNet#${orderId}${instanceIndex + 1}Xk9!`;
}

function getRentalInfo(orderDate) {
  const start = new Date(orderDate);
  const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
  const daysLeft = Math.max(
    0,
    Math.ceil((end.getTime() - Date.now()) / (24 * 60 * 60 * 1000))
  );
  return { start, end, daysLeft };
}

function formatElapsedUptime(startMs, nowMs, lang) {
  const totalSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (lang === "en") {
    if (days > 0) return `${days}d ${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h ${mins}m ${secs}s`;
    return `${mins}m ${secs}s`;
  }
  if (days > 0) return `${days} gün ${hours} sa ${mins} dk`;
  if (hours > 0) return `${hours} sa ${mins} dk ${secs} sn`;
  return `${mins} dk ${secs} sn`;
}

function getDefaultOsName(service) {
  if (service.liveDemoEnabled) return "Windows Server 2022 Standard";
  if (service.category === "VGPU") return "Ubuntu 24.04 LTS + CUDA 12.6";
  if (service.category === "VDS") return "Ubuntu 24.04 LTS";
  return "CloudLinux OS 9";
}

function getStatusConfig(powerState, t) {
  if (powerState === "OFFLINE") {
    return {
      label: t("services.status.OFFLINE"),
      dotColor: "#ef4444",
      textColor: "#f87171",
      bg: "rgba(239, 68, 68, 0.14)",
      border: "rgba(239, 68, 68, 0.35)",
    };
  }
  if (powerState === "RESTARTING") {
    return {
      label: t("services.status.RESTARTING"),
      dotColor: "#f59e0b",
      textColor: "#fbbf24",
      bg: "rgba(245, 158, 11, 0.14)",
      border: "rgba(245, 158, 11, 0.35)",
    };
  }
  return {
    label: t("services.status.ONLINE"),
    dotColor: "#22c55e",
    textColor: "#4ade80",
    bg: "rgba(34, 197, 94, 0.14)",
    border: "rgba(34, 197, 94, 0.35)",
  };
}

export default function ServicesPage({ showSnackbar }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const navigate = useNavigate();
  const { lang, locale, t } = useLanguage();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [telemetryMap, setTelemetryMap] = useState({});
  const [powerStates, setPowerStates] = useState({});
  const [bootTimeMap, setBootTimeMap] = useState({});
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [selectedService, setSelectedService] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const restartTimersRef = useRef({});
  const copyTimerRef = useRef(null);

  const fetchTelemetryForService = useCallback(async (service) => {
    try {
      const res = await api.get(
        `/orders/${service.orderId}/telemetry?instanceIndex=${service.instanceIndex}`
      );
      setTelemetryMap((prev) => ({
        ...prev,
        [service.key]: res.data,
      }));
    } catch {
      // Arka plan yenileme hatasında mevcut görünümü koru
    }
  }, []);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/orders/my");
      const expanded = [];
      res.data
        .filter((order) => order.status !== "CANCELLED")
        .forEach((order) => {
        const count = Math.max(1, Number(order.quantity) || 1);
        for (let i = 0; i < count; i++) {
          const ip = order.assignedIps?.[i] || order.assignedIp;
          expanded.push({
            key: `${order.id}-${i}`,
            orderId: order.id,
            instanceIndex: i,
            instanceNumber: i + 1,
            totalInOrder: count,
            planName: order.planName,
            category: order.category,
            cpu: order.cpu,
            ram: order.ram,
            storage: order.storage,
            location: order.location,
            orderDate: order.orderDate,
            status: order.status,
            liveDemoEnabled: order.liveDemoEnabled,
            ip,
          });
        }
      });
      setServices(expanded);

      setPowerStates((prev) => {
        const next = { ...prev };
        expanded.forEach((s) => {
          if (!next[s.key]) next[s.key] = "ONLINE";
        });
        return next;
      });

      setBootTimeMap((prev) => {
        const next = { ...prev };
        expanded.forEach((s) => {
          if (!next[s.key]) next[s.key] = new Date(s.orderDate).getTime();
        });
        return next;
      });

      await Promise.all(expanded.map((s) => fetchTelemetryForService(s)));
    } catch {
      showSnackbar(t("services.loadError"), "error");
    } finally {
      setLoading(false);
    }
  }, [fetchTelemetryForService, showSnackbar]);

  useEffect(() => {
    fetchServices();
    const clock = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearInterval(clock);
      Object.values(restartTimersRef.current).forEach(clearTimeout);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, [fetchServices]);

  // Çevrimiçi sunucuların telemetrisini düzenli güncelle
  useEffect(() => {
    if (services.length === 0) return;
    const interval = setInterval(() => {
      services.forEach((s) => {
        if ((powerStates[s.key] || "ONLINE") === "ONLINE") {
          fetchTelemetryForService(s);
        }
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [services, powerStates, fetchTelemetryForService]);

  // Detay modalı açıkken seçili sunucuyu 3 saniyede bir güncelle
  useEffect(() => {
    if (!selectedService) return;
    if ((powerStates[selectedService.key] || "ONLINE") !== "ONLINE") return;
    fetchTelemetryForService(selectedService);
    const interval = setInterval(() => {
      fetchTelemetryForService(selectedService);
    }, 3000);
    return () => clearInterval(interval);
  }, [selectedService, powerStates, fetchTelemetryForService]);

  const handleStart = (service, e) => {
    if (e) e.stopPropagation();
    if (restartTimersRef.current[service.key]) {
      clearTimeout(restartTimersRef.current[service.key]);
    }
    setPowerStates((prev) => ({ ...prev, [service.key]: "ONLINE" }));
    setBootTimeMap((prev) => ({ ...prev, [service.key]: Date.now() }));
    fetchTelemetryForService(service);
    showSnackbar(t("services.started", { name: service.planName }), "success");
  };

  const handleStop = (service, e) => {
    if (e) e.stopPropagation();
    if (restartTimersRef.current[service.key]) {
      clearTimeout(restartTimersRef.current[service.key]);
    }
    setPowerStates((prev) => ({ ...prev, [service.key]: "OFFLINE" }));
    showSnackbar(t("services.stopped", { name: service.planName }), "info");
  };

  const handleRestart = (service, e) => {
    if (e) e.stopPropagation();
    if (restartTimersRef.current[service.key]) {
      clearTimeout(restartTimersRef.current[service.key]);
    }
    setPowerStates((prev) => ({ ...prev, [service.key]: "RESTARTING" }));
    showSnackbar(t("services.restarting", { name: service.planName }), "warning");

    restartTimersRef.current[service.key] = setTimeout(() => {
      setPowerStates((prev) => ({ ...prev, [service.key]: "ONLINE" }));
      setBootTimeMap((prev) => ({ ...prev, [service.key]: Date.now() }));
      fetchTelemetryForService(service);
      showSnackbar(t("services.restarted"), "success");
    }, 2000);
  };

  const handleDownloadRdp = async (service, e) => {
    if (e) e.stopPropagation();
    try {
      const res = await api.get(
        `/orders/${service.orderId}/rdp?instanceIndex=${service.instanceIndex}`,
        { responseType: "blob" }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `YavuzNet-VDS-${service.orderId}-${service.instanceNumber}.rdp`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showSnackbar(t("services.rdpSuccess"), "success");
    } catch {
      showSnackbar(t("services.rdpError"), "error");
    }
  };

  const handleCopy = async (fieldKey, label, value) => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedField(fieldKey);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedField(null), 1500);
      showSnackbar(t("services.copied", { label }), "success");
    } catch {
      showSnackbar(t("services.copyError"), "error");
    }
  };

  const handleCloseModal = () => {
    setSelectedService(null);
    setConfirmCancel(false);
  };

  const handleCancelService = async (service) => {
    setCancelling(true);
    try {
      await api.post(
        `/orders/${service.orderId}/cancel?instanceIndex=${service.instanceIndex}`
      );
      showSnackbar(t("services.cancelSuccess"), "success");
      handleCloseModal();
      await fetchServices();
    } catch (err) {
      const msg = err.response?.data?.message || t("services.cancelError");
      showSnackbar(msg, "error");
    } finally {
      setCancelling(false);
    }
  };

  const getDisplayMetrics = (service) => {
    const power = powerStates[service.key] || "ONLINE";
    const raw = telemetryMap[service.key];
    const isOfflineOrRestarting = power !== "ONLINE";

    const cpu = isOfflineOrRestarting ? 0 : Math.round(Number(raw?.cpuUsage ?? 22));
    const ram = isOfflineOrRestarting ? 0 : Math.round(Number(raw?.ramUsage ?? 46));
    const disk = Math.round(Number(raw?.diskUsage ?? 34));
    const download = isOfflineOrRestarting
      ? "0.0"
      : Number(raw?.downloadMbps ?? 18.4).toFixed(1);
    const upload = isOfflineOrRestarting
      ? "0.0"
      : Number(raw?.uploadMbps ?? 6.2).toFixed(1);
    const startMs =
      bootTimeMap[service.key] ?? new Date(service.orderDate).getTime();
    const uptime =
      power === "OFFLINE"
        ? "Offline"
        : power === "RESTARTING"
          ? t("services.restartingShort")
          : raw?.live && raw?.uptime
            ? formatUptime(raw.uptime, lang)
            : formatElapsedUptime(startMs, nowMs, lang);
    const osName = raw?.osName || getDefaultOsName(service);

    return { power, cpu, ram, disk, download, upload, uptime, osName };
  };

  const subBoxBg = isDark ? "rgba(8, 18, 32, 0.55)" : "#f8fafc";
  const subBoxBorder = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.1)";

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Stack direction="row" spacing={1.5} sx={{ mb: 1, alignItems: "center" }}>
        <DnsIcon color="primary" sx={{ fontSize: 32 }} />
        <Typography variant="h4" fontWeight={800}>
          {t("services.title", { count: services.length })}
        </Typography>
      </Stack>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        {t("services.subtitle")}
      </Typography>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : services.length === 0 ? (
        <Alert
          severity="info"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<ShoppingBagIcon />}
              onClick={() => navigate("/")}
            >
              {t("services.browsePlans")}
            </Button>
          }
        >
          {t("services.empty")}
        </Alert>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, 1fr)",
            },
            gap: 3,
          }}
        >
          {services.map((service) => {
            const metrics = getDisplayMetrics(service);
            const statusCfg = getStatusConfig(metrics.power, t);
            const rental = getRentalInfo(service.orderDate);
            const rentalColor =
              rental.daysLeft === 0
                ? "error.main"
                : rental.daysLeft <= 5
                  ? "warning.main"
                  : "text.secondary";

            return (
              <Card
                key={service.key}
                elevation={0}
                onClick={() => {
                  setShowPassword(false);
                  setConfirmCancel(false);
                  setSelectedService(service);
                }}
                sx={{
                  cursor: "pointer",
                  border: "1px solid",
                  borderColor: isDark
                    ? "rgba(20, 184, 166, 0.2)"
                    : "divider",
                  borderRadius: 3,
                  backgroundColor: "background.paper",
                  transition: "transform 0.2s, border-color 0.2s, box-shadow 0.2s",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    borderColor: "primary.main",
                    boxShadow: isDark
                      ? "0 10px 28px rgba(0, 0, 0, 0.35)"
                      : 4,
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  {/* Kart Üst Başlık & Durum Rozeti */}
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 1.5,
                      mb: 2.5,
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: isDark
                            ? "rgba(20, 184, 166, 0.12)"
                            : "rgba(13, 148, 136, 0.1)",
                          border: "1px solid rgba(20, 184, 166, 0.28)",
                          color: "primary.main",
                          flexShrink: 0,
                        }}
                      >
                        <DnsIcon />
                      </Box>
                      <Box>
                        <Typography variant="subtitle1" fontWeight={800} sx={{ lineHeight: 1.25 }}>
                          {service.planName}
                          {service.totalInOrder > 1
                            ? ` (#${service.instanceNumber}/${service.totalInOrder})`
                            : ""}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {t("services.orderPrefix", { id: service.orderId })} • {service.ip} • {service.location}
                        </Typography>
                      </Box>
                    </Stack>

                    <Box
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.75,
                        px: 1.25,
                        py: 0.4,
                        borderRadius: 99,
                        backgroundColor: statusCfg.bg,
                        border: `1px solid ${statusCfg.border}`,
                        flexShrink: 0,
                      }}
                    >
                      <Box
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          backgroundColor: statusCfg.dotColor,
                        }}
                      />
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        sx={{ color: isDark ? statusCfg.textColor : statusCfg.dotColor }}
                      >
                        {statusCfg.label}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* 3 Segmentli Kaynak Çubuğu */}
                  <Stack spacing={1.75} sx={{ mb: 2.5 }}>
                    <Box>
                      <Stack
                        direction="row"
                        sx={{ justifyContent: "space-between", alignItems: "center", mb: 0.6 }}
                      >
                        <Typography variant="caption" fontWeight={700} color="text.secondary">
                          {t("services.cpu")}
                        </Typography>
                        <Typography variant="caption" fontWeight={700}>
                          {metrics.cpu}%{" "}
                          <Box component="span" sx={{ color: "text.secondary", fontWeight: 500 }}>
                            • {service.cpu}
                          </Box>
                        </Typography>
                      </Stack>
                      <SegmentedBar
                        value={metrics.cpu}
                        color={metrics.cpu > 80 ? "#ef4444" : "#22c55e"}
                      />
                    </Box>

                    <Box>
                      <Stack
                        direction="row"
                        sx={{ justifyContent: "space-between", alignItems: "center", mb: 0.6 }}
                      >
                        <Typography variant="caption" fontWeight={700} color="text.secondary">
                          {t("services.disk")}
                        </Typography>
                        <Typography variant="caption" fontWeight={700}>
                          {metrics.disk}%{" "}
                          <Box component="span" sx={{ color: "text.secondary", fontWeight: 500 }}>
                            • {service.storage}
                          </Box>
                        </Typography>
                      </Stack>
                      <SegmentedBar value={metrics.disk} color="#eab308" />
                    </Box>

                    <Box>
                      <Stack
                        direction="row"
                        sx={{ justifyContent: "space-between", alignItems: "center", mb: 0.6 }}
                      >
                        <Typography variant="caption" fontWeight={700} color="text.secondary">
                          {t("services.memory")}
                        </Typography>
                        <Typography variant="caption" fontWeight={700}>
                          {metrics.ram}%{" "}
                          <Box component="span" sx={{ color: "text.secondary", fontWeight: 500 }}>
                            • {service.ram}
                          </Box>
                        </Typography>
                      </Stack>
                      <SegmentedBar
                        value={metrics.ram}
                        color={metrics.ram > 85 ? "#ef4444" : "#14b8a6"}
                      />
                    </Box>
                  </Stack>

                  <Divider sx={{ mb: 1.75 }} />

                  {/* Ağ Hızı ve Uptime Özeti */}
                  <Stack
                    direction="row"
                    sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}
                  >
                    <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                      <Stack direction="row" spacing={0.4} sx={{ alignItems: "center" }}>
                        <SouthIcon sx={{ fontSize: 15, color: "#22c55e" }} />
                        <Typography variant="body2" fontWeight={700}>
                          {metrics.download}{" "}
                          <Box component="span" sx={{ color: "text.secondary", fontWeight: 500, fontSize: "0.75rem" }}>
                            Mbps
                          </Box>
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={0.4} sx={{ alignItems: "center" }}>
                        <NorthIcon sx={{ fontSize: 15, color: "#38bdf8" }} />
                        <Typography variant="body2" fontWeight={700}>
                          {metrics.upload}{" "}
                          <Box component="span" sx={{ color: "text.secondary", fontWeight: 500, fontSize: "0.75rem" }}>
                            Mbps
                          </Box>
                        </Typography>
                      </Stack>
                    </Stack>

                    <Box sx={{ textAlign: "right" }}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block", fontSize: "0.65rem", letterSpacing: 0.6 }}
                      >
                        {t("services.uptime")}
                      </Typography>
                      <Typography variant="caption" fontWeight={700}>
                        {metrics.uptime}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* 30 Günlük Kiralama Süresi */}
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                      px: 1.25,
                      py: 0.75,
                      mb: 2,
                      borderRadius: 1.5,
                      backgroundColor: subBoxBg,
                      border: `1px solid ${subBoxBorder}`,
                    }}
                  >
                    <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                      <ScheduleIcon sx={{ fontSize: 15, color: rentalColor }} />
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        sx={{ color: rentalColor }}
                      >
                        {rental.daysLeft > 0
                          ? t("services.remainingDays", { days: rental.daysLeft })
                          : t("services.expired")}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      {t("services.expiresShort", {
                        date: rental.end.toLocaleDateString(locale),
                      })}
                    </Typography>
                  </Stack>

                  {/* Alt Kontrol Butonları */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 1.25,
                    }}
                  >
                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      startIcon={<PlayArrowIcon />}
                      disabled={metrics.power === "ONLINE" || metrics.power === "RESTARTING"}
                      onClick={(e) => handleStart(service, e)}
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        borderColor: subBoxBorder,
                        backgroundColor: subBoxBg,
                      }}
                    >
                      {t("services.start")}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      startIcon={<StopIcon />}
                      disabled={metrics.power === "OFFLINE" || metrics.power === "RESTARTING"}
                      onClick={(e) => handleStop(service, e)}
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        borderColor: subBoxBorder,
                        backgroundColor: subBoxBg,
                      }}
                    >
                      {t("services.stop")}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="primary"
                      startIcon={<DesktopWindowsIcon />}
                      disabled={metrics.power !== "ONLINE"}
                      onClick={(e) => handleDownloadRdp(service, e)}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                      }}
                    >
                      {t("services.connect")}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {/* Detaylı Sunucu Yönetim Modalı */}
      <Dialog
        open={Boolean(selectedService)}
        onClose={handleCloseModal}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              border: "1px solid",
              borderColor: isDark ? "rgba(20, 184, 166, 0.25)" : "divider",
              backgroundImage: "none",
            },
          },
        }}
      >
        {selectedService && (() => {
          const metrics = getDisplayMetrics(selectedService);
          const statusCfg = getStatusConfig(metrics.power, t);
          const rental = getRentalInfo(selectedService.orderDate);
          const serverPassword = getServerPassword(
            selectedService.orderId,
            selectedService.instanceIndex
          );

          const infoBoxes = [
            { label: t("services.info.cpu"), value: selectedService.cpu },
            { label: t("services.info.ram"), value: selectedService.ram },
            { label: t("services.info.os"), value: metrics.osName },
            { label: t("services.info.storage"), value: selectedService.storage },
            {
              label: t("services.info.createdAt"),
              value: new Date(selectedService.orderDate).toLocaleDateString(locale),
            },
            { label: t("services.info.location"), value: selectedService.location },
          ];

          const credentials = [
            {
              key: "ip",
              label: t("services.cred.ip"),
              value: selectedService.ip,
              mono: true,
            },
            {
              key: "port",
              label: t("services.cred.port"),
              value: "3389",
              mono: true,
            },
            {
              key: "user",
              label: t("services.cred.user"),
              value: "Administrator",
              mono: true,
            },
            {
              key: "pass",
              label: t("services.cred.pass"),
              value: serverPassword,
              isPassword: true,
              mono: true,
            },
          ];

          return (
            <DialogContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
              {/* Modal Başlık */}
              <Stack
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 3,
                  gap: 1.5,
                }}
              >
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: isDark
                        ? "rgba(20, 184, 166, 0.14)"
                        : "rgba(13, 148, 136, 0.1)",
                      border: "1px solid rgba(20, 184, 166, 0.3)",
                      color: "primary.main",
                      flexShrink: 0,
                    }}
                  >
                    <DnsIcon />
                  </Box>
                  <Box>
                    <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.2 }}>
                      {selectedService.planName}
                      {selectedService.totalInOrder > 1
                        ? ` (#${selectedService.instanceNumber}/${selectedService.totalInOrder})`
                        : ""}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t("services.orderPrefix", { id: selectedService.orderId })} • {selectedService.location}
                    </Typography>
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.75,
                      px: 1.25,
                      py: 0.45,
                      borderRadius: 99,
                      backgroundColor: statusCfg.bg,
                      border: `1px solid ${statusCfg.border}`,
                    }}
                  >
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        backgroundColor: statusCfg.dotColor,
                      }}
                    />
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      sx={{ color: isDark ? statusCfg.textColor : statusCfg.dotColor }}
                    >
                      {statusCfg.label}
                    </Typography>
                  </Box>

                  <IconButton
                    size="small"
                    onClick={handleCloseModal}
                    sx={{
                      border: `1px solid ${subBoxBorder}`,
                      borderRadius: 1.5,
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>

              {/* Bölüm 1: DONANIM & SİSTEM */}
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.5 }}>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                  sx={{ letterSpacing: 0.9, whiteSpace: "nowrap" }}
                >
                  {t("services.section.hardware")}
                </Typography>
                <Divider sx={{ flexGrow: 1 }} />
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 1.25,
                  mb: 1.25,
                }}
              >
                {infoBoxes.map((item) => (
                  <Paper
                    key={item.label}
                    elevation={0}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      backgroundColor: subBoxBg,
                      border: `1px solid ${subBoxBorder}`,
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", fontSize: "0.68rem", letterSpacing: 0.5, mb: 0.3 }}
                    >
                      {item.label}
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {item.value}
                    </Typography>
                  </Paper>
                ))}
              </Box>

              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: subBoxBg,
                  border: `1px solid ${subBoxBorder}`,
                  mb: 3,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", fontSize: "0.68rem", letterSpacing: 0.5, mb: 0.3 }}
                  >
                    {t("services.rentalPeriodLabel")}
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    {rental.start.toLocaleDateString(locale)} –{" "}
                    {rental.end.toLocaleDateString(locale)}
                  </Typography>
                </Box>
                <Chip
                  icon={<ScheduleIcon />}
                  label={
                    rental.daysLeft > 0
                      ? t("services.remainingDays", { days: rental.daysLeft })
                      : t("services.expired")
                  }
                  size="small"
                  color={
                    rental.daysLeft === 0
                      ? "error"
                      : rental.daysLeft <= 5
                        ? "warning"
                        : "primary"
                  }
                  variant="outlined"
                />
              </Paper>

              {/* Bölüm 2: ANLIK KAYNAK KULLANIMI */}
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.5 }}>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                  sx={{ letterSpacing: 0.9, whiteSpace: "nowrap" }}
                >
                  {t("services.section.resources")}
                </Typography>
                <Divider sx={{ flexGrow: 1 }} />
              </Stack>

              <Stack spacing={2} sx={{ mb: 3 }}>
                <Box>
                  <Stack
                    direction="row"
                    sx={{ justifyContent: "space-between", alignItems: "center", mb: 0.75 }}
                  >
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      {t("services.cpu")}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Typography variant="caption" color="text.secondary">
                        {selectedService.cpu}
                      </Typography>
                      <Chip
                        label={`${metrics.cpu}%`}
                        size="small"
                        sx={{
                          height: 20,
                          fontWeight: 700,
                          fontSize: "0.72rem",
                          color: metrics.cpu > 80 ? "#f87171" : "#4ade80",
                          backgroundColor:
                            metrics.cpu > 80
                              ? "rgba(239, 68, 68, 0.14)"
                              : "rgba(34, 197, 94, 0.14)",
                        }}
                      />
                    </Stack>
                  </Stack>
                  <SegmentedBar
                    value={metrics.cpu}
                    segments={32}
                    color={metrics.cpu > 80 ? "#ef4444" : "#22c55e"}
                  />
                </Box>

                <Box>
                  <Stack
                    direction="row"
                    sx={{ justifyContent: "space-between", alignItems: "center", mb: 0.75 }}
                  >
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      {t("services.diskNvme")}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Typography variant="caption" color="text.secondary">
                        {selectedService.storage}
                      </Typography>
                      <Chip
                        label={`${metrics.disk}%`}
                        size="small"
                        sx={{
                          height: 20,
                          fontWeight: 700,
                          fontSize: "0.72rem",
                          color: "#facc15",
                          backgroundColor: "rgba(234, 179, 8, 0.14)",
                        }}
                      />
                    </Stack>
                  </Stack>
                  <SegmentedBar value={metrics.disk} segments={32} color="#eab308" />
                </Box>

                <Box>
                  <Stack
                    direction="row"
                    sx={{ justifyContent: "space-between", alignItems: "center", mb: 0.75 }}
                  >
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      {t("services.memory")}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Typography variant="caption" color="text.secondary">
                        {selectedService.ram}
                      </Typography>
                      <Chip
                        label={`${metrics.ram}%`}
                        size="small"
                        sx={{
                          height: 20,
                          fontWeight: 700,
                          fontSize: "0.72rem",
                          color: metrics.ram > 85 ? "#f87171" : "#2dd4bf",
                          backgroundColor:
                            metrics.ram > 85
                              ? "rgba(239, 68, 68, 0.14)"
                              : "rgba(20, 184, 166, 0.15)",
                        }}
                      />
                    </Stack>
                  </Stack>
                  <SegmentedBar
                    value={metrics.ram}
                    segments={32}
                    color={metrics.ram > 85 ? "#ef4444" : "#14b8a6"}
                  />
                </Box>
              </Stack>

              {/* Bölüm 3: AĞ & ÇALIŞMA SÜRESİ */}
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.5 }}>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                  sx={{ letterSpacing: 0.9, whiteSpace: "nowrap" }}
                >
                  {t("services.section.network")}
                </Typography>
                <Divider sx={{ flexGrow: 1 }} />
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 1.25,
                  mb: 1.25,
                }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: subBoxBg,
                    border: `1px solid ${subBoxBorder}`,
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", fontSize: "0.68rem", letterSpacing: 0.5, mb: 0.4 }}
                  >
                    {t("services.net.download")}
                  </Typography>
                  <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                    <SouthIcon sx={{ fontSize: 17, color: "#22c55e" }} />
                    <Typography variant="body1" fontWeight={800} sx={{ color: "#22c55e" }}>
                      {metrics.download} Mbps
                    </Typography>
                  </Stack>
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: subBoxBg,
                    border: `1px solid ${subBoxBorder}`,
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", fontSize: "0.68rem", letterSpacing: 0.5, mb: 0.4 }}
                  >
                    {t("services.net.upload")}
                  </Typography>
                  <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                    <NorthIcon sx={{ fontSize: 17, color: "#38bdf8" }} />
                    <Typography variant="body1" fontWeight={800} sx={{ color: "#38bdf8" }}>
                      {metrics.upload} Mbps
                    </Typography>
                  </Stack>
                </Paper>
              </Box>

              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: subBoxBg,
                  border: `1px solid ${subBoxBorder}`,
                  mb: 3,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", fontSize: "0.68rem", letterSpacing: 0.5, mb: 0.3 }}
                >
                  {t("services.net.uptime")}
                </Typography>
                <Typography variant="body2" fontWeight={700}>
                  {metrics.uptime}
                </Typography>
              </Paper>

              {/* Bölüm 4: ERİŞİM BİLGİLERİ */}
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.5 }}>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                  sx={{ letterSpacing: 0.9, whiteSpace: "nowrap" }}
                >
                  {t("services.section.credentials")}
                </Typography>
                <Divider sx={{ flexGrow: 1 }} />
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 1.25,
                  mb: 3,
                }}
              >
                {credentials.map((cred) => {
                  const isCopied = copiedField === `${selectedService.key}-${cred.key}`;
                  return (
                    <Paper
                      key={cred.key}
                      elevation={0}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        backgroundColor: subBoxBg,
                        border: `1px solid ${subBoxBorder}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", fontSize: "0.68rem", letterSpacing: 0.5, mb: 0.25 }}
                        >
                          {cred.label}
                        </Typography>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          noWrap
                          sx={{ fontFamily: cred.mono ? "monospace" : "inherit" }}
                        >
                          {cred.isPassword && !showPassword ? "••••••••••••" : cred.value}
                        </Typography>
                      </Box>

                      <Stack direction="row" spacing={0.25} sx={{ flexShrink: 0 }}>
                        {cred.isPassword && (
                          <Tooltip
                            title={
                              showPassword
                                ? t("services.hidePass")
                                : t("services.showPass")
                            }
                          >
                            <IconButton
                              size="small"
                              onClick={() => setShowPassword((prev) => !prev)}
                            >
                              {showPassword ? (
                                <VisibilityOffIcon fontSize="small" />
                              ) : (
                                <VisibilityIcon fontSize="small" />
                              )}
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title={t("services.copy")}>
                          <IconButton
                            size="small"
                            color={isCopied ? "success" : "default"}
                            onClick={() =>
                              handleCopy(
                                `${selectedService.key}-${cred.key}`,
                                cred.label,
                                cred.value
                              )
                            }
                          >
                            {isCopied ? (
                              <CheckIcon fontSize="small" />
                            ) : (
                              <ContentCopyIcon fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Paper>
                  );
                })}
              </Box>

              {/* Alt Güç ve Bağlantı Kontrolleri */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
                  gap: 1.25,
                }}
              >
                <Button
                  variant="outlined"
                  color="success"
                  startIcon={<PlayArrowIcon />}
                  disabled={metrics.power === "ONLINE" || metrics.power === "RESTARTING"}
                  onClick={() => handleStart(selectedService)}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  {t("services.start")}
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<StopIcon />}
                  disabled={metrics.power === "OFFLINE" || metrics.power === "RESTARTING"}
                  onClick={() => handleStop(selectedService)}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  {t("services.stop")}
                </Button>
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<RestartAltIcon />}
                  disabled={metrics.power === "OFFLINE" || metrics.power === "RESTARTING"}
                  onClick={() => handleRestart(selectedService)}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  {t("services.restart")}
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<DesktopWindowsIcon />}
                  disabled={metrics.power !== "ONLINE"}
                  onClick={() => handleDownloadRdp(selectedService)}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  {t("services.connectRdp")}
                </Button>
              </Box>

              {/* Hizmet İptal / İade Alanı */}
              <Divider sx={{ my: 2.5 }} />
              {!confirmCancel ? (
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<CancelOutlinedIcon />}
                    onClick={() => setConfirmCancel(true)}
                    sx={{ textTransform: "none", fontWeight: 600 }}
                  >
                    {t("services.cancelButton")}
                  </Button>
                </Box>
              ) : (
                <Alert
                  severity="error"
                  variant="outlined"
                  sx={{ borderRadius: 2 }}
                >
                  <Typography variant="body2" sx={{ mb: 1.5 }}>
                    {t("services.cancelConfirmText")}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
                    <Button
                      size="small"
                      color="inherit"
                      disabled={cancelling}
                      onClick={() => setConfirmCancel(false)}
                      sx={{ textTransform: "none", fontWeight: 600 }}
                    >
                      {t("services.cancelKeep")}
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      color="error"
                      disabled={cancelling}
                      onClick={() => handleCancelService(selectedService)}
                      sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                      {cancelling
                        ? t("services.cancelling")
                        : t("services.cancelConfirmAction")}
                    </Button>
                  </Stack>
                </Alert>
              )}
            </DialogContent>
          );
        })()}
      </Dialog>
    </Container>
  );
}
