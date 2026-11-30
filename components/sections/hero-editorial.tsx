"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowDownRight, ArrowUpRight } from "lucide-react";

import { profile } from "@/data/profile";

const HeroRobot3D = dynamic(
  () => import("@/components/webgl/hero-robot-3d"),
  {
    ssr: false,
    loading: () => <div className="h-full w-full" />,
  }
);

export default function HeroEditorial() {
  const t = useTranslations("hero");
  const [firstName, ...restName] = profile.name.split(" ");
  const lastName = restName.join(" ");

  const facts = [
    {
      index: "01",
      href: "#production",
      label: t("factProductionLabel"),
      value: t("factProductionValue"),
      colClass: "lg:col-span-3 sm:pr-5",
    },
    {
      index: "02",
      href: "#works",
      label: t("factSystemsLabel"),
      value: t("factSystemsValue"),
      colClass: "lg:col-span-4 sm:px-5",
    },
    {
      index: "03",
      href: "#works",
      label: t("factCasesLabel"),
      value: t("factCasesValue"),
      colClass: "lg:col-span-3 sm:pl-5 lg:pr-5",
    },
  ];

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-x-clip border-b border-rule-strong bg-paper">
      {/* Main Hero Grid — aligned to the global 1240px editorial spine */}
      <div className="mx-auto flex w-full max-w-container-max flex-1 items-center px-4 py-5 sm:py-8 md:px-8 lg:py-10">
        <div className="grid w-full items-center gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: Status eyebrow, monumental lockup, framed thesis, tactile CTAs */}
          <div className="relative z-10 min-w-0 lg:col-span-5">
            <div className="hero-enter">
              <span className="inline-flex max-w-full items-center gap-2.5 border border-rule-strong bg-paper-alt/90 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase leading-snug tracking-wider text-ink">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-mustard ring-4 ring-mustard/25"
                />
                <span className="sm:hidden">{t("statusShort")}</span>
                <span className="hidden sm:inline">{t("status")}</span>
              </span>
            </div>

            <h1 className="hero-enter hero-enter-delay-1 mt-4 font-display text-[2.55rem] font-bold leading-[0.94] tracking-[-0.04em] text-ink sm:mt-5 sm:text-6xl xl:text-[4.5rem]">
              <span className="block">{firstName}</span>
              <span className="block">
                {lastName}
                <span className="text-mustard-deep">.</span>
              </span>
            </h1>

            <p className="hero-enter hero-enter-delay-2 mt-4 max-w-xl font-display text-lg font-semibold leading-[1.25] tracking-[-0.018em] text-ink sm:mt-5 sm:text-[1.4rem]">
              {t("headline")}
            </p>

            <p className="hero-enter hero-enter-delay-2 mt-3.5 max-w-lg border-l-2 border-rule-strong pl-4 text-[15px] leading-relaxed text-ink-muted sm:mt-4 sm:text-base">
              {t("subcopy")}
            </p>

            {/* Primary CTAs + direct engineering profile links */}
            <div className="hero-enter hero-enter-delay-3 mt-6 space-y-3.5 sm:mt-8 sm:space-y-4">
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <a
                  href="#works"
                  className="editorial-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-ink bg-mustard px-2.5 py-2.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-paper sm:gap-2 sm:px-5 sm:py-3 sm:text-xs"
                >
                  {t("ctaPrimary")}
                  <ArrowDownRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                </a>

                <a
                  href={profile.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-ink bg-paper px-2.5 py-2.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink hover:bg-paper-alt sm:gap-2 sm:px-5 sm:py-3 sm:text-xs"
                >
                  {t("ctaSecondary")}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                </a>
              </div>

              <div className="flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link py-1 text-ink"
                >
                  GitHub ↗
                </a>
                <span aria-hidden="true" className="text-rule-strong">
                  ·
                </span>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link py-1 text-ink"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Blueprint Stage behind the untouched 3D MrBot */}
          <div className="relative h-[330px] w-full min-w-0 sm:h-[480px] lg:col-span-7 lg:-mr-6 lg:h-[min(68svh,600px)] xl:-mr-10">
            {/* Purely decorative studio & blueprint stage (never intercepts pointer events) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
            >
              <div className="hero-stage-backdrop absolute inset-0" />
              <div className="hero-stage-grid absolute inset-2 sm:inset-4" />

              {/* Subtle architectural registration marks */}
              <span className="absolute left-2 top-2 h-3 w-3 border-l border-t border-ink/35 sm:left-5 sm:top-5" />
              <span className="absolute right-2 top-2 h-3 w-3 border-r border-t border-ink/35 sm:right-5 sm:top-5" />
              <span className="absolute bottom-2 left-2 h-3 w-3 border-b border-l border-ink/35 sm:bottom-5 sm:left-5" />
              <span className="absolute bottom-2 right-2 h-3 w-3 border-b border-r border-ink/35 sm:bottom-5 sm:right-5" />

              {/* Ground horizon & studio plinth ring grounding MrBot's contact shadow */}
              <div className="absolute bottom-[18%] left-[12%] right-[12%] border-b border-dashed border-ink/15" />
              <div className="absolute bottom-[10%] left-1/2 h-14 w-[66%] -translate-x-1/2 rounded-[100%] border border-ink/10 bg-paper-deep/35" />

              {/* Discreet interactive HUD caption centered below the plinth */}
              <div className="absolute bottom-1.5 left-1/2 inline-flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-1.5 whitespace-nowrap border border-rule-strong bg-paper/90 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.05em] text-ink-muted backdrop-blur-sm sm:bottom-3 sm:gap-2 sm:px-2.5 sm:text-[10px] sm:tracking-wider">
                <span className="h-1.5 w-1.5 shrink-0 bg-mustard" />
                <span className="truncate">{t("botTag")}</span>
              </div>
            </div>

            {/* Untouched roaming 3D robot + dynamic speech bubble */}
            <div className="relative z-10 h-full w-full overflow-visible">
              <HeroRobot3D />
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Architectural "Engineering Ledger" Footer Strip */}
      <div className="border-t border-rule-strong bg-paper-alt/65">
        <div className="mx-auto max-w-container-max px-4 md:px-8">
          <div className="grid lg:grid-cols-12">
            <nav
              aria-label="Highlights"
              className="grid divide-y divide-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-10 lg:grid-cols-10"
            >
              {facts.map((fact) => (
                <a
                  key={fact.index}
                  href={fact.href}
                  className={`group block py-4 transition-colors hover:bg-paper/70 lg:py-5 ${fact.colClass}`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted transition-colors group-hover:text-mustard-deep">
                    <span className="flex items-center gap-2">
                      <span className="text-ink-subtle">{fact.index}</span>
                      <span aria-hidden="true" className="text-rule-strong">
                        /
                      </span>
                      <span>{fact.label}</span>
                    </span>
                    <ArrowDownRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 opacity-40 transition-all group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:opacity-100 motion-reduce:transform-none"
                    />
                  </div>
                  <p className="mt-1.5 text-sm leading-snug text-ink">
                    {fact.value}
                  </p>
                </a>
              ))}
            </nav>

            <div className="hidden items-center justify-end border-l border-rule py-5 pl-5 lg:col-span-2 lg:flex">
              <a
                href="#works"
                className="group inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-ink transition-colors hover:text-mustard-deep"
              >
                <span className="text-right leading-tight">{t("scrollCue")}</span>
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-ink bg-paper transition-colors group-hover:bg-mustard group-hover:text-ink">
                  <ArrowDown
                    aria-hidden="true"
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5 motion-reduce:transform-none"
                  />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
