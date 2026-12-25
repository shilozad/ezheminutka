import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/config/site";
export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — тайм-кафе с ёжиками в Санкт-Петербурге`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
};
import { getCafeSettings } from "@/lib/cafe-settings";
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { location } = await getCafeSettings();
  return (
    <html lang="ru">
      <body>
        <a className="skip-link" href="#content">
          К содержанию
        </a>
        <Header />
        <main id="content">{children}</main>
        <Footer location={location} />
      </body>
    </html>
  );
}
