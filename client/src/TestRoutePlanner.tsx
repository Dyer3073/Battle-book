// Test Route Planner — Fitness → Run Tracker → "Plan your test
// run". Pick an official test distance and a mode (one-way or
// out-and-back) and Battle Book plots that exact run on foot paths
// from where you're standing, checks the route's roads, and hands
// the route to the live tracker — or says plainly that no safe
// route of that distance exists from here. The search, safety, and
// projection logic lives in testroutes.ts; this file is the screen.
//
// Honesty rules carried from the rest of the tracker: the route's
// ACTUAL distance is always printed next to the test target (a
// route outside ±3% is labeled off-target, never presented as
// exact); a route is only called a "Safe path" when the road check
// actually classified it; and when no safe route can be built the
// answer is "no safe running route found", with suggestions —
// never a straight line dressed up as a path.

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import {
  METERS_PER_MILE,
  fmtClock,
  fmtDist,
  fmtPace,
  haversineM,
  type RunPoint,
  type RunUnits,
} from "./runtracker";
import {
  OSM_CONDITIONS_NOTE,
  ROUTING_DISCLOSURE,
  type PlannedRoute,
} from "./runnav";
import {
  TEST_EVENTS,
  assessRouteSafety,
  createRouteProjection,
  customDistanceM,
  parseSavedTestRouteRow,
  planTestRoute,
  testEventById,
  type RouteMode,
  type RouteSafety,
  type SavedTestRoute,
  type TestRoutePlan,
} from "./testroutes";
import type { NavPlan } from "./RunTrackerView";

const inputCls = "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const labelCls = "mb-1 block text-sm font-semibold text-[var(--text)]";
const btnPrimary = "rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)] disabled:opacity-50";
const btnGhost = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)] disabled:opacity-50";
const cardCls = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4";

const SAFETY_DISCLOSURE =
  "The road check sends points along the route to OpenStreetMap's place service to read each road's type and sidewalk data.";

interface ShownRoute {
  route: PlannedRoute;
  safety: RouteSafety | null;
  targetM: number;
  eventText: string;
  mode: RouteMode;
  start: RunPoint;
  turnaround: RunPoint | null;
  finish: RunPoint;
  straightLineFromStartM: number;
  withinTolerance: boolean;
  errorPct: number;
  fromSavedId: number | null;
}

function shownFromPlan(plan: TestRoutePlan, eventText: string, safety: RouteSafety | null): ShownRoute {
  return {
    route: plan.fullRoute,
    safety,
    targetM: plan.targetM,
    eventText,
    mode: plan.mode,
    start: plan.start,
    turnaround: plan.turnaround,
    finish: plan.finish,
    straightLineFromStartM: plan.straightLineFromStartM,
    withinTolerance: plan.withinTolerance,
    errorPct: plan.errorPct,
    fromSavedId: null,
  };
}

function shownFromSaved(saved: SavedTestRoute): ShownRoute {
  const pts = saved.route.points;
  const finish = pts[pts.length - 1]!;
  const start: RunPoint = { lat: saved.startLat, lon: saved.startLon };
  const errorPct = (saved.distanceM - saved.targetDistanceM) / saved.targetDistanceM;
  return {
    route: saved.route,
    safety: saved.safety,
    targetM: saved.targetDistanceM,
    eventText: saved.eventLabel || saved.label,
    mode: saved.mode,
    start,
    // An out-and-back route is the leg plus its mirror, so the
    // turnaround is the middle point of the stored line.
    turnaround:
      saved.mode === "out-and-back" ? pts[Math.floor((pts.length - 1) / 2)] ?? null : null,
    finish,
    straightLineFromStartM: saved.mode === "one-way" ? haversineM(start, finish) : 0,
    withinTolerance: Math.abs(errorPct) <= 0.03,
    errorPct,
    fromSavedId: saved.id,
  };
}

