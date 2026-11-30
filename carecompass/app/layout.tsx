import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext"; // IMPORTANT
import AmbientBackground from "@/components/AmbientBackground";
import FloatingHealthChat from "@/components/FloatingHealthChat";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "CareCompass – AI Health Companion",
  description: "AI-powered non-diagnostic health insights platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased transition-colors`}
      >
        {/* ORDER MATTERS */}
        <AuthProvider>
          <ThemeProvider>
            <AmbientBackground />
            {children}
            <FloatingHealthChat />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}