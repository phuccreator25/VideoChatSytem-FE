import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import type {
  BackgroundPresetItem,
  ConversationBackground,
  UploadedBackgroundItem,
} from "../../../../types/chat/chatBackground.type";
import { COLORS } from "../../../../utils/Colors";
import { customScrollbarSx } from "../../../../utils/CustomScroll";
import { getBackgroundPreviewStyle } from "../../../../data/backgroundPreview.helper";

type PickerTab = "presets" | "system" | "uploaded";

type ChatBackgroundPickerProps = {
  presets: BackgroundPresetItem[];
  systemImages: BackgroundPresetItem[];
  uploadedBackgrounds: UploadedBackgroundItem[];
  draftBackground: ConversationBackground | null;
  isSubmitting?: boolean;
  isUploading?: boolean;
  deletingBgId?: string | null;
  onSelectDraft: (bg: ConversationBackground | null) => void;
  onUploadFile: (file: File) => void;
  onDeleteUploaded: (bgId: string) => void;
  onApply: () => void;
  onCancel: () => void;
};

const MAX_UPLOADED = 3;

export function ChatBackgroundPicker({
  presets,
  systemImages,
  uploadedBackgrounds,
  draftBackground,
  isSubmitting = false,
  isUploading = false,
  deletingBgId = null,
  onSelectDraft,
  onUploadFile,
  onDeleteUploaded,
  onApply,
  onCancel,
}: ChatBackgroundPickerProps) {
  const [activeTab, setActiveTab] = useState<PickerTab>("presets");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    onUploadFile(file);
  };

  const isPresetSelected = (item: BackgroundPresetItem) =>
    draftBackground?.backgroundId === item._id ||
    (!draftBackground?.backgroundId && draftBackground?.value === item.value);

  const isUploadedSelected = (item: UploadedBackgroundItem) =>
    !draftBackground?.backgroundId && draftBackground?.value === item.url;

  const canUploadMore = uploadedBackgrounds.length < MAX_UPLOADED;

  return (
    <Box
      sx={{
        position: "relative",
        zIndex: 20,
        mx: { xs: 0, sm: 2.5 },
        mb: { xs: 0, sm: 1.5 },
        px: { xs: 1.5, sm: 2 },
        pt: { xs: 1, sm: 1.75 },
        pb: { xs: 1.5, sm: 2 },
        borderRadius: { xs: "20px 20px 0 0", sm: "20px" },
        bgcolor: "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(148, 163, 184, 0.25)",
        borderBottom: { xs: "none", sm: "1px solid rgba(148, 163, 184, 0.25)" },
        boxShadow: {
          xs: "0 -10px 30px rgba(15, 23, 42, 0.12)",
          sm: "0 18px 42px rgba(15, 23, 42, 0.14)",
        },
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        gap: { xs: 1.25, sm: 1.5 },
      }}
    >
      {/* Mobile Sheet Handle */}
      <Box
        sx={{
          display: { xs: "block", sm: "none" },
          width: 36,
          height: 4,
          borderRadius: 99,
          bgcolor: "rgba(148, 163, 184, 0.4)",
          mx: "auto",
          mb: 0.25,
        }}
      />

      {/* Top Bar: Tabs + Actions */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems={{ xs: "stretch", md: "center" }}
        justifyContent="space-between"
        spacing={1}
      >
        <Stack
          direction="row"
          spacing={0.75}
          alignItems="center"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "repeat(3, minmax(0, 1fr))", md: "repeat(3, auto)" },
            gap: 0.75,
          }}
        >
          {(
            [
              { key: "presets", label: "Presets" },
              { key: "system", label: "System" },
              {
                key: "uploaded",
                label: `Uploaded (${uploadedBackgrounds.length}/${MAX_UPLOADED})`,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Button
                key={tab.key}
                size="small"
                onClick={() => setActiveTab(tab.key)}
                sx={{
                  px: { xs: 1, sm: 1.5 },
                  py: 0.55,
                  minWidth: 0,
                  borderRadius: "10px",
                  textTransform: "none",
                  fontSize: { xs: 12, sm: 12.5 },
                  fontWeight: active ? 700 : 600,
                  whiteSpace: "nowrap",
                  bgcolor: active ? COLORS.primary : "rgba(148, 163, 184, 0.12)",
                  color: active ? "#FFFFFF" : COLORS.textMuted,
                  "&:hover": {
                    bgcolor: active ? COLORS.primary : "rgba(148, 163, 184, 0.2)",
                  },
                }}
              >
                {tab.label}
              </Button>
            );
          })}
        </Stack>

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent={{ xs: "space-between", md: "flex-end" }}
        >
          <Button
            size="small"
            startIcon={<RestartAltRoundedIcon sx={{ fontSize: 16 }} />}
            onClick={() => onSelectDraft(null)}
            disabled={isSubmitting || draftBackground === null}
            sx={{
              textTransform: "none",
              borderRadius: "10px",
              fontSize: 12.5,
              fontWeight: 600,
              color: COLORS.title,
              bgcolor: "rgba(148, 163, 184, 0.12)",
              px: 1.25,
            }}
          >
            Default
          </Button>

          <Stack direction="row" spacing={0.75} alignItems="center">
            <Button
              size="small"
              onClick={onCancel}
              disabled={isSubmitting}
              sx={{
                textTransform: "none",
                borderRadius: "10px",
                fontSize: 12.5,
                fontWeight: 600,
                color: COLORS.textMuted,
                px: 1.25,
              }}
            >
              Cancel
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<CheckRoundedIcon sx={{ fontSize: 16 }} />}
              onClick={onApply}
              disabled={isSubmitting}
              sx={{
                textTransform: "none",
                borderRadius: "10px",
                fontSize: 12.5,
                fontWeight: 700,
                bgcolor: COLORS.primary,
                px: 1.75,
                boxShadow: "0 4px 12px rgba(79, 70, 229, 0.25)",
              }}
            >
              {isSubmitting ? "Saving..." : "Apply"}
            </Button>
          </Stack>
        </Stack>
      </Stack>

      {/* Swatch Strip */}
      <Stack
        direction="row"
        spacing={{ xs: 1, sm: 1.25 }}
        sx={{
          ...customScrollbarSx,
          overflowX: "auto",
          overflowY: "hidden",
          WebkitOverflowScrolling: "touch",
          pt: 0.75,
          px: 0.5,
          pb: { xs: 0.5, sm: 1 },
          scrollbarWidth: { xs: "none", sm: "thin" },
          scrollbarColor: "rgba(148, 163, 184, 0.45) transparent",
          "&::-webkit-scrollbar": {
            display: { xs: "none", sm: "block" },
            height: "6px",
          },
          "&::-webkit-scrollbar-track": {
            background: "transparent",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(148, 163, 184, 0.45)",
            borderRadius: "999px",
          },
          "&::-webkit-scrollbar-thumb:hover": {
            backgroundColor: "rgba(100, 116, 139, 0.65)",
          },
        }}
      >
        {activeTab === "uploaded" && (
          <Tooltip
            title={
              canUploadMore
                ? "Upload 1 background image"
                : "Maximum 3 images reached. Delete one to upload more."
            }
            arrow
          >
            <span>
                <Button
                component="label"
                disabled={!canUploadMore || isSubmitting}
                sx={{
                  width: { xs: 88, sm: 104 },
                  height: { xs: 70, sm: 76 },
                  flexShrink: 0,
                  borderRadius: "14px",
                  border: "1.5px dashed",
                  borderColor: canUploadMore ? COLORS.primary : "rgba(148, 163, 184, 0.4)",
                  bgcolor: canUploadMore ? "rgba(79, 70, 229, 0.05)" : "rgba(148, 163, 184, 0.08)",
                  color: canUploadMore ? COLORS.primary : COLORS.textMuted,
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.5,
                  textTransform: "none",
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                {isUploading ? (
                  <>
                    <CircularProgress size={18} color="inherit" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <AddPhotoAlternateOutlinedIcon sx={{ fontSize: 20 }} />
                    <span>{canUploadMore ? "Upload" : "Max 3/3"}</span>
                  </>
                )}
                {canUploadMore && !isSubmitting && (
                  <input type="file" accept="image/*" hidden onChange={handleFileChange} />
                )}
              </Button>
            </span>
          </Tooltip>
        )}

        {(activeTab === "presets" ? presets : activeTab === "system" ? systemImages : []).map(
          (item) => {
            const selected = isPresetSelected(item);
            return (
              <Box
                key={item._id}
                onClick={() =>
                  onSelectDraft({
                    type: item.type,
                    backgroundId: item._id,
                    value: item.value,
                  })
                }
                sx={{
                  width: { xs: 88, sm: 104 },
                  flexShrink: 0,
                  borderRadius: "14px",
                  overflow: "hidden",
                  cursor: "pointer",
                  border: selected
                    ? `2px solid ${COLORS.primary}`
                    : "1px solid rgba(148, 163, 184, 0.25)",
                  boxShadow: selected ? "0 0 0 3px rgba(79, 70, 229, 0.16)" : "none",
                  transition: "transform 150ms ease, box-shadow 150ms ease",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
              >
                <Box
                  sx={{
                    height: { xs: 44, sm: 52 },
                    width: "100%",
                    ...getBackgroundPreviewStyle(item.type, item.value),
                  }}
                />
                <Typography
                  sx={{
                    px: 1,
                    py: 0.5,
                    fontSize: { xs: 11, sm: 11.5 },
                    fontWeight: 600,
                    color: COLORS.title,
                    bgcolor: "#FFFFFF",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.name}
                </Typography>
              </Box>
            );
          }
        )}

        {activeTab === "uploaded" &&
          uploadedBackgrounds.map((item, idx) => {
            const selected = isUploadedSelected(item);
            const isDeletingThis = deletingBgId === item.id;
            return (
              <Box
                key={item.id}
                sx={{
                  position: "relative",
                  width: { xs: 88, sm: 104 },
                  flexShrink: 0,
                  borderRadius: "14px",
                  overflow: "hidden",
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  opacity: isDeletingThis ? 0.6 : 1,
                  border: selected
                    ? `2px solid ${COLORS.primary}`
                    : "1px solid rgba(148, 163, 184, 0.25)",
                  boxShadow: selected ? "0 0 0 3px rgba(79, 70, 229, 0.16)" : "none",
                  transition: "transform 150ms ease, opacity 150ms ease",
                  "&:hover": { transform: isSubmitting ? "none" : "translateY(-2px)" },
                  "&:hover .del-uploaded-btn": { opacity: 1 },
                }}
                onClick={() => {
                  if (isSubmitting) return;
                  onSelectDraft({
                    type: "image",
                    backgroundId: null,
                    value: item.url,
                  });
                }}
              >
                <Box
                  sx={{
                    height: { xs: 44, sm: 52 },
                    width: "100%",
                    ...getBackgroundPreviewStyle("image", item.url),
                  }}
                />
                <Typography
                  sx={{
                    px: 1,
                    py: 0.5,
                    fontSize: { xs: 11, sm: 11.5 },
                    fontWeight: 600,
                    color: COLORS.title,
                    bgcolor: "#FFFFFF",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  Photo {idx + 1}
                </Typography>

                <IconButton
                  size="small"
                  className="del-uploaded-btn"
                  aria-label="Delete uploaded background"
                  disabled={isSubmitting}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isSubmitting) return;
                    onDeleteUploaded(item.id);
                  }}
                  sx={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    width: 20,
                    height: 20,
                    bgcolor: "rgba(15, 23, 42, 0.65)",
                    color: "#FFFFFF",
                    opacity: isDeletingThis ? 1 : { xs: 0.85, sm: 0 },
                    transition: "opacity 150ms ease",
                    "&:hover": { bgcolor: "#EF4444" },
                  }}
                >
                  {isDeletingThis ? (
                    <CircularProgress size={11} color="inherit" />
                  ) : (
                    <CloseRoundedIcon sx={{ fontSize: 13 }} />
                  )}
                </IconButton>
              </Box>
            );
          })}
      </Stack>
    </Box>
  );
}
