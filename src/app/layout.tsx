import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./scene.css";

export const metadata: Metadata = {
  title: "Your Name — Personal Notebook & Portfolio",
  description:
    "A personal notebook and portfolio built with Next.js. Flip through the chapters to read about work, learning, tools and projects.",
  icons: { icon: "/favicon.svg" },
  manifest: "/manifest.json",
  openGraph: {
    title: "Your Name — Personal Notebook & Portfolio",
    description:
      "A personal notebook and portfolio built with Next.js. Flip through the chapters to read about work, learning, tools and projects.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fafbed",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="bg-background h-dvh w-screen overflow-hidden antialiased">
        {children}
      </body>
    </html>
  );
}
