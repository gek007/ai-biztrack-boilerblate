import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { category } from "@/lib/schema";
import { eq, or, isNull, asc } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(["income", "expense", "both"]),
  icon: z.string().max(50).optional(),
  color: z.string().max(20).optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

// ---------------------------------------------------------------------------
// GET /api/categories — list default + user categories
// ---------------------------------------------------------------------------

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await db
      .select()
      .from(category)
      .where(
        or(isNull(category.userId), eq(category.userId, session.user.id))
      )
      .orderBy(asc(category.sortOrder), asc(category.name));

    return Response.json(rows);
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// POST /api/categories — create custom category
// ---------------------------------------------------------------------------

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(category)
      .values({
        userId: session.user.id,
        name: parsed.data.name,
        type: parsed.data.type,
        icon: parsed.data.icon ?? null,
        color: parsed.data.color ?? null,
        sortOrder: parsed.data.sortOrder ?? 0,
        isDefault: false,
      })
      .returning();

    return Response.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
