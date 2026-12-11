import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteForeverRoundedIcon from "@mui/icons-material/DeleteForeverRounded";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import type { AdminChatBackgroundItem } from "../../../types/admin/backgroundAdmin.type";
import { getBackgroundPreviewStyle } from "../../../data/backgroundPreview.helper";

type BackgroundDeleteModalProps = {
  open: boolean;
  targetItem: AdminChatBackgroundItem | null;
  usageCount?: number;
  isLoadingUsage?: boolean;
  isDeleting?: boolean;
  onClose: () => void;
  onHideInstead?: () => void;
  onConfirm: () => void;
};

export function BackgroundDeleteModal({
  open,
  targetItem,
  usageCount = 0,
  isLoadingUsage = false,
  isDeleting = false,
  onClose,
  onHideInstead,
  onConfirm,
}: BackgroundDeleteModalProps) {
  const hasActiveUsage = usageCount > 0;
  const canHideInstead = hasActiveUsage && targetItem?.isActive && Boolean(onHideInstead);

  return (
    <Dialog
      open={open}
      onClose={isDeleting ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(6px)",
          },
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: "20px",
          bgcolor: "#FFFFFF",
          border: "1px solid rgba(254, 202, 202, 0.7)",
          boxShadow: "0 24px 48px rgba(239, 68, 68, 0.16)",
          overflow: "hidden",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          px: 3,
          pt: 2.5,
          pb: 2,
          borderBottom: "1px solid #FEE2E2",
          bgcolor: "#FEF2F2",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              minWidth: 40,
              borderRadius: "12px",
              bgcolor: "#EF4444",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              boxShadow: "0 6px 14px -2px rgba(239, 68, 68, 0.35)",
            }}
          >
            <DeleteForeverRoundedIcon sx={{ fontSize: 22 }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: "1.05rem",
                color: "#0F172A",
                lineHeight: 1.3,
              }}
            >
              Delete Background
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "#64748B", fontSize: "0.8rem", mt: 0.25 }}
            >
              This action cannot be undone
            </Typography>
          </Box>
        </Box>

        <IconButton
          size="small"
          aria-label="Close delete confirmation"
          onClick={onClose}
          disabled={isDeleting}
          sx={{ color: "#64748B" }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2.5, mt: 2 }}>
        {targetItem && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              p: 1.5,
              borderRadius: "14px",
              bgcolor: "#F8FAFC",
              border: "1px solid #E2E8F0",
              mb: 2,
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
                flexShrink: 0,
                ...getBackgroundPreviewStyle(targetItem.type, targetItem.value),
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#0F172A",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {targetItem.name}
              </Typography>
              <Typography
                sx={{ fontSize: 12, color: "#64748B", textTransform: "capitalize" }}
              >
                Type: {targetItem.type}
              </Typography>
            </Box>
          </Box>
        )}

        {isLoadingUsage ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 1.5 }}>
            <CircularProgress size={16} />
            <Typography sx={{ fontSize: 13, color: "#64748B" }}>
              Checking active conversations...
            </Typography>
          </Box>
        ) : hasActiveUsage ? (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: "12px", fontSize: 12.5 }}>
            <strong>{usageCount}</strong> conversation{usageCount > 1 ? "s are" : " is"}{" "}
            currently using this background. Deleting it will reset them to the default
            background. You can <strong>hide</strong> it instead to keep existing chats
            intact.
          </Alert>
        ) : null}

        <Typography sx={{ fontSize: 13.5, color: "#475569", lineHeight: 1.5 }}>
          Are you sure you want to permanently delete this background from the system?
        </Typography>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: "1px solid #F1F5F9",
          gap: 1,
          flexWrap: "wrap",
          justifyContent: "flex-end",
        }}
      >
        <Button onClick={onClose} color="inherit" disabled={isDeleting}>
          Cancel
        </Button>

        {canHideInstead && (
          <Button
            variant="outlined"
            color="warning"
            startIcon={<VisibilityOffOutlinedIcon fontSize="small" />}
            onClick={onHideInstead}
            disabled={isDeleting}
          >
            Hide Instead
          </Button>
        )}

        <Button
          variant="contained"
          color="error"
          onClick={onConfirm}
          disabled={isDeleting || isLoadingUsage}
          sx={{ px: 2.5, boxShadow: "0 4px 12px rgba(239, 68, 68, 0.25)" }}
        >
          {isDeleting
            ? "Deleting..."
            : hasActiveUsage
            ? "Delete Anyway"
            : "Delete"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
