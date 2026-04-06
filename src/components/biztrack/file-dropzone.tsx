"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export interface Attachment {
  id: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  url: string;
  pathname: string;
}

const ACCEPTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const MAX_BYTES = 25 * 1024 * 1024;

interface FileDropzoneProps {
  transactionId?: string;
  onUploadComplete?: (attachment: Attachment) => void;
  className?: string;
}

export function FileDropzone({
  transactionId,
  onUploadComplete,
  className,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [progress, setProgress] = React.useState<number | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const onUploadCompleteRef = React.useRef(onUploadComplete);
  React.useEffect(() => {
    onUploadCompleteRef.current = onUploadComplete;
  });

  const uploadFile = React.useCallback(
    (file: File) => {
      if (file.size > MAX_BYTES) {
        toast.error(`"${file.name}" exceeds the 25MB size limit.`);
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      if (transactionId) {
        formData.append("transactionId", transactionId);
      }

      const xhr = new XMLHttpRequest();
      setProgress(0);

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          setProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      xhr.addEventListener("load", () => {
        setProgress(null);
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const result = JSON.parse(xhr.responseText) as Attachment;
            onUploadCompleteRef.current?.(result);
            toast.success("File uploaded successfully.");
          } catch {
            toast.error("Upload succeeded but response was invalid.");
          }
        } else {
          let msg = "Upload failed.";
          try {
            const err = JSON.parse(xhr.responseText) as { error?: string };
            if (err.error) msg = err.error;
          } catch {
            // use default message
          }
          toast.error(msg);
        }
      });

      xhr.addEventListener("error", () => {
        setProgress(null);
        toast.error("Upload failed. Please try again.");
      });

      xhr.open("POST", "/api/attachments");
      xhr.send(formData);
    },
    [transactionId]
  );

  const handleFiles = React.useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      Array.from(files).forEach(uploadFile);
    },
    [uploadFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload files"
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/40"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleKeyDown}
      >
        <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm font-medium">Drop files here or click to upload</p>
        <p className="text-xs text-muted-foreground mt-1">
          Images, PDFs, spreadsheets, documents — up to 25MB
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_MIME_TYPES.join(",")}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {progress !== null ? (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">
            Uploading... {progress}%
          </p>
          <Progress value={progress} />
        </div>
      ) : null}
    </div>
  );
}
