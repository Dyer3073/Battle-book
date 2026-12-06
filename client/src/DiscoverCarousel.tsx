// Discover carousel — the Home screen's rotating showcase
// (Dec 4, 2026). One slide at a time, drawn from the whole book via
// discover.ts (which derives the pool from the global search
// index), auto-advancing every DISCOVER_INTERVAL_MS (8s — under
// Christian's 10s cap), with Back / Next controls for anything
// missed. Tapping a slide hands its search hit to the same
// onSearchHit handler Global Search uses, so it lands exactly
// where a search result lands — the Library entry, the labeled
// group, the rank sheet, the knot card.
//
// Behavior contract:
// - Auto-advance pauses while the user is interacting (hover,
//   focus inside, touch), while the tab/app is backgrounded
//   (visibilitychange), when the user taps Pause, and when the OS
//   asks for reduced motion (manual controls still work then).
// - Back / Next (and swipes) reset the timer — the newly shown
//   slide always gets its full interval.
// - The rotation is a fresh shuffle per mount/session, capped at
//   DISCOVER_ROTATION_SIZE slides, interleaved across sections by
//   the pool builder so neighbors come from different areas.

import { useEffect, useMemo, useRef, useState } from "react";
import { buildDiscoverPool, DISCOVER_INTERVAL_MS, type DiscoverSlide } from "./discover";
import { householdBranches, type HouseholdProfileLike } from "./branchTag";
import type { SearchHit } from "./searchIndex";

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

export function DiscoverCarousel({
  id,
  profile,
  onNavigate,
  allowedViews,
  calm = false,
}: {
  id: string;
  profile: HouseholdProfileLike;
  onNavigate: (hit: SearchHit) => void;
  /** Spouse shell only: the shell's view whitelist — slides are
   * limited to views this shell can open. Absent = every view. */
  allowedViews?: readonly string[];
  /** Calm Home (Dec 5, 2026), MEMBER HOME ONLY: the same rotation
   * at a stepped-down visual weight — tighter padding, a smaller
   * slide title — because Home now leads with Search + Today and
   * Discover sits lower. The spouse carousel renders as built. */
  calm?: boolean;
}) {
  const branches = useMemo(
    () => householdBranches(profile),
    // householdBranches reads exactly these four fields.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile.branch, profile.partnerBranch, profile.spouseOwnBranch, profile.track],
  );
  // A fresh shuffle per mount/session; the seed is state so the
  // rotation is stable across re-renders of this mount.
  const [seed] = useState(() => Math.floor(Math.random() * 0x7fffffff));
  // The pool is built AFTER first paint, in an effect — never during
  // the boot render (boot fix, Dec 4, 2026). Building it walks the
  // whole search index; doing that synchronously inside Home's first
  // render kept the phone on a black screen until it finished. The
  // card simply appears a beat after Home paints (it renders nothing
  // until the pool exists, per the count check below).
  const [slides, setSlides] = useState<DiscoverSlide[]>([]);
  useEffect(() => {
    setSlides(buildDiscoverPool({ branches, allowedViews: allowedViews ?? null, seed }));
  }, [branches, allowedViews, seed]);

  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [hidden, setHidden] = useState<boolean>(() => typeof document !== "undefined" && document.hidden);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const count = slides.length;
  const current = count > 0 ? Math.min(index, count - 1) : 0;
  const autoPaused = userPaused || interacting || hidden || reducedMotion;

  useEffect(() => {
    if (autoPaused || count <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), DISCOVER_INTERVAL_MS);
    return () => clearInterval(t);
    // `current` in the deps resets the timer whenever the slide
    // changes — auto-advance or a manual Back/Next alike — so every
    // slide gets its full interval.
  }, [autoPaused, count, current]);

  // Swipe: a horizontal drag past the threshold steps the rotation
  // and swallows the tap that ends the gesture.
  const touchX = useRef<number | null>(null);
  const suppressTap = useRef(false);
  const step = (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count);

  if (count < 2) return null;
  const slide = slides[current];
  if (!slide) return null;

  return (
    <section
      id={id}
      aria-label="Discover — explore Battle Book"
      aria-roledescription="carousel"
      className={`mb-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] ${calm ? "p-3" : "p-4"}`}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={() => setInteracting(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
        setInteracting(true);
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        setInteracting(false);
        const end = e.changedTouches[0]?.clientX ?? null;
        if (start !== null && end !== null && Math.abs(end - start) > 48) {
          suppressTap.current = true;
          step(end < start ? 1 : -1);
        }
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold tracking-widest text-[var(--accent-word)]">DISCOVER</p>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--dim)]" role="status">
            {current + 1} of {count}
          </span>
          <button
            type="button"
            aria-label={userPaused ? "Resume automatic rotation" : "Pause automatic rotation"}
            onClick={() => setUserPaused((v) => !v)}
            className="rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 py-1 text-xs font-bold text-[var(--text)]"
          >
            {userPaused ? "Resume" : "Pause"}
          </button>
        </div>
      </div>

      <div key={current} aria-live="off">
        <button
          type="button"
          aria-label={`Open ${slide.hit.title} in ${slide.hit.section}`}
          onClick={() => {
            if (suppressTap.current) {
              suppressTap.current = false;
              return;
            }
            onNavigate(slide.hit);
          }}
          className={`${calm ? "mt-2" : "mt-3"} block w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] ${calm ? "p-3" : "p-4"} text-left`}
        >
          <span className="inline-block rounded bg-[var(--surface)] px-2 py-0.5 text-xs font-bold tracking-wide text-[var(--dim)]">
            {slide.hit.section}
          </span>
          <span className={`font-display mt-2 block ${calm ? "text-lg" : "text-xl"} font-bold leading-tight text-[var(--text)]`}>
            {slide.hit.title}
          </span>
          <span className="mt-1 block text-sm leading-snug text-[var(--dim)]">{slide.teaser}</span>
          <span className="mt-2 block text-sm font-semibold text-[var(--accent-word)]">Tap to open →</span>
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          aria-label="Previous discovery"
          onClick={() => step(-1)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface2)] text-lg font-bold text-[var(--text)]"
        >
          ‹
        </button>
        <div
          className="h-1 flex-1 rounded bg-[var(--surface2)]"
          role="progressbar"
          aria-label="Position in the Discover rotation"
          aria-valuemin={1}
          aria-valuemax={count}
          aria-valuenow={current + 1}
        >
          <div
            className="h-full rounded bg-[var(--accent)]"
            style={{ width: `${((current + 1) / count) * 100}%` }}
          />
        </div>
        <button
          type="button"
          aria-label="Next discovery"
          onClick={() => step(1)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface2)] text-lg font-bold text-[var(--text)]"
        >
          ›
        </button>
      </div>
    </section>
  );
}
