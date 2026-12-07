"use client";

import Image from "next/image";
import { useState } from "react";
import { GitMerge } from "lucide-react";

export default function YggPreview({ en }: { en: boolean }) {
  const [showDemo, setShowDemo] = useState(false);
  const [incoming, setIncoming] = useState(false);
  return (
    <div className="ygg-terminal">
      <div className="term-head">
        <span>
          <GitMerge size={18} /> Ygg
        </span>
        <code>demo / config.go</code>
      </div>
      <div className="terminal-views">
        <button aria-pressed={!showDemo} onClick={() => setShowDemo(false)}>
          {en ? "Terminal capture" : "Captura do terminal"}
        </button>
        <button aria-pressed={showDemo} onClick={() => setShowDemo(true)}>
          {en ? "Try the merge" : "Testar o merge"}
        </button>
      </div>
      {!showDemo ? (
        <a
          href="/ygg-conflict.webp"
          aria-label={
            en ? "Open full terminal capture" : "Ampliar captura do terminal"
          }
        >
          <Image
            src="/ygg-conflict.webp"
            width={1100}
            height={600}
            alt={
              en
                ? "Ygg compares two timeout values, 30 and 60, before merging config.go."
                : "Ygg compara os valores 30 e 60 antes do merge de config.go."
            }
          />
        </a>
      ) : (
        <div className="term-body">
          <p>{en ? "Resolve a conflict" : "Resolver um conflito"}</p>
          <div className="diff-choices">
            {[false, true].map((value) => (
              <button
                key={String(value)}
                aria-pressed={incoming === value}
                onClick={() => setIncoming(value)}
              >
                <small>
                  {value
                    ? en
                      ? "Incoming version"
                      : "Versão recebida"
                    : en
                      ? "Your version"
                      : "Sua versão"}
                </small>
                <code>const timeout = {value ? 60 : 30}</code>
              </button>
            ))}
          </div>
          <div className="term-result" aria-live="polite">
            <small>{en ? "Merge preview" : "Prévia do merge"}</small>
            <code>const timeout = {incoming ? 60 : 30}</code>
          </div>
        </div>
      )}
    </div>
  );
}
