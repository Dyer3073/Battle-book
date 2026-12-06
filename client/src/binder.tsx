// Trust stamps + My Binder — shared by every reference card in the app.
//
// TRUST STAMP: each card footer shows the source the card's own data
// names (an entry's sourceName, a state agency, a first official link
// label…) plus the verification month for the section's content build.
// Where a card's data names no source, the stamp falls back to the
// honest generic line — never an invented source or date.
//
// MY BINDER: the labeled "Save to Binder" button in the same footer saves the card (section +
// item key + title/summary/source snapshot) to the member's profile via
// the binder actions, the same storage pattern as Guided Paths
// progress. The Binder view groups the saved cards by section and deep
// links back here via the data-card-anchor slug on the footer.

import { createContext, useContext, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();
import { OfflineQueuedError } from "./offlineCore";
import { anchorSlug } from "./paths";

/** Verification month stamped on every reference card. The wave-1 and
 * wave-2 section content was verified at its build on Nov 8, 2026. */
export const VERIFIED_LABEL = "Verified Nov 2026";

/** Shown when a card's data names no source of its own. */
export const FALLBACK_SOURCE = "official links on this card";

/** Sections whose cards can be saved to the Binder, in Binder display order. */
export const BINDER_SECTIONS: { key: string; label: string }[] = [
  { key: "mos", label: "MOS Library" },
  { key: "bootcamp", label: "Boot Camp" },
  { key: "officer", label: "Becoming an Officer" },
  { key: "uniforms", label: "Uniforms" },
  { key: "partners", label: "Partner Forces" },
  { key: "benefits", label: "Benefits" },
  { key: "deals", label: "Deals & Discounts" },
  { key: "gear", label: "Gear Search" },
  { key: "lingo", label: "Lingo" },
  { key: "weapons", label: "Weapons & Qualification" },
  { key: "trails", label: "Trails & Camping" },
  { key: "installation", label: "My Installation" },
  { key: "medical", label: "Medical Training & Certs" },
  { key: "transition", label: "Transition & Jobs" },
  { key: "education", label: "Education Planner" },
  { key: "pay", label: "Pay & Money" },
  { key: "pcs", label: "PCS Move Center" },
  { key: "family", label: "Family & Life Events" },
  { key: "spousehub", label: "Spouse Hub" },
  { key: "claims", label: "VA Claims & Free Help" },
  { key: "readiness", label: "Duties, Uniforms & Everyday Know-How" },
  { key: "retirement", label: "Retirement Hub" },
  { key: "records", label: "Your Records & DD214" },
  { key: "states", label: "State Benefits Finder" },
  { key: "care", label: "Care & Crisis" },
  { key: "find", label: "Find an Office, Number, or Service" },
  { key: "changejob", label: "Change Your Job" },
  { key: "switchbranches", label: "Switch Branches" },
  { key: "combat", label: "Hand-to-Hand Programs" },
  { key: "warstories", label: "War Stories" },
  { key: "thisday", label: "This Day in Military History" },
  { key: "traditions", label: "Traditions & Lore" },
  { key: "songs", label: "Songs, Anthem & Pledge + Flags" },
  { key: "mailcall", label: "Mail Call" },
  { key: "reserve", label: "Guard & Reserve" },
  { key: "rights", label: "Know Your Rights" },
  { key: "homeloan", label: "VA Home Loan Center" },
  { key: "ribbons", label: "Awards & Ribbon Rack" },
  { key: "deployment", label: "Family Care Plan & Deployment Readiness" },
  { key: "volunteer", label: "Volunteer for Deployment" },
  { key: "clearance", label: "Security Clearances" },
  { key: "kids", label: "Kids & Schools" },
  { key: "travelhq", label: "Travel, Space-A & Lodging" },
  { key: "taxes", label: "Tax & Residency" },
  { key: "voting", label: "Voting Center" },
  { key: "healthhq", label: "Health Care & TRICARE" },
  { key: "specops", label: "Special Forces & Elite Units" },
  { key: "alliedsf", label: "Allied Special Forces" },
  { key: "quals", label: "Qualifications, Schools & Certifications" },
  { key: "components", label: "Switching Components" },
  { key: "reenlist", label: "Reenlistment & IRR" },
  { key: "calculators", label: "Calculators" },
  { key: "commissioning", label: "Commissioning from the Ranks" },
  { key: "ranks", label: "Rank Charts" },
  { key: "recruiters", label: "Connect with a Recruiter" },
  { key: "fitness", label: "Fitness Calculators" },
  { key: "fitnesslib", label: "Exercise Library" },
  { key: "warmup", label: "Warm-Up & Cool-Down" },
  { key: "stretching", label: "Stretching" },
  { key: "nutrition", label: "Nutrition" },
  { key: "fieldtools", label: "Field Tools — Knots" },
  { key: "signals", label: "Field Tools — Hand & Arm Signals" },
  { key: "cool", label: "Credentials for Your Job" },
  { key: "assignments", label: "How Assignments Work" },
  { key: "evals", label: "Evaluations & Board File" },
  { key: "fedjobs", label: "Veterans' Preference & Federal Jobs" },
  { key: "tsp", label: "TSP Center" },
  { key: "parents", label: "Parents & Loved Ones" },
  { key: "rotc", label: "ROTC & Academies" },
  { key: "channels", label: "Official Channels" },
  { key: "relief", label: "Relief Societies" },
  { key: "paycharts", label: "Pay Charts & Rates" },
  { key: "chaplains", label: "Chaplains & Religious Life" },
  { key: "honors", label: "Honors & Burial" },
  { key: "oconus", label: "OCONUS Family Papers" },
  { key: "emergencydeck", label: "When It Goes Wrong" },
  { key: "firstyear", label: "First Year Out" },
  { key: "landnav", label: "Land Navigation" },
  { key: "firstaid", label: "First Aid & Buddy Aid" },
  { key: "drill", label: "Drill & Ceremonies" },
  { key: "boardprep", label: "Board Prep" },
  { key: "writing", label: "Writing Helpers" },
  { key: "ides", label: "MEB/PEB (IDES) Guide" },
  { key: "clepjst", label: "CLEP/DANTES + JST" },
  { key: "housing", label: "Housing Pack" },
  { key: "carbuying", label: "Car-Buying Guide" },
  { key: "opsec", label: "OPSEC & Social Media" },
  { key: "giveback", label: "Give-Back" },
  { key: "spousework", label: "Spouse Work Abroad & After a PCS" },
  { key: "caregiver", label: "VA Caregiver Support & EFMP Respite" },
  { key: "germany", label: "Germany Living Guide" },
  { key: "credit", label: "Building Credit From Zero" },
  { key: "barracks", label: "Barracks Daily Life" },
  { key: "generalorders", label: "General Orders" },
  { key: "retireewear", label: "Retiree Uniform & Ceremony" },
];

export function binderSectionLabel(key: string): string {
  return BINDER_SECTIONS.find((s) => s.key === key)?.label ?? key;
}

/** The source a card's link list names first — verbatim from its data. */
export function sourceFromLinks(links: readonly { label: string }[]): string | null {
  const first = links[0];
  return first ? first.label : null;
}

export type BinderItem = ApiResponse<typeof api, "getBinder">["items"][number];

export type CardRef = {
  section: string;
  itemKey: string;
  title: string;
  summary: string;
  /** Named source from the card's own data, or null for the fallback. */
  source: string | null;
};

type BinderContextValue = {
  items: BinderItem[];
  isSaved: (section: string, itemKey: string) => boolean;
  toggle: (ref: CardRef) => void;
  remove: (section: string, itemKey: string) => void;
  busy: boolean;
};

const BinderContext = createContext<BinderContextValue | null>(null);

export function BinderProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const binderQ = useQuery({ queryKey: ["binder"], queryFn: () => api.getBinder({}) });
  const items = binderQ.data?.items ?? [];

  const toggleM = useMutation({
    mutationFn: (ref: CardRef) =>
      api.toggleBinderItem({
        section: ref.section,
        itemKey: ref.itemKey,
        title: ref.title,
        summary: ref.summary,
        source: ref.source ?? "",
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["binder"] }),
  });
  const removeM = useMutation({
    mutationFn: (args: { section: string; itemKey: string }) => api.removeBinderItem(args),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["binder"] }),
  });

  const value: BinderContextValue = {
    items,
    isSaved: (section, itemKey) => items.some((i) => i.section === section && i.itemKey === itemKey),
    toggle: (ref) => toggleM.mutate(ref),
    remove: (section, itemKey) => removeM.mutate({ section, itemKey }),
    busy: toggleM.isPending || removeM.isPending,
  };
  // PinsProvider rides inside BinderProvider so every mount site
  // (all three shells + the print branches) gets pins with no
  // additional wiring — anywhere a card can be saved, it can be pinned.
  return (
    <BinderContext.Provider value={value}>
      <PinsProvider>{children}</PinsProvider>
    </BinderContext.Provider>
  );
}

