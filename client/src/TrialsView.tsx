/* ------------------------------------------------------------------ */
/* The Trials — Fitness → Trials (Dec 7, 2026). Eleven ordeals from  */
/* military history as app challenges, per the design doc            */
/* (~/workspace/battle-book/trials-series-design.md). Every ribbon   */
/* carries its rarity (Legends ladder) and its proof label           */
/* (verification tier). All of it is FREE — the Trials are helpful   */
/* features, never cosmetics, never gated.                           */
/*                                                                   */
/* Judging lives on the server (getTrialsState and the trial         */
/* actions); this file renders state and collects the member's own   */
/* inputs. Journal entries render ONLY here, for their author —      */
/* no other surface in the app reads them.                           */
/* ------------------------------------------------------------------ */

import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import {
  CRISIS_LINE,
  MORSE_CODE,
  MORSE_LESSON_ORDER,
  RARITY_BY_ID,
  STOCKDALE_PROMPTS,
  TRIALS,
  TRIAL_BY_ID,
  TRIAL_SAFETY_LINE,
  spotlightTrialIds,
  type Rarity,
  type TrialDef,
} from "./trials";
import { NAVAJO_ALPHABET, NAVAJO_TERMS } from "./navajoCode";
import { fmtClock } from "./runtracker";

type TrialsState = ApiResponse<typeof api, "getTrialsState">;
type Completion = TrialsState["completions"][number];

const btnPrimary =
  "rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)] disabled:opacity-50";
const btnGhost =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)] disabled:opacity-50";
const cardCls = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4";
const inputCls =
  "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const labelCls = "mb-1 block text-sm font-semibold text-[var(--text)]";

function tzOffsetMinutes(): number {
  return -new Date().getTimezoneOffset();
}

export function useTrialsState() {
  return useQuery({
    queryKey: ["trials-state"],
    queryFn: () => api.getTrialsState({ tzOffsetMinutes: tzOffsetMinutes() }),
  });
}

function useTrialsMutation<TArgs>(fn: (args: TArgs) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["trials-state"] });
      void queryClient.invalidateQueries({ queryKey: ["lp-gauntlet"] });
      void queryClient.invalidateQueries({ queryKey: ["runs"] });
    },
  });
}

/* ------------------------------ Bits ------------------------------- */

export function RarityChip({ rarity, className = "" }: { rarity: Rarity | string; className?: string }) {
  const info = RARITY_BY_ID.get(rarity as Rarity);
  if (!info) return null;
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold text-white ${className}`}
      style={{ backgroundColor: info.color }}
    >
      {info.label}
    </span>
  );
}

export function RibbonSwatch({
  colors,
  earned,
  name,
}: {
  colors: [string, string, string];
  earned: boolean;
  name: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${name} ribbon${earned ? "" : " (not earned)"}`}
      className="mx-auto flex h-6 w-24 overflow-hidden rounded-sm border border-black/30"
      style={{ filter: earned ? undefined : "grayscale(1) brightness(0.6)", opacity: earned ? 1 : 0.55 }}
    >
      {colors.map((c, i) => (
        <span key={i} className="h-full flex-1" style={{ backgroundColor: c }} />
      ))}
    </div>
  );
}

function bestCompletion(completions: Completion[], trialId: string): Completion | null {
  const mine = completions.filter((c) => c.trialId === trialId);
  if (mine.length === 0) return null;
  const tierRank = (t: string) => (t === "tier1" ? 0 : t === "tier2" ? 1 : t === "mixed" ? 1 : 2);
  const rarityRank = (r: string) => RARITY_BY_ID.get(r as Rarity)?.label ? ["LEGENDARY", "EPIC", "RARE", "UNCOMMON", "COMMON"].indexOf((RARITY_BY_ID.get(r as Rarity)?.label ?? "COMMON")) : 5;
  return [...mine].sort((a, b) => rarityRank(a.rarity) - rarityRank(b.rarity) || tierRank(a.verificationTier) - tierRank(b.verificationTier))[0] ?? null;
}

function SafetyBlock({ trial }: { trial: TrialDef }) {
  return (
    <div className="rounded-[var(--radius)] bg-[var(--amber-bg)] p-3">
      <p className="text-sm font-bold text-[var(--amber)]">{TRIAL_SAFETY_LINE}</p>
      {trial.safety.map((s, i) => (
        <p key={i} className="mt-1 text-sm text-[var(--text)]">
          {s}
        </p>
      ))}
      {(trial.id === "murph" || trial.id === "chad-1000x" || trial.id === "stockdale-30") && (
        <p className="mt-2 text-sm font-bold text-[var(--text)]">{CRISIS_LINE}</p>
      )}
    </div>
  );
}

/* --------------------------- Trials home --------------------------- */

