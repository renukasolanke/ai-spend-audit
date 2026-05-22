import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StackAudit — Free AI Spend Audit for Startups | by Credex",
  description:
    "Find out if your team is overspending on AI tools. Free instant audit across Cursor, GitHub Copilot, Claude, ChatGPT, and more. No login required.",
  keywords: [
    "AI spend audit",
    "AI tool costs",
    "Cursor pricing",
    "ChatGPT costs",
    "Claude pricing",
    "startup AI tools",
    "reduce AI spend",
    "Credex",
  ],
  openGraph: {
    title: "StackAudit — Is your team overspending on AI tools?",
    description:
      "Free instant audit across Cursor, GitHub Copilot, Claude, ChatGPT & more. Average startup saves $340/mo.",
    type: "website",
    siteName: "StackAudit by Credex",
  },
  twitter: {
    card: "summary_large_image",
    title: "StackAudit — Free AI Spend Audit",
    description:
      "Find out if your team is overspending on AI tools. Free. No login required.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
