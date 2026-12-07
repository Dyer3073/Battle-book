// Run Tracker — Fitness tile. Three screens in one component: the
// tracker home (start button, run-rank progress, this week's
// missions, the ribbon rack, virtual-march progress, squad mileage),
// the live GPS run screen (elapsed time, distance, current + average
// pace, splits, and the route trail drawn live as an SVG polyline —
// no map tiles, no external service), and a saved-run detail that
// redraws the run's trail.
//
// Honesty rules, printed in the UI where they belong: a web app
// tracks only while it is open on this screen (no background
// recording with the phone locked), and GPS accuracy varies. Runs
// and routes are private to the profile; the only outward number is
// the opt-in squad mileage total (miles only).

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { POSTER_STYLES, buildRunPosterSvg, downloadRunPoster } from "./runPoster";
import { currentProfileId, OfflineQueuedError } from "./offlineCore";
import { recordContinue } from "./homeCards";
import {
CARRY_TIERS,
MARCHES,
METERS_PER_MILE,
RECKLESS_STORY,
acceptedSegmentM,
carryStanding,
firstFixUsable,
fmtClock,
fmtDist, fmtPace,
ghostDeltaSec,
haversineM,
marchById,
missionsForWeek,
poundMilesInWindow,
projectDualTrail,
projectTrail,
rankForMiles,
ribbonStandings,
runPoundMiles,
runRankLadder,
runsInWeek,
splitLabel,
splitLengthM,
standardGhost,
startOfWeek,
type RawFix,
type RunPoint,
type RunRecord,
type RunSplit,
type RunUnits
} from "./runtracker";
import { TestRoutePlanner } from "./TestRoutePlanner";
import { RARITY_BY_ID } from "./trials";
import {
NO_ROUTE_MESSAGE,
OSM_CONDITIONS_NOTE,
ROUTING_DISCLOSURE,
buildFootRouteUrl,
buildGeocodeUrl,
buildOutAndBack,
destinationFromOffset,
etaSeconds,
fmtCueDistance,
isOffRoute,
nextCueIndex,
parseGeocodeResults,
parseOsrmRoute,
remainingAlongRouteM,
straightLineGuidance,
type Destination,
type PlannedRoute,
type StraightLineGuidance,
} from "./runnav";

const inputCls = "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const labelCls = "mb-1 block text-sm font-semibold text-[var(--text)]";
const btnPrimary = "rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)] disabled:opacity-50";
const btnGhost = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)] disabled:opacity-50";
const cardCls = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4";
const cardTitleCls = "font-display overflow-visible text-lg leading-snug font-bold text-[var(--text)]";

interface TrackerSettings {
  units: RunUnits;
  ghostMode: "off" | "standard" | "manual";
  ghostSex: "male" | "female";
  ghostAge: number;
  manualPaceSecPerKm: number;
  activeMarchId: string | null;
  squadOptIn: boolean;
  marchProgressM: Record<string, number>;
  marchCompleted: Record<string, string>;
}

const DEFAULT_SETTINGS: TrackerSettings = {
  units: "mi",
  ghostMode: "off",
  ghostSex: "male",
  ghostAge: 25,
  manualPaceSecPerKm: 330,
  activeMarchId: null,
  squadOptIn: false,
  marchProgressM: {},
  marchCompleted: {},
};

