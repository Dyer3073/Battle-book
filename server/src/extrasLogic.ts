// Extras — Battle Book's paid "want, not need" layer (Dec 6, 2026).
//
// THE STANDING RULE this module exists under: genuinely helpful
// features (study packs, course prep, the Leadership Portal, the
// trackers, the library) stay FREE. Extras are only things a member
// does not need but might want — profile cosmetics, a supporter
// pass, collectible digital cards, personalization, poster styles,
// sound packs, drops, and gifting. Nothing in this module gates,
// limits, or degrades a helpful feature, and no code path in the
// app may consult extras state to decide access to one.
//
// Pure logic, no DB, no I/O — the same shape as outpostLogic.ts.
// This module is the server's canonical copy of the extras rules:
// the cosmetic catalog + prices, the supporter pass terms, the
// personalization and gift validation, and the sticker drop window.
// The client carries display mirrors (client/src/extras.ts and
// client/src/outpost.ts); ids and prices MUST agree.
//
// Everything sells through the Outpost order flow
// (createOutpostOrder) while checkout stays gated: orders are
// unpaid requests, no money moves, and the grants below are applied
// at order time exactly like the mystery pack's server draw — the
// intake loop is the product today; payment arrives with checkout.

/* --------------------------- Cosmetics --------------------------- */

export type CosmeticSlot = "frame" | "banner" | "plate" | "theme" | "poster-style";

export interface CosmeticDef {
  /** Also the Outpost product id — a cosmetic is bought as a normal
   * shop product and granted to the buyer's collection at order
   * time. One id space keeps the two from drifting. */
  id: string;
  slot: CosmeticSlot;
  name: string;
  priceCents: number;
}

/** The starter cosmetics catalog. Prices are constants here (the
 * canonical copy); the Outpost product table in outpostLogic.ts
 * carries the same ids/prices so the order flow can price them. */
export const COSMETICS: CosmeticDef[] = [
  // Profile frames
  { id: "frame-scarlet-gold", slot: "frame", name: "Scarlet & Gold Frame", priceCents: 399 },
  { id: "frame-night-ops", slot: "frame", name: "Night Ops Frame", priceCents: 299 },
  { id: "frame-woodland", slot: "frame", name: "Woodland Frame", priceCents: 299 },
  { id: "frame-dress-blues", slot: "frame", name: "Dress Blues Frame", priceCents: 499 },
  // Profile banners
  { id: "banner-liberty", slot: "banner", name: "Liberty Banner", priceCents: 299 },
  { id: "banner-ridgeline", slot: "banner", name: "Ridgeline Banner", priceCents: 199 },
  { id: "banner-old-glory", slot: "banner", name: "Old Glory Banner", priceCents: 399 },
  // Callsign plates
  { id: "plate-stencil", slot: "plate", name: "Stencil Callsign Plate", priceCents: 199 },
  { id: "plate-brass", slot: "plate", name: "Brass Callsign Plate", priceCents: 299 },
  { id: "plate-dog-tags", slot: "plate", name: "Dog Tag Plate", priceCents: 299 },
  // App color themes (the default theme is free and always available)
  { id: "theme-night-ops", slot: "theme", name: "Night Ops Theme", priceCents: 299 },
  { id: "theme-woodland", slot: "theme", name: "Woodland Theme", priceCents: 199 },
  { id: "theme-scarlet-gold", slot: "theme", name: "Scarlet & Gold Theme", priceCents: 299 },
  // Run poster styles (the Basic poster style is free)
  { id: "poster-night-ops", slot: "poster-style", name: "Run Poster — Night Ops Style", priceCents: 199 },
  { id: "poster-scarlet-gold", slot: "poster-style", name: "Run Poster — Scarlet & Gold Style", priceCents: 199 },
];

export const COSMETIC_BY_ID = new Map(COSMETICS.map((c) => [c.id, c]));

export function isCosmeticProductId(productId: string): boolean {
  return COSMETIC_BY_ID.has(productId);
}

/** The free theme every member has: their branch theme / the
 * default olive theme, exactly as the app has always worked.
 * Equipping it is how a member takes a paid theme off. */
export const FREE_THEME_ID = "theme-default";

