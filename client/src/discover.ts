// Discover — the Home screen's rotating showcase (Dec 4, 2026, at
// Christian's request: a slideshow on Home that cycles through the
// whole book, one item at a time, tap to open it where it lives).
//
// The slide pool is DERIVED from the global search index
// (searchIndex.ts) — the same hits, with the same deep-link fields,
// that Global Search navigates with — so the pool genuinely spans
// every section the index covers and stays current as sections are
// added. Nothing here duplicates content: a slide IS a search hit,
// and tapping it hands the hit to the exact handler search uses
// (App.tsx handleSearchHit), so a slide can never promise a landing
// the app cannot make.
//
// Pool rules (all honest cuts, reported in the build record):
// - A slide needs a real teaser: the hit's summary, trimmed, at
//   least MIN_TEASER chars. Fragment summaries ("Per CFPB:") are
//   dropped — a showcase card with half a sentence helps no one.
// - Titles longer than MAX_TITLE chars are dropped (a handful of
//   index titles are chart dumps, not card titles).
// - Meta/personal views (My Binder, What Changed) are excluded —
//   their index hits are doors into the member's own space, not
//   discoverable content.
// - Branch scoping follows the household model (branchTag.ts): a
//   hit tagged with branch(es) stays only when one of them is in the
//   profile's household branches (or the tag is "All"); untagged
//   hits are universal and always stay. A profile with no real
//   branch filters nothing.
// - The spouse shell additionally passes its view whitelist, so a
//   spouse slide can only name a view the spouse shell opens.
// - Duplicate section+title pairs collapse to one slide.
//
// Rotation: per mount/session the component passes a fresh random
// seed; the builder shuffles within each section, shuffles the
// section order, then ROUND-ROBIN interleaves — one slide per
// section per pass — so consecutive slides come from different
// areas of the book (a Corporals Course guide, then the VA home
// loan, then a knot…) for as long as more than one section still
// has slides left. The rotation is capped at ROTATION_SIZE slides.

import { getSearchIndex, type SearchHit } from "./searchIndex";
import { normalizeBranch } from "./branchTag";

/** Auto-advance interval. Christian's cap: never longer than 10s. */
export const DISCOVER_INTERVAL_MS = 8000;
/** Slides per rotation (a shuffled, interleaved subset of the pool). */
export const DISCOVER_ROTATION_SIZE = 48;

const MIN_TEASER = 40;
const MAX_TITLE = 110;
const MAX_TEASER = 170;
const EXCLUDED_VIEWS: ReadonlySet<string> = new Set(["binder", "whatchanged"]);

export interface DiscoverSlide {
  /** The search hit itself — navigation reuses it untouched. */
  hit: SearchHit;
  /** Card teaser: the hit's summary, clipped at a sentence/word edge. */
  teaser: string;
}

/** Deterministic RNG (mulberry32) so probes can pin a seed. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

/** Clip a summary into a one-teaser card line: whole sentences when
 * they fit, else a word-boundary cut with an ellipsis. */
export function discoverTeaser(summary: string): string {
  const t = summary.replace(/\s+/g, " ").trim();
  if (t.length <= MAX_TEASER) return t;
  const cut = t.slice(0, MAX_TEASER);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (sentence >= MIN_TEASER) return cut.slice(0, sentence + 1);
  const word = cut.lastIndexOf(" ");
  return `${cut.slice(0, word > 0 ? word : MAX_TEASER).trimEnd()}…`;
}

export interface DiscoverPoolOptions {
  /** The profile's household branches (householdBranches()); empty
   * = no branch filtering (a profile with no real branch). */
  branches?: readonly string[];
  /** View whitelist (the spouse shell's); null/absent = every view. */
  allowedViews?: readonly string[] | null;
  /** Shuffle seed — the component passes a fresh random one per mount. */
  seed?: number;
  /** Rotation cap; defaults to DISCOVER_ROTATION_SIZE. */
  size?: number;
}

/** The hits eligible to be slides at all, before branch/view
 * scoping — exported so the build probe can report honest coverage. */
export function discoverEligibleHits(): SearchHit[] {
  return getSearchIndex().filter(
    (h) =>
      !EXCLUDED_VIEWS.has(h.view) &&
      h.title.trim().length > 0 &&
      h.title.length <= MAX_TITLE &&
      h.summary.replace(/\s+/g, " ").trim().length >= MIN_TEASER,
  );
}

export function buildDiscoverPool(opts: DiscoverPoolOptions = {}): DiscoverSlide[] {
  const branches = new Set((opts.branches ?? []).map((b) => normalizeBranch(b)).filter(Boolean));
  const allowed = opts.allowedViews ? new Set(opts.allowedViews) : null;
  const rng = mulberry32(opts.seed ?? 1);
  const size = opts.size ?? DISCOVER_ROTATION_SIZE;

  const seen = new Set<string>();
  const bySection = new Map<string, SearchHit[]>();
  for (const hit of discoverEligibleHits()) {
    if (allowed && !allowed.has(hit.view)) continue;
    if (hit.branch && branches.size > 0) {
      const bs = (Array.isArray(hit.branch) ? hit.branch : [hit.branch]).map(normalizeBranch);
      if (!bs.includes("All") && !bs.some((b) => branches.has(b))) continue;
    }
    const key = `${hit.section}|${hit.title.trim().toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const list = bySection.get(hit.section);
    if (list) list.push(hit);
    else bySection.set(hit.section, [hit]);
  }

  // Shuffle inside each section, shuffle the section order, then
  // round-robin: one slide per section per pass, so neighbors in
  // the rotation come from different areas of the book.
  const queues = shuffled([...bySection.values()].map((list) => shuffled(list, rng)), rng);
  const out: DiscoverSlide[] = [];
  let progressed = true;
  while (out.length < size && progressed) {
    progressed = false;
    for (const q of queues) {
      if (out.length >= size) break;
      const hit = q.shift();
      if (hit) {
        out.push({ hit, teaser: discoverTeaser(hit.summary) });
        progressed = true;
      }
    }
  }
  return out;
}
