import Link from "next/link";
import { Landmark } from "lucide-react";
import { UserProfile } from "@/components/auth/user-profile";
import { ModeToggle } from "./ui/mode-toggle";

export function SiteHeader() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-background focus:text-foreground focus:border focus:rounded-md"
      >
        Skip to main content
      </a>
      <header
        className="sticky top-0 z-40 border-b border-border/80 bg-background/75 shadow-sm shadow-primary/[0.03] backdrop-blur-xl supports-[backdrop-filter]:bg-background/65"
        role="banner"
      >
        <nav
          className="container mx-auto flex h-16 items-center justify-between px-4"
          aria-label="Main navigation"
        >
          <Link
            href="/"
            className="group flex items-center gap-2.5"
            aria-label="BizTrack — Money manager — Go to homepage"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20 transition-transform duration-300 group-hover:scale-[1.03]"
              aria-hidden="true"
            >
              <Landmark className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight text-foreground">
              Biz<span className="text-primary">Track</span>
              <span className="font-sans font-medium text-primary">
                {" "}
                — Money manager
              </span>
            </span>
          </Link>

          <div
            className="flex items-center gap-3"
            role="group"
            aria-label="User actions"
          >
            <UserProfile />
            <ModeToggle />
          </div>
        </nav>
      </header>
    </>
  );
}
