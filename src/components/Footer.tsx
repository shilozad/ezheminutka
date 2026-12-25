"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import type { Location } from "@/config/locations";
export function Footer({ location }: { location: Location }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>
            {location.address}
            <br />
            <a href={`tel:${location.phone.replace(/[^+\d]/g, "")}`}>{location.phone}</a>
            <br />
            <a href={`mailto:${location.email}`}>{location.email}</a>
          </p>
        </div>
        <nav aria-label="Разделы">
          <strong>Ежеминутка</strong>
          <Link href="/#tariffs">Тарифы</Link>
          <Link href="/gallery">Галерея</Link>
          <Link href="/booking">Бронирование</Link>
          <Link href="/contacts">Контакты</Link>
        </nav>
        <div>
          <Link href="/privacy">Политика обработки данных</Link>
          <p>© {new Date().getFullYear()} «Ежеминутка»</p>
        </div>
      </div>
    </footer>
  );
}