export function useBinder(): BinderContextValue {
  const ctx = useContext(BinderContext);
  if (!ctx) throw new Error("useBinder must be used inside BinderProvider");
  return ctx;
}

/* ── Pin to Home (Nov 10, 2026) ─────────────────────────────────────
 * A pin is a Home shortcut to a card — NOT a Binder save. It carries
 * the same (section, itemKey, title) identity as the card's CardTools
 * footer, but lives in its own per-profile store (home_pins) and
 * renders only as the Pinned row at the top of the owning profile's
 * Home. The pin control sits beside Save to Binder in CardTools with
 * distinct iconography (📌 + amber treatment vs. the Binder's ★ +
 * accent fill) so the two are never confused. PinsProvider is mounted
 * inside BinderProvider below, so every shell that can save a card
 * can pin one. */

export type PinItem = ApiResponse<typeof api, "getHomePins">["pins"][number];

export type PinRef = {
  section: string;
  itemKey: string;
  title: string;
};

/** The pin cap (light reorganization, Dec 5, 2026): a profile's Home
 * Pinned row holds at most this many pins — card pins and More-tile
 * destination pins share the one row, so they share the one cap.
 * Adding past the cap is a no-op in `toggle`; the surfaces that offer
 * pinning show the plain note (MoreView's note line, the Pinned row's
 * own limit line) so the cap never reads as a silent failure. */
