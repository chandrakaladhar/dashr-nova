import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DASHR Nova",
  description: "Research dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      <body>{children}</body>
    </html>
  );
}
