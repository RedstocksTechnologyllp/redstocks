"use client";

import { useEffect, useRef } from "react";
import { startStage } from "@/lib/stage/client";

export function Backdrop() {
  const earth = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (earth.current && overlay.current) void startStage(earth.current, overlay.current);
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas ref={earth} />
      <canvas ref={overlay} />
    </div>
  );
}
