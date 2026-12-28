"use client";

import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { createLightStream } from "./light-stream";

const playbackRate = 1 / 3;

export default function LightField() {
  const t = useTranslations("hero");
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const playback = useRef<((pause: boolean) => void) | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const layer = field.current!;
    const cover = layer.closest<HTMLElement>(".cover")!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const mobile = matchMedia("(max-width: 48rem)");
    const surface = canvas.current!;
    // Prefer CPU rasterization for the small strokes so they don't contend
    // with Mr. Bot's WebGL renderer on the GPU.
    const ctx = surface.getContext("2d", { willReadFrequently: true });
    const stream = ctx && createLightStream(ctx);
    let visible = false;
    let stopped = false;
    let frame = 0;
    let previous = 0;
    let elapsed = 0;

    function render(now: number) {
      frame = requestAnimationFrame(render);
      if (now - previous < 32) return;
      elapsed += (Math.min(now - previous, 64) / 1000) * playbackRate;
      previous = now;
      stream?.draw(elapsed);
    }

    function sync() {
      const active = motion.matches && visible && !document.hidden && !stopped;
      layer.dataset.running = String(active);
      cancelAnimationFrame(frame);
      if (active && stream) {
        previous = performance.now();
        frame = requestAnimationFrame(render);
      }
      if (!motion.matches) reset();
    }

    playback.current = (pause) => {
      stopped = pause;
      sync();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(cover);
    const size = new ResizeObserver(() => {
      if (!stream || !motion.matches || !surface.clientWidth) return;
      stream.resize(mobile.matches);
      stream.draw(elapsed);
    });
    size.observe(surface);

    function follow(event: PointerEvent) {
      if (stopped || !motion.matches || event.pointerType !== "mouse") return;
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      layer.style.translate = `${-2.5 * x}% ${-2.5 * y}%`;
    }
    function reset() {
      if (!stopped || !motion.matches) layer.style.translate = "";
    }
    cover.addEventListener("pointermove", follow);
    cover.addEventListener("pointerleave", reset);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      playback.current = null;
      cancelAnimationFrame(frame);
      size.disconnect();
      visibility.disconnect();
      cover.removeEventListener("pointermove", follow);
      cover.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    playback.current?.(paused);
  }, [paused]);

  return (
    <>
      <div ref={field} className="light-field" aria-hidden>
        <canvas ref={canvas} />
      </div>
      <button
        type="button"
        className="field-toggle"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? t("playField") : t("pauseField")}
      >
        {paused ? (
          <Play size={15} aria-hidden />
        ) : (
          <Pause size={15} aria-hidden />
        )}
      </button>
    </>
  );
}
