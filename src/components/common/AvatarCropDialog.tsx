import { useState, useRef, useEffect, useCallback } from "react";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import ZoomInRoundedIcon from "@mui/icons-material/ZoomInRounded";
import ZoomOutRoundedIcon from "@mui/icons-material/ZoomOutRounded";
import CropRoundedIcon from "@mui/icons-material/CropRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { ModalHeader } from "../client/common/ModalHeader";

type AvatarCropDialogProps = {
  open: boolean;
  imageSrc: string | null;
  onClose: () => void;
  onConfirm: (croppedFile: File) => void | Promise<void>;
  isSubmitting?: boolean;
  outputSize?: number;
};

const FRAME_SIZE = 260;

export function AvatarCropDialog({
  open,
  imageSrc,
  onClose,
  onConfirm,
  isSubmitting = false,
  outputSize = 256,
}: AvatarCropDialogProps) {
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(
    null
  );

  // Tỷ lệ tối thiểu để ảnh luôn phủ kín khung tròn FRAME_SIZE x FRAME_SIZE
  const baseScale = naturalSize
    ? Math.max(FRAME_SIZE / naturalSize.width, FRAME_SIZE / naturalSize.height)
    : 1;

  const clampOffset = useCallback(
    (nextX: number, nextY: number, currentZoom: number) => {
      if (!naturalSize) return { x: 0, y: 0 };
      const renderedWidth = naturalSize.width * baseScale * currentZoom;
      const renderedHeight = naturalSize.height * baseScale * currentZoom;
      const maxX = Math.max(0, (renderedWidth - FRAME_SIZE) / 2);
      const maxY = Math.max(0, (renderedHeight - FRAME_SIZE) / 2);

      return {
        x: Math.min(maxX, Math.max(-maxX, nextX)),
        y: Math.min(maxY, Math.max(-maxY, nextY)),
      };
    },
    [naturalSize, baseScale]
  );

  useEffect(() => {
    if (!open || !imageSrc) {
      setNaturalSize(null);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      return;
    }

    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    img.src = imageSrc;
  }, [open, imageSrc]);

  const handleZoomChange = (_: Event, value: number | number[]) => {
    const nextZoom = Array.isArray(value) ? value[0] : value;
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!naturalSize || isSubmitting) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.originX + dx, dragStartRef.current.originY + dy, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleConfirmCrop = async () => {
    const img = imgRef.current;
    if (!img || !naturalSize) return;

    const scale = baseScale * zoom;
    const renderedWidth = naturalSize.width * scale;
    const renderedHeight = naturalSize.height * scale;

    // Vị trí góc trên-trái của ảnh trong hệ tọa độ khung FRAME_SIZE x FRAME_SIZE
    const imgLeft = (FRAME_SIZE - renderedWidth) / 2 + offset.x;
    const imgTop = (FRAME_SIZE - renderedHeight) / 2 + offset.y;

    const sx = Math.max(0, -imgLeft / scale);
    const sy = Math.max(0, -imgTop / scale);
    const sWidth = Math.min(naturalSize.width - sx, FRAME_SIZE / scale);
    const sHeight = Math.min(naturalSize.height - sy, FRAME_SIZE / scale);

    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, outputSize, outputSize);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (webpBlob) => {
          if (webpBlob && webpBlob.type === "image/webp") {
            return resolve(webpBlob);
          }
          canvas.toBlob((jpegBlob) => resolve(jpegBlob), "image/jpeg", 0.85);
        },
        "image/webp",
        0.85
      );
    });

    if (!blob) return;
    const isWebp = blob.type === "image/webp";
    const file = new File([blob], isWebp ? "avatar.webp" : "avatar.jpg", {
      type: blob.type,
      lastModified: Date.now(),
    });

    await onConfirm(file);
  };

  const renderedWidth = naturalSize ? naturalSize.width * baseScale * zoom : FRAME_SIZE;
  const renderedHeight = naturalSize ? naturalSize.height * baseScale * zoom : FRAME_SIZE;

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: { xs: "20px", sm: "24px" },
          background: "#ffffff",
          border: "1px solid rgba(199, 210, 254, 0.7)",
          boxShadow: "0 25px 60px -15px rgba(79, 70, 229, 0.22), 0 0 0 1px rgba(79, 70, 229, 0.08)",
          overflow: "hidden",
          m: { xs: 1.5, sm: 2 },
          width: { xs: "calc(100% - 24px)", sm: "100%" },
          maxHeight: { xs: "calc(100dvh - 24px)", sm: "calc(100dvh - 64px)" },
          display: "flex",
          flexDirection: "column",
          transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(10px)",
          },
        },
      }}
    >
      <ModalHeader
        title="Adjust Avatar Position"
        subtitle={`Drag to reposition and zoom to fit (${outputSize}x${outputSize}px)`}
        icon={<CropRoundedIcon />}
        tone="indigo"
        onClose={onClose}
        closeDisabled={isSubmitting}
      />

      <DialogContent
        sx={{
          px: { xs: 2.25, sm: 3 },
          pb: { xs: 2, sm: 2.5 },
          pt: 0.5,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          overflowY: "auto",
          minHeight: 0,
        }}
      >
        <Box
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          sx={{
            position: "relative",
            width: FRAME_SIZE,
            height: FRAME_SIZE,
            borderRadius: "16px",
            overflow: "hidden",
            bgcolor: "#0f172a",
            cursor: isDragging ? "grabbing" : "grab",
            touchAction: "none",
            userSelect: "none",
          }}
        >
          {imageSrc && naturalSize && (
            <Box
              component="img"
              src={imageSrc}
              alt="Avatar crop preview"
              draggable={false}
              sx={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: renderedWidth,
                height: renderedHeight,
                maxWidth: "none",
                maxHeight: "none",
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                pointerEvents: "none",
              }}
            />
          )}

          {/* Circular cutout overlay */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.58)",
              border: "2px solid rgba(255, 255, 255, 0.9)",
              pointerEvents: "none",
            }}
          />
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: "100%", mt: 2.25, px: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => handleZoomChange(new Event("click"), Math.max(1, Number((zoom - 0.15).toFixed(2))))}
            disabled={zoom <= 1 || isSubmitting}
          >
            <ZoomOutRoundedIcon fontSize="small" />
          </IconButton>
          <Slider
            value={zoom}
            min={1}
            max={3}
            step={0.05}
            onChange={handleZoomChange}
            disabled={isSubmitting}
            aria-label="Zoom avatar"
            sx={{ color: "#4f46e5" }}
          />
          <IconButton
            size="small"
            onClick={() => handleZoomChange(new Event("click"), Math.min(3, Number((zoom + 0.15).toFixed(2))))}
            disabled={zoom >= 3 || isSubmitting}
          >
            <ZoomInRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2.25, sm: 3 },
          py: { xs: 1.75, sm: 2 },
          gap: 1.5,
          borderTop: "1px solid rgba(148, 163, 184, 0.12)",
          bgcolor: "rgba(248, 250, 252, 0.6)",
          flexShrink: 0,
        }}
      >
        <Button
          fullWidth
          variant="outlined"
          onClick={onClose}
          disabled={isSubmitting}
          sx={{
            py: 1.15,
            borderRadius: "12px",
            color: "#475569",
            borderColor: "#cbd5e1",
            fontWeight: 700,
            fontSize: "13.5px",
            textTransform: "none",
            "&:hover": {
              borderColor: "#94a3b8",
              bgcolor: "rgba(241, 245, 249, 0.8)",
              color: "#0f172a",
            },
            transition: "all 0.2s ease",
          }}
        >
          Cancel
        </Button>
        <Button
          fullWidth
          variant="contained"
          disableElevation
          onClick={handleConfirmCrop}
          disabled={!naturalSize || isSubmitting}
          startIcon={<CheckRoundedIcon />}
          sx={{
            py: 1.15,
            borderRadius: "12px",
            background: "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "13.5px",
            textTransform: "none",
            boxShadow: "0 8px 20px -4px rgba(79, 70, 229, 0.4)",
            "&:hover": {
              background: "linear-gradient(135deg, #4338ca 0%, #3730a3 100%)",
              boxShadow: "0 10px 24px -2px rgba(79, 70, 229, 0.5)",
              transform: "translateY(-1px)",
            },
            transition: "all 0.2s ease",
          }}
        >
          {isSubmitting ? "Uploading..." : "Save Avatar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
