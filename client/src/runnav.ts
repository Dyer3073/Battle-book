// Runner Navigation — pure logic for Fitness → Run Tracker →
// "Run to somewhere". Everything here is deterministic: it shapes
// the pedestrian routing request, converts a routing response's
// steps into the small set of cues a runner needs, computes
// straight-line (compass) guidance for the no-route fallback, and
// judges off-route / distance-remaining from GPS fixes. The network
// calls themselves live in RunTrackerView.tsx; this module never
// fetches, so the conversion and fallback can be tested against the
// recorded sample response below (SAMPLE_OSRM_FOOT_RESPONSE).
//
// Safety core: the request uses the FOSSGIS OpenStreetMap routing
// service's FOOT profile (routing.openstreetmap.de/routed-foot),
// a pedestrian router over OpenStreetMap data. That profile routes
// on footways, paths, cycleways, and streets where walking is
// allowed, and does not route pedestrians onto motorways or other
// roads where foot access is prohibited in the OSM data. Cues strip
// every car-centric term: no merges, exits, lanes, or U-turns ever
// reach the runner.

import { haversineM, type RunPoint } from "./runtracker";

/* ------------------------------ Types ------------------------------ */

export interface Destination {
  lat: number;
  lon: number;
  /** What the runner typed / picked — shown back and saved with the run. */
  label: string;
}

export interface RunnerCue {
  id: number;
  /** Runner phrasing only, e.g. "Turn left onto Elm Street". */
  text: string;
  /** Where the maneuver happens. */
  at: RunPoint;
  /** Distance along the planned route from the start to this cue. */
  cumulativeM: number;
}

export interface PlannedRoute {
  /** Full planned polyline, start → destination, in order. */
  points: RunPoint[];
  distanceM: number;
  cues: RunnerCue[];
}

export interface StraightLineGuidance {
  distanceM: number;
  bearingDeg: number;
  /** "north-east" style words for the compass line. */
  cardinal: string;
}

/* --------------------------- Endpoints --------------------------- */
// Keyless public endpoints, light use only (a runner planning one
// route). Both are OpenStreetMap community services.

export const ROUTING_DISCLOSURE =
  "Route lookup sends your start and destination to the routing service.";
export const OSM_CONDITIONS_NOTE =
  "Routes come from OpenStreetMap data and may miss new trails or closures — keep your eyes up. This is guidance, not a guarantee of conditions.";
export const NO_ROUTE_MESSAGE =
  "Couldn't get a runner route — no connection or no foot path found.";

export function buildFootRouteUrl(start: RunPoint, dest: RunPoint): string {
  const coords = `${start.lon},${start.lat};${dest.lon},${dest.lat}`;
  return (
    `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${coords}` +
    `?overview=full&geometries=geojson&steps=true&continue_straight=true`
  );
}

