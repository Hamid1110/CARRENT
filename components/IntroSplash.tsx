import { CarFront } from "lucide-react";

/**
 * Full-screen intro: a car drives in, the logo flips up, then the screen lifts away.
 * It is pure CSS (no state). A tiny script in the root layout adds the
 * "intro-seen" class to <html> after the first visit in a session, which hides it.
 */
export default function IntroSplash() {
  return (
    <div
      aria-hidden="true"
      className="intro-splash pointer-events-none fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-navy text-white"
    >
      <div className="bg-dots-dark absolute inset-0" />
      <div className="absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 blur-[90px]" />

      <div className="intro-logo relative flex items-center gap-3">
        <span className="cta-accent grid h-16 w-16 place-items-center rounded-2xl">
          <CarFront className="h-8 w-8" />
        </span>
        <span className="font-display text-5xl font-extrabold tracking-tight">
          Safar<span className="text-accent-soft">.</span>
        </span>
      </div>
      <p className="intro-logo relative mt-3 text-xs font-semibold tracking-[0.35em] text-white/50 uppercase [animation-delay:0.75s]">
        Rent a car
      </p>

      {/* road with the car driving in */}
      <div className="absolute inset-x-0 bottom-[22%] h-10">
        <div className="absolute inset-x-0 bottom-0 h-6 bg-[#13233a]" />
        <svg className="absolute inset-x-0 bottom-2.5 h-1 w-full" preserveAspectRatio="none">
          <line
            x1="0"
            y1="2"
            x2="100%"
            y2="2"
            stroke="#fff"
            strokeOpacity="0.3"
            strokeWidth="2"
            strokeDasharray="18 16"
          />
        </svg>
        <div className="intro-car absolute bottom-2 left-1/2 -ml-8">
          <svg width="64" height="28" viewBox="0 0 64 28" className="car-bounce">
            <rect x="2" y="10" width="58" height="12" rx="5" fill="#19b7a6" />
            <path d="M14 10 L22 2 H42 L50 10 Z" fill="#0f9b8e" />
            <rect x="24" y="4" width="8" height="6" rx="1" fill="#cfeff0" />
            <rect x="34" y="4" width="8" height="6" rx="1" fill="#cfeff0" />
            <circle cx="16" cy="22" r="5" fill="#0a1526" stroke="#e8eff4" strokeWidth="2" />
            <circle cx="48" cy="22" r="5" fill="#0a1526" stroke="#e8eff4" strokeWidth="2" />
            <circle cx="59" cy="14" r="2" fill="#fde68a" />
          </svg>
        </div>
      </div>
    </div>
  );
}
