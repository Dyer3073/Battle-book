// Test Route Planner — pure logic for Fitness → Run Tracker →
// "Plan your test run". A runner picks an official test distance
// (USMC PFT 3-mile, CFT Movement to Contact 880 yd, Army ACFT
// 2-mile, …), picks one-way or out-and-back, and this module finds
// a pedestrian route of that exact length from their start point —
// or reports, honestly, that none could be built.
//
// Routing engines (evaluated Dec 6, 2026, from this project's
// environment):
//   • FOSSGIS routed-foot (routing.openstreetmap.de) — the same
//     pedestrian OSRM service Runner Navigation already uses.
//     Answers in ~1 s, including its table (distance-matrix)
//     service, which this planner uses to pre-screen bearings.
//   • OSRM demo foot profile (router.project-osrm.org) — same
//     response shape, also fast. Second in the chain.
//   • Valhalla pedestrian (valhalla1.openstreetmap.de) — answers,
//     but ~20 s per request, so it is the last-resort adapter and
//     searches a reduced bearing fan. Its implementation is real
//     (encoded-polyline shape + maneuvers), not a stub.
// The planner walks the adapter chain in order and uses the first
// engine that produces a route. No adapter ever invents a line:
// when every engine fails, the result is null and the UI says so.
// A straight-line fallback is deliberately NOT offered here —
// Runner Navigation has one for destination runs, but a test route
// presented as a "safe path" must be a real foot route.
//
// Road-safety check: OSRM steps carry way names but not OSM highway
// classes, so each sizeable step is classified by reverse-geocoding
// a point on it through Nominatim (the same OpenStreetMap place
// service the app already searches with), which returns the way's
// highway class and, when mapped, its sidewalk tag. Overpass was
// evaluated for bulk way lookup and did not answer from this
// environment (repeated 30–100 s timeouts), so it is not in the
// chain; if Nominatim cannot classify most of a route either, the
// verdict is "unknown" — never "safe".

import { haversineM, METERS_PER_MILE, type RunPoint } from "./runtracker";
import {
  buildOutAndBack,
  destinationFromOffset,
  parseOsrmRoute,
  pointsDistanceM,
  type PlannedRoute,
  type RunnerCue,
} from "./runnav";

/* ------------------------------ Test events ------------------------------ */

export const YARD_M = 0.9144;

export interface TestEvent {
  id: string;
  /** Full picker label, distance included. */
  label: string;
  /** Short name for headlines ("USMC PFT"). */
  short: string;
  distanceM: number;
}

export const TEST_EVENTS: TestEvent[] = [
  { id: "usmc-pft", label: "USMC PFT — 3.00 miles", short: "USMC PFT", distanceM: 3 * METERS_PER_MILE },
  { id: "usmc-cft-mtc", label: "USMC CFT — Movement to Contact — 880 yards", short: "USMC CFT Movement to Contact", distanceM: 880 * YARD_M },
  { id: "usmc-ist", label: "USMC IST — 880 yards", short: "USMC IST", distanceM: 880 * YARD_M },
  { id: "army-acft", label: "Army ACFT — 2.00 miles", short: "Army ACFT", distanceM: 2 * METERS_PER_MILE },
  { id: "navy-prt", label: "Navy PRT — 1.50 miles", short: "Navy PRT", distanceM: 1.5 * METERS_PER_MILE },
  { id: "usaf-pt", label: "USAF PT — 1.50 miles", short: "USAF PT", distanceM: 1.5 * METERS_PER_MILE },
];

export function testEventById(id: string): TestEvent | null {
  return TEST_EVENTS.find((e) => e.id === id) ?? null;
}

/** A custom distance the runner typed, in the unit they picked. */
export function customDistanceM(value: number, unit: "mi" | "km" | "m" | "yd"): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  switch (unit) {
    case "mi": return value * METERS_PER_MILE;
    case "km": return value * 1000;
    case "yd": return value * YARD_M;
    default: return value;
  }
}

/* --------------------------- Routing adapters --------------------------- */

