// Corporals Course Study Library — the EPME4000 study pack:
// flashcards and study questions, rendered inside the Study
// Library tile (SevenSections renders <CplStudyPackSection> at the
// top of the tile, above the guide entries).
//
// Content: the pack built Dec 5, 2026 from the course's OWN
// material — the nineteen student guides and three workbooks
// Christian supplied (~/workspace/pme-study/epme4000/): 411
// flashcards (learning outcomes, definitions, tables, lists, and
// the guides' own worksheet/discussion material reworked as Q&A)
// and the same 411 items as per-guide study-question chapters.
// The data ships as ONE generated JSON asset
// (~/workspace/cpl-build/gen-study-pack.py derives it from the
// pack's flashcards.json + study-questions.md and cross-validates
// the two against each other). It is imported here as a Bun file
// asset — the guideFiles.ts pattern — so it is emitted as its own
// file under dist/assets and FETCHED only when the tile opens:
// never parsed at boot, never inlined into the main bundle.
//
// Know / still-learning marks are per profile, on-device, in
// localStorage — the GuideReader resume pattern: key
// bb-flash-known:<profileId>:<guide code>, the value a JSON array
// of card ids. Marks belong to the card's own guide, so a card
// marked known in its guide deck reads known in the full-course
// deck too.

import { useEffect, useMemo, useState } from "react";
import { currentProfileId } from "./offlineCore";
import { CPL_COURSE_TILE } from "./cplcourse";
import { clearContinue, recordContinue } from "./homeCards";
// bun-types types a .json import as the parsed content; with
// { type: "file" } Bun instead emits the file as an asset and the
// import is its URL string — hence the cast.
import studyPackAsset from "./assets/epme4000/study-pack.json" with { type: "file" };

const STUDY_PACK_URL: string = studyPackAsset as unknown as string;

export interface FlashCard {
  id: string;
  guide: string;
  topic: string;
  front: string;
  back: string;
  source: string;
}

export interface StudyQuestion {
  q: string;
  a: string;
}

export interface StudyChapter {
  guide: string;
  title: string;
  outcome: string;
  questions: StudyQuestion[];
}

export interface StudyPackData {
  cards: FlashCard[];
  chapters: StudyChapter[];
}

export interface FlashDeck {
  /** "ALL" for the full-course deck, else the guide code. */
  key: string;
  /** The guide code, or null for the full-course deck. */
  guide: string | null;
  label: string;
  cards: FlashCard[];
}

export const ALL_DECK_KEY = "ALL";

/** Decks in study order: the full course first, then one deck per
 * guide in the study book's chapter order. */
export function buildDecks(data: StudyPackData): FlashDeck[] {
  const decks: FlashDeck[] = [
    {
      key: ALL_DECK_KEY,
      guide: null,
      label: `Full course — all ${data.cards.length} cards`,
      cards: data.cards,
    },
  ];
  for (const ch of data.chapters) {
    decks.push({
      key: ch.guide,
      guide: ch.guide,
      label: `${ch.guide} — ${ch.title}`,
      cards: data.cards.filter((c) => c.guide === ch.guide),
    });
  }
  return decks;
}

/** localStorage key for one profile's known-card ids in one guide. */
export function flashKnownKey(profileId: number | null, guide: string): string {
  return `bb-flash-known:${profileId ?? "anon"}:${guide}`;
}

/** Parse a stored known-ids value, keeping only ids that still
 * exist in the guide's deck; anything missing or garbled reads as
 * "nothing known yet". */
export function parseKnownIds(raw: string | null, valid: ReadonlySet<string>): Set<string> {
  if (!raw) return new Set();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((x): x is string => typeof x === "string" && valid.has(x)));
  } catch {
    return new Set();
  }
}

/** Return a new set with the card's mark applied. */
export function markCard(ids: ReadonlySet<string>, cardId: string, known: boolean): Set<string> {
  const next = new Set(ids);
  if (known) next.add(cardId);
  else next.delete(cardId);
  return next;
}

/** Fisher–Yates shuffle on a copy; the random source is injected
 * so probes can run it deterministically. */
export function shuffledCards(cards: readonly FlashCard[], rand: () => number): FlashCard[] {
  const out = [...cards];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rand() * (i + 1)));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** How many of a deck's cards are marked known. Marks live per
 * guide, so the full-course deck sums across guides. */
export function deckKnownCount(
  deck: FlashDeck,
  knownByGuide: Readonly<Record<string, ReadonlySet<string>>>,
): number {
  let n = 0;
  for (const c of deck.cards) if (knownByGuide[c.guide]?.has(c.id)) n++;
  return n;
}

