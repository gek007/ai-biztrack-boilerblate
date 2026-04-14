"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, LogOut, User, Landmark } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { AppSidebar } from "@/components/biztrack/app-sidebar";

interface AppHeaderUser {
  name?: string | null | undefined;
  email?: string | null | undefined;
  image?: string | null | undefined;
}

interface AppHeaderProps {
  user: AppHeaderUser;
}

export function AppHeader({ user }: AppHeaderProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = useCallback(async () => {
    await signOut();
    router.replace("/");
    router.refresh();
  }, [router]);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  /**
   * Derives initials from user name or email for the avatar fallback.
   */
  function getInitials(): string {
    if (user.name) return user.name.charAt(0).toUpperCase();
    if (user.email) return user.email.charAt(0).toUpperCase();
    return "U";
  }

  return (
    <header
      className="sticky top-0 z-40 h-16 border-b border-border/80 bg-background/75 shadow-sm shadow-primary/[0.03] backdrop-blur-xl supports-[backdrop-filter]:bg-background/65"
      role="banner"
    >
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        {/* Left section: hamburger (mobile) + logo (mobile) */}
        <div className="flex items-center gap-3">
          {/* Mobile menu trigger -- hidden on lg+ where sidebar is always visible */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* BizTrack logo -- visible only on mobile since desktop sidebar has its own branding */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 lg:hidden"
            aria-label="BizTrack - Go to dashboard"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
              aria-hidden="true"
            >
              <Landmark className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight text-foreground">
              Biz<span className="text-primary">Track</span>
            </span>
          </Link>
        </div>

        {/* Right section: theme toggle + user menu */}
        <div
          className="flex items-center gap-3"
          role="group"
          aria-label="User actions"
        >
          <ModeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar
                className={cn(
                  "size-8 cursor-pointer transition-opacity hover:opacity-80"
                )}
              >
                <AvatarImage
                  src={user.image || ""}
                  alt={user.name || "User"}
                  referrerPolicy="no-referrer"
                />
                <AvatarFallback>{getInitials()}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {user.name || "User"}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile" className="flex items-center">
                  <User className="mr-2 h-4 w-4" />
                  Your Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSignOut}
                variant="destructive"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile sidebar in a slide-out sheet */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <AppSidebar
            className="h-full border-r-0"
            onNavigate={closeMobileMenu}
          />
        </SheetContent>
      </Sheet>
    </header>
  );
}
