import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "US Iran War Cost Tracker",
  description: "Daily estimated US equipment and operational cost dashboard."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
