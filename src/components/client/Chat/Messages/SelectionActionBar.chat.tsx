import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ShortcutIcon from "@mui/icons-material/Shortcut";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { COLORS } from "../../../../utils/Colors";

type SelectionActionBarProps = {
  selectedCount: number;
  canCopy: boolean;
  canShare: boolean;
  canRevoke: boolean;
  isSubmitting: boolean;
  onCopy: () => void;
  onShare: () => void;
  onRevoke: () => void;
  onDelete: () => void;
  onCancel: () => void;
};

export function SelectionActionBar({
  selectedCount,
  canCopy,
  canShare,
  canRevoke,
  isSubmitting,
  onCopy,
  onShare,
  onRevoke,
  onDelete,
  onCancel,
}: SelectionActionBarProps) {
  const hasSelection = selectedCount > 0;
  const revokeDisabled = !canRevoke || isSubmitting;

  return (
    <Box
      sx={{
        px: { xs: 1.5, sm: 2.5 },
        py: 1.5,
        bgcolor: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid rgba(148, 163, 184, 0.22)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <Tooltip title="Cancel selection" arrow>
          <IconButton
            size="small"
            aria-label="Cancel selection"
            onClick={onCancel}
            disabled={isSubmitting}
            sx={{
              color: COLORS.textMuted,
              bgcolor: "rgba(148, 163, 184, 0.12)",
              "&:hover": { bgcolor: "rgba(148, 163, 184, 0.22)" },
            }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Typography
          sx={{
            fontSize: 13.5,
            fontWeight: 700,
            color: COLORS.title,
            whiteSpace: "nowrap",
          }}
        >
          {selectedCount} selected
        </Typography>
      </Stack>

      <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
        <Button
          size="small"
          variant="outlined"
          startIcon={<ContentCopyIcon sx={{ fontSize: 16 }} />}
          onClick={onCopy}
          disabled={!canCopy || isSubmitting}
          sx={{
            textTransform: "none",
            borderRadius: "10px",
            fontWeight: 600,
            fontSize: 12.5,
            borderColor: "rgba(148, 163, 184, 0.35)",
            color: COLORS.title,
          }}
        >
          Copy
        </Button>

        <Button
          size="small"
          variant="outlined"
          startIcon={<ShortcutIcon sx={{ fontSize: 16 }} />}
          onClick={onShare}
          disabled={!canShare || isSubmitting}
          sx={{
            textTransform: "none",
            borderRadius: "10px",
            fontWeight: 600,
            fontSize: 12.5,
            borderColor: "rgba(79, 70, 229, 0.35)",
            color: COLORS.primary,
          }}
        >
          Share
        </Button>

        <Tooltip
          title={
            revokeDisabled && hasSelection
              ? "Revoke is only available when all selected messages are yours"
              : ""
          }
          arrow
        >
          <span>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<RemoveCircleOutlineIcon sx={{ fontSize: 16 }} />}
              onClick={onRevoke}
              disabled={revokeDisabled}
              sx={{
                textTransform: "none",
                borderRadius: "10px",
                fontWeight: 600,
                fontSize: 12.5,
              }}
            >
              Revoke
            </Button>
          </span>
        </Tooltip>

        <Button
          size="small"
          variant="contained"
          color="error"
          startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
          onClick={onDelete}
          disabled={!hasSelection || isSubmitting}
          sx={{
            textTransform: "none",
            borderRadius: "10px",
            fontWeight: 600,
            fontSize: 12.5,
            boxShadow: "none",
          }}
        >
          Delete
        </Button>
      </Stack>
    </Box>
  );
}
