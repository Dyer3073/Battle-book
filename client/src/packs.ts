// Pack identity — what each Legends pack product IS, visually.
// Christian's direction (Dec 7, 2026): the digital pack opening
// must "match the reality" — the pack on the opening screen is the
// real product's foil wrapper, not a generic rectangle: the
// physical "Mystery Military Trading Cards — 5 Pack" branding (the
// wordmark set in gold and scarlet on black foil, as the product
// itself carries it), a tall foil pouch with crimped top and
// bottom seals and a true foil sheen. Tier and branch variants
// keep their real wrapper identity — the tier's color band, or the
// branch's colors and emblem on the wrapper itself, the way the
// physical SKUs would carry them (branch colors per the pack
// spec: USMC scarlet & gold, Army green & gold, Navy navy & gold,
// Air Force ultramarine & gold, Space Force dark blue & silver,
// Coast Guard blue with the red racing stripe).

import { LEGENDS_CARDS, LEGENDS_TIER_BY_ID, branchOfCard, type LegendsTier } from "./legendsCards";
import { OUTPOST_PRODUCT_BY_ID, PACK_BRANCH_DISPLAY, PACK_TIER_DISPLAY } from "./outpost";

export type PackEmblem = "star" | "globe-anchor" | "anchor" | "wings" | "delta" | "shield";

export interface PackBranchStyle {
  branch: string;
  /** The wrapper's main foil color. */
  primary: string;
  /** The metallic accent (bands, wordmark, emblem). */
  secondary: string;
  emblem: PackEmblem;
}

export const PACK_BRANCH_STYLES: Record<string, PackBranchStyle> = {
  "Marine Corps": { branch: "Marine Corps", primary: "#7a1f1f", secondary: "#d4af37", emblem: "globe-anchor" },
  Army: { branch: "Army", primary: "#4b5320", secondary: "#d4af37", emblem: "star" },
  Navy: { branch: "Navy", primary: "#1b2a4a", secondary: "#d4af37", emblem: "anchor" },
  "Air Force": { branch: "Air Force", primary: "#00308f", secondary: "#d4af37", emblem: "wings" },
  "Space Force": { branch: "Space Force", primary: "#1f2a5a", secondary: "#c0c6ce", emblem: "delta" },
  "Coast Guard": { branch: "Coast Guard", primary: "#005daa", secondary: "#e03c31", emblem: "shield" },
};

export interface PackIdentity {
  productId: string;
  /** Full product title (the catalog title). */
  title: string;
  /** The wrapper's big wordmark lines, as printed on the pouch. */
  wordmarkTop: string;
  wordmarkMain: string;
  wordmarkSub: string;
  /** The line across the wrapper's foot ("5 PACK · 5 CARDS"). */
  footLine: string;
  branch: string | null;
  tier: LegendsTier | null;
  /** Wrapper foil colors. */
  primary: string;
  secondary: string;
  emblem: PackEmblem;
  /** Posted odds line for the counter/detail ("" for none). */
  oddsLine: string;
  /** Floor guarantee line ("" for none). */
  guarantee: string;
}

const MYSTERY_IDENTITY: Omit<PackIdentity, "productId" | "title"> = {
  wordmarkTop: "BATTLE BOOK LEGENDS",
  wordmarkMain: "MYSTERY MILITARY TRADING CARDS",
  wordmarkSub: "",
  footLine: "5 PACK · 5 RANDOM CARDS",
  branch: null,
  tier: null,
  primary: "#17130d",
  secondary: "#d4af37",
  emblem: "star",
  oddsLine: "Common 40% · Uncommon 30% · Rare 18% · Epic 9% · Legendary 3%",
  guarantee: "",
};

function tierDisplay(tier: LegendsTier) {
  return PACK_TIER_DISPLAY.find((t) => t.tier === tier);
}

/** Whether a branch pool holds at least one numbered card of a
 * tier — a branch legendary pack whose pool has no numbered
 * Legendary deals the branch's best instead, and its wrapper copy
 * says so rather than promising what history didn't leave. */
export function branchPoolHasTier(branch: string, tier: LegendsTier): boolean {
  return LEGENDS_CARDS.some((c) => c.tier === tier && branchOfCard(c) === branch);
}

/** The wrapper identity for any pack product id. Unknown ids (and
 * the pre-0046 sealed rows whose product id is "") resolve to the
 * mystery pack — every such row IS a mystery twin. */
export function packIdentity(productId: string): PackIdentity {
  const title = OUTPOST_PRODUCT_BY_ID.get(productId)?.title ?? "Mystery Military Trading Cards \u2014 5 Pack";
  if (productId === "legends-digital-pack") {
    return {
      productId,
      title,
      wordmarkTop: "BATTLE BOOK LEGENDS",
      wordmarkMain: "LEGENDS DIGITAL PACK",
      wordmarkSub: "STANDARD ODDS",
      footLine: "5 PACK · 5 CARDS",
      branch: null,
      tier: null,
      primary: "#23202a",
      secondary: "#d4af37",
      emblem: "star",
      oddsLine: MYSTERY_IDENTITY.oddsLine,
      guarantee: "",
    };
  }
  const m = /^legends-pack-(common|uncommon|rare|epic|legendary)(?:-([a-z-]+))?$/.exec(productId);
  if (m) {
    const tier = m[1] as LegendsTier;
    const disp = tierDisplay(tier);
    const branchSlug = m[2] ?? null;
    const branch = branchSlug
      ? (PACK_BRANCH_DISPLAY.find((b) => b.slug === branchSlug)?.branch ?? null)
      : null;
    const tierColor = LEGENDS_TIER_BY_ID.get(tier)?.color ?? "#d4af37";
    let guarantee = disp?.guarantee ?? "";
    if (branch && tier === "legendary" && !branchPoolHasTier(branch, "legendary")) {
      guarantee = "Always holds this branch's best pull \u2014 its pool holds no numbered Legendary yet; secret cards still hide in Legendary slots and reveal last.";
    }
    if (branch) {
      const style = PACK_BRANCH_STYLES[branch];
      return {
        productId,
        title,
        wordmarkTop: `${branch.toUpperCase()} LEGENDS`,
        wordmarkMain: `${(disp?.label ?? tier).toUpperCase()} PACK`,
        wordmarkSub: "TRADING CARDS",
        footLine: "5 PACK · 5 CARDS",
        branch,
        tier,
        primary: style?.primary ?? "#17130d",
        secondary: style?.secondary ?? "#d4af37",
        emblem: style?.emblem ?? "star",
        oddsLine: disp?.oddsLine ?? "",
        guarantee,
      };
    }
    return {
      productId,
      title,
      wordmarkTop: "BATTLE BOOK LEGENDS",
      wordmarkMain: `${(disp?.label ?? tier).toUpperCase()} PACK`,
      wordmarkSub: "TRADING CARDS · ALL BRANCHES",
      footLine: "5 PACK · 5 CARDS",
      branch: null,
      tier,
      primary: tierColor,
      secondary: "#f3e5c0",
      emblem: "star",
      oddsLine: disp?.oddsLine ?? "",
      guarantee,
    };
  }
  return { productId: "mystery-card-pack", title, ...MYSTERY_IDENTITY };
}

/** The backdrop tint for a pack's opening screen: the branch color
 * when the pack has one, else its tier color, else near-black. */
export function packBackdrop(identity: PackIdentity): string {
  return identity.primary;
}
