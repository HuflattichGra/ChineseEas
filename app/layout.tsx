import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChineseEasy",
  description: "Mobile-first Chinese vocabulary learning with daily missions and spaced review.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
