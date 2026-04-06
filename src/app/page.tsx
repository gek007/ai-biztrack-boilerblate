import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  FileText,
  Landmark,
  Receipt,
  Search,
  Shield,
  TrendingUp,
  Upload,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-pattern" aria-hidden="true" />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, oklch(0.42 0.1 168 / 30%), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative container mx-auto px-4 pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border bg-background/60 backdrop-blur-sm text-sm animate-in fade-in slide-in-from-bottom-3 duration-700">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-muted-foreground">
              Your business finances, organized
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.1] animate-in fade-in slide-in-from-bottom-4 duration-700 stagger-1">
            Track every dollar.
            <br />
            <span className="text-gradient-brand">Own your numbers.</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-700 stagger-2">
            BizTrack gives small business owners one place to log income and
            expenses, attach receipts, view real-time dashboards, and generate
            tax-ready reports.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 animate-in fade-in slide-in-from-bottom-4 duration-700 stagger-3">
            <Button asChild size="lg" className="w-full sm:w-auto gap-2 glow-primary">
              <Link href="/register">
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </div>

        {/* Dashboard preview card */}
        <div className="mt-16 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-1000 stagger-4">
          <div className="rounded-xl border bg-card shadow-xl shadow-black/5 dark:shadow-black/20 overflow-hidden">
            <div className="border-b px-4 py-3 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-destructive/60" />
                <div className="w-3 h-3 rounded-full bg-warning/60" />
                <div className="w-3 h-3 rounded-full bg-primary/60" />
              </div>
              <span className="text-xs text-muted-foreground ml-2 font-mono">
                biztrack / dashboard
              </span>
            </div>
            <div className="p-6 md:p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatPreview label="Revenue" value="$24,580" trend="+12.5%" positive />
                <StatPreview label="Expenses" value="$8,420" trend="+3.2%" positive={false} />
                <StatPreview label="Net Profit" value="$16,160" trend="+18.7%" positive />
                <StatPreview label="Receipts" value="142" trend="This month" neutral />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 h-40 rounded-lg bg-muted/50 flex items-end px-4 pb-4 gap-2">
                  {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map(
                    (h, i) => (
                      <div key={i} className="flex-1 flex flex-col gap-1 items-center">
                        <div
                          className="w-full rounded-sm bg-primary/80"
                          style={{ height: `${h}%` }}
                        />
                      </div>
                    )
                  )}
                </div>
                <div className="h-40 rounded-lg bg-muted/50 flex items-center justify-center">
                  <div className="relative w-24 h-24">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        className="text-muted/60"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        strokeDasharray="180 251"
                        strokeLinecap="round"
                        className="text-primary"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        strokeDasharray="60 251"
                        strokeDashoffset="-180"
                        strokeLinecap="round"
                        className="text-chart-3"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatPreview({
  label,
  value,
  trend,
  positive,
  neutral,
}: {
  label: string;
  value: string;
  trend: string;
  positive?: boolean;
  neutral?: boolean;
}) {
  return (
    <div className="rounded-lg border bg-background p-4 space-y-1">
      <p className="text-xs text-muted-foreground font-medium">{label}</p>
      <p className="text-xl font-bold font-mono tracking-tight">{value}</p>
      <p
        className={`text-xs font-medium ${
          neutral
            ? "text-muted-foreground"
            : positive
              ? "text-primary"
              : "text-destructive"
        }`}
      >
        {trend}
      </p>
    </div>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: Receipt,
      title: "Transaction Tracking",
      description:
        "Log income and expenses in seconds with categories, tags, and tax status. Never lose track of a dollar.",
    },
    {
      icon: Upload,
      title: "Receipt & Invoice Attach",
      description:
        "Drag-and-drop receipts, invoices, and bank statements. Preview them inline without downloading.",
    },
    {
      icon: BarChart3,
      title: "Real-time Dashboards",
      description:
        "See net profit, expense breakdowns, and monthly trends at a glance. Know your numbers instantly.",
    },
    {
      icon: FileText,
      title: "Tax-ready Reports",
      description:
        "Export CSV, PDF, or Excel reports filtered by date, category, or tax year. Hand them straight to your accountant.",
    },
    {
      icon: Search,
      title: "Powerful Search & Filters",
      description:
        "Full-text search across all transactions. Filter by date, category, amount, tags, or type.",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description:
        "Your data is encrypted and never shared. GDPR-compliant with full account deletion support.",
    },
  ];

  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-14">
          <Badge variant="secondary" className="text-xs uppercase tracking-wider">
            Features
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Everything you need to stay on top
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Stop juggling spreadsheets, email attachments, and paper receipts.
            BizTrack puts it all in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group relative rounded-xl border bg-card p-6 transition-all hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20 hover:-translate-y-0.5"
            >
              <div className="mb-4 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Sign up in seconds",
      description:
        "Create your free account and set up your business profile with currency, tax year, and categories.",
      icon: Zap,
    },
    {
      number: "02",
      title: "Log transactions",
      description:
        "Add income or expenses with a quick form. Attach receipts, assign categories, and tag for easy filtering.",
      icon: Receipt,
    },
    {
      number: "03",
      title: "View your dashboard",
      description:
        "Watch your financial health in real-time with charts, summaries, and trend indicators.",
      icon: TrendingUp,
    },
    {
      number: "04",
      title: "Export for taxes",
      description:
        "Generate tax-ready reports in PDF, CSV, or Excel. Bundle everything your accountant needs in one click.",
      icon: FileText,
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-14">
          <Badge variant="secondary" className="text-xs uppercase tracking-wider">
            How it works
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            From receipt to report in minutes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {steps.map((step) => (
            <div key={step.number} className="relative text-center space-y-4">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl border-2 border-primary/20 bg-background">
                <step.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-mono text-primary font-semibold tracking-wider">
                  STEP {step.number}
                </span>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaSection() {
  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        <div className="relative max-w-3xl mx-auto rounded-2xl border bg-card overflow-hidden">
          {/* Decorative element */}
          <div
            className="absolute top-0 right-0 w-64 h-64 opacity-10 blur-2xl"
            style={{
              background:
                "radial-gradient(circle, oklch(0.42 0.1 168), transparent 70%)",
            }}
            aria-hidden="true"
          />

          <div className="relative p-8 md:p-12 text-center space-y-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary text-primary-foreground mb-2">
              <Landmark className="h-6 w-6" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Ready to take control of your finances?
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
              Join small business owners who use BizTrack to stay organized, save
              time at tax season, and always know where their money is going.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button asChild size="lg" className="w-full sm:w-auto gap-2">
                <Link href="/register">
                  Start tracking now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="lg"
                className="w-full sm:w-auto text-muted-foreground"
              >
                <Link href="/login">Already have an account?</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="flex-1">
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CtaSection />
    </div>
  );
}
