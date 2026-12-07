"use client";

import { useState } from "react";
import Image from "next/image";

import { Link } from "@/navigation";
import { pick } from "@/lib/localize";
import type { Project, ProjectMedia } from "@/data/projects";
import ProjectBlueprint from "@/components/project-blueprint";

interface ProjectVisualProps {
  projectId: Project["id"];
  media?: ProjectMedia[];
  locale: string;
  href?: string;
  architectureLabel: string;
  productLabel: string;
}

export default function ProjectVisual({
  projectId,
  media,
  locale,
  href,
  architectureLabel,
  productLabel,
}: ProjectVisualProps) {
  const [view, setView] = useState<"architecture" | "product">(media?.length ? "product" : "architecture");
  const [activeIndex, setActiveIndex] = useState(0);

  const hasMedia = Boolean(media && media.length > 0);
  const currentMedia = hasMedia ? media![activeIndex] ?? media![0] : null;

  const architectureView = href ? (
    <Link
      href={href}
      className="group block transition-transform duration-200 hover:-translate-y-0.5"
    >
      <ProjectBlueprint projectId={projectId} />
    </Link>
  ) : (
    <ProjectBlueprint projectId={projectId} />
  );

  if (!hasMedia || !currentMedia) {
    return architectureView;
  }

  const productFrame = (
    <div className="overflow-hidden border border-rule-strong bg-paper-alt">
      <div className="relative aspect-[16/10] w-full bg-paper">
        {currentMedia.type === "video" ? (
          <video
            src={currentMedia.src}
            poster={currentMedia.poster}
            autoPlay
            muted
            loop
            playsInline
            aria-label={pick(locale, currentMedia.alt, currentMedia.altEn)}
            className="h-full w-full object-cover"
          />
        ) : (
          <Image
            src={currentMedia.src}
            alt={pick(locale, currentMedia.alt, currentMedia.altEn)}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain"
          />
        )}
      </div>

      {(currentMedia.caption || currentMedia.captionEn) && (
        <p className="border-t border-rule px-3 py-2 font-mono text-[11px] text-ink-muted">
          {pick(
            locale,
            currentMedia.caption ?? "",
            currentMedia.captionEn ?? currentMedia.caption ?? ""
          )}
        </p>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between border border-b-0 border-rule-strong bg-paper px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={view === "architecture"}
            onClick={() => setView("architecture")}
            className={`px-2 py-0.5 transition-colors ${
              view === "architecture"
                ? "bg-ink font-bold text-paper"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {architectureLabel}
          </button>
          <button
            type="button"
            aria-pressed={view === "product"}
            onClick={() => setView("product")}
            className={`px-2 py-0.5 transition-colors ${
              view === "product"
                ? "bg-ink font-bold text-paper"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {productLabel}
          </button>
        </div>

        {view === "product" && media && media.length > 1 && (
          <div className="flex items-center gap-1">
            {media.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                aria-label={`${productLabel} ${idx + 1}`}
                aria-pressed={activeIndex === idx}
                onClick={() => setActiveIndex(idx)}
                className={`px-1.5 py-0.5 text-[10px] transition-colors ${
                  activeIndex === idx
                    ? "bg-mustard font-bold text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {view === "architecture" ? (
        architectureView
      ) : href ? (
        <Link
          href={href}
          className="group block transition-transform duration-200 hover:-translate-y-0.5"
        >
          {productFrame}
        </Link>
      ) : (
        productFrame
      )}
    </div>
  );
}
