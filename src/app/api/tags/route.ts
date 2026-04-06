import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactionTag, transaction } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";

// ---------------------------------------------------------------------------
// GET /api/tags — list unique tags for the authenticated user (autocomplete)
// ---------------------------------------------------------------------------

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Select distinct tags from transactionTag where the parent transaction
    // belongs to the current user.
    const rows = await db
      .selectDistinct({ tag: transactionTag.tag })
      .from(transactionTag)
      .innerJoin(transaction, eq(transactionTag.transactionId, transaction.id))
      .where(eq(transaction.userId, session.user.id))
      .orderBy(sql`${transactionTag.tag} ASC`);

    return Response.json(rows.map((r) => r.tag));
  } catch (error) {
    console.error("GET /api/tags error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
