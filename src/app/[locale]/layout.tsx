import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { Link } from "@/i18n/navigation";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import "../globals.css";

const body = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});
const code = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-code", display: "swap" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: { default: t("title"), template: "%s · ClaudeCert Prep" },
    description: t("description"),
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: "ClaudeCert", statusBarStyle: "default" },
    alternates: { languages: { vi: "/vi", en: "/en" } },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#161513" },
  ],
};

// Set light/dark before first paint to avoid a flash.
const themeScript = `try{var m=localStorage.getItem("claudecert-mode");if(!m)m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.mode=m}catch(e){}`;

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("footer");

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${body.variable} ${code.variable} antialiased min-h-dvh flex flex-col`}>
        <NextIntlClientProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-border pb-[calc(3.75rem+env(safe-area-inset-bottom))] sm:pb-[env(safe-area-inset-bottom)]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-6 text-xs text-muted">
              <p className="mr-auto">{t("disclaimer")}</p>
              <Link href="/glossary" className="hover:text-fg">{t("glossary")}</Link>
              <Link href="/progress" className="hover:text-fg">{t("progress")}</Link>
            </div>
          </footer>
          <BottomNav />
          <ServiceWorker />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
