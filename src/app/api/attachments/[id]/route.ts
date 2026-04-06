import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { attachment } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { deleteFile } from "@/lib/storage";

// ---------------------------------------------------------------------------
// DELETE /api/attachments/[id]
// ---------------------------------------------------------------------------

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership
    const [existing] = await db
      .select()
      .from(attachment)
      .where(
        and(eq(attachment.id, id), eq(attachment.userId, session.user.id))
      )
      .limit(1);

    if (!existing) {
      return Response.json({ error: "Attachment not found" }, { status: 404 });
    }

    // Delete file from storage
    try {
      await deleteFile(existing.url);
    } catch (err) {
      console.error(`Failed to delete file from storage: ${existing.url}`, err);
    }

    // Delete DB record
    await db.delete(attachment).where(eq(attachment.id, id));

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/attachments/[id] error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
