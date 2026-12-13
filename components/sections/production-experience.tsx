import { ArrowDownRight } from "lucide-react";
import {
  productionExperience as experience,
  education,
  languages,
} from "@/data/experience";
import { pick } from "@/lib/localize";

export default function ProductionExperience({ locale }: { locale: string }) {
  const en = locale === "en";
  return (
    <section id="production" className="skypass">
      <div className="skypass-intro">
        <p>{en ? "Professional experience" : "Experiência profissional"}</p>
        <h2>
          Skypass
          <br />
          System
        </h2>
        <p>{pick(locale, experience.role, experience.roleEn)}</p>
        <small>{pick(locale, experience.period, experience.periodEn)}</small>
      </div>
      <div className="skypass-work">
        <p className="skypass-lead">
          {en
            ? "I built and supported an ERP for several companies. I worked across PHP, Node.js and Angular, and was responsible for getting changes into production on Linux."
            : "Desenvolvi e mantive um ERP usado por várias empresas. Trabalhava com PHP, Node.js e Angular e também cuidava da publicação das mudanças nos servidores Linux."}
        </p>
        {experience.stories.map((story) => (
          <article key={story.id}>
            <h3>{pick(locale, story.title, story.titleEn)}</h3>
            <p>
              {pick(locale, story.context, story.contextEn)}{" "}
              {pick(locale, story.execution, story.executionEn)}
            </p>
            <p>{pick(locale, story.outcome, story.outcomeEn)}</p>
          </article>
        ))}
        <aside>
          <ArrowDownRight aria-hidden="true" />
          <div>
            <strong>
              {pick(locale, education.degree, education.degreeEn)}
            </strong>
            <p>
              {education.institution} ·{" "}
              {pick(locale, education.status, education.statusEn)}
            </p>
            <small>
              {languages
                .map(
                  (l) =>
                    pick(locale, l.name, l.nameEn) +
                    " · " +
                    pick(locale, l.level, l.levelEn).split(" — ")[0],
                )
                .join(" / ")}
            </small>
          </div>
        </aside>
      </div>
    </section>
  );
}
