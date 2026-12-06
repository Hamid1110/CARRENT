"use client";

import ErrorPanel from "@/components/ErrorPanel";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="px-4 pt-36 pb-16">
      <ErrorPanel error={error} reset={reset} />
    </div>
  );
}
