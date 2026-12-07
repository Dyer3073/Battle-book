/* ------------------------------------------------------------------ */
/* Phase 2 challenges (Dec 6, 2026): Carry the Weight, The Gauntlet,  */
/* and Card Check — all FREE features. Canonical constants live here; */
/* the client mirrors what it needs for display (client/src/         */
/* runtracker.ts for the ruck tiers, CardCheckView for task labels).  */
/* Nothing in this file gates, limits, or prices anything.            */
/* ------------------------------------------------------------------ */

export const METERS_PER_MILE = 1609.344;

/* ------------------------- Carry the Weight ------------------------ */
// The Reckless Challenge. On March 27, 1953, at Outpost Vegas in
// Korea, SSgt Reckless made 51 trips up the hill in a single day,
// carrying 386 rounds of recoilless-rifle ammunition — almost 9,000
// lbs — over about 35 miles under fire. Her loaded work that day
// works out to roughly 3,000 pound-miles; the tiers climb toward it.
export const RECKLESS_STORY =
  "On March 27, 1953, one horse carried 386 rounds — almost five tons — up a Korean hill under fire. Carry her weight.";

export const POUND_MILE_WINDOW_DAYS = 7;

export interface CarryTier {
  id: string;
  name: string;
  /** Pound-miles required inside the rolling window. */
  threshold: number;
}

export const CARRY_TIERS: CarryTier[] = [
  { id: "ctw-bronze", name: "Carry the Weight — COMMON", threshold: 250 },
  { id: "ctw-silver", name: "Carry the Weight — UNCOMMON", threshold: 1000 },
  { id: "ctw-reckless-gold", name: "Reckless Gold", threshold: 3000 },
];

/** Pound-miles for one run: pack pounds × miles (0 for non-rucks). */
export function runPoundMiles(distanceM: number, packWeightLbs: number | null | undefined): number {
  if (!packWeightLbs || packWeightLbs <= 0 || distanceM <= 0) return 0;
  return packWeightLbs * (distanceM / METERS_PER_MILE);
}

export interface RunLike {
  startedAtMs: number;
  distanceM: number;
  packWeightLbs: number | null;
}

/** Pound-miles accumulated in the rolling window ending at nowMs. */
export function poundMilesInWindow(runs: readonly RunLike[], nowMs: number): number {
  const start = nowMs - POUND_MILE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  let total = 0;
  for (const r of runs) {
    if (r.startedAtMs >= start && r.startedAtMs <= nowMs) {
      total += runPoundMiles(r.distanceM, r.packWeightLbs);
    }
  }
  return total;
}

/* ---------------------------- The Gauntlet ------------------------- */
// Unit vs. unit, per calendar month (UTC month keys, "YYYY-MM").
// Score = run miles × GAUNTLET_MILE_POINTS + ruck pound-miles ×
// GAUNTLET_POUND_MILE_POINTS. Workout logs are NOT scored: the app's
// workout_logs table predates profiles and carries no profile id, so
// a workout cannot be honestly attributed to a member. Runs and
// rucks are profile-owned and GPS-recorded — those count.
export const GAUNTLET_MILE_POINTS = 1;
export const GAUNTLET_POUND_MILE_POINTS = 0.1;
export const GAUNTLET_SCORING_NOTE =
  "Points: 1 per run mile + 0.1 per ruck pound-mile, from GPS runs saved in the app. Workout logs don't count yet — the workout log isn't tied to profiles, so it can't be scored honestly.";

export function monthKeyOf(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** [startMs, endMs) of a "YYYY-MM" month key, UTC. */
export function monthWindow(monthKey: string): { startMs: number; endMs: number } {
  const [y = 1970, m = 1] = monthKey.split("-").map(Number);
  return { startMs: Date.UTC(y, m - 1, 1), endMs: Date.UTC(y, m, 1) };
}

export interface GauntletMemberScore {
  runMiles: number;
  poundMiles: number;
  points: number;
}

export function scoreRunsInWindow(
  runs: readonly RunLike[],
  startMs: number,
  endMs: number,
): GauntletMemberScore {
  let runMiles = 0;
  let poundMiles = 0;
  for (const r of runs) {
    if (r.startedAtMs >= startMs && r.startedAtMs < endMs) {
      runMiles += r.distanceM / METERS_PER_MILE;
      poundMiles += runPoundMiles(r.distanceM, r.packWeightLbs);
    }
  }
  return {
    runMiles,
    poundMiles,
    points: runMiles * GAUNTLET_MILE_POINTS + poundMiles * GAUNTLET_POUND_MILE_POINTS,
  };
}

/* ---------------------------- Card Check --------------------------- */
// The coin check, played with Legends cards. A check stays open for
// CARD_CHECK_EXPIRY_MINUTES; ownership resolves from the digital
// binder plus an honor-system physical-card attestation.
export const CARD_CHECK_EXPIRY_MINUTES = 10;

/** Distance a GPS task must cover: one mile, in meters. */
export const CARD_CHECK_GPS_DISTANCE_M = METERS_PER_MILE;

export interface CardCheckTask {
  id: string;
  label: string;
  /** gps = verified by a saved tracker run/ruck; attested = honor system. */
  kind: "gps-run" | "gps-ruck" | "attested";
  /** Written onto the debt when paid. */
  paidHow: string;
}

export const CARD_CHECK_TASKS: CardCheckTask[] = [
  {
    id: "run-1mi",
    label: "Run 1 mile",
    kind: "gps-run",
    paidHow: "1-mile run — GPS verified",
  },
  {
    id: "ruck-1mi",
    label: "Ruck 1 mile (any pack weight)",
    kind: "gps-ruck",
    paidHow: "1-mile ruck — GPS verified",
  },
  {
    id: "burpees-50",
    label: "50 burpees",
    kind: "attested",
    paidHow: "50 burpees — self-attested (honor system)",
  },
  {
    id: "pullups-25",
    label: "25 pull-ups",
    kind: "attested",
    paidHow: "25 pull-ups — self-attested (honor system)",
  },
];

export const CARD_CHECK_TASK_BY_ID = new Map(CARD_CHECK_TASKS.map((t) => [t.id, t]));

/** Does this saved run settle a debt whose chosen task is taskId? */
export function runSettlesTask(
  taskId: string | null,
  distanceM: number,
  packWeightLbs: number | null | undefined,
): boolean {
  const task = taskId ? CARD_CHECK_TASK_BY_ID.get(taskId) : undefined;
  if (!task) return false;
  if (task.kind === "gps-run") return distanceM >= CARD_CHECK_GPS_DISTANCE_M;
  if (task.kind === "gps-ruck") {
    return distanceM >= CARD_CHECK_GPS_DISTANCE_M && !!packWeightLbs && packWeightLbs > 0;
  }
  return false;
}