export const PIN_LIMIT = 8;

/** Pseudo-section for DESTINATION pins (the More tiles' pin control):
 * section "destination", itemKey = the target View key, title = the
 * destination's name. openBinderItem routes it straight to the view;
 * PinnedRow scopes it by its itemKey (the view it opens). */
export const DESTINATION_PIN_SECTION = "destination";

type PinsContextValue = {
  pins: PinItem[];
  isPinned: (section: string, itemKey: string) => boolean;
  toggle: (ref: PinRef) => void;
  remove: (section: string, itemKey: string) => void;
  busy: boolean;
  /** True when the profile is at PIN_LIMIT — pinning surfaces show
   * the limit note instead of letting a tap silently do nothing. */
  atLimit: boolean;
};

const PinsContext = createContext<PinsContextValue | null>(null);

export function PinsProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const pinsQ = useQuery({ queryKey: ["homePins"], queryFn: () => api.getHomePins({}) });
  const pins = pinsQ.data?.pins ?? [];

  // Optimistic local application (the ChangelogView pattern): a pin
  // or unpin reflects on Home the moment it's tapped, whether the
  // write landed or queued offline — the server row (or the queued
  // replay) is the durable copy, and the settle-time invalidation
  // reconciles the ids. A genuine failure rolls the row back to the
  // pre-tap snapshot, so the pin state flipping back IS the feedback;
  // an OfflineQueuedError keeps the optimistic state, because the
  // offline banner already told the member the change saved on this
  // device (and the onError presence keeps the SDK's generic failure
  // toast from contradicting it).
  const applyToggle = (current: PinItem[], ref: PinRef): PinItem[] => {
    const existing = current.find((p) => p.section === ref.section && p.itemKey === ref.itemKey);
    if (existing) return current.filter((p) => p !== existing);
    return [
      ...current,
      { id: -Date.now(), section: ref.section, itemKey: ref.itemKey, title: ref.title },
    ];
  };
  const toggleM = useMutation({
    mutationFn: (ref: PinRef) =>
      api.toggleHomePin({
        section: ref.section,
        itemKey: ref.itemKey,
        title: ref.title,
      }),
    onMutate: (ref) => {
      const prev = queryClient.getQueryData<{ pins: PinItem[] }>(["homePins"]);
      queryClient.setQueryData(["homePins"], { pins: applyToggle(prev?.pins ?? [], ref) });
      return { prev };
    },
    onError: (err, _ref, context) => {
      if (err instanceof OfflineQueuedError) return;
      if (context?.prev) queryClient.setQueryData(["homePins"], context.prev);
    },
    // No invalidation when the write queued offline: a refetch that
    // somehow succeeds (a half-offline browser that reports offline
    // but still answers reads) would return the server's pre-replay
    // list and wipe the optimistic pin. The outbox flush invalidates
    // every query after a successful replay, which reconciles then.
    onSettled: (_data, err) => {
      if (err instanceof OfflineQueuedError) return;
      void queryClient.invalidateQueries({ queryKey: ["homePins"] });
    },
  });
  const removeM = useMutation({
    mutationFn: (args: { section: string; itemKey: string }) => api.removeHomePin(args),
    onMutate: (args) => {
      const prev = queryClient.getQueryData<{ pins: PinItem[] }>(["homePins"]);
      queryClient.setQueryData(["homePins"], {
        pins: (prev?.pins ?? []).filter(
          (p) => !(p.section === args.section && p.itemKey === args.itemKey),
        ),
      });
      return { prev };
    },
    onError: (err, _args, context) => {
      if (err instanceof OfflineQueuedError) return;
      if (context?.prev) queryClient.setQueryData(["homePins"], context.prev);
    },
    onSettled: (_data, err) => {
      if (err instanceof OfflineQueuedError) return;
      void queryClient.invalidateQueries({ queryKey: ["homePins"] });
    },
  });

  const value: PinsContextValue = {
    pins,
    isPinned: (section, itemKey) => pins.some((p) => p.section === section && p.itemKey === itemKey),
    toggle: (ref) => {
      // Cap guard: unpinning is always allowed; a NEW pin past the
      // limit is a no-op (the pinning surfaces show the limit note).
      const already = pins.some((p) => p.section === ref.section && p.itemKey === ref.itemKey);
      if (!already && pins.length >= PIN_LIMIT) return;
      toggleM.mutate(ref);
    },
    remove: (section, itemKey) => removeM.mutate({ section, itemKey }),
    busy: toggleM.isPending || removeM.isPending,
    atLimit: pins.length >= PIN_LIMIT,
  };
  return <PinsContext.Provider value={value}>{children}</PinsContext.Provider>;
}

