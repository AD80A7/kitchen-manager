import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Sidebar, MobileNav } from "@/components/layout/Sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "厨房管家 - Kitchen Manager",
  description: "管理你的厨房用品、调料、食材和菜谱",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <TooltipProvider>
          <div className="flex min-h-full">
            <Sidebar />
            <main className="flex-1 md:pl-56 pb-16 md:pb-0">
              <div className="mx-auto max-w-7xl p-4 md:p-6">{children}</div>
            </main>
          </div>
          <MobileNav />
          <Toaster position="top-center" richColors duration={1500} />
        </TooltipProvider>
      </body>
    </html>
  );
}
