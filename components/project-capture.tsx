"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Expand, GitMerge, X, ZoomIn, ZoomOut } from "lucide-react";

interface Capture {
  caption: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

interface CaptureProps {
  slug: string;
  title: string;
  captures: Capture[];
  children: ReactNode;
  links?: ReactNode;
  demo?: ReactNode;
}

export default function ProjectCapture({
  slug,
  title,
  captures,
  children,
  links,
  demo,
}: CaptureProps) {
  const t = useTranslations("works");
  const nav = useTranslations("nav");
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const capture = selected === null ? null : captures[selected];
  const phones = slug === "trackit";

  function select(index: number | null) {
    setZoom(false);
    setSelected(index);
  }

  function open(index = 0) {
    select(index);
    dialog.current?.showModal();
  }

  function tilt(event: PointerEvent<HTMLButtonElement>) {
    if (
      event.pointerType !== "mouse" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const el = event.currentTarget;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = (event.clientX - left) / width - 0.5;
    const y = (event.clientY - top) / height - 0.5;
    el.style.setProperty(
      "--tilt",
      `rotateX(${-y * 10}deg) rotateY(${x * 12}deg)`,
    );
  }

  return (
    <article id={slug} className={`showcase grid-12 ${slug}-art`}>
      <div className="work-description">
        {children}
        <div className="work-actions">
          {links}
          {demo && (
            <button
              type="button"
              className="text-link"
              onClick={() => open(captures.length)}
            >
              {t("tryMerge")} <GitMerge aria-hidden size={16} />
            </button>
          )}
          {!links && (
            <button type="button" className="text-link" onClick={() => open()}>
              {captures[0].caption} <Expand aria-hidden size={16} />
            </button>
          )}
        </div>
      </div>
      <button
        type="button"
        className="work-preview"
        aria-label={t("enlarge", { title })}
        onPointerMove={tilt}
        onPointerLeave={(event) =>
          event.currentTarget.style.removeProperty("--tilt")
        }
        onClick={(event) =>
          open(Number((event.target as HTMLElement).dataset.screen ?? 0))
        }
      >
        <span className={phones ? "phone-pair" : "desktop-screen"}>
          {(phones ? captures : captures.slice(0, 1)).map((screen, index) => (
            <Image
              key={screen.src}
              data-screen={index}
              src={screen.src}
              alt={screen.alt}
              width={screen.width}
              height={screen.height}
              unoptimized
            />
          ))}
        </span>
        <span className="zoom-icon">
          <Expand size={18} aria-hidden />
        </span>
      </button>
      <dialog
        ref={dialog}
        className="work-dialog"
        aria-label={t("screens", { title })}
        onClose={() => select(null)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div>
          <header>
            <strong>{title}</strong>
            {capture && (
              <button
                type="button"
                aria-pressed={zoom}
                aria-label={t("enlarge", { title })}
                onClick={() => setZoom(!zoom)}
              >
                {zoom ? <ZoomOut aria-hidden /> : <ZoomIn aria-hidden />}
              </button>
            )}
            <button
              type="button"
              aria-label={nav("close")}
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden />
            </button>
          </header>
          {(captures.length > 1 || demo) && (
            <div
              className="screen-choices"
              role="group"
              aria-label={t("screens", { title })}
            >
              {captures.map((screen, index) => (
                <button
                  key={screen.src}
                  type="button"
                  aria-pressed={selected === index}
                  onClick={() => select(index)}
                >
                  {screen.caption}
                </button>
              ))}
              {demo && (
                <button
                  type="button"
                  aria-pressed={selected === captures.length}
                  onClick={() => select(captures.length)}
                >
                  {t("tryMerge")}
                </button>
              )}
            </div>
          )}
          {capture ? (
            <div className="screen-viewport" data-zoom={zoom} key={capture.src}>
              <Image
                src={capture.src}
                alt={capture.alt}
                width={capture.width}
                height={capture.height}
                unoptimized
              />
            </div>
          ) : (
            selected !== null && <div className="ygg-terminal">{demo}</div>
          )}
        </div>
      </dialog>
    </article>
  );
}
