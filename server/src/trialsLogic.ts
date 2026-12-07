/* ------------------------------------------------------------------ */
/* The Trials (Dec 7, 2026) — Fitness → Trials. Canonical logic for  */
/* the series designed in ~/workspace/battle-book/trials-series-     */
/* design.md: eleven ordeals from military history, each earning a  */
/* ribbon that carries TWO marks — a rarity (the Legends card ladder */
/* names/colors) and a verification tier (how completion was         */
/* proven). The client mirrors the display data (client/src/         */
/* trials.ts); everything that JUDGES lives here.                    */
/*                                                                   */
/* Standing rules honored in this file:                              */
/*  - FREE forever. Nothing here gates, limits, or prices anything.  */
/*  - Safety: no sleep-deprivation, starvation, water, or exposure   */
/*    mechanics anywhere. The Crucible Trial drops the real          */
/*    Crucible's sleep restriction by design.                        */
/*  - Tier 3 (honor system) earns the ribbon and ZERO Gauntlet       */
/*    points, always. Tier 2 bonuses are the design doc's flat       */
/*    table and nothing else.                                        */
/* ------------------------------------------------------------------ */

import { NAVAJO_ALPHABET, NAVAJO_TERMS } from "./navajoCode";

export const METERS_PER_MILE = 1609.344;

/* ------------------------------ Rarity ----------------------------- */

export type Rarity = "legendary" | "epic" | "rare" | "uncommon" | "common";

/** Rarest first — the same ladder (and colors) as the Legends cards. */
export const RARITY_LADDER: { id: Rarity; label: string; color: string }[] = [
  { id: "legendary", label: "LEGENDARY", color: "#b8860b" },
  { id: "epic", label: "EPIC", color: "#9333ea" },
  { id: "rare", label: "RARE", color: "#dc2626" },
  { id: "uncommon", label: "UNCOMMON", color: "#2563eb" },
  { id: "common", label: "COMMON", color: "#16a34a" },
];

export const RARITY_BY_ID = new Map(RARITY_LADDER.map((r) => [r.id, r]));

/** One step down the ladder per scaled division (clamped at COMMON). */
export function stepDownRarity(rarity: Rarity, steps: number): Rarity {
  const idx = RARITY_LADDER.findIndex((r) => r.id === rarity);
  const next = Math.min(RARITY_LADDER.length - 1, Math.max(0, idx + steps));
  return RARITY_LADDER[next]!.id;
}

/* --------------------------- Verification -------------------------- */

export type VerificationTier = "tier1" | "tier2" | "tier3" | "mixed";

/** The proof label printed on the ribbon, per the design's display
 * rule: GPS Verified / Witness Verified / Honor System — and for the
 * Murph's split verification, the honest compound label. */
export function proofLabelFor(tier: VerificationTier, trialId?: string): string {
  if (trialId === "murph") {
    if (tier === "tier2" || tier === "mixed") return "GPS + Witness Verified";
    if (tier === "tier3") return "GPS + Honor System";
  }
  switch (tier) {
    case "tier1":
      return "GPS Verified";
    case "tier2":
      return "Witness Verified";
    case "tier3":
      return "Honor System";
    case "mixed":
      return "Witness Verified";
  }
}

/** Tier 1 label by mechanism — knowledge/streak trials are app-proven
 * without GPS, and their ribbons say so plainly. */
export function tier1LabelFor(kind: TrialKind): string {
  switch (kind) {
    case "journal":
      return "App Verified — journal timestamps";
    case "test":
      return "App Verified — in-app test";
    case "streak":
      return "App Verified — logged-activity streak";
    default:
      return "GPS Verified";
  }
}

/* ---------------------------- Trial defs --------------------------- */

export type TrialKind =
  | "built" // Carry the Weight — already shipped, derived from runs
  | "gps-window" // miles inside a window (Crucible, Frozen 78)
  | "gps-carries" // loaded-carry segments inside a window (Doss)
  | "split-reps" // GPS runs + witnessed/honor reps (Murph)
  | "gps-session" // one judged session (Norwegian)
  | "witness-reps" // witnessed/honor reps (Chad)
  | "journal" // server-timestamped daily journal (Stockdale)
  | "test" // in-app test (Denton, Code Talker)
  | "streak"; // logged-activity streak (Hold the Hill)

export interface TrialDivision {
  id: string;
  name: string;
  rarity: Rarity;
  targetLabel: string;
}

export interface TrialDef {
  id: string;
  number: number;
  name: string;
  ribbonName: string;
  kind: TrialKind;
  oneLiner: string;
  windowLabel: string;
  colors: [string, string, string];
  divisions: TrialDivision[];
  /** Legends card this Trial stamps on completion (null = none yet). */
  cardId: string | null;
  cardName: string | null;
}

