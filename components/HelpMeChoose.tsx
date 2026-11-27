import Link from "next/link";
import { ArrowRight, Sparkles, Swords } from "lucide-react";
import Reveal from "./Reveal";
import Tilt3D from "./Tilt3D";

const CARDS = [
  {
    href: "/match",
    icon: Sparkles,
    eyebrow: "4 quick questions",
    title: "Find my perfect car",
    text: "Tell us who's coming, where you're going and your budget. We'll pick the best matches.",
    style: "bg-gradient-to-br from-accent-soft to-brand-700 text-white",
    emoji: "🎯",
  },
  {
    href: "/compare",
    icon: Swords,
    eyebrow: "Head to head",
    title: "Compare & drag race",
    text: "Put two cars side by side, see who wins on price, speed and comfort, then race them.",
    style: "bg-navy text-white",
    emoji: "🏁",
  },
];

/** Two big cards on the home page that lead to the quiz and the compare page. */
export default function HelpMeChoose() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {CARDS.map((card, i) => (
        <Reveal key={card.href} delay={i * 120} className="h-full">
          <Tilt3D max={8} className="h-full rounded-3xl">
            <Link
              href={card.href}
              className={`group relative flex h-full flex-col overflow-hidden rounded-3xl p-7 shadow-xl shadow-ink/10 [transform-style:preserve-3d] ${card.style}`}
            >
              <span className="bg-dots-dark pointer-events-none absolute inset-0" />
              <span
                className="pop-3d absolute -right-4 -bottom-6 text-[8rem] leading-none opacity-90 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-12"
                aria-hidden="true"
              >
                {card.emoji}
              </span>
              <span className="relative flex items-center gap-2 text-xs font-semibold tracking-[0.15em] text-white/70 uppercase">
                <card.icon className="h-4 w-4" /> {card.eyebrow}
              </span>
              <span className="relative mt-3 font-display text-3xl font-extrabold">{card.title}</span>
              <span className="relative mt-2 max-w-sm text-white/75">{card.text}</span>
              <span className="relative mt-6 inline-flex items-center gap-2 font-semibold">
                Let&apos;s go <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Tilt3D>
        </Reveal>
      ))}
    </div>
  );
}
