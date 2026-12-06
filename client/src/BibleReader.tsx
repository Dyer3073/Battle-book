// Bible reader — Library Phase 1 (spec §2/§5): the five public-domain
// versions (KJV default, ASV, WEB, Douay-Rheims, YLT) in FULL text.
// The Bible is text, not a scanned book, so it does NOT use the
// page-flip reader: it paginates by book → chapter with a picker, and
// resume = last version + book + chapter, per profile, on-device
// (localStorage key bb-bible:<profileId> — one record holding the
// position for every version).
//
// Texts: eBible.org USFM, parsed to compact JSON
// (assets/bible/<version>.json: {version, books:[{code, name,
// chapters: [[verse, …], …]}]} — verse number is index+1). Each
// version JSON is a Bun file asset (the Flashcards pattern): emitted
// as its own file and FETCHED only when the reader opens that
// version — never parsed at boot. The 66-book canon is the same for
// every version in Phase 1 (Apocrypha out, per the locked decision).
//
import { useEffect, useMemo, useState } from "react";
import { currentProfileId } from "./offlineCore";
import { clearContinue, recordContinue } from "./homeCards";
// bun-types types a .json import as the parsed content; with
// { type: "file" } Bun instead emits the file as an asset and the
// import is its URL string — hence the casts.
import kjvAsset from "./assets/bible/kjv.json" with { type: "file" };
import asvAsset from "./assets/bible/asv.json" with { type: "file" };
import webAsset from "./assets/bible/web.json" with { type: "file" };
import draAsset from "./assets/bible/dra.json" with { type: "file" };
import yltAsset from "./assets/bible/ylt.json" with { type: "file" };

export interface BibleVersionMeta {
  id: string;
  abbr: string;
  name: string;
  url: string;
}

export const BIBLE_VERSIONS: BibleVersionMeta[] = [
  { id: "bible-kjv", abbr: "KJV", name: "King James Version", url: kjvAsset as unknown as string },
  { id: "bible-web", abbr: "WEB", name: "World English Bible", url: webAsset as unknown as string },
  { id: "bible-asv", abbr: "ASV", name: "American Standard Version", url: asvAsset as unknown as string },
  { id: "bible-dra", abbr: "DRA", name: "Douay-Rheims", url: draAsset as unknown as string },
  { id: "bible-ylt", abbr: "YLT", name: "Young's Literal Translation", url: yltAsset as unknown as string },
];

export interface BibleBook {
  code: string;
  name: string;
  chapters: string[][];
}
export interface BibleData {
  version: string;
  books: BibleBook[];
}

interface BiblePos {
  book: number;
  chapter: number;
}
type BibleStore = Record<string, BiblePos>;

