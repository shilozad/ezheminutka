"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  useEffect(() => {
    if (isAdmin) setOpen(false);
  }, [isAdmin]);
  const close = () => setOpen(false);
  const links = [
    ["О кафе", "/#about"],
    ["Тарифы", "/#tariffs"],
    ["Возможности", "/#occasions"],
    ["Галерея", "/gallery"],
    ["Новости", "/news"],
    ["Контакты", "/contacts"],
  ];
  if (isAdmin) return null;
  return (
    <header className="header">
      <div className="container header-inner">
        <div className="brand-cluster">
          <Logo />
        </div>
        <button
          className="menu-toggle"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className={open ? "nav open" : "nav"} aria-label="Основная навигация">
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={close}>
              {label}
            </Link>
          ))}
          <Link className="button button-small" href="/booking" onClick={close}>
            Забронировать
          </Link>
        </nav>
      </div>
    </header>
  );
}