export interface RoutingAdapter {
  id: string;
  label: string;
  /** One pedestrian route from start to dest, or null. */
  route: (start: RunPoint, dest: RunPoint) => Promise<PlannedRoute | null>;
  /** Road distances from start to each destination (same order),
   * null per-destination when unreachable. Optional — engines
   * without a matrix service search by routing a bearing fan. */
  table?: (start: RunPoint, dests: readonly RunPoint[]) => Promise<(number | null)[]>;
  /** Bearing fan size when there is no table service. Slow engines
   * declare a small fan so a plan stays usable. */
  fanBearings?: number;
}

/** Minimal fetch shape this module needs — the real fetch in the
 * browser and in the test runtime both satisfy it. */
export interface FetchResponseLike {
  ok: boolean;
  json: () => Promise<unknown>;
}

export type FetchFn = (
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string },
) => Promise<FetchResponseLike>;

const defaultFetch: FetchFn = async (url, init) => fetch(url, init);

function osrmRouteUrl(base: string, profilePath: string, start: RunPoint, dest: RunPoint): string {
  const coords = `${start.lon},${start.lat};${dest.lon},${dest.lat}`;
  return `${base}/route/v1/${profilePath}/${coords}?overview=full&geometries=geojson&steps=true&continue_straight=true`;
}

function osrmTableUrl(base: string, profilePath: string, start: RunPoint, dests: readonly RunPoint[]): string {
  const coords = [start, ...dests].map((p) => `${p.lon},${p.lat}`).join(";");
  return `${base}/table/v1/${profilePath}/${coords}?sources=0&annotations=distance`;
}

function makeOsrmAdapter(
  id: string,
  label: string,
  base: string,
  profilePath: string,
  fetchFn: FetchFn,
): RoutingAdapter {
  return {
    id,
    label,
    async route(start, dest) {
      try {
        const res = await fetchFn(osrmRouteUrl(base, profilePath, start, dest), {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) return null;
        return parseOsrmRoute((await res.json()) as unknown);
      } catch {
        return null;
      }
    },
    async table(start, dests) {
      try {
        const res = await fetchFn(osrmTableUrl(base, profilePath, start, dests), {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) return dests.map(() => null);
        const json = (await res.json()) as { code?: string; distances?: (number | null)[][] };
        if (json.code !== "Ok" || !Array.isArray(json.distances) || !Array.isArray(json.distances[0])) {
          return dests.map(() => null);
        }
        const row = json.distances[0]!;
        // Row includes the source itself at index 0.
        return dests.map((_d, i) => {
          const v = row[i + 1];
          return typeof v === "number" && Number.isFinite(v) ? v : null;
        });
      } catch {
        return dests.map(() => null);
      }
    },
  };
}

/* Valhalla: response shape is a trip with legs whose `shape` is a
 * precision-6 encoded polyline; maneuvers carry street names and
 * begin/end shape indices. Cues reuse the maneuver instructions,
 * which Valhalla already phrases for pedestrians. */
function decodePolyline6(encoded: string): RunPoint[] {
  const points: RunPoint[] = [];
  let index = 0;
  let lat = 0;
  let lon = 0;
  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lat += result & 1 ? ~(result >> 1) : result >> 1;
    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lon += result & 1 ? ~(result >> 1) : result >> 1;
    points.push({ lat: lat / 1e6, lon: lon / 1e6 });
  }
  return points;
}

interface ValhallaManeuver {
  type?: number;
  instruction?: string;
  street_names?: string[];
  length?: number; // in the requested units (km below)
  begin_shape_index?: number;
}

function parseValhallaRoute(json: unknown): PlannedRoute | null {
  if (!json || typeof json !== "object") return null;
  const trip = (json as { trip?: { legs?: unknown[]; summary?: { length?: number } } }).trip;
  if (!trip || !Array.isArray(trip.legs) || trip.legs.length === 0) return null;
  const leg = trip.legs[0] as { shape?: string; maneuvers?: ValhallaManeuver[] };
  if (typeof leg.shape !== "string" || leg.shape.length === 0) return null;
  const points = decodePolyline6(leg.shape);
  if (points.length < 2) return null;
  const cues: RunnerCue[] = [];
  let cumulativeM = 0;
  const maneuvers = Array.isArray(leg.maneuvers) ? leg.maneuvers : [];
  maneuvers.forEach((m, i) => {
    const at = points[Math.min(points.length - 1, Math.max(0, m.begin_shape_index ?? 0))] ?? points[0]!;
    const raw = (m.instruction ?? "").trim().replace(/\.$/, "");
    const text = i === maneuvers.length - 1 ? "Arrive at your destination" : raw || "Continue";
    cues.push({ id: i, text, at, cumulativeM });
    cumulativeM += typeof m.length === "number" ? m.length * 1000 : 0;
  });
  if (cues.length === 0) {
    cues.push({ id: 0, text: "Start on the path", at: points[0]!, cumulativeM: 0 });
    cues.push({ id: 1, text: "Arrive at your destination", at: points[points.length - 1]!, cumulativeM: 0 });
  }
  const summaryKm = trip.summary?.length;
  const distanceM =
    typeof summaryKm === "number" && summaryKm > 0 ? summaryKm * 1000 : pointsDistanceM(points);
  const last = cues[cues.length - 1]!;
  last.cumulativeM = distanceM;
  return { points, distanceM, cues };
}

function makeValhallaAdapter(fetchFn: FetchFn): RoutingAdapter {
  return {
    id: "valhalla",
    label: "Valhalla pedestrian (OpenStreetMap)",
    fanBearings: 4,
    async route(start, dest) {
      try {
        const res = await fetchFn("https://valhalla1.openstreetmap.de/route", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            locations: [
              { lat: start.lat, lon: start.lon },
              { lat: dest.lat, lon: dest.lon },
            ],
            costing: "pedestrian",
            units: "kilometers",
          }),
        });
        if (!res.ok) return null;
        return parseValhallaRoute((await res.json()) as unknown);
      } catch {
        return null;
      }
    },
  };
}

