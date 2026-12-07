// Run Tracker — pure logic and reference data for Fitness → Run
// Tracker. Everything here is deterministic and derives from the
// member's own saved runs: the rank ladder reads the app's Rank
// Charts (ranks.ts), the "chase the standard" ghost reads the run
// standards the Fitness Calculators already carry (fitnesscalc.ts),
// and the virtual marches use real route totals, each labeled with
// where the number comes from. No run data is created here — this
// module only measures, formats, and judges progress.

import { RANK_CHARTS } from "./ranks";
import {
AFT_ANCHORS_17_21,
AF_ANCHORS_LT25,
CG_ACCESSION,
NAVY_PRT_ANCHORS,
usmcRun3MiMinSeconds,
type UsmcAgeGroup,
} from "./fitnesscalc";

export interface RunPoint {
  lat: number;
  lon: number;
}

export interface RunSplit {
  n: number;
  seconds: number;
}

export interface RunRecord {
  id: number;
  startedAt: string; // ISO timestamp
  durationSec: number;
  distanceM: number;
  avgPaceSecPerKm: number | null;
  points: RunPoint[];
  splits: RunSplit[];
  /** Runner Navigation: the planned pedestrian route followed on
   * this run, when navigation was used (empty otherwise). */
  plannedPoints: RunPoint[];
  destinationLabel: string | null;
  plannedDistanceM: number | null;
  /** Carry the Weight: pack weight in lbs when this was a ruck. */
  packWeightLbs?: number | null;
  /** Trials (Dec 7, 2026): "carry" rows are Doss Carry segments —
   * they live in the runs table but are NOT runs: no mileage, no
   * pace, no pound-mile credit, no run-history row. */
  kind?: string;
}

/* ------------------------- Carry the Weight ------------------------ */
// The Reckless Challenge (Phase 2, Dec 6, 2026) — mirror of
// server/src/challengeLogic.ts. On March 27, 1953, at Outpost Vegas,
// SSgt Reckless made 51 trips in a day carrying 386 rounds — almost
// 9,000 lbs — over ~35 miles under fire: roughly 3,000 pound-miles.
// Tiers climb toward her day inside a rolling 7-day window. FREE —
// the mode is never gated; the ribbons ride the normal rack below.
export const RECKLESS_STORY =
  "On March 27, 1953, one horse carried 386 rounds — almost five tons — up a Korean hill under fire. Carry her weight.";

export const POUND_MILE_WINDOW_DAYS = 7;

export interface CarryTier {
  id: string;
  name: string;
  threshold: number;
  colors: [string, string, string];
  /** Trials rarity (Dec 7, 2026): Bronze = COMMON, Silver =
   * UNCOMMON, Reckless Gold = EPIC. Display labels carry the rarity
   * name; the earned state is unchanged — nobody loses a ribbon. */
  rarity: "common" | "uncommon" | "epic";
}

export const CARRY_TIERS: CarryTier[] = [
  { id: "ctw-bronze", name: "Carry the Weight — COMMON", threshold: 250, colors: ["#92400e", "#e8e3d3", "#92400e"], rarity: "common" },
  { id: "ctw-silver", name: "Carry the Weight — UNCOMMON", threshold: 1000, colors: ["#64748b", "#e8e3d3", "#64748b"], rarity: "uncommon" },
  { id: "ctw-reckless-gold", name: "Reckless Gold", threshold: 3000, colors: ["#b45309", "#7a1f1f", "#b45309"], rarity: "epic" },
];

/** Pound-miles for one run (0 for a plain run). */
export function runPoundMiles(r: RunRecord): number {
  if (!r.packWeightLbs || r.packWeightLbs <= 0 || r.distanceM <= 0) return 0;
  return r.packWeightLbs * (r.distanceM / METERS_PER_MILE);
}

/** Pound-miles inside the rolling 7-day window ending at `now`. */
export function poundMilesInWindow(runs: readonly RunRecord[], now: Date): number {
  const start = now.getTime() - POUND_MILE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  let total = 0;
  for (const r of runs) {
    const t = new Date(r.startedAt).getTime();
    if (t >= start && t <= now.getTime()) total += runPoundMiles(r);
  }
  return total;
}

