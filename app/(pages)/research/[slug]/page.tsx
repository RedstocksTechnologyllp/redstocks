import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Ask } from "@/components/Ask";
import { mdx } from "@/components/mdx";
import { articles } from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return articles.find((a) => a.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await find(params);
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: `/research/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.summary, publishedTime: a.date, authors: [a.authors] },
  };
}

export default async function Page({ params }: Props) {
  const a = await find(params);
  return (
    <>
      <main className="v post">
        <article>
          <h1>{a.title}</h1>
          <p className="meta">
            {a.authors}. <time dateTime={a.date}>{a.when}</time>. {a.minutes} minute read.
          </p>
          <MDXRemote source={a.body} components={mdx} />
          {a.from ? (
            <p className="src">
              {a.note ? `${a.note} ` : null}
              <a href={a.from} target="_blank" rel="noopener">
                First published on LinkedIn
              </a>
              .
            </p>
          ) : null}
        </article>
      </main>
      <Ask />
    </>
  );
}