export const TRIALS: TrialDef[] = [
  {
    id: "carry-the-weight",
    number: 0,
    name: "Carry the Weight",
    ribbonName: "Carry the Weight",
    kind: "built",
    oneLiner: "SSgt Reckless carried almost five tons up a Korean hill in one day. Carry her weight.",
    windowLabel: "Rolling 7 days",
    colors: ["#b45309", "#7a1f1f", "#b45309"],
    divisions: [
      { id: "ctw-bronze", name: "Bronze", rarity: "common", targetLabel: "250 pound-miles in a rolling 7 days" },
      { id: "ctw-silver", name: "Silver", rarity: "uncommon", targetLabel: "1,000 pound-miles in a rolling 7 days" },
      { id: "ctw-reckless-gold", name: "Reckless Gold", rarity: "epic", targetLabel: "3,000 pound-miles in a rolling 7 days" },
    ],
    cardId: "001-reckless",
    cardName: "SSgt Reckless",
  },
  {
    id: "crucible",
    number: 1,
    name: "The Crucible",
    ribbonName: "The Crucible — 54 Hours",
    kind: "gps-window",
    oneLiner: "Boot camp's 54-hour final test: 48 miles under a pack. The Trial takes the distance and the clock — nothing else.",
    windowLabel: "54 hours",
    colors: ["#7a1f1f", "#b8860b", "#7a1f1f"],
    divisions: [
      { id: "crucible-full", name: "The Crucible", rarity: "legendary", targetLabel: "48 GPS miles in 54 hours, 45-lb pack" },
      { id: "crucible-light", name: "Crucible — Light", rarity: "epic", targetLabel: "48 GPS miles in 54 hours, 25-lb pack" },
      { id: "crucible-unloaded", name: "Crucible — Unloaded", rarity: "rare", targetLabel: "48 GPS miles in 54 hours, no pack required" },
    ],
    cardId: null,
    cardName: "MCRD Parris Island / San Diego (Places)",
  },
  {
    id: "frozen-78",
    number: 2,
    name: "The Frozen Seventy-Eight",
    ribbonName: "Frozen Seventy-Eight",
    kind: "gps-window",
    oneLiner: "The 1st Marine Division fought its way out of the Chosin Reservoir down 78 miles of mountain road. Walk the same road.",
    windowLabel: "13 days",
    colors: ["#7dd3fc", "#f8fafc", "#dc2626"],
    divisions: [
      { id: "frozen-full", name: "Frozen Seventy-Eight", rarity: "epic", targetLabel: "78 GPS miles in 13 days" },
      { id: "frozen-long-road", name: "The Long Road", rarity: "rare", targetLabel: "78 GPS miles in 21 days" },
      { id: "frozen-first-leg", name: "First Leg", rarity: "uncommon", targetLabel: "39 GPS miles in 13 days" },
    ],
    cardId: null,
    cardName: "Chosin Reservoir (Places)",
  },
  {
    id: "doss-carry",
    number: 3,
    name: "The Doss Carry",
    ribbonName: "The Doss Carry",
    kind: "gps-carries",
    oneLiner: "Desmond Doss lowered about 75 wounded men down Hacksaw Ridge, one at a time. Carry 75 loads in his honor.",
    windowLabel: "7 days",
    colors: ["#dc2626", "#f8fafc", "#dc2626"],
    divisions: [
      { id: "doss-full", name: "The Doss Carry", rarity: "rare", targetLabel: "75 loaded carries in 7 days" },
      { id: "doss-count", name: "Doss's Count", rarity: "uncommon", targetLabel: "50 loaded carries in 7 days" },
      { id: "doss-first", name: "First Rescues", rarity: "common", targetLabel: "25 loaded carries in 7 days" },
    ],
    cardId: null,
    cardName: "Desmond Doss (Wave 1 Medal of Honor)",
  },
  {
    id: "murph",
    number: 4,
    name: "The Murph",
    ribbonName: "Murph",
    kind: "split-reps",
    oneLiner: "Lt. Michael Murphy's \"Body Armor\": a mile, 100 pull-ups, 200 push-ups, 300 squats, another mile — in a vest.",
    windowLabel: "Single session",
    colors: ["#111827", "#d6c9a8", "#111827"],
    divisions: [
      { id: "murph-body-armor", name: "Body Armor", rarity: "rare", targetLabel: "Full Murph, 20-lb vest (14 lb women's), reps unpartitioned" },
      { id: "murph-classic", name: "Murph — Classic", rarity: "uncommon", targetLabel: "Full Murph, vest, reps partitioned as needed" },
      { id: "murph-scaled", name: "Murph — Scaled", rarity: "common", targetLabel: "Full Murph unvested/partitioned, or half Murph with vest" },
    ],
    cardId: null,
    cardName: "Michael P. Murphy (Wave 1 Medal of Honor)",
  },
  {
    id: "norwegian",
    number: 5,
    name: "The Norwegian Foot March",
    ribbonName: "Norwegian Foot March",
    kind: "gps-session",
    oneLiner: "Norway's Marsjmerket: 30 km under an 11-kg ruck, against your official age-and-sex time standard.",
    windowLabel: "Single session",
    colors: ["#ba0c2f", "#f8fafc", "#00285e"],
    divisions: [
      { id: "norwegian-standard", name: "Norwegian Standard", rarity: "epic", targetLabel: "30 km, ≥11 kg, inside your official time standard" },
      { id: "norwegian-finisher", name: "Norwegian — Finisher", rarity: "rare", targetLabel: "30 km, ≥11 kg, no time standard" },
      { id: "norwegian-half", name: "Norwegian — Half", rarity: "uncommon", targetLabel: "15 km, ≥11 kg, inside pro-rated time" },
    ],
    cardId: null,
    cardName: null,
  },
  {
    id: "chad-1000x",
    number: 6,
    name: "Chad 1000X",
    ribbonName: "Chad 1000X",
    kind: "witness-reps",
    oneLiner: "1,000 step-ups for Senior Chief Chad Wilkinson, and for the conversation about veteran suicide prevention.",
    windowLabel: "Single day (splittable)",
    colors: ["#4b5563", "#9ca3af", "#4b5563"],
    divisions: [
      { id: "chad-expert", name: "Expert", rarity: "rare", targetLabel: "1,000 step-ups, 20-in box, 45-lb ruck (35 lb women's Rx)" },
      { id: "chad-standard", name: "Standard", rarity: "uncommon", targetLabel: "1,000 step-ups, any box height, 8–30 lbs" },
      { id: "chad-slick", name: "Slick", rarity: "common", targetLabel: "1,000 step-ups, no weight, any step height" },
    ],
    cardId: null,
    cardName: null,
  },
  {
    id: "stockdale-30",
    number: 7,
    name: "The Stockdale 30",
    ribbonName: "The Stockdale 30",
    kind: "journal",
    oneLiner: "Thirty days of Epictetus, journaled in the app — the discipline James Stockdale carried through seven and a half years of captivity.",
    windowLabel: "30 consecutive days",
    colors: ["#1e3a5f", "#e8e3d3", "#1e3a5f"],
    divisions: [
      { id: "stockdale-full", name: "The Stockdale 30", rarity: "uncommon", targetLabel: "30 consecutive days of in-app journal entries" },
    ],
    cardId: null,
    cardName: "James B. Stockdale (Wave 1 Medal of Honor)",
  },
  {
    id: "denton-code",
    number: 8,
    name: "The Denton Code",
    ribbonName: "The Denton Code",
    kind: "test",
    oneLiner: "Jeremiah Denton blinked T-O-R-T-U-R-E in Morse to a television camera in 1966. Learn the code. Pass the test.",
    windowLabel: "Self-paced course + test",
    colors: ["#111827", "#e8e3d3", "#111827"],
    divisions: [
      { id: "denton-full", name: "The Denton Code", rarity: "uncommon", targetLabel: "Pass the Morse test at 12 wpm" },
      { id: "denton-student", name: "Denton — Student", rarity: "common", targetLabel: "Pass the Morse test at 8 wpm (one in-sitting retake)" },
    ],
    cardId: null,
    cardName: "Jeremiah Denton (Wave 4 Medal of Honor)",
  },
  {
    id: "hold-the-hill",
    number: 9,
    name: "Hold the Hill",
    ribbonName: "Hold the Hill",
    kind: "streak",
    oneLiner: "Khe Sanh held for 77 days. Log PT every day — no zero days. One resupply per attempt, like the garrison got.",
    windowLabel: "77 consecutive days",
    colors: ["#3f6212", "#a16207", "#3f6212"],
    divisions: [
      { id: "hill-full", name: "Hold the Hill", rarity: "epic", targetLabel: "77 consecutive days of logged PT" },
      { id: "hill-perimeter", name: "The Perimeter", rarity: "rare", targetLabel: "40 consecutive days of logged PT" },
      { id: "hill-first-week", name: "First Week on the Hill", rarity: "common", targetLabel: "7 consecutive days of logged PT" },
    ],
    cardId: null,
    cardName: "Khe Sanh (Places)",
  },
  {
    id: "code-talker",
    number: 10,
    name: "The Code Talker Test",
    ribbonName: "Code Talker",
    kind: "test",
    oneLiner: "The Navajo code was never broken. Memorize the published dictionary and pass the randomized test.",
    windowLabel: "Self-paced course + test",
    colors: ["#0f766e", "#d6c9a8", "#0f766e"],
    divisions: [
      { id: "talker-full", name: "Code Talker", rarity: "common", targetLabel: "Full test: 50 terms, the alphabet, and a transmission" },
      { id: "talker-first-platoon", name: "Code Talker — First Platoon", rarity: "common", targetLabel: "Terms section only, ≥90% (partial device)" },
    ],
    cardId: null,
    cardName: "Navajo Code Talkers (group card)",
  },
];