export interface CarryStanding {
  poundMiles: number;
  /** Highest tier earned at this total, or null. */
  earnedTier: CarryTier | null;
  /** Next tier up, or null when Reckless Gold is in hand. */
  nextTier: CarryTier | null;
  /** 0–1 progress toward the next tier (1 when all tiers earned). */
  progressToNext: number;
}

export function carryStanding(poundMiles: number): CarryStanding {
  let earnedTier: CarryTier | null = null;
  let nextTier: CarryTier | null = null;
  for (const t of CARRY_TIERS) {
    if (poundMiles >= t.threshold) earnedTier = t;
    else if (!nextTier) nextTier = t;
  }
  const base = earnedTier ? earnedTier.threshold : 0;
  const progressToNext = nextTier
    ? Math.min(1, Math.max(0, (poundMiles - base) / (nextTier.threshold - base)))
    : 1;
  return { poundMiles, earnedTier, nextTier, progressToNext };
}

export type RunUnits = "mi" | "km";

export const METERS_PER_MILE = 1609.344;
export const FIVE_K_M = 5000;
export const TEN_K_M = 10000;
export const HALF_MARATHON_M = 21098;
export const MARATHON_M = 42195;

/* ------------------------------ Geo math ------------------------------ */

export function haversineM(a: RunPoint, b: RunPoint): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function pathDistanceM(points: readonly RunPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineM(points[i - 1]!, points[i]!);
  }
  return total;
}

/* --------------------------- GPS fix filtering --------------------------- */
// A fix is usable only with decent reported accuracy; a segment is
// added only when the implied speed is humanly possible on foot.
// Standing jitter (a couple of meters of wander at near-zero speed)
// updates the position marker but adds no distance.

export interface RawFix extends RunPoint {
  accuracy: number;
  /** Epoch ms (the fix's own timestamp). */
  t: number;
}

export const GPS_MAX_ACCURACY_M = 40;
export const GPS_MAX_SPEED_MPS = 11; // ~24.6 mph — faster is a GPS jump, not a runner

export function firstFixUsable(fix: RawFix): boolean {
  return fix.accuracy <= GPS_MAX_ACCURACY_M;
}

/** Meters to add for this segment, 0 for accepted-but-stationary, or
 * null when the fix must be rejected outright. */
export function acceptedSegmentM(prev: RawFix, fix: RawFix): number | null {
  if (fix.accuracy > GPS_MAX_ACCURACY_M) return null;
  const dt = (fix.t - prev.t) / 1000;
  if (dt <= 0) return null;
  const d = haversineM(prev, fix);
  const speed = d / dt;
  if (speed > GPS_MAX_SPEED_MPS) return null;
  if (d < 2 && speed < 0.5) return 0;
  return d;
}

/* ------------------------------ Formatting ------------------------------ */

