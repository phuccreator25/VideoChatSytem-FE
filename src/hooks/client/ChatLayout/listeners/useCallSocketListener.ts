import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import type { AppDispatch, RootState } from "../../../../redux/store";
import {
  closeIncomingCall,
  openIncomingCall,
  setCallId,
  onEndCallAction,
  clearCallId,
  closeCallModal,
  onAcceptCallAction,
} from "../../../../redux/client/call.redux";
import {
  bindCallEnd,
  bindCallInitiated,
  bindCallOfferSuccess,
  unbindCallEnd,
  unbindCallInitiated,
  unbindCallOfferSuccess,
} from "../../../../socket/client/callSocket.socket";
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
  const userData = useSelector((state: RootState) => state.chat.userData);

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
      }
    };

    bindCallOfferSuccess(handleCallOfferSuccessEvent);
    bindCallInitiated(handleCallInitiatedEvent);
    bindCallEnd(handleCallEndEvent);

    return () => {
      unbindCallOfferSuccess(handleCallOfferSuccessEvent);
      unbindCallInitiated(handleCallInitiatedEvent);
      unbindCallEnd(handleCallEndEvent);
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
