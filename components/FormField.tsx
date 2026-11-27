import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

/** Shared input styling, exported so every form looks the same. */
export const inputClass =
  "h-12 w-full rounded-xl border border-ink/15 bg-white px-4 text-[0.95rem] text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-accent focus:ring-4 focus:ring-accent/15 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/10";

/** Label + input slot + error message. */
export default function FormField({ id, label, error, hint, children, className = "" }: FormFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-ink/50">{hint}</p>
      )}
    </div>
  );
}
