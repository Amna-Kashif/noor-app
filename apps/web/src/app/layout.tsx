import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, Amiri_Quran } from "next/font/google";
import "./globals.css";

const display = Fraunces({ variable: "--font-display", subsets: ["latin"], axes: ["opsz"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });
const arabic = Amiri_Quran({ variable: "--font-arabic", subsets: ["arabic"], weight: "400" });

export const metadata: Metadata = {
  title: { default: "Noor — Your Islamic Companion", template: "%s · Noor" },
  description: "Prayer times, Quran, fasting, planner, tasbeeh and zakat — synced across web and mobile.",
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f9f4e7" }, { media: "(prefers-color-scheme: dark)", color: "#0a1424" }],
};

/** Applies the saved theme before first paint to avoid a light→dark flash. */
const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem('noor:theme')||'null');var t=s||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${arabic.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
