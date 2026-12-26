import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";

/* Every file in content/research is one article. Add a file and it is on the site. */
const FOLDER = path.join(process.cwd(), "content", "research");

export type Article = {
  slug: string;
  title: string;
  date: string;
  /** The date in words, such as 27 March 2026. */
  when: string;
  authors: string;
  summary: string;
  /** Early articles sit in their own list, under the new ones. */
  early: boolean;
  note?: string;
  from?: string;
  minutes: number;
  body: string;
};

function read(file: string): Article {
  const { data, content } = matter(readFileSync(path.join(FOLDER, file), "utf8"));
  for (const key of ["title", "date", "authors", "summary"]) {
    if (typeof data[key] !== "string") throw new Error(`${file}: ${key} is missing, or needs quote marks round it`);
  }
  if (!/^\d{4}-\d\d-\d\d$/.test(data.date)) throw new Error(`${file}: write the date as "2026-12-27"`);
  const slug = file.replace(/\.mdx$/, "");
  if (slug.includes("-")) throw new Error(`${file}: join the words of the file name with _`);
  return {
    slug,
    title: data.title,
    date: data.date,
    when: new Date(`${data.date}T00:00:00Z`).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
    authors: data.authors,
    summary: data.summary,
    early: data.early === true,
    note: data.note,
    from: data.from,
    minutes: Math.max(1, Math.round(content.split(/\s+/).length / 220)),
    body: content,
  };
}

export const articles: Article[] = readdirSync(FOLDER)
  .filter((f) => f.endsWith(".mdx"))
  .map(read)
  .sort((a, b) => Number(a.early) - Number(b.early) || b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
