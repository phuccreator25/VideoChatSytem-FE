export type BackgroundType = "gradient" | "pattern" | "image";

export type AdminChatBackgroundItem = {
  _id: string;
  name: string;
  type: BackgroundType;
  value: string;
  isActive: boolean;
  createdAt: string;
};

export type BackgroundFormPayload = {
  name: string;
  type: BackgroundType;
  value: string;
  isActive: boolean;
  file?: File | null;
};

export type typeQueryBackgroundAdmin = {
  type?: string;
  isActive?: string;
  search?: string;
};
