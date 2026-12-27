import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { NoticeRegions } from "@/components/templates/notice-regions";
import { ThemeProvider } from "@/components/templates/theme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { label } from "@/modules/company-config";
import { WebVitalsReporter } from "@/modules/metrics/ui";

import { HydrationMark } from "./hydration-mark";

import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-sans" });

export const metadata: Metadata = { title: { template: "%s · OneHub", default: "OneHub" } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={inter.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <TooltipProvider>{children}</TooltipProvider>
          <NoticeRegions label={label("Notifications")} />
          <HydrationMark />
          {/* Real people's LCP, INP and CLS, one batch per page load, for the company of the session (row 20a). */}
          <WebVitalsReporter />
        </ThemeProvider>
      </body>
    </html>
  );
}
