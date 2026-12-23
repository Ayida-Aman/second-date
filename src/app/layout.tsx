import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Second Date — Your Friday RSVP",
  description: "A little date menu, made with love.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
