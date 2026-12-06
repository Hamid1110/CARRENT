"use client";

// Client Component: the review form needs useActionState to show the Server Action's
// message and a pending state. The data is saved by saveReviewAction on the server.

import { useActionState } from "react";
import { Star } from "lucide-react";
import { saveReviewAction } from "@/app/actions/public";
import type { FormState } from "@/lib/action-result";
import type { Review } from "@/lib/types";
import Button from "./Button";
import { inputClass } from "./FormField";

interface ReviewFormProps {
  carId: string;
  existing?: Review;
}

export default function ReviewForm({ carId, existing }: ReviewFormProps) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveReviewAction, {});
  const rating = state.values?.rating ?? String(existing?.rating ?? 5);

  return (
    <form action={formAction} className="rounded-2xl border border-ink/10 bg-white p-4">
      <input type="hidden" name="carId" value={carId} />
      <p className="font-semibold">{existing ? "Update your review" : "Write a review"}</p>
      <fieldset className="mt-3 flex gap-1" key={rating}>
        <legend className="sr-only">Rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer">
            <input type="radio" name="rating" value={n} defaultChecked={String(n) === rating} className="peer sr-only" />
            <span className="flex items-center gap-1 rounded-lg border border-ink/15 px-2.5 py-1.5 text-sm peer-checked:border-amber-400 peer-checked:bg-amber-50 peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
              {n} <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            </span>
          </label>
        ))}
      </fieldset>
      <label htmlFor="review-text" className="sr-only">
        Your review
      </label>
      <textarea
        id="review-text"
        name="text"
        rows={3}
        defaultValue={state.values?.text ?? existing?.text ?? ""}
        placeholder="How was the car? (at least 10 characters)"
        className={`${inputClass} mt-3 h-auto py-3`}
      />
      {state.error && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-600">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="mt-2 text-sm font-medium text-emerald-700">
          {state.success}
        </p>
      )}
      <Button type="submit" size="sm" className="mt-3" disabled={pending}>
        {pending ? "Saving…" : existing ? "Update review" : "Post review"}
      </Button>
    </form>
  );
}
