// The pack-opening experience (Dec 7, 2026) — Christian's
// refinement of the pack reveal: tapping Open takes the member to
// a DEDICATED full-screen experience where the screen shows ONLY
// the pack. No shop UI, no binder chrome — the pack alone on a
// dark, branch-tinted backdrop, then the tear, then the cards one
// at a time, spinning in. The pack matches the reality: a tall
// foil pouch carrying the real product's branding (the "Mystery
// Military Trading Cards — 5 Pack" wordmark set; tier and branch
// variants carry their own wrapper identity from packs.ts), with
// crimped top and bottom seals and a true foil sheen.
//
// Celebration rules: ONLY a numbered Legendary pull lights the
// screen gold, fires the fireworks, and plays the anthem (the
// U.S. Air Force Reserve Band's public-domain recording of "The
// Star-Spangled Banner", music.af.mil public-domain music). A
// secret pull gets its own black-and-red drama — the screen falls
// near-black, the card pulses crimson — and never the Legendary
// celebration: SECRET sits above Legendary.
//
// Reveal order (Christian, Dec 9, 2026): no matter how the pack
// was drawn, Legendary cards reveal at the end of the pack and
// secret cards after them — a secret is always the very last
// card. The sort happens HERE, at reveal time, so packs sealed
// before this rule reorder too. A Legendary or secret card also
// spins for double the time of any other card (1.8s vs 0.9s).
// Cards, odds, and the draw itself are untouched — presentation
// only.

import { useEffect, useMemo, useRef, useState } from "react";
import {
  LEGENDS_CARDS,
  LEGENDS_CARD_BY_ID,
  LEGENDS_TIER_BY_ID,
  type LegendsCard,
  type LegendsCardRef,
} from "./legendsCards";
import { SECRET_ART } from "./secretArt";
import type { PackIdentity } from "./packs";
import anthemUrl from "./assets/sounds/anthem.mp3";

const NUMBERED_BY_ID = new Map<string, LegendsCard>(LEGENDS_CARDS.map((c) => [c.id, c]));

/** Finale rank for reveal order: secret cards reveal after
 * Legendary cards, and both after every other card — so a secret
 * is always the last card in the pack. Applied at reveal time, so
 * it reorders packs sealed before the rule existed. The sort is
 * stable: cards of the same rank keep their drawn order. */
export function finaleRankOf(ref: LegendsCardRef | undefined): number {
  if (!ref) return 0;
  if (ref.secret) return 2;
  if (ref.tier === "legendary") return 1;
  return 0;
}

/** The pack's card ids in reveal order: regular cards first,
 * Legendaries at the end, secrets after them (always last). */
export function orderIdsForReveal(ids: string[]): string[] {
  return ids
    .map((id, slot) => ({ id, slot }))
    .sort((a, b) => finaleRankOf(LEGENDS_CARD_BY_ID.get(a.id)) - finaleRankOf(LEGENDS_CARD_BY_ID.get(b.id)) || a.slot - b.slot)
    .map((x) => x.id);
}

/* ------------------------------ Emblems ------------------------------ */
// Simple line-art emblems drawn for the wrappers (packs.ts names
// one per branch) — the wrapper's own mark, in its accent metal.

