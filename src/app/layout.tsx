import type { Metadata, Viewport } from "next";
import { Google_Sans_Code, Google_Sans_Flex } from "next/font/google";
import { RevealObserver } from "@/components/landing/reveal";
import { ScrollStart } from "@/components/landing/scroll-start";
import "./globals.css";

// Same faces as the dashboard (CarVolf/src/app/layout.tsx).
const googleSansFlex = Google_Sans_Flex({
  variable: "--font-google-sans-flex",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const googleSansCode = Google_Sans_Code({
  variable: "--font-google-sans-code",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

export const metadata: Metadata = {
  title: "CarVolf Garage · Garage Management Software for Car Service Garages",
  description:
    "Check-in, inspections, estimates, job sheets, QC, GST invoices, inventory and gate passes for car service garages in India.",
};

export const viewport: Viewport = {
  themeColor: "#121212",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`dark ${googleSansFlex.variable} ${googleSansCode.variable}`}>
      <body className="min-h-dvh">
        {children}
        <ScrollStart />
        <RevealObserver />
      </body>
    </html>
  );
}
