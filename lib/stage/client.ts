import { type Stage, createStage } from "./stage";

/* The one Earth on the site. The backdrop starts it, and the home page takes hold of it when it is ready. */
let give: (s: Stage | null) => void;
let started = false;

export const stageReady = new Promise<Stage | null>((r) => {
  give = r;
});

export function startStage(earth: HTMLCanvasElement, overlay: HTMLCanvasElement, onFirst: () => void) {
  if (started) return;
  started = true;
  give(createStage(earth, overlay, onFirst));
}
