import { useState, useRef, useEffect } from "react";
import { enqueueSnackbar } from "notistack";
import callApi from "../../../../api/client/Call.api";
import {
  emitCallAnswer,
  emitCallOffer,
  emitCallReconnect,
  emitCallReconnectAnswer,
  emitIceCandidate,
} from "../../../../socket/client/callSocket.socket";
import type { incomingType } from "../../../../types/call/call.type";
import { consumePendingIceCandidates } from "../../../../helpers/client/iceCandidateBuffer.helper";

type typeMakeCall = {
  localStream: MediaStream | null;
  targetCalleeId?: string;
  ortherUserId?: string;
  conversationId?: string;
  currentUserId?: string;
  callType?: string;
}

type typeAnswerCall = {
  stream: MediaStream | null;
  incomingCall: incomingType;
  conversationId?: string;
  currentUserId?: string;
}

export const useWebRTC = (options?: { onConnectionFailed?: () => void }) => {
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isRinging, setIsRinging] = useState(false);
  const [isRemoteVideoMuted, setIsRemoteVideoMuted] = useState(false);
  const [isRemoteAudioMuted, setIsRemoteAudioMuted] = useState(false);
  const [isRemoteDescSet, setIsRemoteDescSet] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [connectionStatusText, setConnectionStatusText] = useState<
    string | null
  >(null);

  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const iceCandidateQueueRef = useRef<RTCIceCandidateInit[]>([]);
  const optionsRef = useRef(options); // Đảm bảo luôn lấy dữ liệu mới nhất tránh khi re-render rồi vẫn bị data cũ

  const handleIncomingTrack = (event: RTCTrackEvent) => {
    console.log("ontrack nhận track:", event.track.kind);

    if (!remoteStreamRef.current) {
      remoteStreamRef.current = new MediaStream();
    }

    const existingIds = new Set(
      remoteStreamRef.current.getTracks().map((t) => t.id),
    );
    if (event.track && !existingIds.has(event.track.id)) {
      remoteStreamRef.current.addTrack(event.track);
    }

    const updatedStream = new MediaStream(remoteStreamRef.current.getTracks());
    setRemoteStream(updatedStream);

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = updatedStream;
      remoteVideoRef.current
        .play()
        .catch((err) => console.warn("Chờ luồng dữ liệu ổn định:", err));
    }
  };

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const handleAddIceCandidate = async (candidate: RTCIceCandidateInit) => {
    const pc = peerConnectionRef.current;
    if (pc && pc.remoteDescription && pc.remoteDescription.type) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error("Lỗi khi thêm ICE candidate trực tiếp:", err);
      }
    } else {
      iceCandidateQueueRef.current.push(candidate);
    }
  };

  const flushQueuedCandidates = async () => {
    const pc = peerConnectionRef.current;
    if (!pc || iceCandidateQueueRef.current.length === 0) return;

    const queue = [...iceCandidateQueueRef.current];
    iceCandidateQueueRef.current = [];

    for (const cand of queue) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch (err) {
        console.error("Lỗi khi thêm queued ICE candidate:", err);
      }
    }
  };

  const makeCall = async ({
    localStream,
    targetCalleeId,
    ortherUserId,
    conversationId,
    currentUserId,
    callType,
  }: typeMakeCall) => {
    const activeStream = localStream;
    const calleeId = targetCalleeId || ortherUserId;

    if (!calleeId) {
      console.error("❌ Cannot find recipient ID (calleeId).");
      enqueueSnackbar(
        "Unable to initiate call: Missing recipient information.",
        { variant: "error" },
      );
      return;
    }

    if (!conversationId) {
      console.error("❌ Missing conversationId");
      return;
    }

    if (!currentUserId) {
      console.error(
        "❌ Cannot find sender ID (currentUserId).",
      );
      enqueueSnackbar("Unable to initiate call. Please try again", {
        variant: "error",
      });
      return;
    }

    try {
      const res = await callApi.onGetTurnCredentials();

      const configuration = { iceServers: res.data.data.iceServers };

      const pc = new RTCPeerConnection(configuration);
      peerConnectionRef.current = pc;

      if (activeStream && activeStream.getTracks().length > 0) {
        activeStream.getTracks().forEach((track) => {
          pc.addTrack(track, activeStream);
        });
      } else {
        pc.addTransceiver("audio", { direction: "recvonly" });
        if ((callType || "video") === "video") {
          pc.addTransceiver("video", { direction: "recvonly" });
        }
      }

      pc.ontrack = handleIncomingTrack;

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          console.log("candidate: ", event.candidate);
          emitIceCandidate(currentUserId, conversationId, event.candidate);
        }
      };

      pc.oniceconnectionstatechange = async () => {
        const state = pc.iceConnectionState;

        if (state === "disconnected") {
          setIsReconnecting(true);
          setConnectionStatusText(
            "Unstable connection. Attempting to reconnect...",
          );
        } else if (state === "failed") {
          setIsReconnecting(true);
          setConnectionStatusText(
            "Connection interrupted. Attempting to restore...",
          );

          try {
            if (pc.signalingState === "stable") {
              const offer = await pc.createOffer({ iceRestart: true });
              await pc.setLocalDescription(offer);
              emitCallReconnect({
                conversationId,
                calleeId,
                callerId: currentUserId,
                offer,
              })
            }
          } catch (err) {
            console.error("Lỗi khi thực hiện ICE Restart:", err);
          }
        } else if (state === "connected" || state === "completed") {
          setIsReconnecting(false);
          setConnectionStatusText(null);
          console.log("✅ [WebRTC] Kết nối mạng ổn định!");
        }
      };

      pc.onconnectionstatechange = () => {
        const connState = pc.connectionState;
        console.log(`[WebRTC Peer State]: ${connState}`);

        switch (connState) {
          case "connected":
            setIsReconnecting(false);
            setConnectionStatusText(null);
            break;

          case "failed":
            setIsReconnecting(false);
            enqueueSnackbar("The call was interrupted due to an attempt to transmit data over the network.", { variant: "error" });

            optionsRef.current?.onConnectionFailed?.();
            break;

          case "closed":
            closeWebRTC();
            break;
        }
      };


      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const dataSocket = {
        conversationId,
        callerId: currentUserId,
        calleeId,
        type: callType || "video",
        offer,
      };

      emitCallOffer(dataSocket);
    } catch (error) {
      console.error("Lỗi trong quá trình thiết lập cuộc gọi WebRTC:", error);
    }
  };

  const answerCall = async ({
    stream,
    incomingCall,
    conversationId,
    currentUserId,
  }: typeAnswerCall) => {
    if (!incomingCall?.offer || !incomingCall?.userData) {
      console.error("Không tìm thấy offer của cuộc gọi đến");
      return;
    }

    try {
      const res = await callApi.onGetTurnCredentials();

      const pc = new RTCPeerConnection({
        iceServers: res.data.data.iceServers,
      });
      peerConnectionRef.current = pc;

      if (stream && stream.getTracks().length > 0) {
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      } else {
        pc.addTransceiver("audio", { direction: "recvonly" });
        if (incomingCall.type === "video") {
          pc.addTransceiver("video", { direction: "recvonly" });
        }
      }

      pc.ontrack = handleIncomingTrack;

      const activeConversationId =
        incomingCall.conversationId || conversationId || "";

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          console.log("candidate: ", event.candidate);
          emitIceCandidate(
            currentUserId || "",
            activeConversationId,
            event.candidate,
          );
        }
      };

      pc.oniceconnectionstatechange = async () => {
        const state = pc.iceConnectionState;

        if (state === "disconnected") {
          setIsReconnecting(true);
          setConnectionStatusText(
            "Unstable connection. Attempting to reconnect...",
          );
        } else if (state === "failed") {
          setConnectionStatusText(
            "Connection interrupted. Attempting to restore...",
          );
          setIsReconnecting(true)

          try {
            if (pc.signalingState === "stable") {
              const offer = await pc.createOffer({ iceRestart: true });
              await pc.setLocalDescription(offer);

              emitCallReconnect({
                conversationId: activeConversationId,
                calleeId: incomingCall.callerId || "",
                callerId: currentUserId || "",
                offer,
              });
            }
          } catch (err) {
            console.error("Lỗi khi Callee thực hiện ICE Restart:", err);
          }
        } else if (state === "connected" || state === "completed") {
          setIsReconnecting(false);
          setConnectionStatusText(null);
          console.log("✅ [WebRTC Callee] Kết nối mạng ổn định!");
        }
      };

      pc.onconnectionstatechange = () => {
        const connState = pc.connectionState;
        console.log(`[WebRTC Peer State]: ${connState}`);

        switch (connState) {
          case "connected":
            setIsReconnecting(false);
            setConnectionStatusText(null);
            break;

          case "failed":
            setIsReconnecting(false);
            enqueueSnackbar("The call was interrupted due to an attempt to transmit data over the network.", { variant: "error" });

            optionsRef.current?.onConnectionFailed?.();
            break;

          case "closed":
            closeWebRTC();
            break;
        }
      };

      const remoteDesc = new RTCSessionDescription(incomingCall?.offer);

      await pc.setRemoteDescription(remoteDesc);

      const buffered = consumePendingIceCandidates(activeConversationId);
      if (buffered.length > 0) {
        iceCandidateQueueRef.current.push(...buffered);
      }

      setIsRemoteDescSet(true);
      await flushQueuedCandidates();

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      console.log("remoteStream: ", remoteStream);
      console.log("Đã có remoteStream chưa?", !!remoteStream);

      emitCallAnswer(activeConversationId, incomingCall.callerId || "", answer);
    } catch (error) {
      console.error("Lỗi trong quá trình trả lời cuộc gọi:", error);
    }
  };

  const closeWebRTC = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    iceCandidateQueueRef.current = [];
    remoteStreamRef.current = null;
    setRemoteStream(null);
    setIsRinging(false);
    setIsRemoteVideoMuted(false);
    setIsRemoteAudioMuted(false);
    setIsRemoteDescSet(false);
    setIsReconnecting(false);
    setConnectionStatusText(null);
    remoteVideoRef.current = null;
  };

  const handleReceiveReconnect = async (payload: { // callee phản hồi 
    conversationId: string;
    calleeId: string;
    callerId: string;
    offer: RTCSessionDescriptionInit;
  }) => {
    const pc = peerConnectionRef.current;

    if (!pc) return

    try {
      const { conversationId, calleeId, callerId, offer } = payload;

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      await flushQueuedCandidates();

      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer);

      emitCallReconnectAnswer({ conversationId, callerId, calleeId, answer })

    } catch (error) {
      console.error("Error handling reconnect offer:", error);
    }
  }

  const handleReceiveReconnectAnswer = async (payload: { // caller nhận
    conversationId: string;
    calleeId: string;
    callerId: string;
    answer: RTCSessionDescriptionInit;
  }) => {
    const pc = peerConnectionRef.current;

    if (!pc) return;

    try {

      await pc.setRemoteDescription(new RTCSessionDescription(payload.answer));
      await flushQueuedCandidates();

    } catch (err) {
      console.error("Lỗi khi nạp Reconnect Answer ở phía Caller:", err);
    }
  };

  // Tự động đóng WebRTC khi unmount
  useEffect(() => {
    return () => {
      closeWebRTC();
    };
  }, []);

  return {
    remoteStream,
    setRemoteStream,
    isRinging,
    setIsRinging,
    isRemoteVideoMuted,
    setIsRemoteVideoMuted,
    isRemoteAudioMuted,
    setIsRemoteAudioMuted,
    isRemoteDescSet,
    setIsRemoteDescSet,
    isReconnecting,
    setIsReconnecting,
    connectionStatusText,
    setConnectionStatusText,
    remoteVideoRef,
    peerConnectionRef,
    makeCall,
    answerCall,
    closeWebRTC,
    handleReceiveReconnect,
    handleReceiveReconnectAnswer,
    handleAddIceCandidate,
    flushQueuedCandidates,
  };
};
