"use client";

// Client Component: a 4-question quiz. useState stores the answers and which
// question is showing; when it's finished, every car gets a match score and the
// best three are shown.

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import type { Car, CarType } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import { carScores } from "@/lib/scores";
import { useRentalStore } from "./providers/RentalStore";
import Button from "./Button";
import CarImage from "./CarImage";
import Confetti from "./Confetti";
import CountUp from "./CountUp";

interface Option {
  value: string;
  emoji: string;
  label: string;
  hint: string;
}

interface Question {
  id: "people" | "trip" | "budget" | "priority";
  title: string;
  options: Option[];
}

type Answers = Partial<Record<Question["id"], string>>;

const QUESTIONS: Question[] = [
  {
    id: "people",
    title: "Who's coming along?",
    options: [
      { value: "2", emoji: "🧍", label: "Just me / two", hint: "1–2 people" },
      { value: "5", emoji: "👨‍👩‍👧", label: "Small family", hint: "3–5 people" },
      { value: "7", emoji: "👨‍👩‍👧‍👦", label: "Big group", hint: "6+ people" },
    ],
  },
  {
    id: "trip",
    title: "Where are you heading?",
    options: [
      { value: "city", emoji: "🏙️", label: "Around the city", hint: "Errands, office, shopping" },
      { value: "highway", emoji: "🛣️", label: "Long highway trip", hint: "Lahore ⇄ Islamabad" },
      { value: "mountain", emoji: "🏔️", label: "Northern areas", hint: "Murree, Naran, Hunza" },
      { value: "event", emoji: "💍", label: "Special occasion", hint: "Wedding, event, photo shoot" },
    ],
  },
  {
    id: "budget",
    title: "Budget per day?",
    options: [
      { value: "10000", emoji: "💵", label: "Under Rs 10k", hint: "Keep it cheap" },
      { value: "25000", emoji: "💳", label: "Rs 10k – 25k", hint: "Good value" },
      { value: "60000", emoji: "💎", label: "Rs 25k – 60k", hint: "Premium" },
      { value: "0", emoji: "🤷", label: "Doesn't matter", hint: "Show me the best" },
    ],
  },
  {
    id: "priority",
    title: "What matters most?",
    options: [
      { value: "economy", emoji: "⛽", label: "Saving fuel", hint: "Low running cost" },
      { value: "comfort", emoji: "🛋️", label: "Comfort", hint: "Smooth and quiet" },
      { value: "speed", emoji: "⚡", label: "Speed & style", hint: "Turn some heads" },
    ],
  },
];

const TRIP_TYPES: Record<string, CarType[]> = {
  city: ["Economy", "Sedan", "Electric"],
  highway: ["Sedan", "SUV", "Electric", "Luxury"],
  mountain: ["SUV", "Pickup"],
  event: ["Luxury", "Sports"],
};

/** Gives a car a 0–100 match score for the answers (or -1 if it can't work). */
function matchScore(car: Car, answers: Answers): number {
  const people = Number(answers.people ?? 2);
  if (!car.available || car.seats < Math.min(people, 7)) return -1;
  const scores = carScores(car);
  let score = 40;
  if (TRIP_TYPES[answers.trip ?? "city"]?.includes(car.type)) score += 30;
  const budget = Number(answers.budget ?? 0);
  const rate = discountedRate(car);
  if (budget === 0) score += 10;
  else if (rate <= budget) score += 15;
  else score -= Math.min(30, ((rate - budget) / budget) * 40);
  const priority = (answers.priority ?? "comfort") as "economy" | "comfort" | "speed";
  score += (scores[priority] / 100) * 20;
  score += (car.rating - 4.5) * 10;
  return Math.max(0, Math.min(99, Math.round(score)));
}