export function fmtClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(sec).padStart(2, "0")}`;
}

export function fmtDist(meters: number, units: RunUnits): string {
  if (units === "mi") return `${(meters / METERS_PER_MILE).toFixed(2)} mi`;
  return `${(meters / 1000).toFixed(2)} km`;
}

export function fmtDistShort(meters: number, units: RunUnits): string {
  if (units === "mi") {
    const mi = meters / METERS_PER_MILE;
    return `${mi >= 100 ? Math.round(mi) : mi.toFixed(1)} mi`;
  }
  const km = meters / 1000;
  return `${km >= 100 ? Math.round(km) : km.toFixed(1)} km`;
}

/** "8:23 /mi" from seconds-per-kilometer. */
export function fmtPace(secPerKm: number | null, units: RunUnits): string {
  if (secPerKm === null || !Number.isFinite(secPerKm) || secPerKm <= 0) return "—";
  const perUnit = units === "mi" ? secPerKm * (METERS_PER_MILE / 1000) : secPerKm;
  return `${fmtClock(perUnit)} /${units}`;
}

export function splitLengthM(units: RunUnits): number {
  return units === "mi" ? METERS_PER_MILE : 1000;
}

export function splitLabel(units: RunUnits): string {
  return units === "mi" ? "mile" : "km";
}

/* --------------------------- Trail projection --------------------------- */
// Projects a lat/lon track into a square viewBox (longitude scaled by
// cos(mean latitude) so the shape is true). The view draws the result
// as an SVG polyline — no map tiles, no external service: the trail is
// the runner's own line on a plain field.

export interface TrailProjection {
  /** SVG polyline points string, "" when there is nothing to draw. */
  path: string;
  start: { x: number; y: number } | null;
  end: { x: number; y: number } | null;
}

export function projectTrail(points: readonly RunPoint[], size = 100, pad = 10): TrailProjection {
  if (points.length === 0) return { path: "", start: null, end: null };
  const meanLat = points.reduce((s, p) => s + p.lat, 0) / points.length;
  const kx = Math.cos((meanLat * Math.PI) / 180) || 1;
  const xs = points.map((p) => p.lon * kx);
  const ys = points.map((p) => p.lat);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const inner = size - pad * 2;
  const scale = Math.max(spanX, spanY) > 0 ? inner / Math.max(spanX, spanY) : 0;
  const proj = points.map((_p, i) => {
    const x = spanX === 0 && spanY === 0 ? size / 2 : pad + (xs[i]! - minX) * scale + (inner - spanX * scale) / 2;
    const y = spanX === 0 && spanY === 0 ? size / 2 : size - (pad + (ys[i]! - minY) * scale + (inner - spanY * scale) / 2);
    return { x, y };
  });
  const path = proj.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  return { path, start: proj[0] ?? null, end: proj[proj.length - 1] ?? null };
}

export interface DualTrailProjection {
  actualPath: string;
  plannedPath: string;
  start: { x: number; y: number } | null;
  end: { x: number; y: number } | null;
  dest: { x: number; y: number } | null;
}

/** Project an actual track and a planned route into one shared
 * square viewBox (same true-shape math as projectTrail), so the
 * planned line (drawn dashed/muted by the view) and the runner's
 * own line share one scale and can be compared honestly. */
export function projectDualTrail(
  actual: readonly RunPoint[],
  planned: readonly RunPoint[],
  size = 100,
  pad = 10,
): DualTrailProjection {
  const all = [...planned, ...actual];
  if (all.length === 0) return { actualPath: "", plannedPath: "", start: null, end: null, dest: null };
  const meanLat = all.reduce((s, p) => s + p.lat, 0) / all.length;
  const kx = Math.cos((meanLat * Math.PI) / 180) || 1;
  const xs = all.map((p) => p.lon * kx);
  const ys = all.map((p) => p.lat);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const inner = size - pad * 2;
  const scale = Math.max(spanX, spanY) > 0 ? inner / Math.max(spanX, spanY) : 0;
  const proj = (srcIdx: number, src: readonly RunPoint[]) => {
    // index within `all`: planned points come first
    const i = src === planned ? srcIdx : planned.length + srcIdx;
    if (spanX === 0 && spanY === 0) return { x: size / 2, y: size / 2 };
    return {
      x: pad + (xs[i]! - minX) * scale + (inner - spanX * scale) / 2,
      y: size - (pad + (ys[i]! - minY) * scale + (inner - spanY * scale) / 2),
    };
  };
  const toPath = (pts: readonly RunPoint[]) =>
    pts.map((_p, i) => { const q = proj(i, pts); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(" ");
  return {
    actualPath: actual.length ? toPath(actual) : "",
    plannedPath: planned.length ? toPath(planned) : "",
    start: actual.length ? proj(0, actual) : planned.length ? proj(0, planned) : null,
    end: actual.length > 1 ? proj(actual.length - 1, actual) : null,
    dest: planned.length ? proj(planned.length - 1, planned) : null,
  };
}

/* ------------------------- Mileage rank ladder ------------------------- */
// Lifetime miles climb the member's own branch enlisted ladder (the
// Rank Charts' titles, first row per grade). Thresholds are the game
// layer's own — they are motivation, not a service standard, and the
// UI says so.

export interface RunRank {
  grade: string;
  title: string;
  abbr: string;
  milesRequired: number;
}

const GRADE_ORDER = ["E-1", "E-2", "E-3", "E-4", "E-5", "E-6", "E-7", "E-8", "E-9", "E-9 (special)"];
const GRADE_MILES: Record<string, number> = {
  "E-1": 0,
  "E-2": 5,
  "E-3": 15,
  "E-4": 30,
  "E-5": 60,
  "E-6": 100,
  "E-7": 175,
  "E-8": 275,
  "E-9": 400,
  "E-9 (special)": 600,
};

export function runRankLadder(branch: string): RunRank[] {
  const chart = RANK_CHARTS.find((c) => c.branch === branch);
  const byGrade = new Map<string, { title: string; abbr: string }>();
  if (chart) {
    for (const row of chart.enlisted) {
      if (!byGrade.has(row.grade)) byGrade.set(row.grade, { title: row.title, abbr: row.abbr });
    }
  }
  return GRADE_ORDER.filter((g) => GRADE_MILES[g] !== undefined).map((grade) => {
    const row = byGrade.get(grade);
    return {
      grade,
      title: row?.title ?? grade,
      abbr: row?.abbr ?? grade,
      milesRequired: GRADE_MILES[grade]!,
    };
  });
}

export interface RankStanding {
  current: RunRank;
  next: RunRank | null;
  milesToNext: number;
  /** 0..1 progress through the current band (1 at the top rank). */
  fraction: number;
}

export function rankForMiles(ladder: readonly RunRank[], miles: number): RankStanding {
  let current = ladder[0]!;
  let next: RunRank | null = null;
  for (let i = 0; i < ladder.length; i++) {
    if (miles >= ladder[i]!.milesRequired) {
      current = ladder[i]!;
      next = ladder[i + 1] ?? null;
    }
  }
  if (!next) return { current, next: null, milesToNext: 0, fraction: 1 };
  const span = next.milesRequired - current.milesRequired;
  const done = miles - current.milesRequired;
  return {
    current,
    next,
    milesToNext: Math.max(0, next.milesRequired - miles),
    fraction: span > 0 ? Math.min(1, Math.max(0, done / span)) : 1,
  };
}

/* ----------------------------- Weekly missions ----------------------------- */
// Three missions a week, picked deterministically from the pool by
// week index so every member sees the same rotation and the set
// regenerates each Monday. Progress derives entirely from the week's
// saved runs — nothing extra is stored.

export interface MissionDef {
  id: string;
  title: string;
  detail: string;
  evaluate: (weekRuns: readonly RunRecord[], units: RunUnits) => { done: boolean; progress: string };
}

function localDayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function startHour(iso: string): number {
  return new Date(iso).getHours();
}

export const MISSION_POOL: MissionDef[] = [
  {
    id: "three-runs",
    title: "Patrol Three Times",
    detail: "Log 3 runs this week.",
    evaluate: (runs) => ({ done: runs.length >= 3, progress: `${Math.min(runs.length, 3)}/3 runs` }),
  },
  {
    id: "dark-start",
    title: "Dark Start",
    detail: "Start a run before 0600.",
    evaluate: (runs) => {
      const hit = runs.some((r) => startHour(r.startedAt) < 6);
      return { done: hit, progress: hit ? "Done — wheels up before 0600" : "No pre-0600 start yet" };
    },
  },
  {
    id: "long-haul",
    title: "Long Haul",
    detail: "One run of 5 miles (8.05 km) or more.",
    evaluate: (runs, units) => {
      const best = runs.reduce((m, r) => Math.max(m, r.distanceM), 0);
      return { done: best >= 5 * METERS_PER_MILE, progress: `Longest this week: ${fmtDist(best, units)}` };
    },
  },
  {
    id: "ten-mile-week",
    title: "Ten-Mile Week",
    detail: "Cover 10 miles in total this week.",
    evaluate: (runs, units) => {
      const total = runs.reduce((s, r) => s + r.distanceM, 0);
      return { done: total >= 10 * METERS_PER_MILE, progress: `${fmtDist(total, units)} of 10 mi` };
    },
  },
  {
    id: "five-k",
    title: "5K Shakeout",
    detail: "One run of 5 km (3.11 mi) or more.",
    evaluate: (runs, units) => {
      const best = runs.reduce((m, r) => Math.max(m, r.distanceM), 0);
      return { done: best >= FIVE_K_M, progress: `Longest this week: ${fmtDist(best, units)}` };
    },
  },
  {
    id: "two-days",
    title: "Show Up Twice",
    detail: "Run on two different days this week.",
    evaluate: (runs) => {
      const days = new Set(runs.map((r) => localDayKey(r.startedAt)));
      return { done: days.size >= 2, progress: `${Math.min(days.size, 2)}/2 days` };
    },
  },
  {
    id: "weekend-warrior",
    title: "Weekend Warrior",
    detail: "Log a run on Saturday or Sunday.",
    evaluate: (runs) => {
      const hit = runs.some((r) => {
        const day = new Date(r.startedAt).getDay();
        return day === 0 || day === 6;
      });
      return { done: hit, progress: hit ? "Weekend run logged" : "No weekend run yet" };
    },
  },
];

/** Monday 00:00 local of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const out = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (out.getDay() + 6) % 7; // Monday = 0
  out.setDate(out.getDate() - dow);
  return out;
}

export function weekIndex(d: Date): number {
  return Math.floor(startOfWeek(d).getTime() / 604800000);
}

export function missionsForWeek(d: Date): MissionDef[] {
  const idx = weekIndex(d);
  const n = MISSION_POOL.length;
  const picks = [0, 2, 4].map((off) => MISSION_POOL[(((idx + off) % n) + n) % n]!);
  return picks;
}

export function runsInWeek(runs: readonly RunRecord[], d: Date): RunRecord[] {
  const start = startOfWeek(d).getTime();
  const end = start + 604800000;
  return runs.filter((r) => {
    const t = new Date(r.startedAt).getTime();
    return t >= start && t < end;
  });
}

/* --------------------------------- Ribbons --------------------------------- */
// Achievement ribbons, all derived from saved runs (plus march
// completions). Earned ribbons render in color on the rack; unearned
// ones render dimmed with the requirement printed — the requirement
// text is the `detail`, shown either way.

export interface RibbonDef {
  id: string;
  name: string;
  detail: string;
  /** Three stripe colors, left to right. */
  colors: [string, string, string];
  /** Trials rarity (Dec 7, 2026): every ribbon in the app displays
   * its rarity name and color alongside its name — one rack, one
   * language. Assigned per the Trials design doc's table. */
  rarity: "legendary" | "epic" | "rare" | "uncommon" | "common";
}

export interface RibbonStanding extends RibbonDef {
  earned: boolean;
}

interface RibbonRule {
  id: string;
  name: string;
  detail: string;
  colors: [string, string, string];
  test: (ctx: RibbonCtx) => boolean;
}

/** Rarity for every earnable ribbon on the rack — the Trials design
 * doc's table (difficulty × time-to-earn). All tracker ribbons are
 * GPS/log-derived: Tier 1 verification by construction. */
export const RIBBON_RARITY: Record<string, RibbonDef["rarity"]> = {
  "first-run": "common",
  "first-5k": "common",
  "pace-setter": "common",
  "zero-six-hundred": "common",
  "first-10k": "uncommon",
  "ten-miler": "uncommon",
  century: "uncommon",
  "streak-7": "uncommon",
  "march-bataan": "uncommon",
  "half-marathon": "rare",
  "five-hundred": "rare",
  "march-crucible": "rare",
  "march-okinawa": "rare",
  marathon: "epic",
  "march-nijmegen": "epic",
  "ctw-bronze": "common",
  "ctw-silver": "uncommon",
  "ctw-reckless-gold": "epic",
};

export interface RibbonCtx {
  /** All runs, oldest first. */
  runsAsc: readonly RunRecord[];
  lifetimeM: number;
  completedMarchIds: readonly string[];
  /** Carry the Weight: pound-miles in the current rolling 7-day
   * window, computed by the view (which owns "now"). */
  poundMiles7d?: number;
}

const RIBBON_RULES: RibbonRule[] = [
  {
    id: "first-run", name: "First Steps", detail: "Log your first tracked run.",
    colors: ["#7a1f1f", "#e8e3d3", "#7a1f1f"],
    test: (c) => c.runsAsc.length >= 1,
  },
  {
    id: "first-5k", name: "5K Finisher", detail: "Run 5 km (3.11 mi) in a single run.",
    colors: ["#1d4ed8", "#e8e3d3", "#1d4ed8"],
    test: (c) => c.runsAsc.some((r) => r.distanceM >= FIVE_K_M),
  },
  {
    id: "first-10k", name: "10K Finisher", detail: "Run 10 km (6.21 mi) in a single run.",
    colors: ["#166534", "#e8e3d3", "#166534"],
    test: (c) => c.runsAsc.some((r) => r.distanceM >= TEN_K_M),
  },
  {
    id: "ten-miler", name: "Ten-Miler", detail: "Run 10 miles in a single run.",
    colors: ["#92400e", "#e8e3d3", "#92400e"],
    test: (c) => c.runsAsc.some((r) => r.distanceM >= 10 * METERS_PER_MILE),
  },
  {
    id: "half-marathon", name: "Half Marathon", detail: "Run 13.1 miles in a single run.",
    colors: ["#0f766e", "#e8e3d3", "#0f766e"],
    test: (c) => c.runsAsc.some((r) => r.distanceM >= HALF_MARATHON_M),
  },
  {
    id: "marathon", name: "Marathoner", detail: "Run 26.2 miles in a single run.",
    colors: ["#581c87", "#e8e3d3", "#581c87"],
    test: (c) => c.runsAsc.some((r) => r.distanceM >= MARATHON_M),
  },
  {
    id: "century", name: "Century Club", detail: "Reach 100 lifetime miles.",
    colors: ["#b45309", "#1e211a", "#b45309"],
    test: (c) => c.lifetimeM >= 100 * METERS_PER_MILE,
  },
  {
    id: "five-hundred", name: "500-Mile Club", detail: "Reach 500 lifetime miles.",
    colors: ["#111827", "#b45309", "#111827"],
    test: (c) => c.lifetimeM >= 500 * METERS_PER_MILE,
  },
  {
    id: "pace-setter", name: "Pace Setter", detail: "Beat your best average pace with a new run of a mile or more.",
    colors: ["#9d174d", "#e8e3d3", "#9d174d"],
    test: (c) => {
      let best: number | null = null;
      for (const r of c.runsAsc) {
        if (r.distanceM < METERS_PER_MILE || r.avgPaceSecPerKm === null) continue;
        if (best !== null && r.avgPaceSecPerKm < best) return true;
        if (best === null || r.avgPaceSecPerKm < best) best = r.avgPaceSecPerKm;
      }
      return false;
    },
  },
  {
    id: "streak-7", name: "Seven-Day Streak", detail: "Run on 7 consecutive days.",
    colors: ["#1e3a8a", "#b45309", "#1e3a8a"],
    test: (c) => {
      const days = new Set(c.runsAsc.map((r) => localDayKey(r.startedAt)));
      for (const key of days) {
        const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
        let ok = true;
        for (let i = 1; i < 7; i++) {
          const probe = new Date(y, m, d + i);
          if (!days.has(`${probe.getFullYear()}-${probe.getMonth()}-${probe.getDate()}`)) {
            ok = false;
            break;
          }
        }
        if (ok) return true;
      }
      return false;
    },
  },
  {
    id: "zero-six-hundred", name: "0600 Club", detail: "Start 5 lifetime runs before 0600.",
    colors: ["#334155", "#e8e3d3", "#334155"],
    test: (c) => c.runsAsc.filter((r) => startHour(r.startedAt) < 6).length >= 5,
  },
  {
    id: "ctw-bronze", name: "Carry the Weight — COMMON", detail: "Ruck 250 pound-miles in a rolling 7 days (Carry the Weight).",
    colors: ["#92400e", "#e8e3d3", "#92400e"],
    test: (c) => (c.poundMiles7d ?? 0) >= 250,
  },
  {
    id: "ctw-silver", name: "Carry the Weight — UNCOMMON", detail: "Ruck 1,000 pound-miles in a rolling 7 days (Carry the Weight).",
    colors: ["#64748b", "#e8e3d3", "#64748b"],
    test: (c) => (c.poundMiles7d ?? 0) >= 1000,
  },
  {
    id: "ctw-reckless-gold", name: "Reckless Gold", detail: "Ruck 3,000 pound-miles in a rolling 7 days — Reckless's day at Outpost Vegas (Carry the Weight).",
    colors: ["#b45309", "#7a1f1f", "#b45309"],
    test: (c) => (c.poundMiles7d ?? 0) >= 3000,
  },
];

export function ribbonStandings(ctx: RibbonCtx): RibbonStanding[] {
  const fromRules = RIBBON_RULES.map((r) => ({
    id: r.id, name: r.name, detail: r.detail, colors: r.colors,
    rarity: RIBBON_RARITY[r.id] ?? ("common" as const), earned: r.test(ctx),
  }));
  const fromMarches = MARCHES.map((m) => ({
    id: `march-${m.id}`,
    name: m.ribbonName,
    detail: `Complete the ${m.name} virtual march.`,
    colors: m.colors,
    rarity: RIBBON_RARITY[`march-${m.id}`] ?? ("common" as const),
    earned: ctx.completedMarchIds.includes(m.id),
  }));
  return [...fromRules, ...fromMarches];
}

/* ------------------------------ Virtual marches ------------------------------ */
// Real routes, real totals — covered virtually, a run at a time.
// Distances verified Dec 4, 2026 (see DATA-PLAN.md): the Bataan
// Memorial Death March's full course at White Sands Missile Range is
// 26.2 miles; recruits march 48 miles across the Crucible's 54 hours;
// Okinawa Island runs 106.6 km from Cape Kyan to Cape Hedo; military
// marchers at the Nijmegen Vierdaagse cover 40 km a day for four
// days, 160 km in all.

export interface MarchDef {
  id: string;
  name: string;
  place: string;
  distanceM: number;
  blurb: string;
  ribbonName: string;
  colors: [string, string, string];
}

export const MARCHES: MarchDef[] = [
  {
    id: "bataan",
    name: "Bataan Memorial March",
    place: "White Sands Missile Range, New Mexico",
    distanceM: 26.2 * METERS_PER_MILE,
    blurb:
      "The annual memorial march honors the American and Filipino defenders of Bataan, forced to march some 65 miles in 1942. The White Sands course is the full marathon distance — 26.2 miles of high desert.",
    ribbonName: "Bataan Marcher",
    colors: ["#92400e", "#e8e3d3", "#7a1f1f"],
  },
  {
    id: "crucible",
    name: "The Crucible",
    place: "MCRD Parris Island & San Diego",
    distanceM: 48 * METERS_PER_MILE,
    blurb:
      "Recruit training's final test: 48 miles of marching packed into the Crucible's 54 hours, in boots, with a pack. Cover the same 48 miles at your own pace, a run at a time.",
    ribbonName: "Crucible Finisher",
    colors: ["#7a1f1f", "#b45309", "#7a1f1f"],
  },
  {
    id: "okinawa",
    name: "Okinawa, End to End",
    place: "Cape Kyan to Cape Hedo, Okinawa",
    distanceM: 106600,
    blurb:
      "Okinawa Island runs about 106.6 km (66.2 mi) from Cape Kyan in the south to Cape Hedo in the north — past Kadena, Camp Foster, and the seawall. March it end to end, virtually.",
    ribbonName: "Okinawa Trek",
    colors: ["#0f766e", "#e8e3d3", "#1d4ed8"],
  },
  {
    id: "nijmegen",
    name: "Nijmegen Vierdaagse",
    place: "Nijmegen, Netherlands",
    distanceM: 160000,
    blurb:
      "The Four Days Marches: military marchers from dozens of nations cover 40 km a day for four straight days — 160 km — in uniform, carrying at least 10 kg of kit. Finishers earn the Vierdaagse Cross.",
    ribbonName: "Vierdaagse Cross",
    colors: ["#166534", "#b45309", "#166534"],
  },
];

export function marchById(id: string | null): MarchDef | null {
  if (!id) return null;
  return MARCHES.find((m) => m.id === id) ?? null;
}

/* --------------------------- Chase the standard --------------------------- */
// The ghost runs at the member's service run standard — specifically
// the pass line — taken from the same standards data the Fitness
// Calculators carry. Where that data is a partial/provisional capture
// (the AFT, PRT, and PFRA checkers), the note says so, and where no
// run standard exists in the book (Space Force's HPA is a walk test)
// the lookup returns null and the runner sets a manual pace instead.

export interface GhostStandard {
  paceSecPerKm: number;
  label: string;
  note: string;
}

function usmcAgeGroup(age: number): UsmcAgeGroup {
  if (age <= 20) return "17-20";
  if (age <= 25) return "21-25";
  if (age <= 30) return "26-30";
  if (age <= 35) return "31-35";
  if (age <= 40) return "36-40";
  if (age <= 45) return "41-45";
  if (age <= 50) return "46-50";
  return "51+";
}

export function standardGhost(branch: string, sex: "male" | "female", age: number): GhostStandard | null {
  if (branch === "Marine Corps") {
    const group = usmcAgeGroup(age);
    const sec = usmcRun3MiMinSeconds(sex, group);
    return {
      paceSecPerKm: sec / (3 * METERS_PER_MILE / 1000),
      label: `USMC PFT 3-mile pass line — ${sex === "male" ? "male" : "female"}, ${group}`,
      note: "The minimum passing 3-mile time from the PFT tables in Tests & Calculators (MCO 6100.13A). The ghost holds exactly that pace.",
    };
  }
  if (branch === "Army") {
    if (age < 17 || age > 21) return null;
    const anchors = AFT_ANCHORS_17_21[sex === "male" ? "MC" : "F"];
    return {
      paceSecPerKm: anchors.run[0] / (2 * METERS_PER_MILE / 1000),
      label: "Army AFT 2-mile pass line (60-point) — ages 17–21",
      note: "From the AFT checker anchors in Tests & Calculators — that capture covers the 17–21 band only and is labeled provisional there, so the ghost exists only for that band.",
    };
  }
  if (branch === "Navy") {
    const key =
      sex === "male"
        ? age <= 19
          ? "Male 17–19"
          : age <= 24
            ? "Male 20–24"
            : age <= 29
              ? "Male 25–29"
              : null
        : age >= 20 && age <= 24
          ? "Female 20–24"
          : null;
    if (!key) return null;
    const row = NAVY_PRT_ANCHORS[key];
    if (!row) return null;
    return {
      paceSecPerKm: row.run45 / (1.5 * METERS_PER_MILE / 1000),
      label: `Navy PRT 1.5-mile pass line — ${key}`,
      note: "The 45-point (pass) row from the PRT checker anchors in Tests & Calculators — a partial capture, labeled provisional there; bands it did not capture have no ghost.",
    };
  }
  if (branch === "Air Force") {
    if (age >= 25) return null;
    const anchors = AF_ANCHORS_LT25[sex];
    return {
      paceSecPerKm: anchors.run[1] / (1.5 * METERS_PER_MILE / 1000),
      label: "Air Force PFRA 1.5-mile minimum — under 25",
      note: "The minimum-performance line from the PFRA checker anchors in Tests & Calculators — that capture covers the under-25 band only and is labeled provisional there.",
    };
  }
  if (branch === "Coast Guard") {
    return {
      paceSecPerKm: CG_ACCESSION[sex].runSec / (1.5 * METERS_PER_MILE / 1000),
      label: "Coast Guard accession 1.5-mile standard",
      note: "The accession (entry) run standard carried in Tests & Calculators.",
    };
  }
  return null;
}

/** Seconds ahead of the ghost (positive) or behind it (negative) at
 * the current point of a run: how long the ghost would need to cover
 * the distance already run, minus the time actually taken. */
export function ghostDeltaSec(distanceM: number, elapsedSec: number, ghostPaceSecPerKm: number): number {
  return ghostPaceSecPerKm * (distanceM / 1000) - elapsedSec;
}
