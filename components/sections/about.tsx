import Image from "next/image";
import { MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { education, languages } from "@/data/experience";
import { profile } from "@/data/profile";
import { pick } from "@/lib/localize";

export default async function About({ locale }: { locale: string }) {
  const t = await getTranslations("about");
  return (
    <section
      id="about"
      className="bio section wrap grid-12"
      aria-labelledby="about-heading"
    >
      <figure className="portrait">
        <Image
          src="/fotoPerfilOficial.webp"
          alt={profile.name}
          width={448}
          height={598}
          sizes="(max-width: 768px) 224px, (max-width: 1248px) 32vw, 384px"
        />
        <svg viewBox="-60 -60 120 120" aria-hidden>
          <path
            d="M0-58Q4-4 54 0Q4 4 0 58Q-4 4-54 0Q-4-4 0-58"
            fill="currentColor"
          />
        </svg>
        <figcaption>
          <MapPin size={16} aria-hidden />
          {pick(locale, profile.location, profile.locationEn)}
        </figcaption>
      </figure>
      <div>
        <h2 id="about-heading">{t("title")}</h2>
        <p>{t("intro", { institution: education.institution })}</p>
        <p>
          {t.rich("story", {
            ygg: (text) => <a href="#ygg">{text}</a>,
            bot: (text) => <a href="#bot">{text}</a>,
          })}
        </p>
        <ul>
          {languages.map((language) => (
            <li key={language.name}>
              {pick(locale, language.name, language.nameEn)} ·{" "}
              {pick(locale, language.level, language.levelEn).split(" — ")[0]}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