export default function CarMatchQuiz() {
  const { cars } = useRentalStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const moving = useRef(false); // ignore extra clicks while the next card is coming in
  const done = step >= QUESTIONS.length;

  function choose(q: Question, value: string) {
    if (moving.current) return;
    moving.current = true;
    setAnswers((a) => ({ ...a, [q.id]: value }));
    setTimeout(() => {
      setStep((s) => s + 1);
      moving.current = false;
    }, 250); // small pause so the selection is visible
  }

  function restart() {
    setAnswers({});
    setStep(0);
  }

  if (done) {
    const results = cars
      .map((car) => ({ car, score: matchScore(car, answers) }))
      .filter((r) => r.score >= 0)
      .sort((x, y) => y.score - x.score)
      .slice(0, 3);

    return (
      <div className="card-turn-in relative">
        <Confetti />
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold">
            <Sparkles className="h-6 w-6 text-accent" /> Your top matches
          </h2>
          <Button variant="secondary" onClick={restart}>
            <RotateCcw className="h-4 w-4" /> Take the quiz again
          </Button>
        </div>
        {results.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-ink/65">
            No car fits all of that. Try a bigger budget or fewer people.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {results.map((r, i) => (
              <article
                key={r.car.id}
                style={{ animationDelay: `${i * 150}ms` }}
                className={`card-turn-in flex flex-col overflow-hidden rounded-3xl border bg-white shadow-sm ${i === 0 ? "border-accent shadow-xl shadow-accent/15" : "border-ink/10"}`}
              >
                <div className="relative aspect-[16/10] bg-cloud">
                  <CarImage src={r.car.image} alt={r.car.name} sizes="(max-width: 768px) 100vw, 33vw" />
                  <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold text-brand-700 shadow">
                    <CountUp value={r.score} from={0} duration={1400} format={(n) => `${Math.round(n)}% match`} />
                  </span>
                  {i === 0 && (
                    <span className="absolute top-3 right-3 rounded-full bg-accent px-3 py-1 text-xs font-bold text-white">
                      Best match
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="font-display text-lg font-extrabold">{r.car.name}</p>
                  <p className="text-sm text-ink/55">
                    {r.car.type} · {r.car.seats} seats · {r.car.city}
                  </p>
                  <p className="mt-3 font-display text-xl font-extrabold">
                    {formatPKR(discountedRate(r.car))}
                    <span className="text-sm font-medium text-ink/55"> /day</span>
                  </p>
                  <Link
                    href={`/cars/${r.car.id}`}
                    className="cta-accent mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"
                  >
                    See this car <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  const q = QUESTIONS[step];
  return (
    <div className="mx-auto max-w-3xl">
      {/* progress */}
      <div className="mb-6 flex items-center gap-3">
        <span className="text-sm font-bold text-brand-700">
          {step + 1} / {QUESTIONS.length}
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-cloud">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-soft to-brand-700 transition-[width] duration-500"
            style={{ width: `${(step / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* key = step, so each question card plays the turn-in animation */}
      <div
        key={q.id}
        className="card-turn-in rounded-3xl border border-ink/10 bg-white p-6 shadow-xl shadow-ink/5 sm:p-8"
      >
        <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{q.title}</h2>
        <div className={`mt-6 grid gap-3 ${q.options.length === 4 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
          {q.options.map((o, i) => {
            const selected = answers[q.id] === o.value;
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => choose(q, o.value)}
                aria-pressed={selected}
                style={{ animationDelay: `${i * 70}ms` }}
                className={`animate-rise group rounded-2xl border-2 p-5 text-left transition-all hover:-translate-y-1 hover:shadow-lg ${
                  selected ? "border-accent bg-brand-50" : "border-ink/10 hover:border-accent/50"
                }`}
              >
                <span className="block text-4xl transition-transform group-hover:scale-125" aria-hidden="true">
                  {o.emoji}
                </span>
                <span className="mt-3 block font-display text-lg font-extrabold">{o.label}</span>
                <span className="text-sm text-ink/55">{o.hint}</span>
              </button>
            );
          })}
        </div>
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        )}
      </div>
    </div>
  );
}
