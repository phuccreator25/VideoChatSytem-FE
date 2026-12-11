export type ChatBackgroundType = "gradient" | "pattern" | "image";

export type ConversationBackground = {
  type: ChatBackgroundType;
  backgroundId: string | null;
  value: string;
  updatedBy?: string | null;
  updatedAt?: string | null;
};

export type UploadedBackgroundItem = {
  id: string;
  url: string;
  uploadedBy?: string;
  uploadedAt?: string;
};

export type BackgroundPresetItem = {
  _id: string;
  name: string;
  type: ChatBackgroundType;
  value: string;
};