function navPlanFromShown(shown: ShownRoute): NavPlan {
  return {
    destination: {
      lat: shown.finish.lat,
      lon: shown.finish.lon,
      label: `${shown.eventText}${shown.mode === "out-and-back" ? " (out and back)" : " (one way)"}`,
    },
    outAndBack: shown.mode === "out-and-back",
    route: shown.route,
    fallback: null,
    start: shown.start,
  };
}

function SafetyChip({ safety }: { safety: RouteSafety | null }) {
  if (!safety) {
    return (
      <span className="inline-block rounded bg-[var(--surface2)] px-2 py-1 text-xs font-bold text-[var(--dim)]">
        Roads not checked
      </span>
    );
  }
  if (safety.verdict === "safe") {
    return (
      <span className="inline-block rounded bg-[var(--green-bg)] px-2 py-1 text-xs font-bold text-[var(--green)]">
        Safe path
      </span>
    );
  }
  if (safety.verdict === "caution") {
    return (
      <span className="inline-block rounded bg-[var(--amber-bg)] px-2 py-1 text-xs font-bold text-[var(--amber)]">
        Caution — main-road stretches
      </span>
    );
  }
  if (safety.verdict === "unsafe") {
    return (
      <span className="inline-block rounded bg-[var(--red-bg)] px-2 py-1 text-xs font-bold text-[var(--red)]">
        Not safe for running
      </span>
    );
  }
  return (
    <span className="inline-block rounded bg-[var(--surface2)] px-2 py-1 text-xs font-bold text-[var(--dim)]">
      Roads could not be checked
    </span>
  );
}

function RouteMap({
  shown,
  onMoveStart,
}: {
  shown: ShownRoute;
  onMoveStart: (pt: RunPoint) => void;
}) {
  const proj = useMemo(() => createRouteProjection(shown.route.points), [shown.route.points]);
  const startPt = proj.project(shown.start);
  const finishPt = proj.project(shown.finish);
  const turnPt = shown.turnaround ? proj.project(shown.turnaround) : null;

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * proj.size;
    const y = ((e.clientY - rect.top) / rect.height) * proj.size;
    onMoveStart(proj.unproject(x, y));
  };

  return (
    <svg
      viewBox={`0 0 ${proj.size} ${proj.size}`}
      role="img"
      aria-label="Test route map — tap to move the start point and re-plan"
      onClick={handleClick}
      className="block aspect-square w-full cursor-pointer rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)]"
    >
      {[20, 40, 60, 80].map((g) => (
        <g key={g} stroke="var(--border)" strokeWidth="0.4" opacity="0.6">
          <line x1={g} y1="0" x2={g} y2={proj.size} />
          <line x1="0" y1={g} x2={proj.size} y2={g} />
        </g>
      ))}
      {proj.path ? (
        <polyline points={proj.path} fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      ) : null}
      <circle cx={startPt.x} cy={startPt.y} r="3" fill="var(--surface)" stroke="var(--text)" strokeWidth="1.6" />
      {turnPt ? (
        <g aria-hidden="true">
          <rect x={turnPt.x - 3} y={turnPt.y - 3} width="6" height="6" transform={`rotate(45 ${turnPt.x} ${turnPt.y})`} fill="var(--amber)" stroke="var(--surface)" strokeWidth="1.2" />
        </g>
      ) : null}
      {shown.mode === "one-way" ? (
        <g aria-hidden="true">
          <circle cx={finishPt.x} cy={finishPt.y} r="3.6" fill="none" stroke="var(--amber)" strokeWidth="1.8" />
          <circle cx={finishPt.x} cy={finishPt.y} r="1.4" fill="var(--amber)" />
        </g>
      ) : null}
    </svg>
  );
}

