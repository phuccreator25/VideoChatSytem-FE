import { enqueueSnackbar } from "notistack";
import { useState, useRef, useCallback, useEffect } from "react";
import type { SpeechTranscriptItem } from "../../../../types/call/call.type";
import { emitSpeedToText } from "../../../../socket/client/callSocket.socket";

const FAST_FAIL_THRESHOLD_MS = 300; //dưới 300ms quy về lỗi đột ngột
const MAX_FAST_FAILS = 5; // lỗi 5 lần -> dừng
const RESTART_DEBOUNCE_MS = 300; // thời gian chờ trước khi restart

const PERMANENT_ERRORS = new Set([
  "not-allowed",
  "service-not-allowed",
  "audio-capture",
]);

const RETRYABLE_ERRORS = new Set(["aborted", "no-speech", "network"]);

type SpeechRecognitionInstance = {
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  lang: string;
  onresult: ((event: any) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
}

const getSpeechRecognition = (): (new () => SpeechRecognitionInstance) | null =>
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;

export function useCallSpeechToText() {
  const [isListening, setIsListening] = useState<boolean>(false);

  const transcriptRef = useRef<SpeechTranscriptItem[]>([]);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const restartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearRestartTimer = useCallback(() => {
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
  }, []);

  const abortCurrentRecognition = useCallback(() => {
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      try {
        rec.abort();
      } catch {
        console.log('Failed to abort');
      }
    }
  }, []);

  const appendTranscript = useCallback( // xử lý transcript
    (callId: string, speakerName: string, text: string, timestamp: string) => {
      const lastItem = transcriptRef.current.at(-1);

      if (lastItem && lastItem.speaker === speakerName) {
        lastItem.text = `${lastItem.text}. ${text}`;
        lastItem.timestamp = timestamp;
      } else {
        transcriptRef.current.push({ speaker: speakerName, text, timestamp });
      }

      emitSpeedToText({ callId, speakerName, text, timestamp });
    },
    []
  );

  // 1. Bắt đầu ghi âm lời thoại
  const startListening = useCallback(
    (currentUserName: string, callId: string | null) => {
      if (!callId) {
        enqueueSnackbar("Cannot record call. Call not found.", { variant: "error" });
        return;
      }

      const SpeechRecognition = getSpeechRecognition();
      if (!SpeechRecognition) {
        enqueueSnackbar("Browser does not support Web Speech API", { variant: "error" });
        return;
      }

      if (recognitionRef.current) return;

      let sessionStartedAt = 0;
      let fastFailCount = 0;
      let lastError: string | null = null;

      const stopListeningPermanently = (reason: string) => {
        console.error(`Speech recognition stopped permanently: ${reason}`);
        clearRestartTimer();
        abortCurrentRecognition();
        setIsListening(false);
        enqueueSnackbar("Speech-to-text đã dừng do lỗi liên tục. Vui lòng kiểm tra microphone.", {
          variant: "warning",
        });
      };

      const createRecognitionInstance = () => {
        const recognition = new SpeechRecognition();

        recognition.continuous = false; // 1 lần nói -> onend không nghe liên tục
        recognition.interimResults = false; // kết quả cuối cùng
        recognition.maxAlternatives = 1; // 1 kết quả
        recognition.lang = "vi-VN"; // ngôn ngữ

        recognition.onresult = (event: any) => {
          lastError = null;
          fastFailCount = 0;
          const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const result = event.results[i];
            if (!result.isFinal) continue;

            const text = result[0]?.transcript?.trim();
            if (!text) continue;

            appendTranscript(callId, currentUserName, text, time);
          }
        };

        recognition.onerror = (err) => {
          lastError = err.error;
          if (PERMANENT_ERRORS.has(err.error)) {
            console.error("Speech Recognition permanent error:", err.error);
            stopListeningPermanently(`permanent error: ${err.error}`);
            return;
          }
          if (RETRYABLE_ERRORS.has(err.error)) {
            console.warn("Speech Recognition retryable error:", err.error);
            return;
          }
          console.error("Speech Recognition Error:", err);
        };

        recognition.onend = () => {
          if (!recognitionRef.current) return;

          const endTimeDuration = Date.now() - sessionStartedAt;
          const isFailure =
            endTimeDuration < FAST_FAIL_THRESHOLD_MS ||
            lastError === "aborted" ||
            lastError === "network";
          const failedReason = lastError;
          lastError = null;

          fastFailCount = isFailure ? fastFailCount + 1 : 0;

          if (fastFailCount >= MAX_FAST_FAILS) {
            stopListeningPermanently(
              `${fastFailCount} lần restart thất bại liên tiếp${failedReason ? ` (${failedReason})` : ` (<${FAST_FAIL_THRESHOLD_MS}ms)`}`
            );
            return;
          }

          const delayMs = isFailure ? 1000 : RESTART_DEBOUNCE_MS;

          restartTimeoutRef.current = setTimeout(() => {
            restartTimeoutRef.current = null;
            if (!recognitionRef.current) return;

            try {
              const nextRec = createRecognitionInstance();
              sessionStartedAt = Date.now();
              nextRec.start();
              recognitionRef.current = nextRec;
            } catch (e) {
              console.log("Create instance error", e);
              recognitionRef.current = null;
              setIsListening(false);
            }
          }, delayMs);
        };

        return recognition;
      };

      try {
        const rec = createRecognitionInstance();
        sessionStartedAt = Date.now();
        rec.start();
        recognitionRef.current = rec;
        setIsListening(true);
        console.log("🎙️ Bắt đầu ghi âm Speech-to-Text thành công!");
      } catch (e) {
        console.error("Lỗi khi khởi chạy SpeechRecognition:", e);
      }
    },
    [abortCurrentRecognition, appendTranscript, clearRestartTimer]
  );

  // 2. Dừng ghi âm khi kết thúc cuộc gọi & trả về transcript
  const stopListening = useCallback(() => {
    clearRestartTimer();
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      try {
        rec.abort();
      } catch (e) {
        console.log("Stop Error", e);
      }
    }
    setIsListening(false);
  }, [clearRestartTimer]);

  // 3. Cleanup khi unmount
  useEffect(() => {
    return () => {
      clearRestartTimer();
      abortCurrentRecognition();
    };
  }, [abortCurrentRecognition, clearRestartTimer]);

  const clearTranscript = useCallback(() => {
    transcriptRef.current = [];
  }, []);

  const getLatestTranscript = useCallback(() => {
    return transcriptRef.current;
  }, []);

  return {
    transcriptRef,
    getLatestTranscript,
    isListening,
    startListening,
    stopListening,
    clearTranscript,
  };
}