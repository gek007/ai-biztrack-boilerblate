"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  File,
  FileSpreadsheet,
  FileText,
  Grid3x3,
  List,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Attachment {
  id: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  url: string;
  pathname: string;
  transactionId: string | null;
  createdAt: string;
}

type FileTypeFilter = "all" | "images" | "pdfs" | "documents" | "spreadsheets";
type ViewMode = "grid" | "list";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function matchesFileType(mimeType: string, filter: FileTypeFilter): boolean {
  if (filter === "all") return true;
  if (filter === "images") return mimeType.startsWith("image/");
  if (filter === "pdfs") return mimeType === "application/pdf";
  if (filter === "spreadsheets") {
    return [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/csv",
    ].includes(mimeType);
  }
  if (filter === "documents") {
    return [
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "application/rtf",
    ].includes(mimeType);
  }
  return true;
}

function FileTypeIcon({
  mimeType,
  className,
}: {
  mimeType: string;
  className?: string;
}) {
  if (mimeType === "application/pdf")
    return <FileText className={cn("text-red-500", className)} />;
  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    mimeType === "text/csv"
  )
    return <FileSpreadsheet className={cn("text-green-600", className)} />;
  return <File className={cn("text-blue-500", className)} />;
}

function FileThumbnail({ attachment }: { attachment: Attachment }) {
  if (attachment.mimeType.startsWith("image/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={attachment.url}
        alt={attachment.originalFilename}
        className="w-full h-full object-cover"
      />
    );
  }
  return (
    <FileTypeIcon mimeType={attachment.mimeType} className="h-8 w-8" />
  );
}

function DeleteButton({
  id,
  onDelete,
  iconOnly = false,
}: {
  id: string;
  onDelete: (id: string) => void;
  iconOnly?: boolean;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {iconOnly ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            aria-label="Delete file"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete document?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the file. This action cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => onDelete(id)}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DocumentLibrary() {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [fileType, setFileType] = useState<FileTypeFilter>("all");
  const [view, setView] = useState<ViewMode>("grid");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchAttachments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/attachments");
      if (!res.ok) throw new Error("Failed to load documents");
      const data: Attachment[] = await res.json();
      setAttachments(data);
    } catch {
      toast.error("Failed to load documents. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAttachments();
  }, [fetchAttachments]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/attachments/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setAttachments((prev) => prev.filter((a) => a.id !== id));
      toast.success("Document deleted.");
    } catch {
      toast.error("Failed to delete document. Please try again.");
    }
  }

  const filtered = attachments.filter((a) => {
    const matchesSearch = debouncedSearch
      ? a.originalFilename
          .toLowerCase()
          .includes(debouncedSearch.toLowerCase())
      : true;
    return matchesSearch && matchesFileType(a.mimeType, fileType);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative sm:max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={fileType}
          onValueChange={(v) => setFileType(v as FileTypeFilter)}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="File type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Files</SelectItem>
            <SelectItem value="images">Images</SelectItem>
            <SelectItem value="pdfs">PDFs</SelectItem>
            <SelectItem value="documents">Documents</SelectItem>
            <SelectItem value="spreadsheets">Spreadsheets</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1 sm:ml-auto">
          <Button
            variant={view === "grid" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("grid")}
            aria-label="Grid view"
          >
            <Grid3x3 className="h-4 w-4" />
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("list")}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {loading ? (
        view === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-3 space-y-2">
                  <Skeleton className="h-28 w-full rounded-md" />
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        )
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-semibold mb-1">No documents uploaded yet</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Upload receipts and files when creating or editing transactions.
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filtered.map((a) => (
            <Card key={a.id} className="overflow-hidden">
              <CardContent className="p-3 space-y-2">
                <div className="h-28 w-full rounded-md bg-muted flex items-center justify-center overflow-hidden">
                  <FileThumbnail attachment={a} />
                </div>
                <p
                  className="text-xs font-medium truncate"
                  title={a.originalFilename}
                >
                  {a.originalFilename}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(a.size)} · {formatDate(a.createdAt)}
                </p>
                <div className="flex gap-1.5 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 h-7 text-xs"
                    onClick={() => window.open(a.url, "_blank")}
                  >
                    <ExternalLink className="h-3 w-3 mr-1" />
                    Open
                  </Button>
                  <DeleteButton id={a.id} onDelete={handleDelete} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead>Transaction</TableHead>
                <TableHead className="w-[100px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-shrink-0 w-8 h-8 rounded bg-muted flex items-center justify-center overflow-hidden">
                        <FileThumbnail attachment={a} />
                      </div>
                      <span
                        className="text-sm font-medium max-w-[200px] truncate"
                        title={a.originalFilename}
                      >
                        {a.originalFilename}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatFileSize(a.size)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(a.createdAt)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground font-mono">
                    {a.transactionId
                      ? `${a.transactionId.slice(0, 8)}…`
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => window.open(a.url, "_blank")}
                        aria-label="Open file"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                      <DeleteButton
                        id={a.id}
                        onDelete={handleDelete}
                        iconOnly
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
