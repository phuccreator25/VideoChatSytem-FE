import type { CSSProperties } from "react";
import type { BackgroundType } from "../types/admin/backgroundAdmin.type";

const PATTERN_STYLES: Record<string, CSSProperties> = {
  dots: {
    backgroundColor: "#f4f7fb",
    backgroundImage: "radial-gradient(rgba(99, 102, 241, 0.24) 1.5px, transparent 1.5px)",
    backgroundSize: "16px 16px",
  },
  grid: {
    backgroundColor: "#f8fafc",
    backgroundImage:
      "linear-gradient(to right, rgba(99, 102, 241, 0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.09) 1px, transparent 1px)",
    backgroundSize: "20px 20px",
  },
  diagonal: {
    backgroundColor: "#f5f3ff",
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(124, 58, 237, 0.07) 0, rgba(124, 58, 237, 0.07) 2px, transparent 2px, transparent 12px)",
  },
  confetti: {
    backgroundColor: "#fefce8",
    backgroundImage:
      "radial-gradient(rgba(234, 179, 8, 0.28) 1.5px, transparent 1.5px), radial-gradient(rgba(14, 165, 233, 0.22) 1.5px, transparent 1.5px)",
    backgroundSize: "24px 24px",
    backgroundPosition: "0 0, 12px 12px",
  },
  crosshatch: {
    backgroundColor: "#f8fafc",
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(99, 102, 241, 0.06) 0, rgba(99, 102, 241, 0.06) 1px, transparent 1px, transparent 14px), repeating-linear-gradient(-45deg, rgba(99, 102, 241, 0.06) 0, rgba(99, 102, 241, 0.06) 1px, transparent 1px, transparent 14px)",
  },
  polka: {
    backgroundColor: "#f0fdf4",
    backgroundImage:
      "radial-gradient(rgba(16, 185, 129, 0.2) 2px, transparent 2px), radial-gradient(rgba(56, 189, 248, 0.16) 2px, transparent 2px)",
    backgroundSize: "26px 26px",
    backgroundPosition: "0 0, 13px 13px",
  },
  zigzag: {
    backgroundColor: "#fdf4ff",
    backgroundImage:
      "linear-gradient(135deg, rgba(168, 85, 247, 0.07) 25%, transparent 25%), linear-gradient(225deg, rgba(168, 85, 247, 0.07) 25%, transparent 25%), linear-gradient(45deg, rgba(168, 85, 247, 0.05) 25%, transparent 25%), linear-gradient(315deg, rgba(168, 85, 247, 0.05) 25%, #fdf4ff 25%)",
    backgroundPosition: "12px 0, 12px 0, 0 0, 0 0",
    backgroundSize: "24px 24px",
  },
  checker: {
    backgroundColor: "#f1f5f9",
    backgroundImage:
      "linear-gradient(45deg, rgba(99, 102, 241, 0.05) 25%, transparent 25%), linear-gradient(-45deg, rgba(99, 102, 241, 0.05) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(99, 102, 241, 0.05) 75%), linear-gradient(-45deg, transparent 75%, rgba(99, 102, 241, 0.05) 75%)",
    backgroundSize: "28px 28px",
    backgroundPosition: "0 0, 0 14px, 14px -14px, -14px 0",
  },
  isometric: {
    backgroundColor: "#f0f9ff",
    backgroundImage:
      "linear-gradient(30deg, rgba(14, 165, 233, 0.07) 12%, transparent 12.5%, transparent 87%, rgba(14, 165, 233, 0.07) 87.5%, rgba(14, 165, 233, 0.07)), linear-gradient(150deg, rgba(14, 165, 233, 0.07) 12%, transparent 12.5%, transparent 87%, rgba(14, 165, 233, 0.07) 87.5%, rgba(14, 165, 233, 0.07)), linear-gradient(60deg, rgba(56, 189, 248, 0.05) 25%, transparent 25.5%, transparent 75%, rgba(56, 189, 248, 0.05) 75%, rgba(56, 189, 248, 0.05))",
    backgroundSize: "24px 42px",
    backgroundPosition: "0 0, 0 0, 12px 21px",
  },
  bubbles: {
    backgroundColor: "#fff7ed",
    backgroundImage:
      "radial-gradient(circle at 12px 12px, rgba(249, 115, 22, 0.14) 5px, transparent 6px), radial-gradient(circle at 28px 28px, rgba(244, 63, 94, 0.12) 4px, transparent 5px)",
    backgroundSize: "38px 38px",
  },
};

export const PATTERN_PRESET_OPTIONS = [
  { key: "dots", label: "Soft Dots" },
  { key: "grid", label: "Fine Grid" },
  { key: "diagonal", label: "Diagonal Lines" },
  { key: "confetti", label: "Pastel Confetti" },
  { key: "crosshatch", label: "Crosshatch Weave" },
  { key: "polka", label: "Mint Polka" },
  { key: "zigzag", label: "Soft Zigzag" },
  { key: "checker", label: "Pastel Checker" },
  { key: "isometric", label: "Sky Isometric" },
  { key: "bubbles", label: "Soft Bubbles" },
];

export const getBackgroundPreviewStyle = (
  type: BackgroundType,
  value: string
): CSSProperties => {
  if (type === "pattern") {
    return PATTERN_STYLES[value] || PATTERN_STYLES.dots;
  }

  if (type === "image") {
    const safeUrl = value ? value.replace(/["\\]/g, "\\$&") : "";
    return {
      backgroundColor: "#e2e8f0",
      backgroundImage: safeUrl ? `url("${safeUrl}")` : "none",
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    };
  }

  return {
    background: value || "#eef3fb",
  };
};

export const MAX_UPLOADED_BACKGROUNDS = 3;
export const MAX_BG_FILE_SIZE = 7 * 1024 * 1024;
export const ALLOWED_BG_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];