export function usePins(): PinsContextValue {
  const ctx = useContext(PinsContext);
  if (!ctx) throw new Error("usePins must be used inside PinsProvider");
  return ctx;
}

/** Pseudo-sections whose cards live inside a host view (the same
 * special cases openBinderItem routes): a pin's visibility in a
 * shell is decided by its HOST view's place in that shell's
 * whitelist, so a pin can never surface in a shell that cannot open
 * its destination. */
const PIN_HOST_VIEW: Record<string, string> = {
  signals: "fieldtools",
  landnav: "fieldtools",
  firstaid: "fieldtools",
  drill: "fieldtools",
  fitnesslib: "fitness",
  warmup: "fitness",
  stretching: "fitness",
};

export function pinHostView(section: string): string {
  return PIN_HOST_VIEW[section] ?? section;
}

/** Crisis/safety sections are exempt from pin filtering, always —
 * the standing rule that safety content is never scope-hidden. */
const PIN_ALWAYS_VISIBLE: ReadonlySet<string> = new Set(["care", "emergencydeck", "emergency"]);

/**
 * The Pinned row at the TOP of Home, above For You. Renders ONLY
 * when the profile has at least one pin this shell may show
 * (allowedViews = the shell's view whitelist; null = member shell,
 * which opens every view). Pins filtered out by the whitelist are
 * never rendered — pins cannot smuggle content across shells. When
 * nothing is pinned, no row renders; in its place sits one
 * unobtrusive hint line explaining that cards can be pinned.
 * Each pinned card opens its real destination via onOpen (the same
 * deep-link routing as My Binder) and can be unpinned in place.
 */
