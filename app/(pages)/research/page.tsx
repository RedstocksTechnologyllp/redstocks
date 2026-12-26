import type { Metadata } from "next";
import Link from "next/link";
import { Ask } from "@/components/Ask";
import { type Article, articles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Research",
  description: "Independent articles by Redstocks on how India's economy moves.",
  alternates: { canonical: "/research" },
};

function List({ items }: { items: Article[] }) {
  return items.map((a) => (
    <Link key={a.slug} href={`/research/${a.slug}`} prefetch={false}>
      <h3>{a.title}</h3>
      <p>{a.summary}</p>
      <div className="meta">
        {a.when}, {a.minutes} minute read
      </div>
    </Link>
  ));
}

export default function Page() {
  const fresh = articles.filter((a) => !a.early);
  const early = articles.filter((a) => a.early);
  return (
    <>
      <main className="v">
        <h1>Research.</h1>
        {fresh.length ? (
          <div className="posts">
            <List items={fresh} />
          </div>
        ) : null}
        <div className="posts early">
          <div className="start">
            <h2>Where we started</h2>
            <p>Early explainers, not forecasts.</p>
          </div>
          <List items={early} />
        </div>
      </main>
      <Ask />
    </>
  );
}
