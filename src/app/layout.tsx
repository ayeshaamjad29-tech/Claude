import type { Metadata, Viewport } from "next";
import { jost, rozha } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  // Local development only for now; set NEXT_PUBLIC_SITE_URL once hosting exists.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "ShaadiVerse: wedding websites for South Asian weddings",
    template: "%s | ShaadiVerse",
  },
  description:
    "Create a wedding website for your Mehndi, Nikkah, Baraat and Walima, with guest RSVPs, in minutes.",
  applicationName: "ShaadiVerse",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jost.variable} ${rozha.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
