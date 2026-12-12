import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kilnhouse — One Can. One Scroll. One Story.",
  description: "Kilnhouse is a fictional, scroll-driven craft brewery concept: six cans, one continuous digital story.",
  metadataBase: new URL("https://kilnhouse-one-can-story-2026.ivory-goby-5911.chatgpt.site"),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Kilnhouse — One Can. One Scroll. One Story.",
    description: "A fictional craft brewery concept built as a continuous interactive product story.",
    type: "website",
    images: [{ url: "/og-kilnhouse.png", width: 1200, height: 630, alt: "Kilnhouse craft beer concept" }],
  },
  twitter: { card: "summary_large_image", images: ["/og-kilnhouse.png"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#f2ece1", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
