import type { Metadata } from "next";
import "./globals.css";
import { SubscriptionProvider } from "@/context/SubscriptionContext";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Nura Wellness Studio — 3D Yoga & Naturopathy Sanctuary",
  description:
    "A Calm Space to Heal, Move & Breathe. Interactive 3D Yoga & Naturopathy platform for Nura Wellness Studio, Arumbakkam, Chennai — 105+ asanas, Pain Relief Assistant, and GPay UPI memberships.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-white text-[#2E3F3A]"
        suppressHydrationWarning
      >
        <SubscriptionProvider>
          <AppShell>{children}</AppShell>
        </SubscriptionProvider>
      </body>
    </html>
  );
}
