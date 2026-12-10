import type { Metadata, Viewport } from "next";
import { Amiri, Cinzel, Montserrat, Playfair_Display } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Header } from "@/components/Header";
import { SadaqahBanner } from "@/components/SadaqahBanner";
import { SocialLinks } from "@/components/SocialLinks";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const SHARE_DESCRIPTION =
  "Practise du'as, the athan and your prayer out loud, with one gentle tip at a time. Free for new Muslims, no account needed.";

export const metadata: Metadata = {
  metadataBase: new URL("https://ramadan-dua-coach.vercel.app"),
  title: "The Giving Well Du'a & Greetings Coach",
  description: SHARE_DESCRIPTION,
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/icon-192.png", type: "image/png", sizes: "192x192" }] },
  appleWebApp: { title: "Du'a Coach", capable: true, statusBarStyle: "default" },
  openGraph: {
    type: "website",
    siteName: "The Giving Well Du'a Coach",
    title: "The Giving Well Du'a Coach",
    description: SHARE_DESCRIPTION,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: "The Giving Well Du'a Coach", description: SHARE_DESCRIPTION },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a3324",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${montserrat.variable} ${playfair.variable} ${cinzel.variable} ${amiri.variable}`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-10 pt-4">
          {children}
          <SadaqahBanner />
        </main>
        <footer className="mx-auto w-full max-w-2xl space-y-1 px-4 pb-8 text-center text-xs text-espresso/80">
          <div className="gold-rule mb-4" aria-hidden />
          <p>Sources are listed on each card. Please review with a trusted teacher.</p>
          <p>
            <a
              href="https://www.thegivingwell.ca"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-forest underline underline-offset-2 hover:text-forest-deep"
            >
              www.thegivingwell.ca
            </a>
          </p>
          <SocialLinks />
          <p className="pt-1 font-brand text-[11px] tracking-wide text-espresso/80">Powered by Barakah Social Enterprise Inc.</p>
          <p className="space-x-3 pt-1">
            <Link href="/faq" className="underline underline-offset-2 hover:text-forest">
              FAQ
            </Link>
            <Link href="/privacy" className="underline underline-offset-2 hover:text-forest">
              Privacy
            </Link>
            <Link href="/terms" className="underline underline-offset-2 hover:text-forest">
              Terms
            </Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
