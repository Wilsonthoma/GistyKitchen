// frontend/src/utils/compressImage.js

export const MAX_IMAGE_WIDTH = 1600;
export const IMAGE_QUALITY = 0.82;
export const MAX_VIDEO_MB = 25;

export async function compressImage(
  file,
  maxWidth = MAX_IMAGE_WIDTH,
  quality = IMAGE_QUALITY
) {
  if (!file || !file.type?.startsWith("image/")) return file;
  if (file.type === "image/gif") return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxWidth / bitmap.width);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    );
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

export function validateVideoFile(file, maxMb = MAX_VIDEO_MB) {
  if (!file) return { ok: true };
  if (!file.type?.startsWith("video/")) {
    return { ok: false, message: "Please choose a valid video file." };
  }
  if (file.size > maxMb * 1024 * 1024) {
    return {
      ok: false,
      message: `Video is too large (${Math.round(
        file.size / (1024 * 1024)
      )} MB). Maximum is ${maxMb} MB.`,
    };
  }
  return { ok: true };
}