export function PinnedRow({
  allowedViews,
  onOpen,
}: {
  allowedViews: readonly string[] | null;
  onOpen: (pin: PinItem) => void;
}) {
  const pins = usePins();
  const visible = pins.pins.filter(
    (p) =>
      allowedViews === null ||
      PIN_ALWAYS_VISIBLE.has(p.section) ||
      // A destination pin (More tile) scopes by the VIEW it opens —
      // its itemKey — never by the pseudo-section itself.
      (p.section === DESTINATION_PIN_SECTION
        ? allowedViews.includes(p.itemKey)
        : allowedViews.includes(pinHostView(p.section))),
  );
  if (visible.length === 0) {
    return (
      <p className="mt-4 text-xs text-[var(--dim)]">
        Tip: tap “Pin to Home” on any card to keep a shortcut to it right here, at the top of Home.
      </p>
    );
  }
  return (
    <section aria-label="Pinned" className="mt-4">
      <h2 className="font-display mb-3 text-xl font-bold text-[var(--text)]">
        <span aria-hidden="true">📌 </span>Pinned
      </h2>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {visible.map((pin) => (
          <div
            key={`${pin.section}:${pin.itemKey}`}
            className="relative min-w-40 flex-1 rounded-[var(--radius)] border border-[var(--amber)] bg-[var(--surface)] p-4"
          >
            <button
              type="button"
              aria-label={`Open pinned: ${pin.title}`}
              onClick={() => onOpen(pin)}
              className="block w-full pr-6 text-left"
            >
              <span className="block text-xs font-bold tracking-widest text-[var(--dim)]">
                {pin.section === DESTINATION_PIN_SECTION
                  ? "SHORTCUT"
                  : binderSectionLabel(pin.section).toUpperCase()}
              </span>
              <span className="font-display mt-1 block text-base font-bold leading-tight text-[var(--text)]">
                {pin.title}
              </span>
            </button>
            <button
              type="button"
              aria-label={`Unpin “${pin.title}” from Home`}
              disabled={pins.busy}
              onClick={() => pins.remove(pin.section, pin.itemKey)}
              className="absolute right-2 top-2 flex min-h-8 min-w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-sm font-bold text-[var(--dim)] disabled:opacity-50"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        ))}
      </div>
      {pins.atLimit ? (
        <p className="mt-2 text-xs text-[var(--dim)]">
          That&apos;s the {PIN_LIMIT}-pin limit — unpin one to pin another.
        </p>
      ) : null}
    </section>
  );
}

/**
 * The pin/unpin control on a More tile (light reorganization,
 * Dec 5, 2026): pins the tile's whole DESTINATION to Home as a
 * shortcut — a destination pin (section "destination", itemKey = the
 * View key), distinct from a card pin's deep link to one card. It
 * renders as a sibling overlay on the tile, never nested inside the
 * tile's own button. At the pin limit an unpinned tile's control
 * dims and its tap is a no-op (the provider guards too); MoreView
 * carries the plain-language limit note.
 */
export function DestinationPinButton({ view, title }: { view: string; title: string }) {
  const pins = usePins();
  const pinned = pins.isPinned(DESTINATION_PIN_SECTION, view);
  const blocked = !pinned && pins.atLimit;
  return (
    <button
      type="button"
      aria-label={
        pinned
          ? `Unpin “${title}” from Home`
          : blocked
            ? `Pin “${title}” to Home — pin limit reached`
            : `Pin “${title}” to Home`
      }
      aria-pressed={pinned}
      disabled={pins.busy}
      onClick={() => pins.toggle({ section: DESTINATION_PIN_SECTION, itemKey: view, title })}
      className={`absolute right-2 top-2 z-10 flex min-h-9 min-w-9 items-center justify-center rounded-full border-2 text-sm leading-none disabled:opacity-50 ${
        pinned
          ? "border-[var(--amber)] bg-[var(--amber-bg)]"
          : "border-[var(--border)] bg-[var(--surface)]"
      } ${blocked ? "opacity-50" : ""}`}
    >
      <span aria-hidden="true">📌</span>
    </button>
  );
}

/** The trust line rendered on its own (print sheet, Binder list). */
export function trustLine(source: string | null | undefined): string {
  return `Source: ${source && source.trim() ? source : FALLBACK_SOURCE} · ${VERIFIED_LABEL}`;
}

