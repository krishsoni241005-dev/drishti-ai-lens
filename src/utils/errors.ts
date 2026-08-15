/**
 * Central error mapping. Every message is written to be spoken aloud as well
 * as displayed, and always suggests an alternative action.
 */

export type FriendlyError = {
  title: string;
  message: string;
  /** Suggested next action, also spoken. */
  hint?: string;
};

export function cameraError(error: unknown): FriendlyError {
  const name = (error as { name?: string } | null)?.name ?? "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return {
      title: "Camera permission denied",
      message: "Drishti AI could not use the camera because permission was denied.",
      hint: "You can allow camera access in your browser settings, or use the Upload a photo button instead.",
    };
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return {
      title: "No camera found",
      message: "No usable camera was found on this device.",
      hint: "Use the Upload a photo button instead.",
    };
  }
  if (name === "NotReadableError") {
    return {
      title: "Camera busy",
      message: "The camera is being used by another app.",
      hint: "Close the other app and try again, or upload a photo instead.",
    };
  }
  return {
    title: "Camera unavailable",
    message: "The camera could not be started on this device.",
    hint: "Use the Upload a photo button instead.",
  };
}

export function aiError(error: unknown): FriendlyError {
  const message = error instanceof Error ? error.message : String(error ?? "");
  if (message.includes("429") || message.toLowerCase().includes("rate limit")) {
    return {
      title: "Too many requests",
      message: "Drishti AI is receiving too many requests right now.",
      hint: "Please wait about a minute and try again.",
    };
  }
  if (message.includes("402") || message.toLowerCase().includes("credit")) {
    return {
      title: "AI usage limit reached",
      message: "The AI service has run out of credits for this workspace.",
      hint: "Please add credits, then try again.",
    };
  }
  if (message.toLowerCase().includes("offline") || message.toLowerCase().includes("network")) {
    return {
      title: "No internet connection",
      message: "Drishti AI needs internet access to understand images.",
      hint: "Reconnect to the internet and try again. Your history and settings still work offline.",
    };
  }
  if (message.toLowerCase().includes("empty") || message.toLowerCase().includes("json")) {
    return {
      title: "Unclear AI response",
      message: "Drishti AI could not understand the response for this image.",
      hint: "Please capture the image again, holding the camera steady.",
    };
  }
  return {
    title: "Something went wrong",
    message: "Drishti AI could not complete this request.",
    hint: "Please try again. If it keeps failing, check your internet connection.",
  };
}

export function speakableError(error: FriendlyError): string {
  return [error.title + ".", error.message, error.hint].filter(Boolean).join(" ");
}
