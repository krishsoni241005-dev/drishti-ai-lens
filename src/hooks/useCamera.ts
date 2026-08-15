import { useCallback, useEffect, useRef, useState } from "react";

import { cameraError, speakableError, type FriendlyError } from "@/utils/errors";
import { captureFromVideo, type CompressedImage } from "@/utils/image";

export type CameraStatus = "idle" | "starting" | "ready" | "denied" | "error";

/**
 * Shared camera access for every vision feature. Handles rear-camera
 * preference, permission failures with speakable messages, and clean teardown.
 */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<FriendlyError | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus("idle");
  }, []);

  const start = useCallback(async () => {
    if (streamRef.current) return true;
    setStatus("starting");
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("unsupported");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setStatus("ready");
      return true;
    } catch (err) {
      const friendly = cameraError(err);
      setError(friendly);
      setStatus(
        err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "SecurityError")
          ? "denied"
          : "error",
      );
      return false;
    }
  }, []);

  /** Returns a compressed JPEG frame, or null when the camera is not ready. */
  const capture = useCallback(async (): Promise<CompressedImage | null> => {
    const video = videoRef.current;
    if (!video || status !== "ready" || video.videoWidth === 0) return null;
    return captureFromVideo(video);
  }, [status]);

  useEffect(() => () => stop(), [stop]);

  return {
    videoRef,
    status,
    error,
    errorSpeech: error ? speakableError(error) : "",
    start,
    stop,
    capture,
    ready: status === "ready",
  };
}
