import "./globals.css";

export const metadata = {
  title: "Talkster",
  description: "Every voice starts a connection",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
