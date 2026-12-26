import Link from "next/link";

export function Ask() {
  return (
    <aside className="ask">
      <h2>What would hit your business?</h2>
      <Link className="b" href="/contact">
        Get in touch
      </Link>
    </aside>
  );
}
