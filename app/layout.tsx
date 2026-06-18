import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AuraFlow",
  description: "AI-powered AdTech platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-black text-gray-100 p-4">
        {children}
      </body>
    </html>
  );
}
