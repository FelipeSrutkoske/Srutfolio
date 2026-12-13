"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";

import { Link, usePathname } from "@/navigation";

export default function EditorialNav({
  isSubpage = false,
}: {
  isSubpage?: boolean;
}) {
  const t = useTranslations("nav");
  const en = useLocale() === "en";
  const pathname = usePathname();
  return (
    <header className={isSubpage ? "studio-nav inner-nav" : "studio-nav"}>
      <Link href="/" aria-label="Felipe Srutkoske" className="monogram">
        fs<span>.</span>
      </Link>
      <nav aria-label={en ? "Navigation" : "Navegação"}>
        <Link className="experience-link" href="/#production">
          {en ? "Experience" : "Experiência"}
        </Link>
        <Link href="/#works">{t("works")}</Link>
        <Link href="/#about">{en ? "About" : "Sobre"}</Link>
        <Link
          href={pathname}
          locale={en ? "pt" : "en"}
          hrefLang={en ? "pt" : "en"}
          aria-label={en ? "Português" : "English"}
        >
          {en ? "PT" : "EN"}
        </Link>
        <Link className="resume-pill" href="/#contact">
          {t("contact")} <ArrowUpRight size={15} />
        </Link>
      </nav>
    </header>
  );
}