/** The adapter chain, best first. FOSSGIS routed-foot is the
 * service Runner Navigation already discloses to the runner. */
export function defaultAdapters(fetchFn: FetchFn = defaultFetch): RoutingAdapter[] {
  return [
    makeOsrmAdapter("fossgis-foot", "FOSSGIS routed-foot (OpenStreetMap)", "https://routing.openstreetmap.de/routed-foot", "driving", fetchFn),
    makeOsrmAdapter("osrm-foot", "OSRM foot profile (OpenStreetMap)", "https://router.project-osrm.org", "foot", fetchFn),
    makeValhallaAdapter(fetchFn),
  ];
}

/* ----------------------------- Leg search ----------------------------- */
// Find a one-way pedestrian leg whose road distance lands as close
// as possible to a target. Road distance is always longer than the
// straight line (streets bend), so the first guess aims the
// destination at target ÷ 1.25 and then corrects: rank a fan of
// bearings by the table service's road distances when the engine
// has one, route the best bearings, and re-aim the radius by the
// measured error (route distance scales near-linearly with radius
// along a fixed bearing) until the leg lands inside tolerance or
// the attempts run out. The best leg found is returned even when
// it lands outside tolerance — flagged, never silently exact.

export const ROUTE_TOLERANCE = 0.03;
const CIRCUITY_GUESS = 1.25;
const FAN_16 = Array.from({ length: 16 }, (_v, i) => i * 22.5);

export interface LegSearchResult {
  route: PlannedRoute;
  bearingDeg: number;
  /** (route distance − target) ÷ target, signed. */
  errorPct: number;
  withinTolerance: boolean;
  adapterId: string;
  adapterLabel: string;
}

function legError(routeM: number, targetM: number): number {
  return (routeM - targetM) / targetM;
}

