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

function LinkShield() {
  return (
    <svg className="project-mark" viewBox="0 0 120 110" aria-hidden>
      <g
        className="shield-body"
        stroke="currentColor"
        strokeLinejoin="round"
        fill="none"
      >
        <path
          d="M60 8 L20 23 V55 C20 79 38 94 60 103 V8 Z"
          fill="#0d2233"
          stroke="none"
        />
        <path
          d="M60 8 L100 23 V55 C100 79 82 94 60 103 V8 Z"
          fill="#15374f"
          stroke="none"
        />
        <path
          className="shield-core"
          d="M60 17 L28 29 V54 C28 73 42 86 60 94 C78 86 92 73 92 54 V29 Z"
          fill="currentColor"
          stroke="none"
        />
        <path
          d="M60 8 L100 23 V55 C100 79 82 94 60 103 C38 94 20 79 20 55 V23 Z"
          strokeWidth="2"
        />
        <path
          className="shield-check-guide"
          d="M41 56 L54 69 L81 40"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="shield-check"
          d="M41 56 L54 69 L81 40"
          pathLength={100}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
              {slug === "vehigo" ? <Services /> : <LinkShield />}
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
