import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { category } from "../src/lib/schema";
import { eq } from "drizzle-orm";

const connectionString = process.env.POSTGRES_URL;
if (!connectionString) {
  console.error("POSTGRES_URL environment variable is not set");
  process.exit(1);
}

const client = postgres(connectionString);
const db = drizzle(client);

interface SeedCategory {
  name: string;
  type: "income" | "expense" | "both";
  icon: string;
  color: string;
}

const defaultCategories: SeedCategory[] = [
  // Income categories
  { name: "Sales", type: "income", icon: "shopping-cart", color: "#22c55e" },
  {
    name: "Freelance/Consulting",
    type: "income",
    icon: "briefcase",
    color: "#3b82f6",
  },
  { name: "Interest", type: "income", icon: "percent", color: "#8b5cf6" },
  { name: "Dividends", type: "income", icon: "trending-up", color: "#06b6d4" },
  {
    name: "Rental Income",
    type: "income",
    icon: "home",
    color: "#f59e0b",
  },
  { name: "Refunds", type: "income", icon: "undo", color: "#64748b" },
  {
    name: "Other Income",
    type: "income",
    icon: "plus-circle",
    color: "#a3a3a3",
  },

  // Expense categories
  {
    name: "Office Supplies",
    type: "expense",
    icon: "paperclip",
    color: "#ef4444",
  },
  {
    name: "Software/Subscriptions",
    type: "expense",
    icon: "monitor",
    color: "#8b5cf6",
  },
  { name: "Travel", type: "expense", icon: "plane", color: "#3b82f6" },
  {
    name: "Meals/Entertainment",
    type: "expense",
    icon: "utensils",
    color: "#f97316",
  },
  { name: "Utilities", type: "expense", icon: "zap", color: "#eab308" },
  { name: "Rent/Lease", type: "expense", icon: "building", color: "#6366f1" },
  { name: "Insurance", type: "expense", icon: "shield", color: "#14b8a6" },
  {
    name: "Professional Services",
    type: "expense",
    icon: "users",
    color: "#ec4899",
  },
  {
    name: "Marketing/Advertising",
    type: "expense",
    icon: "megaphone",
    color: "#f43f5e",
  },
  {
    name: "Taxes/Licenses",
    type: "expense",
    icon: "file-text",
    color: "#78716c",
  },
  { name: "Equipment", type: "expense", icon: "wrench", color: "#0ea5e9" },
  { name: "Shipping", type: "expense", icon: "truck", color: "#84cc16" },
  {
    name: "Other Expense",
    type: "expense",
    icon: "minus-circle",
    color: "#a3a3a3",
  },
];

async function seed() {
  console.log("Seeding default categories...");

  // Check if default categories already exist (userId is null for system defaults)
  const existing = await db
    .select()
    .from(category)
    .where(eq(category.isDefault, true));

  if (existing.length > 0) {
    console.log(
      `Found ${existing.length} existing default categories. Skipping seed.`
    );
    await client.end();
    return;
  }

  const values = defaultCategories.map((cat, idx) => ({
    userId: null,
    name: cat.name,
    type: cat.type,
    icon: cat.icon,
    color: cat.color,
    isDefault: true,
    sortOrder: idx,
  }));

  await db.insert(category).values(values);

  console.log(`Inserted ${values.length} default categories.`);
  await client.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
