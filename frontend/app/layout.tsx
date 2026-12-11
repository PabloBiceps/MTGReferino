import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Table Judge",
  description: "Magic: The Gathering lifecounter + voice judge rulings",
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
