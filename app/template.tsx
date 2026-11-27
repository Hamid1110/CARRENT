import type { ReactNode } from "react";

/**
 * A template re-mounts on every navigation (unlike layout.tsx), so the
 * "page-enter" CSS animation plays each time you open a new page.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