export const TRIAL_BY_ID = new Map(TRIALS.map((t) => [t.id, t]));

export function divisionOf(trialId: string, divisionId: string): TrialDivision | null {
  const t = TRIAL_BY_ID.get(trialId);
  return t?.divisions.find((d) => d.id === divisionId) ?? null;
}

/* ------------------------- Gauntlet bonuses ------------------------ */
/* The design doc's flat table. Everything not listed here feeds the
 * Gauntlet through the runs themselves (miles / pound-miles at the
 * standard rates) and adds no bonus. Tier 3 always scores 0. */

export function gauntletBonusFor(trialId: string, divisionId: string, tier: VerificationTier): number {
  if (tier === "tier3") return 0;
  if (tier !== "tier2" && tier !== "mixed") return 0;
  if (trialId === "murph") return divisionId === "murph-scaled" ? 5 : 10;
  if (trialId === "chad-1000x") {
    if (divisionId === "chad-expert") return 10;
    if (divisionId === "chad-standard") return 5;
    return 0; // Slick
  }
  return 0;
}

/* --------------------------- Spotlights ---------------------------- */
/* Always open, seasonally spotlighted. Dates follow the real-world
 * calendar the ordeals already live on. Month/day are read in UTC so
 * server and client agree; the windows are wide enough that a day of
 * timezone drift never matters. */

