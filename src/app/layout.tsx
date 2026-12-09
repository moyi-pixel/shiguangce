import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import AmbientPlayer from "@/components/AmbientPlayer";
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
  title: "周年拾光册 · 把这一年写成带画的回忆",
  description: "回答 6 个小问题，AI 把你的这一年写成一本会发光的回忆册。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-dvh flex-col overflow-x-hidden bg-[#090d1b] text-stone-900">
        {children}
        <AmbientPlayer />
      </body>
    </html>
  );
}
