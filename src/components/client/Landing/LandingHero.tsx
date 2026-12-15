import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { keyframes } from "@mui/material/styles";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import CallOutlinedIcon from "@mui/icons-material/CallOutlined";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { useNavigate } from "react-router-dom";
import type { LandingTranslationItem } from "./landing.data";

const floatSlow = keyframes`
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-10px) scale(1.04); }
`;

const floatBadge = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
`;

const typingBounce = keyframes`
  0%, 60%, 100% { transform: translateY(0); opacity: 0.45; }
  30% { transform: translateY(-3px); opacity: 1; }
`;

type LandingHeroProps = {
  isAuthenticated: boolean;
  selectedTranslation: LandingTranslationItem;
};

export function LandingHero({
  isAuthenticated,
  selectedTranslation,
}: LandingHeroProps) {
  const navigate = useNavigate();

  return (
    <Container
      maxWidth="lg"
      sx={{ pt: { xs: 6, lg: 10 }, pb: { xs: 8, lg: 12 } }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: { xs: 6, lg: 6 },
          alignItems: "center",
        }}
      >
        {/* Left Copy */}
        <Stack
          spacing={3}
          sx={{
            textAlign: { xs: "center", lg: "left" },
            alignItems: { xs: "center", lg: "flex-start" },
          }}
        >
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              px: 1.75,
              py: 0.75,
              borderRadius: "999px",
              border: "1px solid rgba(199, 210, 254, 0.9)",
              bgcolor: "rgba(238, 242, 255, 0.9)",
              color: "#4338ca",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: "#10b981",
              }}
            />
            Instant Chat • Video Calls • Auto Translation
          </Box>

          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: "2.15rem", sm: "2.85rem", lg: "3.1rem" },
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
              color: "#0f172a",
            }}
          >
            Talk freely.{" "}
            <Box
              component="span"
              sx={{
                background: "linear-gradient(90deg, #4f46e5 0%, #0ea5e9 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Understand every language
            </Box>{" "}
            instantly.
          </Typography>

          <Typography
            sx={{
              maxWidth: 540,
              fontSize: { xs: 15.5, sm: 17 },
              lineHeight: 1.7,
              color: "#475569",
            }}
          >
            Chat naturally with friends and colleagues anywhere in the world —
            enjoy clear video calls, share large videos and files in original
            quality, and read every message in your own language.
          </Typography>

          <Stack
            direction="row"
            spacing={1.75}
            flexWrap="wrap"
            useFlexGap
            justifyContent={{ xs: "center", lg: "flex-start" }}
          >
            <Button
              variant="contained"
              onClick={() => navigate(isAuthenticated ? "/chat" : "/register")}
              sx={{
                borderRadius: "16px",
                px: 3,
                py: 1.5,
                fontSize: 14,
                fontWeight: 700,
                textTransform: "none",
                background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                boxShadow: "0 12px 28px rgba(79, 70, 229, 0.3)",
                transition: "all 0.2s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 16px 34px rgba(79, 70, 229, 0.38)",
                },
              }}
            >
              {isAuthenticated ? "Open Your Chats" : "Start Chatting Free"}
            </Button>

            <Button
              component="a"
              href="#translation"
              sx={{
                borderRadius: "16px",
                px: 3,
                py: 1.5,
                fontSize: 14,
                fontWeight: 700,
                textTransform: "none",
                color: "#334155",
                bgcolor: "rgba(255, 255, 255, 0.78)",
                border: "1px solid rgba(255, 255, 255, 0.9)",
                boxShadow: "0 10px 26px rgba(15, 23, 42, 0.06)",
                "&:hover": { bgcolor: "#ffffff" },
              }}
            >
              See How It Works ↓
            </Button>
          </Stack>

          <Stack
            direction="row"
            spacing={3}
            flexWrap="wrap"
            useFlexGap
            justifyContent={{ xs: "center", lg: "flex-start" }}
            sx={{ pt: 0.5, color: "#64748b", fontSize: 12.5, fontWeight: 600 }}
          >
            {[
              "No Language Barriers",
              "Send Large Files (1GB)",
              "Custom Chat Themes",
            ].map((text) => (
              <Stack key={text} direction="row" spacing={0.75} alignItems="center">
                <CheckRoundedIcon sx={{ fontSize: 16, color: "#4f46e5" }} />
                <span>{text}</span>
              </Stack>
            ))}
          </Stack>
        </Stack>

        {/* Right Live Chat Mockup */}
        <Box sx={{ position: "relative", mx: "auto", width: "100%", maxWidth: 510 }}>
          {/* Ambient Aura */}
          <Box
            sx={{
              position: "absolute",
              inset: -14,
              zIndex: 0,
              borderRadius: "36px",
              background:
                "linear-gradient(45deg, rgba(79,70,229,0.2), rgba(56,189,248,0.16), rgba(139,92,246,0.2))",
              filter: "blur(28px)",
              animation: `${floatSlow} 7s ease-in-out infinite`,
              pointerEvents: "none",
            }}
          />

          {/* Floating Badge Top-Right */}
          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              position: "absolute",
              top: -20,
              right: -12,
              zIndex: 3,
              alignItems: "center",
              gap: 1.25,
              px: 1.75,
              py: 1.15,
              borderRadius: "18px",
              bgcolor: "rgba(255, 255, 255, 0.85)",
              backdropFilter: "blur(18px)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              boxShadow: "0 16px 36px rgba(15, 23, 42, 0.12)",
              animation: `${floatBadge} 4.5s ease-in-out infinite`,
            }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "12px",
                bgcolor: "#d1fae5",
                color: "#059669",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <VideocamOutlinedIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#1e293b", lineHeight: 1.2 }}>
                HD Video & Voice
              </Typography>
              <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#059669", lineHeight: 1.25 }}>
                Clear, face-to-face calls
              </Typography>
            </Box>
          </Box>

          {/* Floating Badge Bottom-Left */}
          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              position: "absolute",
              bottom: -20,
              left: -14,
              zIndex: 3,
              alignItems: "center",
              gap: 1.25,
              px: 1.75,
              py: 1.15,
              borderRadius: "18px",
              bgcolor: "rgba(255, 255, 255, 0.85)",
              backdropFilter: "blur(18px)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              boxShadow: "0 16px 36px rgba(15, 23, 42, 0.12)",
              animation: `${floatBadge} 4.5s ease-in-out infinite -2.2s`,
            }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "12px",
                background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              7+
            </Box>
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#1e293b", lineHeight: 1.2 }}>
                7 Languages
              </Typography>
              <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#4f46e5", lineHeight: 1.25 }}>
                Read in your language
              </Typography>
            </Box>
          </Box>

          {/* Chat Frame Card */}
          <Box
            sx={{
              position: "relative",
              zIndex: 2,
              overflow: "hidden",
              borderRadius: "26px",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              bgcolor: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 28px 70px -15px rgba(15, 23, 42, 0.16)",
              transition: "transform 0.3s ease",
              "&:hover": { transform: "translateY(-4px)" },
            }}
          >
            {/* Header */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                px: 2.25,
                py: 1.75,
                bgcolor: "rgba(255, 255, 255, 0.95)",
                borderBottom: "1px solid rgba(226, 232, 240, 0.75)",
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    position: "relative",
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #6366f1 0%, #38bdf8 100%)",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: 13.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 6px 14px rgba(99, 102, 241, 0.25)",
                  }}
                >
                  KS
                  <Box
                    sx={{
                      position: "absolute",
                      right: 0,
                      bottom: 0,
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      bgcolor: "#10b981",
                      border: "2px solid #ffffff",
                    }}
                  />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#0f172a", lineHeight: 1.25 }}>
                    Kenji Sato
                  </Typography>
                  <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#059669" }}>
                    Active now
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1} alignItems="center">
                <Box
                  sx={{
                    px: 1.35,
                    py: 0.5,
                    borderRadius: "999px",
                    bgcolor: "#eef2ff",
                    border: "1px solid rgba(199, 210, 254, 0.8)",
                    color: "#4f46e5",
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  Auto → {selectedTranslation.label}
                </Box>
                <Box
                  sx={{
                    display: { xs: "none", sm: "flex" },
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    bgcolor: "#f1f5f9",
                    color: "#475569",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CallOutlinedIcon sx={{ fontSize: 16 }} />
                </Box>
              </Stack>
            </Stack>

            {/* Chat Body */}
            <Stack
              spacing={1.75}
              sx={{
                p: { xs: 2, sm: 2.5 },
                bgcolor: "#eef3fb",
                backgroundImage:
                  "radial-gradient(rgba(99, 102, 241, 0.16) 1.25px, transparent 1.25px)",
                backgroundSize: "18px 18px",
              }}
            >
              {/* Incoming Translated Message */}
              <Stack direction="row" spacing={1.25} alignItems="flex-end">
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    bgcolor: "#6366f1",
                    color: "#ffffff",
                    fontSize: 10,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  KS
                </Box>
                <Box
                  sx={{
                    maxWidth: "84%",
                    borderRadius: "18px 18px 18px 6px",
                    bgcolor: "#ffffff",
                    border: "1px solid rgba(226, 232, 240, 0.9)",
                    px: 2,
                    py: 1.5,
                    boxShadow: "0 6px 16px rgba(15, 23, 42, 0.05)",
                  }}
                >
                  <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#1e293b" }}>
                    明日の午後3時にビデオ通話を始めましょうか？
                  </Typography>
                  <Box sx={{ mt: 1, pt: 1, borderTop: "1px solid #f1f5f9" }}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#6366f1" }} />
                      <Typography sx={{ fontSize: 10, fontWeight: 800, color: "#6366f1", letterSpacing: 0.7, textTransform: "uppercase" }}>
                        Translated
                      </Typography>
                    </Stack>
                    <Typography sx={{ mt: 0.35, fontSize: 13.5, fontWeight: 600, color: "#4338ca" }}>
                      {selectedTranslation.shortText}
                    </Typography>
                  </Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
                    <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>19:42</Typography>
                    <Box sx={{ px: 1, py: 0.25, borderRadius: "999px", bgcolor: "#f8fafc", border: "1px solid #f1f5f9", fontSize: 11, color: "#475569" }}>
                      👍 1
                    </Box>
                  </Stack>
                </Box>
              </Stack>

              {/* Outgoing Message */}
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Box
                  sx={{
                    maxWidth: "82%",
                    borderRadius: "18px 18px 6px 18px",
                    background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                    color: "#ffffff",
                    px: 2,
                    py: 1.5,
                    boxShadow: "0 10px 24px rgba(79, 70, 229, 0.28)",
                  }}
                >
                  <Typography sx={{ fontSize: 13.5, fontWeight: 500 }}>
                    Sounds great! I&apos;ll send over the trip photos right before the call.
                  </Typography>
                  <Typography sx={{ mt: 0.75, textAlign: "right", fontSize: 11, color: "rgba(224, 231, 255, 0.9)" }}>
                    19:43 • ✓✓ Read
                  </Typography>
                </Box>
              </Box>

              {/* Typing Indicator + File Bubble */}
              <Stack direction="row" justifyContent="space-between" alignItems="flex-end" spacing={1}>
                <Stack
                  direction="row"
                  spacing={0.6}
                  alignItems="center"
                  sx={{
                    px: 1.5,
                    py: 0.9,
                    borderRadius: "999px",
                    bgcolor: "rgba(255, 255, 255, 0.92)",
                    border: "1px solid rgba(226, 232, 240, 0.8)",
                  }}
                >
                  {[0, 0.2, 0.4].map((delay, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        bgcolor: "#6366f1",
                        animation: `${typingBounce} 1.4s ease-in-out infinite ${delay}s`,
                      }}
                    />
                  ))}
                </Stack>

                <Stack
                  direction="row"
                  spacing={1.25}
                  alignItems="center"
                  sx={{
                    borderRadius: "16px 16px 6px 16px",
                    background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                    color: "#ffffff",
                    px: 1.75,
                    py: 1.15,
                    boxShadow: "0 8px 20px rgba(79, 70, 229, 0.22)",
                  }}
                >
                  <Box
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: "10px",
                      bgcolor: "rgba(255, 255, 255, 0.16)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    ZIP
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 700, lineHeight: 1.25 }}>
                      Trip_Photos_2026.zip
                    </Typography>
                    <Typography sx={{ fontSize: 10.5, color: "rgba(224, 231, 255, 0.88)" }}>
                      24.8 MB • Ready to download
                    </Typography>
                  </Box>
                </Stack>
              </Stack>
            </Stack>

            {/* Simulated Input Bar */}
            <Stack
              direction="row"
              spacing={1.25}
              alignItems="center"
              sx={{
                px: 2,
                py: 1.35,
                bgcolor: "rgba(255, 255, 255, 0.96)",
                borderTop: "1px solid rgba(226, 232, 240, 0.75)",
              }}
            >
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  bgcolor: "#f1f5f9",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AddRoundedIcon sx={{ fontSize: 18 }} />
              </Box>
              <Box
                sx={{
                  flex: 1,
                  px: 1.75,
                  py: 0.9,
                  borderRadius: "12px",
                  bgcolor: "#f1f5f9",
                  color: "#94a3b8",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Type a message in any language...
              </Box>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SendRoundedIcon sx={{ fontSize: 15 }} />
              </Box>
            </Stack>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
