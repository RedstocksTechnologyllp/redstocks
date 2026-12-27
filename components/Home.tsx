"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef } from "react";
import { stageReady } from "@/lib/stage/client";

/** Each word moves on its own as its scene comes up. */
function Words({ children }: { children: string }) {
  const words = children.split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span className="w" style={{ "--i": i } as CSSProperties}>
        {w}
      </span>
      {i < words.length - 1 ? " " : ""}
    </span>
  ));
}

const TICKS = Array.from({ length: 100 }, (_, i) => (i >= 92 ? "p" : i >= 67 ? "f" : ""));

export function Home() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let off: (() => void) | undefined;
    let live = true;
    void stageReady.then((stage) => {
      if (live && root.current) off = stage?.attachHome(root.current);
    });
    return () => {
      live = false;
      off?.();
    };
  }, []);

  return (
    <div ref={root} className="home">
      <div className="track" />
      <div className="pin" data-pin="here" aria-hidden="true">
        <span>See it here.</span>
      </div>
      <div className="pin away" data-pin="away" aria-hidden="true">
        <span>Not here.</span>
      </div>
      <main>
        <section>
          <h1>
            <Words>See how the outside world will hit your business, before it does.</Words>
          </h1>
          <p>
            Redstocks is building private software that follows a shock from anywhere in the world to your costs, income
            and profit.
          </p>
        </section>
        <section>
          <h2>
            <Words>It starts somewhere far from you.</Words>
          </h2>
        </section>
        <section>
          <h2>
            <Words>The time in between is yours.</Words>
          </h2>
        </section>
        <section className="land">
          <div>
            <div className="num">
              <span className="sr">₹8 falling to ₹3</span>
              <span aria-hidden="true">₹</span>
              <span className="roll" aria-hidden="true">
                <span>
                  {[8, 7, 6, 5, 4, 3].map((n) => (
                    <i key={n}>{n}</i>
                  ))}
                </span>
              </span>
            </div>
            <h2>
              <Words>left as profit from every ₹100 you earn.*</Words>
            </h2>
            <div className="key">
              <span>
                Everything else<b>₹67</b>
              </span>
              <span>
                Gas<b data-gas>₹25</b>
              </span>
              <span>
                Profit<b data-left>₹8</b>
              </span>
            </div>
            <div className="bar" aria-hidden="true">
              {TICKS.map((c, i) => (
                <i key={i} className={c} />
              ))}
            </div>
          </div>
        </section>
        <section className="act">
          <div>
            <h2>
              <Words>Know first. Act first.</Words>
            </h2>
            <p>Fix a price. Switch a supplier. Call your bank. You decide.</p>
          </div>
        </section>
        <section>
          <h2>
            <Words>Your books never leave the building.</Words>
          </h2>
          <p>
            Redstocks is designed to run on your own computers. Nothing about your business is sent to us, or to any
            online service.
          </p>
        </section>
        <section>
          <h2>
            <Words>We say it before it happens.</Words>
          </h2>
        </section>
        <section className="talk">
          <h2>
            <Words>The next one is already on its way.</Words>
          </h2>
          <Link className="b" href="/contact">
            Get in touch
          </Link>
          <div className="foot">
            <span>Redstocks Technology LLP, Delhi, India</span>
            <Link href="/disclaimer">*Terms and conditions</Link>
          </div>
        </section>
      </main>
      <button type="button" className="cue" onClick={() => void stageReady.then((stage) => stage?.next())}>
        Scroll
        <svg width="14" height="18" viewBox="0 0 14 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 1.5v15M1.5 11 7 16.5 12.5 11" />
        </svg>
      </button>
    </div>
  );
}
