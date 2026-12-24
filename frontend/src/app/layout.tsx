import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chatmate | Your personal assistant",
  description: "A simple chat interface for your AI assistant.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
