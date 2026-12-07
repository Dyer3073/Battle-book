// Corporals Course digital study book — the flip-through reader.
//
// GuideEntryActions renders on a Study Library card (SevenSections
// PackEntryCard) whenever the entry has a book in guideFiles.ts: a
// "Read the guide" door into the reader plus a "Save the PDF" download
// of the book's ORIGINAL file. The reader shows the guide's own pages
// (150-DPI WebP renders of the supplied PDFs), one at a time, with
// previous/next buttons, tap-the-edge paging, swipe, arrow keys, a
// page slider, and a "Page X of Y" indicator.
//
// Where you left off is remembered per guide, per profile, in
// localStorage (the app's on-device pattern — the same store the
// offline snapshots use): key bb-guide-page:<profileId>:<entryId>.
// Nothing about the book assets touches the boot path: the page
// images and PDFs are emitted files the browser fetches only when a
// page is shown or the Save link is tapped.

import { useCallback, useEffect, useRef, useState } from "react";
import { GUIDE_BOOKS, type GuideBook } from "./guideFiles";
import { currentProfileId } from "./offlineCore";
import { clearContinue, recordContinue } from "./homeCards";

/** localStorage key for one profile's saved page in one book. */
export function guidePageKey(profileId: number | null, entryId: string): string {
  return `bb-guide-page:${profileId ?? "anon"}:${entryId}`;
}

/** Parse a stored page value into a valid 1-based page, defaulting to
 * the first page on anything missing, stale, or out of range. */
export function parseSavedPage(raw: string | null, pageCount: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(Math.floor(n), Math.max(1, pageCount));
}

function readSavedPage(book: GuideBook): number {
  try {
    return parseSavedPage(
      window.localStorage.getItem(guidePageKey(currentProfileId(), book.entryId)),
      book.pageCount,
    );
  } catch {
    return 1;
  }
}

function storePage(book: GuideBook, page: number): void {
  try {
    window.localStorage.setItem(guidePageKey(currentProfileId(), book.entryId), String(page));
  } catch {
    // Storage full or blocked — the reader still works, it just
    // won't resume next time.
  }
}

