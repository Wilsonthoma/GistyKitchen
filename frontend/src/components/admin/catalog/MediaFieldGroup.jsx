import { useEffect } from "react";
import { INPUT_STYLE } from "./catalogConfig";

export default function MediaFieldGroup({
  uploadLabel = "Upload Image",
  urlLabel = "Or Image URL",
  imageUrl,
  imageFile,
  previewUrl,
  onFileChange,
  onUrlChange,
}) {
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
      onFileChange(null, imageUrl || "");
      return;
    }
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    onFileChange(file, URL.createObjectURL(file));
  }

  return (
    <div className="space-y-2 pt-1">
      <label className="block space-y-1">
        <span className="text-xs font-bold">{uploadLabel}</span>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          className="w-full rounded-lg border px-3 py-1.5 text-xs"
          style={INPUT_STYLE}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-xs font-bold">{urlLabel}</span>
        <input
          type="url"
          value={imageUrl || ""}
          onChange={(e) => {
            onUrlChange(e.target.value, !imageFile ? e.target.value : previewUrl);
          }}
          placeholder="https://..."
          className="w-full rounded-lg border px-3 py-2 text-sm"
          style={INPUT_STYLE}
        />
      </label>

      {previewUrl && (
        <div
          className="rounded-lg border p-2"
          style={{
            borderColor: "var(--gk-border)",
            backgroundColor: "var(--gk-surface)",
          }}
        >
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full h-36 object-cover rounded-md"
          />
        </div>
      )}
    </div>
  );
}
