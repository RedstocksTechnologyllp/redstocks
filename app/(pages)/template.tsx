import type { ReactNode } from "react";

/** A new copy for every page, so the words rise in each time. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="rise">{children}</div>;
}
