import { ArrowDownRight, Plus } from "lucide-react";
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
            ? "I worked on an ERP used by several companies. Some days I was building a service order screen. On others I was investigating why a client’s database or Linux server was behaving unexpectedly."
            : "Na Skypass, tive uma atuação generalista dentro do desenvolvimento e da manutenção de um ERP. Trabalhei em diferentes frentes, desde a criação de funcionalidades até a investigação de problemas em bancos de dados, APIs e servidores Linux."}
        </p>
        {experience.stories.map((story) => (
          <article key={story.id}>
            <h3>{pick(locale, story.title, story.titleEn)}</h3>
            <p>{pick(locale, story.outcome, story.outcomeEn)}</p>
            <details>
              <summary>
                {en ? "What I worked on" : "Minha participação"}{" "}
                <Plus size={16} />
              </summary>
              <p>{pick(locale, story.execution, story.executionEn)}</p>
              <small>{story.stack.join(" / ")}</small>
            </details>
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
