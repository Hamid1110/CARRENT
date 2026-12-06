"use client";

// Client Component (error.tsx files must be): a friendly message with a retry button.
// The real error stays in the server logs; users only see a short reference (digest).

import { TriangleAlert } from "lucide-react";
import Button from "./Button";

interface ErrorPanelProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}

export default function ErrorPanel({ error, reset, title = "Something went wrong" }: ErrorPanelProps) {
  return (
    <div role="alert" className="mx-auto my-10 max-w-xl rounded-3xl border border-ink/10 bg-white p-8 text-center shadow-sm">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-100 text-amber-600">
        <TriangleAlert className="h-7 w-7" />
      </span>
      <h2 className="mt-4 font-display text-2xl font-extrabold">{title}</h2>
      <p className="mt-2 text-ink/65">We couldn&apos;t load this right now. Please try again in a moment.</p>
      {error.digest && <p className="mt-2 font-mono text-xs text-ink/40">Ref: {error.digest}</p>}
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="secondary">
          Home
        </Button>
      </div>
    </div>
  );
}
