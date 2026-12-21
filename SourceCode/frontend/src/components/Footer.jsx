import { Box, Container, Divider, Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

export default function Footer() {
  const { firebaseUser } = useAuth();
  const { t } = useLanguage();

  const links = [
    { label: t("nav.webHosting"), to: "/?category=WEB_HOSTING" },
    { label: t("nav.vds"), to: "/?category=VDS" },
    { label: t("nav.vgpu"), to: "/?category=VGPU" },
    { label: t("nav.gameServer"), to: "/?category=GAME_SERVER" },
    ...(firebaseUser
      ? [
          { label: t("nav.services"), to: "/services" },
          { label: t("nav.transactions"), to: "/transactions" },
        ]
      : []),
  ];

  return (
    <Box
      component="footer"
      sx={{
        mt: 6,
        py: 4,
        color: "#e2e8f0",
        background:
          "linear-gradient(180deg, #0b5d69 0%, #0d3b5c 55%, #0b1d3a 100%)",
        borderTop: "1px solid rgba(94, 234, 212, 0.22)",
      }}
    >
      <Container maxWidth="lg">
        {/* Üst satır: Kategori / Hızlı linkler ve veri merkezleri */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: 1.5,
            mb: 2.5,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              rowGap: 0.75,
            }}
          >
            {links.map((item, idx) => (
              <Box
                key={item.to}
                sx={{ display: "inline-flex", alignItems: "center" }}
              >
                {idx > 0 && (
                  <Box
                    component="span"
                    sx={{
                      mx: 1.25,
                      color: "rgba(94, 234, 212, 0.45)",
                      userSelect: "none",
                      fontSize: "0.85rem",
                    }}
                  >
                    |
                  </Box>
                )}
                <Link
                  component={RouterLink}
                  to={item.to}
                  underline="hover"
                  sx={{
                    color: "#5eead4",
                    fontSize: "0.85rem",
                    fontWeight: 500,
                    "&:hover": { color: "#ffffff" },
                  }}
                >
                  {item.label}
                </Link>
              </Box>
            ))}
          </Box>

          <Typography
            variant="caption"
            sx={{ color: "rgba(226, 232, 240, 0.85)", fontSize: "0.8rem" }}
          >
            {t("footer.datacenters")}
          </Typography>
        </Box>

        {/* Orta satır: Kısa bilgilendirme metni */}
        <Typography
          variant="body2"
          sx={{
            color: "rgba(255, 255, 255, 0.9)",
            fontSize: "0.82rem",
            mb: 3,
          }}
        >
          {t("footer.notice")}
        </Typography>

        <Divider sx={{ borderColor: "rgba(94, 234, 212, 0.28)", mb: 2 }} />

        {/* Alt satır: Marka ve telif bilgisi */}
        <Typography
          variant="caption"
          sx={{
            display: "block",
            textAlign: "center",
            color: "rgba(226, 232, 240, 0.85)",
            fontSize: "0.8rem",
          }}
        >
          © 2026{" "}
          <Box component="span" sx={{ color: "#ffffff", fontWeight: 700 }}>
            Yavuz
            <Box component="span" sx={{ color: "#5eead4" }}>
              Net
            </Box>
          </Box>{" "}
          • {t("footer.tagline")}
        </Typography>
      </Container>
    </Box>
  );
}
