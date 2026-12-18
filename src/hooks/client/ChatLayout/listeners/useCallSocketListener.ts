import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import type { AppDispatch, RootState } from "../../../../redux/store";
import {
  closeIncomingCall,
  openIncomingCall,
  setCallId,
  setCallAccepted,
  onEndCallAction,
  clearCallId,
  closeCallModal,
  onAcceptCallAction,
} from "../../../../redux/client/call.redux";
import {
  bindAcceptCall,
  bindCallCandidate,
  bindCallEnd,
  bindCallInitiated,
  bindCallOfferSuccess,
  emitCheckCallStatus,
  unbindAcceptCall,
  unbindCallCandidate,
  unbindCallEnd,
  unbindCallInitiated,
  unbindCallOfferSuccess,
} from "../../../../socket/client/callSocket.socket";
import {
  clearPendingIceCandidates,
  pushPendingIceCandidate,
} from "../../../../helpers/client/iceCandidateBuffer.helper";
import { getSocket } from "../../../../socket/socket";
import type { CallEndPayload } from "../../../../types/call/call.type";
import type { CallOfferSuccessPayload } from "../../../../types/call/callSocket.type";

export default function useCallSocketListener(currentUserId: string) {
  const dispatch = useDispatch<AppDispatch>();
  const { enqueueSnackbar } = useSnackbar();

  const incomingCall = useSelector(
    (state: RootState) => state.call.incomingCall,
  );
  const isCallModalOpen = useSelector(
    (state: RootState) => state.call.isCallModalOpen,
  );
  const callId = useSelector((state: RootState) => state.call.callId);
  const userData = useSelector((state: RootState) => state.chat.userData);

  const isCallModalOpenRef = useRef(isCallModalOpen.isOpen);
  const activeCallIdRef = useRef<string | null>(null);

  useEffect(() => {
    isCallModalOpenRef.current = isCallModalOpen.isOpen;
  }, [isCallModalOpen.isOpen]);

  useEffect(() => {
    activeCallIdRef.current = callId || incomingCall.callId || null;
  }, [callId, incomingCall.callId]);

  useEffect(() => {
    if (!currentUserId) return;

    const handleCallOfferSuccessEvent = async ( // Nhận tín hiệu offer từ caller 
      payload: CallOfferSuccessPayload,
    ) => {
      await dispatch(openIncomingCall(payload));
    };

    const handleCallInitiatedEvent = (payload: { callId: string }) => { // Nhận call Id
      console.log("Caller nhận được callId từ socket: ", payload);
      if (payload.callId) {
        if (!isCallModalOpenRef.current) {
          dispatch(onEndCallAction({ callId: payload.callId, endReason: "cancelled" }));
          return;
        }
        dispatch(setCallId(payload.callId));
      }
    };

    const handleCallEndEvent = (payload: CallEndPayload) => {
      if (payload.shouldCloseUI) {
        if (payload.userIdWhoLeft !== currentUserId) {
          if (payload.reason === "rejected") {
            enqueueSnackbar("The recipient declined the call", {
              variant: "info",
            });
          } else if (payload.reason === "cancelled") {
            enqueueSnackbar("Missed call", { variant: "warning" });
          } else {
            enqueueSnackbar("Call ended", { variant: "info" });
          }
        }

        dispatch(closeIncomingCall());
        dispatch(clearCallId());
        dispatch(closeCallModal());
        clearPendingIceCandidates();
      }
    };

    const handleBufferedCandidate = (payload: {
      candidate: RTCIceCandidateInit;
      conversationId: string;
    }) => {
      // Chỉ buffer khi VideoCallModal chưa mở (đang đổ chuông)
      if (!isCallModalOpenRef.current && payload?.conversationId && payload?.candidate) { // Callee
        pushPendingIceCandidate(payload.conversationId, payload.candidate);
      }
    };

    const handleAcceptCallEvent = () => {
      dispatch(setCallAccepted(true));
    };

    const handleSocketReconnect = () => {
      if (activeCallIdRef.current) {
        emitCheckCallStatus(activeCallIdRef.current);
      }
    };

    const socket = getSocket();
    //check trường hợp nếu vừa reconnect mà FE khong có call nào thì emit để kiểm tra DB 
    // -> tiến hành emit cho callee nếu có tránh treo UI callee
    socket.on("connect", handleSocketReconnect);

    bindCallOfferSuccess(handleCallOfferSuccessEvent);
    bindCallInitiated(handleCallInitiatedEvent);
    bindAcceptCall(handleAcceptCallEvent);
    bindCallEnd(handleCallEndEvent);
    bindCallCandidate(handleBufferedCandidate);

    return () => {
      socket.off("connect", handleSocketReconnect);
      unbindCallOfferSuccess(handleCallOfferSuccessEvent);
      unbindCallInitiated(handleCallInitiatedEvent);
      unbindAcceptCall(handleAcceptCallEvent);
      unbindCallEnd(handleCallEndEvent);
      unbindCallCandidate(handleBufferedCandidate);
    };
  }, [dispatch, currentUserId, enqueueSnackbar]);

  const handleDeclineCall = async () => {
    try {
      if (incomingCall.callId) {
        await dispatch(onEndCallAction({ callId: incomingCall.callId, endReason: "rejected" }));
      }
    } catch (error) {
      console.error("Lỗi khi từ chối cuộc gọi:", error);
    }
  };

  const handleAcceptCall = async () => {
    try {
      if (incomingCall.callId) {
        await dispatch(onAcceptCallAction(incomingCall.callId)).unwrap();
      }
    } catch (error: any) {
      console.warn("Không thể chấp nhận cuộc gọi:", error);
      enqueueSnackbar(
        error?.message || "Cuộc gọi đã kết thúc hoặc được trả lời trên thiết bị khác.",
        { variant: "warning" }
      );
      dispatch(closeIncomingCall());
      dispatch(closeCallModal());
      dispatch(clearCallId());
    }
  };

  return {
    incomingCall,
    isCallModalOpen,
    userData,
    handlers: {
      closeIncomingCall: () => dispatch(closeIncomingCall()),
      declineCall: handleDeclineCall,
      acceptCall: handleAcceptCall,
      closeCallModal: () => dispatch(closeCallModal()),
    },
  };
}
