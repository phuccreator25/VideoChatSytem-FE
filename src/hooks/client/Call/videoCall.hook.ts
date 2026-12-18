import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  bindCallAnswer,
  bindCallEnd,
  bindCallOffline,
  bindCallReconnect,
  bindCallReconnectAnswer,
  bindCallRinging,
  bindCallToggleMedia,
  bindCallToggleMediaError,
  bindCallCandidate,
  unbindCallAnswer,
  unbindCallEnd,
  unbindCallOffline,
  unbindCallReconnect,
  unbindCallReconnectAnswer,
  unbindCallRinging,
  unbindCallToggleMedia,
  unbindCallToggleMediaError,
  unbindCallCandidate,
} from "../../../socket/client/callSocket.socket";
import { useDispatch, useSelector } from "react-redux";
import { type AppDispatch, type RootState } from "../../../redux/store";
import { onEndCallAction } from "../../../redux/client/call.redux";
import { enqueueSnackbar } from "notistack";
import { useMediaStream } from "./sub-hooks/useMediaStream";
import { useScreenShare } from "./sub-hooks/useScreenShare";
import { useWebRTC } from "./sub-hooks/useWebRTC";
import { useCallSpeechToText } from "./sub-hooks/useSpeedToText";

export const useVideoCall = () => {
  // 1. Redux & Router Parameters
  const { conversationId } = useParams<{ conversationId: string }>();
  const dispatch = useDispatch<AppDispatch>();

  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const ortherUserId = useSelector(
    (state: RootState) => state.chat.userData?.userId,
  );

  const callId = useSelector((state: RootState) => state.call.callId);
  const isAccepted = useSelector(
    (state: RootState) => state.call.isAccepted,
  );
  const incomingCall = useSelector(
    (state: RootState) => state.call.incomingCall,
  );
  const activeCallId = callId || incomingCall.callId;

  // 2. Sub-hooks
  const media = useMediaStream();
  const screen = useScreenShare();
  const webrtc = useWebRTC({
    onConnectionFailed: () => {
      endCall("network_lost");
    }
  });

  const {
    startListening,
    stopListening,
    clearTranscript,
  } = useCallSpeechToText();

  // 3. UI States (Duration, FullScreen, Speaker)
  const [callDuration, setCallDuration] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const isCallModalOpen = useSelector(
    (state: RootState) => state.call.isCallModalOpen,
  );
  const activeCallType = isCallModalOpen.type || incomingCall.type || "video";

  // Giải phóng hoàn toàn phần cứng khi Cúp máy
  const closeUserMedia = () => {
    screen.closeScreenShare();
    media.closeLocalMedia();
    webrtc.closeWebRTC();
    setCallDuration(0);
    setIsFullScreen(false);
    clearTranscript();
  };

  const closeUserMediaRef = useRef(closeUserMedia);
  useEffect(() => {
    closeUserMediaRef.current = closeUserMedia;
  });

  const startCallSession = async (
    stream: MediaStream | null,
    targetCalleeId?: string,
  ) => {
    if (incomingCall?.offer) {
      await webrtc.answerCall({
        stream,
        incomingCall,
        conversationId,
        currentUserId: currentUser?._id,
      });
    } else {
      await webrtc.makeCall({
        localStream: stream || media.localStream,
        targetCalleeId,
        ortherUserId,
        conversationId,
        currentUserId: currentUser?._id,
        callType: activeCallType,
      });
    }
  };

  const endCall = async (endReason?: string) => {
    try {
      if (!activeCallId) return;

      stopListening();

      await dispatch(onEndCallAction({ callId: activeCallId, endReason }));

    } catch (error) {
      console.error("Lỗi trong quá trình kết thúc cuộc gọi:", error);
    } finally {
      closeUserMedia();
    }
  };

  // Bộ đếm thời gian cuộc gọi
  useEffect(() => {
    if (!isAccepted) return;
    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(interval);
      setCallDuration(0);
    };
  }, [isAccepted]);

  // Đăng ký các sự kiện socket lắng nghe từ đối phương dùng cho Caller
  useEffect(() => {
    const handleCallAnswer = async (payload: {
      answer: RTCSessionDescriptionInit;
      conversationId: string;
    }) => {
      try {
        if (!payload.answer || !webrtc.peerConnectionRef.current) return;
        const remoteDesc = new RTCSessionDescription(payload.answer);

        await webrtc.peerConnectionRef.current.setRemoteDescription(remoteDesc);

        console.log("Đã nhận answer từ đối phương");

        webrtc.setIsRemoteDescSet(true);
        await webrtc.flushQueuedCandidates();
      } catch (error) {
        console.error("Lỗi khi xử lý call:answer:", error);
      }
    };

    const handleCallCandidate = async (payload: {
      candidate: RTCIceCandidate;
      conversationId: string;
    }) => {
      if (payload?.candidate) {
        await webrtc.handleAddIceCandidate(payload.candidate);
      }
    };

    const handleCallOffline = (payload: { callId: string }) => {
      if (activeCallId === payload.callId) {
        closeUserMedia();
      }
      console.log("Đối phương offline");
    };

    const handleCallRinging = (payload: { callId: string }) => {
      if (activeCallId === payload.callId) {
        webrtc.setIsRinging(true);
      }
      console.log("Cuộc gọi đang đổ chuông");
    };

    const handleCallToggleMedia = (payload: {
      callId: string;
      userIdWhoToggled: string;
      mediaType: "audio" | "video" | "screen";
      enabled: boolean;
    }) => {
      if (
        activeCallId !== payload.callId ||
        payload.userIdWhoToggled === currentUser?._id
      ) {
        return;
      }

      if (payload.mediaType === "audio") {
        webrtc.setIsRemoteAudioMuted(!payload.enabled);
      } else if (payload.mediaType === "video") {
        webrtc.setIsRemoteVideoMuted(!payload.enabled);
      } else if (payload.mediaType === "screen") {
        screen.setIsRemoteScreenSharing(payload.enabled);
      }
    };

    const handleCallToggleMediaError = (payload: { message: string }) => {
      enqueueSnackbar(payload.message || "Cannot toggle media.", {
        variant: "error",
      });
      screen.restoreCameraTrack(webrtc.peerConnectionRef, media.localStreamRef);
    };

    const handleCallEndFromOpponent = async (payload: { callId: string }) => {
      if (activeCallId === payload.callId) {
        stopListening();
        closeUserMedia();
      }
    };

    bindCallEnd(handleCallEndFromOpponent);
    bindCallAnswer(handleCallAnswer);
    bindCallOffline(handleCallOffline);
    bindCallRinging(handleCallRinging);
    bindCallToggleMedia(handleCallToggleMedia);
    bindCallToggleMediaError(handleCallToggleMediaError);
    bindCallCandidate(handleCallCandidate);
    return () => {
      unbindCallAnswer(handleCallAnswer);
      unbindCallOffline(handleCallOffline);
      unbindCallRinging(handleCallRinging);
      unbindCallToggleMedia(handleCallToggleMedia);
      unbindCallToggleMediaError(handleCallToggleMediaError);
      unbindCallCandidate(handleCallCandidate);
      unbindCallEnd(handleCallEndFromOpponent);
    };
  }, [activeCallId, currentUser]);

  // Cảnh báo chống bấm nhầm F5 hoặc tắt tab khi đang trong cuộc gọi
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isAccepted) {
        e.preventDefault();
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isAccepted]);

  // Giải phóng media thiết bị khi component unmount
  useEffect(() => {
    return () => {
      closeUserMediaRef.current();
    };
  }, []);

  useEffect(() => {
    const handleCallReconnectOffer = async (payload: {
      conversationId: string;
      calleeId: string;
      callerId: string;
      offer: RTCSessionDescriptionInit;
    }) => {
      await webrtc.handleReceiveReconnect(payload);
    };

    const handleCallReconnectAnswer = async (payload: {
      conversationId: string;
      calleeId: string;
      callerId: string;
      answer: RTCSessionDescriptionInit;
    }) => {
      await webrtc.handleReceiveReconnectAnswer(payload)
    }

    bindCallReconnect(handleCallReconnectOffer);
    bindCallReconnectAnswer(handleCallReconnectAnswer)
    return () => {
      unbindCallReconnect(handleCallReconnectOffer);
      unbindCallReconnectAnswer(handleCallReconnectAnswer)
    }
  }, [])

  // auto bật/tắt ghi âm giọng nói theo trạng thái cuộc gọi, WebRTC connected và micro
  useEffect(() => {
    if (isAccepted && webrtc.isRemoteDescSet && webrtc.isPeerConnected && !media.isAudioMuted) {
      startListening(currentUser?.fullname || "User", activeCallId || null);
    } else {
      stopListening();
    }
  }, [
    isAccepted,
    webrtc.isRemoteDescSet,
    webrtc.isPeerConnected,
    media.isAudioMuted,
    currentUser?.fullname,
    activeCallId,
    startListening,
    stopListening,
  ]);


  return {
    ui: {
      isAudioMuted: media.isAudioMuted,
      isVideoStopped: media.isVideoStopped,
      isScreenSharing: screen.isScreenSharing,
      isRemoteScreenSharing: screen.isRemoteScreenSharing,
      isSharingScreen: screen.isScreenSharing || screen.isRemoteScreenSharing,
      isFullScreen,
      isRemoteVideoMuted: webrtc.isRemoteVideoMuted,
      isRemoteAudioMuted: webrtc.isRemoteAudioMuted,
      isAccepted,
      callDuration,
      isRinging: webrtc.isRinging,
      isReconnecting: webrtc.isReconnecting,
      connectionStatusText: webrtc.connectionStatusText,
    },
    data: {
      localStream: media.localStream,
      remoteStream: webrtc.remoteStream,
      callId,
    },
    refs: {
      localVideoRef: media.localVideoRef,
    },
    handler: {
      openUserMedia: media.openUserMedia,
      closeUserMedia,
      toggleAudio: () => {
        if (!activeCallId) return;
        media.toggleAudio(activeCallId, currentUser?._id);
      },
      toggleVideo: () => {
        if (!activeCallId) return;
        media.toggleVideo(activeCallId, currentUser?._id);
      },
      toggleShareScreen: () => {
        if (!activeCallId) return;
        screen.toggleShareScreen(
          webrtc.peerConnectionRef,
          media.localStreamRef,
          activeCallId,
          currentUser?._id,
        );
      },
      endCall,
      startCallSession,
      setIsScreenSharing: screen.setIsScreenSharing,
      setIsFullScreen,
      setIsRemoteVideoMuted: webrtc.setIsRemoteVideoMuted,
      setIsRemoteAudioMuted: webrtc.setIsRemoteAudioMuted,
    },
  };
};
