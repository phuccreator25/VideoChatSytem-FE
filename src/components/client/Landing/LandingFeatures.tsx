import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { keyframes } from "@mui/material/styles";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import WallpaperRoundedIcon from "@mui/icons-material/WallpaperRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useNavigate } from "react-router-dom";

const floatSlow = keyframes`
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-10px) scale(1.04); }
`;

type LandingFeaturesProps = {
  isAuthenticated: boolean;
};

export function LandingFeatures({ isAuthenticated }: LandingFeaturesProps) {
  const navigate = useNavigate();

  const capabilities = [
    {
      title: "Natural Conversations",
      desc: "Reply to specific messages, react with emojis, pin important notes, and find past conversations in seconds.",
      icon: <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 22 }} />,
      iconBg: "#e0e7ff",
      iconColor: "#4f46e5",
      footer: (
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
          {["Reply", "Reactions", "Pin & Search"].map((tag) => (
            <Box key={tag} sx={{ px: 1, py: 0.3, borderRadius: "8px", bgcolor: "#eef2ff", color: "#4f46e5", fontSize: 11, fontWeight: 700 }}>
              {tag}
            </Box>
          ))}
        </Stack>
      ),
    },
    {
      title: "Face-to-Face Anytime",
      desc: "Switch from texting to a clear voice or video call in one tap, so distance never gets in the way.",
      icon: <VideocamOutlinedIcon sx={{ fontSize: 22 }} />,
      iconBg: "#e0f2fe",
      iconColor: "#0284c7",
      footer: (
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box sx={{ px: 1, py: 0.3, borderRadius: "8px", bgcolor: "#f0f9ff", color: "#0284c7", fontSize: 11, fontWeight: 700 }}>
            Voice & Video
          </Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#059669" }}>
            ● One-Tap Call
          </Typography>
        </Stack>
      ),
    },
    {
      title: "Share Without Limits",
      desc: "Send high-resolution photos, long videos, and large documents up to 1GB without annoying compression.",
      icon: <CloudUploadOutlinedIcon sx={{ fontSize: 22 }} />,
      iconBg: "#ede9fe",
      iconColor: "#7c3aed",
      footer: (
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box sx={{ px: 1, py: 0.3, borderRadius: "8px", bgcolor: "#f5f3ff", color: "#7c3aed", fontSize: 11, fontWeight: 700 }}>
            Up to 1GB
          </Box>
          <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#64748b" }}>
            Original Quality
          </Typography>
        </Stack>
      ),
    },
    {
      title: "Make It Yours",
      desc: "Set a different mood for every chat with curated wallpapers, subtle patterns, or your own favorite photos.",
      icon: <WallpaperRoundedIcon sx={{ fontSize: 22 }} />,
      iconBg: "#d1fae5",
      iconColor: "#059669",
      footer: (
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box sx={{ px: 1, py: 0.3, borderRadius: "8px", bgcolor: "#ecfdf5", color: "#059669", fontSize: 11, fontWeight: 700 }}>
            Custom Themes
          </Box>
          <Stack direction="row" spacing={-0.5}>
            {["#4f46e5", "#38bdf8", "#fcd34d"].map((c) => (
              <Box key={c} sx={{ width: 16, height: 16, borderRadius: "50%", bgcolor: c, border: "1.5px solid #ffffff" }} />
            ))}
          </Stack>
        </Stack>
      ),
    },
  ];

  const safetyItems = [
    {
      title: "Account Security",
      desc: "See active devices and sign out remotely",
      icon: <LockOutlinedIcon sx={{ fontSize: 20 }} />,
      bg: "#fef3c7",
      color: "#d97706",
    },
    {
      title: "Instant Block",
      desc: "Stop unwanted calls and messages anytime",
      icon: <BlockOutlinedIcon sx={{ fontSize: 20 }} />,
      bg: "#ffe4e6",
      color: "#e11d48",
    },
    {
      title: "Easy Reporting",
      desc: "Report bad behavior with screenshot proof",
      icon: <FlagOutlinedIcon sx={{ fontSize: 20 }} />,
      bg: "#e0e7ff",
      color: "#4f46e5",
    },
    {
      title: "Safe Community",
      desc: "Proactive protection against spam and abuse",
      icon: <VerifiedUserOutlinedIcon sx={{ fontSize: 20 }} />,
      bg: "#e0f2fe",
      color: "#0284c7",
    },
  ];

  return (
    <>
      {/* 4. WHY CHOOSE VIDEOCHAT */}
      <Container id="capabilities" maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
        <Stack spacing={1.5} alignItems="center" textAlign="center" sx={{ maxWidth: 660, mx: "auto", mb: 5 }}>
          <Box
            sx={{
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
            Why Choose VideoChat
          </Box>
          <Typography variant="h2" sx={{ fontSize: { xs: "1.55rem", sm: "2rem" }, fontWeight: 800, color: "#0f172a" }}>
            Built to make every conversation easier, richer, and closer
          </Typography>
          <Typography sx={{ fontSize: { xs: 14, sm: 16 }, color: "#475569" }}>
            Everything you need to stay connected with the people who matter — without switching between multiple apps.
          </Typography>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(4, 1fr)" },
            gap: 2.5,
          }}
        >
          {capabilities.map((card) => (
            <Box
              key={card.title}
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                borderRadius: "26px",
                bgcolor: "rgba(255, 255, 255, 0.76)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255, 255, 255, 0.9)",
                boxShadow: "0 18px 40px rgba(15, 23, 42, 0.05)",
                p: 3,
                transition: "all 0.25s ease",
                "&:hover": {
                  transform: "translateY(-6px)",
                  borderColor: "rgba(165, 180, 252, 0.8)",
                  boxShadow: "0 22px 46px -12px rgba(79, 70, 229, 0.16)",
                },
              }}
            >
              <Box>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: "16px",
                    bgcolor: card.iconBg,
                    color: card.iconColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {card.icon}
                </Box>
                <Typography sx={{ mt: 2, fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
                  {card.title}
                </Typography>
                <Typography sx={{ mt: 1, fontSize: 13.5, lineHeight: 1.65, color: "#475569" }}>
                  {card.desc}
                </Typography>
              </Box>
              <Box sx={{ mt: 2.5, pt: 1.5, borderTop: "1px solid rgba(226, 232, 240, 0.7)" }}>
                {card.footer}
              </Box>
            </Box>
          ))}
        </Box>
      </Container>

      {/* 5. PRIVACY & SAFETY */}
      <Container id="safety" maxWidth="lg" sx={{ py: { xs: 4, md: 5 } }}>
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: "28px",
            bgcolor: "rgba(255, 255, 255, 0.76)",
            backdropFilter: "blur(22px)",
            border: "1px solid rgba(255, 255, 255, 0.9)",
            boxShadow: "0 20px 50px rgba(15, 23, 42, 0.06)",
            p: { xs: 3, sm: 5, lg: 6 },
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "5fr 7fr" },
              gap: 4,
              alignItems: "center",
            }}
          >
            <Stack spacing={1.75} alignItems="flex-start">
              <Box
                sx={{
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
                Your Space, Your Rules
              </Box>
              <Typography variant="h2" sx={{ fontSize: { xs: "1.5rem", sm: "1.9rem" }, fontWeight: 800, color: "#0f172a" }}>
                Stay comfortable and protected in every chat
              </Typography>
              <Typography sx={{ fontSize: { xs: 14, sm: 15.5 }, color: "#475569", lineHeight: 1.65 }}>
                You decide who can reach you. Manage where you&apos;re logged in, block unwanted contacts in one click, and report inappropriate behavior with full peace of mind.
              </Typography>
            </Stack>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.75,
              }}
            >
              {safetyItems.map((item) => (
                <Stack
                  key={item.title}
                  direction="row"
                  spacing={1.75}
                  alignItems="flex-start"
                  sx={{
                    p: 2,
                    borderRadius: "18px",
                    bgcolor: "rgba(255, 255, 255, 0.88)",
                    border: "1px solid rgba(226, 232, 240, 0.85)",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      borderColor: "rgba(199, 210, 254, 0.9)",
                      boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "12px",
                      bgcolor: item.bg,
                      color: item.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>
                      {item.title}
                    </Typography>
                    <Typography sx={{ mt: 0.3, fontSize: 12, color: "#64748b" }}>
                      {item.desc}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
          </Box>
        </Box>
      </Container>

      {/* 6. FINAL CTA BANNER */}
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: "28px",
            background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 48%, #4338ca 100%)",
            border: "1px solid rgba(255, 255, 255, 0.18)",
            boxShadow: "0 28px 70px -15px rgba(49, 46, 129, 0.45)",
            color: "#ffffff",
            p: { xs: 3.5, sm: 5.5, lg: 7 },
          }}
        >
          {/* Ambient Glows */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              opacity: 0.4,
              backgroundImage: "radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              pointerEvents: "none",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              top: -90,
              right: -60,
              width: 260,
              height: 260,
              borderRadius: "50%",
              bgcolor: "rgba(56, 189, 248, 0.25)",
              filter: "blur(55px)",
              animation: `${floatSlow} 7s ease-in-out infinite`,
              pointerEvents: "none",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              bottom: -100,
              left: -60,
              width: 260,
              height: 260,
              borderRadius: "50%",
              bgcolor: "rgba(129, 140, 248, 0.25)",
              filter: "blur(55px)",
              animation: `${floatSlow} 7s ease-in-out infinite -3.5s`,
              pointerEvents: "none",
            }}
          />

          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "7fr 5fr" },
              gap: 4,
              alignItems: "center",
            }}
          >
            <Stack
              spacing={2.5}
              alignItems={{ xs: "center", lg: "flex-start" }}
              textAlign={{ xs: "center", lg: "left" }}
            >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  px: 1.75,
                  py: 0.6,
                  borderRadius: "999px",
                  bgcolor: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#e0e7ff",
                }}
              >
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#34d399" }} />
                Free to join • Ready in seconds
              </Box>

              <Typography variant="h2" sx={{ fontSize: { xs: "1.75rem", sm: "2.25rem" }, fontWeight: 800, lineHeight: 1.18 }}>
                Ready for conversations{" "}
                <Box
                  component="span"
                  sx={{
                    background: "linear-gradient(90deg, #bae6fd 0%, #e0e7ff 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  without limits
                </Box>
                ?
              </Typography>

              <Typography sx={{ maxWidth: 520, fontSize: { xs: 14, sm: 16 }, color: "rgba(224, 231, 255, 0.85)", lineHeight: 1.65 }}>
                Join for free, add your friends, and enjoy messaging, video calls,
                and effortless translation all in one place.
              </Typography>

              <Stack direction="row" spacing={1.75} flexWrap="wrap" useFlexGap justifyContent={{ xs: "center", lg: "flex-start" }}>
                <Button
                  variant="contained"
                  endIcon={<ArrowForwardRoundedIcon />}
                  onClick={() => navigate(isAuthenticated ? "/chat" : "/register")}
                  sx={{
                    borderRadius: "16px",
                    px: 3,
                    py: 1.4,
                    bgcolor: "#ffffff",
                    color: "#312e81",
                    fontWeight: 800,
                    fontSize: 14,
                    textTransform: "none",
                    boxShadow: "0 14px 30px rgba(15, 23, 42, 0.25)",
                    "&:hover": {
                      bgcolor: "#eef2ff",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  {isAuthenticated ? "Go to Chat" : "Create Free Account"}
                </Button>

                {!isAuthenticated && (
                  <Button
                    onClick={() => navigate("/login")}
                    sx={{
                      borderRadius: "16px",
                      px: 3,
                      py: 1.4,
                      bgcolor: "rgba(255, 255, 255, 0.1)",
                      border: "1px solid rgba(255, 255, 255, 0.25)",
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: 14,
                      textTransform: "none",
                      "&:hover": {
                        bgcolor: "rgba(255, 255, 255, 0.2)",
                        transform: "translateY(-2px)",
                      },
                    }}
                  >
                    Sign In
                  </Button>
                )}
              </Stack>
            </Stack>

            {/* Right Glass Summary */}
            <Stack
              spacing={1.5}
              sx={{
                p: 2.5,
                borderRadius: "20px",
                bgcolor: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                backdropFilter: "blur(16px)",
              }}
            >
              {[
                { badge: "7+", bg: "rgba(56, 189, 248, 0.2)", color: "#bae6fd", title: "Speak Your Language", sub: "Understand friends worldwide automatically" },
                { badge: "HD", bg: "rgba(52, 211, 153, 0.2)", color: "#a7f3d0", title: "Closer With Video Calls", sub: "Crisp voice and video whenever text isn't enough" },
                { badge: "1GB", bg: "rgba(167, 139, 250, 0.2)", color: "#ddd6fe", title: "Share Memories Freely", sub: "Send big files and customize your chat space" },
              ].map((row) => (
                <Stack
                  key={row.title}
                  direction="row"
                  spacing={1.75}
                  alignItems="center"
                  sx={{
                    px: 2,
                    py: 1.4,
                    borderRadius: "14px",
                    bgcolor: "rgba(255, 255, 255, 0.1)",
                    transition: "transform 0.2s ease",
                    "&:hover": { transform: "translateX(4px)" },
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: "10px",
                      bgcolor: row.bg,
                      color: row.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {row.badge}
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#ffffff" }}>
                      {row.title}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: "rgba(224, 231, 255, 0.78)" }}>
                      {row.sub}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Box>
      </Container>

      {/* FOOTER */}
      <Box
        component="footer"
        sx={{
          borderTop: "1px solid rgba(226, 232, 240, 0.75)",
          bgcolor: "rgba(255, 255, 255, 0.45)",
          backdropFilter: "blur(8px)",
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
            sx={{ py: 3.5, fontSize: 12, fontWeight: 600, color: "#64748b" }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                }}
              />
              <span>© 2026 VideoChat. Closer conversations across every language.</span>
            </Stack>
            <Stack direction="row" spacing={3}>
              {[
                { label: "Translation", href: "#translation" },
                { label: "Features", href: "#capabilities" },
                { label: "Safety", href: "#safety" },
              ].map((link) => (
                <Typography
                  key={link.href}
                  component="a"
                  href={link.href}
                  sx={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#64748b",
                    textDecoration: "none",
                    "&:hover": { color: "#4f46e5" },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Stack>
          </Stack>
        </Container>
      </Box>
    </>
  );
}