/** Free poster style: the Basic poster every runner can make. */
export const FREE_POSTER_STYLE_ID = "poster-basic";

/* --------------------------- Supporter --------------------------- */

export const SUPPORTER_PASS_PRODUCT_ID = "supporter-pass";
/** A pass runs 30 days from purchase (or from the current expiry,
 * when a supporter renews early). True recurring billing does not
 * exist while payments are gated — the pass is a normal gated
 * order, and supporter status is stored per member with its
 * expiry. */
export const SUPPORTER_PASS_DAYS = 30;
export const SUPPORTER_PASS_PRICE_CENTS = 299;

export function supporterIsActive(supporterUntilMs: number | null, nowMs: number): boolean {
  return supporterUntilMs !== null && supporterUntilMs > nowMs;
}

/** The new expiry when a pass is bought: stacks on a still-active
 * pass, otherwise starts from now. */
export function supporterExtendedUntil(
  currentUntilMs: number | null,
  nowMs: number,
): number {
  const base = currentUntilMs !== null && currentUntilMs > nowMs ? currentUntilMs : nowMs;
  return base + SUPPORTER_PASS_DAYS * 24 * 60 * 60 * 1000;
}

/* ------------------------- Digital cards ------------------------- */

export const DIGITAL_PACK_PRODUCT_ID = "legends-digital-pack";
export const DIGITAL_PACK_PRICE_CENTS = 499;

/* ------------------------------ Drops ----------------------------- */

export const STICKER_PRODUCT_ID = "battle-book-logo-sticker";
export const STICKER_PRICE_CENTS = 399;
/** The sticker is a limited-time drop: its window opens when this
 * code first runs on a server and closes DROP_WINDOW_DAYS later.
 * A constant window length; the dates derive from first run, so a
 * launch sets the real end date by when it ships. */
export const DROP_WINDOW_DAYS = 30;
const DROP_STARTED_AT_MS = Date.now();
export const DROP_ENDS_AT_MS = DROP_STARTED_AT_MS + DROP_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export function stickerDropState(nowMs: number): { active: boolean; endsAt: string } {
  return { active: nowMs < DROP_ENDS_AT_MS, endsAt: new Date(DROP_ENDS_AT_MS).toISOString() };
}

/* ------------------------ Personalization ------------------------ */

/** Stock tees and patches can carry one line of the member's own
 * text (a name, callsign, or unit) for a flat upcharge. Custom
 * products already carry the member's full design, and coins and
 * card packs are excluded — this list is the whole offer. */
export const PERSONALIZABLE_PRODUCT_IDS: string[] = [
  "safety-brief-tee",
  "spartan-tee",
  "mre-sommelier-tee",
  "poppy-patch",
  "embrace-the-suck-patch",
];
export const PERSONALIZATION_UPCHARGE_CENTS = 300;
export const PERSONALIZATION_MAX_CHARS = 24;

/** Basic profanity sanity for member-printed text: a short list of
 * stems matched against the normalized text (lowercase, leetspeak
 * digits folded, non-letters stripped). Deliberately small and
 * plain — it keeps the obvious cases out of the maker's queue; the
 * maker's proof step is the real review for customs, and a stock
 * personalization the maker won't print is refused at the queue. */
const PROFANITY_STEMS = [
  "fuck",
  "shit",
  "bitch",
  "bastard",
  "whore",
  "slut",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "cunt",
  "dickhead",
  "asshole",
  "porn",
];

function normalizeForScreen(text: string): string {
  return text
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/[^a-z]/g, "");
}

/** Validates a personalization line. Returns the trimmed text to
 * print, or an error string the UI can show verbatim. */
export function validatePersonalization(raw: string): { text: string } | { error: string } {
  const text = raw.trim().replace(/\s+/g, " ");
  if (text === "") return { error: "Add the name, callsign, or unit to print — or clear the field." };
  if (text.length > PERSONALIZATION_MAX_CHARS) {
    return { error: `Personalization is one line, up to ${PERSONALIZATION_MAX_CHARS} characters.` };
  }
  const screened = normalizeForScreen(text);
  for (const stem of PROFANITY_STEMS) {
    if (screened.includes(stem)) {
      return { error: "That text can't be printed — keep it clean and try again." };
    }
  }
  return { text };
}

