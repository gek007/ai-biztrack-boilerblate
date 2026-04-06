"use client";

import { File } from "lucide-react";

import { cn } from "@/lib/utils";

interface FilePreviewProps {
  url: string;
  mimeType: string;
  filename: string;
  className?: string;
}

export function FilePreview({ url, mimeType, filename, className }: FilePreviewProps) {
  const ext = filename.split(".").pop()?.toUpperCase() ?? "FILE";

  return (
    <div
      className={cn(
        "relative w-20 h-20 rounded-lg border bg-muted overflow-hidden flex items-center justify-center",
        className
      )}
    >
      {mimeType.startsWith("image/") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={filename}
          className="w-full h-full object-cover"
        />
      ) : mimeType === "application/pdf" ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-1 p-2 text-center w-full h-full hover:bg-muted/80 transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          <File className="h-6 w-6 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground leading-tight font-medium">
            PDF
          </span>
        </a>
      ) : (
        <div className="flex flex-col items-center justify-center gap-1 p-2 text-center">
          <File className="h-6 w-6 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground leading-tight font-medium truncate max-w-full px-1">
            {ext}
          </span>
        </div>
      )}
    </div>
  );
}
