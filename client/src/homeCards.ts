// Calm Home (Dec 5, 2026) — the logic behind Home's two new cards.
//
// TODAY STRIP: one quiet card under Search combining today's date,
// the member's check-in status, their next deadline, and today's
// This Day in Military History headline. buildTodayElements is the
// pure core and it ALWAYS returns all three elements: a source with
// nothing to report gets an honest fallback instead of silence —
// "Not checked in today" is itself the check-in status, "Set your
// dates" names the empty deadline slot, and a day with no history
// entry shows the calendar's nearest entry labeled as the closest
// (never as today's). The strip therefore always shows; HomeView
// supplies the live values, the probe drives this function with
// seeded ones.
//
// CONTINUE CARD: "pick up where you left off" for the things the
// app already remembers on-device — a book's saved page (the
// GuideReader store), a Bible position, EPME4000 flashcard marks,
// a saved run. Those stores keep no timestamps, so recency rides
// in ONE small record of its own: bb-continue:<profileId>, a short
// list of ContinueItems the resume save-points upsert into (the
// reader's page store, the Bible position store, the flashcard
// mark handler, the run save). The card shows the most recently
// touched item (max `at`); finishing an item (a book's last page,
// a deck fully known, the Bible back at Genesis 1) removes it.
// On-device only, per profile — the same localStorage pattern as
// every other resume store in the book. This module is
// dependency-free (the changelog.ts pattern): storage and clock
// are injectable so probes can drive it without a DOM.

export type ContinueKind = "book" | "bible" | "deck" | "run";

export interface ContinueItem {
  kind: ContinueKind;
  /** Book entryId (GUIDE_BOOKS / LIBRARY_BOOKS), Bible version id,
   * flashcard guide id, or "run-tracker". */
  id: string;
  /** What the card names: the book's title, "KJV — Psalms", the
   * deck's label, "Run Tracker". */
  label: string;
  /** Where it stands: "Page 41 of 115", "12 of 30 cards known". */
  detail: string;
  /** Deep-link anchor where the destination needs one (the study
   * pack's tile label for decks). */
  anchor?: string;
  /** ms since epoch — when the item was last touched. */
  at: number;
}

/** The record never grows past the handful of things a member can
 * plausibly have in flight; older entries fall off the end. */
export const CONTINUE_LIMIT = 12;

export function continueKey(profileId: number | null): string {
  return `bb-continue:${profileId ?? "anon"}`;
}

function isContinueItem(x: unknown): x is ContinueItem {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return (
    (o.kind === "book" || o.kind === "bible" || o.kind === "deck" || o.kind === "run") &&
    typeof o.id === "string" &&
    o.id.length > 0 &&
    typeof o.label === "string" &&
    typeof o.detail === "string" &&
    typeof o.at === "number" &&
    Number.isFinite(o.at)
  );
}

/** Parse a stored record into a clean item list; anything missing
 * or garbled reads as "nothing in progress". */
export function parseContinueList(raw: string | null): ContinueItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isContinueItem);
  } catch {
    return [];
  }
}

/** The card's pick: the most recently touched item, or null when
 * nothing is in progress (the card hides). On a tie the later
 * list entry wins — it was recorded after the earlier one. */
export function pickContinue(items: readonly ContinueItem[]): ContinueItem | null {
  let best: ContinueItem | null = null;
  for (const it of items) {
    if (!best || it.at >= best.at) best = it;
  }
  return best;
}

/** Insert or refresh one item (same kind+id replaces), keeping the
 * list capped at CONTINUE_LIMIT with the stalest dropped. */
export function upsertContinue(
  items: readonly ContinueItem[],
  item: ContinueItem,
): ContinueItem[] {
  const rest = items.filter((i) => !(i.kind === item.kind && i.id === item.id));
  const next = [...rest, item];
  return next.length > CONTINUE_LIMIT ? next.slice(next.length - CONTINUE_LIMIT) : next;
}