function formatBytes(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

const doorBtn =
  "font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-word)]";
const saveLink =
  "font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--text)]";

/** The Read / Save actions a Study Library card shows for its book. */
export function GuideEntryActions({ entryId, entryName }: { entryId: string; entryName: string }) {
  const book = GUIDE_BOOKS[entryId];
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<number>(() => (book ? readSavedPage(book) : 1));
  if (!book) return null;
  const noun = entryId.startsWith("cpl-wb-") ? "workbook" : "guide";
  return (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Read ${entryName} in the study book reader`}
          className={doorBtn}
        >
          {saved > 1
            ? `Read the ${noun} — continue on page ${saved} of ${book.pageCount} →`
            : `Read the ${noun} — ${book.pageCount} pages →`}
        </button>
        <a href={book.pdf} download={book.fileName} className={saveLink} aria-label={`Save the original PDF of ${entryName}`}>
          Save the PDF ({formatBytes(book.pdfBytes)})
        </a>
      </div>
      <p className="mt-1.5 text-xs text-[var(--dim)]">
        The book&apos;s own pages, in a flip-through reader that remembers where you left off. Save downloads the
        original {book.code} file.
      </p>
      {open ? (
        <GuideReader
          book={book}
          title={entryName}
          onClose={() => {
            setOpen(false);
            setSaved(readSavedPage(book));
          }}
        />
      ) : null}
    </>
  );
}

export function GuideReader({
  book,
  title,
  onClose,
  label = "STUDY BOOK",
}: {
  book: GuideBook;
  title: string;
  onClose: () => void;
  /** Eyebrow label next to the book code (Library books pass their shelf name). */
  label?: string;
}) {
  const [page, setPage] = useState<number>(() => readSavedPage(book));
  const [loaded, setLoaded] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(1, next), book.pageCount);
      setPage(clamped);
      storePage(book, clamped);
      // Calm Home's Continue card (homeCards.ts): a book past its
      // first page and short of its last is "in progress" — record
      // the touch so Home can offer it; the last page finishes it.
      const pid = currentProfileId();
      if (clamped >= book.pageCount) {
        clearContinue(pid, "book", book.entryId);
      } else if (clamped > 1) {
        recordContinue(pid, {
          kind: "book",
          id: book.entryId,
          label: title,
          detail: `Page ${clamped} of ${book.pageCount}`,
        });
      }
    },
    [book, title],
  );

  // Arrow keys page; Escape closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(page + 1);
      else if (e.key === "ArrowLeft") go(page - 1);
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, page, onClose]);

  // Preload the next page so flipping feels instant.
  useEffect(() => {
    setLoaded(false);
    const next = book.pages[page]; // pages[page] is the NEXT page (0-based)
    if (next) {
      const img = new Image();
      img.src = next;
    }
  }, [book, page]);

  const src = book.pages[page - 1];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]"
      role="dialog"
      aria-modal="true"
      aria-label={`Study book reader — ${title}`}
    >
      <header className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold tracking-widest text-[var(--dim)]">{book.code} · {label}</p>
          <h3 className="font-display truncate text-base font-bold text-[var(--text)]">{title}</h3>
        </div>
        <a
          href={book.pdf}
          download={book.fileName}
          className="font-display inline-flex min-h-[44px] shrink-0 items-center rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--text)]"
          aria-label={`Save the original PDF of ${title}`}
        >
          Save PDF
        </a>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the reader"
          className="font-display inline-flex min-h-[44px] shrink-0 items-center rounded-[var(--radius)] bg-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-text)]"
        >
          Done
        </button>
      </header>

      <div
        className="relative flex-1 overflow-y-auto"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          touchX.current = null;
          if (start == null) return;
          const end = e.changedTouches[0]?.clientX ?? start;
          const dx = end - start;
          if (dx <= -48) go(page + 1);
          else if (dx >= 48) go(page - 1);
        }}
      >
        <div className="mx-auto w-full max-w-[820px] px-2 py-3">
          <div className="relative">
            <img
              key={src}
              src={src}
              alt={`${title} — page ${page} of ${book.pageCount}`}
              className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-white shadow"
              style={{ opacity: loaded ? 1 : 0.35, transition: "opacity 150ms ease" }}
              onLoad={() => setLoaded(true)}
              draggable={false}
            />
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => go(page - 1)}
              className="absolute inset-y-0 left-0 w-1/4 cursor-w-resize disabled:cursor-default"
            />
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= book.pageCount}
              onClick={() => go(page + 1)}
              className="absolute inset-y-0 right-0 w-1/4 cursor-e-resize disabled:cursor-default"
            />
          </div>
          {!loaded ? (
            <p className="mt-2 text-center text-sm text-[var(--dim)]" role="status">
              Loading page {page}…
            </p>
          ) : null}
        </div>
      </div>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2">
        <div className="mx-auto flex w-full max-w-[820px] items-center gap-2">
          <button
            type="button"
            onClick={() => go(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className="font-display inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-word)] disabled:opacity-40"
          >
            ← Prev
          </button>
          <p className="font-display shrink-0 text-sm font-bold text-[var(--text)]" aria-live="polite">
            Page {page} of {book.pageCount}
          </p>
          <input
            type="range"
            min={1}
            max={book.pageCount}
            value={page}
            onChange={(e) => go(Number(e.target.value))}
            aria-label={`Go to page (currently page ${page} of ${book.pageCount})`}
            className="min-w-0 flex-1 accent-[var(--accent)]"
          />
          <button
            type="button"
            onClick={() => go(page + 1)}
            disabled={page >= book.pageCount}
            aria-label="Next page"
            className="font-display inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-word)] disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      </footer>
    </div>
  );
}
