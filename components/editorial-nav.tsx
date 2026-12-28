"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight, Globe, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Link, usePathname } from "@/navigation";

export default function EditorialNav() {
  const t = useTranslations("nav");
  const en = useLocale() === "en";
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const links = (
    <>
      <Link href="/#works">{t("works")}</Link>
      <Link href="/#production">{t("experience")}</Link>
      <Link href="/#about">{t("about")}</Link>
    </>
  );

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <header
      ref={header}
      className="site-header night"
      data-scrolled={scrolled || open}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <nav
        aria-label={t("label")}
        className="wrap site-nav"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) setOpen(false);
        }}
      >
        <Link href="/" aria-label="fs. Felipe Srutkoske" className="wordmark">
          fs<span>.</span>
        </Link>
        <div className="section-links">{links}</div>
        <Link
          className="locale-link"
          href={pathname}
          locale={en ? "pt" : "en"}
          hrefLang={en ? "pt" : "en"}
          aria-label={en ? "PT — Português" : "EN — English"}
        >
          <Globe size={16} aria-hidden />
          {en ? "PT" : "EN"}
        </Link>
        <Link className="action" href="/#contact">
          {t("contact")} <ArrowUpRight size={16} aria-hidden />
        </Link>
        <button
          ref={toggle}
          className="nav-toggle"
          type="button"
          aria-label={open ? t("close") : t("menu")}
          aria-expanded={open}
          aria-controls="mobile-links"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <div id="mobile-links" hidden={!open}>
          {links}
        </div>
      </nav>
    </header>
  );
}
