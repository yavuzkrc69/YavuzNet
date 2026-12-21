import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  CssBaseline,
  Snackbar,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import PlanDetailPage from "./pages/PlanDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import TransactionsPage from "./pages/TransactionsPage";
import ServicesPage from "./pages/ServicesPage";
import AdminPage from "./pages/AdminPage";

function ProtectedRoute({ children }) {
  const { firebaseUser, loading } = useAuth();
  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }
  return firebaseUser ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { firebaseUser, isAdmin, loading } = useAuth();
  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!firebaseUser) return <Navigate to="/login" replace />;
  return isAdmin ? children : <Navigate to="/" replace />;
}

export default function App() {
  const [mode, setMode] = useState(
    () => localStorage.getItem("cloudhost-theme-mode") || "dark"
  );
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: mode === "dark" ? "#14b8a6" : "#0d9488",
          },
          secondary: {
            main: "#38bdf8",
          },
          background: {
            default: mode === "dark" ? "#081220" : "#f4f7fa",
            paper: mode === "dark" ? "#0f1d32" : "#ffffff",
          },
        },
        typography: {
          fontFamily: "'Inter', 'Roboto', 'Segoe UI', sans-serif",
        },
        shape: {
          borderRadius: 10,
        },
      }),
    [mode]
  );

  const showSnackbar = (message, severity = "info") => {
    setSnackbar({ open: true, message, severity });
  };

  const toggleMode = (nextMode) => {
    setMode((prev) => {
      const target =
        typeof nextMode === "string"
          ? nextMode
          : prev === "dark"
            ? "light"
            : "dark";
      localStorage.setItem("cloudhost-theme-mode", target);
      return target;
    });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
          <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
            <Navbar mode={mode} toggleMode={toggleMode} />
            <Box sx={{ flexGrow: 1 }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                  path="/plans/:id"
                  element={<PlanDetailPage showSnackbar={showSnackbar} />}
                />
                <Route
                  path="/login"
                  element={<LoginPage showSnackbar={showSnackbar} />}
                />
                <Route
                  path="/register"
                  element={<RegisterPage showSnackbar={showSnackbar} />}
                />
                <Route
                  path="/services"
                  element={
                    <ProtectedRoute>
                      <ServicesPage showSnackbar={showSnackbar} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/transactions"
                  element={
                    <ProtectedRoute>
                      <TransactionsPage showSnackbar={showSnackbar} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminPage showSnackbar={showSnackbar} />
                    </AdminRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Box>
            <Footer />
          </Box>

          <Snackbar
            open={snackbar.open}
            autoHideDuration={4000}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          >
            <Alert
              severity={snackbar.severity}
              variant="filled"
              onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
              {snackbar.message}
            </Alert>
          </Snackbar>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}