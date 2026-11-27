import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

interface Crumb {
  href?: string;
  label: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  crumbs?: Crumb[];
  children?: ReactNode;
}

/** The light header with a dotted background used at the top of inner pages. */
export default function PageHero({ eyebrow, title, subtitle, crumbs, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-mist pt-32 pb-12 md:pt-36">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -top-10 right-[10%] h-72 w-[40vw] rounded-full bg-accent/10 blur-[110px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1 text-sm text-ink/55">
            {crumbs.map((crumb, i) => (
              <span key={crumb.label} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5" />}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-brand-700">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-medium text-ink">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="animate-rise">
          <p className="mb-3 text-sm font-semibold tracking-[0.14em] text-brand-700 uppercase">{eyebrow}</p>
          <h1 className="text-3d font-display text-[clamp(2.1rem,1.4rem+2.6vw,3.6rem)] leading-[1.05] font-extrabold tracking-[-0.035em]">
            {title}
          </h1>
          {subtitle && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/70">{subtitle}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
