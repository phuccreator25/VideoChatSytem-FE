import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import type { AdminChatBackgroundItem } from "../../../types/admin/backgroundAdmin.type";
import { getBackgroundPreviewStyle } from "../../../data/backgroundPreview.helper";

type BackgroundGridProps = {
  items: AdminChatBackgroundItem[];
  onToggleActive: (id: string) => void;
  onEdit: (item: AdminChatBackgroundItem) => void;
  onDelete: (item: AdminChatBackgroundItem) => void;
};

const TYPE_LABEL_MAP = {
  gradient: { label: "Gradient", color: "#7C3AED", bgcolor: "rgba(124, 58, 237, 0.1)" },
  pattern: { label: "Pattern", color: "#0891B2", bgcolor: "rgba(6, 182, 212, 0.12)" },
  image: { label: "System Image", color: "#059669", bgcolor: "rgba(16, 185, 129, 0.12)" },
};

export function BackgroundGrid({
  items,
  onToggleActive,
  onEdit,
  onDelete,
}: BackgroundGridProps) {
  if (items.length === 0) {
    return (
      <Card
        sx={{
          p: 6,
          textAlign: "center",
          borderRadius: 3,
          border: "1px dashed #CBD5E1",
          bgcolor: "#FFFFFF",
        }}
      >
        <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#475569" }}>
          No backgrounds match the current filters
        </Typography>
        <Typography sx={{ fontSize: 13, color: "#94A3B8", mt: 0.5 }}>
          Click &quot;Add Background&quot; to create a preset gradient, pattern, or system wallpaper.
        </Typography>
      </Card>
    );
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, minmax(0, 1fr))",
          md: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(4, minmax(0, 1fr))",
        },
        gap: 2.5,
      }}
    >
      {items.map((item) => {
        const badge = TYPE_LABEL_MAP[item.type];
        return (
          <Card
            key={item._id}
            sx={{
              borderRadius: 3,
              border: "1px solid #E2E8F0",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              opacity: item.isActive ? 1 : 0.72,
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 12px 24px -8px rgba(15, 23, 42, 0.12)",
              },
            }}
          >
            {/* Preview Surface */}
            <Box
              sx={{
                height: 132,
                position: "relative",
                borderBottom: "1px solid #E2E8F0",
                p: 1.5,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                ...getBackgroundPreviewStyle(item.type, item.value),
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Chip
                  label={badge.label}
                  size="small"
                  sx={{
                    height: 22,
                    fontSize: 11,
                    fontWeight: 700,
                    color: badge.color,
                    bgcolor: "rgba(255, 255, 255, 0.9)",
                    backdropFilter: "blur(6px)",
                  }}
                />
              </Stack>

              {/* Mini bubble preview */}
              <Stack spacing={0.5} sx={{ pointerEvents: "none" }}>
                <Box
                  sx={{
                    alignSelf: "flex-start",
                    px: 1,
                    py: 0.4,
                    borderRadius: "8px 8px 8px 2px",
                    bgcolor: "rgba(255,255,255,0.9)",
                    fontSize: 10.5,
                    color: "#334155",
                    maxWidth: "75%",
                  }}
                >
                  Hello!
                </Box>
                <Box
                  sx={{
                    alignSelf: "flex-end",
                    px: 1,
                    py: 0.4,
                    borderRadius: "8px 8px 2px 8px",
                    bgcolor: "#7C3AED",
                    fontSize: 10.5,
                    color: "#FFFFFF",
                    maxWidth: "75%",
                  }}
                >
                  Nice theme ✨
                </Box>
              </Stack>
            </Box>

            {/* Card Footer */}
            <Box sx={{ p: 1.75, display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#0F172A",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.name}
              </Typography>

              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Switch
                    size="small"
                    checked={item.isActive}
                    onChange={() => onToggleActive(item._id)}
                    inputProps={{ "aria-label": `Toggle ${item.name}` }}
                  />
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: item.isActive ? "#10B981" : "#64748B",
                    }}
                  >
                    {item.isActive ? "Active" : "Hidden"}
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={0.5}>
                  <Tooltip title="Edit">
                    <IconButton
                      size="small"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => onEdit(item)}
                      sx={{ color: "#475569" }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton
                      size="small"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => onDelete(item)}
                      sx={{ color: "#EF4444" }}
                    >
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            </Box>
          </Card>
        );
      })}
    </Box>
  );
}
