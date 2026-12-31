import type { Metadata } from "next";
import { Inter, Noto_Serif } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { DataProvider } from "@/data/provider";
import { OfflineHelper } from "@/ui/offline-helper";
import "@/ui/tokens.css";

const sans = Inter({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-sans" });
const serif = Noto_Serif({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-serif" });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  return { title: t("appName") };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={await getLocale()} className={`${sans.variable} ${serif.variable}`}>
      <body>
        <NextIntlClientProvider>
          <DataProvider>{children}</DataProvider>
        </NextIntlClientProvider>
        <OfflineHelper />
      </body>
    </html>
  );
}
