// Battle Book Library — Phase 1 hub (spec:
// ~/workspace/battle-book/library-restructure-spec.md).
//
// The Library tab is now a hub of SEVEN shelves over one shared card
// model (libraryData.ts LIBRARY_ITEMS):
//   1. MOS & Specialties — the existing Library, unchanged: this
//      shelf is a door into the existing MosView (same items, same
//      order, same taps: Library → MOS & Specialties → the job).
//   2. Study Resources — the Corporals Course Study Library (19
//      guides + 3 workbooks + EPME4000 pack + NCO Creed) rendered
//      with the SAME PackEntryCard / CplStudyPackSection components
//      the PME tile uses, under a collection keyed by course/rank.
//   3. Reading Room — six official branch reading lists as rich
//      cards (card-only for commercial books; publisher/official
//      links first) + the MCPEL doctrine starter set in FULL text
//      in the page-flip reader.
//   4. Language Lab — shelf + language cards + per-language level
//      picker, stored on-device; Phase 2 (LanguageLab.tsx) fills
//      each language × level with flashcards, a quiz, and a
//      review deck over the picker's stored level.
//   5. Bible — five public-domain versions in full (BibleReader:
//      book → chapter, per-version resume; opens on KJV).
//   6. Screen Room — the 38-title core canon: poster, rating chip,
//      genre + conflict tags, live JustWatch where-to-watch link.
//   7. Fieldcraft & Survival — the 8-book public-release collection
//      in full text in the page-flip reader.
//
// Search: the hub search bar runs the SAME engine as Home search
// over a Library-only index (searchIndex.ts runLibrarySearch) and
// returns these same rich cards, labelled with shelf + genre tags.
// An active genre filter (set on the Reading Room / Screen Room
// shelves) applies to hub results too, and says so.

import { useEffect, useMemo, useState } from "react";
import {
  LIBRARY_ITEMS,
  LIBRARY_ITEM_BY_ID,
  LIBRARY_SHELVES,
  type LibraryItem,
  type LibraryShelfId,
} from "./libraryData";
import { LIBRARY_IMAGES } from "./libraryImages";
import { LIBRARY_BOOKS } from "./bookFiles";
import { GuideReader } from "./GuideReader";
import { BibleReader } from "./BibleReader";
import { runLibrarySearch } from "./searchIndex";
import { currentProfileId } from "./offlineCore";
import { CPL_COURSE_TILE } from "./cplcourse";
import { PackEntryCard } from "./SevenSections";
import { CplStudyPackSection } from "./Flashcards";
import { LanguageLab } from "./LanguageLab";
import { PICKER_TO_LEVEL } from "./languageData";

export interface LibraryFocus {
  itemId?: string;
  shelfId?: LibraryShelfId;
  n: number;
}

const SHELF_NAME: Record<LibraryShelfId, string> = Object.fromEntries(
  LIBRARY_SHELVES.map((s) => [s.id, s.name]),
) as Record<LibraryShelfId, string>;

const READING_COLLECTION_ORDER = [
  "Commandant's Reading List FY26",
  "Chief of Staff of the Army Professional Reading List",
  "CNO Professional Reading Program",
  "CSAF Leadership Library",
  "Coast Guard Reading List (2022)",
  "Space Professional Reading List (NSSI, 2024)",
  "Doctrine — Full Text",
];

function genreOf(item: LibraryItem): string[] {
  return item.tags.filter((t) => t.startsWith("genre:")).map((t) => t.slice(6));
}
function conflictOf(item: LibraryItem): string[] {
  return item.tags.filter((t) => t.startsWith("conflict:")).map((t) => t.slice(9));
}
function plainTags(item: LibraryItem): string[] {
  return item.tags.filter((t) => !t.startsWith("genre:") && !t.startsWith("conflict:"));
}

const COVER_HUES = [28, 96, 210, 0, 262, 160, 42, 330];
function coverHue(item: LibraryItem): number {
  let h = 0;
  for (const c of item.id) h = (h * 31 + c.charCodeAt(0)) % 997;
  return COVER_HUES[h % COVER_HUES.length]!;
}

