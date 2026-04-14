import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/biztrack/app-header";
import { AppSidebar } from "@/components/biztrack/app-sidebar";
import { auth } from "@/lib/auth";

/**
 * Layout for authenticated app pages (dashboard, transactions, etc.).
 *
 * Checks the session server-side and redirects unauthenticated users to login.
 * Renders the app header (with mobile hamburger) and the fixed sidebar on desktop.
 *
 * NOTE: The root layout renders SiteHeader and SiteFooter for public pages.
 * When migrating fully, move SiteHeader/SiteFooter into a (public) route group
 * so they do not render alongside this app layout.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="relative min-h-screen bg-background">
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-mesh-hero opacity-50 dark:opacity-40"
        aria-hidden="true"
      />
      <AppHeader user={session.user} />
      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* Desktop sidebar -- hidden below lg breakpoint, shown via Sheet in AppHeader */}
        <AppSidebar className="hidden lg:flex" />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