export function memorialDay(year: number): Date {
  // Last Monday of May.
  const d = new Date(Date.UTC(year, 4, 31));
  while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() - 1);
  return d;
}

export function spotlightTrialIds(nowMs: number): string[] {
  const d = new Date(nowMs);
  const y = d.getUTCFullYear();
  const out: string[] = [];
  const md = memorialDay(y).getTime();
  if (Math.abs(nowMs - md) <= 10 * 86400000) out.push("murph");
  const month = d.getUTCMonth(); // 0-based
  const day = d.getUTCDate();
  if (month === 10 && day >= 4 && day <= 18) out.push("chad-1000x"); // around Nov 11
  if (month >= 2 && month <= 4) out.push("norwegian"); // spring
  if (month === 2 && day >= 24 && day <= 30) out.push("carry-the-weight"); // week of Mar 27
  return out;
}

/* --------------------------- Local days ---------------------------- */
/* Streak and journal trials run on the MEMBER's local day. The
 * server never accepts a client-claimed date for a past day: the day
 * key is computed here from the server's clock plus the member's
 * reported UTC offset, and entries exist only for the day they are
 * written. No backfilling, by construction. */

export function localDayKey(nowMs: number, tzOffsetMinutes: number): string {
  const shifted = new Date(nowMs + tzOffsetMinutes * 60000);
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`;
}

export function addDaysToKey(dayKey: string, days: number): string {
  const [y = 1970, m = 1, d = 1] = dayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export function dayDiff(aKey: string, bKey: string): number {
  const pa = aKey.split("-").map(Number);
  const pb = bKey.split("-").map(Number);
  const a = Date.UTC(pa[0]!, pa[1]! - 1, pa[2]!);
  const b = Date.UTC(pb[0]!, pb[1]! - 1, pb[2]!);
  return Math.round((b - a) / 86400000);
}

/* --------------------- Windowed GPS evaluation --------------------- */

export interface TrialRunLike {
  startedAtMs: number;
  distanceM: number;
  packWeightLbs: number | null;
  /** "run" | "carry" (loaded-carry segment). */
  kind: string;
}

/** Miles from ordinary runs inside [startMs, endMs]. Carry segments
 * are not miles for window trials — they are their own currency. */
export function milesInWindow(runs: readonly TrialRunLike[], startMs: number, endMs: number): number {
  let m = 0;
  for (const r of runs) {
    if (r.kind === "carry") continue;
    if (r.startedAtMs >= startMs && r.startedAtMs <= endMs) m += r.distanceM;
  }
  return m / METERS_PER_MILE;
}

/** Pound-miles from runs whose pack meets the division's minimum,
 * inside the window (the Crucible's pack rule: the miles only count
 * at the declared pack weight). */
export function qualifyingMilesInWindow(
  runs: readonly TrialRunLike[],
  startMs: number,
  endMs: number,
  minPackLbs: number,
): number {
  let m = 0;
  for (const r of runs) {
    if (r.kind === "carry") continue;
    if (r.startedAtMs < startMs || r.startedAtMs > endMs) continue;
    if (minPackLbs > 0 && (!r.packWeightLbs || r.packWeightLbs < minPackLbs)) continue;
    m += r.distanceM;
  }
  return m / METERS_PER_MILE;
}

/* The Crucible: window opens at the attempt start; target 48 miles. */
export const CRUCIBLE_TARGET_MILES = 48;
export const CRUCIBLE_WINDOW_MS = 54 * 3600000;
export const CRUCIBLE_PACK_LBS: Record<string, number> = {
  "crucible-full": 45,
  "crucible-light": 25,
  "crucible-unloaded": 0,
};

/* The Frozen Seventy-Eight divisions: [miles, windowDays]. */
export const FROZEN_DIVISIONS: Record<string, { miles: number; days: number }> = {
  "frozen-full": { miles: 78, days: 13 },
  "frozen-long-road": { miles: 78, days: 21 },
  "frozen-first-leg": { miles: 39, days: 13 },
};

/* ------------------------- The Doss Carry -------------------------- */
/* A carry = one GPS-logged loaded-carry segment of 50–200 m at a
 * declared load of at least 45 lbs. The segment caps live in the
 * saveRun validation; counting lives here. */

export const DOSS_MIN_LOAD_LBS = 45;
export const DOSS_MIN_SEGMENT_M = 50;
export const DOSS_MAX_SEGMENT_M = 200;
export const DOSS_WINDOW_MS = 7 * 86400000;
export const DOSS_DIVISIONS: Record<string, number> = {
  "doss-full": 75,
  "doss-count": 50,
  "doss-first": 25,
};
/** Team division: a member qualifies for the team's division when
 * the unit's combined carries reach the target and the member
 * personally logged at least this many. */
export const DOSS_TEAM_MIN_PERSONAL = 10;

export function carriesInWindow(runs: readonly TrialRunLike[], startMs: number, endMs: number): number {
  let n = 0;
  for (const r of runs) {
    if (r.kind !== "carry") continue;
    if (r.startedAtMs >= startMs && r.startedAtMs <= endMs) n += 1;
  }
  return n;
}

/* --------------------------- Streak engine ------------------------- */
/* Server-timestamped daily records, no backfill. Hold the Hill adds
 * ONE resupply per attempt: a single missed day covered by double
 * activity the following day. */

export interface StreakResult {
  /** Length of the chain still alive (ending today or yesterday). */
  currentChain: number;
  /** Longest valid chain inside the evaluated span. */
  bestChain: number;
  /** Whether the best chain used its resupply. */
  bestUsedResupply: boolean;
  /** Whether the current chain has used its resupply. */
  currentUsedResupply: boolean;
  /** True while a completion is still reachable without restarting:
   * the chain is alive (last held day is today or yesterday, or a
   * miss is pending that tomorrow's double activity can cover). */
  alive: boolean;
  /** A miss is waiting on tomorrow's double activity to cover it. */
  resupplyPending: boolean;
}

export function evaluateStreak(
  dayCounts: ReadonlyMap<string, number>,
  startKey: string,
  todayKey: string,
  allowResupply: boolean,
): StreakResult {
  let chain = 0;
  let best = 0;
  let bestResupply = false;
  let usedResupply = false;
  let pendingMiss = false;
  const span = dayDiff(startKey, todayKey);
  for (let i = 0; i <= span; i++) {
    const key = addDaysToKey(startKey, i);
    const isToday = key === todayKey;
    const c = dayCounts.get(key) ?? 0;
    if (c >= 1) {
      if (pendingMiss) {
        if (allowResupply && !usedResupply && c >= 2) {
          usedResupply = true;
          chain += 2; // the covered miss + today
          pendingMiss = false;
        } else {
          // The miss stands: the old chain ended two days ago.
          chain = 1;
          usedResupply = false;
          pendingMiss = false;
        }
      } else {
        chain += 1;
      }
    } else if (!isToday) {
      if (pendingMiss) {
        // Second consecutive miss — the chain is dead.
        chain = 0;
        usedResupply = false;
        pendingMiss = false;
      } else if (chain > 0) {
        pendingMiss = true;
      }
    }
    // Today with no activity yet changes nothing: the day isn't over.
    if (chain > best) {
      best = chain;
      bestResupply = usedResupply;
    }
  }
  const alive = chain > 0 || pendingMiss;
  return {
    currentChain: pendingMiss ? chain : chain,
    bestChain: best,
    bestUsedResupply: bestResupply,
    currentUsedResupply: usedResupply,
    alive,
    resupplyPending: pendingMiss,
  };
}

/** Stockdale: strict consecutive days, no resupply. The next prompt
 * index is the current chain length (prompts are fixed 1..30). */
export function stockdaleChain(entryDays: readonly string[], todayKey: string): { chain: number; alive: boolean; lastDay: string | null } {
  const days = [...new Set(entryDays)].sort();
  if (days.length === 0) return { chain: 0, alive: true, lastDay: null };
  let chain = 1;
  for (let i = days.length - 1; i > 0; i--) {
    if (dayDiff(days[i - 1]!, days[i]!) === 1) chain += 1;
    else break;
  }
  const lastDay = days[days.length - 1]!;
  const alive = dayDiff(lastDay, todayKey) <= 1;
  return { chain: alive ? chain : 0, alive, lastDay };
}

/* ------------------------- Hold the Hill --------------------------- */

export const HILL_DIVISIONS: Record<string, number> = {
  "hill-full": 77,
  "hill-perimeter": 40,
  "hill-first-week": 7,
};
/** A logged workout counts toward the Hill at this many minutes. */
export const HILL_MIN_WORKOUT_MINUTES = 20;
/** A run counts toward the Hill at this distance. */
export const HILL_MIN_RUN_M = METERS_PER_MILE;

/* --------------------------- Stockdale ----------------------------- */

export const STOCKDALE_TARGET_DAYS = 30;
/** Journal floor: long enough that one sentence can't pass, short
 * enough for a tired Marine at 2200. */
export const STOCKDALE_MIN_CHARS = 140;

/* ---------------------- The Norwegian Foot March ------------------- */
/* Royal Norwegian Embassy, Consolidated Skill Badge Manual, Foot
 * March procedures v1.8 (June 2026). 30 km with a rucksack of at
 * least 11 kg (24.25 lbs) DRY weight. Times are hours:minutes in the
 * manual; stored here as minutes. */

export const NORWEGIAN_DISTANCE_M = 30000;
export const NORWEGIAN_HALF_DISTANCE_M = 15000;
export const NORWEGIAN_MIN_PACK_KG = 11;
export const NORWEGIAN_MIN_PACK_LBS = 24.25;

export const NORWEGIAN_AGE_BANDS = ["18-20", "21-34", "35-42", "43-49", "50-54", "55-59", "60+"] as const;
export type NorwegianAgeBand = (typeof NORWEGIAN_AGE_BANDS)[number];

/** [men, women] standard in minutes, per age band. */
export const NORWEGIAN_STANDARDS_MIN: Record<NorwegianAgeBand, [number, number]> = {
  "18-20": [275, 325],
  "21-34": [270, 315],
  "35-42": [275, 325],
  "43-49": [280, 330],
  "50-54": [290, 340],
  "55-59": [300, 350],
  "60+": [315, 360],
};

export function norwegianStandardMinutes(band: string, sex: "male" | "female"): number | null {
  const row = NORWEGIAN_STANDARDS_MIN[band as NorwegianAgeBand];
  if (!row) return null;
  return sex === "male" ? row[0] : row[1];
}

export interface NorwegianJudgement {
  divisionId: string | null;
  /** Why the best division is what it is (honest record text). */
  note: string;
}

/** Judge one saved run as a Norwegian attempt. The run must carry a
 * declared pack weight of at least 11 kg. */
export function judgeNorwegian(args: {
  distanceM: number;
  durationSec: number;
  packWeightLbs: number | null;
  ageBand: string;
  sex: "male" | "female";
}): NorwegianJudgement {
  const { distanceM, durationSec, packWeightLbs, ageBand, sex } = args;
  if (!packWeightLbs || packWeightLbs < NORWEGIAN_MIN_PACK_LBS) {
    return { divisionId: null, note: "No qualifying pack weight on the run — the standard is 11 kg (24.25 lbs) dry." };
  }
  const std = norwegianStandardMinutes(ageBand, sex);
  if (std === null) return { divisionId: null, note: "Unknown age band." };
  const minutes = durationSec / 60;
  if (distanceM >= NORWEGIAN_DISTANCE_M) {
    if (minutes <= std) {
      return { divisionId: "norwegian-standard", note: `30 km in standard time (${std} min allowed for ${ageBand} ${sex}).` };
    }
    return { divisionId: "norwegian-finisher", note: "30 km completed at standard weight, outside the time standard." };
  }
  if (distanceM >= NORWEGIAN_HALF_DISTANCE_M && minutes <= std / 2) {
    return { divisionId: "norwegian-half", note: "15 km at standard weight inside the pro-rated time." };
  }
  return { divisionId: null, note: "Short of the half distance, or outside the pro-rated time for it." };
}

/** Norwegian career device from full-standard completions: the real
 * badge runs bronze (1st), silver (2nd–4th), gold (5th), at most one
 * counting completion per calendar year. */
export function norwegianDevice(completionYears: readonly number[]): { count: number; device: string } {
  const years = [...new Set(completionYears)].sort((a, b) => a - b);
  const count = years.length;
  const device = count >= 5 ? "gold device" : count >= 2 ? "silver device" : count === 1 ? "base ribbon" : "none";
  return { count, device };
}

/* --------------------------- Morse code ---------------------------- */

export const MORSE_CODE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.", "0": "-----",
};

export function morseOfWord(word: string): string | null {
  const out: string[] = [];
  for (const ch of word.toUpperCase()) {
    const code = MORSE_CODE[ch];
    if (!code) return null;
    out.push(code);
  }
  return out.join(" ");
}

/** One key element: how long the key was held, and the gap after it. */
export interface MorseElement {
  downMs: number;
  upMs: number;
}

/** Judge a keyed word from its element timings. The unit is the
 * nominal unit at the test speed (unit = 1200/wpm ms); an element is
 * a dit below two units and a dah above; a gap of two units or more
 * ends a letter. Ratios judged within that tolerance, per the spec. */
export function decodeMorseSend(elements: readonly MorseElement[], wpm: number): string {
  const unit = 1200 / wpm;
  const letters: string[] = [];
  let current = "";
  elements.forEach((el, i) => {
    current += el.downMs < 2 * unit ? "." : "-";
    const last = i === elements.length - 1;
    if (last || el.upMs >= 2 * unit) {
      letters.push(current);
      current = "";
    }
  });
  const byCode = new Map(Object.entries(MORSE_CODE).map(([ch, code]) => [code, ch]));
  return letters.map((code) => byCode.get(code) ?? "?").join("");
}

export function judgeMorseSend(word: string, elements: readonly MorseElement[], wpm: number): boolean {
  if (elements.length === 0) return false;
  return decodeMorseSend(elements, wpm) === word.toUpperCase();
}

/* ------------------------- The Denton Code ------------------------- */

export const DENTON_WPM: Record<string, number> = { "denton-full": 12, "denton-student": 8 };
export const DENTON_RECEIVE_WORDS = 10;
export const DENTON_RECEIVE_PASS: Record<string, number> = { "denton-full": 9, "denton-student": 8 };
export const DENTON_SEND_WORDS = 5;
export const DENTON_SEND_PASS: Record<string, number> = { "denton-full": 4, "denton-student": 3 };
/** The final transmission is always this word, unnamed beforehand. */
export const DENTON_FINAL_WORD = "TORTURE";

export const DENTON_WORD_POOL = [
  "MARINE", "HONOR", "COURAGE", "SEMPER", "FIDELIS", "ANCHOR", "EAGLE", "GLOBE",
  "FIRST", "TO", "FIGHT", "VALOR", "DUTY", "TRUST", "SIGNAL", "WATCH",
  "GUARD", "POST", "RELIEF", "COLORS", "RETREAT", "REVEILLE", "TAPS",
  "LIBERTY", "FREEDOM", "BRAVE", "STRONG", "READY", "ALERT", "STAND", "FAST",
  "HOLD", "LINE", "NORTH", "SOUTH", "EAST", "WEST", "BEACH", "RIDGE", "HILL",
];

/* ------------------------- Seeded random --------------------------- */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(items: readonly T[], rnd: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function pickN<T>(items: readonly T[], n: number, rnd: () => number): T[] {
  return shuffled(items, rnd).slice(0, n);
}

/* --------------------- Denton test assembly ------------------------ */

export interface DentonTestPayload {
  divisionId: string;
  wpm: number;
  receiveWords: string[];
  sendWords: string[];
  finalWord: string;
  /** Student division only: the one in-sitting retake, once used. */
  retakeUsed?: boolean;
  /** Section grades once submitted (server-side record). */
  grades?: DentonGrades;
}

export interface DentonGrades {
  receiveCorrect: number;
  sendCorrect: number;
  finalCorrect: boolean;
  passed: boolean;
  failedSections: ("receive" | "send" | "final")[];
}

export function buildDentonTest(divisionId: string, seed: number): DentonTestPayload {
  const rnd = mulberry32(seed);
  const receiveWords = pickN(DENTON_WORD_POOL, DENTON_RECEIVE_WORDS, rnd);
  const sendWords = pickN(
    DENTON_WORD_POOL.filter((w) => !receiveWords.includes(w)),
    DENTON_SEND_WORDS,
    rnd,
  );
  return {
    divisionId,
    wpm: DENTON_WPM[divisionId] ?? 12,
    receiveWords,
    sendWords,
    finalWord: DENTON_FINAL_WORD,
  };
}

export function gradeDenton(
  payload: DentonTestPayload,
  answers: { receive: string[]; send: MorseElement[][]; final: string },
): DentonGrades {
  const norm = (s: string) => s.trim().toUpperCase();
  let receiveCorrect = 0;
  payload.receiveWords.forEach((w, i) => {
    if (norm(answers.receive[i] ?? "") === w) receiveCorrect += 1;
  });
  let sendCorrect = 0;
  payload.sendWords.forEach((w, i) => {
    if (answers.send[i] && judgeMorseSend(w, answers.send[i]!, payload.wpm)) sendCorrect += 1;
  });
  const finalCorrect = norm(answers.final) === payload.finalWord;
  const failedSections: DentonGrades["failedSections"] = [];
  if (receiveCorrect < (DENTON_RECEIVE_PASS[payload.divisionId] ?? 9)) failedSections.push("receive");
  if (sendCorrect < (DENTON_SEND_PASS[payload.divisionId] ?? 4)) failedSections.push("send");
  if (!finalCorrect) failedSections.push("final");
  return { receiveCorrect, sendCorrect, finalCorrect, passed: failedSections.length === 0, failedSections };
}

/* -------------------- Code Talker test assembly --------------------- */

export const TALKER_TERM_QUESTIONS = 50;
export const TALKER_TERM_PASS = 45; // 90%
export const TALKER_SPELL_WORDS = 5;

export const TALKER_SPELL_POOL = ["GUAM", "TARAWA", "SAIPAN", "TINIAN", "PELEIU", "OKINAWA", "MARINE", "CORPS", "NAVY", "IWO"];

export interface TalkerTermQuestion {
  entryIndex: number;
  /** "navajo-to-english" shows the Navajo word; the reverse shows the term. */
  direction: "navajo-to-english" | "english-to-navajo";
  optionIndexes: number[];
}

export interface TalkerSpellLetter {
  letter: string;
  /** Four Navajo words to choose from; exactly one belongs to the letter. */
  options: string[];
}

export interface TalkerSpellWord {
  word: string;
  letters: TalkerSpellLetter[];
}

export interface TalkerTestPayload {
  divisionId: string;
  termQuestions: TalkerTermQuestion[];
  spellWords: TalkerSpellWord[];
  /** Navajo word sequence of the transmission, and its English. */
  transmissionNavajo: string[];
  transmissionEnglish: string;
  grades?: TalkerGrades;
}

export interface TalkerGrades {
  termsCorrect: number;
  termsTotal: number;
  spellLetterErrors: number;
  spellPassed: boolean;
  transmissionCorrect: boolean;
  passed: boolean;
}

export function buildCodeTalkerTest(divisionId: string, seed: number): TalkerTestPayload {
  const rnd = mulberry32(seed);
  // Terms: 50 questions, mixed direction, 4 options each. Distractors
  // never share the answer's Navajo word (the 1945 dictionary itself
  // reuses some words for several English terms — a question whose
  // options contained two entries with the same Navajo word would be
  // unfair, so they are excluded by construction).
  const termQuestions: TalkerTermQuestion[] = pickN(
    NAVAJO_TERMS.map((_, i) => i),
    TALKER_TERM_QUESTIONS,
    rnd,
  ).map((entryIndex) => {
    const answer = NAVAJO_TERMS[entryIndex]!;
    const pool = NAVAJO_TERMS.map((e, i) => ({ e, i })).filter(
      ({ e, i }) => i !== entryIndex && e.navajo !== answer.navajo && e.term !== answer.term,
    );
    const distractors = pickN(pool, 3, rnd).map((d) => d.i);
    return {
      entryIndex,
      direction: rnd() < 0.5 ? "navajo-to-english" : "english-to-navajo",
      optionIndexes: shuffled([entryIndex, ...distractors], rnd),
    } as TalkerTermQuestion;
  });
  // Alphabet: spell 5 words; per letter, four candidate words, one of
  // which is that letter's (any of its alternates is correct).
  const spellWords: TalkerSpellWord[] = pickN(TALKER_SPELL_POOL, TALKER_SPELL_WORDS, rnd).map((word) => ({
    word,
    letters: word.split("").map((letter) => {
      const mine = NAVAJO_ALPHABET.find((r) => r.letter === letter)!;
      const others = pickN(NAVAJO_ALPHABET.filter((r) => r.letter !== letter), 3, rnd);
      return {
        letter,
        options: shuffled([mine.words[0]!.navajo, ...others.map((r) => r.words[0]!.navajo)], rnd),
      };
    }),
  }));
  // Transmission: two dictionary terms + one spelled word, the way a
  // receiving code talker actually worked.
  const tTerms = pickN(NAVAJO_TERMS.filter((e) => e.category !== "months"), 2, rnd);
  const spelled = pickN(TALKER_SPELL_POOL.filter((w) => !spellWords.some((s) => s.word === w)), 1, rnd)[0] ?? "GUAM";
  const spelledNavajo = spelled.split("").map((ch) => {
    const row = NAVAJO_ALPHABET.find((r) => r.letter === ch)!;
    return row.words[0]!.navajo;
  });
  return {
    divisionId,
    termQuestions,
    spellWords,
    transmissionNavajo: [...tTerms.map((t) => t.navajo), ...spelledNavajo],
    transmissionEnglish: `${tTerms.map((t) => t.term).join(" ")} ${spelled}`.toUpperCase(),
  };
}

export function gradeCodeTalker(
  payload: TalkerTestPayload,
  answers: { terms: number[]; spell: string[][]; transmission: string },
): TalkerGrades {
  let termsCorrect = 0;
  payload.termQuestions.forEach((q, i) => {
    if (answers.terms[i] === q.entryIndex) termsCorrect += 1;
  });
  let spellLetterErrors = 0;
  payload.spellWords.forEach((sw, wi) => {
    sw.letters.forEach((l, li) => {
      const chosen = (answers.spell[wi]?.[li] ?? "").toUpperCase();
      const row = NAVAJO_ALPHABET.find((r) => r.letter === l.letter)!;
      if (!row.words.some((w) => w.navajo === chosen)) spellLetterErrors += 1;
    });
  });
  const spellPassed = spellLetterErrors <= 1;
  const norm = (s: string) => s.trim().toUpperCase().replace(/\s+/g, " ");
  const transmissionCorrect = norm(answers.transmission) === norm(payload.transmissionEnglish);
  const termsPassed = termsCorrect >= TALKER_TERM_PASS;
  const passed =
    payload.divisionId === "talker-first-platoon"
      ? termsPassed
      : termsPassed && spellPassed && transmissionCorrect;
  return {
    termsCorrect,
    termsTotal: payload.termQuestions.length,
    spellLetterErrors,
    spellPassed,
    transmissionCorrect,
    passed,
  };
}

/** Retest lockout after a failed knowledge test (both test trials). */
export const TEST_RETEST_LOCKOUT_MS = 24 * 3600000;
