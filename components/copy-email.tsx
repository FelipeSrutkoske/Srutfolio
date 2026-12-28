"use client";

import { Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const t = useTranslations("about");
  const address = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  useEffect(() => {
    if (status !== "copied") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      if (address.current)
        window.getSelection()?.selectAllChildren(address.current);
      setStatus("manual");
    }
  }

  return (
    <div className="email">
      <a ref={address} href={`mailto:${email}`}>
        {email}
      </a>
      <button type="button" className="text-link" onClick={copy}>
        {status === "copied" ? (
          <Check size={18} aria-hidden />
        ) : (
          <Copy size={18} aria-hidden />
        )}
        <span aria-live="polite">
          {status === "copied" ? t("copied") : t("copyEmail")}
        </span>
      </button>
      {status === "manual" && <span role="status">{t("copyManually")}</span>}
    </div>
  );
}