function readKnownByGuide(data: StudyPackData): Record<string, Set<string>> {
  const out: Record<string, Set<string>> = {};
  const profileId = currentProfileId();
  for (const ch of data.chapters) {
    const valid = new Set(data.cards.filter((c) => c.guide === ch.guide).map((c) => c.id));
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(flashKnownKey(profileId, ch.guide));
    } catch {
      raw = null;
    }
    out[ch.guide] = parseKnownIds(raw, valid);
  }
  return out;
}

function storeKnown(guide: string, ids: ReadonlySet<string>): void {
  try {
    window.localStorage.setItem(flashKnownKey(currentProfileId(), guide), JSON.stringify([...ids]));
  } catch {
    // Storage full or blocked — the marks still hold for this visit.
  }
}

// One fetch per app session: the pack is ~370 KB of JSON, fetched
// when the Study Library tile first opens and cached here.
let packPromise: Promise<StudyPackData> | null = null;
function loadStudyPack(): Promise<StudyPackData> {
  if (!packPromise) {
    packPromise = fetch(STUDY_PACK_URL).then((r) => {
      if (!r.ok) throw new Error(`study pack fetch failed: ${r.status}`);
      return r.json() as Promise<StudyPackData>;
    });
    // A failed load may be retried on the next tile open.
    packPromise.catch(() => {
      packPromise = null;
    });
  }
  return packPromise;
}

const selectCls =
  "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const toolBtn =
  "font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--text)]";
const toolBtnOn =
  "font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-word)]";

function FlashcardsMode({
  data,
  knownByGuide,
  onMark,
  onResetDeck,
}: {
  data: StudyPackData;
  knownByGuide: Record<string, Set<string>>;
  onMark: (card: FlashCard, known: boolean) => void;
  onResetDeck: (deck: FlashDeck) => void;
}) {
  const decks = useMemo(() => buildDecks(data), [data]);
  const [deckKey, setDeckKey] = useState<string>(ALL_DECK_KEY);
  const [shuffleOn, setShuffleOn] = useState(false);
  const [order, setOrder] = useState<FlashCard[]>(() => data.cards);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = decks.find((d) => d.key === deckKey) ?? decks[0]!;

  // Rebuild the working order whenever the deck or the shuffle
  // toggle changes; a fresh deck always starts at its first card.
  useEffect(() => {
    setOrder(shuffleOn ? shuffledCards(deck.cards, Math.random) : [...deck.cards]);
    setPos(0);
    setFlipped(false);
  }, [deck, shuffleOn]);

  const card = order[pos];
  const knownCount = deckKnownCount(deck, knownByGuide);
  const cardKnown = card ? (knownByGuide[card.guide]?.has(card.id) ?? false) : false;

  const go = (delta: number) => {
    if (order.length === 0) return;
    setPos((p) => (p + delta + order.length) % order.length);
    setFlipped(false);
  };

  const mark = (known: boolean) => {
    if (!card) return;
    onMark(card, known);
    go(1);
  };

  return (
    <div>
      <label htmlFor="cpl-flash-deck" className="text-sm font-bold text-[var(--text)]">
        Deck
      </label>
      <select
        id="cpl-flash-deck"
        aria-label="Choose a flashcard deck"
        value={deck.key}
        onChange={(e) => setDeckKey(e.target.value)}
        className={`${selectCls} mt-1`}
      >
        {decks.map((d) => (
          <option key={d.key} value={d.key}>
            {d.label} · {d.cards.length} cards · {deckKnownCount(d, knownByGuide)} known
          </option>
        ))}
      </select>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="text-sm font-semibold text-[var(--text)]" role="status">
          Known in this deck: {knownCount} of {deck.cards.length}
        </p>
        <button
          type="button"
          onClick={() => onResetDeck(deck)}
          className="text-sm font-semibold text-[var(--dim)] underline"
        >
          Reset this deck&apos;s marks
        </button>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface2)]"
        role="progressbar"
        aria-valuenow={knownCount}
        aria-valuemin={0}
        aria-valuemax={deck.cards.length}
        aria-label={`Known cards in this deck: ${knownCount} of ${deck.cards.length}`}
      >
        <div
          className="h-full bg-[var(--accent)]"
          style={{ width: deck.cards.length ? `${(knownCount / deck.cards.length) * 100}%` : "0%" }}
        />
      </div>

      {card ? (
        <>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? `Answer shown for card ${pos + 1}. Tap to see the question again` : `Question ${pos + 1}. Tap to flip and see the answer`}
            className="mt-3 block w-full rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] p-4 text-left"
          >
            <p className="text-xs font-bold tracking-widest text-[var(--dim)]">
              {card.guide} · {card.topic.toUpperCase()}
              {cardKnown ? " · ✓ MARKED KNOWN" : ""}
            </p>
            <p className="mt-2 text-lg font-semibold text-[var(--text)]">{flipped ? card.back : card.front}</p>
            {flipped ? <p className="mt-3 text-xs text-[var(--dim)]">Source: {card.source}</p> : null}
            <p className="mt-3 text-xs font-semibold text-[var(--accent-word)]">
              {flipped ? "Tap to see the question again" : "Tap to flip — see the answer"}
            </p>
          </button>
          <p className="mt-2 text-center text-sm font-semibold text-[var(--text)]" role="status">
            Card {pos + 1} of {order.length}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => go(-1)} className={toolBtn} aria-label="Previous card">
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setShuffleOn((s) => !s)}
              aria-pressed={shuffleOn}
              className={shuffleOn ? toolBtnOn : toolBtn}
              aria-label={shuffleOn ? "Shuffle is on — tap for guide order" : "Shuffle this deck"}
            >
              Shuffle {shuffleOn ? "on" : "off"}
            </button>
            <button type="button" onClick={() => go(1)} className={toolBtn} aria-label="Next card">
              Next →
            </button>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => mark(false)}
              className={toolBtn}
              aria-label="Mark this card still learning and move on"
            >
              Still learning
            </button>
            <button
              type="button"
              onClick={() => mark(true)}
              className="font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-text)]"
              aria-label="Mark this card known and move on"
            >
              Know it ✓
            </button>
          </div>
        </>
      ) : (
        <p className="mt-3 text-base text-[var(--dim)]">This deck has no cards.</p>
      )}
    </div>
  );
}

