import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { attachment, transaction } from "@/lib/schema";
import { eq, and } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const linkSchema = z.object({
  transactionId: z.string().uuid(),
});

// ---------------------------------------------------------------------------
// POST /api/attachments/[id]/link — link an orphan attachment to a transaction
// ---------------------------------------------------------------------------

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = linkSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Verify attachment belongs to user
    const [att] = await db
      .select()
      .from(attachment)
      .where(
        and(eq(attachment.id, id), eq(attachment.userId, session.user.id))
      )
      .limit(1);

    if (!att) {
      return Response.json({ error: "Attachment not found" }, { status: 404 });
    }

    // Verify transaction belongs to user
    const [tx] = await db
      .select()
      .from(transaction)
      .where(
        and(
          eq(transaction.id, parsed.data.transactionId),
          eq(transaction.userId, session.user.id)
        )
      )
      .limit(1);

    if (!tx) {
      return Response.json({ error: "Transaction not found" }, { status: 404 });
    }

    // Link attachment to transaction
    const [updated] = await db
      .update(attachment)
      .set({ transactionId: parsed.data.transactionId })
      .where(eq(attachment.id, id))
      .returning();

    return Response.json(updated);
  } catch (error) {
    console.error("POST /api/attachments/[id]/link error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