export function TrialsView() {
  const stateQ = useTrialsState();
  const [selected, setSelected] = useState<string | null>(null);
  const spotlights = useMemo(() => spotlightTrialIds(Date.now()), []);
  const spotlightIds = new Set(spotlights.map((s) => s.id));

  if (selected) {
    const trial = TRIAL_BY_ID.get(selected);
    if (trial) {
      return (
        <div>
          <button type="button" onClick={() => setSelected(null)} className={btnGhost} aria-label="Back to all Trials">
            ← All Trials
          </button>
          <div className="mt-3">
            <TrialDetail trial={trial} state={stateQ.data ?? null} />
          </div>
        </div>
      );
    }
  }

  const state = stateQ.data;
  const ordered = [...TRIALS].sort((a, b) => {
    const sa = spotlightIds.has(a.id) ? 0 : 1;
    const sb = spotlightIds.has(b.id) ? 0 : 1;
    return sa - sb || a.number - b.number;
  });
  return (
    <div>
      <p className="text-base text-[var(--text)]">
        Eleven ordeals from military history, turned into challenges you can attempt in the app. Every ribbon carries two
        marks: its <strong>rarity</strong> — how much the achievement weighs — and its <strong>proof label</strong> — how
        completion was verified. Trials are always open; the calendar only spotlights them.
      </p>
      <p className="mt-2 rounded-[var(--radius)] bg-[var(--amber-bg)] p-3 text-sm font-bold text-[var(--amber)]">
        {TRIAL_SAFETY_LINE}
      </p>
      {stateQ.isPending && <p className="mt-3 text-base text-[var(--dim)]">Loading the Trials…</p>}
      {stateQ.isError && (
        <p className="mt-3 rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">
          The Trials couldn't load. Check your connection and try again.
        </p>
      )}
      {/* The Trials Wall lives on the Trials page (moved off the
          member profile/Home Dec 7, 2026 — Trials page only). */}
      <TrialsWall />
      <ul className="mt-4 space-y-3">
        {ordered.map((trial) => {
          const completion = state ? bestCompletion(state.completions, trial.id) : null;
          const attempt = state?.attempts.find((a) => a.trialId === trial.id && a.status === "active");
          const topRarity = trial.divisions[0]?.rarity ?? "common";
          const spot = spotlights.find((s) => s.id === trial.id);
          return (
            <li key={trial.id}>
              <button
                type="button"
                onClick={() => setSelected(trial.id)}
                className="block w-full text-left"
                aria-label={`Open Trial ${trial.number}: ${trial.name}`}
              >
                <div className={cardCls}>
                  <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: RARITY_BY_ID.get(topRarity)?.color }} />
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display text-lg font-bold text-[var(--text)]">
                      #{trial.number} {trial.name}
                    </p>
                    <RarityChip rarity={completion ? (completion.rarity as Rarity) : topRarity} />
                  </div>
                  {spot && <p className="mt-1 text-sm font-bold text-[var(--accent-word)]">★ {spot.label}</p>}
                  <p className="mt-1 text-sm text-[var(--text)]">{trial.oneLiner}</p>
                  <p className="mt-1 text-xs text-[var(--dim)]">
                    {trial.windowLabel} · {trial.verificationLabel}
                  </p>
                  {completion ? (
                    <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">
                      Earned — {completion.ribbonName}
                      {completion.team ? " (Team)" : ""} · {completion.proofLabel}
                    </p>
                  ) : attempt ? (
                    <p className="mt-2 text-sm font-semibold text-[var(--text)]">
                      In progress — {attempt.progressLabel}
                      {attempt.targetMet ? " · Target met — claim it" : ""}
                    </p>
                  ) : trial.id === "carry-the-weight" && state ? (
                    <p className="mt-2 text-sm font-semibold text-[var(--text)]">
                      {Math.round(state.carryPoundMiles7d).toLocaleString()} lb-mi in the last 7 days
                    </p>
                  ) : null}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------------------- Trials Wall -------------------------- */
/* On the Trials page (moved here from the member profile/Home on
 * Dec 7, 2026 at Christian's order — Trials page only): all eleven
 * Trial ribbons in rarity order, LEGENDARY first — earned in full
 * color with rarity + proof label, unearned dimmed with the
 * requirement printed. */

export function TrialsWall() {
  const stateQ = useTrialsState();
  const state = stateQ.data;
  if (!state) return null;
  const rarityOrder = ["legendary", "epic", "rare", "uncommon", "common"];
  const ordered = [...TRIALS].sort((a, b) => {
    const ra = rarityOrder.indexOf(a.divisions[0]?.rarity ?? "common");
    const rb = rarityOrder.indexOf(b.divisions[0]?.rarity ?? "common");
    return ra - rb || a.number - b.number;
  });
  const earnedCount = ordered.filter((t) => bestCompletion(state.completions, t.id) || (t.id === "carry-the-weight" && state.carryPoundMiles7d >= 250)).length;
  return (
    <section aria-label="Trials Wall" className={`${cardCls} mt-4`}>
      <p className="text-xs font-bold tracking-wide text-[var(--dim)]">
        TRIALS WALL — {earnedCount} OF {TRIALS.length} EARNED
      </p>
      <ul className="mt-3 grid grid-cols-3 gap-3">
        {ordered.map((trial) => {
          const completion = bestCompletion(state.completions, trial.id);
          const ctwEarned = trial.id === "carry-the-weight" && state.carryPoundMiles7d >= 250;
          const earned = !!completion || ctwEarned;
          const rarity = (completion?.rarity ?? (ctwEarned ? (state.carryPoundMiles7d >= 3000 ? "epic" : state.carryPoundMiles7d >= 1000 ? "uncommon" : "common") : trial.divisions[0]?.rarity)) as Rarity;
          return (
            <li key={trial.id} className="text-center">
              <RibbonSwatch colors={trial.colors} earned={earned} name={trial.ribbonName} />
              <p className={`mt-1 text-sm font-bold ${earned ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>{trial.ribbonName}</p>
              <p className="text-xs font-bold" style={{ color: RARITY_BY_ID.get(rarity)?.color }}>
                {RARITY_BY_ID.get(rarity)?.label}
              </p>
              {completion ? (
                <p className="text-xs text-[var(--dim)]">{completion.proofLabel}</p>
              ) : ctwEarned ? (
                <p className="text-xs text-[var(--dim)]">GPS Verified</p>
              ) : (
                <p className="text-xs text-[var(--dim)]">{trial.divisions[0]?.targetLabel}</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* --------------------------- Trial detail -------------------------- */

function TrialDetail({ trial, state }: { trial: TrialDef; state: TrialsState | null }) {
  const completion = state ? bestCompletion(state.completions, trial.id) : null;
  return (
    <div className="space-y-3">
      <div className={cardCls}>
        <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: RARITY_BY_ID.get(trial.divisions[0]?.rarity ?? "common")?.color }} />
        <p className="mt-2 font-display text-xl font-bold text-[var(--text)]">
          #{trial.number} {trial.name}
        </p>
        <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
          {trial.windowLabel} · {trial.verificationLabel}
        </p>
        {trial.story.map((p, i) => (
          <p key={i} className="mt-2 text-base text-[var(--text)]">
            {p}
          </p>
        ))}
        <ul className="mt-3 space-y-2">
          {trial.divisions.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 rounded-[var(--radius)] bg-[var(--surface-2)] px-3 py-2">
              <span className="text-sm font-semibold text-[var(--text)]">{d.name}</span>
              <span className="flex items-center gap-2">
                <span className="text-xs text-[var(--dim)]">{d.targetLabel}</span>
                <RarityChip rarity={d.rarity} />
              </span>
            </li>
          ))}
        </ul>
        {trial.notes.map((n, i) => (
          <p key={i} className="mt-3 rounded-[var(--radius)] bg-[var(--surface-2)] p-3 text-sm text-[var(--text)]">{n}</p>
        ))}
        {trial.cardId && trial.cardName && (
          <p className="mt-2 text-sm text-[var(--dim)]">📇 Completing this Trial stamps your {trial.cardName} card in the Digital Binder.</p>
        )}
        {completion && (
          <div className="mt-3">
            <RibbonSwatch colors={trial.colors} earned name={trial.ribbonName} />
            <p className="mt-2 text-center text-sm font-bold text-[var(--accent-word)]">
              {completion.ribbonName}
              {completion.team ? " (Team)" : ""} — {completion.proofLabel}
            </p>
          </div>
        )}
      </div>
      <SafetyBlock trial={trial} />
      {trial.id === "carry-the-weight" && <CarryPanel state={state} />}
      {(trial.id === "crucible" || trial.id === "frozen-78") && <WindowPanel trial={trial} state={state} />}
      {trial.id === "doss-carry" && <DossPanel trial={trial} state={state} />}
      {trial.id === "murph" && <MurphPanel state={state} />}
      {trial.id === "norwegian" && <NorwegianPanel state={state} />}
      {trial.id === "chad-1000x" && <ChadPanel state={state} />}
      {trial.id === "stockdale-30" && <StockdalePanel trial={trial} state={state} />}
      {trial.id === "hold-the-hill" && <HillPanel trial={trial} state={state} />}
      {trial.id === "denton-code" && <DentonPanel state={state} />}
      {trial.id === "code-talker" && <TalkerPanel state={state} />}
    </div>
  );
}

type Attempt = TrialsState["attempts"][number];

function attemptFor(state: TrialsState | null, trialId: string): Attempt | null {
  return state?.attempts.find((a) => a.trialId === trialId && a.status === "active") ?? null;
}

/** Division picker + Start / Abandon for attempt-based Trials. The
 * Crucible additionally requires the full readiness attestation —
 * including sleeping and eating normally; there is no sleep or food
 * restriction anywhere in this Trial, by design. */
function AttemptControls({ trial, state, intro }: { trial: TrialDef; state: TrialsState | null; intro?: string }) {
  const attempt = attemptFor(state, trial.id);
  const [divisionId, setDivisionId] = useState(trial.divisions[0]?.id ?? "");
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const startMut = useTrialsMutation(
    (args: {
      trialId: string;
      divisionId: string;
      readiness: { recentLongRucks: boolean; footwearBrokenIn: boolean; routePlanned: boolean; hydrationNutritionPlan: boolean; heatAcknowledged: boolean; sleepEatNormally: boolean } | null;
    }) => api.startTrialAttempt(args),
  );
  const abortMut = useTrialsMutation((args: { attemptId: number }) => api.abortTrialAttempt(args));
  if (attempt) {
    return (
      <div className="mt-3">
        <button type="button" className={btnGhost} disabled={abortMut.isPending} onClick={() => abortMut.mutate({ attemptId: attempt.id })}>
          Abandon attempt
        </button>
        {abortMut.isError && (
          <p className="mt-1 text-sm font-bold text-[var(--red)]" role="alert">
            That didn't save. Try again.
          </p>
        )}
      </div>
    );
  }
  const readinessItems: [string, string][] = [
    ["recentLongRucks", "Recent long rucks done — my body knows this distance"],
    ["footwearBrokenIn", "Footwear broken in and checked"],
    ["routePlanned", "Route planned, with bail-out points"],
    ["hydrationNutritionPlan", "Hydration and food plan ready — I will eat and drink on schedule"],
    ["heatAcknowledged", "I understand the heat rules: shade, water, and stopping are strength, not failure"],
    ["sleepEatNormally", "I slept normally last night and I am eating normally — no sleep or food restriction is part of this Trial"],
  ];
  const isCrucible = trial.id === "crucible";
  const ready = !isCrucible || readinessItems.every(([k]) => checks[k]);
  return (
    <div className="mt-3">
      {intro && <p className="text-base text-[var(--text)]">{intro}</p>}
      {trial.divisions.length > 1 && (
        <div className="mt-2">
          <label className={labelCls} htmlFor={`div-${trial.id}`}>Division</label>
          <select id={`div-${trial.id}`} className={inputCls} value={divisionId} onChange={(e) => setDivisionId(e.target.value)}>
            {trial.divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.targetLabel}
              </option>
            ))}
          </select>
        </div>
      )}
      {isCrucible && (
        <div className="mt-3">
          <p className="text-sm font-bold text-[var(--text)]">Readiness checklist — every item, before the window opens</p>
          <ul className="mt-2 space-y-2">
            {readinessItems.map(([key, label]) => (
              <li key={key}>
                <label className="flex items-start gap-2 text-base text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={!!checks[key]}
                    onChange={(e) => setChecks((c) => ({ ...c, [key]: e.target.checked }))}
                    className="mt-1 h-5 w-5 accent-[var(--accent)]"
                  />
                  {label}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        className={`${btnPrimary} mt-3`}
        disabled={!ready || startMut.isPending}
        onClick={() =>
          startMut.mutate({
            trialId: trial.id,
            divisionId: divisionId || trial.divisions[0]!.id,
            readiness: isCrucible
              ? {
                  recentLongRucks: true,
                  footwearBrokenIn: true,
                  routePlanned: true,
                  hydrationNutritionPlan: true,
                  heatAcknowledged: true,
                  sleepEatNormally: true,
                }
              : null,
          })
        }
      >
        Start this trial
      </button>
      {isCrucible && !ready && <p className="mt-1 text-sm text-[var(--dim)]">Check every readiness item first.</p>}
      {startMut.isError && (
        <p className="mt-1 text-sm font-bold text-[var(--red)]" role="alert">
          The attempt didn't start. Try again.
        </p>
      )}
    </div>
  );
}

function ProgressBar({ attempt }: { attempt: Attempt }) {
  return (
    <div
      className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={attempt.targetMet ? 100 : undefined}
      aria-label={attempt.progressLabel}
    >
      <div className="h-full bg-[var(--accent)]" style={{ width: attempt.targetMet ? "100%" : "35%" }} />
    </div>
  );
}

/* ------------------- Carry the Weight (#0, built) ------------------ */

function CarryPanel({ state }: { state: TrialsState | null }) {
  const pm = state?.carryPoundMiles7d ?? 0;
  const tier = pm >= 3000 ? "Reckless Gold (EPIC)" : pm >= 1000 ? "Silver (UNCOMMON)" : pm >= 250 ? "Bronze (COMMON)" : null;
  return (
    <div className={cardCls}>
      <p className="font-display text-base font-bold text-[var(--text)]">Your last 7 days</p>
      <p className="mt-1 text-base text-[var(--text)]">
        <strong>{Math.round(pm).toLocaleString()} pound-miles</strong>
        {tier ? ` — ${tier} tier standing in this window.` : " — 250 pound-miles earns the Bronze (COMMON) tier."}
      </p>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Log loaded walks from the Run Tracker: mark the run as a ruck with your pack weight. Bronze 250 · Silver 1,000 ·
        Reckless Gold 3,000 pound-miles, rolling 7 days. Judge it live in Fitness → Run Tracker.
      </p>
    </div>
  );
}

/* ---------------- Window trials: Crucible / Frozen 78 --------------- */

function WindowPanel({ trial, state }: { trial: TrialDef; state: TrialsState | null }) {
  const attempt = attemptFor(state, trial.id);
  const claimMut = useTrialsMutation((args: { attemptId: number; divisionId: string | null; team: boolean; tzOffsetMinutes: number }) => api.claimWindowTrial(args));
  return (
    <div className={cardCls}>
      <p className="font-display text-base font-bold text-[var(--text)]">The window</p>
      {!attempt ? (
        <AttemptControls
          trial={trial}
          state={state}
          intro={
            trial.id === "crucible"
              ? "Start opens the 54-hour window. Every qualifying GPS mile you run or ruck inside it counts toward 48, at your division's pack weight."
              : "Start opens the division's window (13 or 21 days). Every GPS mile you run or ruck inside it counts."
          }
        />
      ) : (
        <>
          <p className="mt-1 text-base text-[var(--text)]">
            <strong>{attempt.progressLabel}</strong>
          </p>
          {attempt.windowEndsAt && (
            <p className="mt-1 text-sm text-[var(--dim)]">Window closes {new Date(attempt.windowEndsAt).toLocaleString()}. Log miles in the Run Tracker — mark pack weight for rucks.</p>
          )}
          <ProgressBar attempt={attempt} />
          {attempt.targetMet && (
            <button type="button" className={`${btnPrimary} mt-3`} disabled={claimMut.isPending} onClick={() => claimMut.mutate({ attemptId: attempt.id, divisionId: null, team: false, tzOffsetMinutes: tzOffsetMinutes() })}>
              Claim the ribbon
            </button>
          )}
          {claimMut.isError && (
            <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
              The claim didn't go through — your progress is still saved. Try again.
            </p>
          )}
          {claimMut.isSuccess && <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">Claimed — the ribbon is on your wall.</p>}
          <AttemptControls trial={trial} state={state} />
        </>
      )}
    </div>
  );
}

/* --------------------------- Doss Carry ---------------------------- */

function DossPanel({ trial, state }: { trial: TrialDef; state: TrialsState | null }) {
  const attempt = attemptFor(state, "doss-carry");
  const [weight, setWeight] = useState("45");
  const [dist, setDist] = useState("100");
  const [secs, setSecs] = useState("180");
  const saveMut = useTrialsMutation(
    (args: {
      startedAtMs: number;
      durationSec: number;
      distanceM: number;
      points: [];
      splits: [];
      plannedPoints: [];
      destinationLabel: null;
      plannedDistanceM: null;
      packWeightLbs: number;
      kind: "carry";
    }) => api.saveRun(args),
  );
  const claimMut = useTrialsMutation((args: { attemptId: number; divisionId: string | null; team: boolean; tzOffsetMinutes: number }) => api.claimWindowTrial(args));
  const board = state?.dossTeam ?? null;
  return (
    <div className="space-y-3">
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">Log a carry</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Segments of 50–200 m at 45 lbs or more. Distance measured in the app (the Run Tracker GPS is the most honest
          way); time is your stopwatch. Under 45 lbs or outside the distance band doesn't count.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div>
            <label className={labelCls} htmlFor="doss-weight">Weight (lbs)</label>
            <input id="doss-weight" className={inputCls} inputMode="numeric" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="doss-dist">Distance (m)</label>
            <input id="doss-dist" className={inputCls} inputMode="numeric" value={dist} onChange={(e) => setDist(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="doss-secs">Time (sec)</label>
            <input id="doss-secs" className={inputCls} inputMode="numeric" value={secs} onChange={(e) => setSecs(e.target.value)} />
          </div>
        </div>
        <button
          type="button"
          className={`${btnPrimary} mt-3`}
          disabled={saveMut.isPending}
          onClick={() =>
            saveMut.mutate({
              startedAtMs: Date.now(),
              durationSec: Math.max(1, Math.round(Number(secs) || 0)),
              distanceM: Math.max(1, Math.round(Number(dist) || 0)),
              points: [],
              splits: [],
              plannedPoints: [],
              destinationLabel: null,
              plannedDistanceM: null,
              packWeightLbs: Math.max(0, Number(weight) || 0),
              kind: "carry",
            })
          }
        >
          Save carry
        </button>
        {saveMut.isError && (
          <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
            That carry didn't count — check the band: 50–200 m at 45 lbs or more.
          </p>
        )}
        {saveMut.isSuccess && <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">Carry logged.</p>}
      </div>
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">Your window</p>
        {!attempt ? (
          <AttemptControls trial={trial} state={state} intro="Start opens a 7-day window. Your division sets the count: 75, 50, or 25 qualifying segments." />
        ) : (
          <>
            <p className="mt-1 text-base text-[var(--text)]">
              <strong>{attempt.progressLabel}</strong>
            </p>
            {attempt.windowEndsAt && <p className="mt-1 text-sm text-[var(--dim)]">Window closes {new Date(attempt.windowEndsAt).toLocaleString()}.</p>}
            <ProgressBar attempt={attempt} />
            {attempt.targetMet && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={btnPrimary} disabled={claimMut.isPending} onClick={() => claimMut.mutate({ attemptId: attempt.id, divisionId: null, team: false, tzOffsetMinutes: tzOffsetMinutes() })}>
                  Claim solo ribbon
                </button>
                <button type="button" className={btnGhost} disabled={claimMut.isPending} onClick={() => claimMut.mutate({ attemptId: attempt.id, divisionId: null, team: true, tzOffsetMinutes: tzOffsetMinutes() })}>
                  Claim team ribbon
                </button>
              </div>
            )}
            {claimMut.isError && (
              <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
                That claim didn't hold — the team ribbon also asks 10 carries of your own inside the window, and a unit.
              </p>
            )}
            {claimMut.isSuccess && <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">Claimed.</p>}
            <AttemptControls trial={trial} state={state} />
          </>
        )}
      </div>
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">Team board — last 7 days</p>
        {board ? (
          <p className="mt-1 text-base text-[var(--text)]">
            {board.unitName}: <strong>{board.teamCarries}</strong> team segments · your carries:{" "}
            <strong>{board.myCarries}</strong> · {board.memberCount} members. A team ribbon asks 10+ of your own.
          </p>
        ) : (
          <p className="mt-1 text-sm text-[var(--dim)]">Join a unit in the Leadership Portal to see your team's board and earn the Team ribbon.</p>
        )}
      </div>
    </div>
  );
}

/* ------------------- Witness request status block ------------------- */

function WitnessStatus({ state }: { state: TrialsState | null }) {
  const cancelMut = useTrialsMutation((args: { requestId: number }) => api.cancelWitnessRequest(args));
  const mine = (state?.myWitnessRequests ?? []).filter((r) => r.trialId === "murph" || r.trialId === "chad-1000x");
  if (mine.length === 0) return null;
  return (
    <div className={cardCls}>
      <p className="font-display text-base font-bold text-[var(--text)]">Witness requests</p>
      <ul className="mt-2 space-y-2">
        {mine.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text)]">
            <span>
              {r.trialId === "murph" ? "Murph" : "Chad 1000X"}
              {r.status === "pending" && ` · ${r.confirmations} of ${r.needed} confirmations`}
              {r.status === "confirmed" && " · confirmed — ribbon earned"}
              {r.status === "declined" && " · declined"}
              {r.status === "cancelled" && " · cancelled"}
            </span>
            {r.status === "pending" && (
              <button type="button" className={btnGhost} disabled={cancelMut.isPending} onClick={() => cancelMut.mutate({ requestId: r.id })}>
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-[var(--dim)]">
        Your unit leader can confirm alone, or two unit peers can confirm together — in the Leadership Portal's Gauntlet
        tab. The ribbon lands when the request is confirmed.
      </p>
    </div>
  );
}

/* ------------------------------ Murph ------------------------------- */

function MurphPanel({ state }: { state: TrialsState | null }) {
  const trial = TRIAL_BY_ID.get("murph")!;
  const runs = (state?.recentRuns ?? []).filter((r) => r.kind !== "carry" && r.distanceM >= 1609);
  const [divisionId, setDivisionId] = useState("murph-classic");
  const [runA, setRunA] = useState("");
  const [runB, setRunB] = useState("");
  const [vest, setVest] = useState("20");
  const [mode, setMode] = useState<"witness" | "honor">("witness");
  const submitMut = useTrialsMutation(
    (args: {
      trialId: string;
      divisionId: string;
      mode: "witness" | "honor";
      runIds: number[];
      vestLbs: number | null;
      sessions: number;
      boxInches: number | null;
      loadLbs: number | null;
      pedometerCount: number | null;
      team: boolean;
      tzOffsetMinutes: number;
    }) => api.submitRepCompletion(args),
  );
  return (
    <div className="space-y-3">
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">Log your Murph</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Run the two miles in the Run Tracker first, then pick them here — both must be GPS runs of a full mile, done
          the same day. The reps are yours to witness or to swear to: witnessed earns the Gauntlet bonus (10 points at
          Body Armor and Classic, 5 at Scaled); the honor system earns the ribbon with zero points, and it still counts.
        </p>
        <div className="mt-3">
          <label className={labelCls} htmlFor="murph-div">Division</label>
          <select id="murph-div" className={inputCls} value={divisionId} onChange={(e) => setDivisionId(e.target.value)}>
            {trial.divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.targetLabel}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="murph-a">First mile run</label>
            <select id="murph-a" className={inputCls} value={runA} onChange={(e) => setRunA(e.target.value)}>
              <option value="">Choose a run…</option>
              {runs.map((r) => (
                <option key={r.id} value={r.id}>
                  {new Date(r.startedAt).toLocaleString()} — {(r.distanceM / 1609.34).toFixed(2)} mi
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="murph-b">Second mile run</label>
            <select id="murph-b" className={inputCls} value={runB} onChange={(e) => setRunB(e.target.value)}>
              <option value="">Choose a run…</option>
              {runs.map((r) => (
                <option key={r.id} value={r.id}>
                  {new Date(r.startedAt).toLocaleString()} — {(r.distanceM / 1609.34).toFixed(2)} mi
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="murph-vest">Vest weight (lbs, 0 if none)</label>
            <input id="murph-vest" className={inputCls} inputMode="decimal" value={vest} onChange={(e) => setVest(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="murph-mode">Proof level</label>
            <select id="murph-mode" className={inputCls} value={mode} onChange={(e) => setMode(e.target.value as "witness" | "honor")}>
              <option value="witness">Witness verified — unit confirms</option>
              <option value="honor">Honor system — no witnesses</option>
            </select>
          </div>
        </div>
        <button
          type="button"
          className={`${btnPrimary} mt-3`}
          disabled={submitMut.isPending || !runA || !runB || runA === runB}
          onClick={() =>
            submitMut.mutate({
              trialId: "murph",
              divisionId,
              mode,
              runIds: [Number(runA), Number(runB)],
              vestLbs: Number(vest) || 0,
              sessions: 1,
              boxInches: null,
              loadLbs: null,
              pedometerCount: null,
              team: false,
              tzOffsetMinutes: tzOffsetMinutes(),
            })
          }
        >
          {mode === "witness" ? "Send for witness confirmation" : "Claim on the honor system"}
        </button>
        {submitMut.isError && (
          <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
            That didn't save — the two runs must be different GPS runs of a full mile each, logged the same day within the
            last 72 hours. Witness mode also needs you in a unit, with no other Murph request open.
          </p>
        )}
        {submitMut.isSuccess && (
          <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">
            {mode === "witness" ? "Sent — your unit confirms it in the Leadership Portal." : "Claimed. The ribbon is on your wall."}
          </p>
        )}
      </div>
      <WitnessStatus state={state} />
    </div>
  );
}

/* ---------------------------- Norwegian ----------------------------- */

const NORWEGIAN_AGE_BANDS = ["18-20", "21-34", "35-42", "43-49", "50-54", "55-59", "60+"];

function NorwegianPanel({ state }: { state: TrialsState | null }) {
  const runs = (state?.recentRuns ?? []).filter((r) => r.kind !== "carry" && r.distanceM >= 15000);
  const [runId, setRunId] = useState("");
  const [ageBand, setAgeBand] = useState("21-34");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [note, setNote] = useState<string | null>(null);
  const claimMut = useTrialsMutation((args: { runId: number; ageBand: string; sex: "male" | "female" }) => api.claimNorwegian(args));
  const device = state?.norwegian;
  return (
    <div className={cardCls}>
      <p className="font-display text-base font-bold text-[var(--text)]">Claim against a march</p>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Pick a GPS march of 15 km or more from your recent runs, and your age band and sex — the official table row. The
        app judges distance, time, and the pack weight recorded on the run (11 kg / 24.25 lbs dry minimum). This ribbon
        is a training equivalent, never the Marsjmerket itself.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div>
          <label className={labelCls} htmlFor="nor-run">March</label>
          <select id="nor-run" className={inputCls} value={runId} onChange={(e) => setRunId(e.target.value)}>
            <option value="">Choose a march…</option>
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                {new Date(r.startedAt).toLocaleDateString()} — {(r.distanceM / 1000).toFixed(1)} km in {fmtClock(r.durationSec)}
                {r.packWeightLbs ? ` · ${r.packWeightLbs} lbs` : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="nor-age">Age band</label>
          <select id="nor-age" className={inputCls} value={ageBand} onChange={(e) => setAgeBand(e.target.value)}>
            {NORWEGIAN_AGE_BANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="nor-sex">Sex (table row)</label>
          <select id="nor-sex" className={inputCls} value={sex} onChange={(e) => setSex(e.target.value as "male" | "female")}>
            <option value="male">Men's table</option>
            <option value="female">Women's table</option>
          </select>
        </div>
      </div>
      <button
        type="button"
        className={`${btnPrimary} mt-3`}
        disabled={claimMut.isPending || !runId}
        onClick={() => {
          setNote(null);
          claimMut.mutate(
            { runId: Number(runId), ageBand, sex },
            {
              onSuccess: (res) => {
                const r = res as { ok: boolean; note: string; ribbonName: string };
                setNote(r.ok ? `${r.note} Ribbon earned: ${r.ribbonName}.` : r.note);
              },
            },
          );
        }}
      >
        Check against the standard
      </button>
      {claimMut.isError && (
        <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
          That check didn't run — the march must be one of your own runs. Try again.
        </p>
      )}
      {note && <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">{note}</p>}
      {device && device.careerCount > 0 && (
        <p className="mt-3 text-sm text-[var(--text)]">
          Your device: <strong>{device.device}</strong> — {device.careerCount} qualifying completion
          {device.careerCount === 1 ? "" : "s"} ({device.years.join(", ")}). Bronze for the first, Silver for the second
          through fourth, Gold at five.
        </p>
      )}
    </div>
  );
}

/* ------------------------------ Chad -------------------------------- */

function ChadPanel({ state }: { state: TrialsState | null }) {
  const trial = TRIAL_BY_ID.get("chad-1000x")!;
  const [divisionId, setDivisionId] = useState("chad-standard");
  const [load, setLoad] = useState("30");
  const [box, setBox] = useState("20");
  const [sessions, setSessions] = useState("1");
  const [pedometer, setPedometer] = useState("");
  const [mode, setMode] = useState<"witness" | "honor">("witness");
  const submitMut = useTrialsMutation(
    (args: {
      trialId: string;
      divisionId: string;
      mode: "witness" | "honor";
      runIds: number[];
      vestLbs: number | null;
      boxInches: number | null;
      loadLbs: number | null;
      sessions: number;
      pedometerCount: number | null;
      team: boolean;
      tzOffsetMinutes: number;
    }) => api.submitRepCompletion(args),
  );
  return (
    <div className="space-y-3">
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">Log your Chad</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          1,000 step-ups. Pick your division honestly — the ruck weight is what separates them. Witnessed Expert earns 10
          Gauntlet points, witnessed Standard 5; Slick and honor-system finishes earn the ribbon only. A phone step count
          can ride along as corroboration — it is labeled that way for your witnesses, never presented as proof.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="chad-div">Division</label>
            <select id="chad-div" className={inputCls} value={divisionId} onChange={(e) => setDivisionId(e.target.value)}>
              {trial.divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.targetLabel}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="chad-mode">Proof level</label>
            <select id="chad-mode" className={inputCls} value={mode} onChange={(e) => setMode(e.target.value as "witness" | "honor")}>
              <option value="witness">Witness verified — unit confirms</option>
              <option value="honor">Honor system — no witnesses</option>
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="chad-load">Ruck weight (lbs)</label>
            <input id="chad-load" className={inputCls} inputMode="decimal" value={load} onChange={(e) => setLoad(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="chad-box">Box height (inches)</label>
            <input id="chad-box" className={inputCls} inputMode="decimal" value={box} onChange={(e) => setBox(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="chad-sessions">Sessions it took</label>
            <input id="chad-sessions" className={inputCls} inputMode="numeric" value={sessions} onChange={(e) => setSessions(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="chad-ped">Phone step count (optional)</label>
            <input id="chad-ped" className={inputCls} inputMode="numeric" value={pedometer} onChange={(e) => setPedometer(e.target.value)} placeholder="Corroboration only" />
          </div>
        </div>
        <button
          type="button"
          className={`${btnPrimary} mt-3`}
          disabled={submitMut.isPending}
          onClick={() =>
            submitMut.mutate({
              trialId: "chad-1000x",
              divisionId,
              mode,
              runIds: [],
              vestLbs: null,
              boxInches: Number(box) || null,
              loadLbs: Number(load) || 0,
              sessions: Math.max(1, Math.round(Number(sessions) || 1)),
              pedometerCount: pedometer ? Math.round(Number(pedometer)) : null,
              team: false,
              tzOffsetMinutes: tzOffsetMinutes(),
            })
          }
        >
          {mode === "witness" ? "Send for witness confirmation" : "Claim on the honor system"}
        </button>
        {submitMut.isError && (
          <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
            That didn't save. Witness mode needs you in a unit, with no other Chad request open.
          </p>
        )}
        {submitMut.isSuccess && (
          <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">
            {mode === "witness" ? "Sent — your unit confirms it in the Leadership Portal." : "Claimed. The ribbon is on your wall."}
          </p>
        )}
      </div>
      <WitnessStatus state={state} />
    </div>
  );
}

/* ---------------------------- Stockdale ----------------------------- */

function StockdalePanel({ trial, state }: { trial: TrialDef; state: TrialsState | null }) {
  const attempt = attemptFor(state, "stockdale-30");
  const chain = state?.stockdale;
  const [text, setText] = useState("");
  const submitMut = useTrialsMutation((args: { attemptId: number; body: string; tzOffsetMinutes: number }) => api.submitStockdaleEntry(args));
  const day = chain?.nextPromptDay ?? 1;
  const prompt = STOCKDALE_PROMPTS[Math.min(STOCKDALE_PROMPTS.length - 1, Math.max(0, day - 1))];
  return (
    <div className={cardCls}>
      <p className="font-display text-base font-bold text-[var(--text)]">The chain</p>
      {!attempt ? (
        <>
          <p className="mt-1 text-base text-[var(--text)]">
            Thirty days, one journal entry a day, no makeup days. Start the trial, then write today's entry below.
          </p>
          <AttemptControls trial={trial} state={state} />
        </>
      ) : (
        <>
          <p className="mt-1 text-base text-[var(--text)]">
            <strong>Day {day} of 30</strong> — chain of {chain?.chain ?? 0}. Miss a day and the chain breaks; the attempt
            ends and a new one starts fresh.
          </p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Entries are private: they render on this screen only, for you. No leader view, no export.
          </p>
          {chain?.enteredToday ? (
            <p className="mt-3 rounded-[var(--radius)] bg-[var(--surface-2)] p-3 text-sm font-bold text-[var(--accent-word)]">
              Today's entry is written. The chain holds.
            </p>
          ) : (
            <div className="mt-3">
              <p className="text-sm font-bold text-[var(--text)]">Today's prompt — {prompt?.title}</p>
              {prompt && <p className="mt-1 text-sm text-[var(--dim)]">{prompt.passage}</p>}
              <p className="mt-1 text-base italic text-[var(--text)]">“{prompt?.prompt}”</p>
              <label className={labelCls} htmlFor="stockdale-entry">
                Today's entry (at least 140 characters)
              </label>
              <textarea
                id="stockdale-entry"
                className={inputCls}
                rows={5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write for yourself. Nobody else reads this."
              />
              <p className="mt-1 text-xs text-[var(--dim)]">{text.trim().length} / 140 characters</p>
              <button
                type="button"
                className={`${btnPrimary} mt-2`}
                disabled={submitMut.isPending || text.trim().length < 140}
                onClick={() => submitMut.mutate({ attemptId: attempt.id, body: text, tzOffsetMinutes: tzOffsetMinutes() })}
              >
                Save today's entry
              </button>
              {submitMut.isError && (
                <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
                  That entry didn't save — one entry per day, inside an active attempt.
                </p>
              )}
              {submitMut.isSuccess && <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">Entry saved. Day counted.</p>}
            </div>
          )}
          {chain && chain.entries.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-bold text-[var(--text)]">Your entries</summary>
              <ul className="mt-2 space-y-2">
                {chain.entries.map((e) => (
                  <li key={`${e.localDay}-${e.dayIndex}`} className="rounded-[var(--radius)] bg-[var(--surface-2)] p-3">
                    <p className="text-xs font-bold text-[var(--dim)]">
                      Day {e.dayIndex + 1} · {e.localDay}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text)]">{e.body}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <AttemptControls trial={trial} state={state} />
        </>
      )}
    </div>
  );
}

/* --------------------------- Hold the Hill -------------------------- */

const HILL_TARGETS: Record<string, number> = { "hill-full": 77, "hill-perimeter": 40, "hill-first-week": 7 };

function HillPanel({ trial, state }: { trial: TrialDef; state: TrialsState | null }) {
  const attempt = attemptFor(state, "hold-the-hill");
  const hill = state?.hill;
  const [claimDivision, setClaimDivision] = useState("hill-first-week");
  const claimMut = useTrialsMutation((args: { attemptId: number; divisionId: string | null; team: boolean; tzOffsetMinutes: number }) => api.claimWindowTrial(args));
  const [minutes, setMinutes] = useState("30");
  const [kind, setKind] = useState("workout");
  const [note, setNote] = useState("");
  const logMut = useTrialsMutation((args: { minutes: number; kind: string; note: string; tzOffsetMinutes: number }) => api.logTrialPt(args));
  return (
    <div className="space-y-3">
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">The streak</p>
        {!attempt ? (
          <>
            <p className="mt-1 text-base text-[var(--text)]">
              Start, then hold the hill: a qualifying day is a run of a mile or more, 20+ minutes of logged PT, or a ruck
              day. Divisions at 7, 40, and 77 straight days. One resupply: miss a day and a double day tomorrow (two
              different kinds of activity) covers it — once.
            </p>
            <AttemptControls trial={trial} state={state} />
          </>
        ) : (
          <>
            <p className="mt-1 text-base text-[var(--text)]">
              <strong>{hill?.currentChain ?? 0} days held</strong> (best {hill?.bestChain ?? 0}) — resupply{" "}
              {hill?.resupplyUsed ? "used" : hill?.resupplyPending ? "pending — today must be a double day" : "still in hand"}.
            </p>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {hill?.loggedToday ? "Today counts. The hill holds." : "Today hasn't counted yet — log PT below or go run a mile."}
            </p>
            <div className="mt-2 flex flex-wrap gap-1" aria-hidden="true">
              {Array.from({ length: 77 }, (_, i) => (
                <span
                  key={i}
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: i < (hill?.currentChain ?? 0) ? "var(--accent)" : "var(--surface-2)" }}
                />
              ))}
            </div>
            <div className="mt-3">
              <label className={labelCls} htmlFor="hill-claim-div">Claim a division</label>
              <div className="flex flex-wrap gap-2">
                <select id="hill-claim-div" className={`${inputCls} max-w-xs`} value={claimDivision} onChange={(e) => setClaimDivision(e.target.value)}>
                  {trial.divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {HILL_TARGETS[d.id] ?? "?"} days
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={btnPrimary}
                  disabled={claimMut.isPending || (hill?.bestChain ?? 0) < (HILL_TARGETS[claimDivision] ?? 0)}
                  onClick={() => claimMut.mutate({ attemptId: attempt.id, divisionId: claimDivision, team: false, tzOffsetMinutes: tzOffsetMinutes() })}
                >
                  Claim
                </button>
              </div>
              {(hill?.bestChain ?? 0) < (HILL_TARGETS[claimDivision] ?? 0) && (
                <p className="mt-1 text-sm text-[var(--dim)]">
                  Best chain {hill?.bestChain ?? 0} of {HILL_TARGETS[claimDivision]} days for this division.
                </p>
              )}
              {claimMut.isError && (
                <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
                  That claim didn't hold. Try again.
                </p>
              )}
              {claimMut.isSuccess && <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">Claimed — the attempt stays open for the next division up.</p>}
            </div>
            <AttemptControls trial={trial} state={state} />
          </>
        )}
      </div>
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">Log PT</p>
        <p className="mt-1 text-sm text-[var(--dim)]">Server-dated to today — PT can't be backdated. 20 minutes or more counts toward the Hill.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div>
            <label className={labelCls} htmlFor="hill-min">Minutes</label>
            <input id="hill-min" className={inputCls} inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="hill-kind">Kind</label>
            <select id="hill-kind" className={inputCls} value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="workout">PT session</option>
              <option value="strength">Strength</option>
              <option value="mobility">Mobility / recovery</option>
              <option value="sport">Sport</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="hill-note">Note (optional)</label>
            <input id="hill-note" className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What you did" />
          </div>
        </div>
        <button
          type="button"
          className={`${btnPrimary} mt-3`}
          disabled={logMut.isPending || !(Number(minutes) >= 1)}
          onClick={() => logMut.mutate({ minutes: Math.round(Number(minutes) || 0), kind, note: note.trim(), tzOffsetMinutes: tzOffsetMinutes() })}
        >
          Log today's PT
        </button>
        {logMut.isError && (
          <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
            That log didn't save. Try again.
          </p>
        )}
        {logMut.isSuccess && <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">Logged.</p>}
      </div>
    </div>
  );
}

/* ------------------------- Morse machinery -------------------------- */

type MorseEl = { downMs: number; upMs: number };

const MORSE_BY_CODE = new Map(Object.entries(MORSE_CODE).map(([ch, code]) => [code, ch]));

/** Local mirror of the server's decode — for the tap-key preview only;
 * the server re-decodes from the raw timings at grading time. */
function decodeTapPreview(elements: MorseEl[], wpm: number): string {
  const unit = 1200 / wpm;
  const letters: string[] = [];
  let current = "";
  elements.forEach((el, i) => {
    current += el.downMs < 2 * unit ? "." : "-";
    if (i === elements.length - 1 || el.upMs >= 2 * unit) {
      letters.push(current);
      current = "";
    }
  });
  return letters.map((code) => MORSE_BY_CODE.get(code) ?? "?").join("");
}

function useMorsePlayer() {
  const ctxRef = useRef<AudioContext | null>(null);
  const tokenRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [flash, setFlash] = useState(false);
  const play = async (text: string, wpm: number) => {
    const token = ++tokenRef.current;
    const unit = 1200 / wpm;
    type Seg = { on: boolean; dur: number };
    const segs: Seg[] = [];
    text
      .toUpperCase()
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word, wi) => {
        if (wi > 0) segs.push({ on: false, dur: unit * 7 });
        [...word].forEach((ch, ci) => {
          if (ci > 0) segs.push({ on: false, dur: unit * 3 });
          const code = MORSE_CODE[ch];
          if (!code) return;
          [...code].forEach((sym, si) => {
            if (si > 0) segs.push({ on: false, dur: unit });
            segs.push({ on: true, dur: unit * (sym === "." ? 1 : 3) });
          });
        });
      });
    setPlaying(true);
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        if (!ctxRef.current) ctxRef.current = new AC();
        if (ctxRef.current.state === "suspended") await ctxRef.current.resume();
      }
      const ctx = ctxRef.current;
      for (const seg of segs) {
        if (tokenRef.current !== token) break;
        setFlash(seg.on);
        let osc: OscillatorNode | null = null;
        if (seg.on && ctx) {
          osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = 600;
          gain.gain.value = 0.12;
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
        }
        await new Promise((r) => setTimeout(r, seg.dur));
        if (osc) {
          try {
            osc.stop();
          } catch {
            /* already stopped */
          }
          osc.disconnect();
        }
      }
    } finally {
      if (tokenRef.current === token) {
        setFlash(false);
        setPlaying(false);
      }
    }
  };
  const stop = () => {
    tokenRef.current += 1;
    setFlash(false);
    setPlaying(false);
  };
  return { play, stop, playing, flash };
}

function TapKey({ wpm, elements, onChange }: { wpm: number; elements: MorseEl[]; onChange: (els: MorseEl[]) => void }) {
  const downAt = useRef<number | null>(null);
  const lastUpAt = useRef<number | null>(null);
  const [down, setDown] = useState(false);
  const preview = decodeTapPreview(elements, wpm);
  const handleDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const now = performance.now();
    if (lastUpAt.current !== null && elements.length > 0) {
      const gap = now - lastUpAt.current;
      const updated = elements.map((el, i) => (i === elements.length - 1 ? { ...el, upMs: Math.round(gap) } : el));
      onChange(updated);
    }
    downAt.current = now;
    setDown(true);
  };
  const handleUp = () => {
    if (downAt.current === null) return;
    const now = performance.now();
    const downMs = Math.max(10, Math.round(now - downAt.current));
    downAt.current = null;
    lastUpAt.current = now;
    setDown(false);
    onChange([...elements, { downMs, upMs: 0 }]);
  };
  return (
    <div>
      <button
        type="button"
        aria-label="Telegraph key — press and hold for a dah, tap for a dit"
        className={`h-24 w-full rounded-[var(--radius)] border-2 text-lg font-bold ${
          down ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]" : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
        }`}
        style={{ touchAction: "none" }}
        onPointerDown={handleDown}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        {down ? "— KEY DOWN —" : "TAP THE KEY"}
      </button>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-sm text-[var(--text)]">
          Decodes as: <strong className="font-mono">{preview || "…"}</strong>
          <span className="text-[var(--dim)]"> ({elements.length} elements)</span>
        </p>
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            onChange([]);
            lastUpAt.current = null;
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ Denton ------------------------------ */

/** The final transmission word. It is PLAYED to the member, once, and
 * never named or displayed anywhere in the UI — per the design, it
 * should land the way it landed in 1966. (The server grades against
 * its own copy.) */
const DENTON_FINAL_WORD_CLIENT = "TORTURE";

type TestStart = ApiResponse<typeof api, "startTrialTest">;
type TestSubmit = ApiResponse<typeof api, "submitTrialTest">;

function DentonPanel({ state }: { state: TrialsState | null }) {
  const player = useMorsePlayer();
  const [divisionId, setDivisionId] = useState("denton-student");
  const [session, setSession] = useState<TestStart | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const startMut = useTrialsMutation((args: { trialId: string; divisionId: string }) => api.startTrialTest(args));
  const lockout = state?.testLockouts.find((l) => l.trialId === "denton-code" && l.untilMs > Date.now());
  // Course practice: hear-a-letter.
  const [practiceLetter, setPracticeLetter] = useState<string | null>(null);
  const [practiceGuess, setPracticeGuess] = useState("");
  const [practiceResult, setPracticeResult] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">The course — the full code</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Letters are taught in the field-expedient order: E and T first (one element each), then A and O, and the rest
          in short sittings. Tap a letter to hear it at course speed (8 wpm).
        </p>
        <div className={`mt-3 h-3 w-full rounded-full ${player.flash ? "bg-[var(--accent)]" : "bg-[var(--surface-2)]"}`} aria-hidden="true" />
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {MORSE_LESSON_ORDER.map((ch) => (
            <li key={ch}>
              <button type="button" className={`${btnGhost} w-full`} onClick={() => void player.play(ch, 8)} aria-label={`Hear the letter ${ch}`}>
                <span className="font-bold">{ch}</span> <span className="font-mono text-sm">{MORSE_CODE[ch]}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-[var(--border)] pt-3">
          <p className="text-sm font-bold text-[var(--text)]">Practice — hear a letter</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={btnGhost}
              disabled={player.playing}
              onClick={() => {
                const ch = MORSE_LESSON_ORDER[Math.floor(Math.random() * MORSE_LESSON_ORDER.length)]!;
                setPracticeLetter(ch);
                setPracticeGuess("");
                setPracticeResult(null);
                void player.play(ch, 8);
              }}
            >
              Play a letter
            </button>
            <input
              className={`${inputCls} max-w-24`}
              maxLength={1}
              value={practiceGuess}
              onChange={(e) => setPracticeGuess(e.target.value.toUpperCase())}
              aria-label="Your guess"
              placeholder="?"
            />
            <button
              type="button"
              className={btnGhost}
              disabled={!practiceLetter}
              onClick={() => setPracticeResult(practiceGuess === practiceLetter ? "Correct." : `That was ${practiceLetter}. Listen again — the course is patient.`)}
            >
              Check
            </button>
            {practiceResult && <p className="text-sm font-bold text-[var(--text)]">{practiceResult}</p>}
          </div>
        </div>
      </div>
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">The test</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Receive ten words played once each, send five on the key, then decode one final transmission. Full division:
          12 wpm, pass 9 receive / 4 send. Student: 8 wpm, pass 8 / 3, and one failed section may be retaken once inside
          the sitting. A failed test locks the retest for 24 hours — fresh draws every sitting. There is no honor-system
          path: the test is the proof.
        </p>
        {lockout && (
          <p className="mt-2 rounded-[var(--radius)] bg-[var(--amber-bg)] p-3 text-sm font-bold text-[var(--amber)]">
            Retest locked until {new Date(lockout.untilMs).toLocaleString()} — the skill settles with sleep. The course
            stays open.
          </p>
        )}
        {!session ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select className={`${inputCls} max-w-xs`} value={divisionId} onChange={(e) => setDivisionId(e.target.value)} aria-label="Denton division">
              <option value="denton-student">Student — 8 wpm</option>
              <option value="denton-full">Full — 12 wpm</option>
            </select>
            <button
              type="button"
              className={btnPrimary}
              disabled={startMut.isPending || !!lockout}
              onClick={() => {
                setStartError(null);
                startMut.mutate(
                  { trialId: "denton-code", divisionId },
                  {
                    onSuccess: (res) => setSession(res as TestStart),
                    onError: (err) => setStartError(err instanceof Error ? err.message : "The test didn't start."),
                  },
                );
              }}
            >
              Start the test
            </button>
            {startError && (
              <p className="w-full text-sm font-bold text-[var(--red)]" role="alert">
                {startError}
              </p>
            )}
          </div>
        ) : (
          <DentonTestRunner session={session} onClose={() => setSession(null)} />
        )}
      </div>
    </div>
  );
}

function DentonTestRunner({ session, onClose }: { session: TestStart; onClose: () => void }) {
  const player = useMorsePlayer();
  const wpm = session.wpm ?? 12;
  const [phase, setPhase] = useState<"receive" | "send" | "final">("receive");
  const [recvIdx, setRecvIdx] = useState(0);
  const [recvPlayed, setRecvPlayed] = useState<Set<number>>(new Set());
  const [recvAnswers, setRecvAnswers] = useState<string[]>([]);
  const [recvInput, setRecvInput] = useState("");
  const [sendIdx, setSendIdx] = useState(0);
  const [sendEls, setSendEls] = useState<MorseEl[]>([]);
  const [sendAll, setSendAll] = useState<MorseEl[][]>([]);
  const [finalPlayed, setFinalPlayed] = useState(false);
  const [finalInput, setFinalInput] = useState("");
  const [result, setResult] = useState<TestSubmit | null>(null);
  const [retakeInfo, setRetakeInfo] = useState<{ section: string; receiveWords: string[]; sendWords: string[] } | null>(null);
  const submitMut = useTrialsMutation(
    (args: { sessionId: number; receive: string[]; send: MorseEl[][]; final: string; terms: number[]; spell: string[][]; transmission: string }) =>
      api.submitTrialTest(args),
  );
  const retakeMut = useTrialsMutation((args: { sessionId: number }) => api.retakeTrialTestSection(args));
  const sectionMut = useTrialsMutation(
    (args: { sessionId: number; section: "receive" | "send" | "final"; receive: string[]; send: MorseEl[][]; final: string }) =>
      api.submitTrialTestSection(args),
  );

  if (result) {
    return (
      <div className="mt-3">
        <p className={`text-base font-bold ${result.passed ? "text-[var(--accent-word)]" : "text-[var(--text)]"}`}>
          {result.passed ? `Passed — ${result.ribbonName} is yours.` : "Not this sitting."}
        </p>
        <p className="mt-1 text-sm text-[var(--text)]">{result.summary}</p>
        {!result.passed && result.retakeSection && !retakeInfo && (
          <button
            type="button"
            className={`${btnPrimary} mt-3`}
            disabled={retakeMut.isPending}
            onClick={() =>
              retakeMut.mutate(
                { sessionId: session.sessionId },
                {
                  onSuccess: (res) => {
                    const r = res as { section: string; receiveWords: string[]; sendWords: string[] };
                    setRetakeInfo(r);
                    setResult(null);
                    setRecvIdx(0);
                    setRecvPlayed(new Set());
                    setRecvAnswers([]);
                    setRecvInput("");
                    setSendIdx(0);
                    setSendEls([]);
                    setSendAll([]);
                    setFinalInput("");
                    setFinalPlayed(false);
                    setPhase(r.section as "receive" | "send" | "final");
                  },
                },
              )
            }
          >
            Retake the {result.retakeSection} section now
          </button>
        )}
        {!result.passed && !result.retakeSection && (
          <p className="mt-2 text-sm text-[var(--dim)]">Retest unlocks in 24 hours. The course stays open.</p>
        )}
        <button type="button" className={`${btnGhost} mt-3`} onClick={onClose}>
          Close
        </button>
      </div>
    );
  }

  const receiveWords = retakeInfo?.section === "receive" ? retakeInfo.receiveWords : session.receiveWords;
  const sendWords = retakeInfo?.section === "send" ? retakeInfo.sendWords : session.sendWords;
  const isRetake = !!retakeInfo;

  const finishRetakeSection = () => {
    if (!retakeInfo) return;
    const section = retakeInfo.section as "receive" | "send" | "final";
    sectionMut.mutate(
      {
        sessionId: session.sessionId,
        section,
        receive: section === "receive" ? recvAnswers : [],
        send: section === "send" ? sendAll : [],
        final: section === "final" ? finalInput : "",
      },
      {
        onSuccess: (res) => {
          const r = res as { passed: boolean; summary: string; ribbonName: string };
          setResult({ ok: true, passed: r.passed, summary: r.summary, retakeSection: null, ribbonName: r.ribbonName });
        },
      },
    );
  };

  return (
    <div className="mt-3">
      <div className={`h-3 w-full rounded-full ${player.flash ? "bg-[var(--accent)]" : "bg-[var(--surface-2)]"}`} aria-hidden="true" />
      {phase === "receive" && (
        <div className="mt-3">
          <p className="text-sm font-bold text-[var(--text)]">
            Receive — word {recvIdx + 1} of {receiveWords.length} at {wpm} wpm. Each word plays once.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={btnPrimary}
              disabled={player.playing || recvPlayed.has(recvIdx)}
              onClick={() => {
                setRecvPlayed((s) => new Set(s).add(recvIdx));
                void player.play(receiveWords[recvIdx]!, wpm);
              }}
            >
              {recvPlayed.has(recvIdx) ? "Played" : "Play word"}
            </button>
            <input
              className={`${inputCls} max-w-56`}
              value={recvInput}
              onChange={(e) => setRecvInput(e.target.value.toUpperCase())}
              placeholder="What did you hear?"
              aria-label="Decoded word"
            />
            <button
              type="button"
              className={btnGhost}
              disabled={!recvPlayed.has(recvIdx)}
              onClick={() => {
                const next = [...recvAnswers, recvInput.trim()];
                setRecvAnswers(next);
                setRecvInput("");
                if (recvIdx + 1 < receiveWords.length) {
                  setRecvIdx(recvIdx + 1);
                } else if (isRetake) {
                  setRecvAnswers(next);
                  // submit with the just-finished answers
                  sectionMut.mutate(
                    { sessionId: session.sessionId, section: "receive", receive: next, send: [], final: "" },
                    {
                      onSuccess: (res) => {
                        const r = res as { passed: boolean; summary: string; ribbonName: string };
                        setResult({ ok: true, passed: r.passed, summary: r.summary, retakeSection: null, ribbonName: r.ribbonName });
                      },
                    },
                  );
                } else {
                  setPhase("send");
                }
              }}
            >
              {recvIdx + 1 < receiveWords.length ? "Next word" : isRetake ? "Submit section" : "To the key →"}
            </button>
          </div>
        </div>
      )}
      {phase === "send" && (
        <div className="mt-3">
          <p className="text-sm font-bold text-[var(--text)]">
            Send — word {sendIdx + 1} of {sendWords.length}: <span className="font-mono text-base">{sendWords[sendIdx]}</span>
          </p>
          <p className="mt-1 text-sm text-[var(--dim)]">Key it at {wpm} wpm. Short press = dit, long = dah, pause between letters.</p>
          <div className="mt-2">
            <TapKey wpm={wpm} elements={sendEls} onChange={setSendEls} />
          </div>
          <button
            type="button"
            className={`${btnPrimary} mt-2`}
            disabled={sendEls.length === 0}
            onClick={() => {
              const next = [...sendAll, sendEls];
              setSendAll(next);
              setSendEls([]);
              if (sendIdx + 1 < sendWords.length) {
                setSendIdx(sendIdx + 1);
              } else if (isRetake) {
                sectionMut.mutate(
                  { sessionId: session.sessionId, section: "send", receive: [], send: next, final: "" },
                  {
                    onSuccess: (res) => {
                      const r = res as { passed: boolean; summary: string; ribbonName: string };
                      setResult({ ok: true, passed: r.passed, summary: r.summary, retakeSection: null, ribbonName: r.ribbonName });
                    },
                  },
                );
              } else {
                setPhase("final");
              }
            }}
          >
            {sendIdx + 1 < sendWords.length ? "Next word" : isRetake ? "Submit section" : "Final transmission →"}
          </button>
        </div>
      )}
      {phase === "final" && (
        <div className="mt-3">
          <p className="text-sm font-bold text-[var(--text)]">One final transmission. It plays once.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={btnPrimary}
              disabled={player.playing || finalPlayed}
              onClick={() => {
                setFinalPlayed(true);
                void player.play(DENTON_FINAL_WORD_CLIENT, wpm);
              }}
            >
              {finalPlayed ? "Played" : "Play the transmission"}
            </button>
            <input
              className={`${inputCls} max-w-56`}
              value={finalInput}
              onChange={(e) => setFinalInput(e.target.value.toUpperCase())}
              placeholder="Decode it"
              aria-label="Final transmission decode"
            />
            <button
              type="button"
              className={btnGhost}
              disabled={!finalPlayed || submitMut.isPending || sectionMut.isPending}
              onClick={() => {
                if (isRetake) {
                  finishRetakeSection();
                } else {
                  submitMut.mutate(
                    { sessionId: session.sessionId, receive: recvAnswers, send: sendAll, final: finalInput, terms: [], spell: [], transmission: "" },
                    { onSuccess: (res) => setResult(res as TestSubmit) },
                  );
                }
              }}
            >
              Submit the test
            </button>
          </div>
          {(submitMut.isError || sectionMut.isError) && (
            <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
              The submission didn't reach the grader. Your answers are still on screen — try again.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------------------- Code Talker --------------------------- */

function TalkerPanel({ state }: { state: TrialsState | null }) {
  const [divisionId, setDivisionId] = useState("talker-full");
  const [session, setSession] = useState<TestStart | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const startMut = useTrialsMutation((args: { trialId: string; divisionId: string }) => api.startTrialTest(args));
  const lockout = state?.testLockouts.find((l) => l.trialId === "code-talker" && l.untilMs > Date.now());
  // Course state.
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const categories = useMemo(() => ["all", ...Array.from(new Set(NAVAJO_TERMS.map((t) => t.category)))], []);
  const deck = useMemo(
    () =>
      NAVAJO_TERMS.filter(
        (t) =>
          (category === "all" || t.category === category) &&
          (query.trim() === "" || t.term.toLowerCase().includes(query.toLowerCase()) || t.navajo.toLowerCase().includes(query.toLowerCase())),
      ).slice(0, 60),
    [category, query],
  );
  return (
    <div className="space-y-3">
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">The course — the 1945 dictionary</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          The published Navajo Code Talkers' Dictionary (revised June 15, 1945) — the code grew from 211 terms to 411.
          Tap a card to flip it. This is the Navajo Nation's language and heritage, presented as history to be honored.
        </p>
        <div className="mt-3">
          <p className="text-sm font-bold text-[var(--text)]">The alphabet</p>
          <ul className="mt-1 grid grid-cols-3 gap-1 sm:grid-cols-4">
            {NAVAJO_ALPHABET.map((row) => (
              <li key={row.letter} className="rounded-[var(--radius)] bg-[var(--surface-2)] px-2 py-1 text-sm text-[var(--text)]">
                <strong>{row.letter}</strong> — {row.words[0]!.navajo} <span className="text-[var(--dim)]">({row.words[0]!.literal})</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className={`${inputCls} max-w-56`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the dictionary" aria-label="Search the dictionary" />
          <select className={`${inputCls} max-w-48`} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Dictionary section">
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "all" ? "All sections" : c}
              </option>
            ))}
          </select>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {deck.map((entry) => {
            const key = `${entry.category}:${entry.term}:${entry.navajo}`;
            const isFlipped = flipped.has(key);
            return (
              <li key={key}>
                <button
                  type="button"
                  className={`${btnGhost} w-full text-left`}
                  aria-label={isFlipped ? `${entry.term} in Navajo is ${entry.navajo}` : `Flashcard: ${entry.term}`}
                  onClick={() =>
                    setFlipped((s) => {
                      const next = new Set(s);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      return next;
                    })
                  }
                >
                  {isFlipped ? (
                    <>
                      <span className="font-bold">{entry.navajo}</span>
                      <span className="block text-xs text-[var(--dim)]">literally “{entry.literal}”</span>
                    </>
                  ) : (
                    <>
                      <span className="font-bold">{entry.term}</span>
                      <span className="block text-xs text-[var(--dim)]">{entry.category} · tap to flip</span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {deck.length === 60 && <p className="mt-2 text-xs text-[var(--dim)]">Showing the first 60 matches — narrow the search to see more.</p>}
      </div>
      <div className={cardCls}>
        <p className="font-display text-base font-bold text-[var(--text)]">The test</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Fifty terms both directions (90% to pass), spell five words with the alphabet (one letter error allowed across
          all five), and decode one short transmission. First Platoon division: the terms section only, for the base
          ribbon with the partial device. A failed test locks the retest for 24 hours — fresh draws every sitting.
        </p>
        {lockout && (
          <p className="mt-2 rounded-[var(--radius)] bg-[var(--amber-bg)] p-3 text-sm font-bold text-[var(--amber)]">
            Retest locked until {new Date(lockout.untilMs).toLocaleString()}. The course stays open.
          </p>
        )}
        {!session ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select className={`${inputCls} max-w-xs`} value={divisionId} onChange={(e) => setDivisionId(e.target.value)} aria-label="Code Talker division">
              <option value="talker-full">Code Talker — full test</option>
              <option value="talker-first-platoon">First Platoon — terms only</option>
            </select>
            <button
              type="button"
              className={btnPrimary}
              disabled={startMut.isPending || !!lockout}
              onClick={() => {
                setStartError(null);
                startMut.mutate(
                  { trialId: "code-talker", divisionId },
                  {
                    onSuccess: (res) => setSession(res as TestStart),
                    onError: (err) => setStartError(err instanceof Error ? err.message : "The test didn't start."),
                  },
                );
              }}
            >
              Start the test
            </button>
            {startError && (
              <p className="w-full text-sm font-bold text-[var(--red)]" role="alert">
                {startError}
              </p>
            )}
          </div>
        ) : (
          <TalkerTestRunner session={session} onClose={() => setSession(null)} />
        )}
      </div>
    </div>
  );
}

function TalkerTestRunner({ session, onClose }: { session: TestStart; onClose: () => void }) {
  const [termAnswers, setTermAnswers] = useState<(number | null)[]>(() => session.termQuestions.map(() => null));
  const [spellAnswers, setSpellAnswers] = useState<string[][]>(() => session.spellWords.map((w) => w.letters.map(() => "")));
  const [transmission, setTransmission] = useState("");
  const [result, setResult] = useState<TestSubmit | null>(null);
  const submitMut = useTrialsMutation(
    (args: { sessionId: number; receive: string[]; send: MorseEl[][]; final: string; terms: number[]; spell: string[][]; transmission: string }) =>
      api.submitTrialTest(args),
  );
  if (result) {
    return (
      <div className="mt-3">
        <p className={`text-base font-bold ${result.passed ? "text-[var(--accent-word)]" : "text-[var(--text)]"}`}>
          {result.passed ? `Passed — ${result.ribbonName} is yours.` : "Not this sitting."}
        </p>
        <p className="mt-1 text-sm text-[var(--text)]">{result.summary}</p>
        {!result.passed && <p className="mt-2 text-sm text-[var(--dim)]">Retest unlocks in 24 hours — fresh draws every sitting. The course stays open.</p>}
        <button type="button" className={`${btnGhost} mt-3`} onClick={onClose}>
          Close
        </button>
      </div>
    );
  }
  const termsDone = termAnswers.every((a) => a !== null);
  const spellDone = spellAnswers.every((w) => w.every((l) => l !== ""));
  const isFirstPlatoon = session.divisionId === "talker-first-platoon";
  const canSubmit = termsDone && (isFirstPlatoon || (spellDone && transmission.trim().length > 0));
  return (
    <div className="mt-3 space-y-4">
      <div>
        <p className="text-sm font-bold text-[var(--text)]">Terms — {termAnswers.filter((a) => a !== null).length} of {session.termQuestions.length} answered</p>
        <ol className="mt-2 space-y-3">
          {session.termQuestions.map((q, qi) => (
            <li key={qi} className="rounded-[var(--radius)] bg-[var(--surface-2)] p-3">
              <p className="text-sm text-[var(--text)]">
                <span className="font-bold">{qi + 1}.</span> {q.direction === "navajo-to-english" ? "What does this Navajo word mean?" : "How was this said in the code?"}{" "}
                <strong>{q.prompt}</strong>
              </p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={`Question ${qi + 1}`}>
                {q.options.map((opt) => (
                  <button
                    key={opt.entryIndex}
                    type="button"
                    role="radio"
                    aria-checked={termAnswers[qi] === opt.entryIndex}
                    className={termAnswers[qi] === opt.entryIndex ? btnPrimary : btnGhost}
                    onClick={() => setTermAnswers((a) => a.map((v, i) => (i === qi ? opt.entryIndex : v)))}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
      {!isFirstPlatoon && (
        <>
          <div>
            <p className="text-sm font-bold text-[var(--text)]">Spell with the alphabet — pick each letter's code word</p>
            <div className="mt-2 space-y-3">
              {session.spellWords.map((w, wi) => (
                <div key={wi} className="rounded-[var(--radius)] bg-[var(--surface-2)] p-3">
                  <p className="text-sm font-bold text-[var(--text)]">{w.word}</p>
                  <div className="mt-2 space-y-2">
                    {w.letters.map((l, li) => (
                      <div key={li} className="flex flex-wrap items-center gap-2">
                        <span className="w-6 font-mono font-bold text-[var(--text)]">{l.letter}</span>
                        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={`Letter ${l.letter} of ${w.word}`}>
                          {l.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              role="radio"
                              aria-checked={spellAnswers[wi]?.[li] === opt}
                              className={spellAnswers[wi]?.[li] === opt ? btnPrimary : btnGhost}
                              onClick={() =>
                                setSpellAnswers((a) => a.map((word, i) => (i === wi ? word.map((v, j) => (j === li ? opt : v)) : word)))
                              }
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--text)]">Decode the transmission</p>
            <p className="mt-1 rounded-[var(--radius)] bg-[var(--surface-2)] p-3 font-mono text-base text-[var(--text)]">{session.transmissionNavajo.join(" · ")}</p>
            <label className={labelCls} htmlFor="talker-transmission">
              The message, in English, in order
            </label>
            <input
              id="talker-transmission"
              className={inputCls}
              value={transmission}
              onChange={(e) => setTransmission(e.target.value.toUpperCase())}
              placeholder="e.g. TANK GUAM"
            />
          </div>
        </>
      )}
      <button
        type="button"
        className={btnPrimary}
        disabled={!canSubmit || submitMut.isPending}
        onClick={() =>
          submitMut.mutate(
            {
              sessionId: session.sessionId,
              receive: [],
              send: [],
              final: "",
              terms: termAnswers.map((a) => a ?? -1),
              spell: spellAnswers,
              transmission,
            },
            { onSuccess: (res) => setResult(res as TestSubmit) },
          )
        }
      >
        Submit the test
      </button>
      {!canSubmit && <p className="text-sm text-[var(--dim)]">Answer every section to submit.</p>}
      {submitMut.isError && (
        <p className="text-sm font-bold text-[var(--red)]" role="alert">
          The submission didn't reach the grader. Your answers are still on screen — try again.
        </p>
      )}
    </div>
  );
}
