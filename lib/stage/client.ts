import type { Stage } from "./stage";

/* The one Earth on the site. The backdrop starts it, and the home page takes hold of it when it is ready. */
let give: (s: Stage | null) => void;
let started = false;

export const stageReady = new Promise<Stage | null>((r) => {
  give = r;
});

export async function startStage(earth: HTMLCanvasElement, overlay: HTMLCanvasElement) {
  if (started) return;
  started = true;
  const { createStage } = await import("./stage");
  give(createStage(earth, overlay));
}
