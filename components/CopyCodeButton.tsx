"use client";

// Client Component: uses useState to show "Copied!" and a click handler for the clipboard.

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyCodeButtonProps {
  code: string;
  tone?: "light" | "dark";
}

export default function CopyCodeButton({ code, tone = "light" }: CopyCodeButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard can be blocked; still show the code clearly.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy promo code ${code}`}
      className={`inline-flex items-center gap-2 rounded-xl border border-dashed px-3 py-2 font-mono text-sm font-bold tracking-wider transition-colors ${
        tone === "dark"
          ? "border-white/30 text-white hover:bg-white/10"
          : "border-brand-400 bg-brand-50 text-brand-800 hover:bg-brand-100"
      }`}
    >
      {code}
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
