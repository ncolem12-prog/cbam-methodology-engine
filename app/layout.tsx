import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "CBAM Ready: hydrogen and ammonia rules, with sources",
  description: "Ask how the EU CBAM counts embedded emissions for hydrogen and ammonia. Every answer is cited and traceable.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
