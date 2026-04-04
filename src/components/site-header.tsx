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
        className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg"
        role="banner"
      >
        <nav
          className="container mx-auto px-4 h-16 flex justify-between items-center"
          aria-label="Main navigation"
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
            aria-label="BizTrack - Go to homepage"
          >
            <div
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground transition-transform group-hover:scale-105"
              aria-hidden="true"
            >
              <Landmark className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">
              Biz<span className="text-primary">Track</span>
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
