import type { ConversationUserInfo } from "../chat.type";

export type CallType = "voice" | "video";
export type CallStatus = "ringing" | "completed" | "rejected" | "missed";
export type ParticipantRole = "caller" | "callee";
export type ParticipantStatus = "pending" | "accepted" | "rejected" | "missed";

export type CallParticipant = {
  userId: string;
  role: ParticipantRole;
  joinStatus: ParticipantStatus;
  joinedAt: string | Date | null;
  leftAt: string | Date | null;
}

export type CallModel = {
  _id?: string;
  conversationId: string;
  type: CallType;
  status: CallStatus;
  startedAt: string | Date | null;
  endedAt: string | Date | null;
  participants: CallParticipant[];
  createdAt: string | Date;
  updatedAt: string | Date | null;
}

export type CallEndPayload = {
  callId: string;
  userIdWhoLeft: string;
  shouldCloseUI: boolean;
  updatedCall: CallModel;
  reason?: "ended" | "rejected" | "cancelled";
}

import type { Contact } from "../contact/contact.model.type";

export type incomingType = {
  isOpen: boolean;
  userData: ConversationUserInfo | null;
  type: CallType | null;
  callId: string | null;
  callerId: string | null;
  offer: RTCSessionDescriptionInit | null;
  conversationId: string | null;
};

export type initialType = {
  incomingCall: incomingType;
  callId: string | null;
  isCallModalOpen: {
    isOpen: boolean;
    type: CallType; // Khai báo union type chuẩn ở đây
    targetUser: Contact | ConversationUserInfo | null;
  };
  isAccepted: boolean;
  iceCandidates: RTCIceCandidate[];
};

export type SpeechTranscriptItem = {
  speaker: string; // Tên người nói (VD: "Bạn" hoặc "Đối phương")
  text: string; // Nội dung nói
  timestamp: string; // Thời gian (VD: "10:15")
};

export type CallTranscriptSocketPayload = {
  callId: string;
  speakerName: string;
  text: string;
  timestamp: string;
};
