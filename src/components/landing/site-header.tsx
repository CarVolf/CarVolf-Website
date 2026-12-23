import { Download, Menu } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { RollLabel } from "@/components/landing/motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const NAV = [
  { href: "#features", label: "Features" },
  { href: "#workflow", label: "How It Works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

/**
 * `appUrl`: where Garage Login goes (the dashboard app). `appDownload`: the Android app's link, or
 * null until one is published; the button then goes to the Download the App section.
 */
export function SiteHeader({ appUrl, appDownload }: { appUrl: string; appDownload: { href: string; target?: string; rel?: string } | null }) {
  const download = appDownload ?? { href: "#download" };
  return (
    // Floats over the hero video as a glass bar, and stays pinned while the page scrolls.
    <header className="fixed inset-x-0 top-0 z-30 px-2 pt-2 sm:px-5 sm:pt-4">
      <div className="glass relative mx-auto flex h-16 max-w-6xl items-center gap-3 rounded-[18px] px-3 sm:gap-6 shadow-elevation-flyout sm:px-5">
        <div aria-hidden className="scroll-progress pointer-events-none absolute inset-x-5 bottom-0 hidden h-px bg-ui-fg-interactive" />
        <a href="#top" aria-label="CarVolf Garage home" className="shrink-0 rounded-inner">
          <Logo eager variant="light" className="w-24 min-[360px]:w-28 sm:w-32" />
        </a>

        <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="group/nav rounded-control px-3 py-2 txt-compact-medium-plus text-ui-fg-subtle transition-colors duration-[120ms] ease-standard hover:text-ui-fg-base"
                >
                  <span className="draw-underline pb-0.5">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 lg:ml-0">
          <a href={appUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "transparent" }), "hidden sm:inline-flex")}>
            Garage Login<span className="sr-only"> (opens in a new tab)</span>
          </a>
          {/* Icon only where the bar is tight; below 400px it is in the menu instead. */}
          <a {...download} aria-label="Download App for Android" title="Download App for Android" className={cn(buttonVariants({ variant: "secondary" }), "hidden px-3 min-[400px]:inline-flex")}>
            <Download aria-hidden />
            <span className="hidden md:inline lg:hidden xl:inline">Download App</span>
          </a>
          <a href="#contact" className={buttonVariants({ variant: "primary" })}>
            <RollLabel>Book a Demo</RollLabel>
          </a>

          {/* Phone and tablet menu: native disclosure, works without JS. */}
          <details className="group relative lg:hidden">
            <summary
              aria-label="Open menu"
              className={cn(buttonVariants({ variant: "secondary", size: "icon" }), "list-none [&::-webkit-details-marker]:hidden")}
            >
              <Menu aria-hidden />
            </summary>
            <nav
              aria-label="Main"
              className="absolute right-0 mt-3 w-56 rounded-[14px] hairline border-ui-border-base bg-ui-bg-subtle p-1.5 shadow-elevation-modal"
            >
              <ul>
                {NAV.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="flex h-10 items-center rounded-inner px-3 txt-compact-medium text-ui-fg-base hover:bg-ui-bg-base-hover">
                      {item.label}
                    </a>
                  </li>
                ))}
                <li className="sm:hidden">
                  <a {...download} className="flex h-10 items-center rounded-inner px-3 txt-compact-medium text-ui-fg-base hover:bg-ui-bg-base-hover">
                    Download App
                  </a>
                </li>
                <li className="sm:hidden">
                  <a href={appUrl} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center rounded-inner px-3 txt-compact-medium text-ui-fg-base hover:bg-ui-bg-base-hover">
                    Garage Login<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