/** Remove one item (it was finished, or its marks were reset). */
export function removeContinue(
  items: readonly ContinueItem[],
  kind: ContinueKind,
  id: string,
): ContinueItem[] {
  return items.filter((i) => !(i.kind === kind && i.id === id));
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** The Continue card's read: the profile's most recent in-progress
 * item from the on-device record, or null (the card hides). */
export function readContinue(
  profileId: number | null,
  storage?: StorageLike,
): ContinueItem | null {
  const store = storage ?? defaultStorage();
  if (!store) return null;
  try {
    return pickContinue(parseContinueList(store.getItem(continueKey(profileId))));
  } catch {
    return null;
  }
}

/** A resume save-point touched an item: record it as the most
 * recent. Storage failures are swallowed — the underlying resume
 * store is the durable one; this record only orders the card. */
export function recordContinue(
  profileId: number | null,
  item: Omit<ContinueItem, "at">,
  opts?: { storage?: StorageLike; now?: number },
): void {
  const store = opts?.storage ?? defaultStorage();
  if (!store) return;
  try {
    const key = continueKey(profileId);
    const next = upsertContinue(parseContinueList(store.getItem(key)), {
      ...item,
      at: opts?.now ?? Date.now(),
    });
    store.setItem(key, JSON.stringify(next));
  } catch {
    // Storage full or blocked — Continue simply won't offer it.
  }
}

/** An item stopped being "in progress" (finished or reset): drop
 * it from the record so the card moves on to the next thing. */
export function clearContinue(
  profileId: number | null,
  kind: ContinueKind,
  id: string,
  storage?: StorageLike,
): void {
  const store = storage ?? defaultStorage();
  if (!store) return;
  try {
    const key = continueKey(profileId);
    const next = removeContinue(parseContinueList(store.getItem(key)), kind, id);
    store.setItem(key, JSON.stringify(next));
  } catch {
    // As above — a stale card entry is a nuisance, never a failure.
  }
}

/* ------------------------- Today strip ------------------------- */

export interface TodayElement {
  key: "checkin" | "deadline" | "history";
  kicker: string;
  title: string;
  sub: string;
}

export interface TodayInput {
  /** "Checked in: On Duty" — null when there's no check-in today
   * (the element falls back to "Not checked in today"). */
  checkinLabel: string | null;
  /** The next deadline card's title/state — null when the profile
   * carries no usable dates (the element falls back to "Set your
   * dates"). */
  deadlineTitle: string | null;
  deadlineSub: string | null;
  /** Today's This Day headline — null when the calendar has no
   * entry for today. */
  historyTitle: string | null;
  historySub: string | null;
  /** The calendar's nearest entry when today has none — shown
   * labeled as the closest in the calendar, never as today's.
   * Null when there is no nearest entry to offer. */
  historyNearestTitle: string | null;
  historyNearestSub: string | null;
}

/** The strip's elements, in strip order — always all three. An
 * element whose source is empty carries its honest fallback:
 * not-checked-in is a status, not an absence; an undated profile
 * gets "Set your dates"; a history-less day gets the nearest
 * entry, labeled as the closest in the calendar. */
export function buildTodayElements(input: TodayInput): TodayElement[] {
  const out: TodayElement[] = [];
  out.push({
    key: "checkin",
    kicker: "CHECK-IN",
    title: input.checkinLabel ?? "Not checked in today",
    sub: "Your squad check-in",
  });
  out.push({
    key: "deadline",
    kicker: "NEXT DEADLINE",
    title: input.deadlineTitle ?? "Set your dates",
    sub: input.deadlineTitle
      ? (input.deadlineSub ?? "Deadlines & Countdowns")
      : "TAP, BDD, ID card — from your own dates",
  });
  if (input.historyTitle) {
    out.push({
      key: "history",
      kicker: "THIS DAY IN HISTORY",
      title: input.historyTitle,
      sub: input.historySub ?? "This Day in Military History",
    });
  } else if (input.historyNearestTitle) {
    out.push({
      key: "history",
      kicker: "THIS DAY IN HISTORY",
      title: input.historyNearestTitle,
      sub: input.historyNearestSub ?? "Closest in the calendar",
    });
  } else {
    out.push({
      key: "history",
      kicker: "THIS DAY IN HISTORY",
      title: "No entry for today",
      sub: "This Day in Military History",
    });
  }
  return out;
}
