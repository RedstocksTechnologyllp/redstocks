"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";
import { stageReady } from "@/lib/stage/client";
import logo from "@/public/brand/logo_on_dark.png";

const LINKS = [
  { href: "/research", label: "Research" },
  { href: "/about", label: "About" },
];
const FADE_OUT = 170;
const EARTH_FADE = 280;

const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

/** The header, the phone menu, and the short fade between pages. */
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const home = path === "/";
  const menu = useRef<HTMLDialogElement>(null);
  const trail = useRef<string[]>([]);
  const wasHome = useRef<boolean | null>(null);
  const pressed = useRef(0);
  const toTop = useRef(false);

  // every link inside the site: the words fade out first, then the page changes
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout> | undefined;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      menu.current?.close();
      const to = url.pathname + url.search;
      if (url.pathname === location.pathname) {
        if (url.search !== location.search) router.replace(to);
        scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" });
        return;
      }
      toTop.current = true;
      if (calm()) return router.push(to);
      document.body.classList.add("leaving");
      if ((url.pathname === "/") !== (location.pathname === "/")) document.body.classList.add("swap");
      clearTimeout(wait);
      wait = setTimeout(() => router.push(to), FADE_OUT);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(wait);
    };
  }, [router]);

  useEffect(() => {
    // a page opened by a link starts at its top; Back keeps its place
    if (toTop.current) scrollTo({ top: 0, behavior: "instant" });
    toTop.current = false;

    // remember the way here, so Back knows whether there is a page to go back to
    const t = trail.current;
    if (t[t.length - 2] === path) t.pop();
    else if (t[t.length - 1] !== path) t.push(path);

    document.body.classList.remove("leaving");
    const changed = wasHome.current !== null && wasHome.current !== home;
    wasHome.current = home;
    let live = true;
    // the same Earth stays behind the pages: a short fade, then the camera sits over it
    void stageReady.then((stage) => {
      if (!live) return;
      if (!changed || calm()) {
        stage?.setReading(!home);
        document.body.classList.remove("swap");
        return;
      }
      document.body.classList.add("swap");
      setTimeout(() => {
        if (!live) return;
        stage?.setReading(!home);
        document.body.classList.remove("swap");
      }, EARTH_FADE);
    });
    return () => {
      live = false;
    };
  }, [path, home]);

  const back = () => {
    const t = performance.now();
    if (t - pressed.current < 450) return;
    pressed.current = t;
    const go = () => (trail.current.length > 1 ? router.back() : router.push("/"));
    if (calm()) return go();
    document.body.classList.add("leaving");
    setTimeout(go, FADE_OUT);
  };

  return (
    <>
      <header className={home ? "top" : "top page_top"}>
        <Link href="/" aria-label="Redstocks, home">
          <Image src={logo} alt="Redstocks" priority sizes="126px" />
        </Link>
        <nav aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="plain" aria-current={path.startsWith(l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          {home ? (
            <>
              <button type="button" className="menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
                Menu
              </button>
              <Link href="/contact" className="b">
                Get in touch
              </Link>
            </>
          ) : (
            <button type="button" className="b back" onClick={back}>
              <svg width="15" height="12" viewBox="0 0 15 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 6H1.5M6 1.2 1.2 6 6 10.8" />
              </svg>
              Back
            </button>
          )}
        </nav>
      </header>
      {/* a press on the dark area outside closes the menu */}
      <dialog ref={menu} className="drop" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" onClick={() => menu.current?.close()}>
          Close
        </button>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </dialog>
      {children}
    </>
  );
}