async function searchLegWithAdapter(
  adapter: RoutingAdapter,
  start: RunPoint,
  legTargetM: number,
): Promise<LegSearchResult | null> {
  const radius0 = legTargetM / CIRCUITY_GUESS;
  let best: LegSearchResult | null = null;
  const evaluate = (route: PlannedRoute | null, bearingDeg: number): LegSearchResult | null => {
    if (!route) return null;
    const errorPct = legError(route.distanceM, legTargetM);
    return {
      route,
      bearingDeg,
      errorPct,
      withinTolerance: Math.abs(errorPct) <= ROUTE_TOLERANCE,
      adapterId: adapter.id,
      adapterLabel: adapter.label,
    };
  };

  // Rank candidate bearings.
  let candidates: { bearing: number; radius: number }[] = [];
  if (adapter.table) {
    const dests = FAN_16.map((b) => destinationFromOffset(start, radius0, b));
    const distances = await adapter.table(start, dests);
    const ranked = FAN_16.map((bearing, i) => ({ bearing, dist: distances[i] ?? null }))
      .filter((c) => c.dist !== null)
      .sort((a, b) => Math.abs(a.dist! - legTargetM) - Math.abs(b.dist! - legTargetM));
    candidates = ranked.slice(0, 3).map((c) => ({
      bearing: c.bearing,
      // Pre-scale the radius by the table's own measurement.
      radius: radius0 * (legTargetM / Math.max(50, c.dist!)),
    }));
    if (candidates.length === 0) {
      // Table answered nothing usable — fall back to a plain fan.
      candidates = FAN_16.filter((b) => b % 45 === 0).map((bearing) => ({ bearing, radius: radius0 }));
    }
  } else {
    const fan = adapter.fanBearings ?? 8;
    const step = 360 / fan;
    candidates = Array.from({ length: fan }, (_v, i) => ({ bearing: i * step, radius: radius0 }));
  }

  for (const cand of candidates) {
    let radius = cand.radius;
    for (let attempt = 0; attempt < 3; attempt++) {
      const dest = destinationFromOffset(start, radius, cand.bearing);
      const route = await adapter.route(start, dest);
      if (!route) break;
      const result = evaluate(route, cand.bearing);
      if (!result) break;
      if (!best || Math.abs(result.errorPct) < Math.abs(best.errorPct)) best = result;
      if (result.withinTolerance) return best;
      const scale = legTargetM / Math.max(50, route.distanceM);
      if (!Number.isFinite(scale) || Math.abs(scale - 1) < 0.01) break;
      radius *= Math.min(1.6, Math.max(0.6, scale));
    }
    if (best && best.withinTolerance) return best;
  }
  return best;
}

/* ------------------------------ Full plan ------------------------------ */

export type RouteMode = "out-and-back" | "one-way";

export interface TestRoutePlan {
  mode: RouteMode;
  targetM: number;
  /** The one-way leg the search built (half the run for out-and-back). */
  leg: LegSearchResult;
  /** The route to actually follow: leg doubled back on itself for
   * out-and-back, the leg itself for one-way. */
  fullRoute: PlannedRoute;
  totalDistanceM: number;
  /** (total − target) ÷ target, signed. */
  errorPct: number;
  withinTolerance: boolean;
  /** Turnaround point (out-and-back) — the leg's far end. */
  turnaround: RunPoint | null;
  finish: RunPoint;
  /** Straight-line distance from the start to the finish point. */
  straightLineFromStartM: number;
  start: RunPoint;
}

export async function planTestRoute(
  start: RunPoint,
  targetM: number,
  mode: RouteMode,
  adapters: readonly RoutingAdapter[] = defaultAdapters(),
): Promise<TestRoutePlan | null> {
  const legTargetM = mode === "out-and-back" ? targetM / 2 : targetM;
  for (const adapter of adapters) {
    const leg = await searchLegWithAdapter(adapter, start, legTargetM);
    if (!leg) continue;
    const fullRoute = mode === "out-and-back" ? buildOutAndBack(leg.route) : leg.route;
    const finish = fullRoute.points[fullRoute.points.length - 1]!;
    const totalDistanceM = fullRoute.distanceM;
    const errorPct = legError(totalDistanceM, targetM);
    return {
      mode,
      targetM,
      leg,
      fullRoute,
      totalDistanceM,
      errorPct,
      withinTolerance: Math.abs(errorPct) <= ROUTE_TOLERANCE,
      turnaround: mode === "out-and-back" ? leg.route.points[leg.route.points.length - 1]! : null,
      finish,
      straightLineFromStartM: haversineM(start, finish),
      start,
    };
  }
  return null;
}

/* ---------------------------- Safety check ---------------------------- */

export interface CautionSegment {
  /** Road name from the map data ("South High Street"), or a plain
   * fallback when the way is unnamed. */
  name: string;
  distanceM: number;
}

export type SafetyVerdict = "safe" | "caution" | "unsafe" | "unknown";

