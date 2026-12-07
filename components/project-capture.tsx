"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { Expand, X } from "lucide-react";

interface CaptureProps {
  title: string;
  caption: string;
  src: string;
  alt: string;
  en: boolean;
  children: ReactNode;
}

export default function ProjectCapture({
  title,
  caption,
  src,
  alt,
  en,
  children,
}: CaptureProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <figure className="terminal-mount">
      <figcaption className="term-head">
        <strong>{title}</strong>
        <code>{caption}</code>
      </figcaption>
      <button
        className="capture-button"
        aria-label={(en ? "Enlarge " : "Ampliar ") + title}
        onClick={() => dialog.current?.showModal()}
      >
        <Image
          src={src}
          alt={alt}
          width={1100}
          height={700}
          sizes="(max-width: 720px) 90vw, 45vw"
        />
        <span>
          <Expand size={17} />
        </span>
      </button>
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
          <Image src={src} alt={alt} width={1400} height={900} sizes="95vw" />
        </div>
      </dialog>
    </figure>
  );
}