function storeKey(): string {
  return `bb-bible:${currentProfileId() ?? "anon"}`;
}
function readStore(): BibleStore {
  try {
    const raw = window.localStorage.getItem(storeKey());
    const parsed = raw ? (JSON.parse(raw) as BibleStore) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
function readPos(versionId: string): BiblePos {
  const p = readStore()[versionId];
  if (p && Number.isFinite(p.book) && Number.isFinite(p.chapter)) return p;
  return { book: 0, chapter: 0 };
}
function storePos(versionId: string, pos: BiblePos): void {
  try {
    const all = readStore();
    all[versionId] = pos;
    window.localStorage.setItem(storeKey(), JSON.stringify(all));
  } catch {
    // Storage full or blocked — the reader still works.
  }
}

const cache = new Map<string, BibleData>();

export function BibleReader({
  initialVersionId,
  onClose,
}: {
  initialVersionId: string;
  onClose: () => void;
}) {
  const [versionId, setVersionId] = useState(initialVersionId);
  const meta = BIBLE_VERSIONS.find((v) => v.id === versionId) ?? BIBLE_VERSIONS[0]!;
  const [data, setData] = useState<BibleData | null>(() => cache.get(meta.id) ?? null);
  const [failed, setFailed] = useState(false);
  const [pos, setPos] = useState<BiblePos>(() => readPos(initialVersionId));

  useEffect(() => {
    let live = true;
    const cached = cache.get(meta.id);
    if (cached) {
      setData(cached);
      setFailed(false);
      return;
    }
    setData(null);
    setFailed(false);
    fetch(meta.url)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<BibleData>;
      })
      .then((d) => {
        cache.set(meta.id, d);
        if (live) setData(d);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [meta]);

  const book = data?.books[Math.min(pos.book, (data?.books.length ?? 1) - 1)];
  const chapter = book?.chapters[Math.min(pos.chapter, (book?.chapters.length ?? 1) - 1)];

  const go = (next: BiblePos) => {
    setPos(next);
    storePos(versionId, next);
    // Calm Home's Continue card (homeCards.ts): a position past
    // Genesis 1 is reading in progress — record the touch; going
    // back to the very start clears it.
    const pid = currentProfileId();
    if (next.book === 0 && next.chapter === 0) {
      clearContinue(pid, "bible", versionId);
    } else {
      const b = data?.books[next.book];
      recordContinue(pid, {
        kind: "bible",
        id: versionId,
        label: `${meta.abbr} — ${b ? b.name : "Bible"}`,
        detail: `Chapter ${next.chapter + 1} — pick up where you left off`,
      });
    }
  };
  const switchVersion = (id: string) => {
    setVersionId(id);
    setPos(readPos(id));
  };

  const prevChapter = () => {
    if (!data || !book) return;
    if (pos.chapter > 0) go({ book: pos.book, chapter: pos.chapter - 1 });
    else if (pos.book > 0) {
      const pb = data.books[pos.book - 1]!;
      go({ book: pos.book - 1, chapter: pb.chapters.length - 1 });
    }
  };
  const nextChapter = () => {
    if (!data || !book) return;
    if (pos.chapter < book.chapters.length - 1) go({ book: pos.book, chapter: pos.chapter + 1 });
    else if (pos.book < data.books.length - 1) go({ book: pos.book + 1, chapter: 0 });
  };

  const bookOptions = useMemo(() => data?.books.map((b, i) => ({ i, name: b.name, chapters: b.chapters.length })) ?? [], [data]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]" role="dialog" aria-modal="true" aria-label={`Bible reader — ${meta.name}`}>
      <header className="border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold tracking-widest text-[var(--dim)]">BIBLE · PUBLIC DOMAIN</p>
            <h3 className="font-display truncate text-base font-bold text-[var(--text)]">{meta.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close the Bible reader"
            className="font-display inline-flex min-h-[44px] shrink-0 items-center rounded-[var(--radius)] bg-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-text)]"
          >
            Done
          </button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="bible-version">Version</label>
          <select
            id="bible-version"
            value={versionId}
            onChange={(e) => switchVersion(e.target.value)}
            className="min-h-[44px] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm font-bold text-[var(--text)]"
          >
            {BIBLE_VERSIONS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.abbr} — {v.name}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="bible-book">Book</label>
          <select
            id="bible-book"
            value={pos.book}
            disabled={!data}
            onChange={(e) => go({ book: Number(e.target.value), chapter: 0 })}
            className="min-h-[44px] max-w-[46%] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm font-bold text-[var(--text)]"
          >
            {bookOptions.map((b) => (
              <option key={b.i} value={b.i}>
                {b.name}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="bible-chapter">Chapter</label>
          <select
            id="bible-chapter"
            value={pos.chapter}
            disabled={!data || !book}
            onChange={(e) => go({ book: pos.book, chapter: Number(e.target.value) })}
            className="min-h-[44px] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm font-bold text-[var(--text)]"
          >
            {(book?.chapters ?? []).map((_, i) => (
              <option key={i} value={i}>
                Chapter {i + 1}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[820px] px-4 py-4">
          {failed ? (
            <p className="text-base text-[var(--text)]" role="alert">
              This version couldn&apos;t be loaded. Check your connection and try again.
            </p>
          ) : !data || !book || !chapter ? (
            <p className="text-base text-[var(--dim)]" role="status">
              Loading {meta.name}…
            </p>
          ) : (
            <>
              <h4 className="font-display text-xl font-bold text-[var(--text)]">
                {book.name} {pos.chapter + 1}
              </h4>
              <div className="mt-3 space-y-3 text-[17px] leading-relaxed text-[var(--text)]">
                {chapter.map((verse, i) => (
                  <p key={i}>
                    <sup className="mr-1 font-bold text-[var(--accent-word)]">{i + 1}</sup>
                    {verse}
                  </p>
                ))}
              </div>
              <p className="mt-4 text-xs text-[var(--dim)]">
                {meta.name} — public-domain text via eBible.org. Your place is kept on this device, per version.
              </p>
            </>
          )}
        </div>
      </div>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2">
        <div className="mx-auto flex w-full max-w-[820px] items-center gap-2">
          <button
            type="button"
            onClick={prevChapter}
            disabled={!data || (pos.book === 0 && pos.chapter === 0)}
            aria-label="Previous chapter"
            className="font-display inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-word)] disabled:opacity-40"
          >
            ← Prev chapter
          </button>
          <p className="font-display min-w-0 flex-1 truncate text-center text-sm font-bold text-[var(--text)]" aria-live="polite">
            {book ? `${book.name} ${pos.chapter + 1} of ${book.chapters.length}` : meta.abbr}
          </p>
          <button
            type="button"
            onClick={nextChapter}
            disabled={!data || !book || (pos.book >= (data?.books.length ?? 1) - 1 && pos.chapter >= book.chapters.length - 1)}
            aria-label="Next chapter"
            className="font-display inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-word)] disabled:opacity-40"
          >
            Next chapter →
          </button>
        </div>
      </footer>
    </div>
  );
}
