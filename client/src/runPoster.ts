// Run Poster — turns a saved run into a shareable poster image.
//
// The poster maker is an EXTRA, not a tracker feature: the tracker
// records, maps, and keeps every run for free, and the poster is
// the keepsake a runner might want on top. The Basic style is free
// for every runner; the Night Ops and Scarlet & Gold styles are
// cosmetics (extras.ts / server extrasLogic poster-style slot) —
// owning the style unlocks it here, and nothing about the tracker
// itself ever checks ownership.
//
// Pure module: buildRunPosterSvg returns a complete standalone SVG
// document (1080×1350) from run data + a style. The view renders
// that same SVG inline for preview and converts it to a PNG for
// download, so what the runner sees is what they get.

import { fmtClock, fmtDist, fmtPace, projectTrail, type RunRecord, type RunUnits } from "./runtracker";

export interface PosterStyle {
  id: string;
  name: string;
  /** The cosmetic that unlocks this style; null = free for everyone. */
  cosmeticId: string | null;
  bg: string;
  panel: string;
  text: string;
  dim: string;
  route: string;
  trim: string;
  startFill: string;
}

export const POSTER_STYLES: PosterStyle[] = [
  {
    id: "poster-basic",
    name: "Basic",
    cosmeticId: null,
    bg: "#f4f1e6",
    panel: "#fbf9f1",
    text: "#1e211a",
    dim: "#6f7263",
    route: "#4b5320",
    trim: "#b3ab8b",
    startFill: "#fbf9f1",
  },
  {
    id: "poster-night-ops",
    name: "Night Ops",
    cosmeticId: "poster-night-ops",
    bg: "#101410",
    panel: "#171c17",
    text: "#e6ebdd",
    dim: "#93a184",
    route: "#a3b18a",
    trim: "#41503c",
    startFill: "#171c17",
  },
  {
    id: "poster-scarlet-gold",
    name: "Scarlet & Gold",
    cosmeticId: "poster-scarlet-gold",
    bg: "#faf3df",
    panel: "#fffaf0",
    text: "#2a1408",
    dim: "#7a6a45",
    route: "#a11c14",
    trim: "#c9a227",
    startFill: "#fffaf0",
  },
];

export const POSTER_STYLE_BY_ID = new Map(POSTER_STYLES.map((s) => [s.id, s]));

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Builds the poster SVG document for one run. Route shape comes
 * from the same true-shape projection the tracker's own map uses
 * (runtracker.projectTrail); a run saved without GPS points gets
 * an honest "no route recorded" panel instead of a fake line. */
export function buildRunPosterSvg(args: {
  run: RunRecord;
  units: RunUnits;
  runnerName: string;
  style: PosterStyle;
}): string {
  const { run, units, runnerName, style } = args;
  const W = 1080;
  const H = 1350;
  const started = new Date(run.startedAt);
  const dateLabel = started.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const proj = projectTrail(run.points, 100, 8);
  // Route panel: x 90..990 (900 wide), y 300..1110 (810 tall). The
  // projection is square (0..100), scaled ×8.1 and centered.
  const routeScale = 8.1;
  const routeTx = 90 + (900 - 100 * routeScale) / 2;
  const routeTy = 300;
  const route = proj.path
    ? `<g transform="translate(${routeTx} ${routeTy}) scale(${routeScale})">
        <polyline points="${proj.path}" fill="none" stroke="${style.route}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
        ${proj.start ? `<circle cx="${proj.start.x}" cy="${proj.start.y}" r="2.6" fill="${style.startFill}" stroke="${style.text}" stroke-width="1.2"/>` : ""}
        ${proj.end && run.points.length > 1 ? `<circle cx="${proj.end.x}" cy="${proj.end.y}" r="2.8" fill="${style.route}" stroke="${style.panel}" stroke-width="1.1"/>` : ""}
      </g>`
    : `<text x="540" y="690" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="34" fill="${style.dim}">No route was recorded for this run —</text>
       <text x="540" y="740" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="34" fill="${style.dim}">it was saved as time and distance only.</text>`;
  const stat = (x: number, label: string, value: string) =>
    `<text x="${x}" y="1202" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="25" font-weight="700" letter-spacing="3" fill="${style.dim}">${label}</text>
     <text x="${x}" y="1252" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="46" font-weight="800" fill="${style.text}">${esc(value)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${style.bg}"/>
  <rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="${style.trim}" stroke-width="4"/>
  <rect x="90" y="120" width="900" height="6" fill="${style.trim}"/>
  <text x="540" y="105" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="30" font-weight="700" letter-spacing="8" fill="${style.dim}">BATTLE BOOK \u00b7 RUN TRACKER</text>
  <text x="540" y="205" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="58" font-weight="800" fill="${style.text}">${esc(runnerName || "Service Member")}</text>
  <text x="540" y="262" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="32" fill="${style.dim}">${esc(dateLabel)}</text>
  <rect x="90" y="300" width="900" height="810" fill="${style.panel}" stroke="${style.trim}" stroke-width="2"/>
  ${route}
  ${stat(270, "DISTANCE", fmtDist(run.distanceM, units))}
  ${stat(540, "TIME", fmtClock(run.durationSec))}
  ${stat(810, "AVG PACE", fmtPace(run.avgPaceSecPerKm, units))}
  ${run.packWeightLbs && run.packWeightLbs > 0 ? `<text x="540" y="1150" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="28" font-weight="700" fill="${style.text}">RUCK \u00b7 ${run.packWeightLbs} LB PACK \u00b7 ${Math.round(run.packWeightLbs * (run.distanceM / 1609.344)).toLocaleString()} LB-MI \u00b7 CARRY THE WEIGHT</text>` : ""}
  <text x="540" y="1318" text-anchor="middle" font-family="Archivo, system-ui, sans-serif" font-size="24" fill="${style.dim}">Poster style: ${esc(style.name)} \u00b7 The Run Tracker is free \u2014 the poster is the keepsake.</text>
</svg>`;
}

/** Downloads a poster SVG as a PNG (rendered through a canvas at
 * full 1080×1350). Falls back to downloading the SVG itself when
 * the canvas path fails — the runner always gets a file. */
export async function downloadRunPoster(svg: string, filenameBase: string): Promise<void> {
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const save = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  try {
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("poster render failed"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.drawImage(img, 0, 0, 1080, 1350);
    URL.revokeObjectURL(url);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("no png");
    save(png, `${filenameBase}.png`);
  } catch {
    save(svgBlob, `${filenameBase}.svg`);
  }
}