export interface RouteSafety {
  verdict: SafetyVerdict;
  cautions: CautionSegment[];
  /** Distance on motorway/trunk-class ways — any at all makes the
   * route unsafe for a runner. */
  unsafeM: number;
  /** Distance on main roads (primary/secondary) with no separate
   * sidewalk in the map data. */
  cautionM: number;
  /** Distance the check actually classified (directly or by a
   * neighbouring segment). 0 with verdict "unknown" when the road
   * data could not be read at all. */
  checkedM: number;
  totalM: number;
  note: string;
}

export interface WayClass {
  /** OSM highway class from Nominatim ("primary", "footway", …). */
  type: string;
  name: string;
  /** The way's sidewalk tag when mapped ("separate", "both", …). */
  sidewalk: string | null;
}

const UNSAFE_CLASSES = new Set(["motorway", "motorway_link", "trunk", "trunk_link"]);
const MAIN_ROAD_CLASSES = new Set(["primary", "primary_link", "secondary", "secondary_link"]);
const SIDEWALK_OK = new Set(["separate", "both", "left", "right", "yes"]);

export type SegmentClass = "safe" | "caution" | "unsafe" | "unknown";

export function classifyWay(way: WayClass | null): SegmentClass {
  if (!way || !way.type) return "unknown";
  if (UNSAFE_CLASSES.has(way.type)) return "unsafe";
  if (MAIN_ROAD_CLASSES.has(way.type)) {
    return way.sidewalk !== null && SIDEWALK_OK.has(way.sidewalk) ? "safe" : "caution";
  }
  return "safe";
}

/** Reverse-geocode one point through Nominatim and read the way's
 * class + sidewalk tag. Returns null when the service can't be
 * reached or the nearest feature isn't a way. */
