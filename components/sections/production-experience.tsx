import { CalendarDays, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { productionExperience as experience } from "@/data/experience";
import { pick } from "@/lib/localize";

export default async function ProductionExperience({
  locale,
}: {
  locale: string;
}) {
  const t = await getTranslations("production");

  return (
    <div className="experience-band">
      <section
        id="production"
        className="section wrap"
        aria-labelledby="experience-heading"
      >
        <h2 id="experience-heading">{t("title")}</h2>
        <div className="experience grid-12">
          <div className="employer">
            <h3>{experience.company}</h3>
            <p>{pick(locale, experience.role, experience.roleEn)}</p>
            <p className="stack-line">
              <CalendarDays size={17} aria-hidden />
              {pick(locale, experience.period, experience.periodEn)}
            </p>
            <p>{t("summary")}</p>
            <span className="editorial-mark experience-mark" aria-hidden="true">
              &gt;_
            </span>
          </div>
          <div className="deliveries">
            {experience.stories.map((story) => (
              <details key={story.id}>
                <summary>
                  <strong>{pick(locale, story.title, story.titleEn)}</strong>
                  <span>{pick(locale, story.outcome, story.outcomeEn)}</span>
                  <Plus size={22} aria-hidden />
                </summary>
                <div className="delivery-detail">
                  <p>{pick(locale, story.context, story.contextEn)}</p>
                  <p>{pick(locale, story.execution, story.executionEn)}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
