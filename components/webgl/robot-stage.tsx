"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Hand, MousePointer2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

const Robot = dynamic(() => import("./hero-robot-3d"), { ssr: false });

function Orbit() {
  return (
    <svg className="orbit" viewBox="0 0 560 540" aria-hidden>
      <defs>
        <linearGradient id="orbit-light" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#e4c2ff" />
          <stop offset=".46" stopColor="#c7a6ff" stopOpacity=".24" />
          <stop offset="1" stopColor="#bdffff" />
        </linearGradient>
      </defs>
      <g transform="rotate(-31 280 270)" fill="none" stroke="url(#orbit-light)">
        <ellipse cx="280" cy="270" rx="307" ry="111" />
        <ellipse
          className="comet"
          cx="280"
          cy="270"
          rx="307"
          ry="111"
          pathLength="100"
        />
      </g>
    </svg>
  );
}

export default function RobotStage() {
  const t = useTranslations("hero");
  const [original, setOriginal] = useState(false);
  const [mode, setMode] = useState<"static" | "poster" | "loading" | "active">(
    "poster",
  );
  const poster = useRef<HTMLButtonElement>(null);
  const pointer = useRef<PointerEvent | null>(null);
  const interacted = useRef(false);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const legacy =
      new URLSearchParams(location.search).get("bot") === "original";
    const update = () => {
      setOriginal(legacy);
      setMode(query.matches ? "static" : legacy ? "active" : "poster");
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Render the poster immediately. Load Three.js on pointer or keyboard intent.
  useEffect(() => {
    if (mode === "static" || mode === "active") return;
    const activate = () => setMode("loading");
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointer.current = event;
      activate();
    }
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("keydown", activate, { once: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", activate);
    };
  }, [mode]);

  const onReady = useCallback((container: HTMLElement | null) => {
    pointer.current = null;
    if (!container) {
      setMode("static");
      return;
    }
    setMode("active");
    if (poster.current === document.activeElement)
      container.focus({ preventScroll: true });
    if (interacted.current) container.click();
    interacted.current = false;
  }, []);

  return (
    <figure className="hero-bot">
      <div className="robot-stage">
        <Orbit />
        <Image
          className="bot-poster"
          src={original ? "/robot-studio.webp" : "/mr-bot.webp"}
          alt={t("bot")}
          fill
          unoptimized
          preload
        />
        {(mode === "poster" || mode === "loading") && (
          <button
            type="button"
            ref={poster}
            className="bot-activate"
            aria-label={t("touch")}
            onClick={() => {
              interacted.current = true;
              setMode("loading");
            }}
          />
        )}
        {(mode === "loading" || mode === "active") && (
          <Robot
            original={original}
            onReady={onReady}
            initialPointer={pointer}
          />
        )}
      </div>
      <figcaption>
        {mode === "static" ? (
          "Mr. Bot"
        ) : (
          <>
            <span className="pointer-caption">
              <MousePointer2 size={15} aria-hidden />
              {t("cursor")}
            </span>
            <span className="touch-caption">
              <Hand size={15} aria-hidden />
              {t("touch")}
            </span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
