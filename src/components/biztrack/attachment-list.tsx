"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { FilePreview } from "./file-preview";
import { FileDropzone, type Attachment } from "./file-dropzone";

interface AttachmentListProps {
  transactionId: string;
  className?: string;
}

export function AttachmentList({ transactionId, className }: AttachmentListProps) {
  const [attachments, setAttachments] = React.useState<Attachment[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchAttachments = React.useCallback(async () => {
    try {
      const res = await fetch(
        `/api/attachments?transactionId=${transactionId}`
      );
      if (!res.ok) throw new Error();
      const data = (await res.json()) as Attachment[];
      setAttachments(data);
    } catch {
      toast.error("Failed to load attachments.");
    } finally {
      setLoading(false);
    }
  }, [transactionId]);

  React.useEffect(() => {
    fetchAttachments();
  }, [fetchAttachments]);

  const handleUploadComplete = (attachment: Attachment) => {
    setAttachments((prev) => [...prev, attachment]);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/attachments/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setAttachments((prev) => prev.filter((a) => a.id !== id));
      toast.success("Attachment deleted.");
    } catch {
      toast.error("Failed to delete attachment.");
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      <FileDropzone
        transactionId={transactionId}
        onUploadComplete={handleUploadComplete}
      />

      {loading ? (
        <div className="flex gap-3 flex-wrap">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="w-20 h-20 rounded-lg bg-muted animate-pulse"
            />
          ))}
        </div>
      ) : attachments.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-2">
          No attachments yet.
        </p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {attachments.map((att) => (
            <div key={att.id} className="relative group">
              <a
                href={att.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                <FilePreview
                  url={att.url}
                  mimeType={att.mimeType}
                  filename={att.originalFilename}
                />
              </a>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-5 w-5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Trash2 className="h-3 w-3" />
                    <span className="sr-only">Delete {att.originalFilename}</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete attachment?</AlertDialogTitle>
                    <AlertDialogDescription>
                      &ldquo;{att.originalFilename}&rdquo; will be permanently
                      deleted and cannot be recovered.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={() => handleDelete(att.id)}
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
