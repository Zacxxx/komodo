import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Komodo | Make books worth keeping",
    template: "%s | Komodo",
  },
  description: "An open, agent-native studio for writing, designing, and publishing books.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
