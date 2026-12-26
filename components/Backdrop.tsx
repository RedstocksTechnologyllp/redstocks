"use client";

import { getImageProps } from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { startStage } from "@/lib/stage/client";

/** The still picture, shown until the moving Earth is drawn. Both are frames of the same Earth. */
const still = { alt: "", unoptimized: true, loading: "eager", fetchPriority: "high" } as const;
const { props: wide } = getImageProps({ ...still, src: "/map/still_wide.webp", width: 1600, height: 860 });
const { props: tall } = getImageProps({ ...still, src: "/map/still_tall.webp", width: 780, height: 1600 });

export function Backdrop() {
  const path = usePathname();
  const [startedHome] = useState(path === "/");
  const [live, setLive] = useState(false);
  const earth = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);

  // the first map pictures start with the page, not after the code
  for (const name of ["base_s", "mask", "night_s"]) {
    preload(`/map/${name}.webp`, { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
  }

  useEffect(() => {
    if (earth.current && overlay.current) startStage(earth.current, overlay.current, () => setLive(true));
  }, []);

  return (
    <div className={live ? "backdrop live" : "backdrop"} aria-hidden="true">
      {startedHome ? (
        <picture>
          <source media="(max-width: 959px)" srcSet={tall.src} />
          <img {...wide} alt="" />
        </picture>
      ) : null}
      <canvas ref={earth} />
      <canvas ref={overlay} />
    </div>
  );
}
