
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TALKSTER — Every voice starts a connection",
  description:
    "A place to connect, share ideas, discover people and start conversations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