/* ----------------------------- Gifting ---------------------------- */

/** "Send as a gift" is offered on the card pack and the coins: the
 * recipient's name and a short note are captured with the order and
 * recorded on the item, visible to the buyer in My Orders and to
 * the maker in the queue. Fulfillment is the normal (manual, gated)
 * order flow — the gift fields are a record, not a delivery
 * mechanism. */
export const GIFTABLE_PRODUCT_IDS: string[] = [
  "mystery-card-pack",
  "some-gave-all-coin",
  "hurry-up-and-wait-coin",
  "citizen-soldier-coin",
];
export const GIFT_NAME_MAX_CHARS = 60;
export const GIFT_NOTE_MAX_CHARS = 140;

export function validateGift(
  raw: unknown,
): { gift: { recipientName: string; note: string } } | { error: string } | { gift: null } {
  if (raw === undefined || raw === null) return { gift: null };
  if (typeof raw !== "object" || Array.isArray(raw)) return { error: "Gift details look wrong." };
  const g = raw as Record<string, unknown>;
  const recipientName = typeof g.recipientName === "string" ? g.recipientName.trim() : "";
  const note = typeof g.note === "string" ? g.note.trim() : "";
  if (recipientName === "" && note === "") return { gift: null };
  if (recipientName === "") return { error: "A gift needs the recipient's name." };
  if (recipientName.length > GIFT_NAME_MAX_CHARS) {
    return { error: `The recipient's name is up to ${GIFT_NAME_MAX_CHARS} characters.` };
  }
  if (note.length > GIFT_NOTE_MAX_CHARS) {
    return { error: `A gift note is up to ${GIFT_NOTE_MAX_CHARS} characters.` };
  }
  return { gift: { recipientName, note } };
}

/* ------------------------- Digital delivery ----------------------- */

/** Products delivered in the app, never shipped: the supporter
 * pass, the digital card pack, and every cosmetic. An order made
 * only of these needs no shipping address and carries no shipping
 * charge; any physical line in the order brings both back. */
export const DIGITAL_PRODUCT_IDS: string[] = [
  SUPPORTER_PASS_PRODUCT_ID,
  DIGITAL_PACK_PRODUCT_ID,
  ...COSMETICS.map((c) => c.id),
  // The tier & branch pack SKUs (Dec 7, 2026) are digital-native
  // like the digital pack: delivered in-app as sealed packs, with
  // the dual-format rule printing their twin on request. The list
  // is spelled out here (this module stays import-free) and mirrors
  // DIGITAL_NATIVE_PACK_PRODUCT_IDS in outpostLogic.ts minus the
  // digital pack itself, which is listed above.
  "legends-pack-common",
  "legends-pack-common-marines",
  "legends-pack-common-army",
  "legends-pack-common-navy",
  "legends-pack-common-air-force",
  "legends-pack-common-space-force",
  "legends-pack-common-coast-guard",
  "legends-pack-uncommon",
  "legends-pack-uncommon-marines",
  "legends-pack-uncommon-army",
  "legends-pack-uncommon-navy",
  "legends-pack-uncommon-air-force",
  "legends-pack-uncommon-space-force",
  "legends-pack-uncommon-coast-guard",
  "legends-pack-rare",
  "legends-pack-rare-marines",
  "legends-pack-rare-army",
  "legends-pack-rare-navy",
  "legends-pack-rare-air-force",
  "legends-pack-rare-space-force",
  "legends-pack-rare-coast-guard",
  "legends-pack-epic",
  "legends-pack-epic-marines",
  "legends-pack-epic-army",
  "legends-pack-epic-navy",
  "legends-pack-epic-air-force",
  "legends-pack-epic-space-force",
  "legends-pack-epic-coast-guard",
  "legends-pack-legendary",
  "legends-pack-legendary-marines",
  "legends-pack-legendary-army",
  "legends-pack-legendary-navy",
  "legends-pack-legendary-air-force",
  "legends-pack-legendary-space-force",
  "legends-pack-legendary-coast-guard",
];

export function isDigitalProductId(productId: string): boolean {
  return DIGITAL_PRODUCT_IDS.includes(productId);
}
