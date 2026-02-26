import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OKR System",
  description: "Track objectives and key results."
};

type RootLayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
