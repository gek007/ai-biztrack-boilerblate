import { Landmark } from "lucide-react";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/30" role="contentinfo">
      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary text-primary-foreground">
                <Landmark className="h-3.5 w-3.5" />
              </div>
              <span className="text-base font-bold tracking-tight">
                Biz<span className="text-primary">Track</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              The financial hub for small business owners. Track, organize, and
              report with confidence.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-x-16 gap-y-4 text-sm">
            <div className="space-y-2.5">
              <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">
                Product
              </h4>
              <ul className="space-y-1.5 text-muted-foreground">
                <li>
                  <span className="hover:text-foreground transition-colors cursor-default">
                    Dashboard
                  </span>
                </li>
                <li>
                  <span className="hover:text-foreground transition-colors cursor-default">
                    Transactions
                  </span>
                </li>
                <li>
                  <span className="hover:text-foreground transition-colors cursor-default">
                    Reports
                  </span>
                </li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">
                Legal
              </h4>
              <ul className="space-y-1.5 text-muted-foreground">
                <li>
                  <span className="hover:text-foreground transition-colors cursor-default">
                    Privacy
                  </span>
                </li>
                <li>
                  <span className="hover:text-foreground transition-colors cursor-default">
                    Terms
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t text-center">
          <p className="text-xs text-muted-foreground">
            &copy; {currentYear} BizTrack. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
