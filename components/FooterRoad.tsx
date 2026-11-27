/** A dashed road strip with a little car driving across it, shown above the footer. */
export default function FooterRoad() {
  return (
    <div aria-hidden="true" className="relative h-12 overflow-hidden bg-navy">
      {/* road surface + moving centre dashes */}
      <div className="absolute inset-x-0 bottom-0 h-7 bg-[#13233a]" />
      <svg className="absolute inset-x-0 bottom-3 h-1 w-full" preserveAspectRatio="none">
        <line
          x1="0"
          y1="2"
          x2="100%"
          y2="2"
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeDasharray="18 16"
          className="route-dash"
        />
      </svg>
      {/* the car */}
      <div className="drive-across absolute bottom-2.5 left-0">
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
  );
}
