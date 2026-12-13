"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { Expand, X } from "lucide-react";

interface Capture {
  caption: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

interface CaptureProps {
  title: string;
  captures: [Capture, ...Capture[]];
  en: boolean;
  children: ReactNode;
  demo?: ReactNode;
}

export default function ProjectCapture({
  title,
  captures,
  en,
  children,
  demo,
}: CaptureProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const [showDemo, setShowDemo] = useState(false);
  const { caption, src, alt, width, height } = captures[selected];
  return (
    <figure className="terminal-mount">
      <figcaption className="term-head">
        <strong>{title}</strong>
        <code>{caption}</code>
      </figcaption>
      {(captures.length > 1 || demo) && (
        <div
          className="terminal-views"
          role="group"
          aria-label={en ? "Project screenshots" : "Telas do projeto"}
        >
          {captures.map((capture, index) => (
            <button
              key={capture.src}
              type="button"
              aria-pressed={!showDemo && index === selected}
              onClick={() => {
                setSelected(index);
                setShowDemo(false);
              }}
            >
              {captures.length === 1
                ? en
                  ? "Terminal capture"
                  : "Captura do terminal"
                : capture.caption}
            </button>
          ))}
          {demo && (
            <button
              type="button"
              aria-pressed={showDemo}
              onClick={() => setShowDemo(true)}
            >
              {en ? "Try the merge" : "Testar o merge"}
            </button>
          )}
        </div>
      )}
      {showDemo ? (
        <div className="ygg-terminal">{demo}</div>
      ) : (
        <button
          type="button"
          className="capture-button"
          aria-label={(en ? "Enlarge " : "Ampliar ") + title}
          onClick={() => dialog.current?.showModal()}
        >
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="(max-width: 720px) 90vw, 45vw"
          />
          <span>
            <Expand size={17} />
          </span>
        </button>
      )}
      <div className="capture-foot">{children}</div>
      <dialog
        ref={dialog}
        className="capture-dialog"
        aria-label={title}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div>
          <header>
            <strong>{title}</strong>
            <button
              aria-label={en ? "Close" : "Fechar"}
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </header>
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="95vw"
          />
        </div>
      </dialog>
    </figure>
  );
}
