// Battle Book Language Lab — Phase 2 lessons (Dec 5, 2026).
//
// Rendered inside a language's Library detail (LibraryView) once
// the member has picked a level with the Phase 1 picker; the
// picked level drives which deck / quiz / review set shows, and
// switching level swaps the content (LibraryView keys this
// component by language + level, so each level mounts fresh).
//
// Three modes, deliberately the Corporals Course study pack's
// interaction model (Flashcards.tsx): tap-to-flip cards with
// shuffle, a "Card X of Y" marker, a known-progress bar, and
// Know it / Still learning marks — here the marks live per
// profile / language / level (languageData.ts), "Still learning"
// feeds the Review deck, and "Know it" clears the mark. The quiz
// is 8 multiple-choice questions drawn from the same deck's
// vocabulary, with immediate right/wrong feedback, a score at
// the end, and a retake that reshuffles; the last score is kept
// per profile / language / level.
//
// The listen button speaks the card's front with the device's
// own speechSynthesis in the language's voice (es / ja-JP /
// ko-KR / ar-SA) — no recorded audio, no network. When the
// device reports no voices at all, the button simply isn't
// rendered.

import { useEffect, useMemo, useState } from "react";
import {
  LANGUAGE_CONTENT,
  LANG_LEVEL_LABEL,
  markLangCard,
  readLangProgress,
  readLangQuizResult,
  resolveQuiz,
  shuffled,
  storeLangProgress,
  storeLangQuizResult,
  type LangCard,
  type LangLevelId,
  type LangLevelPack,
  type LangProgress,
  type LangQuizQuestion,
  type LanguageContent,
} from "./languageData";

const toolBtn =
  "font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--text)]";
const toolBtnOn =
  "font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-word)]";
const accentBtn =
  "font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-text)]";

/** True once the device reports at least one speech voice.
 * Voices often arrive asynchronously (voiceschanged), so this
 * listens until they show up; speechSynthesis missing entirely
 * leaves it false and the listen button never renders. */
function useSpeechAvailable(): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const check = () => {
      try {
        if (synth.getVoices().length > 0) setAvailable(true);
      } catch {
        // Leave unavailable — the button stays hidden.
      }
    };
    check();
    synth.addEventListener?.("voiceschanged", check);
    return () => synth.removeEventListener?.("voiceschanged", check);
  }, []);
  return available;
}

function speakPhrase(content: LanguageContent, text: string): void {
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = content.speechLang;
    const prefix = content.speechLang.split("-")[0]!.toLowerCase();
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (voice) utter.voice = voice;
    synth.speak(utter);
  } catch {
    // Speech failed silently — the card still reads fine.
  }
}

function ListenButton({ content, card }: { content: LanguageContent; card: LangCard }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speakPhrase(content, card.front);
      }}
      aria-label={`Listen to “${card.back}” in ${content.name}`}
      className={toolBtn}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9.4 9.4 0 0 1 0 13" />
      </svg>
      Listen
    </button>
  );
}

/** One deck of cards (the full deck, or the Review still-learning
 * set) with the study-pack interaction: flip, shuffle, marks. */
