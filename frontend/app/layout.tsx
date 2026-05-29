import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CareerFlow AI",
  description: "AI-assisted CV, job matching, and application tracker"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