/** Typographic cover for items without photographic art (books). */
function TypoCover({ item, large }: { item: LibraryItem; large?: boolean }) {
  const hue = coverHue(item);
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 flex-col justify-between overflow-hidden rounded-[var(--radius)] border border-[var(--border)] ${
        large ? "aspect-[2/3] w-full" : "h-[104px] w-[70px]"
      }`}
      style={{ background: `linear-gradient(150deg, hsl(${hue} 32% 30%), hsl(${hue} 38% 16%))` }}
    >
      <div className="px-2 pt-2">
        <p className={`font-display font-bold leading-tight text-white ${large ? "text-xl" : "text-[10px]"}`}>
          {item.title}
        </p>
        {item.subtitle ? (
          <p className={`mt-1 leading-snug text-white/75 ${large ? "text-sm" : "text-[8px]"}`}>{item.subtitle}</p>
        ) : null}
      </div>
      <p className={`px-2 pb-2 font-bold uppercase tracking-widest text-white/60 ${large ? "text-[11px]" : "text-[7px]"}`}>
        {item.collection ?? SHELF_NAME[item.shelf]}
      </p>
    </div>
  );
}

function ItemImage({ item, large }: { item: LibraryItem; large?: boolean }) {
  const src = item.image ? LIBRARY_IMAGES[item.image] : undefined;
  if (!src) return <TypoCover item={item} large={large} />;
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      className={`shrink-0 rounded-[var(--radius)] border border-[var(--border)] object-cover ${
        large ? "aspect-[2/3] w-full" : item.shelf === "language" ? "h-[70px] w-[104px]" : "h-[104px] w-[70px]"
      }`}
    />
  );
}

function TagChips({ item, max = 3 }: { item: LibraryItem; max?: number }) {
  const chips = [...plainTags(item), ...genreOf(item), ...conflictOf(item)];
  const shown = chips.slice(0, max);
  const extra = chips.length - shown.length;
  return (
    <div className="mt-2 flex flex-wrap gap-1">
      {shown.map((t) => (
        <span
          key={t}
          className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dim)]"
        >
          {t}
        </span>
      ))}
      {extra > 0 ? (
        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
          +{extra}
        </span>
      ) : null}
      {item.rating ? (
        <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-text)]">
          {item.rating}
        </span>
      ) : null}
    </div>
  );
}

function primaryLabel(item: LibraryItem): string {
  if (item.shelf === "bible") return "Read";
  if (item.fullTextRef) return "Read in app";
  if (item.type === "language") return "Open the lab";
  const first = item.links[0];
  return first ? first.label : "Open";
}

function LibraryCard({ item, onOpen }: { item: LibraryItem; onOpen: (item: LibraryItem) => void }) {
  return (
    <article className="flex gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
      <button type="button" onClick={() => onOpen(item)} aria-label={`Open ${item.title}`} className="shrink-0">
        <ItemImage item={item} />
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--dim)]">
          {SHELF_NAME[item.shelf]}
          {item.collection ? ` · ${item.collection}` : ""}
        </p>
        <h4 className="font-display mt-0.5 text-base font-bold leading-snug text-[var(--text)]">{item.title}</h4>
        {item.subtitle ? <p className="text-sm font-semibold text-[var(--accent-word)]">{item.subtitle}</p> : null}
        <p className="mt-1 text-sm leading-snug text-[var(--text)] line-clamp-2">{item.description}</p>
        <TagChips item={item} />
        <button
          type="button"
          onClick={() => onOpen(item)}
          aria-label={`${primaryLabel(item)} — ${item.title}`}
          className="font-display mt-2 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-word)]"
        >
          {primaryLabel(item)} →
        </button>
      </div>
    </article>
  );
}

const LEVELS = [
  { id: "starting", label: "Beginner", line: "Greetings, courtesy, numbers 1–10, and basic needs." },
  { id: "some", label: "Intermediate", line: "Numbers to 100, directions, time, common verbs, and everyday service words." },
  { id: "solid", label: "Advanced", line: "Full courtesy and coordination sentences — the language of helping people." },
] as const;

function langLevelKey(itemId: string): string {
  return `bb-lang-level:${currentProfileId() ?? "anon"}:${itemId}`;
}

function ItemDetail({
  item,
  onBack,
  onOpenItem,
  onReadBook,
  onReadBible,
}: {
  item: LibraryItem;
  onBack: () => void;
  onOpenItem: (item: LibraryItem) => void;
  onReadBook: (item: LibraryItem) => void;
  onReadBible: (item: LibraryItem) => void;
}) {
  const [level, setLevel] = useState<string | null>(() => {
    if (item.type !== "language") return null;
    try {
      return window.localStorage.getItem(langLevelKey(item.id));
    } catch {
      return null;
    }
  });
  const related = item.relatedId ? LIBRARY_ITEM_BY_ID[item.relatedId] : undefined;
  const book = item.fullTextRef && item.shelf !== "bible" ? LIBRARY_BOOKS[item.fullTextRef] : undefined;

  const pickLevel = (id: string) => {
    setLevel(id);
    try {
      window.localStorage.setItem(langLevelKey(item.id), id);
    } catch {
      // Storage blocked — the picker still works this visit.
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="font-display inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--accent-word)]"
      >
        ← Back to {SHELF_NAME[item.shelf]}
      </button>
      <div className="mt-2 flex flex-col gap-4 sm:flex-row">
        <div className="w-40 shrink-0">
          <ItemImage item={item} large />
          <p className="mt-1 text-[11px] leading-snug text-[var(--dim)]">{item.imageCredit}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--dim)]">
            {SHELF_NAME[item.shelf]}
            {item.collection ? ` · ${item.collection}` : ""}
          </p>
          <h3 className="font-display mt-0.5 text-2xl font-bold leading-tight text-[var(--text)]">{item.title}</h3>
          {item.subtitle ? <p className="mt-0.5 text-base font-semibold text-[var(--accent-word)]">{item.subtitle}</p> : null}
          <p className="mt-2 text-base leading-relaxed text-[var(--text)]">{item.description}</p>
          <TagChips item={item} max={12} />

          <div className="mt-4 flex flex-wrap gap-2">
            {item.shelf === "bible" ? (
              <button
                type="button"
                onClick={() => onReadBible(item)}
                className="font-display inline-flex min-h-[44px] items-center rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-text)]"
              >
                Read — book &amp; chapter picker
              </button>
            ) : null}
            {book ? (
              <button
                type="button"
                onClick={() => onReadBook(item)}
                className="font-display inline-flex min-h-[44px] items-center rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-text)]"
              >
                Read in app — {book.pageCount} pages
              </button>
            ) : null}
            {item.links.map((l) => (
              <a
                key={l.label + l.url}
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="font-display inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-word)]"
              >
                {l.label} ↗
              </a>
            ))}
            {book ? (
              <a
                href={book.pdf}
                download={book.fileName}
                className="font-display inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 text-sm font-bold text-[var(--text)]"
              >
                Save the PDF ({(book.pdfBytes / 1_000_000).toFixed(1)} MB)
              </a>
            ) : null}
          </div>

          {item.type === "language" ? (
            <>
            <div className="mt-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
              <h4 className="font-display text-base font-bold text-[var(--text)]">Your level</h4>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Pick your level — it&apos;s kept on this device, can be changed any time, and it drives which
                flashcards, quiz, and review deck the lab below opens.
              </p>
              <div className="mt-3 space-y-2" role="radiogroup" aria-label={`Your level in ${item.title}`}>
                {LEVELS.map((lv) => (
                  <button
                    key={lv.id}
                    type="button"
                    role="radio"
                    aria-checked={level === lv.id}
                    onClick={() => pickLevel(lv.id)}
                    className={`block w-full rounded-[var(--radius)] border px-3 py-2 text-left ${
                      level === lv.id
                        ? "border-[var(--accent)] bg-[var(--accent)]/10"
                        : "border-[var(--border)]"
                    }`}
                  >
                    <span className="font-display text-sm font-bold text-[var(--text)]">{lv.label}</span>
                    <span className="block text-sm text-[var(--dim)]">{lv.line}</span>
                  </button>
                ))}
              </div>
              {level ? (
                <p className="mt-3 text-sm font-semibold text-[var(--accent-word)]">
                  Your {LEVELS.find((lv) => lv.id === level)?.label ?? ""} lessons are open below.
                </p>
              ) : null}
            </div>
            {level && PICKER_TO_LEVEL[level] ? (
              <LanguageLab key={`${item.id}:${level}`} itemId={item.id} level={PICKER_TO_LEVEL[level]!} />
            ) : (
              <p className="mt-4 text-base text-[var(--dim)]">
                Pick a level above and your flashcards, quiz, and review deck for {item.title} appear here.
              </p>
            )}
            </>
          ) : null}

          {related ? (
            <button
              type="button"
              onClick={() => onOpenItem(related)}
              className="font-display mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--text)]"
            >
              Related — {related.title} ({SHELF_NAME[related.shelf]}) →
            </button>
          ) : null}

          <p className="mt-4 text-xs leading-relaxed text-[var(--dim)]">
            Source: {item.sourceName} · List checked {item.updatedAt}.{" "}
            {item.rights === "card-only"
              ? "Card only — Battle Book doesn't carry this book's text; use the links to get it."
              : item.rights === "us-gov"
                ? "U.S. government work — full text carried in the app."
                : item.rights === "public-domain"
                  ? "Public-domain text — carried in full in the app."
                  : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LibraryView({
  focus,
  onFocusHandled,
  onOpenMos,
  onOpenRankSheet,
}: {
  focus: LibraryFocus | null;
  onFocusHandled: () => void;
  onOpenMos: () => void;
  onOpenRankSheet?: (key: string) => void;
}) {
  const [shelf, setShelf] = useState<LibraryShelfId | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [genre, setGenre] = useState<string | null>(null);
  const [conflict, setConflict] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [readerItem, setReaderItem] = useState<LibraryItem | null>(null);
  const [bibleItem, setBibleItem] = useState<LibraryItem | null>(null);

  useEffect(() => {
    if (!focus) return;
    if (focus.itemId && LIBRARY_ITEM_BY_ID[focus.itemId]) {
      const item = LIBRARY_ITEM_BY_ID[focus.itemId]!;
      setShelf(item.shelf);
      setDetailId(item.id);
    } else if (focus.shelfId) {
      setShelf(focus.shelfId);
      setDetailId(null);
    }
    onFocusHandled();
  }, [focus, onFocusHandled]);

  const openShelf = (id: LibraryShelfId) => {
    if (id === "mos") {
      onOpenMos();
      return;
    }
    setShelf(id);
    setDetailId(null);
  };

  // A genre picked on one shelf must not silently hide another
  // shelf's items: when the open shelf doesn't carry the active
  // genre/conflict, clear it. (The hub search note still reports a
  // filter that IS active.)
  useEffect(() => {
    if (!shelf) return;
    const items = LIBRARY_ITEMS.filter((i) => i.shelf === shelf);
    if (genre && !items.some((i) => genreOf(i).includes(genre))) setGenre(null);
    if (conflict && !items.some((i) => conflictOf(i).includes(conflict))) setConflict(null);
  }, [shelf, genre, conflict]);

  const shelfItems = useMemo(
    () => (shelf ? LIBRARY_ITEMS.filter((i) => i.shelf === shelf) : []),
    [shelf],
  );
  const shelfGenres = useMemo(
    () => [...new Set(shelfItems.flatMap((i) => genreOf(i)))].sort(),
    [shelfItems],
  );
  const shelfConflicts = useMemo(
    () => [...new Set(shelfItems.flatMap((i) => conflictOf(i)))].sort(),
    [shelfItems],
  );
  const visibleItems = useMemo(
    () =>
      shelfItems.filter(
        (i) =>
          (!genre || genreOf(i).includes(genre)) &&
          (!conflict || conflictOf(i).includes(conflict)),
      ),
    [shelfItems, genre, conflict],
  );

  const searchResults = useMemo(() => {
    const q = query.trim();
    if (q.length < 2) return null;
    const hits = runLibrarySearch(q);
    let items = hits
      .map((h) => (h.libraryId ? LIBRARY_ITEM_BY_ID[h.libraryId] : undefined))
      .filter((i): i is LibraryItem => !!i);
    if (genre) items = items.filter((i) => genreOf(i).includes(genre));
    if (conflict) items = items.filter((i) => conflictOf(i).includes(conflict));
    return items;
  }, [query, genre, conflict]);

  const detail = detailId ? LIBRARY_ITEM_BY_ID[detailId] : undefined;
  const readerBook = readerItem?.fullTextRef ? LIBRARY_BOOKS[readerItem.fullTextRef] : undefined;

  const counts: Record<string, string> = {
    mos: "820+ jobs, all branches",
    study: `${CPL_COURSE_TILE.entries.length} entries — guides, workbooks, flashcards`,
    reading: `${LIBRARY_ITEMS.filter((i) => i.shelf === "reading").length} books & publications`,
    language: `${LIBRARY_ITEMS.filter((i) => i.shelf === "language").length} languages`,
    bible: `${LIBRARY_ITEMS.filter((i) => i.shelf === "bible").length} versions, full text`,
    screen: `${LIBRARY_ITEMS.filter((i) => i.shelf === "screen").length} titles`,
    survival: `${LIBRARY_ITEMS.filter((i) => i.shelf === "survival").length} manuals, full text`,
  };

  return (
    <section aria-label="Library">
      {/* Hub search — Library items only, same engine as Home search. */}
      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
        <label htmlFor="library-search" className="font-display text-sm font-bold text-[var(--text)]">
          Search the Library
        </label>
        <input
          id="library-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="A book, a movie, a manual, a version — try “canning”, “kjv”, “saving private ryan”"
          className="mt-2 min-h-[44px] w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)]"
        />
        {genre || conflict ? (
          <p className="mt-2 text-xs font-semibold text-[var(--accent-word)]">
            Genre filter active ({[genre, conflict].filter(Boolean).join(" · ")}) — results respect it.{" "}
            <button
              type="button"
              className="underline"
              onClick={() => {
                setGenre(null);
                setConflict(null);
              }}
            >
              Clear filter
            </button>
          </p>
        ) : null}
      </div>

      {searchResults ? (
        <div className="mt-4 space-y-3">
          <h3 className="font-display text-lg font-bold text-[var(--text)]">
            {searchResults.length} {searchResults.length === 1 ? "result" : "results"} in the Library
          </h3>
          {searchResults.map((item) => (
            <LibraryCard
              key={item.id}
              item={item}
              onOpen={(i) => {
                setQuery("");
                setShelf(i.shelf);
                setDetailId(i.id);
              }}
            />
          ))}
          {searchResults.length === 0 ? (
            <p className="text-base text-[var(--dim)]">
              Nothing in the Library matches that{genre || conflict ? " under the active genre filter" : ""}. Try a
              partial word or the short form — the Library search forgives typos and abbreviations.
            </p>
          ) : null}
        </div>
      ) : detail && shelf ? (
        <div className="mt-4">
          <ItemDetail
            item={detail}
            onBack={() => setDetailId(null)}
            onOpenItem={(i) => {
              setShelf(i.shelf);
              setDetailId(i.id);
            }}
            onReadBook={setReaderItem}
            onReadBible={setBibleItem}
          />
        </div>
      ) : shelf === "study" ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShelf(null)}
            className="font-display inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--accent-word)]"
          >
            ← All shelves
          </button>
          <h3 className="font-display text-2xl font-bold text-[var(--text)]">Study Resources</h3>
          <p className="mt-1 text-base text-[var(--dim)]">
            Collections are keyed by course and rank — new courses land here as their own collections, same cards,
            same reader.
          </p>
          <h4 className="font-display mt-5 text-lg font-bold text-[var(--text)]">
            Corporals Course (EPME4000) — Corporal, USMC
          </h4>
          <div className="mt-3">
            <CplStudyPackSection />
          </div>
          <div className="mt-3 space-y-3">
            {CPL_COURSE_TILE.entries.map((e) => (
              <PackEntryCard
                key={e.id}
                entry={e}
                tileLabel={CPL_COURSE_TILE.label}
                sectionKey="pme"
                onOpenRankSheet={onOpenRankSheet}
              />
            ))}
          </div>
        </div>
      ) : shelf ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShelf(null)}
            className="font-display inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--accent-word)]"
          >
            ← All shelves
          </button>
          <h3 className="font-display text-2xl font-bold text-[var(--text)]">{SHELF_NAME[shelf]}</h3>
          <p className="mt-1 text-base text-[var(--dim)]">
            {LIBRARY_SHELVES.find((s) => s.id === shelf)?.blurb}
          </p>

          {shelfGenres.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by genre">
              <button
                type="button"
                onClick={() => setGenre(null)}
                aria-pressed={genre === null}
                className={`min-h-[44px] rounded-full border px-3 py-1.5 text-sm font-bold ${
                  genre === null ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]" : "border-[var(--border)] text-[var(--text)]"
                }`}
              >
                All
              </button>
              {shelfGenres.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenre(genre === g ? null : g)}
                  aria-pressed={genre === g}
                  className={`min-h-[44px] rounded-full border px-3 py-1.5 text-sm font-bold ${
                    genre === g ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]" : "border-[var(--border)] text-[var(--text)]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          ) : null}
          {shelfConflicts.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filter by conflict">
              {shelfConflicts.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setConflict(conflict === c ? null : c)}
                  aria-pressed={conflict === c}
                  className={`min-h-[44px] rounded-full border px-3 py-1.5 text-sm font-bold ${
                    conflict === c ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]" : "border-[var(--border)] text-[var(--text)]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          ) : null}

          {shelf === "reading" ? (
            READING_COLLECTION_ORDER.map((collName) => {
              const collItems = visibleItems.filter((i) => i.collection === collName);
              if (!collItems.length) return null;
              const sections = [...new Set(collItems.map((i) => plainTags(i)[1]).filter(Boolean))];
              return (
                <div key={collName} className="mt-6">
                  <h4 className="font-display text-lg font-bold text-[var(--text)]">
                    {collName} <span className="text-sm font-semibold text-[var(--dim)]">({collItems.length})</span>
                  </h4>
                  {sections.length > 1 ? (
                    sections.map((sec) => (
                      <div key={sec} className="mt-3">
                        <p className="text-xs font-bold uppercase tracking-widest text-[var(--dim)]">{sec}</p>
                        <div className="mt-2 space-y-3">
                          {collItems
                            .filter((i) => plainTags(i)[1] === sec)
                            .map((item) => (
                              <LibraryCard key={item.id} item={item} onOpen={(i) => setDetailId(i.id)} />
                            ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="mt-2 space-y-3">
                      {collItems.map((item) => (
                        <LibraryCard key={item.id} item={item} onOpen={(i) => setDetailId(i.id)} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="mt-4 space-y-3">
              {visibleItems.map((item) => (
                <LibraryCard key={item.id} item={item} onOpen={(i) => setDetailId(i.id)} />
              ))}
              {visibleItems.length === 0 ? (
                <p className="text-base text-[var(--dim)]">Nothing on this shelf matches the active filter.</p>
              ) : null}
            </div>
          )}
          {shelf === "screen" ? (
            <p className="mt-4 text-sm text-[var(--dim)]">
              A growing core canon, not every military movie ever made. Where-to-watch links open JustWatch, which
              tracks current streaming availability — Battle Book never hard-codes a service, because availability
              changes monthly. Posters © their studios, shown for identification.
            </p>
          ) : null}
          {shelf === "bible" ? (
            <p className="mt-4 text-sm text-[var(--dim)]">
              Opens on the King James Version; all five versions are public domain and switchable inside the reader.
              Licensed versions (NIV, ESV, NLT, NASB) are not carried. Phase 1 uses the same 66-book table of
              contents for every version.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="mt-4">
          <h3 className="font-display text-2xl font-bold text-[var(--text)]">Library</h3>
          <p className="mt-1 text-base text-[var(--dim)]">Seven shelves. One card for everything on them.</p>
          <div className="mt-4 space-y-3">
            {LIBRARY_SHELVES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => openShelf(s.id)}
                aria-label={`Open the ${s.name} shelf`}
                className="block w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-left"
              >
                <span className="font-display text-lg font-bold text-[var(--text)]">{s.name}</span>
                <span className="mt-0.5 block text-sm font-semibold text-[var(--accent-word)]">{counts[s.id]}</span>
                <span className="mt-1 block text-base text-[var(--dim)]">{s.blurb}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {readerItem && readerBook ? (
        <GuideReader
          book={readerBook}
          title={readerItem.title}
          label={SHELF_NAME[readerItem.shelf].toUpperCase()}
          onClose={() => setReaderItem(null)}
        />
      ) : null}
      {bibleItem ? <BibleReader initialVersionId={bibleItem.id} onClose={() => setBibleItem(null)} /> : null}
    </section>
  );
}
