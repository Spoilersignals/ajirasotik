"use client";

import { useRef, useState } from "react";
import { UploadCloud, FileText, X } from "lucide-react";

interface FileUploadProps {
  label: string;
  helperText?: string;
  accept?: string;
  maxSizeMB?: number;
  value?: string;
  fileName?: string;
  fileType?: string;
  onChange: (dataUrl: string, fileName: string, fileType: string) => void;
  onClear?: () => void;
  round?: boolean;
}

export default function FileUpload({
  label,
  helperText,
  accept = ".pdf,.jpg,.jpeg,.png",
  maxSizeMB = 5,
  value,
  fileName,
  fileType,
  onChange,
  onClear,
  round = false,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const acceptedTypes = accept.split(",").map((t) => t.trim().toLowerCase());

  const isAccepted = (file: File) => {
    const ext = `.${file.name.split(".").pop()?.toLowerCase()}`;
    return acceptedTypes.some((t) => t === ext || (t.includes("/") && file.type === t) || (t.endsWith("/*") && file.type.startsWith(t.replace("/*", "/"))));
  };

  const processFile = (file: File) => {
    setError("");
    if (!isAccepted(file)) {
      setError(`Unsupported file type. Accepted: ${accept}`);
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File must be under ${maxSizeMB}MB`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string, file.name, file.type);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const isImage = (fileType || "").startsWith("image/") || /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName || "");

  if (value) {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <div className={`relative flex items-center gap-3 border border-gray-200 bg-gray-50 p-3 ${round ? "rounded-full" : "rounded-lg"}`}>
          {isImage ? (
            <img src={value} alt={fileName || "Preview"} className={`object-cover ${round ? "w-12 h-12 rounded-full" : "w-12 h-12 rounded-md"}`} />
          ) : (
            <div className="w-12 h-12 rounded-md bg-primary-50 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-primary-600" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{fileName || "File attached"}</p>
            <p className="text-xs text-green-600">Ready to upload</p>
          </div>
          <button
            type="button"
            onClick={() => { onClear?.(); setError(""); }}
            className="p-1.5 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 shrink-0"
            aria-label="Remove file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-1.5 border-2 border-dashed rounded-lg py-6 px-4 text-center cursor-pointer transition-colors ${
          dragging ? "border-primary-500 bg-primary-50" : "border-gray-300 hover:border-primary-400 hover:bg-gray-50"
        }`}
      >
        <UploadCloud className={`w-7 h-7 ${dragging ? "text-primary-600" : "text-gray-400"}`} />
        <p className="text-sm text-gray-600">
          <span className="text-primary-600 font-medium">Click to upload</span> or drag and drop
        </p>
        {helperText && <p className="text-xs text-gray-400">{helperText}</p>}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) processFile(file);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