function CardDeck({
  content,
  cards,
  progress,
  onMark,
  emptyText,
  speechAvailable,
  advanceOnMark,
}: {
  content: LanguageContent;
  cards: LangCard[];
  progress: LangProgress;
  onMark: (card: LangCard, known: boolean) => void;
  emptyText: string;
  speechAvailable: boolean;
  /** True in the full deck (marking never removes the card, so
   * advance). False in Review: marking "Know it" removes the
   * card, and the next one slides into its place on its own. */
  advanceOnMark: boolean;
}) {
  const [shuffleOn, setShuffleOn] = useState(false);
  const [order, setOrder] = useState<LangCard[]>(() => cards);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // The deck's membership can change under us (Review loses a
  // card the moment it is marked known) — rebuild the order when
  // the id set changes, and reshuffle in place on the toggle.
  const idSignature = cards.map((c) => c.id).join(",");
  useEffect(() => {
    setOrder((prev) => {
      const byId = new Map(cards.map((c) => [c.id, c]));
      const kept = prev.filter((c) => byId.has(c.id));
      const keptIds = new Set(kept.map((c) => c.id));
      const added = cards.filter((c) => !keptIds.has(c.id));
      const next = [...kept, ...added];
      return shuffleOn ? shuffled(next, Math.random) : next;
    });
    setPos((p) => Math.min(p, Math.max(0, cards.length - 1)));
    setFlipped(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idSignature]);

  useEffect(() => {
    setOrder((prev) => (shuffleOn ? shuffled(prev, Math.random) : [...cards]));
    setPos(0);
    setFlipped(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffleOn]);

  const card = order[pos];
  const cardKnown = card ? progress.known.has(card.id) : false;
  const cardStill = card ? progress.still.has(card.id) : false;

  const go = (delta: number) => {
    if (order.length === 0) return;
    setPos((p) => (p + delta + order.length) % order.length);
    setFlipped(false);
  };

  const mark = (known: boolean) => {
    if (!card) return;
    onMark(card, known);
    if (advanceOnMark) go(1);
  };

  if (!card) {
    return <p className="mt-3 text-base text-[var(--dim)]">{emptyText}</p>;
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={
          flipped
            ? `Meaning shown for card ${pos + 1}. Tap to see the phrase again`
            : `Phrase ${pos + 1} in ${content.name}. Tap to flip and see the meaning`
        }
        className="mt-3 block w-full rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] p-4 text-left"
      >
        <p className="text-xs font-bold tracking-widest text-[var(--dim)]">
          {content.name.toUpperCase()}
          {cardKnown ? " · ✓ MARKED KNOWN" : cardStill ? " · STILL LEARNING" : ""}
        </p>
        {flipped ? (
          <>
            <p className="mt-2 text-lg font-semibold text-[var(--text)]">{card.back}</p>
            {card.roman ? <p className="mt-1 text-base text-[var(--dim)]">{card.roman}</p> : null}
            {card.note ? <p className="mt-2 text-sm text-[var(--dim)]">{card.note}</p> : null}
          </>
        ) : (
          <>
            <p
              className="mt-2 text-2xl font-semibold leading-snug text-[var(--text)]"
              dir={content.rtl ? "rtl" : undefined}
              lang={content.speechLang}
            >
              {card.front}
            </p>
            {card.roman ? (
              <p className="mt-1 text-sm text-[var(--dim)]">Tap the card to see the meaning — the saying of it is on the back.</p>
            ) : null}
          </>
        )}
        <p className="mt-3 text-xs font-semibold text-[var(--accent-word)]">
          {flipped ? "Tap to see the phrase again" : "Tap to flip — see the meaning"}
        </p>
      </button>
      <p className="mt-2 text-center text-sm font-semibold text-[var(--text)]" role="status">
        Card {pos + 1} of {order.length}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => go(-1)} className={toolBtn} aria-label="Previous card">
          ← Back
        </button>
        {speechAvailable ? <ListenButton content={content} card={card} /> : null}
        <button
          type="button"
          onClick={() => setShuffleOn((s) => !s)}
          aria-pressed={shuffleOn}
          className={shuffleOn ? toolBtnOn : toolBtn}
          aria-label={shuffleOn ? "Shuffle is on — tap for deck order" : "Shuffle this deck"}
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
          className={accentBtn}
          aria-label="Mark this card known and move on"
        >
          Know it ✓
        </button>
      </div>
    </div>
  );
}

function QuizMode({
  content,
  level,
  pack,
  speechAvailable,
}: {
  content: LanguageContent;
  level: LangLevelId;
  pack: LangLevelPack;
  speechAvailable: boolean;
}) {
  const [run, setRun] = useState(0);
  const questions = useMemo(() => resolveQuiz(pack, Math.random), [pack, run]);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [last, setLast] = useState(() => readLangQuizResult(content.itemId, level));
  const [done, setDone] = useState(false);

  useEffect(() => {
    setPos(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }, [run]);

  const question: LangQuizQuestion | undefined = questions[pos];
  const promptCard = question ? pack.cards.find((c) => c.id === question.cardId) : undefined;

  const pick = (i: number) => {
    if (picked !== null || !question) return;
    setPicked(i);
    if (i === question.answerIndex) setScore((s) => s + 1);
  };

  const next = () => {
    if (!question) return;
    if (pos + 1 >= questions.length) {
      const finalScore = score;
      storeLangQuizResult(content.itemId, level, { score: finalScore, total: questions.length, at: Date.now() });
      setLast({ score: finalScore, total: questions.length, at: Date.now() });
      setDone(true);
    } else {
      setPos(pos + 1);
      setPicked(null);
    }
  };

  if (done) {
    return (
      <div className="mt-3">
        <p className="text-lg font-semibold text-[var(--text)]" role="status">
          Quiz complete — you scored {score} of {questions.length}.
        </p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {score === questions.length
            ? "A clean run. If the deck feels easy, your level picker may be ready to move up."
            : "Every miss is a card in this level's deck — a pass through the flashcards, then retake."}
        </p>
        <button type="button" onClick={() => setRun((r) => r + 1)} className={`${accentBtn} mt-3`}>
          Retake the quiz (reshuffled)
        </button>
      </div>
    );
  }

  if (!question) {
    return <p className="mt-3 text-base text-[var(--dim)]">This level has no quiz questions.</p>;
  }

  const answered = picked !== null;
  const pickedRight = answered && picked === question.answerIndex;

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[var(--text)]" role="status">
          Question {pos + 1} of {questions.length} · Score so far: {score}
        </p>
        {last ? (
          <p className="text-sm text-[var(--dim)]">
            Last finished run: {last.score} of {last.total}
          </p>
        ) : null}
      </div>
      <div className="mt-2 rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] p-4">
        <p className="text-xs font-bold tracking-widest text-[var(--dim)]">
          {question.dir === "to-en" ? `WHAT DOES THIS MEAN IN ENGLISH?` : `HOW DO YOU SAY THIS IN ${content.name.toUpperCase()}?`}
        </p>
        <p
          className="mt-2 text-2xl font-semibold leading-snug text-[var(--text)]"
          dir={question.dir === "to-en" && content.rtl ? "rtl" : undefined}
          lang={question.dir === "to-en" ? content.speechLang : undefined}
        >
          {question.prompt}
        </p>
        {question.promptRoman ? <p className="mt-1 text-base text-[var(--dim)]">{question.promptRoman}</p> : null}
        {speechAvailable && question.dir === "to-en" && promptCard ? (
          <div className="mt-3">
            <ListenButton content={content} card={promptCard} />
          </div>
        ) : null}
      </div>
      <div className="mt-3 space-y-2" role="group" aria-label="Answer choices">
        {question.options.map((opt, i) => {
          const isAnswer = i === question.answerIndex;
          const isPicked = picked === i;
          const cls = !answered
            ? "border-[var(--border)] text-[var(--text)]"
            : isAnswer
              ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]"
              : isPicked
                ? "border-red-500 bg-red-500/10 text-[var(--text)]"
                : "border-[var(--border)] text-[var(--dim)]";
          return (
            <button
              key={`${opt.cardId}-${i}`}
              type="button"
              onClick={() => pick(i)}
              disabled={answered}
              aria-label={`Answer ${i + 1}: ${opt.text}${answered && isAnswer ? " — correct" : answered && isPicked ? " — your pick, not correct" : ""}`}
              className={`block w-full rounded-[var(--radius)] border-2 px-3 py-2.5 text-left ${cls}`}
            >
              <span
                className="text-base font-semibold"
                dir={question.dir === "to-target" && content.rtl ? "rtl" : undefined}
                lang={question.dir === "to-target" ? content.speechLang : undefined}
              >
                {opt.text}
              </span>
              {opt.roman ? <span className="block text-sm text-[var(--dim)]">{opt.roman}</span> : null}
              {answered && isAnswer ? <span className="mt-0.5 block text-xs font-bold text-[var(--accent-word)]">✓ Correct</span> : null}
              {answered && isPicked && !isAnswer ? <span className="mt-0.5 block text-xs font-bold text-red-500">✗ Your pick</span> : null}
            </button>
          );
        })}
      </div>
      {answered ? (
        <div className="mt-3">
          <p className="text-base font-semibold text-[var(--text)]" role="status">
            {pickedRight ? "Right." : `Not quite — the correct answer is highlighted above.`}
          </p>
          <button type="button" onClick={next} className={`${accentBtn} mt-2`}>
            {pos + 1 >= questions.length ? "See my score" : "Next question →"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** The Language Lab panel for one language at the member's
 * picked level: mode toggle, then flashcards / quiz / review. */
export function LanguageLab({ itemId, level }: { itemId: string; level: LangLevelId }) {
  const content = LANGUAGE_CONTENT[itemId];
  const [mode, setMode] = useState<"cards" | "quiz" | "review">("cards");
  const speechAvailable = useSpeechAvailable();
  const pack = content?.levels[level];
  const [progress, setProgress] = useState<LangProgress>({ known: new Set(), still: new Set() });

  useEffect(() => {
    if (content && pack) setProgress(readLangProgress(content.itemId, level, pack));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemId, level]);

  if (!content || !pack) {
    return (
      <p className="mt-4 text-base text-[var(--dim)]">
        Lessons for this language are not in the book yet.
      </p>
    );
  }

  const onMark = (card: LangCard, known: boolean) => {
    setProgress((prev) => {
      const next = markLangCard(prev, card.id, known);
      storeLangProgress(content.itemId, level, next);
      return next;
    });
  };

  const onResetMarks = () => {
    const cleared: LangProgress = { known: new Set(), still: new Set() };
    setProgress(cleared);
    storeLangProgress(content.itemId, level, cleared);
  };

  const reviewCards = pack.cards.filter((c) => progress.still.has(c.id));
  const knownCount = pack.cards.filter((c) => progress.known.has(c.id)).length;

  return (
    <article className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs font-bold tracking-widest text-[var(--dim)]">LANGUAGE LAB</p>
      <h4 className="font-display mt-0.5 text-lg font-bold text-[var(--text)]">
        {content.name} — {LANG_LEVEL_LABEL[level]}
      </h4>
      <p className="mt-2 text-sm text-[var(--text)]">
        {pack.cards.length} flashcards and an {pack.quiz.length}-question quiz at this level, built from standard,
        textbook forms{content.hasRoman ? ", with romanization on every card" : ""}. Marks and scores are kept on
        this device, per profile.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="text-sm font-semibold text-[var(--text)]" role="status">
          Known at this level: {knownCount} of {pack.cards.length} · Still learning: {reviewCards.length}
        </p>
        <button type="button" onClick={onResetMarks} className="text-sm font-semibold text-[var(--dim)] underline">
          Reset this level&apos;s marks
        </button>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface2)]"
        role="progressbar"
        aria-valuenow={knownCount}
        aria-valuemin={0}
        aria-valuemax={pack.cards.length}
        aria-label={`Known cards at this level: ${knownCount} of ${pack.cards.length}`}
      >
        <div
          className="h-full bg-[var(--accent)]"
          style={{ width: pack.cards.length ? `${(knownCount / pack.cards.length) * 100}%` : "0%" }}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Language Lab mode">
        {(
          [
            ["cards", "Flashcards"],
            ["quiz", "Quiz"],
            ["review", `Review${reviewCards.length ? ` (${reviewCards.length})` : ""}`],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-11 rounded-[var(--radius)] border-2 px-5 py-2 text-sm font-bold ${
              mode === m
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-2">
        {mode === "cards" ? (
          <CardDeck
            content={content}
            cards={pack.cards}
            progress={progress}
            onMark={onMark}
            emptyText="This deck has no cards."
            speechAvailable={speechAvailable}
            advanceOnMark
          />
        ) : mode === "quiz" ? (
          <QuizMode content={content} level={level} pack={pack} speechAvailable={speechAvailable} />
        ) : (
          <CardDeck
            content={content}
            cards={reviewCards}
            progress={progress}
            onMark={onMark}
            emptyText="Nothing is marked “Still learning” at this level yet. Work the flashcards and mark the hard ones — they collect here for review."
            speechAvailable={speechAvailable}
            advanceOnMark={false}
          />
        )}
      </div>
    </article>
  );
}
