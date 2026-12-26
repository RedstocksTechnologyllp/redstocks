import type { Metadata } from "next";
import { Ask } from "@/components/Ask";

export const metadata: Metadata = {
  title: "About",
  description: "Redstocks is a working model of how India's economy moves, built by three friends in Delhi.",
  alternates: { canonical: "/about" },
};

const FOUNDERS = [
  { name: "Ambuj Ank Pathak", role: "Cofounder and CEO", college: "GIPE" },
  { name: "Tanush Rawat", role: "Cofounder and CTO", college: "KIET" },
  { name: "Kanak Gupta", role: "Cofounder and CFO", college: "IIITD" },
];

export default function Page() {
  return (
    <>
      <main className="v">
        <h1>An economy is one connected thing.</h1>
        <p>
          A strait closes, and a kiln in Gujarat pays for it. Rain fails, and a shop sells fewer biscuits. These are not
          separate stories.
        </p>
        <p>
          We are building a working model of how India&apos;s economy moves, across 19 sectors, and placing one company
          inside it at a time. It gives its reasons in plain sentences. It runs where your data already lives.
        </p>
        <h2 className="founders">The founders</h2>
        <ul className="names">
          {FOUNDERS.map((f) => (
            <li key={f.name}>
              <b>{f.name}</b>
              {f.role}
              <br />
              {f.college}
            </li>
          ))}
        </ul>
        <p className="src">We do not trade, manage money or give advice on shares.</p>
      </main>
      <Ask />
    </>
  );
}
