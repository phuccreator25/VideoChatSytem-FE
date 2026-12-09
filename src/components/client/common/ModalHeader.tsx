import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

type ModalHeaderTone = "indigo" | "danger" | "warning";

const TONE_STYLES: Record<ModalHeaderTone, { bgcolor: string; color: string; shadow: string }> = {
  indigo: {
    bgcolor: "rgba(79, 70, 229, 0.08)",
    color: "#4f46e5",
    shadow: "0 4px 12px rgba(79, 70, 229, 0.12)",
  },
  danger: {
    bgcolor: "rgba(239, 68, 68, 0.08)",
    color: "#ef4444",
    shadow: "0 4px 12px rgba(239, 68, 68, 0.12)",
  },
  warning: {
    bgcolor: "rgba(245, 158, 11, 0.1)",
    color: "#d97706",
    shadow: "0 4px 12px rgba(245, 158, 11, 0.14)",
  },
};

type ModalHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  icon: ReactNode;
  tone?: ModalHeaderTone;
  onClose?: () => void;
  closeDisabled?: boolean;
};

export function ModalHeader({
  title,
  subtitle,
  icon,
  tone = "indigo",
  onClose,
  closeDisabled = false,
}: ModalHeaderProps) {
  const toneStyle = TONE_STYLES[tone];

  return (
    <DialogTitle
      sx={{
        p: { xs: 2, sm: 2.5 },
        px: { xs: 2.5, sm: 3 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid rgba(148, 163, 184, 0.12)",
        bgcolor: "rgba(248, 250, 252, 0.6)",
        gap: 1.5,
        flexShrink: 0,
        mb: 2
      }}
    >
      <Stack
        direction="row"
        spacing={{ xs: 1.5, sm: 1.75 }}
        alignItems="center"
        sx={{ minWidth: 0, flex: 1 }}
      >
        <Box
          sx={{
            width: { xs: 40, sm: 44 },
            height: { xs: 40, sm: 44 },
            borderRadius: 3,
            bgcolor: toneStyle.bgcolor,
            color: toneStyle.color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: toneStyle.shadow,
            flexShrink: 0,
            "& .MuiSvgIcon-root": {
              fontSize: { xs: 20, sm: 24 },
            },
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: { xs: 16, sm: 18 },
              fontWeight: 700,
              color: "#0f172a",
              letterSpacing: "-0.01em",
              lineHeight: 1.3,
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              sx={{
                fontSize: { xs: 12, sm: 13 },
                color: "#64748b",
                mt: 0.2,
                lineHeight: 1.35,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      </Stack>

      {onClose && (
        <IconButton
          onClick={onClose}
          disabled={closeDisabled}
          size="small"
          aria-label="Close"
          sx={{
            color: "#64748b",
            flexShrink: 0,
            "&:hover": {
              bgcolor: "rgba(148, 163, 184, 0.14)",
              color: "#0f172a",
            },
            transition: "all 0.15s ease",
          }}
        >
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      )}
    </DialogTitle>
  );
}
