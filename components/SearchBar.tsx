"use client";

// Client Component: a search input. With `voice` on, it also shows a mic button
// that uses the browser's Speech Recognition API (Chrome / Edge) to fill the box.

import { useState, useSyncExternalStore } from "react";
import { Mic, Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Show the voice-search mic (only appears in browsers that support it). */
  voice?: boolean;
}

/** Minimal typing for the browser speech API (not in TypeScript's built-in types). */
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
}
type SpeechCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const noopSubscribe = () => () => {};

export default function SearchBar({ value, onChange, placeholder = "Search…", voice = false }: SearchBarProps) {
  const [listening, setListening] = useState(false);
  // false on the server, real answer in the browser — avoids a hydration mismatch.
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => Boolean(getSpeechCtor()),
    () => false,
  );
  const showMic = voice && supported;

  function startListening() {
    const Ctor = getSpeechCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      onChange(text.replace(/[.?!]$/, ""));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  }

  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink/45" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={listening ? "Listening… say a car or city" : placeholder}
        aria-label={placeholder}
        className={`h-12 w-full rounded-xl border border-ink/15 bg-white pl-12 text-[0.95rem] outline-none placeholder:text-ink/40 focus:border-accent focus:ring-4 focus:ring-accent/15 [&::-webkit-search-cancel-button]:hidden ${
          showMic ? "pr-20" : "pr-10"
        }`}
      />
      <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="grid h-8 w-8 place-items-center rounded-lg text-ink/50 hover:bg-ink/5"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {showMic && (
          <button
            type="button"
            onClick={startListening}
            disabled={listening}
            aria-label="Search by voice"
            className={`relative grid h-8 w-8 place-items-center rounded-lg transition-colors ${
              listening ? "bg-hot text-white" : "text-brand-700 hover:bg-brand-50"
            }`}
          >
            {listening && <span className="absolute inset-0 animate-ping rounded-lg bg-hot/60" />}
            <Mic className="relative h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
