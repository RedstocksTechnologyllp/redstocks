import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="reading">
      <main className="v">
        <h1>This page is not here.</h1>
        <p>
          <Link className="b" href="/">
            Go to the home page
          </Link>
        </p>
      </main>
    </div>
  );
}