function parseSettings(payloadJson: string): TrackerSettings {
  try {
    const p = JSON.parse(payloadJson) as Partial<TrackerSettings>;
    return {
      units: p.units === "km" ? "km" : "mi",
      ghostMode: p.ghostMode === "standard" || p.ghostMode === "manual" ? p.ghostMode : "off",
      ghostSex: p.ghostSex === "female" ? "female" : "male",
      ghostAge: typeof p.ghostAge === "number" ? p.ghostAge : 25,
      manualPaceSecPerKm: typeof p.manualPaceSecPerKm === "number" ? p.manualPaceSecPerKm : 330,
      activeMarchId: typeof p.activeMarchId === "string" ? p.activeMarchId : null,
      squadOptIn: p.squadOptIn === true,
      marchProgressM: p.marchProgressM && typeof p.marchProgressM === "object" ? p.marchProgressM : {},
      marchCompleted: p.marchCompleted && typeof p.marchCompleted === "object" ? p.marchCompleted : {},
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/* ------------------------------- Trail map ------------------------------- */

export function TrailMap({
  points,
  label,
  plannedPoints,
}: {
  points: readonly RunPoint[];
  label: string;
  plannedPoints?: readonly RunPoint[];
}) {
  const hasPlanned = !!plannedPoints && plannedPoints.length > 1;
  const dual = useMemo(
    () => (hasPlanned ? projectDualTrail(points, plannedPoints!) : null),
    [points, plannedPoints, hasPlanned],
  );
  const proj = useMemo(() => projectTrail(points), [points]);
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      className="block aspect-square w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)]"
    >
      {[20, 40, 60, 80].map((g) => (
        <g key={g} stroke="var(--border)" strokeWidth="0.4" opacity="0.6">
          <line x1={g} y1="0" x2={g} y2="100" />
          <line x1="0" y1={g} x2="100" y2={g} />
        </g>
      ))}
      {dual ? (
        <>
          {dual.plannedPath ? (
            <polyline points={dual.plannedPath} fill="none" stroke="var(--dim)" strokeWidth="1.8" strokeDasharray="3.5 2.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.85" />
          ) : null}
          {dual.actualPath ? (
            <polyline points={dual.actualPath} fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
          ) : null}
          {dual.start ? <circle cx={dual.start.x} cy={dual.start.y} r="3" fill="var(--surface)" stroke="var(--text)" strokeWidth="1.6" /> : null}
          {dual.dest ? (
            <g aria-hidden="true">
              <circle cx={dual.dest.x} cy={dual.dest.y} r="3.6" fill="none" stroke="var(--amber)" strokeWidth="1.8" />
              <circle cx={dual.dest.x} cy={dual.dest.y} r="1.4" fill="var(--amber)" />
            </g>
          ) : null}
          {dual.end ? <circle cx={dual.end.x} cy={dual.end.y} r="3.4" fill="var(--accent)" stroke="var(--surface)" strokeWidth="1.4" /> : null}
        </>
      ) : (
        <>
          {proj.path ? (
            <polyline points={proj.path} fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
          ) : null}
          {proj.start ? <circle cx={proj.start.x} cy={proj.start.y} r="3" fill="var(--surface)" stroke="var(--text)" strokeWidth="1.6" /> : null}
          {proj.end && points.length > 1 ? (
            <circle cx={proj.end.x} cy={proj.end.y} r="3.4" fill="var(--accent)" stroke="var(--surface)" strokeWidth="1.4" />
          ) : null}
        </>
      )}
    </svg>
  );
}

/* ------------------------- Runner Navigation ------------------------- */

export interface NavPlan {
  destination: Destination;
  outAndBack: boolean;
  route: PlannedRoute | null;
  fallback: StraightLineGuidance | null;
  start: RunPoint;
}

async function fetchRunnerRoute(start: RunPoint, dest: RunPoint): Promise<PlannedRoute | null> {
  try {
    const res = await fetch(buildFootRouteUrl(start, dest), { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    return parseOsrmRoute(json);
  } catch {
    return null;
  }
}

function NavPlanner({
  units,
  onPlan,
  plan,
}: {
  units: RunUnits;
  onPlan: (plan: NavPlan | null) => void;
  plan: NavPlan | null;
}) {
  const [currentPos, setCurrentPos] = useState<RunPoint | null>(null);
  const [gpsMsg, setGpsMsg] = useState("No GPS fix yet — get a fix first, then pick where you're running to.");
  const [query, setQuery] = useState("");
  const [queryError, setQueryError] = useState("");
  const [results, setResults] = useState<{ label: string; lat: number; lon: number }[]>([]);
  const [searching, setSearching] = useState(false);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [offsetDist, setOffsetDist] = useState("1");
  const [offsetBearing, setOffsetBearing] = useState("0");
  const [outAndBack, setOutAndBack] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [planMsg, setPlanMsg] = useState("");

  const getFix = () => {
    if (!("geolocation" in navigator)) {
      setGpsMsg("This device or browser doesn't offer location, so there's no GPS fix to plan from.");
      return;
    }
    setGpsMsg("Getting your GPS fix…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCurrentPos({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setGpsMsg(`GPS fix locked (±${Math.round(pos.coords.accuracy)} m). Now pick a destination.`);
      },
      () => setGpsMsg("No GPS fix yet — location is off or the signal hasn't locked. Turn location on for your browser and try again."),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 },
    );
  };

  const search = async () => {
    if (!query.trim()) {
      setQueryError("Type a place name or address to search for.");
      return;
    }
    setQueryError("");
    setSearching(true);
    try {
      const res = await fetch(buildGeocodeUrl(query.trim()), { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("search failed");
      const hits = parseGeocodeResults((await res.json()) as unknown);
      setResults(hits);
      if (hits.length === 0) setQueryError("No place found by that name — try a fuller address.");
    } catch {
      setResults([]);
      setQueryError("Place search couldn't be reached — check your connection, or pick a point by direction and distance below.");
    } finally {
      setSearching(false);
    }
  };

  const pickOffset = () => {
    if (!currentPos) {
      setPlanMsg("Get a GPS fix first — a point relative to you needs to know where you are.");
      return;
    }
    const distNum = Number(offsetDist);
    const bearingNum = Number(offsetBearing);
    if (!Number.isFinite(distNum) || distNum <= 0 || distNum > 50) {
      setPlanMsg("Set a distance between 0.1 and 50 (in your units) for the point.");
      return;
    }
    const distM = units === "mi" ? distNum * 1609.344 : distNum * 1000;
    const pt = destinationFromOffset(currentPos, distM, bearingNum);
    const dirs: Record<string, string> = { "0": "north", "45": "north-east", "90": "east", "135": "south-east", "180": "south", "225": "south-west", "270": "west", "315": "north-west" };
    setDestination({ ...pt, label: `${offsetDist} ${units} ${dirs[String(bearingNum)] ?? ""} of my start`.trim() });
    setPlanMsg("");
  };

  const planRoute = async () => {
    if (!currentPos) {
      setPlanMsg("No GPS fix yet — get a fix first, then plan the route. A route needs a real start point.");
      return;
    }
    if (!destination) {
      setPlanMsg("Pick a destination first — search for a place, or set a point by direction and distance.");
      return;
    }
    setPlanning(true);
    setPlanMsg("Finding a runner route — foot paths and walkable streets only…");
    const oneWay = await fetchRunnerRoute(currentPos, destination);
    if (!oneWay) {
      const fb = straightLineGuidance(currentPos, destination);
      onPlan({ destination, outAndBack, route: null, fallback: fb, start: currentPos });
      setPlanMsg(`${NO_ROUTE_MESSAGE} Showing straight-line compass guidance instead — that's a straight line, not a path.`);
      setPlanning(false);
      return;
    }
    const effective = outAndBack ? buildOutAndBack(oneWay) : oneWay;
    onPlan({ destination, outAndBack, route: effective, fallback: null, start: currentPos });
    setPlanMsg("");
    setPlanning(false);
  };

  return (
    <div>
      <p className="text-sm text-[var(--text)]">
        Plan a run to somewhere and Battle Book will guide you turn by turn — on foot paths, trails, and walkable
        streets only. The route planner uses a pedestrian router, so it won't send you down a highway or a road
        where people on foot aren't allowed.
      </p>
      <p className="mt-2 text-sm text-[var(--dim)]">{ROUTING_DISCLOSURE}</p>
      <p className="mt-1 text-sm text-[var(--dim)]">{OSM_CONDITIONS_NOTE}</p>

      <div className="mt-3">
        <button type="button" onClick={getFix} className={btnGhost} aria-label="Get my current GPS fix">
          Get my GPS fix
        </button>
        <p className="mt-2 text-sm text-[var(--dim)]" role="status">{gpsMsg}</p>
      </div>

      <div className="mt-3">
        <label className={labelCls} htmlFor="rt-nav-search">Destination — place name or address</label>
        <div className="flex gap-2">
          <input
            id="rt-nav-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Scioto Mile, Columbus"
            className={inputCls}
          />
          <button type="button" onClick={() => void search()} disabled={searching} className={btnPrimary} aria-label="Search for destination">
            {searching ? "…" : "Search"}
          </button>
        </div>
        {queryError ? (
          <p className="mt-2 rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">{queryError}</p>
        ) : null}
        {results.length > 0 ? (
          <ul className="mt-2 space-y-2">
            {results.map((r) => (
              <li key={`${r.lat},${r.lon},${r.label}`}>
                <button
                  type="button"
                  onClick={() => setDestination({ lat: r.lat, lon: r.lon, label: r.label })}
                  className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-left text-sm text-[var(--text)]"
                  aria-label={`Choose destination ${r.label}`}
                >
                  {r.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls} htmlFor="rt-nav-offset-dist">Or a point this far ({units})</label>
          <input
            id="rt-nav-offset-dist"
            type="number"
            inputMode="decimal"
            value={offsetDist}
            onChange={(e) => setOffsetDist(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="rt-nav-offset-dir">In this direction</label>
          <select id="rt-nav-offset-dir" value={offsetBearing} onChange={(e) => setOffsetBearing(e.target.value)} className={inputCls}>
            <option value="0">North</option>
            <option value="45">North-east</option>
            <option value="90">East</option>
            <option value="135">South-east</option>
            <option value="180">South</option>
            <option value="225">South-west</option>
            <option value="270">West</option>
            <option value="315">North-west</option>
          </select>
        </div>
      </div>
      <button type="button" onClick={pickOffset} className={`${btnGhost} mt-2`} aria-label="Use this point as my destination">
        Use this point as my destination
      </button>

      {destination ? (
        <p className="mt-3 text-base text-[var(--text)]" role="status">
          Destination: <strong>{destination.label}</strong>
        </p>
      ) : null}

      <label className="mt-3 flex items-center gap-2 text-base text-[var(--text)]">
        <input
          type="checkbox"
          checked={outAndBack}
          onChange={(e) => setOutAndBack(e.target.checked)}
          aria-label="Out and back — return along the same path"
        />
        Out and back — go there and return along the same path
      </label>

      <button type="button" onClick={() => void planRoute()} disabled={planning} className={`${btnPrimary} mt-3 w-full`} aria-label="Plan my runner route">
        {planning ? "Planning…" : "Plan my runner route"}
      </button>
      {planMsg ? (
        <p className="mt-2 rounded-[var(--radius)] bg-[var(--amber-bg)] p-3 text-sm font-semibold text-[var(--amber)]" role="status">{planMsg}</p>
      ) : null}

      {plan ? (
        <div className="mt-3 border-t border-[var(--border)] pt-3">
          {plan.route ? (
            <div>
              <p className="font-display text-base font-bold text-[var(--text)]">
                Planned: {fmtDist(plan.route.distanceM, units)}{plan.outAndBack ? " total (out and back)" : " one way"} to {plan.destination.label}
              </p>
              <div className="mt-2">
                <TrailMap points={[]} plannedPoints={plan.route.points} label="Planned runner route map — dashed line" />
              </div>
              <p className="mt-1 text-sm text-[var(--dim)]">Dashed line = your planned route. On the run, your own trail draws solid over it.</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-[var(--text)]">
                {plan.route.cues.map((c) => (
                  <li key={c.id}>{c.text}{c.id > 0 ? ` — ${fmtDist(c.cumulativeM, units)} from start` : ""}</li>
                ))}
              </ol>
            </div>
          ) : plan.fallback ? (
            <p className="text-base text-[var(--text)]" role="status">
              Straight line (not a path): head <strong>{plan.fallback.cardinal}</strong> ({Math.round(plan.fallback.bearingDeg)}°) —{" "}
              {fmtDist(plan.fallback.distanceM, units)} to {plan.destination.label}.
            </p>
          ) : null}
          <button type="button" onClick={() => onPlan(null)} className={`${btnGhost} mt-3`} aria-label="Clear planned route">
            Clear route
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------- Live run ------------------------------- */

interface LiveGhost {
  paceSecPerKm: number;
  label: string;
}

function LiveRun({
  units,
  ghost,
  onExit,
  onSaved,
  navPlan,
  onNavPlan,
}: {
  units: RunUnits;
  ghost: LiveGhost | null;
  onExit: () => void;
  onSaved: (note: string) => void;
  navPlan: NavPlan | null;
  onNavPlan: (plan: NavPlan | null) => void;
}) {
  const [phase, setPhase] = useState<"ready" | "tracking" | "paused" | "done" | "denied">("ready");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [distanceM, setDistanceM] = useState(0);
  const [points, setPoints] = useState<RunPoint[]>([]);
  const [splits, setSplits] = useState<RunSplit[]>([]);
  const [curPace, setCurPace] = useState<number | null>(null);
  const [gpsNote, setGpsNote] = useState("GPS hasn't locked yet — the trail starts at your first good fix.");
  const [saveError, setSaveError] = useState("");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  // Runner Navigation live state: current fix, next-cue pointer,
  // off-route flag, and re-route status.
  const [currentPos, setCurrentPos] = useState<RunPoint | null>(null);
  const [cueIdx, setCueIdx] = useState(0);
  const [offRoute, setOffRoute] = useState(false);
  const [rerouting, setRerouting] = useState(false);
  const [rerouteMsg, setRerouteMsg] = useState("");
  const navRef = useRef<NavPlan | null>(navPlan);
  navRef.current = navPlan;
  const cueIdxRef = useRef(0);
  // Carry the Weight (Phase 2): ruck mode + pack weight. The weight
  // rides the saved run; pound-miles = pack lbs × miles, live.
  const [ruckOn, setRuckOn] = useState(false);
  const [packLbsInput, setPackLbsInput] = useState("45");
  const packLbs = (() => {
    const n = Number(packLbsInput);
    return Number.isFinite(n) && n >= 1 && n <= 300 ? n : null;
  })();
  const livePoundMiles = ruckOn && packLbs ? packLbs * (distanceM / METERS_PER_MILE) : 0;

  const watchRef = useRef<number | null>(null);
  const lastFixRef = useRef<RawFix | null>(null);
  const lastPushedRef = useRef<{ point: RunPoint; t: number } | null>(null);
  const pointsRef = useRef<RunPoint[]>([]);
  const distanceRef = useRef(0);
  const splitsRef = useRef<RunSplit[]>([]);
  const startedAtRef = useRef(0);
  const elapsedBaseRef = useRef(0); // ms banked before the current segment
  const segmentStartRef = useRef(0); // Date.now() when the current segment began
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const nextSplitAtRef = useRef(splitLengthM(units));
  const splitBaseElapsedRef = useRef(0);
  const paceWindowRef = useRef<{ t: number; dist: number }[]>([]);

  const elapsedNowMs = () =>
    elapsedBaseRef.current + (phaseRef.current === "tracking" ? Date.now() - segmentStartRef.current : 0);

  // Tick the clock while tracking.
  useEffect(() => {
    if (phase !== "tracking") return;
    const id = window.setInterval(() => setElapsedSec(elapsedNowMs() / 1000), 500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Stop the GPS watch if the screen unmounts mid-run.
  useEffect(() => {
    return () => {
      if (watchRef.current !== null && "geolocation" in navigator) {
        navigator.geolocation.clearWatch(watchRef.current);
      }
    };
  }, []);

  const stopWatch = () => {
    if (watchRef.current !== null && "geolocation" in navigator) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
  };

  const onFix = (pos: GeolocationPosition) => {
    if (phaseRef.current !== "tracking") return;
    const fix: RawFix = {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      t: pos.timestamp,
    };
    const last = lastFixRef.current;
    if (!last) {
      if (!firstFixUsable(fix)) {
        setGpsNote(`Waiting for a better GPS fix — current accuracy ±${Math.round(fix.accuracy)} m.`);
        return;
      }
      lastFixRef.current = fix;
      pointsRef.current = [{ lat: fix.lat, lon: fix.lon }];
      lastPushedRef.current = { point: { lat: fix.lat, lon: fix.lon }, t: fix.t };
      setPoints(pointsRef.current);
      setCurrentPos({ lat: fix.lat, lon: fix.lon });
      setGpsNote("GPS locked — your trail is drawing.");
      paceWindowRef.current = [{ t: fix.t, dist: 0 }];
      return;
    }
    const seg = acceptedSegmentM(last, fix);
    if (seg === null) {
      setGpsNote(`Weak GPS fix skipped (±${Math.round(fix.accuracy)} m) — distance holds at the last good point.`);
      return;
    }
    lastFixRef.current = fix;
    if (seg <= 0) return;
    distanceRef.current += seg;
    setDistanceM(distanceRef.current);
    const here: RunPoint = { lat: fix.lat, lon: fix.lon };
    setCurrentPos(here);
    const navNow = navRef.current;
    if (navNow?.route) {
      const nextIdx = nextCueIndex(here, navNow.route, cueIdxRef.current);
      if (nextIdx !== cueIdxRef.current) {
        cueIdxRef.current = nextIdx;
        setCueIdx(nextIdx);
      }
      setOffRoute(isOffRoute(here, navNow.route.points));
    } else {
      setOffRoute(false);
    }
    setGpsNote("GPS locked — your trail is drawing.");
    // Thin the stored track: a point every ~5 m or ~30 s is plenty to
    // redraw the route, and it keeps long runs inside the save limit.
    const pushed = lastPushedRef.current;
    if (!pushed || haversineM(pushed.point, fix) >= 5 || fix.t - pushed.t >= 30000) {
      pointsRef.current = [...pointsRef.current, { lat: fix.lat, lon: fix.lon }];
      lastPushedRef.current = { point: { lat: fix.lat, lon: fix.lon }, t: fix.t };
      setPoints(pointsRef.current);
    }
    // Current pace over a trailing window (~45 s, once it has signal).
    const win = paceWindowRef.current;
    win.push({ t: fix.t, dist: distanceRef.current });
    while (win.length > 2 && fix.t - win[0]!.t > 45000) win.shift();
    const first = win[0];
    if (first && fix.t - first.t >= 10000 && distanceRef.current - first.dist >= 25) {
      setCurPace((fix.t - first.t) / 1000 / ((distanceRef.current - first.dist) / 1000));
    }
    // Splits.
    const elapsed = elapsedNowMs() / 1000;
    const splitLen = splitLengthM(units);
    while (distanceRef.current >= nextSplitAtRef.current) {
      const n = splitsRef.current.length + 1;
      splitsRef.current = [...splitsRef.current, { n, seconds: Math.round(elapsed - splitBaseElapsedRef.current) }];
      splitBaseElapsedRef.current = elapsed;
      nextSplitAtRef.current += splitLen;
    }
    setSplits(splitsRef.current);
  };

  const onGpsError = (err: GeolocationPositionError) => {
    if (err.code === err.PERMISSION_DENIED) {
      stopWatch();
      setPhase("denied");
      return;
    }
    setGpsNote("GPS signal lost for a moment — distance holds at the last good point.");
  };

  const start = () => {
    if (!("geolocation" in navigator)) {
      setGpsNote("This device or browser doesn't offer location, so GPS tracking isn't available here.");
      return;
    }
    distanceRef.current = 0;
    pointsRef.current = [];
    splitsRef.current = [];
    lastFixRef.current = null;
    lastPushedRef.current = null;
    paceWindowRef.current = [];
    nextSplitAtRef.current = splitLengthM(units);
    splitBaseElapsedRef.current = 0;
    elapsedBaseRef.current = 0;
    startedAtRef.current = Date.now();
    segmentStartRef.current = Date.now();
    setDistanceM(0);
    setPoints([]);
    setSplits([]);
    setCurPace(null);
    setElapsedSec(0);
    setSaveError("");
    setConfirmDiscard(false);
    setCurrentPos(null);
    cueIdxRef.current = 0;
    setCueIdx(0);
    setOffRoute(false);
    setRerouteMsg("");
    setGpsNote("Waiting for GPS — the trail starts at your first good fix.");
    setPhase("tracking");
    phaseRef.current = "tracking";
    watchRef.current = navigator.geolocation.watchPosition(onFix, onGpsError, {
      enableHighAccuracy: true,
      maximumAge: 1000,
      timeout: 20000,
    });
    // Best effort: keep the screen awake while tracking. Not every
    // browser offers a wake lock, and the run works without it.
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (type: string) => Promise<unknown> } };
      void nav.wakeLock?.request("screen").catch(() => undefined);
    } catch {
      /* no wake lock — the honest note below covers keeping the app open */
    }
  };

  const pause = () => {
    elapsedBaseRef.current = elapsedNowMs();
    setElapsedSec(elapsedBaseRef.current / 1000);
    setPhase("paused");
    phaseRef.current = "paused";
  };

  const resume = () => {
    segmentStartRef.current = Date.now();
    lastFixRef.current = null; // fresh segment — no jump line across the pause
    setPhase("tracking");
    phaseRef.current = "tracking";
  };

  const finish = () => {
    if (phaseRef.current === "tracking") {
      elapsedBaseRef.current = elapsedNowMs();
    }
    setElapsedSec(elapsedBaseRef.current / 1000);
    stopWatch();
    setPhase("done");
    phaseRef.current = "done";
  };

  const saveRun = useMutation({
    mutationFn: async () =>
      await api.saveRun({
        startedAtMs: startedAtRef.current,
        durationSec: Math.max(1, Math.round(elapsedBaseRef.current / 1000)),
        distanceM: Math.round(distanceRef.current * 10) / 10,
        points: pointsRef.current.slice(0, 4000),
        splits: splitsRef.current,
        plannedPoints: navRef.current?.route ? navRef.current.route.points.slice(0, 4000) : [],
        destinationLabel: navRef.current ? navRef.current.destination.label : null,
        plannedDistanceM: navRef.current?.route
          ? navRef.current.route.distanceM
          : navRef.current?.fallback
            ? navRef.current.fallback.distanceM
            : null,
        packWeightLbs: ruckOn ? packLbs : null,
        kind: "run",
      }),
    onSuccess: () => {
      // Calm Home's Continue card (homeCards.ts): a saved run is
      // the Run Tracker's "in progress" — Home offers the tracker
      // back until something newer takes the card.
      recordContinue(currentProfileId(), {
        kind: "run",
        id: "run-tracker",
        label: "Run Tracker",
        detail: "Your last run is saved — replay it, chase the standard, or log the next one.",
      });
      onSaved("Run saved to your profile.");
    },
    onError: (err) => {
      if (err instanceof OfflineQueuedError) {
        onSaved("You're offline — the run is saved on this device and will send when you're back online.");
        return;
      }
      setSaveError(err instanceof Error ? err.message : "The run could not be saved. Try again.");
    },
  });

  const avgPace = distanceM >= 10 && elapsedSec > 0 ? elapsedSec / (distanceM / 1000) : null;
  const ghostDelta = ghost && distanceM >= 10 ? ghostDeltaSec(distanceM, elapsedSec, ghost.paceSecPerKm) : null;

  const reroute = async () => {
    const navNow = navRef.current;
    if (!navNow || !currentPos) return;
    setRerouting(true);
    setRerouteMsg("Re-routing from where you are — foot paths only…");
    const target: RunPoint =
      navNow.route && navNow.route.points.length > 0
        ? navNow.route.points[navNow.route.points.length - 1]!
        : { lat: navNow.destination.lat, lon: navNow.destination.lon };
    const fresh = await fetchRunnerRoute(currentPos, target);
    if (!fresh) {
      const fb = straightLineGuidance(currentPos, { lat: navNow.destination.lat, lon: navNow.destination.lon });
      onNavPlan({ ...navNow, route: null, fallback: fb, start: currentPos });
      setRerouteMsg(`${NO_ROUTE_MESSAGE} Showing straight-line compass guidance instead — a straight line, not a path.`);
    } else {
      onNavPlan({ ...navNow, route: fresh, fallback: null, start: currentPos });
      cueIdxRef.current = 0;
      setCueIdx(0);
      setOffRoute(false);
      setRerouteMsg("New route set from your current position.");
    }
    setRerouting(false);
  };

  const navRoute = navPlan?.route ?? null;
  const nextCue = navRoute ? navRoute.cues[cueIdx] ?? null : null;
  const distToCueM = nextCue && currentPos ? haversineM(currentPos, nextCue.at) : null;
  const remainingM = navRoute && currentPos ? remainingAlongRouteM(currentPos, navRoute) : null;
  const etaSec = remainingM !== null ? etaSeconds(remainingM, curPace ?? avgPace) : null;
  const fallbackNow =
    navPlan?.fallback && currentPos
      ? straightLineGuidance(currentPos, { lat: navPlan.destination.lat, lon: navPlan.destination.lon })
      : navPlan?.fallback ?? null;

  return (
    <div>
      <div className="grid grid-cols-3 gap-3" role="group" aria-label="Run readings">
        <div className={cardCls}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">TIME</p>
          <p className="font-display mt-1 text-xl font-bold whitespace-nowrap text-[var(--text)]">{fmtClock(elapsedSec)}</p>
        </div>
        <div className={cardCls}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">DISTANCE</p>
          <p className="font-display mt-1 text-xl font-bold whitespace-nowrap text-[var(--text)]">{fmtDist(distanceM, units)}</p>
        </div>
        <div className={cardCls}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">AVG PACE</p>
          <p className="font-display mt-1 text-xl font-bold whitespace-nowrap text-[var(--text)]">{fmtPace(avgPace, units)}</p>
        </div>
      </div>

      {ruckOn ? (
        <div className={`${cardCls} mt-3`} role="group" aria-label="Carry the Weight pound-miles">
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">
            CARRY THE WEIGHT — POUND-MILES {packLbs ? `(${packLbs} LB PACK)` : ""}
          </p>
          <p className="font-display mt-1 text-xl font-bold whitespace-nowrap text-[var(--text)]">
            {Math.round(livePoundMiles).toLocaleString()} lb-mi
          </p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Pack weight × miles, counted live. Saved with the run toward your 7-day Reckless Challenge total.
          </p>
        </div>
      ) : null}

      <div className="mt-3">
        <TrailMap
          points={points}
          plannedPoints={navRoute ? navRoute.points : undefined}
          label={points.length > 1 ? "Live map of the route you are running — solid line is your trail, dashed line is the planned route" : "Route map — your trail will draw here as you move; the dashed line is the planned route"}
        />
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]" role="status">{gpsNote}</p>

      {navPlan && (phase === "tracking" || phase === "paused" || phase === "done") ? (
        <div className={`${cardCls} mt-3`} aria-label="Runner navigation">
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">
            NAVIGATION — TO {navPlan.destination.label.toUpperCase()}
          </p>
          {navRoute ? (
            <div>
              {nextCue ? (
                <p className="font-display mt-1 text-2xl font-bold text-[var(--text)]">
                  {nextCue.text}
                  {distToCueM !== null && distToCueM > 30 ? (
                    <span className="block text-lg font-bold text-[var(--accent-word)]">{fmtCueDistance(distToCueM)}</span>
                  ) : null}
                </p>
              ) : (
                <p className="font-display mt-1 text-2xl font-bold text-[var(--text)]">You&apos;re there — destination reached.</p>
              )}
              <p className="mt-1 text-sm text-[var(--text)]">
                {remainingM !== null ? `${fmtDist(remainingM, units)} to go` : ""}
                {etaSec !== null ? ` · about ${fmtClock(etaSec)} at your current pace` : ""}
                {navPlan.outAndBack ? " · out and back" : ""}
              </p>
              {offRoute ? (
                <div className="mt-2 rounded-[var(--radius)] bg-[var(--amber-bg)] p-3" role="alert">
                  <p className="text-sm font-bold text-[var(--amber)]">Off route — you&apos;ve strayed from the planned path.</p>
                  <button
                    type="button"
                    onClick={() => void reroute()}
                    disabled={rerouting}
                    className={`${btnPrimary} mt-2`}
                    aria-label="Re-route from my current position"
                  >
                    {rerouting ? "Re-routing…" : "Re-route from here"}
                  </button>
                </div>
              ) : null}
              {rerouteMsg ? <p className="mt-2 text-sm text-[var(--dim)]" role="status">{rerouteMsg}</p> : null}
              <details className="mt-2">
                <summary className="text-sm font-semibold text-[var(--accent-word)]">All directions for this route</summary>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-[var(--text)]">
                  {navRoute.cues.map((c, i) => (
                    <li key={c.id} className={i === cueIdx ? "font-bold" : ""}>
                      {c.text} — {fmtDist(c.cumulativeM, units)} from start
                    </li>
                  ))}
                </ol>
              </details>
              <p className="mt-2 text-sm text-[var(--dim)]">{OSM_CONDITIONS_NOTE}</p>
            </div>
          ) : fallbackNow ? (
            <div>
              <p className="font-display mt-1 text-2xl font-bold text-[var(--text)]">
                Head {fallbackNow.cardinal} ({Math.round(fallbackNow.bearingDeg)}°)
              </p>
              <p className="mt-1 text-sm text-[var(--text)]">
                Straight line, not a path: {fmtDist(fallbackNow.distanceM, units)} to your destination as the crow flies.
                Follow paths and walkable streets that trend this way.
              </p>
              <button
                type="button"
                onClick={() => void reroute()}
                disabled={rerouting}
                className={`${btnGhost} mt-2`}
                aria-label="Try for a runner route again from here"
              >
                {rerouting ? "Trying…" : "Try for a runner route again"}
              </button>
              {rerouteMsg ? <p className="mt-2 text-sm text-[var(--dim)]" role="status">{rerouteMsg}</p> : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className={cardCls}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">CURRENT PACE</p>
          <p className="font-display mt-1 text-xl font-bold text-[var(--text)]">{fmtPace(curPace, units)}</p>
        </div>
        <div className={cardCls}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">CHASE THE STANDARD</p>
          {ghost ? (
            ghostDelta === null ? (
              <p className="mt-1 text-base text-[var(--text)]">Ghost set: {fmtPace(ghost.paceSecPerKm, units)}</p>
            ) : (
              <p className={`font-display mt-1 text-xl font-bold ${ghostDelta >= 0 ? "text-[var(--accent-word)]" : "text-[var(--red)]"}`}>
                {ghostDelta >= 0 ? "+" : "−"}{fmtClock(Math.abs(ghostDelta))} {ghostDelta >= 0 ? "ahead" : "behind"}
              </p>
            )
          ) : (
            <p className="mt-1 text-base text-[var(--dim)]">No ghost set for this run.</p>
          )}
        </div>
      </div>

      {splits.length > 0 ? (
        <div className={`${cardCls} mt-3`}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">SPLITS — PER {splitLabel(units).toUpperCase()}</p>
          <ul className="mt-2 space-y-1">
            {splits.map((s) => (
              <li key={s.n} className="flex justify-between text-base text-[var(--text)]">
                <span>{splitLabel(units) === "mile" ? "Mile" : "Km"} {s.n}</span>
                <span className="font-semibold">{fmtClock(s.seconds)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {phase === "ready" ? (
        <div className="mt-4">
          <div className={`${cardCls} mb-3`}>
            <p className="text-xs font-bold tracking-wide text-[var(--dim)]">CARRY THE WEIGHT — RUCK MODE</p>
            <p className="mt-1 text-sm text-[var(--dim)]">{RECKLESS_STORY}</p>
            <label className="mt-3 flex items-center gap-2 text-base font-semibold text-[var(--text)]">
              <input
                type="checkbox"
                checked={ruckOn}
                onChange={(e) => setRuckOn(e.target.checked)}
                aria-label="This is a ruck — Carry the Weight mode"
                className="h-5 w-5 accent-[var(--accent)]"
              />
              This is a ruck — count pound-miles
            </label>
            {ruckOn ? (
              <div className="mt-3">
                <label htmlFor="pack-weight" className="text-sm font-bold text-[var(--text)]">Pack weight (lbs)</label>
                <input
                  id="pack-weight"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={300}
                  value={packLbsInput}
                  onChange={(e) => setPackLbsInput(e.target.value)}
                  className="mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)]"
                />
                {packLbs === null ? (
                  <p className="mt-1 text-sm font-bold text-[var(--red)]">Enter a pack weight between 1 and 300 lbs.</p>
                ) : (
                  <p className="mt-1 text-sm text-[var(--dim)]">
                    Every mile at {packLbs} lbs banks {packLbs} pound-miles toward Bronze (250), Silver (1,000), and Reckless Gold (3,000) in a rolling 7 days.
                  </p>
                )}
              </div>
            ) : null}
          </div>
          <div className={`${cardCls} mb-3`}>
            <p className="text-xs font-bold tracking-wide text-[var(--dim)]">RUN TO SOMEWHERE — RUNNER NAVIGATION</p>
            <div className="mt-2">
              <NavPlanner units={units} plan={navPlan} onPlan={onNavPlan} />
            </div>
          </div>
          <p className="rounded-[var(--radius)] bg-[var(--amber-bg)] p-3 text-sm font-semibold text-[var(--amber)]" role="note">
            Battle Book tracks while the app is open on this screen — it can't keep recording in the background with your
            phone locked the way a native running app does. Keep this screen open during your run, and expect GPS
            accuracy to vary with signal, buildings, and tree cover.
          </p>
          <div className="mt-3 flex gap-3">
            <button type="button" onClick={start} className={`${btnPrimary} flex-1`} aria-label="Start run">
              Start run
            </button>
            <button type="button" onClick={onExit} className={btnGhost} aria-label="Back to Run Tracker">
              Back
            </button>
          </div>
        </div>
      ) : null}

      {phase === "tracking" || phase === "paused" ? (
        <div className="mt-4 flex gap-3">
          {phase === "tracking" ? (
            <button type="button" onClick={pause} className={`${btnGhost} flex-1`} aria-label="Pause run">
              Pause
            </button>
          ) : (
            <button type="button" onClick={resume} className={`${btnPrimary} flex-1`} aria-label="Resume run">
              Resume
            </button>
          )}
          <button type="button" onClick={finish} className={`${btnPrimary} flex-1`} aria-label="Finish run">
            Finish
          </button>
        </div>
      ) : null}

      {phase === "denied" ? (
        <div className="mt-4">
          <p className="rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">
            Location permission is off, so Battle Book can't track this run. Turn location on for your browser and try
            again — nothing was recorded.
          </p>
          <button type="button" onClick={onExit} className={`${btnGhost} mt-3`} aria-label="Back to Run Tracker">
            Back to Run Tracker
          </button>
        </div>
      ) : null}

      {phase === "done" ? (
        <div className="mt-4">
          <h4 className="font-display text-xl font-bold text-[var(--text)]">Run complete</h4>
          <p className="mt-1 text-base text-[var(--text)]">
            {fmtDist(distanceM, units)} in {fmtClock(elapsedSec)} — average pace {fmtPace(avgPace, units)}.
            {ghost && ghostDelta !== null
              ? ` You finished ${fmtClock(Math.abs(ghostDelta))} ${ghostDelta >= 0 ? "ahead of" : "behind"} the standard.`
              : ""}
            {ruckOn && packLbs
              ? ` Rucked with a ${packLbs} lb pack: ${Math.round(livePoundMiles).toLocaleString()} pound-miles banked.`
              : ""}
          </p>
          {saveError ? (
            <p className="mt-2 rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">{saveError}</p>
          ) : null}
          <div className="mt-3 flex gap-3">
            <button
              type="button"
              onClick={() => saveRun.mutate()}
              disabled={saveRun.isPending}
              className={`${btnPrimary} flex-1`}
              aria-label="Save this run"
            >
              {saveRun.isPending ? "Saving…" : "Save run"}
            </button>
            <button
              type="button"
              onClick={() => (confirmDiscard ? onExit() : setConfirmDiscard(true))}
              className={btnGhost}
              aria-label={confirmDiscard ? "Confirm discard run" : "Discard run"}
            >
              {confirmDiscard ? "Tap again to discard" : "Discard"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------ Run detail ------------------------------ */

/* --------------------------- Run Poster maker --------------------------- */
// An extra, not a tracker feature: the run, its map, and its stats
// above are all free and untouched by ownership. The poster is the
// keepsake — Basic style free for every runner, the Night Ops and
// Scarlet & Gold styles unlocked by their poster-style cosmetics
// (Extras). Generation is entirely on-device from the saved run.

function RunPosterMaker({ run, units, runnerName }: { run: RunRecord; units: RunUnits; runnerName: string }) {
  const extrasQ = useQuery({ queryKey: ["extras-state"], queryFn: () => api.getExtrasState({}) });
  const owned = new Set(extrasQ.data?.ownedCosmeticIds ?? []);
  const [styleId, setStyleId] = useState<string>("poster-basic");
  const [downloaded, setDownloaded] = useState(false);
  const style = POSTER_STYLES.find((s) => s.id === styleId) ?? POSTER_STYLES[0]!;
  const unlocked = style.cosmeticId === null || owned.has(style.cosmeticId);
  const svg = useMemo(
    () => buildRunPosterSvg({ run, units, runnerName, style }),
    [run, units, runnerName, style],
  );
  const datePart = run.startedAt.slice(0, 10);
  return (
    <div className={`${cardCls} mt-4`}>
      <p className="text-xs font-bold tracking-wide text-[var(--dim)]">RUN POSTER \u2014 MAKE A KEEPSAKE</p>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Your route, distance, time, and pace as a poster you can save and share. The Basic style is
        free; the other styles are Extras cosmetics. Making a poster never changes the run itself.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Poster style">
        {POSTER_STYLES.map((s) => {
          const has = s.cosmeticId === null || owned.has(s.cosmeticId);
          const active = styleId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onClick={() => setStyleId(s.id)}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                active
                  ? "bg-[var(--accent)] text-[var(--accent-text)]"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {s.name}
              {s.cosmeticId === null ? " \u00b7 Free" : has ? "" : " \u00b7 Locked"}
            </button>
          );
        })}
      </div>
      {unlocked ? (
        <>
          <div
            className="mx-auto mt-3 w-full max-w-72 overflow-hidden rounded-[var(--radius)] border border-[var(--border)]"
            role="img"
            aria-label={`Poster preview of your run in the ${style.name} style`}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <button
            type="button"
            className="mt-3 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)]"
            onClick={() => {
              setDownloaded(false);
              void downloadRunPoster(svg, `battle-book-run-${datePart}`).then(() => setDownloaded(true));
            }}
          >
            Download poster (PNG)
          </button>
          {downloaded ? (
            <p className="mt-2 text-sm font-semibold text-[var(--text)]" role="status">
              Poster saved \u2014 check your downloads.
            </p>
          ) : null}
        </>
      ) : (
        <p className="mt-3 text-sm text-[var(--text)]" role="status">
          The {style.name} poster style is an Extra ($1.99) \u2014 it lives in More \u2192 Extras
          under Run poster styles. The Basic poster is always free.
        </p>
      )}
    </div>
  );
}

function RunDetail({
  run,
  units,
  runnerName,
  onBack,
  onDelete,
  deleteError,
}: {
  run: RunRecord;
  units: RunUnits;
  runnerName: string;
  onBack: () => void;
  onDelete: () => void;
  deleteError: string;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const started = new Date(run.startedAt);
  const dateLabel = started.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  const timeLabel = started.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return (
    <div>
      <button type="button" onClick={onBack} className={btnGhost} aria-label="Back to Run Tracker home">
        ← All runs
      </button>
      <h4 className="font-display mt-3 text-xl font-bold text-[var(--text)]">
        {dateLabel} · {timeLabel}
      </h4>
      <div className="mt-3 grid grid-cols-3 gap-3">
        <div className={cardCls}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">DISTANCE</p>
          <p className="font-display mt-1 text-xl font-bold text-[var(--text)]">{fmtDist(run.distanceM, units)}</p>
        </div>
        <div className={cardCls}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">TIME</p>
          <p className="font-display mt-1 text-xl font-bold text-[var(--text)]">{fmtClock(run.durationSec)}</p>
        </div>
        <div className={cardCls}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">AVG PACE</p>
          <p className="font-display mt-1 text-xl font-bold text-[var(--text)]">{fmtPace(run.avgPaceSecPerKm, units)}</p>
        </div>
      </div>
      {run.packWeightLbs ? (
        <p className="mt-2 text-base text-[var(--text)]">
          Ruck — <strong>{run.packWeightLbs} lb pack</strong> · {Math.round(runPoundMiles(run)).toLocaleString()} pound-miles (Carry the Weight).
        </p>
      ) : null}
      {run.destinationLabel ? (
        <p className="mt-2 text-base text-[var(--text)]">
          Destination: <strong>{run.destinationLabel}</strong>
          {run.plannedDistanceM ? ` — planned route ${fmtDist(run.plannedDistanceM, units)}` : ""}
          {run.plannedPoints.length > 1 ? " (dashed line below; your run is the solid line)" : " — no pedestrian route line was stored for this run (straight-line guidance was used)"}
        </p>
      ) : null}
      <div className="mt-3">
        <TrailMap
          points={run.points}
          plannedPoints={run.plannedPoints.length > 1 ? run.plannedPoints : undefined}
          label={`Map of your run on ${dateLabel}${run.plannedPoints.length > 1 ? " — solid line is your run, dashed line is the planned route" : ""}`}
        />
      </div>
      {run.points.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--dim)]">No route points were stored for this run — it was saved as time and distance only.</p>
      ) : null}
      {run.splits.length > 0 ? (
        <div className={`${cardCls} mt-3`}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">SPLITS — PER {splitLabel(units).toUpperCase()}</p>
          <ul className="mt-2 space-y-1">
            {run.splits.map((s) => (
              <li key={s.n} className="flex justify-between text-base text-[var(--text)]">
                <span>{splitLabel(units) === "mile" ? "Mile" : "Km"} {s.n}</span>
                <span className="font-semibold">{fmtClock(s.seconds)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <RunPosterMaker run={run} units={units} runnerName={runnerName} />
      {deleteError ? (
        <p className="mt-3 rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">{deleteError}</p>
      ) : null}
      <button
        type="button"
        onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
        className={`${btnGhost} mt-4`}
        aria-label={confirmDelete ? "Confirm delete this run" : "Delete this run"}
      >
        {confirmDelete ? "Tap again to delete this run" : "Delete this run"}
      </button>
    </div>
  );
}

/* ------------------------------ Ribbon visual ------------------------------ */

function RibbonBar({ colors, earned, name }: { colors: [string, string, string]; earned: boolean; name: string }) {
  return (
    <div
      role="img"
      aria-label={`${name} ribbon${earned ? "" : " (not yet earned)"}`}
      className="mx-auto h-5 w-16 overflow-hidden rounded-[3px] border border-[var(--border)]"
      style={{
        background: `linear-gradient(90deg, ${colors[0]} 0 33%, ${colors[1]} 33% 66%, ${colors[2]} 66% 100%)`,
        opacity: earned ? 1 : 0.3,
        filter: earned ? "none" : "grayscale(0.7)",
      }}
    />
  );
}

/* ------------------------------ Main component ------------------------------ */

export function RunTrackerView({
  profile,
}: {
  profile: { id: number; branch: string; displayName?: string; rank?: string };
}) {
  const queryClient = useQueryClient();
  const [screen, setScreen] = useState<"home" | "live" | "detail">("home");
  const [detailRunId, setDetailRunId] = useState<number | null>(null);
  const [savedNote, setSavedNote] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [navPlan, setNavPlan] = useState<NavPlan | null>(null);

  // Screen changes (home → live run → run detail) start at the top:
  // the shell keeps the window scroll position across changes, so
  // starting a run from halfway down the long tracker home left the
  // "Run Tracker" heading half-scrolled off the top of the screen,
  // its letters sheared by the viewport edge (Christian's screenshot,
  // Dec 4, 2026). Returning home starts at the top too, like every
  // other Fitness sub-view.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const runsQ = useQuery({ queryKey: ["runs", profile.id], queryFn: () => api.listRuns({}) });
  const stateQ = useQuery({ queryKey: ["runTrackerState", profile.id], queryFn: () => api.getRunTrackerState({}) });
  const squadsQ = useQuery({ queryKey: ["squadRunTotals", profile.id], queryFn: () => api.getSquadRunTotals({}) });

  const runs: RunRecord[] = runsQ.data?.runs ?? [];
  /* Doss Carry segments share the runs table (kind "carry") but are
   * not runs — every game-state derivation and the history list use
   * runs only. Carries are counted on the Trials → Doss Carry screen. */
  const runsOnly = useMemo(() => runs.filter((r) => r.kind !== "carry"), [runs]);
  const carryCount = runs.length - runsOnly.length;
  /* Recent average pace for the Test Route Planner's time estimate:
   * the mean recorded pace of the last five runs of a mile or more. */
  const recentPaceSecPerKm = useMemo(() => {
    const recent = [...runsOnly]
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
      .filter((r) => r.distanceM >= METERS_PER_MILE && r.avgPaceSecPerKm !== null)
      .slice(0, 5);
    if (recent.length === 0) return null;
    return recent.reduce((s, r) => s + (r.avgPaceSecPerKm ?? 0), 0) / recent.length;
  }, [runs]);
  const settings = useMemo(() => parseSettings(stateQ.data?.payloadJson ?? "{}"), [stateQ.data?.payloadJson]);
  const units = settings.units;
  const lifetimeM = stateQ.data?.lifetimeDistanceM ?? runsOnly.reduce((s, r) => s + r.distanceM, 0);
  const lifetimeMiles = lifetimeM / 1609.344;

  const saveSettings = useMutation({
    mutationFn: async (next: TrackerSettings) => await api.saveRunTrackerState({ payloadJson: JSON.stringify(next) }),
    onSuccess: () => {
      setSettingsError("");
      setSettingsSaved(true);
      void queryClient.invalidateQueries({ queryKey: ["runTrackerState", profile.id] });
      void queryClient.invalidateQueries({ queryKey: ["squadRunTotals", profile.id] });
    },
    onError: (err) => {
      setSettingsSaved(false);
      setSettingsError(err instanceof Error ? err.message : "Settings could not be saved. Try again.");
    },
  });

  const patchSettings = (patch: Partial<TrackerSettings>) => {
    setSettingsSaved(false);
    saveSettings.mutate({ ...settings, ...patch });
  };

  const deleteRun = useMutation({
    mutationFn: async (id: number) => await api.deleteRun({ id }),
    onSuccess: () => {
      setDeleteError("");
      setScreen("home");
      setDetailRunId(null);
      void queryClient.invalidateQueries({ queryKey: ["runs", profile.id] });
      void queryClient.invalidateQueries({ queryKey: ["runTrackerState", profile.id] });
      void queryClient.invalidateQueries({ queryKey: ["squadRunTotals", profile.id] });
    },
    onError: (err) => setDeleteError(err instanceof Error ? err.message : "That run could not be deleted. Try again."),
  });

  /* Ghost draft form (initialized from saved settings once loaded). */
  const [ghostMode, setGhostMode] = useState<TrackerSettings["ghostMode"]>("off");
  const [ghostSex, setGhostSex] = useState<"male" | "female">("male");
  const [ghostAge, setGhostAge] = useState("25");
  const [paceMin, setPaceMin] = useState("8");
  const [paceSec, setPaceSec] = useState("0");
  const [ghostError, setGhostError] = useState("");
  const hydratedFor = useRef<string>("");
  useEffect(() => {
    const key = stateQ.data?.payloadJson ?? "";
    if (!key || hydratedFor.current === key) return;
    hydratedFor.current = key;
    setGhostMode(settings.ghostMode);
    setGhostSex(settings.ghostSex);
    setGhostAge(String(settings.ghostAge));
    const perUnit = settings.units === "mi" ? settings.manualPaceSecPerKm * 1.609344 : settings.manualPaceSecPerKm;
    setPaceMin(String(Math.floor(perUnit / 60)));
    setPaceSec(String(Math.round(perUnit % 60)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateQ.data?.payloadJson]);

  const standard = useMemo(
    () => standardGhost(profile.branch, ghostSex, Number(ghostAge) || 0),
    [profile.branch, ghostSex, ghostAge],
  );

  const saveGhost = () => {
    const age = Number(ghostAge);
    if (!Number.isInteger(age) || age < 14 || age > 90) {
      setGhostError("Enter an age between 14 and 90 — the standard is picked from your age group.");
      return;
    }
    let manualPaceSecPerKm = settings.manualPaceSecPerKm;
    if (ghostMode === "manual") {
      const mins = Number(paceMin);
      const secs = Number(paceSec);
      if (!Number.isInteger(mins) || !Number.isInteger(secs) || mins < 2 || mins > 30 || secs < 0 || secs > 59) {
        setGhostError("Set a pace between 2:00 and 30:59 per unit — minutes 2–30, seconds 0–59.");
        return;
      }
      const perUnit = mins * 60 + secs;
      manualPaceSecPerKm = units === "mi" ? perUnit / 1.609344 : perUnit;
    }
    if (ghostMode === "standard" && !standardGhost(profile.branch, ghostSex, age)) {
      setGhostError("Your service's standard can't be picked from the book's tables for that age — use a manual pace instead.");
      return;
    }
    setGhostError("");
    patchSettings({ ghostMode, ghostSex, ghostAge: age, manualPaceSecPerKm: Math.round(manualPaceSecPerKm) });
  };

  const liveGhost: LiveGhost | null = useMemo(() => {
    if (settings.ghostMode === "manual") {
      return { paceSecPerKm: settings.manualPaceSecPerKm, label: "Your manual target pace" };
    }
    if (settings.ghostMode === "standard") {
      const std = standardGhost(profile.branch, settings.ghostSex, settings.ghostAge);
      if (std) return { paceSecPerKm: std.paceSecPerKm, label: std.label };
    }
    return null;
  }, [settings, profile.branch]);

  /* Derived game state. */
  const ladder = useMemo(() => runRankLadder(profile.branch), [profile.branch]);
  const standing = useMemo(() => rankForMiles(ladder, lifetimeMiles), [ladder, lifetimeMiles]);
  const now = useMemo(() => new Date(), [runsQ.data]);
  const weekRuns = useMemo(() => runsInWeek(runsOnly, now), [runsOnly, now]);
  const missions = useMemo(() => missionsForWeek(now), [now]);
  const poundMiles7d = useMemo(() => poundMilesInWindow(runsOnly, now), [runsOnly, now]);
  const carry = useMemo(() => carryStanding(poundMiles7d), [poundMiles7d]);
  const ribbons = useMemo(
    () =>
      ribbonStandings({
        runsAsc: [...runsOnly].sort((a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime()),
        lifetimeM,
        completedMarchIds: Object.keys(settings.marchCompleted),
        poundMiles7d,
      }),
    [runsOnly, lifetimeM, settings.marchCompleted, poundMiles7d],
  );
  const earnedCount = ribbons.filter((r) => r.earned).length;
  const activeMarch = marchById(settings.activeMarchId);
  const detailRun = detailRunId !== null ? runsOnly.find((r) => r.id === detailRunId) ?? null : null;

  if (screen === "live") {
    return (
      <div>
        <h3 className="font-display overflow-visible pt-1 text-xl leading-snug font-bold text-[var(--text)]">Live Run</h3>
        <div className="mt-2">
          <LiveRun
            units={units}
            ghost={liveGhost}
            navPlan={navPlan}
            onNavPlan={setNavPlan}
            onExit={() => setScreen("home")}
            onSaved={(note) => {
              setSavedNote(note);
              setScreen("home");
              void queryClient.invalidateQueries({ queryKey: ["runs", profile.id] });
              void queryClient.invalidateQueries({ queryKey: ["runTrackerState", profile.id] });
              void queryClient.invalidateQueries({ queryKey: ["squadRunTotals", profile.id] });
            }}
          />
        </div>
      </div>
    );
  }

  if (screen === "detail" && detailRun) {
    return (
      <div>
        <h3 className="font-display overflow-visible pt-1 text-xl leading-snug font-bold text-[var(--text)]">Run Detail</h3>
        <div className="mt-2">
          <RunDetail
            run={detailRun}
            units={units}
            runnerName={[profile.rank, profile.displayName].filter(Boolean).join(" ") || "Service Member"}
            onBack={() => setScreen("home")}
            onDelete={() => deleteRun.mutate(detailRun.id)}
            deleteError={deleteError}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      {savedNote ? (
        <p className="mb-3 rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-sm font-semibold text-[var(--text)]" role="status">
          {savedNote}
        </p>
      ) : null}

      {/* Start + lifetime */}
      <div className={cardCls}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className={cardTitleCls}>Run Tracker</p>
          <p className="text-sm text-[var(--dim)]">
            {stateQ.data?.runCount ?? runsOnly.length} runs · {fmtDist(lifetimeM, units)} lifetime
            {stateQ.data?.longestRunM ? ` · longest ${fmtDist(stateQ.data.longestRunM, units)}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSavedNote("");
            setScreen("live");
          }}
          className={`${btnPrimary} mt-3 w-full`}
          aria-label="Start a GPS run"
        >
          Start a run
        </button>
        <p className="mt-2 text-sm text-[var(--dim)]">
          Tracks while Battle Book is open on the run screen — a web app can't record in the background with your phone
          locked, and GPS accuracy varies. Your runs and routes stay private to your profile.
        </p>
      </div>

      {/* Runner Navigation planner */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">RUN TO SOMEWHERE — RUNNER NAVIGATION</p>
        <div className="mt-2">
          <NavPlanner units={units} plan={navPlan} onPlan={setNavPlan} />
        </div>
        {navPlan?.route ? (
          <button
            type="button"
            onClick={() => {
              setSavedNote("");
              setScreen("live");
            }}
            className={`${btnPrimary} mt-3 w-full`}
            aria-label="Start a run with this planned route"
          >
            Start a run with this route
          </button>
        ) : null}
      </div>

      {/* Test Route Planner */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">PLAN YOUR TEST RUN — TEST ROUTE PLANNER</p>
        <div className="mt-2">
          <TestRoutePlanner
            profileId={profile.id}
            units={units}
            recentPaceSecPerKm={recentPaceSecPerKm}
            onStartRoute={(plan) => {
              setNavPlan(plan);
              setSavedNote("");
              setScreen("live");
            }}
          />
        </div>
      </div>

      {/* Run rank */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">RUN RANK — MILEAGE PROMOTIONS</p>
        <p className="font-display mt-1 text-2xl font-bold text-[var(--text)]">
          {standing.current.abbr} · {standing.current.title}
        </p>
        <div className="mt-2 h-3 overflow-hidden rounded bg-[var(--surface2)]" role="img" aria-label={`Progress to next run rank: ${Math.round(standing.fraction * 100)} percent`}>
          <div className="h-full bg-[var(--accent)]" style={{ width: `${Math.round(standing.fraction * 100)}%` }} />
        </div>
        <p className="mt-2 text-sm text-[var(--text)]">
          {standing.next
            ? `${standing.milesToNext.toFixed(1)} mi to ${standing.next.abbr} (${standing.next.title}) — ${lifetimeMiles.toFixed(1)} lifetime miles banked.`
            : `Top of the ladder — ${lifetimeMiles.toFixed(1)} lifetime miles banked.`}
        </p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          The ladder is styled on {profile.branch || "your branch"}'s enlisted ranks from the Rank Charts. It's the
          tracker's own game ladder — motivation, not a service promotion.
        </p>
      </div>

      {/* Weekly missions */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">
          THIS WEEK'S MISSIONS — WEEK OF {startOfWeek(now).toLocaleDateString(undefined, { month: "short", day: "numeric" }).toUpperCase()}
        </p>
        <ul className="mt-2 space-y-3">
          {missions.map((m) => {
            const result = m.evaluate(weekRuns, units);
            return (
              <li key={m.id} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                    result.done
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]"
                      : "border-[var(--border)] text-transparent"
                  }`}
                >
                  ✓
                </span>
                <span>
                  <span className="font-display block text-base font-bold text-[var(--text)]">
                    {m.title}
                    <span className="sr-only">{result.done ? " — complete" : " — not complete"}</span>
                  </span>
                  <span className="block text-sm text-[var(--text)]">{m.detail}</span>
                  <span className="block text-sm text-[var(--dim)]">{result.progress}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-[var(--dim)]">A fresh set of three lands every Monday. Missions check off from your saved runs — nothing extra to log.</p>
      </div>

      {/* Virtual march */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">VIRTUAL MARCH</p>
        {activeMarch ? (
          <div>
            <p className="font-display mt-1 text-xl font-bold text-[var(--text)]">{activeMarch.name}</p>
            <p className="text-sm text-[var(--dim)]">{activeMarch.place} · {fmtDist(activeMarch.distanceM, units)}</p>
            {(() => {
              const progress = settings.marchProgressM[activeMarch.id] ?? 0;
              const pct = Math.min(100, Math.round((progress / activeMarch.distanceM) * 100));
              const done = activeMarch.id in settings.marchCompleted;
              return (
                <div>
                  <div className="mt-2 h-3 overflow-hidden rounded bg-[var(--surface2)]" role="img" aria-label={`March progress: ${pct} percent`}>
                    <div className="h-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-[var(--text)]">
                    {done
                      ? `Complete — finished ${settings.marchCompleted[activeMarch.id]}. The ${activeMarch.ribbonName} ribbon is on your rack.`
                      : `${fmtDist(progress, units)} covered · ${fmtDist(Math.max(0, activeMarch.distanceM - progress), units)} to go. Every saved run moves your marker.`}
                  </p>
                </div>
              );
            })()}
          </div>
        ) : (
          <p className="mt-1 text-base text-[var(--text)]">Pick a route below and every run you save moves your marker along it until you've covered the whole distance.</p>
        )}
        <ul className="mt-3 space-y-3">
          {MARCHES.map((m) => {
            const completed = m.id in settings.marchCompleted;
            const isActive = settings.activeMarchId === m.id;
            const progress = settings.marchProgressM[m.id] ?? 0;
            return (
              <li key={m.id} className="border-t border-[var(--border)] pt-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-base font-bold text-[var(--text)]">{m.name}</p>
                  <p className="text-sm text-[var(--dim)]">{fmtDist(m.distanceM, units)}</p>
                </div>
                <p className="mt-1 text-sm text-[var(--text)]">{m.blurb}</p>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  {completed
                    ? `Completed ${settings.marchCompleted[m.id]} — ${m.ribbonName} earned.`
                    : progress > 0
                      ? `${fmtDist(progress, units)} banked toward this route.`
                      : "Not started."}
                </p>
                {!completed && !isActive ? (
                  <button
                    type="button"
                    onClick={() => patchSettings({ activeMarchId: m.id })}
                    disabled={saveSettings.isPending}
                    className={`${btnGhost} mt-2`}
                    aria-label={`Make ${m.name} my active march`}
                  >
                    March this route
                  </button>
                ) : null}
                {isActive && !completed ? <p className="mt-2 text-sm font-bold text-[var(--accent-word)]">Active march</p> : null}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Carry the Weight — the Reckless Challenge */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">CARRY THE WEIGHT — THE RECKLESS CHALLENGE</p>
        <p className="mt-1 text-sm text-[var(--dim)]">{RECKLESS_STORY}</p>
        <p className="font-display mt-2 text-xl font-bold text-[var(--text)]">
          {Math.round(poundMiles7d).toLocaleString()} lb-mi
          <span className="text-sm font-semibold text-[var(--dim)]"> in the last 7 days</span>
        </p>
        {carry.nextTier ? (
          <div className="mt-2">
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface2)]"
              role="progressbar"
              aria-valuenow={Math.round(carry.progressToNext * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progress toward ${carry.nextTier.name}`}
            >
              <div className="h-full bg-[var(--accent)]" style={{ width: `${Math.round(carry.progressToNext * 100)}%` }} />
            </div>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {Math.round(carry.nextTier.threshold - poundMiles7d).toLocaleString()} lb-mi to {carry.nextTier.name} ({carry.nextTier.threshold.toLocaleString()} lb-mi).
              Start a run in ruck mode to add more.
            </p>
          </div>
        ) : (
          <p className="mt-1 text-sm font-bold text-[var(--accent-word)]">
            Reckless Gold — you carried her weight. The ribbon is on your rack below.
          </p>
        )}
        <ul className="mt-3 flex flex-wrap gap-2">
          {CARRY_TIERS.map((t) => {
            const earned = poundMiles7d >= t.threshold;
            return (
              <li
                key={t.id}
                className={`rounded-full px-3 py-1 text-sm font-bold ${earned ? "bg-[var(--accent)] text-[var(--accent-text)]" : "border border-[var(--border)] text-[var(--dim)]"}`}
              >
                {t.name.replace("Carry the Weight — ", "")} · {t.threshold.toLocaleString()} lb-mi{earned ? " ✓" : ""}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Ribbon rack */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">RIBBON RACK — {earnedCount} OF {ribbons.length} EARNED</p>
        <ul className="mt-3 grid grid-cols-3 gap-3">
          {ribbons.map((r) => (
            <li key={r.id} className="text-center">
              <RibbonBar colors={r.colors} earned={r.earned} name={r.name} />
              <p className={`mt-1 text-sm font-bold ${r.earned ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>{r.name}</p>
              <p className="text-xs font-bold" style={{ color: RARITY_BY_ID.get(r.rarity)?.color }}>
                {RARITY_BY_ID.get(r.rarity)?.label}
              </p>
              <p className="text-xs text-[var(--dim)]">{r.detail}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Chase the standard — settings */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">CHASE THE STANDARD</p>
        <p className="mt-1 text-sm text-[var(--text)]">
          Set a ghost pace and the live run screen shows whether you're ahead of it or behind it, second by second.
        </p>
        <div className="mt-3 space-y-2" role="radiogroup" aria-label="Ghost pace mode">
          {(
            [
              { key: "off", label: "No ghost" },
              { key: "standard", label: "My service standard" },
              { key: "manual", label: "Manual target pace" },
            ] as const
          ).map((opt) => (
            <label key={opt.key} className="flex items-center gap-2 text-base text-[var(--text)]">
              <input
                type="radio"
                name="ghost-mode"
                value={opt.key}
                checked={ghostMode === opt.key}
                onChange={() => setGhostMode(opt.key)}
                aria-label={opt.label}
              />
              {opt.label}
            </label>
          ))}
        </div>
        {ghostMode === "standard" ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls} htmlFor="rt-ghost-sex">Sex (as the tables print it)</label>
              <select
                id="rt-ghost-sex"
                value={ghostSex}
                onChange={(e) => setGhostSex(e.target.value === "female" ? "female" : "male")}
                className={inputCls}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="rt-ghost-age">Age</label>
              <input
                id="rt-ghost-age"
                type="number"
                inputMode="numeric"
                min={14}
                max={90}
                value={ghostAge}
                onChange={(e) => setGhostAge(e.target.value)}
                className={inputCls}
              />
            </div>
            {standard ? (
              <p className="col-span-2 text-sm text-[var(--text)]">
                Ghost: <strong>{standard.label}</strong> — {fmtPace(standard.paceSecPerKm, units)}. {standard.note}
              </p>
            ) : (
              <p className="col-span-2 rounded-[var(--radius)] bg-[var(--amber-bg)] p-3 text-sm font-semibold text-[var(--amber)]">
                The book's standards tables don't carry a run pass line for {profile.branch || "your branch"} at that
                age — pick a manual target pace instead. (Space Force's HPA is a walk test, so it has no run ghost.)
              </p>
            )}
          </div>
        ) : null}
        {ghostMode === "manual" ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls} htmlFor="rt-pace-min">Minutes per {units === "mi" ? "mile" : "km"}</label>
              <input
                id="rt-pace-min"
                type="number"
                inputMode="numeric"
                min={2}
                max={30}
                value={paceMin}
                onChange={(e) => setPaceMin(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="rt-pace-sec">Seconds</label>
              <input
                id="rt-pace-sec"
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                value={paceSec}
                onChange={(e) => setPaceSec(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        ) : null}
        {ghostError ? (
          <p className="mt-2 rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">{ghostError}</p>
        ) : null}
        {settingsError ? (
          <p className="mt-2 rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">{settingsError}</p>
        ) : null}
        <div className="mt-3 flex items-center gap-3">
          <button type="button" onClick={saveGhost} disabled={saveSettings.isPending} className={btnPrimary} aria-label="Save ghost settings">
            {saveSettings.isPending ? "Saving…" : "Save ghost"}
          </button>
          {settingsSaved ? <p className="text-sm font-semibold text-[var(--accent-word)]" role="status">Saved.</p> : null}
        </div>
      </div>

      {/* Units */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">UNITS</p>
        <div className="mt-2 grid grid-cols-2 gap-3" role="group" aria-label="Distance units">
          {(["mi", "km"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={units === u}
              aria-label={u === "mi" ? "Use miles" : "Use kilometers"}
              onClick={() => patchSettings({ units: u })}
              className={`rounded-[var(--radius)] border-2 p-3 text-base font-bold ${
                units === u
                  ? "border-[var(--accent)] bg-[var(--surface)] text-[var(--text)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
              }`}
            >
              {u === "mi" ? "Miles" : "Kilometers"}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">Splits and paces follow your units. Runs already saved keep the splits they were recorded with.</p>
      </div>

      {/* Squad mileage */}
      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">SQUAD MILEAGE — OPT-IN</p>
        <p className="mt-1 text-sm text-[var(--text)]">
          Off by default. Turn it on and your <strong>lifetime miles — the number only</strong> — count toward your
          squads' combined boards. Routes, times, and locations are never shared, and neither is anything else about
          your runs.
        </p>
        <button
          type="button"
          aria-pressed={settings.squadOptIn}
          aria-label={settings.squadOptIn ? "Turn off squad mileage sharing" : "Turn on squad mileage sharing"}
          onClick={() => patchSettings({ squadOptIn: !settings.squadOptIn })}
          disabled={saveSettings.isPending}
          className={`mt-3 ${settings.squadOptIn ? btnPrimary : btnGhost}`}
        >
          {settings.squadOptIn ? "Sharing my miles — tap to stop" : "Share my miles with my squads"}
        </button>
        {squadsQ.data && squadsQ.data.squads.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {squadsQ.data.squads.map((s) => (
              <li key={s.squadId} className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[var(--border)] pt-2">
                <span className="font-display text-base font-bold text-[var(--text)]">{s.name}</span>
                <span className="text-sm text-[var(--text)]">
                  {s.totalMiles.toFixed(1)} mi combined · {s.contributors} contributing · your {s.myMiles.toFixed(1)} mi{" "}
                  {s.myOptedIn ? "counted" : "not counted"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-[var(--dim)]">
            You're not in a squad yet — squads live under Check-In. When you join one, its mileage board shows here.
          </p>
        )}
      </div>

      {/* History */}
      <div className="mt-4">
        <h4 className="font-display text-xl font-bold text-[var(--text)]">Run history</h4>
        {runsQ.isLoading ? (
          <p className="mt-2 text-base text-[var(--dim)]">Loading your runs…</p>
        ) : runsOnly.length === 0 ? (
          <p className="mt-2 text-base text-[var(--dim)]">No runs logged yet — your first run starts the rank climb.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {runsOnly.map((r) => {
              const started = new Date(r.startedAt);
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailRunId(r.id);
                      setDeleteError("");
                      setScreen("detail");
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-left"
                    aria-label={`Open run from ${started.toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${fmtDist(r.distanceM, units)} in ${fmtClock(r.durationSec)}`}
                  >
                    <span>
                      <span className="font-display block text-base font-bold text-[var(--text)]">
                        {started.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                      </span>
                      <span className="block text-sm text-[var(--dim)]">
                        {started.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                        {r.destinationLabel ? ` · to ${r.destinationLabel}` : ""}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="font-display block text-base font-bold text-[var(--text)]">{fmtDist(r.distanceM, units)}</span>
                      <span className="block text-sm text-[var(--dim)]">
                        {fmtClock(r.durationSec)} · {fmtPace(r.avgPaceSecPerKm, units)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {carryCount > 0 ? (
        <p className="mt-3 text-sm text-[var(--dim)]">
          Plus {carryCount} Doss Carry segment{carryCount === 1 ? "" : "s"} — loaded carries live on the Trials screen
          (Fitness → The Trials → The Doss Carry), not in run history.
        </p>
      ) : null}

      <p className="mt-4 text-sm text-[var(--dim)]">
        Privacy: your runs, routes, times, and locations live in your profile and nowhere else — they never post to
        squads, feeds, or check-ins. The single exception is the opt-in squad mileage total above: miles only.
      </p>
    </div>
  );
}