/** The stable flag identifier for a card: "<section>::<item key>",
 * exactly the pair its CardTools footer already carries. */
export function entryFlagId(cardRef: CardRef): string {
  return `${cardRef.section}::${cardRef.itemKey}`;
}

/**
 * Flag This Entry — the per-card control that files a flag into the
 * app's EXISTING review-queue plumbing: server-side a flag is a
 * feedback row of type "flag" (the feedback store's item types were
 * extended; there is no parallel flag store), surfaced in the
 * Feedback Inbox and the Review Queue's flagged-entries section.
 * Owner-only by construction — the actions resolve the signed-in
 * profile server-side and only ever read or write that profile's own
 * flag for the entry: one flag per entry per profile, editable (a
 * second flag edits the note instead of duplicating) and
 * withdrawable, with a quiet "Flagged — thank you" confirmation and
 * no public counts. The flags query is shared by every card on the
 * page under one React Query key, so the whole page fetches once.
 */
export function EntryFlag({ cardRef, compact }: { cardRef: CardRef; compact?: boolean }) {
  const queryClient = useQueryClient();
  const entryId = entryFlagId(cardRef);
  const flagsQ = useQuery({ queryKey: ["entryflags"], queryFn: () => api.getMyEntryFlags({}) });
  const mine = (flagsQ.data?.flags ?? []).find((f) => f.entryId === entryId);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const draft = note ?? mine?.note ?? "";

  const flagM = useMutation({
    mutationFn: (n: string) =>
      api.flagEntry({ entryId, section: cardRef.section, note: n.trim() }),
    onSuccess: () => {
      setOpen(false);
      setNote(null);
      void queryClient.invalidateQueries({ queryKey: ["entryflags"] });
      void queryClient.invalidateQueries({ queryKey: ["feedback"] });
    },
  });
  const withdrawM = useMutation({
    mutationFn: () => api.withdrawEntryFlag({ entryId }),
    onSuccess: () => {
      setOpen(false);
      setNote(null);
      void queryClient.invalidateQueries({ queryKey: ["entryflags"] });
      void queryClient.invalidateQueries({ queryKey: ["feedback"] });
    },
  });
  const busy = flagM.isPending || withdrawM.isPending;

  return (
    <div className={compact ? "mt-1" : "mt-2"}>
      {!open ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-label={
              mine
                ? `Edit your flag on “${cardRef.title}”`
                : `Flag “${cardRef.title}” for review`
            }
            aria-pressed={Boolean(mine)}
            onClick={() => {
              setNote(mine?.note ?? "");
              setOpen(true);
            }}
            className={`rounded-full border px-3 font-bold whitespace-nowrap disabled:opacity-50 ${
              compact ? "min-h-8 text-xs" : "min-h-9 text-xs"
            } ${
              mine
                ? "border-[var(--amber)] bg-[var(--amber-bg)] text-[var(--amber)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            <span aria-hidden="true">⚑ </span>
            {mine ? "Flagged" : "Flag this entry"}
          </button>
          {mine ? (
            <span className="text-xs font-semibold text-[var(--amber)]" role="status">
              Flagged — thank you
            </span>
          ) : null}
        </div>
      ) : (
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] p-3">
          <label
            htmlFor={`flag-note-${anchorSlug(cardRef.title)}`}
            className="mb-1 block text-sm font-semibold text-[var(--text)]"
          >
            {mine ? "Your flag note (edit and save to update it)" : "Flag this entry — what looks wrong? (optional)"}
          </label>
          <textarea
            id={`flag-note-${anchorSlug(cardRef.title)}`}
            aria-label={`Note for your flag on ${cardRef.title}`}
            value={draft}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            {...FIELDS.flagEntry.note}
            className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
            placeholder="Optional — e.g. the phone number has changed, or the deadline looks off."
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              aria-label={mine ? `Save flag note for ${cardRef.title}` : `Submit flag for ${cardRef.title}`}
              disabled={busy}
              onClick={() => flagM.mutate(draft)}
              className="rounded-[var(--radius)] bg-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-text)] disabled:opacity-50"
            >
              {mine ? "Save flag" : "Flag for review"}
            </button>
            {mine ? (
              <button
                type="button"
                aria-label={`Withdraw your flag on ${cardRef.title}`}
                disabled={busy}
                onClick={() => withdrawM.mutate()}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold text-[var(--red)] disabled:opacity-50"
              >
                Withdraw flag
              </button>
            ) : null}
            <button
              type="button"
              aria-label="Cancel flagging"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                setNote(null);
              }}
              className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--text)] disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
          {flagM.isError || withdrawM.isError ? (
            (flagM.error ?? withdrawM.error) instanceof OfflineQueuedError ? (
              <p className="mt-2 text-sm font-semibold text-[var(--amber)]" role="status">
                You&apos;re offline — saved on this device, and it will send when you&apos;re back.
              </p>
            ) : (
              <p className="mt-2 text-sm text-[var(--red)]" role="alert">
                That couldn&apos;t be saved. Try again.
              </p>
            )
          ) : null}
          <p className="mt-2 text-xs text-[var(--dim)]">
            Your flag goes to the review queue under your profile only — it is never shown publicly and no
            counts are displayed.
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Card footer: trust stamp on the left, save toggle on the right.
 * The toggle is a LABELED pill — star glyph plus the words "Save to
 * Binder" / "In your Binder" — never a bare icon: an unlabeled star
 * alone was too easy to miss entirely. `compact` drops the top border
 * for tight rows (combat techniques) and shortens the label.
 * The wrapper carries data-card-anchor so Binder deep links can scroll
 * straight back to this card.
 */
export function CardTools({ cardRef, compact }: { cardRef: CardRef; compact?: boolean }) {
  const binder = useBinder();
  const saved = binder.isSaved(cardRef.section, cardRef.itemKey);
  const pins = usePins();
  const pinned = pins.isPinned(cardRef.section, cardRef.itemKey);
  return (
    <div data-card-anchor={anchorSlug(cardRef.title)}>
      <div
        className={
          compact
            ? "mt-1.5 flex items-center justify-between gap-2"
            : "mt-3 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-2.5"
        }
      >
        <p className="text-xs leading-snug text-[var(--dim)]">{trustLine(cardRef.source)}</p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={
              pinned
                ? `Unpin “${cardRef.title}” from Home`
                : `Pin “${cardRef.title}” to Home`
            }
            aria-pressed={pinned}
            disabled={pins.busy}
            onClick={() => pins.toggle({ section: cardRef.section, itemKey: cardRef.itemKey, title: cardRef.title })}
            className={`flex shrink-0 items-center justify-center gap-1.5 rounded-full border-2 font-bold whitespace-nowrap disabled:opacity-50 ${
              compact ? "min-h-9 px-3 text-xs" : "min-h-10 px-4 text-sm"
            } ${
              pinned
                ? "border-[var(--amber)] bg-[var(--amber-bg)] text-[var(--amber)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            <span aria-hidden="true" className={compact ? "text-sm leading-none" : "text-base leading-none"}>
              📌
            </span>
            <span>{pinned ? "Pinned" : compact ? "Pin" : "Pin to Home"}</span>
          </button>
          <button
            type="button"
            aria-label={
              saved
                ? `Remove “${cardRef.title}” from My Binder`
                : `Save “${cardRef.title}” to My Binder`
            }
            aria-pressed={saved}
            disabled={binder.busy}
            onClick={() => binder.toggle(cardRef)}
            className={`flex shrink-0 items-center justify-center gap-1.5 rounded-full border-2 font-bold whitespace-nowrap disabled:opacity-50 ${
              compact ? "min-h-9 px-3 text-xs" : "min-h-10 px-4 text-sm"
            } ${
              saved
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]"
                : "border-[var(--accent)] bg-[var(--surface)] text-[var(--accent-word)]"
            }`}
          >
            <span aria-hidden="true" className={compact ? "text-sm leading-none" : "text-base leading-none"}>
              {saved ? "★" : "☆"}
            </span>
            <span>{saved ? (compact ? "In Binder" : "In your Binder") : compact ? "Save" : "Save to Binder"}</span>
          </button>
        </div>
      </div>
      <EntryFlag cardRef={cardRef} compact={compact} />
    </div>
  );
}
