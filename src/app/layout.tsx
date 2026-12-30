import type { Metadata } from "next";
import { Inter, Noto_Serif } from "next/font/google";
import type { ReactNode } from "react";
import "@/ui/tokens.css";

const sans = Inter({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-sans" });
const serif = Noto_Serif({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-serif" });

export const metadata: Metadata = { title: "Китоби ман" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tg" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
