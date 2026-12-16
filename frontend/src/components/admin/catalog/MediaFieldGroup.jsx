import { useEffect, useRef } from "react";
import { INPUT_STYLE } from "./catalogConfig";
import {
  compressImage,
  validateVideoFile,
  MAX_VIDEO_MB,
} from "../../../utils/compressImage";

function MediaUploadField({
  label,
  type,
  accept,
  file,
  previewUrl,
  onFileChange,
  onClearFile,
  onLocalError,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileInput = async (event) => {
    const selectedFile = event.target.files?.[0] || null;
    if (!selectedFile) return;
    onLocalError?.("");

    if (type === "video") {
      const check = validateVideoFile(selectedFile);
      if (!check.ok) {
        onLocalError?.(check.message);
        if (inputRef.current) inputRef.current.value = "";
        return;
      }
      onFileChange(selectedFile, URL.createObjectURL(selectedFile), type);
      return;
    }

    const optimized = await compressImage(selectedFile);
    onFileChange(optimized, URL.createObjectURL(optimized), type);
  };

  const handleRemoveSelected = () => {
    if (inputRef.current) inputRef.current.value = "";
    onClearFile(type);
  };

  return (
    <div className="space-y-2 sm:space-y-2.5 min-w-0">
      <div className="flex items-center justify-between gap-2 min-w-0">
        <span className="text-[10px] sm:text-xs font-bold break-words">
          {label}
          {type === "video" && (
            <span className="ml-1 font-normal opacity-60">
              (max {MAX_VIDEO_MB} MB)
            </span>
          )}
        </span>
        {(file || previewUrl) && (
          <button
            type="button"
            onClick={handleRemoveSelected}
            className="cursor-pointer border-0 bg-transparent p-0 text-[10px] sm:text-[11px] font-bold underline opacity-80 hover:opacity-100 shrink-0"
          >
            Remove
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        aria-label={label}
        onChange={handleFileInput}
        className="w-full min-w-0 rounded-lg border px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs file:mr-2 sm:file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:px-2 sm:file:px-3 file:py-1 sm:file:py-1.5 file:text-[10px] sm:file:text-xs file:font-bold"
        style={INPUT_STYLE}
      />

      {file && (
        <p className="truncate text-[10px] sm:text-[11px] font-semibold opacity-75">
          {file.name} ({Math.max(1, Math.round(file.size / 1024))} KB)
        </p>
      )}

      {previewUrl && (
        <div
          className="overflow-hidden rounded-lg border"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          {type === "video" ? (
            <video
              src={previewUrl}
              controls
              muted
              playsInline
              preload="metadata"
              className="block h-32 sm:h-40 w-full object-contain"
            />
          ) : (
            <img
              src={previewUrl}
              alt="Image preview"
              className="block h-32 sm:h-40 w-full object-cover"
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function MediaFieldGroup({
  imageLabel = "Image File",
  imageFile,
  previewUrl,
  onFileChange,
  onClearFile,
  allowVideo = false,
  videoFile,
  videoPreviewUrl,
  exclusiveMedia = false,
  mediaType = "image",
  onMediaTypeChange,
  onLocalError,
}) {
  const imageField = (
    <MediaUploadField
      label={imageLabel}
      type="image"
      accept="image/png,image/jpeg,image/webp,image/gif"
      file={imageFile}
      previewUrl={previewUrl}
      onFileChange={onFileChange}
      onClearFile={onClearFile}
      onLocalError={onLocalError}
    />
  );
  const videoField = (
    <MediaUploadField
      label="Video File"
      type="video"
      accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
      file={videoFile}
      previewUrl={videoPreviewUrl}
      onFileChange={onFileChange}
      onClearFile={onClearFile}
      onLocalError={onLocalError}
    />
  );

  return (
    <div
      className="space-y-3 sm:space-y-4 rounded-xl border p-2.5 sm:p-3.5 min-w-0"
      style={{
        borderColor: "var(--gk-border)",
        backgroundColor: "var(--gk-surface)",
      }}
    >
      {exclusiveMedia && (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-[10px] sm:text-xs font-bold">
            Gallery media type
          </legend>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:gap-4 gap-2 text-[11px] sm:text-xs font-semibold min-w-0">
            {[
              ["image", "Photo"],
              ["video", "Video"],
            ].map(([value, label]) => (
              <label
                key={value}
                className="inline-flex cursor-pointer items-center gap-1.5 sm:gap-2 min-w-0"
              >
                <input
                  type="radio"
                  name="gallery-media-type"
                  value={value}
                  checked={mediaType === value}
                  onChange={() => onMediaTypeChange(value)}
                  className="shrink-0"
                />
                <span className="break-words">{label}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-[10px] sm:text-[11px] opacity-70 break-words">
            Each gallery entry can contain one photo or one video.
          </p>
        </fieldset>
      )}

      {exclusiveMedia
        ? mediaType === "video"
          ? videoField
          : imageField
        : imageField}
      {!exclusiveMedia && allowVideo && videoField}
    </div>
  );
}