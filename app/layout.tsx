import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import NetworkBackground from "@/app/components/NetworkBackground";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PAAC Dashboard",
  description: "Knowledge dashboard for PAAC",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <NetworkBackground />
        {children}
      </body>
    </html>
  );
}
