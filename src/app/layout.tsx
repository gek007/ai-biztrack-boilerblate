import { DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import type { Metadata } from "next";

const dmSans = DM_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "BizTrack — Business Income & Expense Tracker",
    template: "%s | BizTrack",
  },
  description:
    "Track income and expenses, attach receipts and invoices, view real-time dashboards, and generate tax-ready reports. The financial hub built for small business owners.",
  keywords: [
    "business expense tracker",
    "income tracker",
    "receipt management",
    "tax reports",
    "small business finance",
    "invoice management",
    "financial dashboard",
    "bookkeeping",
  ],
  authors: [{ name: "BizTrack" }],
  creator: "BizTrack",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "BizTrack",
    title: "BizTrack — Business Income & Expense Tracker",
    description:
      "Track income and expenses, attach receipts, view dashboards, and generate tax-ready reports for your small business.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BizTrack — Business Income & Expense Tracker",
    description:
      "Track income and expenses, attach receipts, view dashboards, and generate tax-ready reports for your small business.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// JSON-LD is a static constant derived from hardcoded values — safe for inline rendering
const jsonLdString = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "BizTrack",
  description:
    "Track income and expenses, attach receipts and invoices, view real-time dashboards, and generate tax-ready reports for your small business.",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString }}
        />
      </head>
      <body
        className={`${dmSans.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteHeader />
          <main id="main-content">{children}</main>
          <SiteFooter />
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
