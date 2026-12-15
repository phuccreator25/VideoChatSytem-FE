import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import { useNavigate } from "react-router-dom";

type LandingNavbarProps = {
  isAuthenticated: boolean;
};

export function LandingNavbar({ isAuthenticated }: LandingNavbarProps) {
  const navigate = useNavigate();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.78)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(226, 232, 240, 0.7)",
        color: "#0f172a",
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ py: 1.5 }}
        >
          {/* Brand */}
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            sx={{ cursor: "pointer" }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "12px",
                background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                boxShadow: "0 8px 18px rgba(79, 70, 229, 0.25)",
              }}
            >
              <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 19 }} />
            </Box>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: 16,
                letterSpacing: -0.3,
                color: "#0f172a",
              }}
            >
              VideoChat
              <Box component="span" sx={{ color: "#4f46e5" }}>
                .
              </Box>
            </Typography>
          </Stack>

          {/* Anchor Links */}
          <Stack
            direction="row"
            spacing={3.5}
            sx={{ display: { xs: "none", md: "flex" } }}
          >
            {[
              { label: "Translation", href: "#translation" },
              { label: "Why VideoChat", href: "#capabilities" },
              { label: "Safety", href: "#safety" },
            ].map((item) => (
              <Typography
                key={item.href}
                component="a"
                href={item.href}
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#475569",
                  textDecoration: "none",
                  transition: "color 0.2s ease",
                  "&:hover": { color: "#4f46e5" },
                }}
              >
                {item.label}
              </Typography>
            ))}
          </Stack>

          {/* Auth Actions */}
          <Stack direction="row" spacing={1.25} alignItems="center">
            {isAuthenticated ? (
              <Button
                variant="contained"
                onClick={() => navigate("/chat")}
                sx={{
                  borderRadius: "12px",
                  px: 2.25,
                  py: 0.9,
                  fontWeight: 700,
                  fontSize: 13.5,
                  textTransform: "none",
                  background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                  boxShadow: "0 8px 20px rgba(79, 70, 229, 0.28)",
                }}
              >
                Open Chat
              </Button>
            ) : (
              <>
                <Button
                  onClick={() => navigate("/login")}
                  sx={{
                    borderRadius: "12px",
                    px: 2,
                    py: 0.9,
                    fontWeight: 600,
                    fontSize: 13.5,
                    color: "#334155",
                    textTransform: "none",
                    "&:hover": { bgcolor: "rgba(15, 23, 42, 0.05)" },
                  }}
                >
                  Sign In
                </Button>
                <Button
                  variant="contained"
                  onClick={() => navigate("/register")}
                  sx={{
                    borderRadius: "12px",
                    px: 2.25,
                    py: 0.9,
                    fontWeight: 700,
                    fontSize: 13.5,
                    textTransform: "none",
                    background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                    boxShadow: "0 8px 20px rgba(79, 70, 229, 0.28)",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-1px)",
                      boxShadow: "0 12px 24px rgba(79, 70, 229, 0.35)",
                    },
                  }}
                >
                  Get Started
                </Button>
              </>
            )}
          </Stack>
        </Stack>
      </Container>
    </AppBar>
  );
}
