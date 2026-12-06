import { useEffect, useRef } from "react";
import { INPUT_STYLE } from "./catalogConfig";

function MediaUploadField({
  label,
  type,
  accept,
  file,
  previewUrl,
  onFileChange,
  onClearFile,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileInput = (event) => {
    const selectedFile = event.target.files?.[0] || null;
    if (selectedFile) {
      onFileChange(selectedFile, URL.createObjectURL(selectedFile), type);
    }
  };

  const handleRemoveSelected = () => {
    if (inputRef.current) inputRef.current.value = "";
    onClearFile(type);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold">{label}</span>
        {(file || previewUrl) && (
          <button
            type="button"
            onClick={handleRemoveSelected}
            className="cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold underline opacity-80 hover:opacity-100"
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
        className="w-full rounded-lg border px-3 py-2 text-xs file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-xs file:font-bold"
        style={INPUT_STYLE}
      />

      {file && (
        <p className="truncate text-[11px] font-semibold opacity-75">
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
              className="block h-40 w-full object-contain"
            />
          ) : (
            <img
              src={previewUrl}
              alt="Image preview"
              className="block h-40 w-full object-cover"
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
    />
  );

  return (
    <div
      className="space-y-4 rounded-xl border p-3.5"
      style={{
        borderColor: "var(--gk-border)",
        backgroundColor: "var(--gk-surface)",
      }}
    >
      {exclusiveMedia && (
        <fieldset className="flex flex-wrap gap-4 text-xs font-semibold">
          <legend className="mb-2 text-xs font-bold">Gallery media type</legend>
          {[
            ["image", "Photo"],
            ["video", "Video"],
          ].map(([value, label]) => (
            <label key={value} className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="gallery-media-type"
                value={value}
                checked={mediaType === value}
                onChange={() => onMediaTypeChange(value)}
              />
              {label}
            </label>
          ))}
          <p className="basis-full text-[11px] opacity-70">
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
