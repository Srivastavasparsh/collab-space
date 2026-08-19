import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar"; // Adjust the import path if needed

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sparsh Copilot | Portfolio & Workspace",
  description: "AI-enhanced professional portfolio and document workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-900 text-zinc-100 flex h-screen overflow-hidden`}>
        {/* The persistent Sidebar */}
        <Sidebar />

        {/* The dynamic page content (Editor, Projects, etc.) */}
        <main className="flex-1 h-screen overflow-y-auto">
          {children}
        </main>
      </body>
    </html>
  );
}