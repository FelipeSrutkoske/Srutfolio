"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyCommandProps {
  command: string;
  copyLabel: string;
  copiedLabel: string;
}

export default function CopyCommand({
  command,
  copyLabel,
  copiedLabel,
}: CopyCommandProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="flex min-w-0 items-center justify-between gap-3 border border-rule-strong bg-ink px-3.5 py-2.5 font-mono text-xs text-paper">
      <code className="min-w-0 flex-1 break-all font-sans text-sm">
        <span className="mr-2 select-none text-mustard">$</span>
        {command}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        aria-live="polite"
        className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-paper/60 px-3 py-2 text-sm font-semibold text-paper transition-colors hover:border-paper"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-mustard" />
            {copiedLabel}
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            {copyLabel}
          </>
        )}
      </button>
    </div>
  );
}
