/**
 * Image utilities shared by every camera-based Drishti AI feature.
 * Flow: canvas resize (max ~1024px edge) -> JPEG compression -> base64,
 * before the image is sent to the secure Gemini 2.5 Flash server function.
 */

export const MAX_EDGE = 1024;
export const JPEG_QUALITY = 0.8;

export type CompressedImage = {
  /** Raw base64 (no data: prefix) — what the Gemini server function expects. */
  base64: string;
  /** Full data URL for optional on-screen preview. */
  dataUrl: string;
  mimeType: "image/jpeg";
  width: number;
  height: number;
};

function scaleTo(width: number, height: number, maxEdge = MAX_EDGE) {
  const longest = Math.max(width, height);
  if (longest <= maxEdge) return { width, height };
  const ratio = maxEdge / longest;
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) };
}

function drawToDataUrl(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
): CompressedImage {
  const { width, height } = scaleTo(sourceWidth, sourceHeight);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not process the image.");
  ctx.drawImage(source, 0, 0, width, height);
  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  return {
    base64: dataUrl.split(",")[1] ?? "",
    dataUrl,
    mimeType: "image/jpeg",
    width,
    height,
  };
}

/** Capture the current frame of a live <video> element. */
export function captureFromVideo(video: HTMLVideoElement): CompressedImage {
  const w = video.videoWidth || video.clientWidth;
  const h = video.videoHeight || video.clientHeight;
  if (!w || !h) throw new Error("The camera is not ready yet. Please wait a moment and try again.");
  return drawToDataUrl(video, w, h);
}

/** Fallback path: user picks a photo from their device. */
export function compressFile(file: File): Promise<CompressedImage> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        resolve(drawToDataUrl(img, img.naturalWidth, img.naturalHeight));
      } catch (error) {
        reject(error as Error);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be read as an image."));
    };
    img.src = url;
  });
}
