import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import WallpaperRoundedIcon from "@mui/icons-material/WallpaperRounded";
import type {
  AdminChatBackgroundItem,
  BackgroundFormPayload,
  BackgroundType,
} from "../../../types/admin/backgroundAdmin.type";
import { getBackgroundPreviewStyle, PATTERN_PRESET_OPTIONS } from "../../../data/backgroundPreview.helper";

type BackgroundFormModalProps = {
  open: boolean;
  editingItem: AdminChatBackgroundItem | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: BackgroundFormPayload) => void;
};

export function BackgroundFormModal({
  open,
  editingItem,
  isSubmitting = false,
  onClose,
  onSubmit,
}: BackgroundFormModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<BackgroundType>("gradient");
  const [value, setValue] = useState("linear-gradient(135deg, #eef2ff 0%, #e0f2fe 100%)");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [color1, setColor1] = useState("#eef2ff");
  const [color2, setColor2] = useState("#e0f2fe");
  const [angle, setAngle] = useState(135);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!open) return;
    setSelectedFile(null);
    if (editingItem) {
      setName(editingItem.name);
      setType(editingItem.type);
      setValue(editingItem.value);
      setIsActive(editingItem.isActive);
      return;
    }
    setName("");
    setType("gradient");
    setColor1("#eef2ff");
    setColor2("#e0f2fe");
    setAngle(135);
    setValue("linear-gradient(135deg, #eef2ff 0%, #e0f2fe 100%)");
    setIsActive(true);
  }, [open, editingItem]);

  const handleTypeChange = (nextType: BackgroundType) => {
    setType(nextType);
    setSelectedFile(null);
    if (nextType === "gradient") {
      setValue(`linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`);
    } else if (nextType === "pattern") {
      setValue("dots");
    } else {
      setValue("");
    }
  };

  const syncGradient = (nextC1: string, nextC2: string, nextAngle: number) => {
    setColor1(nextC1);
    setColor2(nextC2);
    setAngle(nextAngle);
    setValue(`linear-gradient(${nextAngle}deg, ${nextC1} 0%, ${nextC2} 100%)`);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const previewUrl = URL.createObjectURL(file);
    setValue(previewUrl);
    if (!name.trim()) {
      setName(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const canSave = Boolean(name.trim() && (value.trim() || selectedFile));

  const handleSave = () => {
    if (!canSave) return;
    onSubmit({
      name: name.trim(),
      type,
      value: value.trim(),
      isActive,
      file: selectedFile,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      fullWidth
      maxWidth="sm"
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
          boxShadow: "0 24px 48px rgba(15, 23, 42, 0.16)",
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
          pt: 2.75,
          pb: 2,
          borderBottom: "1px solid #F1F5F9",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.75 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              minWidth: 42,
              borderRadius: "12px",
              background: "linear-gradient(135deg, #6366F1 0%, #7C3AED 60%, #8B5CF6 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              boxShadow: "0 6px 16px -2px rgba(124, 58, 237, 0.35)",
            }}
          >
            <WallpaperRoundedIcon sx={{ fontSize: 22 }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: "1.1rem",
                color: "#0F172A",
                lineHeight: 1.3,
              }}
            >
              {editingItem ? "Edit Chat Background" : "Add New Chat Background"}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#64748B",
                fontSize: "0.825rem",
                mt: 0.25,
              }}
            >
              Configure preset gradient, pattern, or system wallpaper for chats
            </Typography>
          </Box>
        </Box>

        <IconButton
          size="small"
          aria-label="Close modal"
          onClick={onClose}
          disabled={isSubmitting}
          sx={{ color: "#64748B", mt: 0.25 }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2.5, display: "flex", flexDirection: "column", gap: 2.25 }}>
        {/* Live Mini Chat Preview */}
        <Box>
          <Typography
            sx={{
              fontSize: 11.5,
              fontWeight: 700,
              color: "#64748B",
              mb: 1,
              mt: 2,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Live Chat Preview
          </Typography>
          <Box
            sx={{
              height: 170,
              borderRadius: "16px",
              border: "1px solid #E2E8F0",
              overflow: "hidden",
              position: "relative",
              isolation: "isolate",
              transform: "translateZ(0)",
              display: "flex",
              flexDirection: "column",
              ...getBackgroundPreviewStyle(type, value),
            }}
          >
            {type === "image" && (
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  bgcolor: "rgba(255, 255, 255, 0.14)",
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Mini Glass Header */}
            <Box
              sx={{
                position: "relative",
                zIndex: 1,
                px: 1.75,
                py: 1,
                bgcolor: "rgba(255, 255, 255, 0.8)",
                backdropFilter: "blur(8px)",
                borderTopLeftRadius: "15px",
                borderTopRightRadius: "15px",
                borderBottom: "1px solid rgba(226, 232, 240, 0.7)",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  bgcolor: "#7C3AED",
                  color: "#FFF",
                  fontSize: 11,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                P
              </Box>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#0F172A" }}>
                Chat Preview
              </Typography>
            </Box>

            <Box
              sx={{
                position: "relative",
                zIndex: 1,
                flex: 1,
                p: 1.75,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <Box
                sx={{
                  alignSelf: "flex-start",
                  bgcolor: "rgba(255,255,255,0.95)",
                  color: "#1E293B",
                  px: 1.5,
                  py: 0.75,
                  borderRadius: "12px 12px 12px 4px",
                  fontSize: 12.5,
                  boxShadow: "0 2px 8px rgba(15,23,42,0.08)",
                }}
              >
                Hey! This background looks super clean.
              </Box>
              <Box
                sx={{
                  alignSelf: "flex-end",
                  bgcolor: "#7C3AED",
                  color: "#fff",
                  px: 1.5,
                  py: 0.75,
                  borderRadius: "12px 12px 4px 12px",
                  fontSize: 12.5,
                  boxShadow: "0 4px 12px rgba(124,58,237,0.28)",
                }}
              >
                Thanks! Both of us can see it live.
              </Box>
            </Box>
          </Box>
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Background Name"
            placeholder="e.g. Lavender Mist"
            fullWidth
            size="small"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            select
            label="Type"
            size="small"
            value={type}
            onChange={(e) => handleTypeChange(e.target.value as BackgroundType)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="gradient">Gradient</MenuItem>
            <MenuItem value="pattern">Pattern</MenuItem>
            <MenuItem value="image">System Image</MenuItem>
          </TextField>
        </Stack>

        {type === "gradient" && (
          <Stack spacing={1.5}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              alignItems={{ xs: "stretch", sm: "center" }}
              sx={{
                p: 1.5,
                borderRadius: "12px",
                bgcolor: "#F8FAFC",
                border: "1px solid #E2E8F0",
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <input
                    type="color"
                    aria-label="Gradient color 1"
                    value={color1}
                    onChange={(e) => syncGradient(e.target.value, color2, angle)}
                    style={{ width: 32, height: 32, border: "none", borderRadius: 8, background: "transparent", cursor: "pointer" }}
                  />
                  <Typography sx={{ fontSize: 12, fontFamily: "monospace", color: "#475569" }}>
                    {color1}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                  <input
                    type="color"
                    aria-label="Gradient color 2"
                    value={color2}
                    onChange={(e) => syncGradient(color1, e.target.value, angle)}
                    style={{ width: 32, height: 32, border: "none", borderRadius: 8, background: "transparent", cursor: "pointer" }}
                  />
                  <Typography sx={{ fontSize: 12, fontFamily: "monospace", color: "#475569" }}>
                    {color2}
                  </Typography>
                </Stack>
              </Stack>

              <Box sx={{ flex: 1, minWidth: 140 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>
                  Angle: {angle}°
                </Typography>
                <Slider
                  size="small"
                  min={0}
                  max={360}
                  value={angle}
                  onChange={(_, v) => syncGradient(color1, color2, v as number)}
                />
              </Box>
            </Stack>

            <TextField
              label="CSS Gradient Value"
              size="small"
              fullWidth
              value={value}
              onChange={(e) => setValue(e.target.value)}
              slotProps={{ input: { sx: { fontFamily: "monospace", fontSize: 12.5 } } }}
            />
          </Stack>
        )}

        {type === "pattern" && (
          <TextField
            select
            label="Pattern Preset"
            size="small"
            fullWidth
            value={value}
            onChange={(e) => setValue(e.target.value)}
          >
            {PATTERN_PRESET_OPTIONS.map((opt) => (
              <MenuItem key={opt.key} value={opt.key}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>
        )}

        {type === "image" && (
          <Stack spacing={1.5}>
            <Button
              component="label"
              variant="outlined"
              startIcon={<CloudUploadOutlinedIcon />}
              sx={{
                borderStyle: "dashed",
                py: 1.5,
                borderColor: "#A78BFA",
                color: "#7C3AED",
              }}
            >
              Choose System Wallpaper (Preview)
              <input type="file" accept="image/*" hidden onChange={handleFileSelect} />
            </Button>
            <TextField
              label="Or paste Image URL"
              size="small"
              disabled
              fullWidth
              placeholder="https://..."
              value={value}
              onChange={(e) => {
                setSelectedFile(null);
                setValue(e.target.value);
              }}
            />
          </Stack>
        )}

        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <FormControlLabel
            control={
              <Switch
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                color="primary"
              />
            }
            label="Active for Users"
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: "1px solid #F1F5F9", gap: 1 }}>
        <Button onClick={onClose} color="inherit" disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!canSave || isSubmitting}
          sx={{
            px: 2.5,
            boxShadow: "0 4px 12px rgba(124, 58, 237, 0.25)",
          }}
        >
          {isSubmitting
            ? "Saving..."
            : editingItem
            ? "Save Changes"
            : "Create Background"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
