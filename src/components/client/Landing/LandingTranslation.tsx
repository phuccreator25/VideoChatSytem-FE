import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { keyframes } from "@mui/material/styles";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import {
  LANDING_TRANSLATIONS,
  type LandingLanguageCode,
  type LandingTranslationItem,
} from "./landing.data";

const fadeSlideUp = keyframes`
  0% { opacity: 0.25; transform: translateY(6px); }
  100% { opacity: 1; transform: translateY(0); }
`;

type LandingTranslationProps = {
  selectedLang: LandingLanguageCode;
  selectedTranslation: LandingTranslationItem;
  onSelectLanguage: (code: LandingLanguageCode) => void;
};

export function LandingTranslation({
  selectedLang,
  selectedTranslation,
  onSelectLanguage,
}: LandingTranslationProps) {
  return (
    <Container id="translation" maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "28px",
          bgcolor: "rgba(255, 255, 255, 0.74)",
          backdropFilter: "blur(22px)",
          border: "1px solid rgba(255, 255, 255, 0.88)",
          boxShadow: "0 20px 50px rgba(15, 23, 42, 0.06)",
          p: { xs: 3, sm: 5, lg: 6 },
        }}
      >
        {/* Top subtle glow */}
        <Box
          sx={{
            position: "absolute",
            top: -90,
            left: "50%",
            transform: "translateX(-50%)",
            width: 360,
            height: 180,
            borderRadius: "50%",
            bgcolor: "rgba(99, 102, 241, 0.14)",
            filter: "blur(48px)",
            pointerEvents: "none",
          }}
        />

        {/* Header */}
        <Stack
          spacing={1.5}
          alignItems="center"
          textAlign="center"
          sx={{ position: "relative", zIndex: 1, maxWidth: 680, mx: "auto" }}
        >
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              px: 1.5,
              py: 0.5,
              borderRadius: "999px",
              bgcolor: "#eef2ff",
              border: "1px solid rgba(199, 210, 254, 0.85)",
              color: "#4f46e5",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 0.9,
              textTransform: "uppercase",
            }}
          >
            <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#4f46e5" }} />
            No Language Barriers
          </Box>

          <Typography
            variant="h2"
            sx={{
              fontSize: { xs: "1.55rem", sm: "2rem" },
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: "-0.02em",
            }}
          >
            Talk across languages as effortlessly as talking to a neighbor
          </Typography>

          <Typography sx={{ fontSize: { xs: 14, sm: 16 }, color: "#475569", lineHeight: 1.65 }}>
            Pick your preferred language for any conversation. Every incoming
            message is translated naturally right inside your chat.
          </Typography>
        </Stack>

        {/* Segmented Language Bar */}
        <Box sx={{ position: "relative", zIndex: 1, mt: 3.5, display: "flex", justifyContent: "center" }}>
          <Stack
            direction="row"
            flexWrap="wrap"
            useFlexGap
            justifyContent="center"
            spacing={0.75}
            sx={{
              p: 0.75,
              borderRadius: "16px",
              bgcolor: "rgba(241, 245, 249, 0.9)",
              border: "1px solid rgba(226, 232, 240, 0.85)",
            }}
          >
            {LANDING_TRANSLATIONS.map((item) => {
              const active = item.code === selectedLang;
              return (
                <Button
                  key={item.code}
                  size="small"
                  onClick={() => onSelectLanguage(item.code)}
                  sx={{
                    borderRadius: "11px",
                    px: 1.75,
                    py: 0.8,
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: "none",
                    color: active ? "#ffffff" : "#475569",
                    background: active
                      ? "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)"
                      : "transparent",
                    boxShadow: active ? "0 4px 12px rgba(79, 70, 229, 0.25)" : "none",
                    "&:hover": {
                      bgcolor: active ? undefined : "#ffffff",
                      color: active ? "#ffffff" : "#4f46e5",
                    },
                  }}
                >
                  {item.shortCode} · {item.label}
                </Button>
              );
            })}
          </Stack>
        </Box>

        {/* Original -> Translated Cards */}
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            mt: 4,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "5fr 1fr 5fr" },
            gap: 2,
            alignItems: "stretch",
          }}
        >
          {/* Original */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              borderRadius: "18px",
              border: "1px solid rgba(226, 232, 240, 0.9)",
              bgcolor: "rgba(255, 255, 255, 0.92)",
              p: { xs: 2.5, sm: 3 },
              boxShadow: "0 4px 14px rgba(15, 23, 42, 0.03)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.8 }}>
                Original Message
              </Typography>
              <Box sx={{ px: 1.25, py: 0.25, borderRadius: "999px", bgcolor: "#f1f5f9", fontSize: 11, fontWeight: 700, color: "#475569" }}>
                Japanese
              </Box>
            </Stack>
            <Typography sx={{ mt: 1.75, fontSize: 16, fontWeight: 600, color: "#1e293b", lineHeight: 1.6 }}>
              明日の午後3時にビデオ通話を始めましょうか？資料はチャットで共有しました。
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2 }}>
              <Box
                sx={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  bgcolor: "#e2e8f0",
                  color: "#475569",
                  fontSize: 9,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                KS
              </Box>
              <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#94a3b8" }}>
                Kenji Sato • 19:42
              </Typography>
            </Stack>
          </Box>

          {/* Bridge Arrow */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", py: 0.5 }}>
            <Box
              key={`bridge-${selectedLang}`}
              sx={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 10px 24px rgba(79, 70, 229, 0.3)",
                transform: { xs: "rotate(90deg)", md: "none" },
              }}
            >
              <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
            </Box>
          </Box>

          {/* Translated */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              borderRadius: "18px",
              border: "1px solid rgba(199, 210, 254, 0.95)",
              background:
                "linear-gradient(135deg, rgba(238,242,255,0.92) 0%, #ffffff 55%, rgba(240,249,255,0.85) 100%)",
              p: { xs: 2.5, sm: 3 },
              boxShadow: "0 4px 16px rgba(79, 70, 229, 0.06)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#10b981" }} />
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#4f46e5", textTransform: "uppercase", letterSpacing: 0.8 }}>
                  Translated Message
                </Typography>
              </Stack>
              <Box
                sx={{
                  px: 1.25,
                  py: 0.25,
                  borderRadius: "999px",
                  bgcolor: "#ffffff",
                  border: "1px solid #e0e7ff",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#4f46e5",
                }}
              >
                {selectedTranslation.label}
              </Box>
            </Stack>

            <Typography
              key={selectedLang}
              sx={{
                mt: 1.75,
                fontSize: 16,
                fontWeight: 600,
                color: "#1e1b4b",
                lineHeight: 1.6,
                animation: `${fadeSlideUp} 0.28s cubic-bezier(0.22, 1, 0.36, 1)`,
              }}
            >
              {selectedTranslation.fullText}
            </Typography>

            <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
              <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "rgba(99, 102, 241, 0.85)" }}>
                Translated automatically for you
              </Typography>
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#4f46e5" }}>
                ✓ Instant
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