export function PackEmblemMark({ emblem, size = 44 }: { emblem: PackIdentity["emblem"]; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (emblem) {
    case "anchor":
      return (
        <svg {...common}>
          <circle cx="12" cy="4.6" r="1.9" />
          <path d="M12 6.5v12M6.5 10.5h11M4 14.5c0 4.4 3.6 6.8 8 6.8s8-2.4 8-6.8M4 14.5l-1.2 3M4 14.5l2.8 1.4M20 14.5l1.2 3M20 14.5l-2.8 1.4" />
        </svg>
      );
    case "wings":
      return (
        <svg {...common}>
          <path d="M12 13.5 10 6.8h4L12 13.5z" fill="currentColor" stroke="none" />
          <path d="M10.5 10.5C8 8.6 5 7.6 2 7.8c1.2 1.6 2.8 2.6 4.8 3M10.8 12.4c-2.2-.6-4.6-.6-6.8.2 1.4 1.3 3 2 4.9 2.1M13.5 10.5c2.5-1.9 5.5-2.9 8.5-2.7-1.2 1.6-2.8 2.6-4.8 3M13.2 12.4c2.2-.6 4.6-.6 6.8.2-1.4 1.3-3 2-4.9 2.1" />
        </svg>
      );
    case "delta":
      return (
        <svg {...common}>
          <path d="M12 3.2 20.5 19.5 12 15.8 3.5 19.5 12 3.2z" />
          <circle cx="12" cy="12.4" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3.2 19 5.4v5.4c0 4.6-2.9 7.4-7 9.2-4.1-1.8-7-4.6-7-9.2V5.4L12 3.2z" />
          <path d="M12 6.2v11.4M7.6 8.2h8.8" />
        </svg>
      );
    case "globe-anchor":
      return (
        <svg {...common}>
          <circle cx="12" cy="10.5" r="6.4" />
          <path d="M5.6 10.5h12.8M12 4.1c-4.6 3.8-4.6 9 0 12.8M12 4.1c4.6 3.8 4.6 9 0 12.8M12 16.9v4M8.8 19.4h6.4" />
        </svg>
      );
    case "star":
    default:
      return (
        <svg {...common}>
          <path d="M12 3.4l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.6l5.9-.8L12 3.4z" />
        </svg>
      );
  }
}

/* ----------------------------- Foil pack ----------------------------- */

const CRIMP_BG =
  "repeating-linear-gradient(90deg, rgba(0,0,0,0.34) 0 3px, rgba(255,255,255,0.16) 3px 5px, rgba(0,0,0,0.10) 5px 7px)";

/** The foil pouch itself: tall proportions, crimped seals top and
 * bottom, a metallic gradient body with an animated sheen sweep,
 * and the product's real wrapper branding centered. `torn` plays
 * the tear: the top seal rips up and away. */
export function FoilPack({
  identity,
  width = 220,
  torn = false,
  idle = false,
}: {
  identity: PackIdentity;
  width?: number;
  torn?: boolean;
  idle?: boolean;
}) {
  const coastGuardStripe = identity.branch === "Coast Guard";
  return (
    <div
      role="img"
      aria-label={`${identity.title} — sealed foil pack`}
      className="relative select-none overflow-hidden"
      style={{
        width,
        aspectRatio: "3 / 5",
        borderRadius: 10,
        background: `linear-gradient(155deg, ${identity.primary} 0%, ${identity.primary} 46%, rgba(0,0,0,0.55) 130%)`,
        boxShadow: "0 24px 60px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.14)",
        animation: idle ? "bb-pack-idle 4.5s ease-in-out infinite" : undefined,
      }}
    >
      {/* Foil sheen: a bright sweep that crosses the pouch. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(112deg, transparent 32%, rgba(255,255,255,0.34) 46%, rgba(255,255,255,0.06) 56%, transparent 72%)",
          backgroundSize: "260% 100%",
          animation: "bb-foil-shine 3.8s ease-in-out infinite",
        }}
      />
      {/* Vertical foil shading at the edges. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.38) 0%, transparent 14%, transparent 86%, rgba(0,0,0,0.38) 100%)",
        }}
      />
      {coastGuardStripe ? (
        <div
          aria-hidden="true"
          className="absolute left-0 right-0"
          style={{ top: "21%", height: "7%", background: identity.secondary, transform: "skewY(-4deg)", opacity: 0.92 }}
        />
      ) : null}
      {/* Top crimped seal — the part that tears away. */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-0"
        style={{
          height: "8.5%",
          background: `${CRIMP_BG}, linear-gradient(180deg, rgba(255,255,255,0.20), rgba(0,0,0,0.28))`,
          borderBottom: "2px solid rgba(0,0,0,0.45)",
          transformOrigin: "left top",
          animation: torn ? "bb-tear-top 0.85s ease-in forwards" : undefined,
        }}
      />
      {/* Bottom crimped seal. */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0"
        style={{
          height: "8.5%",
          background: `${CRIMP_BG}, linear-gradient(0deg, rgba(255,255,255,0.20), rgba(0,0,0,0.28))`,
          borderTop: "2px solid rgba(0,0,0,0.45)",
        }}
      />
      {/* The torn opening: a dark mouth under the ripped seal. */}
      {torn ? (
        <div
          aria-hidden="true"
          className="absolute left-[6%] right-[6%] top-[7%]"
          style={{ height: "5%", background: "rgba(0,0,0,0.78)", borderRadius: "50%" }}
        />
      ) : null}
      {/* Wrapper branding — the product's own wordmark set. */}
      <div className="absolute inset-x-0 top-[13%] bottom-[12%] flex flex-col items-center justify-between px-[9%] text-center">
        <div style={{ color: identity.secondary }}>
          <PackEmblemMark emblem={identity.emblem} size={Math.round(width * 0.21)} />
        </div>
        <div>
          <p
            className="font-display font-bold uppercase"
            style={{ color: identity.secondary, fontSize: Math.max(9, width * 0.052), letterSpacing: "0.22em" }}
          >
            {identity.wordmarkTop}
          </p>
          <p
            className="font-display mt-[0.35em] font-black uppercase leading-[1.08]"
            style={{
              color: "#f5edd8",
              fontSize: Math.max(13, width * 0.098),
              textShadow: "0 2px 10px rgba(0,0,0,0.65)",
            }}
          >
            {identity.wordmarkMain}
          </p>
          {identity.wordmarkSub ? (
            <p
              className="font-display mt-[0.4em] font-bold uppercase"
              style={{ color: identity.secondary, fontSize: Math.max(8, width * 0.048), letterSpacing: "0.3em" }}
            >
              {identity.wordmarkSub}
            </p>
          ) : null}
          <div
            aria-hidden="true"
            className="mx-auto mt-[0.7em]"
            style={{ width: "52%", height: 2, background: identity.secondary, opacity: 0.85 }}
          />
        </div>
        <p
          className="font-display font-bold uppercase"
          style={{ color: "#f5edd8", fontSize: Math.max(8, width * 0.05), letterSpacing: "0.18em", opacity: 0.92 }}
        >
          {identity.footLine}
        </p>
      </div>
    </div>
  );
}

/* --------------------------- Fireworks --------------------------- */

function Fireworks() {
  const bursts = useMemo(
    () =>
      [
        { left: "16%", top: "14%", delay: "0s", color: "#ffd75e" },
        { left: "82%", top: "11%", delay: "0.35s", color: "#fff3c4" },
        { left: "68%", top: "30%", delay: "0.7s", color: "#f0b429" },
        { left: "28%", top: "34%", delay: "1.05s", color: "#ffd75e" },
      ].map((b) => ({
        ...b,
        sparks: Array.from({ length: 12 }, (_, i) => i * 30),
      })),
    [],
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {bursts.map((b, bi) => (
        <div key={bi} className="absolute" style={{ left: b.left, top: b.top }}>
          {b.sparks.map((deg) => (
            <span
              key={deg}
              className="absolute block rounded-full"
              style={
                {
                  width: 5,
                  height: 5,
                  background: b.color,
                  boxShadow: `0 0 10px 2px ${b.color}`,
                  "--fw-angle": `${deg}deg`,
                  animation: `bb-firework 1.5s ease-out ${b.delay} infinite`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ------------------------- The experience ------------------------- */

type Stage = "sealed" | "tearing" | "revealing" | "done" | "error";

/** The dedicated full-screen opening. `onOpen` performs the actual
 * server open (openSealedDigitalPack) and resolves with the pack's
 * card ids — the cards are the member's the moment it resolves;
 * the reveal that follows is ceremony. */
export function PackOpeningExperience({
  identity,
  onOpen,
  onClose,
}: {
  identity: PackIdentity;
  onOpen: () => Promise<string[]>;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<Stage>("sealed");
  const [cardIds, setCardIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [error, setError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const current: LegendsCardRef | undefined =
    stage === "revealing" ? LEGENDS_CARD_BY_ID.get(cardIds[index] ?? "") : undefined;
  const currentIsLegendary = !!current && !current.secret && current.tier === "legendary";
  const currentIsSecret = !!current?.secret;

  // The anthem belongs to a Legendary reveal only: start it when a
  // Legendary card lands, stop it the moment the member moves on.
  useEffect(() => {
    if (stage === "revealing" && currentIsLegendary) {
      const audio = new Audio(anthemUrl);
      audio.volume = 0.85;
      audioRef.current = audio;
      void audio.play().catch(() => {
        /* Autoplay policies may refuse; the celebration is visual too. */
      });
      return () => {
        audio.pause();
        audioRef.current = null;
      };
    }
  }, [stage, currentIsLegendary, index]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const tear = () => {
    if (stage !== "sealed") return;
    setStage("tearing");
    void onOpen()
      .then((ids) => {
        setCardIds(orderIdsForReveal(ids));
        window.setTimeout(() => {
          setIndex(0);
          setShowBack(false);
          setStage("revealing");
        }, 850);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "That pack didn't open — try it again from your packs.");
        setStage("error");
      });
  };

  const advance = () => {
    setShowBack(false);
    if (index + 1 >= cardIds.length) setStage("done");
    else setIndex(index + 1);
  };

  const backdrop = currentIsSecret
    ? "radial-gradient(ellipse at center, #1c0508 0%, #050203 68%)"
    : currentIsLegendary
      ? `radial-gradient(ellipse at center, #4a3805 0%, #14100a 62%)`
      : `radial-gradient(ellipse at center, ${identity.primary}59 0%, #0b0b0e 68%)`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Opening: ${identity.title}`}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: backdrop, transition: "background 700ms ease" }}
    >
      <button
        type="button"
        aria-label="Close the pack opening"
        onClick={onClose}
        className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-xl font-bold text-white"
      >
        ×
      </button>

      {currentIsLegendary ? <Fireworks /> : null}
      {currentIsLegendary ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(ellipse at center, rgba(255,205,60,0.28) 0%, transparent 55%)",
            animation: "bb-celebration-glow 1.6s ease-in-out infinite",
          }}
        />
      ) : null}

      {stage === "sealed" || stage === "tearing" ? (
        <>
          <button
            type="button"
            onClick={tear}
            disabled={stage === "tearing"}
            aria-label={`Tear open the ${identity.title}`}
            className="relative z-10 cursor-pointer"
          >
            <FoilPack identity={identity} width={232} torn={stage === "tearing"} idle={stage === "sealed"} />
          </button>
          <p className="relative z-10 mt-8 px-6 text-center text-base font-semibold text-white/85">
            {stage === "tearing" ? "Tearing…" : "Tap the pack to tear it open"}
          </p>
          <p className="relative z-10 mt-1 px-6 text-center text-sm text-white/55">{identity.title}</p>
        </>
      ) : null}

      {stage === "error" ? (
        <div className="relative z-10 px-6 text-center">
          <p className="text-base font-semibold text-white" role="alert">
            {error}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-[var(--radius)] bg-white px-5 py-3 text-base font-bold text-black"
          >
            Back to your packs
          </button>
        </div>
      ) : null}

      {stage === "revealing" && current ? (
        <div className="relative z-10 flex w-full flex-col items-center px-5">
          {currentIsSecret ? (
            <p className="font-display mb-4 text-center text-2xl font-black tracking-[0.35em] text-[#ff4d5e]">
              SECRET
            </p>
          ) : currentIsLegendary ? (
            <p className="font-display mb-4 text-center text-2xl font-black tracking-[0.25em] text-[#ffd75e]">
              LEGENDARY PULL
            </p>
          ) : (
            <p
              className="font-display mb-4 text-center text-lg font-black tracking-[0.25em]"
              style={{ color: LEGENDS_TIER_BY_ID.get(current.tier)?.color ?? "#fff" }}
            >
              {(LEGENDS_TIER_BY_ID.get(current.tier)?.label ?? current.tier).toUpperCase()}
            </p>
          )}
          <div
            key={`${current.id}-${index}`}
            style={{
              borderRadius: 12,
              animation: currentIsSecret
                ? "bb-card-spin-in-finale 1.8s ease-out, bb-secret-pulse 2.2s ease-in-out infinite"
                : currentIsLegendary
                  ? "bb-card-spin-in-finale 1.8s ease-out"
                  : "bb-card-spin-in 0.9s ease-out",
            }}
          >
            <RevealCardImage cardRef={current} showBack={showBack} />
          </div>
          <p className="mt-5 text-center text-xl font-bold text-white">
            {current.secret ? current.name : `${current.number} ${current.name}`}
          </p>
          <p className="mt-1 text-center text-sm text-white/60">
            Card {index + 1} of {cardIds.length}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setShowBack((v) => !v)}
              className="rounded-[var(--radius)] border border-white/30 bg-black/40 px-5 py-3 text-base font-semibold text-white"
            >
              {showBack ? "Show front" : "Flip to the back"}
            </button>
            <button
              type="button"
              onClick={advance}
              className="rounded-[var(--radius)] bg-white px-5 py-3 text-base font-bold text-black"
            >
              {index + 1 >= cardIds.length ? "See the whole pull" : "Next card"}
            </button>
          </div>
        </div>
      ) : null}

      {stage === "done" ? (
        <div className="relative z-10 flex max-h-full w-full flex-col items-center overflow-y-auto px-5 py-10">
          <p className="font-display text-center text-2xl font-black text-white">Your pull</p>
          <p className="mt-1 text-center text-sm text-white/60">
            Every card is in your collection now — find them in My Collection and the Digital Binder.
          </p>
          <div className="mt-6 grid w-full max-w-xl grid-cols-3 gap-3 sm:grid-cols-5">
            {cardIds.map((id, i) => {
              const ref = LEGENDS_CARD_BY_ID.get(id);
              if (!ref) return null;
              return (
                <div key={`${id}-${i}`} className="text-center">
                  <RevealCardImage cardRef={ref} showBack={false} small />
                  <p className="mt-1 text-xs font-semibold text-white/80">
                    {ref.secret ? ref.name : `${ref.number} ${ref.name}`}
                  </p>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mt-8 rounded-[var(--radius)] bg-white px-6 py-3 text-base font-bold text-black"
          >
            Done
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** A revealed card's art: numbered cards from the set registry,
 * secrets from the secret-art module (imported only here and by
 * the binder — a secret pictures only once pulled). */
function RevealCardImage({
  cardRef,
  showBack,
  small = false,
}: {
  cardRef: LegendsCardRef;
  showBack: boolean;
  small?: boolean;
}) {
  const numbered = NUMBERED_BY_ID.get(cardRef.id);
  const secretArt = cardRef.secret ? SECRET_ART[cardRef.id] : undefined;
  const front = numbered?.front ?? secretArt?.front;
  const back = numbered?.back ?? secretArt?.back;
  const src = showBack ? (back ?? front) : front;
  if (!src) {
    return (
      <div
        className="flex items-center justify-center rounded-[var(--radius)] border border-white/25 bg-black/50 text-white"
        style={{ width: small ? 96 : 240, aspectRatio: "5 / 7" }}
      >
        <span className="px-2 text-center text-sm font-bold">{cardRef.name}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={`${cardRef.name} — ${showBack ? "card back" : "card front"}`}
      className="rounded-[var(--radius)]"
      style={{
        width: small ? 96 : 240,
        aspectRatio: "5 / 7",
        objectFit: "cover",
        boxShadow: "0 18px 48px rgba(0,0,0,0.65)",
      }}
    />
  );
}
