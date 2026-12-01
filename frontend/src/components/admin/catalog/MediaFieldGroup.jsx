import { useEffect, useRef } from "react";
import { INPUT_STYLE } from "./catalogConfig";

export default function MediaFieldGroup({
  label = "Image File",
  imageFile,
  previewUrl,
  onFileChange,
  onClearFile,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileInput(e) {
    const file = e.target.files?.[0] || null;
    if (!file) {
      onFileChange(null, "");
      return;
    }
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    onFileChange(file, URL.createObjectURL(file));
  }

  function handleRemoveSelected() {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    onClearFile();
  }

  return (
    <div
      className="rounded-xl border p-3.5 space-y-3"
      style={{
        borderColor: "var(--gk-border)",
        backgroundColor: "var(--gk-surface)",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold">{label}</span>
        {(imageFile || previewUrl) && (
          <button
            type="button"
            onClick={handleRemoveSelected}
            className="text-[11px] font-bold underline opacity-80 hover:opacity-100"
          >
            Remove
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/*"
        onChange={handleFileInput}
        className="w-full rounded-lg border px-3 py-2 text-xs file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-xs file:font-bold file:cursor-pointer"
        style={INPUT_STYLE}
      />

      {imageFile && (
        <p className="text-[11px] font-semibold opacity-75 truncate">
          {imageFile.name} ({Math.max(1, Math.round(imageFile.size / 1024))} KB)
        </p>
      )}

      {previewUrl && (
        <div
          className="rounded-lg border overflow-hidden"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-white)",
          }}
        >
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full h-40 object-cover"
          />
        </div>
      )}
    </div>
  );
}