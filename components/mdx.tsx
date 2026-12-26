import type { ComponentProps, ReactNode } from "react";

/** A simple bar chart for articles: <Bars data="Steel 4.1 | Gas 5" /> */
function Bars({ data }: { data: string }) {
  const rows = data.split("|").map((s) => {
    const m = s.trim().match(/^(.*) ([\d.]+)$/);
    if (!m) throw new Error(`Bars: cannot read "${s}"`);
    return { name: m[1], value: Number(m[2]) };
  });
  const most = Math.max(...rows.map((r) => r.value));
  return (
    <div className="bars">
      {rows.map((r) => (
        <div key={r.name}>
          <span>{r.name}</span>
          <b>{r.value}%</b>
          <i style={{ width: `${(r.value / most) * 100}%` }} />
        </div>
      ))}
    </div>
  );
}

const startsWithSource = (c: ReactNode) => {
  const first = Array.isArray(c) ? c[0] : c;
  return typeof first === "string" && first.startsWith("Source:");
};

export const mdx = {
  Bars,
  a: (p: ComponentProps<"a">) => <a {...p} target="_blank" rel="noopener" />,
  p: (p: ComponentProps<"p">) => <p {...p} className={startsWithSource(p.children) ? "src" : undefined} />,
};
