"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { skillPillars } from "@/data/skills";
import { pick } from "@/lib/localize";
import { Link } from "@/navigation";

export default function EngineeringProof({ locale }: { locale: string }) {
  const t = useTranslations("skills");
  const [activeTech, setActiveTech] = useState<string>(
    skillPillars[0].items[0].name
  );

  const allItems = skillPillars.flatMap((p) => p.items);
  const selectedItem =
    allItems.find((i) => i.name === activeTech) ?? allItems[0];

  return (
    <section
      id="skills"
      className="mx-auto max-w-container-max scroll-mt-16 px-4 py-14 md:px-8 md:py-20"
    >
      <div className="grid gap-5 border-b border-rule-strong pb-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
            <span className="text-mustard-deep">03</span> — {t("eyebrow")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl md:text-5xl">
            {t("heading")}
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-ink-muted md:col-span-5 md:text-base">
          {t("subheading")}
        </p>
      </div>

      {/* Interactive Proof Bar */}
      <div
        aria-live="polite"
        className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-rule-strong bg-paper-alt p-4 md:p-5"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-mustard px-2.5 py-0.5 font-mono text-xs font-bold text-ink">
              {selectedItem.name}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {pick(locale, selectedItem.context, selectedItem.contextEn)}
            </span>
          </div>
          <p className="text-sm text-ink">
            {pick(locale, selectedItem.note, selectedItem.noteEn)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase text-ink-muted">
            {t("appliedIn")}
          </span>
          {selectedItem.links.map((target) => (
            <Link
              key={`${selectedItem.name}-${target.href}`}
              href={target.href}
              className="border border-ink bg-ink px-3 py-1 font-mono text-xs font-bold uppercase text-paper transition-colors hover:bg-mustard hover:text-ink"
            >
              {pick(locale, target.label, target.labelEn)} ↗
            </Link>
          ))}
        </div>
      </div>

      {/* Compact 3-Row Interactive Chip Matrix */}
      <div className="mt-6 divide-y divide-rule border-y border-rule-strong">
        {skillPillars.map((pillar) => (
          <div
            key={pillar.id}
            className="grid gap-3 py-4 md:grid-cols-12 md:items-center md:gap-6 md:py-5"
          >
            <div className="md:col-span-4">
              <h3 className="font-display text-base font-bold text-ink sm:text-lg">
                {pick(locale, pillar.title, pillar.titleEn)}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                {pick(locale, pillar.subtitle, pillar.subtitleEn)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 md:col-span-8">
              {pillar.items.map((item) => {
                const isSelected = activeTech === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveTech(item.name)}
                    className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-all ${
                      isSelected
                        ? "border-ink bg-mustard font-bold text-ink shadow-[2px_2px_0px_#0E0E0D]"
                        : "border-rule-strong bg-paper text-ink hover:border-ink hover:bg-paper-alt"
                    }`}
                  >
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
