import Image from "next/image";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Terminal,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import RobotStage from "@/components/webgl/robot-stage";
import LightField from "@/components/light-field";

const projects = [
  { title: "Ygg", slug: "ygg", thumbnail: "/projects/ygg-diff.webp" },
  { title: "Brokkr", slug: "brokkr", thumbnail: "/brokkr-ats.webp" },
  {
    title: "TrackIt",
    slug: "trackit",
    thumbnail: "/projects/trackit-deliveries.webp",
  },
];

export default async function HeroEditorial() {
  const t = await getTranslations("hero");
  const nav = await getTranslations("nav");
  const locale = await getLocale();

  return (
    <section id="bot" className="cover" aria-labelledby="name">
      <div className="cover-inner wrap grid-12">
        <div className="hero-copy">
          <p className="hero-role">
            <Terminal size={24} strokeWidth={2.5} aria-hidden />
            {locale === "en" ? profile.roleEn : profile.role}
          </p>
          <h1 id="name">
            <span>Felipe</span> <span className="surname">Srutkoske</span>
          </h1>
          <p className="hero-line">{t("line")}</p>
          <nav className="hero-links" aria-label={t("actions")}>
            <a className="action" href="#works">
              {t("projects")} <ArrowDown size={18} aria-hidden />
            </a>
            <a className="text-link" href={profile.resumePath}>
              {nav("cv")} <ArrowUpRight size={18} aria-hidden />
            </a>
          </nav>
        </div>
        <RobotStage />
        <LightField />
        <nav className="hero-index" aria-label={nav("works")}>
          {projects.map(({ title, slug, thumbnail }) => (
            <a key={slug} data-project={title} href={`#${slug}`}>
              <span className={`miniature ${slug}-art`} aria-hidden>
                {slug === "trackit" ? (
                  <>
                    <Image src={thumbnail} alt="" width={48} height={100} />
                    <Image
                      src="/projects/trackit-details.webp"
                      alt=""
                      width={48}
                      height={100}
                    />
                  </>
                ) : (
                  <Image src={thumbnail} alt="" fill sizes="128px" />
                )}
              </span>
              <strong>{title}</strong>
              <span className="index-detail">{t(slug)}</span>
              <ArrowDownRight size={18} aria-hidden />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
