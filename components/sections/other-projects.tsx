import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getProjectBySlug } from "@/data/projects";
import { Link } from "@/navigation";

function Services() {
  return (
    <svg className="project-mark" viewBox="0 0 120 110" aria-hidden>
      <defs>
        <g id="service-layer" stroke="currentColor" strokeLinejoin="round">
          <path d="M10 31 60 56 110 31V39L60 65 10 39Z" fill="#411d4d" />
          <path d="M10 31 60 6 110 31 60 56Z" fill="#200f30" />
          <path
            d="M23 31 60 13 97 31 60 50Z"
            fill="currentColor"
            fillOpacity=".24"
          />
          <path d="M60 56V65 M65 57l7-3.5M76 51.5l7-3.5" strokeWidth="2" />
        </g>
      </defs>
      <use href="#service-layer" y="40" />
      <use href="#service-layer" y="20" />
      <use href="#service-layer" />
      <path d="M38 31 60 20 82 31 60 42Z" fill="currentColor" />
    </svg>
  );
}

function LinkScanner() {
  return (
    <svg className="project-mark" viewBox="0 0 120 110" aria-hidden>
      <g stroke="currentColor" fill="none">
        <path
          d="M8 32V15H25M95 15H112V32M112 78V95H95M25 95H8V78"
          strokeWidth="2"
        />
        <path
          d="M6 55Q60 -8 114 55Q60 118 6 55Z"
          fill="currentColor"
          fillOpacity=".12"
        />
        <circle cx="60" cy="55" r="39" strokeDasharray="1 6" />
        <circle cx="60" cy="55" r="25" />
        <g className="scanner-iris">
          <circle cx="60" cy="55" r="18" fill="currentColor" />
          <path
            d="M60 41 Q60 55 72 55 Q60 55 60 69 Q60 55 48 55 Q60 55 60 41"
            fill="var(--night)"
            stroke="none"
          />
        </g>
      </g>
    </svg>
  );
}

export default async function OtherProjects() {
  const t = await getTranslations("works");
  return (
    <section
      id="other"
      className="section wrap"
      aria-labelledby="other-heading"
    >
      <h2 id="other-heading">{t("other")}</h2>
      <div className="more-projects grid-12">
        {["vehigo", "look4"].map((slug) => {
          const project = getProjectBySlug(slug)!;
          return (
            <article key={slug} className={slug}>
              {slug === "vehigo" ? <Services /> : <LinkScanner />}
              <h3>
                <Link href={`/projects/${slug}`}>
                  {project.title} <ArrowUpRight aria-hidden />
                </Link>
              </h3>
              <p>{t(slug)}</p>
              <p className="stack-line">
                {project.stack
                  .filter((tech) => tech !== "TypeScript")
                  .slice(0, 4)
                  .join(" · ")}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