export function TestRoutePlanner({
  profileId,
  units,
  recentPaceSecPerKm,
  onStartRoute,
}: {
  profileId: number;
  units: RunUnits;
  recentPaceSecPerKm: number | null;
  onStartRoute: (plan: NavPlan) => void;
}) {
  const queryClient = useQueryClient();
  const [eventId, setEventId] = useState("usmc-pft");
  const [customValue, setCustomValue] = useState("5");
  const [customUnit, setCustomUnit] = useState<"mi" | "km" | "m" | "yd">("mi");
  const [mode, setMode] = useState<RouteMode>("out-and-back");
  const [start, setStart] = useState<RunPoint | null>(null);
  const [gpsMsg, setGpsMsg] = useState("Get a GPS fix — test routes are planned from where you're standing.");
  const [phase, setPhase] = useState<"idle" | "routing" | "safety">("idle");
  const [planError, setPlanError] = useState("");
  const [noRoute, setNoRoute] = useState<{ reason: "routing" | "unsafe"; safety: RouteSafety | null } | null>(null);
  const [shown, setShown] = useState<ShownRoute | null>(null);
  const [saveName, setSaveName] = useState("");
  const [saveNote, setSaveNote] = useState("");

  /* Pace for the time estimate: the runner's recent average when
   * the tracker has one, else 9:00 per mile / 5:35 per km. Editable. */
  const defaultPacePerUnit = useMemo(() => {
    if (recentPaceSecPerKm !== null) {
      return units === "mi" ? recentPaceSecPerKm * (METERS_PER_MILE / 1000) : recentPaceSecPerKm;
    }
    return units === "mi" ? 540 : 335;
  }, [recentPaceSecPerKm, units]);
  const [paceMin, setPaceMin] = useState<string | null>(null);
  const [paceSec, setPaceSec] = useState<string | null>(null);
  const paceMinVal = paceMin ?? String(Math.floor(defaultPacePerUnit / 60));
  const paceSecVal = paceSec ?? String(Math.round(defaultPacePerUnit % 60));
  const paceSecPerKm = useMemo(() => {
    const perUnit = Number(paceMinVal) * 60 + Number(paceSecVal);
    if (!Number.isFinite(perUnit) || perUnit <= 0) return null;
    return units === "mi" ? perUnit / (METERS_PER_MILE / 1000) : perUnit;
  }, [paceMinVal, paceSecVal, units]);

  const event = testEventById(eventId);
  const targetM = event ? event.distanceM : customDistanceM(Number(customValue), customUnit);
  const eventText = event
    ? event.label
    : `Custom — ${customValue} ${customUnit}`;

  const savedQ = useQuery({
    queryKey: ["savedTestRoutes", profileId],
    queryFn: () => api.listSavedTestRoutes({}),
  });
  const savedRoutes: SavedTestRoute[] = useMemo(
    () =>
      (savedQ.data?.routes ?? [])
        .map((r) => parseSavedTestRouteRow(r))
        .filter((r): r is SavedTestRoute => r !== null),
    [savedQ.data],
  );

  const saveRoute = useMutation({
    mutationFn: async (s: ShownRoute) =>
      await api.saveSavedTestRoute({
        label: saveName.trim() || `${s.eventText} — ${s.mode === "out-and-back" ? "out and back" : "one way"}`,
        eventLabel: s.eventText,
        mode: s.mode,
        targetDistanceM: Math.round(s.targetM),
        distanceM: Math.round(s.route.distanceM),
        startLat: s.start.lat,
        startLon: s.start.lon,
        routeJson: JSON.stringify(s.route),
        safetyJson: s.safety ? JSON.stringify(s.safety) : "",
      }),
    onSuccess: () => {
      setSaveNote("Route saved — it's in your list below for next time.");
      void queryClient.invalidateQueries({ queryKey: ["savedTestRoutes", profileId] });
    },
    onError: (err) => {
      setSaveNote(err instanceof Error ? err.message : "That route could not be saved. Try again.");
    },
  });

  const deleteRoute = useMutation({
    mutationFn: async (id: number) => await api.deleteSavedTestRoute({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["savedTestRoutes", profileId] });
    },
  });

  const getFix = () => {
    if (!("geolocation" in navigator)) {
      setGpsMsg("This device or browser doesn't offer location, so there's no GPS fix to plan from.");
      return;
    }
    setGpsMsg("Getting your GPS fix…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStart({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setGpsMsg(`GPS fix locked (±${Math.round(pos.coords.accuracy)} m). Pick your test and plan it.`);
      },
      () => setGpsMsg("No GPS fix yet — location is off or the signal hasn't locked. Turn location on for your browser and try again."),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 },
    );
  };

  const runPlan = async (startPt: RunPoint) => {
    if (targetM <= 0) {
      setPlanError("Set a test distance first — pick an event or enter a custom distance above zero.");
      return;
    }
    setPlanError("");
    setNoRoute(null);
    setSaveNote("");
    setPhase("routing");
    const plan = await planTestRoute(startPt, targetM, mode);
    if (!plan) {
      setPhase("idle");
      setShown(null);
      setNoRoute({ reason: "routing", safety: null });
      return;
    }
    setPhase("safety");
    // Out-and-back covers the same ground twice; check the leg's
    // roads once and describe the stretches as the road itself.
    const safetyRoute = plan.mode === "out-and-back" ? plan.leg.route : plan.fullRoute;
    const safety = await assessRouteSafety(safetyRoute);
    setPhase("idle");
    if (safety.verdict === "unsafe") {
      setShown(null);
      setNoRoute({ reason: "unsafe", safety });
      return;
    }
    setShown(shownFromPlan(plan, eventText, safety));
  };

  const moveStart = (pt: RunPoint) => {
    if (phase !== "idle") return;
    setStart(pt);
    setGpsMsg("Start moved to where you tapped — re-planning from there.");
    void runPlan(pt);
  };

  return (
    <div>
      <p className="text-sm text-[var(--text)]">
        Pick your service's test run and Battle Book will plot that exact distance on foot paths from where you're
        standing — out-and-back or one-way — then check the route's roads before it calls anything safe.
      </p>
      <p className="mt-2 text-sm text-[var(--dim)]">{ROUTING_DISCLOSURE}</p>
      <p className="mt-1 text-sm text-[var(--dim)]">{SAFETY_DISCLOSURE}</p>
      <p className="mt-1 text-sm text-[var(--dim)]">{OSM_CONDITIONS_NOTE}</p>

      <div className="mt-3">
        <label className={labelCls} htmlFor="rt-test-event">Test event</label>
        <select
          id="rt-test-event"
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          className={inputCls}
        >
          {TEST_EVENTS.map((e) => (
            <option key={e.id} value={e.id}>{e.label}</option>
          ))}
          <option value="custom">Custom distance…</option>
        </select>
      </div>

      {eventId === "custom" ? (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls} htmlFor="rt-test-custom-value">Distance</label>
            <input
              id="rt-test-custom-value"
              type="number"
              inputMode="decimal"
              value={customValue}
              onChange={(e) => setCustomValue(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="rt-test-custom-unit">Unit</label>
            <select
              id="rt-test-custom-unit"
              value={customUnit}
              onChange={(e) => setCustomUnit(e.target.value as "mi" | "km" | "m" | "yd")}
              className={inputCls}
            >
              <option value="mi">miles</option>
              <option value="km">kilometers</option>
              <option value="m">meters</option>
              <option value="yd">yards</option>
            </select>
          </div>
        </div>
      ) : null}

      <div className="mt-3">
        <span className={labelCls}>Route shape</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("out-and-back")}
            className={mode === "out-and-back" ? btnPrimary : btnGhost}
            aria-pressed={mode === "out-and-back"}
            aria-label="Out and back — half the distance out, same path back"
          >
            Out-and-back
          </button>
          <button
            type="button"
            onClick={() => setMode("one-way")}
            className={mode === "one-way" ? btnPrimary : btnGhost}
            aria-pressed={mode === "one-way"}
            aria-label="One way — finish the full distance from your start"
          >
            One-way
          </button>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {mode === "out-and-back"
            ? "Half the test distance out along foot paths, then back the same way — you finish where you started."
            : "Point to point: you finish the full test distance from your start and need your own way back."}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls} htmlFor="rt-test-pace-min">Pace for the time estimate (min /{units})</label>
          <input
            id="rt-test-pace-min"
            type="number"
            inputMode="numeric"
            value={paceMinVal}
            onChange={(e) => setPaceMin(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="rt-test-pace-sec">Seconds</label>
          <input
            id="rt-test-pace-sec"
            type="number"
            inputMode="numeric"
            value={paceSecVal}
            onChange={(e) => setPaceSec(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">
        {recentPaceSecPerKm !== null
          ? `Pre-filled with your recent average pace (${fmtPace(recentPaceSecPerKm, units)}) from your saved runs.`
          : "No saved runs yet to take your pace from — set the pace you'll run at."}
      </p>

      <div className="mt-3">
        <button type="button" onClick={getFix} className={btnGhost} aria-label="Get my current GPS fix">
          Get my GPS fix
        </button>
        <p className="mt-2 text-sm text-[var(--dim)]" role="status">{gpsMsg}</p>
        {start ? (
          <p className="mt-1 text-sm text-[var(--text)]" role="status">
            Start: {start.lat.toFixed(5)}, {start.lon.toFixed(5)}
            {shown ? " — tap the route map below to move it and re-plan." : ""}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => start && void runPlan(start)}
        disabled={phase !== "idle" || !start}
        className={`${btnPrimary} mt-3 w-full`}
        aria-label="Plan my test route"
      >
        {phase === "routing"
          ? "Finding foot paths at your test distance…"
          : phase === "safety"
            ? "Checking the roads on this route…"
            : "Plan my test route"}
      </button>
      {!start ? (
        <p className="mt-2 text-sm text-[var(--dim)]">A route needs a real start point — get a GPS fix first.</p>
      ) : null}
      {planError ? (
        <p className="mt-2 rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">{planError}</p>
      ) : null}

      {noRoute ? (
        <div className="mt-3 rounded-[var(--radius)] bg-[var(--amber-bg)] p-3" role="alert">
          <p className="text-base font-bold text-[var(--amber)]">No safe running route found from here for this distance.</p>
          <p className="mt-1 text-sm text-[var(--amber)]">
            {noRoute.reason === "unsafe"
              ? "The only route the planner could build at this distance uses a highway-class road where runners shouldn't be — so it isn't offered."
              : "The routing services couldn't build a foot route of this distance from your start point."}
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--amber)]">
            <li>Move the start — a park, trailhead, or base gate often plans cleanly when a roadside start doesn't.</li>
            <li>Try out-and-back — it needs half the reach of a one-way route.</li>
            <li>Try a shorter event from here, and run the full test from a better start.</li>
          </ul>
        </div>
      ) : null}

      {shown ? (
        <div className="mt-3 border-t border-[var(--border)] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-base font-bold text-[var(--text)]">
              {fmtDist(shown.route.distanceM, units)} — {shown.eventText} target {fmtDist(shown.targetM, units)}
            </p>
            <SafetyChip safety={shown.safety} />
          </div>
          {shown.withinTolerance ? (
            <p className="mt-1 text-sm text-[var(--dim)]">Within 3% of the test distance.</p>
          ) : (
            <p className="mt-1 text-sm font-semibold text-[var(--amber)]">
              Off target by {Math.abs(Math.round(shown.errorPct * 100))}% — this is the closest route the planner could
              build from here, and the actual distance above is the real one. Don't count it as an exact test course.
            </p>
          )}
          {shown.mode === "one-way" ? (
            <p className="mt-1 text-sm text-[var(--text)]">
              You'll finish {fmtDist(shown.route.distanceM, units)} from your start
              {shown.straightLineFromStartM > 0
                ? ` (${fmtDist(shown.straightLineFromStartM, units)} straight-line) — plan your way back.`
                : " — plan your way back."}
            </p>
          ) : (
            <p className="mt-1 text-sm text-[var(--text)]">
              Turnaround at {fmtDist(shown.route.distanceM / 2, units)} — the diamond on the map — then the same path home.
            </p>
          )}
          {paceSecPerKm !== null ? (
            <p className="mt-1 text-sm text-[var(--text)]">
              Estimated time: {fmtClock(paceSecPerKm * (shown.route.distanceM / 1000))} at {fmtPace(paceSecPerKm, units)}.
            </p>
          ) : null}

          {shown.safety ? (
            <div className="mt-2">
              <p className="text-sm text-[var(--text)]">{shown.safety.note}</p>
              {shown.safety.verdict === "caution" && shown.safety.cautions.length > 0 ? (
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[var(--amber)]">
                  {shown.safety.cautions.map((c) => (
                    <li key={c.name}>
                      {fmtDist(c.distanceM, units)} on {c.name} — a main road with no separate sidewalk in the map
                      data{shown.mode === "out-and-back" ? " (each way)" : ""} — watch traffic.
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--dim)]">
              This route was saved before its road check, or the check wasn't stored — it isn't labeled safe.
            </p>
          )}

          <div className="mt-2">
            <RouteMap shown={shown} onMoveStart={moveStart} />
          </div>
          <p className="mt-1 text-sm text-[var(--dim)]">
            White ring = start{shown.mode === "one-way" ? ", amber ring = finish" : ", amber diamond = turnaround"}.
            Tap the map to move the start and re-plan.
          </p>

          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-[var(--text)]">
            {shown.route.cues.map((c) => (
              <li key={c.id}>{c.text}{c.id > 0 ? ` — ${fmtDist(c.cumulativeM, units)} from start` : ""}</li>
            ))}
          </ol>

          <button
            type="button"
            onClick={() => onStartRoute(navPlanFromShown(shown))}
            className={`${btnPrimary} mt-3 w-full`}
            aria-label="Start this run with the live tracker"
          >
            Start this run
          </button>

          {shown.fromSavedId === null ? (
            <div className="mt-3">
              <label className={labelCls} htmlFor="rt-test-save-name">Save this route as</label>
              <div className="flex gap-2">
                <input
                  id="rt-test-save-name"
                  type="text"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder={`${eventText} — ${mode === "out-and-back" ? "out and back" : "one way"}`}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => saveRoute.mutate(shown)}
                  disabled={saveRoute.isPending}
                  className={btnGhost}
                  aria-label="Save this test route"
                >
                  {saveRoute.isPending ? "…" : "Save"}
                </button>
              </div>
              {saveNote ? (
                <p className="mt-2 text-sm font-semibold text-[var(--accent-word)]" role="status">{saveNote}</p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {savedRoutes.length > 0 ? (
        <div className="mt-4 border-t border-[var(--border)] pt-3">
          <p className="text-sm font-bold text-[var(--text)]">Your saved test routes</p>
          <ul className="mt-2 space-y-2">
            {savedRoutes.map((s) => (
              <li key={s.id} className={`${cardCls}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-bold text-[var(--text)]">{s.label}</p>
                  <SafetyChip safety={s.safety} />
                </div>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  {s.eventLabel} · {s.mode === "out-and-back" ? "out-and-back" : "one-way"} ·{" "}
                  {fmtDist(s.distanceM, units)} (target {fmtDist(s.targetDistanceM, units)}) · saved{" "}
                  {new Date(s.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShown(shownFromSaved(s));
                      setStart({ lat: s.startLat, lon: s.startLon });
                    }}
                    className={btnGhost}
                    aria-label={`Show saved route ${s.label}`}
                  >
                    Show
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartRoute(navPlanFromShown(shownFromSaved(s)))}
                    className={btnGhost}
                    aria-label={`Start a run on saved route ${s.label}`}
                  >
                    Start run
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRoute.mutate(s.id)}
                    disabled={deleteRoute.isPending}
                    className={btnGhost}
                    aria-label={`Delete saved route ${s.label}`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
