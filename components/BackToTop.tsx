"use client";

// Client Component: shows a floating car button after you scroll down (scroll
// listener + useState). Clicking it plays a "lift-off" animation and scrolls up.

import { useEffect, useState } from "react";
import { CarFront } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [lifting, setLifting] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleClick() {
    setLifting(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setLifting(false), 900);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      className={`fixed right-5 bottom-5 z-50 grid h-14 w-14 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-accent-soft to-brand-700 text-white shadow-lg shadow-accent/40 transition-all duration-500 hover:-translate-y-1 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <span className={`flex flex-col items-center ${lifting ? "lift-off" : ""}`}>
        <CarFront className="h-6 w-6 -rotate-90" />
      </span>
    </button>
  );
}