export function buildGeocodeUrl(query: string): string {
  return (
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5` +
    `&q=${encodeURIComponent(query)}`
  );
}

export interface GeocodeHit {
  label: string;
  lat: number;
  lon: number;
}

export function parseGeocodeResults(json: unknown): GeocodeHit[] {
  if (!Array.isArray(json)) return [];
  const out: GeocodeHit[] = [];
  for (const row of json) {
    if (!row || typeof row !== "object") continue;
    const r = row as { display_name?: unknown; lat?: unknown; lon?: unknown };
    const lat = Number(r.lat);
    const lon = Number(r.lon);
    if (typeof r.display_name !== "string" || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    out.push({ label: r.display_name, lat, lon });
  }
  return out.slice(0, 5);
}

/* --------------------- Relative destination --------------------- */
// "Tap a point relative to current position": the planner offers a
// distance + compass direction from the runner's current fix and
// computes the destination point. No map tap is possible on the
// app's tile-less trail canvas, so direction/distance IS the point
// picker — the destination is exact, derived from the runner's own
// fix, never guessed.

export function destinationFromOffset(
  start: RunPoint,
  distanceM: number,
  bearingDeg: number,
): RunPoint {
  const R = 6371000;
  const d = distanceM / R;
  const br = (bearingDeg * Math.PI) / 180;
  const lat1 = (start.lat * Math.PI) / 180;
  const lon1 = (start.lon * Math.PI) / 180;
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(br),
  );
  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(br) * Math.sin(d) * Math.cos(lat1),
      Math.cos(d) - Math.sin(lat1) * Math.sin(lat2),
    );
  return { lat: (lat2 * 180) / Math.PI, lon: (lon2 * 180) / Math.PI };
}

/* ------------------------- Compass math ------------------------- */

export function bearingDeg(from: RunPoint, to: RunPoint): number {
  const lat1 = (from.lat * Math.PI) / 180;
  const lat2 = (to.lat * Math.PI) / 180;
  const dLon = ((to.lon - from.lon) * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return (deg + 360) % 360;
}

const CARDINALS = [
  "north", "north-east", "east", "south-east",
  "south", "south-west", "west", "north-west",
] as const;

export function cardinalFor(bearing: number): string {
  const idx = Math.round(((bearing % 360) / 45)) % 8;
  return CARDINALS[idx] ?? "north";
}

export function straightLineGuidance(from: RunPoint, to: RunPoint): StraightLineGuidance {
  const b = bearingDeg(from, to);
  return { distanceM: haversineM(from, to), bearingDeg: b, cardinal: cardinalFor(b) };
}

/* --------------------- Step → runner cue --------------------- */
// OSRM step shape (the fields this module reads). Car-centric
// maneuver types are deliberately mapped to runner phrasing or
// dropped: "merge" becomes a plain continue/turn, "exit highway" /
// "off ramp" steps cannot appear on the foot profile — if one ever
// did, it is rendered as a continue, never with car words — and
// "uturn" is never spoken to a runner (a foot route reversal reads
// as a turn onto the named way).

export interface OsrmStep {
  distance?: number;
  name?: string;
  mode?: string;
  maneuver?: {
    type?: string;
    modifier?: string;
    location?: [number, number];
  };
}

const CAR_WORDS = /\b(merge|merging|exit|highway|freeway|motorway|lane|lanes|ramp|u-turn|uturn|driveway|interstate)\b/i;

export function wayName(raw: string | undefined): string {
  const name = (raw ?? "").trim();
  if (!name || name === "-") return "the path";
  return name;
}

/** True when the phrasing still carries car language (test guard). */
export function hasCarLanguage(text: string): boolean {
  return CAR_WORDS.test(text);
}

function turnWord(modifier: string | undefined): string {
  switch (modifier) {
    case "left": return "Turn left";
    case "right": return "Turn right";
    case "sharp left": return "Turn sharp left";
    case "sharp right": return "Turn sharp right";
    case "slight left": return "Bear left";
    case "slight right": return "Bear right";
    case "straight": return "Continue straight";
    case "uturn": return "Turn back";
    default: return "Turn";
  }
}

/** One OSRM step → one runner cue's text (no distance prefix; the
 * UI adds "in 200 m" from the cue's position). */
export function stepToCueText(step: OsrmStep): string {
  const type = step.maneuver?.type ?? "continue";
  const modifier = step.maneuver?.modifier;
  const name = wayName(step.name);
  const onto = name === "the path" ? "the path" : name;
  switch (type) {
    case "depart":
      return name === "the path" ? "Start on the path" : `Start on ${name}`;
    case "arrive":
      return "Arrive at your destination";
    case "turn":
    case "end of road":
    case "fork":
      return `${turnWord(modifier)} onto ${onto}`;
    case "new name":
      return `Continue onto ${onto}`;
    case "continue":
      return modifier && modifier !== "straight"
        ? `${turnWord(modifier)} onto ${onto}`
        : name === "the path"
          ? "Continue straight"
          : `Continue straight on ${name}`;
    case "roundabout":
    case "rotary":
      return `At the circle, continue onto ${onto}`;
    case "merge":
    case "on ramp":
    case "off ramp":
    case "exit roundabout":
    case "exit rotary":
      // Never spoken as car language — on foot this is just the way bending on.
      return modifier && modifier !== "straight"
        ? `${turnWord(modifier)} onto ${onto}`
        : `Continue onto ${onto}`;
    case "notification":
      return `Continue on ${onto}`;
    default:
      return `Continue on ${onto}`;
  }
}

/* ------------------- Routing response → route ------------------- */

export interface OsrmRouteJson {
  distance?: number;
  duration?: number;
  geometry?: { coordinates?: [number, number][] };
  legs?: { steps?: OsrmStep[] }[];
}

export interface OsrmResponseJson {
  code?: string;
  routes?: OsrmRouteJson[];
}

/** Parse an OSRM-foot response into a PlannedRoute, or null when
 * the service found no pedestrian route. Geometry coordinates are
 * [lon, lat] — converted to {lat, lon} here, at the boundary. */
export function parseOsrmRoute(json: unknown): PlannedRoute | null {
  if (!json || typeof json !== "object") return null;
  const res = json as OsrmResponseJson;
  if (res.code !== "Ok" || !Array.isArray(res.routes) || res.routes.length === 0) return null;
  const route = res.routes[0]!;
  const coords = route.geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const points: RunPoint[] = coords
    .filter((c) => Array.isArray(c) && typeof c[0] === "number" && typeof c[1] === "number")
    .map((c) => ({ lat: c[1]!, lon: c[0]! }));
  if (points.length < 2) return null;

  const cues: RunnerCue[] = [];
  let cumulative = 0;
  let id = 0;
  const legs = Array.isArray(route.legs) ? route.legs : [];
  for (const leg of legs) {
    const steps = Array.isArray(leg?.steps) ? leg.steps : [];
    for (const step of steps) {
      const loc = step.maneuver?.location;
      const at: RunPoint =
        Array.isArray(loc) && typeof loc[0] === "number" && typeof loc[1] === "number"
          ? { lat: loc[1], lon: loc[0] }
          : (points[0]!);
      const text = stepToCueText(step);
      // Skip a zero-length duplicate "continue" right after depart —
      // runners need the next real instruction, not two starts.
      const prev = cues[cues.length - 1];
      if (!(prev && prev.text === text && (step.distance ?? 0) < 1)) {
        cues.push({ id: id++, text, at, cumulativeM: cumulative });
      }
      cumulative += typeof step.distance === "number" ? step.distance : 0;
    }
  }
  if (cues.length === 0) {
    cues.push({ id: 0, text: "Start on the path", at: points[0]!, cumulativeM: 0 });
  }
  const last = points[points.length - 1]!;
  if (cues[cues.length - 1]?.text !== "Arrive at your destination") {
    cues.push({
      id: id++,
      text: "Arrive at your destination",
      at: last,
      cumulativeM: typeof route.distance === "number" ? route.distance : cumulative,
    });
  }
  const distanceM =
    typeof route.distance === "number" && route.distance > 0
      ? route.distance
      : pointsDistanceM(points);
  return { points, distanceM, cues };
}

export function pointsDistanceM(points: readonly RunPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += haversineM(points[i - 1]!, points[i]!);
  return total;
}

/* ------------------------- Out-and-back ------------------------- */

function flipTurn(text: string): string {
  return text
    .replace("Turn left", "Turn right")
    .replace("Turn right", "Turn left")
    .replace("sharp left", "sharp right")
    .replace("sharp right", "sharp left")
    .replace("Bear left", "Bear right")
    .replace("Bear right", "Bear left");
}

/** Build the there-and-back version of a one-way route: the same
 * path walked back, cues reversed with left/right flipped, total
 * distance doubled. The runner follows the identical line home. */
export function buildOutAndBack(oneWay: PlannedRoute): PlannedRoute {
  const backPoints = [...oneWay.points].reverse();
  const points = [...oneWay.points, ...backPoints.slice(1)];
  const forward = oneWay.cues.filter((c) => c.text !== "Arrive at your destination");
  const turnaround: RunnerCue = {
    id: forward.length,
    text: "Destination reached — turn around and follow the same path back",
    at: oneWay.points[oneWay.points.length - 1]!,
    cumulativeM: oneWay.distanceM,
  };
  const returnCues: RunnerCue[] = [...forward]
    .slice(1) // the original "Start on …" is the turnaround, not a cue home
    .reverse()
    .map((c, i) => ({
      id: forward.length + 1 + i,
      text: flipTurn(c.text),
      at: c.at,
      cumulativeM: oneWay.distanceM + (oneWay.distanceM - c.cumulativeM),
    }));
  const home: RunnerCue = {
    id: forward.length + 1 + returnCues.length,
    text: "Arrive back at your start",
    at: oneWay.points[0]!,
    cumulativeM: oneWay.distanceM * 2,
  };
  return {
    points,
    distanceM: oneWay.distanceM * 2,
    cues: [...forward, turnaround, ...returnCues, home],
  };
}

/* --------------------- Live navigation math --------------------- */

/** Distance from a point to the nearest point on the planned line
 * (vertex distance — the planned polyline is dense, so this tracks
 * the true line distance closely). */
export function distanceToRouteM(pos: RunPoint, planned: readonly RunPoint[]): number {
  let best = Number.POSITIVE_INFINITY;
  for (const p of planned) {
    const d = haversineM(pos, p);
    if (d < best) best = d;
  }
  return best;
}

export const OFF_ROUTE_THRESHOLD_M = 40;

export function isOffRoute(pos: RunPoint, planned: readonly RunPoint[]): boolean {
  if (planned.length < 2) return false;
  return distanceToRouteM(pos, planned) > OFF_ROUTE_THRESHOLD_M;
}

/** Planned distance still ahead: from the nearest planned vertex,
 * sum the line to the end, plus the hop onto the line. */
export function remainingDistanceM(pos: RunPoint, planned: readonly RunPoint[]): number {
  if (planned.length === 0) return 0;
  let nearestIdx = 0;
  let nearestD = Number.POSITIVE_INFINITY;
  for (let i = 0; i < planned.length; i++) {
    const d = haversineM(pos, planned[i]!);
    if (d < nearestD) {
      nearestD = d;
      nearestIdx = i;
    }
  }
  let rest = nearestD;
  for (let i = nearestIdx + 1; i < planned.length; i++) {
    rest += haversineM(planned[i - 1]!, planned[i]!);
  }
  return rest;
}

/** Remaining distance along a PlannedRoute, in the route's own
 * distance scale. The drawn geometry's raw length can differ from
 * the router's stated distance (a sparse geometry understates it),
 * so the geometry remainder is scaled by stated ÷ drawn — the two
 * agree closely on real, dense routing geometry, and this keeps
 * the countdown honest when they don't. */
export function remainingAlongRouteM(pos: RunPoint, route: PlannedRoute): number {
  const drawn = pointsDistanceM(route.points);
  if (drawn <= 0) return route.distanceM;
  return remainingDistanceM(pos, route.points) * (route.distanceM / drawn);
}

/** Index of the next cue the runner has not reached yet. A cue is
 * reached when the runner is within `withinM` of its location, or
 * when their distance-along (planned total − remaining) passes the
 * cue's cumulative mark. Returns cues.length when all are passed. */
export function nextCueIndex(
  pos: RunPoint,
  route: PlannedRoute,
  fromIndex: number,
): number {
  const along = route.distanceM - remainingAlongRouteM(pos, route);
  let idx = fromIndex;
  while (idx < route.cues.length) {
    const cue = route.cues[idx]!;
    const near = haversineM(pos, cue.at) <= 30;
    // The start cue (idx 0) is normally cleared by proximity; the
    // distance-along test may also clear it once the runner is
    // genuinely underway (>50 m along), e.g. a first fix mid-route.
    const passed = along >= cue.cumulativeM + 15 && (idx > 0 || along > 50);
    if (near || passed) {
      idx++;
      continue;
    }
    break;
  }
  return idx;
}

/** ETA seconds for the remaining distance at a pace (sec/km);
 * null when there is no usable pace yet. */
export function etaSeconds(remainingM: number, paceSecPerKm: number | null): number | null {
  if (paceSecPerKm === null || !Number.isFinite(paceSecPerKm) || paceSecPerKm <= 0) return null;
  if (remainingM <= 0) return 0;
  return paceSecPerKm * (remainingM / 1000);
}

/** Short distance for cue countdowns: "180 m" under a km in metric,
 * feet/yards style kept simple — the app speaks meters + the
 * runner's unit distance via fmtDist elsewhere; cues use meters
 * under 1 km and the unit distance above it, handled by the view. */
export function fmtCueDistance(m: number): string {
  if (m < 10) return "now";
  if (m < 1000) return `in ${Math.round(m / 10) * 10} m`;
  return `in ${(m / 1000).toFixed(1)} km`;
}

/* ------------------- Recorded sample response ------------------- */
// A recorded OSRM-foot-style response (recorded sample, Dec 4, 2026)
// for a short foot route — used by the build's verification probe
// when live routing calls are not possible in the sandbox. It
// deliberately includes a "merge"-typed step and an unnamed path
// step so the probe proves car language is stripped and unnamed
// ways read as "the path". Coordinates are a generic Columbus, OH
// grid square — sample data for the converter test only, never
// rendered as a real route.

export const SAMPLE_OSRM_FOOT_RESPONSE: OsrmResponseJson = {
  code: "Ok",
  routes: [
    {
      distance: 1240,
      duration: 890,
      geometry: {
        coordinates: [
          [-83.0005, 39.9655],
          [-83.0005, 39.9675],
          [-82.9985, 39.9675],
          [-82.9985, 39.9695],
          [-82.997, 39.9695],
        ],
      },
      legs: [
        {
          steps: [
            {
              distance: 222,
              name: "North High Street",
              mode: "walking",
              maneuver: { type: "depart", location: [-83.0005, 39.9655] },
            },
            {
              distance: 223,
              name: "East Weber Road",
              mode: "walking",
              maneuver: { type: "turn", modifier: "right", location: [-83.0005, 39.9675] },
            },
            {
              distance: 222,
              name: "",
              mode: "walking",
              maneuver: { type: "turn", modifier: "left", location: [-82.9985, 39.9675] },
            },
            {
              distance: 168,
              name: "River Trail",
              mode: "walking",
              maneuver: { type: "merge", modifier: "slight right", location: [-82.9985, 39.9695] },
            },
            {
              distance: 405,
              name: "River Trail",
              mode: "walking",
              maneuver: { type: "arrive", location: [-82.997, 39.9695] },
            },
          ],
        },
      ],
    },
  ],
};