export async function classifyPointViaNominatim(
  pt: RunPoint,
  fetchFn: FetchFn = defaultFetch,
): Promise<WayClass | null> {
  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pt.lat}&lon=${pt.lon}` +
      `&zoom=17&extratags=1`;
    const res = await fetchFn(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      category?: string;
      type?: string;
      name?: string;
      extratags?: Record<string, string>;
    };
    if (json.category !== "highway" || typeof json.type !== "string") return null;
    const sidewalk =
      typeof json.extratags?.sidewalk === "string"
        ? json.extratags.sidewalk
        : typeof json.extratags?.["sidewalk:left"] === "string" || typeof json.extratags?.["sidewalk:right"] === "string"
          ? "yes"
          : null;
    return { type: json.type, name: typeof json.name === "string" ? json.name : "", sidewalk };
  } catch {
    return null;
  }
}

/** The point at a given distance along a polyline. */
export function pointAlong(points: readonly RunPoint[], distanceM: number): RunPoint {
  if (points.length === 0) return { lat: 0, lon: 0 };
  let remaining = distanceM;
  for (let i = 1; i < points.length; i++) {
    const seg = haversineM(points[i - 1]!, points[i]!);
    if (remaining <= seg) {
      const t = seg > 0 ? remaining / seg : 0;
      return {
        lat: points[i - 1]!.lat + (points[i]!.lat - points[i - 1]!.lat) * t,
        lon: points[i - 1]!.lon + (points[i]!.lon - points[i - 1]!.lon) * t,
      };
    }
    remaining -= seg;
  }
  return points[points.length - 1]!;
}

export interface SafetyOptions {
  classify?: (pt: RunPoint) => Promise<WayClass | null>;
  /** Pause between road-data lookups (Nominatim asks for ≤1/s). */
  paceMs?: number;
  sleep?: (ms: number) => Promise<void>;
  /** Steps shorter than this inherit a neighbour's class. */
  minStepM?: number;
  /** Cap on direct lookups per route; longer routes classify their
   * longest segments and inherit the rest. */
  maxLookups?: number;
}

interface RouteSegment {
  fromM: number;
  toM: number;
  lengthM: number;
  cls: SegmentClass;
  name: string;
}

/** Classify a planned route's ways, segment by routing step.
 * Segments come from the route's cues (one cue per step), each
 * sizeable segment is looked up at its midpoint, and short segments
 * inherit the nearest classified neighbour. */
export async function assessRouteSafety(
  route: PlannedRoute,
  opts: SafetyOptions = {},
): Promise<RouteSafety> {
  const classify = opts.classify ?? ((pt: RunPoint) => classifyPointViaNominatim(pt));
  const paceMs = opts.paceMs ?? 1100;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const minStepM = opts.minStepM ?? 40;
  const maxLookups = opts.maxLookups ?? 24;
  const totalM = route.distanceM;

  // Segment boundaries from the cues (cumulative distances).
  const bounds: number[] = [];
  for (const cue of route.cues) {
    if (bounds.length === 0 || cue.cumulativeM > bounds[bounds.length - 1]!) bounds.push(cue.cumulativeM);
  }
  if (bounds.length === 0 || bounds[0] !== 0) bounds.unshift(0);
  if (bounds[bounds.length - 1]! < totalM) bounds.push(totalM);

  const segments: RouteSegment[] = [];
  for (let i = 0; i + 1 < bounds.length; i++) {
    segments.push({
      fromM: bounds[i]!,
      toM: bounds[i + 1]!,
      lengthM: Math.max(0, bounds[i + 1]! - bounds[i]!),
      cls: "unknown",
      name: "",
    });
  }
  if (segments.length === 0) {
    return {
      verdict: "unknown", cautions: [], unsafeM: 0, cautionM: 0, checkedM: 0, totalM,
      note: "This route has no steps to check against the road data.",
    };
  }

  // Direct lookups for the longest sizeable segments first.
  const direct = segments
    .map((seg, idx) => ({ seg, idx }))
    .filter((c) => c.seg.lengthM >= minStepM)
    .sort((a, b) => b.seg.lengthM - a.seg.lengthM)
    .slice(0, maxLookups)
    .sort((a, b) => a.idx - b.idx);
  let lookupsDone = 0;
  for (const { seg } of direct) {
    if (lookupsDone > 0 && paceMs > 0) await sleep(paceMs);
    lookupsDone++;
    const mid = pointAlong(route.points, seg.fromM + seg.lengthM / 2);
    const way = await classify(mid);
    seg.cls = classifyWay(way);
    seg.name = way?.name ?? "";
  }

  // Short / unlooked-up segments inherit the nearest classified one.
  for (let i = 0; i < segments.length; i++) {
    if (segments[i]!.cls !== "unknown") continue;
    for (let d = 1; d < segments.length; d++) {
      const prev = segments[i - d];
      const next = segments[i + d];
      const found = (prev && prev.cls !== "unknown" ? prev : undefined) ?? (next && next.cls !== "unknown" ? next : undefined);
      if (found) {
        segments[i]!.cls = found.cls;
        if (!segments[i]!.name) segments[i]!.name = found.name;
        break;
      }
      if (!prev && !next) break;
    }
  }

  let unsafeM = 0;
  let cautionM = 0;
  let checkedM = 0;
  const cautionByName = new Map<string, number>();
  for (const seg of segments) {
    if (seg.cls !== "unknown") checkedM += seg.lengthM;
    if (seg.cls === "unsafe") unsafeM += seg.lengthM;
    if (seg.cls === "caution") {
      cautionM += seg.lengthM;
      const name = seg.name.trim() || "an unnamed main road";
      cautionByName.set(name, (cautionByName.get(name) ?? 0) + seg.lengthM);
    }
  }
  const cautions: CautionSegment[] = [...cautionByName.entries()]
    .map(([name, distanceM]) => ({ name, distanceM }))
    .sort((a, b) => b.distanceM - a.distanceM);

  if (unsafeM > 0) {
    return {
      verdict: "unsafe", cautions, unsafeM, cautionM, checkedM, totalM,
      note: "Part of this route runs on a highway-class road where runners should not be. Treat it as no safe path from here.",
    };
  }
  if (checkedM <= 0) {
    return {
      verdict: "unknown", cautions: [], unsafeM: 0, cautionM: 0, checkedM: 0, totalM,
      note: "The road data for this route could not be read, so Battle Book can't call this path safe. Run it with the same care you'd give any unchecked route.",
    };
  }
  if (cautionM > 0) {
    return {
      verdict: "caution", cautions, unsafeM: 0, cautionM, checkedM, totalM,
      note: "This route is runnable, but part of it follows main roads with no separate sidewalk in the map data.",
    };
  }
  if (checkedM < totalM * 0.6) {
    return {
      verdict: "unknown", cautions: [], unsafeM: 0, cautionM: 0, checkedM, totalM,
      note: "Only part of this route could be checked against the road data, so Battle Book can't call the whole path safe.",
    };
  }
  return {
    verdict: "safe", cautions: [], unsafeM: 0, cautionM: 0, checkedM, totalM,
    note: "Every checked stretch of this route is on foot paths, trails, or streets with room for runners in the map data.",
  };
}

/* ------------------------- Map projection ------------------------- */
// The planner's map is the tracker's own tile-less SVG canvas. The
// projection mirrors projectTrail's true-shape math (longitude
// scaled by cos(mean latitude), one uniform scale, centered), and
// adds the inverse so a tap on the canvas can be turned back into
// a lat/lon — that's how the runner moves the start point.

export interface RouteProjection {
  size: number;
  /** Polyline points string for the route, in viewBox units. */
  path: string;
  project: (p: RunPoint) => { x: number; y: number };
  unproject: (x: number, y: number) => RunPoint;
}

export function createRouteProjection(
  points: readonly RunPoint[],
  size = 100,
  pad = 10,
): RouteProjection {
  const fallback: RunPoint = points[0] ?? { lat: 0, lon: 0 };
  if (points.length === 0) {
    return {
      size,
      path: "",
      project: () => ({ x: size / 2, y: size / 2 }),
      unproject: () => fallback,
    };
  }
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
  const offX = (inner - spanX * scale) / 2;
  const offY = (inner - spanY * scale) / 2;
  const project = (p: RunPoint) => {
    if (scale === 0) return { x: size / 2, y: size / 2 };
    return {
      x: pad + (p.lon * kx - minX) * scale + offX,
      y: size - (pad + (p.lat - minY) * scale + offY),
    };
  };
  const unproject = (x: number, y: number): RunPoint => {
    if (scale === 0) return fallback;
    const lon = ((x - pad - offX) / scale + minX) / kx;
    const lat = (size - y - pad - offY) / scale + minY;
    return { lat, lon };
  };
  const path = points.map((p) => {
    const q = project(p);
    return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  }).join(" ");
  return { size, path, project, unproject };
}

/* ---------------------------- Saved routes ---------------------------- */

export interface SavedTestRoute {
  id: number;
  label: string;
  eventLabel: string;
  mode: RouteMode;
  targetDistanceM: number;
  distanceM: number;
  startLat: number;
  startLon: number;
  route: PlannedRoute;
  safety: RouteSafety | null;
  createdAt: string;
}

/** Parse one row of the listSavedTestRoutes response. Returns null
 * when the stored route JSON is unusable — a saved route that can't
 * be drawn must not reach the runner as a plan. */
export function parseSavedTestRouteRow(row: {
  id: number;
  label: string;
  eventLabel: string;
  mode: string;
  targetDistanceM: number;
  distanceM: number;
  startLat: number;
  startLon: number;
  routeJson: string;
  safetyJson: string;
  createdAt: string;
}): SavedTestRoute | null {
  try {
    const route = JSON.parse(row.routeJson) as PlannedRoute;
    if (!route || !Array.isArray(route.points) || route.points.length < 2 || typeof route.distanceM !== "number") {
      return null;
    }
    let safety: RouteSafety | null = null;
    if (row.safetyJson) {
      try {
        safety = JSON.parse(row.safetyJson) as RouteSafety;
      } catch {
        safety = null;
      }
    }
    return {
      id: row.id,
      label: row.label,
      eventLabel: row.eventLabel,
      mode: row.mode === "one-way" ? "one-way" : "out-and-back",
      targetDistanceM: row.targetDistanceM,
      distanceM: row.distanceM,
      startLat: row.startLat,
      startLon: row.startLon,
      route: { points: route.points, distanceM: route.distanceM, cues: Array.isArray(route.cues) ? route.cues : [] },
      safety,
      createdAt: row.createdAt,
    };
  } catch {
    return null;
  }
}
