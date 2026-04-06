import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { businessProfile } from "@/lib/schema";
import { eq } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const upsertProfileSchema = z.object({
  businessName: z.string().min(1).max(255),
  businessType: z
    .enum(["sole_proprietor", "llc", "corporation", "partnership", "other"])
    .optional(),
  taxId: z.string().max(50).nullable().optional(),
  fiscalYearStartMonth: z.number().int().min(1).max(12).optional(),
  currency: z.string().min(1).max(10).optional(),
});

// ---------------------------------------------------------------------------
// GET /api/settings/profile
// ---------------------------------------------------------------------------

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [profile] = await db
      .select()
      .from(businessProfile)
      .where(eq(businessProfile.userId, session.user.id))
      .limit(1);

    return Response.json(profile ?? null);
  } catch (error) {
    console.error("GET /api/settings/profile error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// PUT /api/settings/profile — upsert business profile
// ---------------------------------------------------------------------------

export async function PUT(req: Request) {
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

    const parsed = upsertProfileSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const [upserted] = await db
      .insert(businessProfile)
      .values({
        userId: session.user.id,
        businessName: parsed.data.businessName,
        businessType: parsed.data.businessType ?? "sole_proprietor",
        taxId: parsed.data.taxId ?? null,
        fiscalYearStartMonth: parsed.data.fiscalYearStartMonth ?? 1,
        currency: parsed.data.currency ?? "USD",
      })
      .onConflictDoUpdate({
        target: businessProfile.userId,
        set: {
          businessName: parsed.data.businessName,
          businessType: parsed.data.businessType ?? "sole_proprietor",
          taxId: parsed.data.taxId ?? null,
          fiscalYearStartMonth: parsed.data.fiscalYearStartMonth ?? 1,
          currency: parsed.data.currency ?? "USD",
        },
      })
      .returning();

    return Response.json(upserted);
  } catch (error) {
    console.error("PUT /api/settings/profile error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
