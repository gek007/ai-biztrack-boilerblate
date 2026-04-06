import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { attachment, transaction } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { upload } from "@/lib/storage";

// ---------------------------------------------------------------------------
// GET /api/attachments — list user's attachments (optionally by transactionId)
// ---------------------------------------------------------------------------

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const transactionId = url.searchParams.get("transactionId");

    const conditions = [eq(attachment.userId, session.user.id)];
    if (transactionId) {
      conditions.push(eq(attachment.transactionId, transactionId));
    }

    const rows = await db
      .select()
      .from(attachment)
      .where(and(...conditions));

    return Response.json(rows);
  } catch (error) {
    console.error("GET /api/attachments error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// POST /api/attachments — upload a file
// ---------------------------------------------------------------------------

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const transactionId = formData.get("transactionId");

    if (!file || !(file instanceof File)) {
      return Response.json({ error: "No file provided" }, { status: 400 });
    }

    let ownedTransactionId: string | null = null;
    if (typeof transactionId === "string" && transactionId.length > 0) {
      const [existingTransaction] = await db
        .select({ id: transaction.id })
        .from(transaction)
        .where(
          and(
            eq(transaction.id, transactionId),
            eq(transaction.userId, session.user.id)
          )
        )
        .limit(1);

      if (!existingTransaction) {
        return Response.json(
          { error: "Transaction not found" },
          { status: 404 }
        );
      }

      ownedTransactionId = existingTransaction.id;
    }

    // Read file into buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const originalFilename = file.name;
    const mimeType = file.type || "application/octet-stream";
    const size = buffer.length;

    // Generate a unique filename to avoid collisions
    const timestamp = Date.now();
    const safeName = originalFilename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filename = `${timestamp}-${safeName}`;

    // Upload via storage abstraction
    const result = await upload(buffer, filename, "attachments");

    // Save DB record
    const [created] = await db
      .insert(attachment)
      .values({
        userId: session.user.id,
        transactionId: ownedTransactionId,
        filename,
        originalFilename,
        mimeType,
        size,
        url: result.url,
        pathname: result.pathname,
      })
      .returning();

    return Response.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/attachments error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return Response.json({ error: message }, { status: 500 });
  }
}
