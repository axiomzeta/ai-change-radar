import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Change Radar — Weekly AI vendor change briefs for SMBs",
  description:
    "AI Change Radar watches the AI tools your business runs on and sends a concise weekly brief: what changed, whether it matters, and what to do next.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="shell">
          <header className="topbar">
            <div className="container topbar-row">
              <Link href="/" className="brand" aria-label="AI Change Radar home">
                <span className="brand-mark" aria-hidden="true">
                  <span className="brand-sweep" />
                </span>
                <span className="brand-name">
                  AI Change <em>Radar</em>
                </span>
              </Link>
              <nav className="topnav" aria-label="Main">
                <Link href="/sample">Sample brief</Link>
                <Link href="/#pricing">Pricing</Link>
                <Link href="/#coverage">Coverage</Link>
                <a href="https://azxai-navigator-wyea.onrender.com" target="_blank" rel="noreferrer">Navigator</a>
              </nav>
              <Link href="/onboarding" className="cta-button">
                Start tracking
              </Link>
            </div>
          </header>
          <main>{children}</main>
          <footer className="footer">
            <div className="container footer-row">
              <p>
                <strong>AI Change Radar</strong> — every AI vendor change that matters, once a week.
              </p>
              <p className="footer-note">
                By <a href="https://axiomzetainnovations.com" target="_blank" rel="noreferrer">Axiom Zeta Innovations</a>. Built on public vendor sources. Cancel anytime.
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
