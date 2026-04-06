"use client";

import { DocumentLibrary } from "@/components/biztrack/document-library";

export default function DocumentsPage() {
  return (
    <div className="space-y-6 py-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Documents</h1>
        <p className="text-sm text-muted-foreground">
          All uploaded files and attachments
        </p>
      </div>
      <DocumentLibrary />
    </div>
  );
}