function StudyQuestionsMode({ data }: { data: StudyPackData }) {
  const [chapterGuide, setChapterGuide] = useState<string>(data.chapters[0]?.guide ?? "");
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set());
  const chapter = data.chapters.find((c) => c.guide === chapterGuide) ?? data.chapters[0];

  if (!chapter) return <p className="text-base text-[var(--dim)]">No study chapters loaded.</p>;

  const toggle = (i: number) => {
    setRevealed((r) => {
      const next = new Set(r);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <div>
      <label htmlFor="cpl-sq-chapter" className="text-sm font-bold text-[var(--text)]">
        Guide chapter
      </label>
      <select
        id="cpl-sq-chapter"
        aria-label="Choose a study questions chapter"
        value={chapter.guide}
        onChange={(e) => {
          setChapterGuide(e.target.value);
          setRevealed(new Set());
        }}
        className={`${selectCls} mt-1`}
      >
        {data.chapters.map((c) => (
          <option key={c.guide} value={c.guide}>
            {c.guide} — {c.title} · {c.questions.length} questions
          </option>
        ))}
      </select>
      <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] p-3">
        <p className="text-xs font-bold tracking-widest text-[var(--dim)]">LEARNING OUTCOME</p>
        <p className="mt-1 text-base font-semibold text-[var(--text)]">{chapter.outcome}</p>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setRevealed(new Set(chapter.questions.map((_, i) => i)))}
          className="text-sm font-semibold text-[var(--accent-word)] underline"
        >
          Show all answers
        </button>
        <button
          type="button"
          onClick={() => setRevealed(new Set())}
          className="text-sm font-semibold text-[var(--accent-word)] underline"
        >
          Hide all answers
        </button>
      </div>
      <ol className="mt-2 space-y-3">
        {chapter.questions.map((qa, i) => {
          const open = revealed.has(i);
          return (
            <li key={`${chapter.guide}-${i}`} className="rounded-[var(--radius)] border border-[var(--border)] p-3">
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={open}
                aria-label={`Question ${i + 1}: ${open ? "hide" : "show"} the answer`}
                className="block w-full text-left"
              >
                <span className="text-base font-semibold text-[var(--text)]">
                  {i + 1}. {qa.q}
                </span>
                <span className="mt-1 block text-xs font-semibold text-[var(--accent-word)]">
                  {open ? "Hide answer" : "Show answer"}
                </span>
              </button>
              {open ? (
                <p className="mt-2 rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-base text-[var(--text)]">
                  <span className="font-bold">Answer: </span>
                  {qa.a}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The study pack panel at the top of the Corporals Course Study
 * Library tile: mode toggle, then flashcards or study questions. */
export function CplStudyPackSection() {
  const [data, setData] = useState<StudyPackData | null>(null);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<"cards" | "questions">("cards");
  const [knownByGuide, setKnownByGuide] = useState<Record<string, Set<string>>>({});

  useEffect(() => {
    let alive = true;
    loadStudyPack()
      .then((pack) => {
        if (!alive) return;
        setData(pack);
        setKnownByGuide(readKnownByGuide(pack));
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const onMark = (card: FlashCard, known: boolean) => {
    setKnownByGuide((prev) => {
      const next = { ...prev, [card.guide]: markCard(prev[card.guide] ?? new Set(), card.id, known) };
      storeKnown(card.guide, next[card.guide]!);
      return next;
    });
    // Calm Home's Continue card (homeCards.ts): a deck with some
    // cards known and some still to go is in progress — record the
    // touch; a finished deck (or one reset to zero) drops off.
    if (data) {
      const pid = currentProfileId();
      const nextIds = markCard(knownByGuide[card.guide] ?? new Set(), card.id, known);
      const deck = buildDecks(data).find((d) => d.guide === card.guide);
      const total = deck?.cards.length ?? 0;
      if (nextIds.size > 0 && total > 0 && nextIds.size < total) {
        const ch = data.chapters.find((c) => c.guide === card.guide);
        recordContinue(pid, {
          kind: "deck",
          id: card.guide,
          label: `Flashcards — ${ch ? ch.title : card.guide}`,
          detail: `${nextIds.size} of ${total} cards marked known — the deck is waiting`,
          anchor: CPL_COURSE_TILE.label,
        });
      } else {
        clearContinue(pid, "deck", card.guide);
      }
    }
  };

  const onResetDeck = (deck: FlashDeck) => {
    setKnownByGuide((prev) => {
      const next = { ...prev };
      const guides = deck.guide ? [deck.guide] : Object.keys(prev);
      for (const g of guides) {
        next[g] = new Set();
        storeKnown(g, next[g]);
      }
      return next;
    });
    // A reset deck is no longer in progress (Calm Home Continue).
    const pid = currentProfileId();
    for (const g of deck.guide ? [deck.guide] : Object.keys(knownByGuide)) {
      clearContinue(pid, "deck", g);
    }
  };

  return (
    <section aria-label="EPME4000 study pack — flashcards and study questions" className="mb-3">
      <article className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-xs font-bold tracking-widest text-[var(--dim)]">CORPORALS COURSE STUDY LIBRARY</p>
        <h4 className="font-display mt-0.5 text-lg font-bold text-[var(--text)]">
          Flashcards &amp; Study Questions — the EPME4000 study pack
        </h4>
        <p className="mt-2 text-sm text-[var(--text)]">
          Study material built from the course content, so the material itself can be drilled — these are not the
          MarineNet EPME4000 test questions, and nothing here claims to be. Every card and question is drawn from the
          guides&apos; and workbooks&apos; own text: learning outcomes, definitions, tables, and lists.
        </p>
        {failed ? (
          <p className="mt-3 text-base text-[var(--text)]" role="alert">
            The study pack could not be loaded on this device. The guides and workbooks in this tile still work —
            leave and reopen the tile to try the pack again.
          </p>
        ) : !data ? (
          <p className="mt-3 text-base text-[var(--dim)]" role="status">
            Loading the study pack…
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm font-semibold text-[var(--accent-word)]">
              {data.cards.length} flashcards in {data.chapters.length + 1} decks (the full course plus one per
              guide) · {data.chapters.reduce((n, c) => n + c.questions.length, 0)} study questions
            </p>
            <div className="mt-3 flex gap-2" role="group" aria-label="Study pack mode">
              <button
                type="button"
                aria-pressed={mode === "cards"}
                onClick={() => setMode("cards")}
                className={`min-h-11 rounded-[var(--radius)] border-2 px-5 py-2 text-sm font-bold ${
                  mode === "cards"
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                Flashcards
              </button>
              <button
                type="button"
                aria-pressed={mode === "questions"}
                onClick={() => setMode("questions")}
                className={`min-h-11 rounded-[var(--radius)] border-2 px-5 py-2 text-sm font-bold ${
                  mode === "questions"
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                Study Questions
              </button>
            </div>
            <div className="mt-4">
              {mode === "cards" ? (
                <FlashcardsMode data={data} knownByGuide={knownByGuide} onMark={onMark} onResetDeck={onResetDeck} />
              ) : (
                <StudyQuestionsMode data={data} />
              )}
            </div>
          </>
        )}
      </article>
    </section>
  );
}
