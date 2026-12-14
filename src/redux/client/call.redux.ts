import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import callApi from "../../api/client/Call.api";
import type { initialType } from "../../types/call/call.type";

const initialState: initialType = {
  incomingCall: {
    isOpen: false,
    userData: null,
    type: null,
    callId: null,
    callerId: null,
    offer: null,
    conversationId: null,
  },
  callId: null,
  isCallModalOpen: {
    isOpen: false,
    type: "video", // Giá trị mặc định thực tế (ví dụ: "video" hoặc "voice")
    targetUser: null,
  },
  isAccepted: false,
  iceCandidates: [],
};

// 1. Thunk chỉ làm nhiệm vụ giao tiếp API và trả về Data
export const onEndCallAction = createAsyncThunk(
  "call/onEndCall",
  async ({ callId, endReason }: { callId: string, endReason?: string }) => {
    const res = await callApi.onEndCall({ callId, endReason });
    return res.data;
  },
);

export const onAcceptCallAction = createAsyncThunk(
  "call/onAcceptCall",
  async (callId: string) => {
    const res = await callApi.onAcceptCall(callId);
    return res.data.data || null;
  },
);

const callSlice = createSlice({
  name: "call",
  initialState,
  reducers: {
    // Giữ lại các synchronous reducers phục vụ việc cập nhật nhanh từ Socket lắng nghe
    openIncomingCall: (state, action) => {
      state.incomingCall.isOpen = true;
      state.incomingCall.userData = action.payload.callerInfo;
      state.incomingCall.type = action.payload.type;
      state.incomingCall.callId = action.payload.callId;
      state.incomingCall.callerId = action.payload.callerId;
      state.incomingCall.offer = action.payload.offer;
      state.incomingCall.conversationId = action.payload.conversationId;
    },
    // Hàm này vẫn giữ lại đề phòng trường hợp bạn cần hủy chuông nhanh từ phía socket của đối phương
    closeIncomingCall: (state) => {
      state.incomingCall.isOpen = false;
      state.incomingCall.userData = null;
      state.incomingCall.type = null;
      state.incomingCall.callId = null;
      state.incomingCall.callerId = null;
      state.incomingCall.offer = null;
      state.incomingCall.conversationId = null;
      state.iceCandidates = [];
    },
    openCallModal: (state, action) => {
      state.isCallModalOpen.isOpen = true;
      state.isCallModalOpen.type = action.payload.type;
      state.isCallModalOpen.targetUser = action.payload.targetUser || null;
      state.isAccepted = false;
    },
    closeCallModal: (state) => {
      state.isCallModalOpen.isOpen = false;
      state.isCallModalOpen.type = "video";
      state.isAccepted = false;
      state.iceCandidates = [];
    },
    setCallId: (state, action) => {
      state.callId = action.payload;
      state.isCallModalOpen.isOpen = true;
    },
    setCallAccepted: (state, action) => {
      state.isAccepted = Boolean(action.payload);
    },
    clearCallId: (state) => {
      state.callId = null;
      state.isCallModalOpen.isOpen = false;
      state.isCallModalOpen.type = "video";
      state.isAccepted = false;
      state.iceCandidates = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(onAcceptCallAction.fulfilled, (state, action) => {
      state.callId =
        typeof action.payload === "string"
          ? action.payload
          : action.payload?._id || action.meta.arg;
      state.incomingCall.isOpen = false;
      state.isCallModalOpen.isOpen = true;
      state.isCallModalOpen.type = state.incomingCall.type || "video";
      state.isAccepted = true;
    });

    builder.addCase(onAcceptCallAction.rejected, (state) => {
      state.incomingCall.isOpen = false;
      state.isCallModalOpen.isOpen = false;
      state.callId = null;
      state.isAccepted = false;
      state.iceCandidates = [];
    });

    builder.addCase(onEndCallAction.fulfilled, (state) => {
      state.callId = null;
      state.isCallModalOpen.isOpen = false;
      state.isCallModalOpen.type = "video";
      state.isAccepted = false;
      state.incomingCall.isOpen = false;
      state.incomingCall.userData = null;
      state.incomingCall.type = null;
      state.incomingCall.callId = null;
      state.incomingCall.callerId = null;
      state.incomingCall.offer = null;
      state.incomingCall.conversationId = null;
      state.iceCandidates = [];
    });
  },
});

export const {
  openIncomingCall,
  closeIncomingCall,
  openCallModal,
  closeCallModal,
  setCallId,
  setCallAccepted,
  clearCallId,
} = callSlice.actions;

export const callReducer = callSlice.reducer;
