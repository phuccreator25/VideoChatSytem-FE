import { useState, useRef, useEffect } from "react";
import { enqueueSnackbar } from "notistack";
import { emitToggleMedia } from "../../../../socket/client/callSocket.socket";

export const useScreenShare = () => {
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRemoteScreenSharing, setIsRemoteScreenSharing] = useState(false);

  const screenStreamRef = useRef<MediaStream | null>(null);

  const startScreenSharing = async (
    peerConnectionRef: React.MutableRefObject<RTCPeerConnection | null>,
    localStreamRef: React.MutableRefObject<MediaStream | null>,
    callId: string,
    currentUserId?: string,
  ) => {
    try {
      if (!callId || !currentUserId) return;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        enqueueSnackbar("Browser does not support screen sharing", {
          variant: "error",
        });
        return;
      }

      const pc = peerConnectionRef.current;
      if (!pc) {
        enqueueSnackbar("No active call connection to share screen.", {
          variant: "warning",
        });
        return;
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { max: 1920, ideal: 1920 },
          height: { max: 1080, ideal: 1080 },
          frameRate: { max: 30, ideal: 30 },
        },
        audio: false,
      });
      const screenTrack = stream.getVideoTracks()[0];

      let videoSender = pc.getSenders().find((s) => s.track?.kind === "video");
      if (!videoSender) {
        videoSender = pc.getSenders().find((s) => s.track === null);
      }

      if (videoSender) {
        await videoSender.replaceTrack(screenTrack);
        setScreenStream(stream);
        screenStreamRef.current = stream;
        setIsScreenSharing(true);
        enqueueSnackbar("Screen sharing started", { variant: "info" });

        emitToggleMedia({
          callId,
          currentUserId,
          mediaType: "screen",
          enabled: true,
        });

        screenTrack.onended = async () => {
          await stopScreenSharing(
            peerConnectionRef,
            localStreamRef,
            callId,
            currentUserId,
          );
        };
      } else {
        enqueueSnackbar(
          "Video stream channel not found for screen sharing.",
          {
            variant: "error",
          },
        );
      }
    } catch (error: any) {
      if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
        console.error("Screen share error:", error);
        enqueueSnackbar("Unable to share screen.", { variant: "error" });
      }
    }
  };

  const restoreCameraTrack = async (
    peerConnectionRef: React.MutableRefObject<RTCPeerConnection | null>,
    localStreamRef: React.MutableRefObject<MediaStream | null>,
  ) => {
    const pc = peerConnectionRef.current;
    const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
    if (pc) {
      const videoSender = pc
        .getSenders()
        .find((s) => s.track?.kind === "video" || s.track === null);
      if (videoSender) {
        await videoSender.replaceTrack(cameraTrack || null);
      }
    }

    screenStreamRef.current = null;
    setScreenStream((prevStream) => {
      if (prevStream) {
        prevStream.getTracks().forEach((track) => {
          track.onended = null;
          track.stop();
        });
      }
      return null;
    });

    setIsScreenSharing(false);
    enqueueSnackbar("Screen sharing stopped", { variant: "info" });
    console.log("Đã dừng chia sẻ màn hình và khôi phục lại Camera.");
  };

  const stopScreenSharing = async (
    peerConnectionRef: React.MutableRefObject<RTCPeerConnection | null>,
    localStreamRef: React.MutableRefObject<MediaStream | null>,
    callId: string,
    currentUserId?: string,
  ) => {
    await restoreCameraTrack(peerConnectionRef, localStreamRef);
    if (callId && currentUserId) {
      emitToggleMedia({
        callId,
        currentUserId,
        mediaType: "screen",
        enabled: false,
      });
    }
  };

  const toggleShareScreen = async (
    peerConnectionRef: React.MutableRefObject<RTCPeerConnection | null>,
    localStreamRef: React.MutableRefObject<MediaStream | null>,
    callId: string,
    currentUserId?: string,
  ) => {
    if (isScreenSharing) {
      await stopScreenSharing(
        peerConnectionRef,
        localStreamRef,
        callId,
        currentUserId,
      );
    } else {
      if (isRemoteScreenSharing) {
        enqueueSnackbar(
          "The other party is sharing their screen. Plesae wait for them to stop sharing.",
          {
            variant: "error",
          },
        );
        return;
      }

      await startScreenSharing(
        peerConnectionRef,
        localStreamRef,
        callId,
        currentUserId,
      );
    }
  };

  const closeScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      screenStreamRef.current = null;
    }
    if (screenStream) {
      screenStream.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      setScreenStream(null);
    }
    setIsScreenSharing(false);
    setIsRemoteScreenSharing(false);
  };

  // Tự động giải phóng track chia sẻ màn hình khi unmount
  useEffect(() => {
    return () => {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => {
          track.onended = null;
          track.stop();
        });
        screenStreamRef.current = null;
      }
    };
  }, []);

  return {
    screenStream,
    setScreenStream,
    isScreenSharing,
    setIsScreenSharing,
    isRemoteScreenSharing,
    setIsRemoteScreenSharing,
    startScreenSharing,
    stopScreenSharing,
    restoreCameraTrack,
    toggleShareScreen,
    closeScreenShare,
  };
};
