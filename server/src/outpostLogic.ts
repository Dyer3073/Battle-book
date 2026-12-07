// The Outpost (Battle Book's shop) — pure logic, no DB, no I/O.
//
// This module is the server's canonical copy of the shop's rules:
// the product price table, the order state machine (§5 of the spec
// at ~/workspace/battle-book/shop-spec.md), and the §7a rights gate.
// The client catalog (client/src/outpost.ts) carries the display
// copy; ids, titles, base prices, option keys, choice values, and
// price deltas MUST agree between the two — the build probe
// (probe-outpost) compares them field by field.
//
// Hard rules encoded here, from the spec:
// - NOTHING custom reaches production before the member approves
//   its proof (§2b rule 4). The transition table has no path around
//   it: a custom order can only enter production from
//   "proof-approved".
// - An order cannot be marked Shipped without a carrier AND a
//   tracking number (§3b / §5).
// - A product whose rights are "licensed" can never be activated
//   without a license record reference (§7a / §8) — and the launch
//   catalog contains no licensed products at all.

export type OutpostProductKind = "stock" | "custom-shirt" | "custom-patch" | "custom-coin";
export type OutpostRoute = "pod" | "maker" | "coin-batch";
export type OutpostRights = "original" | "licensed";

export interface OutpostOptionChoice {
  value: string;
  deltaCents: number;
}
export interface OutpostOptionDef {
  key: string;
  choices: OutpostOptionChoice[];
}
export interface OutpostProductDef {
  id: string;
  title: string;
  kind: OutpostProductKind;
  route: OutpostRoute;
  basePriceCents: number;
  rights: OutpostRights;
  options: OutpostOptionDef[];
}

const ch = (value: string, deltaCents = 0): OutpostOptionChoice => ({ value, deltaCents });

/** The launch catalog's server price table. The eight designs carry
 * the names and prices Christian approved on Dec 5, 2026, loaded as
 * admin-editable defaults — an admin can override any price or pause
 * any product without a code change (shop_product_overrides). The
 * two custom configurators still carry placeholder prices (the
 * custom-pricing decision, spec §10.5, is open). The three coins
 * ride route "coin-batch": they are listed with prices, but coin
 * ordering is Step 2 — createOutpostOrder refuses coin lines until
 * batch mechanics exist. All designs are original/generic (§7a):
 * no branch marks, insignia, or wordmarks anywhere in this table. */
const TEE_SIZE_OPTIONS: OutpostOptionDef[] = [
  {
    key: "size",
    choices: [ch("s"), ch("m"), ch("l"), ch("xl"), ch("2xl", 200), ch("3xl", 200)],
  },
];
export const OUTPOST_PRODUCTS: OutpostProductDef[] = [
  {
    id: "some-gave-all-coin",
    title: "\u201CSome Gave All\u201D Memorial Coin",
    kind: "stock",
    route: "coin-batch",
    basePriceCents: 2499,
    rights: "original",
    options: [],
  },
  {
    id: "hurry-up-and-wait-coin",
    title: "\u201CHurry Up and Wait\u201D Coin",
    kind: "stock",
    route: "coin-batch",
    basePriceCents: 1999,
    rights: "original",
    options: [],
  },
  {
    id: "safety-brief-tee",
    title: "\u201CI Survived Another Safety Brief\u201D Tee",
    kind: "stock",
    route: "pod",
    basePriceCents: 2999,
    rights: "original",
    options: TEE_SIZE_OPTIONS,
  },
  {
    id: "poppy-patch",
    title: "\u201CLest We Forget\u201D Poppy Patch",
    kind: "stock",
    route: "maker",
    basePriceCents: 1299,
    rights: "original",
    options: [{ key: "backing", choices: [ch("hook"), ch("iron-on"), ch("sew-on")] }],
  },
  {
    id: "spartan-tee",
    title: "\u201CHonor the Fallen\u201D Spartan Tee",
    kind: "stock",
    route: "pod",
    basePriceCents: 2999,
    rights: "original",
    options: TEE_SIZE_OPTIONS,
  },
  {
    id: "embrace-the-suck-patch",
    title: "\u201CEmbrace the Suck\u201D Patch",
    kind: "stock",
    route: "maker",
    basePriceCents: 1199,
    rights: "original",
    options: [],
  },
  {
    id: "citizen-soldier-coin",
    title: "\u201CThe Citizen Soldier\u201D Heritage Coin",
    kind: "stock",
    route: "coin-batch",
    basePriceCents: 2299,
    rights: "original",
    options: [],
  },
  {
    id: "mre-sommelier-tee",
    title: "\u201CMRE Sommelier\u201D Tee",
    kind: "stock",
    route: "pod",
    basePriceCents: 2999,
    rights: "original",
    options: TEE_SIZE_OPTIONS,
  },
  {
    id: "mystery-card-pack",
    title: "Mystery Military Trading Cards \u2014 5 Pack",
    kind: "stock",
    route: "maker",
    basePriceCents: 999,
    rights: "original",
    options: [],
  },
  // Extras (Dec 6, 2026 — the paid "want, not need" layer; the
  // rules live in ./extrasLogic.ts). The supporter pass, the
  // digital card pack, and every cosmetic are delivered in the app
  // (route "maker" = fulfilled from the app's own desk, never
  // shipped): an order containing only those lines needs no
  // shipping address and carries no shipping charge, and the
  // grants (supporter status, card draws, cosmetic ownership) are
  // applied server-side at order time in createOutpostOrder. The
  // logo sticker is physical and ships like any maker stock.
  {
    id: "supporter-pass",
    title: "Supporter Pass \u2014 30 Days",
    kind: "stock",
    route: "maker",
    basePriceCents: 299,
    rights: "original",
    options: [],
  },
  {
    id: "legends-digital-pack",
    title: "Legends Digital Pack \u2014 5 Cards",
    kind: "stock",
    route: "maker",
    basePriceCents: 499,
    rights: "original",
    options: [],
  },
  {
    id: "battle-book-logo-sticker",
    title: "Battle Book Logo Sticker",
    kind: "stock",
    route: "maker",
    basePriceCents: 399,
    rights: "original",
    options: [],
  },
  // Cosmetics — ids and prices mirror extrasLogic.COSMETICS (the
  // canonical cosmetic catalog); one id space on purpose.
  { id: "frame-scarlet-gold", title: "Scarlet & Gold Frame", kind: "stock", route: "maker", basePriceCents: 399, rights: "original", options: [] },
  { id: "frame-night-ops", title: "Night Ops Frame", kind: "stock", route: "maker", basePriceCents: 299, rights: "original", options: [] },
  { id: "frame-woodland", title: "Woodland Frame", kind: "stock", route: "maker", basePriceCents: 299, rights: "original", options: [] },
  { id: "frame-dress-blues", title: "Dress Blues Frame", kind: "stock", route: "maker", basePriceCents: 499, rights: "original", options: [] },
  { id: "banner-liberty", title: "Liberty Banner", kind: "stock", route: "maker", basePriceCents: 299, rights: "original", options: [] },
  { id: "banner-ridgeline", title: "Ridgeline Banner", kind: "stock", route: "maker", basePriceCents: 199, rights: "original", options: [] },
  { id: "banner-old-glory", title: "Old Glory Banner", kind: "stock", route: "maker", basePriceCents: 399, rights: "original", options: [] },
  { id: "plate-stencil", title: "Stencil Callsign Plate", kind: "stock", route: "maker", basePriceCents: 199, rights: "original", options: [] },
  { id: "plate-brass", title: "Brass Callsign Plate", kind: "stock", route: "maker", basePriceCents: 299, rights: "original", options: [] },
  { id: "plate-dog-tags", title: "Dog Tag Plate", kind: "stock", route: "maker", basePriceCents: 299, rights: "original", options: [] },
  { id: "theme-night-ops", title: "Night Ops Theme", kind: "stock", route: "maker", basePriceCents: 299, rights: "original", options: [] },
  { id: "theme-woodland", title: "Woodland Theme", kind: "stock", route: "maker", basePriceCents: 199, rights: "original", options: [] },
  { id: "theme-scarlet-gold", title: "Scarlet & Gold Theme", kind: "stock", route: "maker", basePriceCents: 299, rights: "original", options: [] },
  { id: "poster-night-ops", title: "Run Poster \u2014 Night Ops Style", kind: "stock", route: "maker", basePriceCents: 199, rights: "original", options: [] },
  { id: "poster-scarlet-gold", title: "Run Poster \u2014 Scarlet & Gold Style", kind: "stock", route: "maker", basePriceCents: 199, rights: "original", options: [] },
  {
    id: "custom-shirt",
    title: "Custom Shirt",
    kind: "custom-shirt",
    route: "pod",
    basePriceCents: 2800,
    rights: "original",
    options: [
      { key: "style", choices: [ch("tee"), ch("long-sleeve", 400), ch("hoodie", 1200)] },
      {
        key: "size",
        choices: [ch("xs"), ch("s"), ch("m"), ch("l"), ch("xl"), ch("2xl", 200), ch("3xl", 200)],
      },
      {
        key: "color",
        choices: [ch("black"), ch("olive"), ch("coyote"), ch("navy"), ch("charcoal"), ch("white")],
      },
      {
        key: "location",
        choices: [ch("front"), ch("back"), ch("front-back", 600), ch("chest")],
      },
      { key: "decoration", choices: [ch("print"), ch("embroidery", 500)] },
    ],
  },
  {
    id: "custom-patch",
    title: "Custom Patch",
    kind: "custom-patch",
    route: "pod",
    basePriceCents: 1100,
    rights: "original",
    options: [
      {
        key: "shape",
        choices: [ch("round"), ch("shield"), ch("rectangle"), ch("die-cut", 300)],
      },
      { key: "size", choices: [ch("2in"), ch("3in", 200), ch("4in", 400)] },
      { key: "type", choices: [ch("embroidered"), ch("woven"), ch("pvc", 300)] },
      { key: "border", choices: [ch("merrowed"), ch("hot-cut"), ch("none")] },
      {
        key: "backing",
        choices: [ch("hook"), ch("loop-panel", 150), ch("iron-on"), ch("sew-on")],
      },
    ],
  },
];

/* ------------- Tier & branch pack SKUs (Dec 7, 2026) ------------- */
// Ported from the Muse preview per Christian's pack design
// (~/workspace/battle-book/cards/pack-tiers.md): five tier packs
// whose odds climb toward the named tier, and every tier also sold
// as a branch pack for each of the six branches, drawing only from
// that branch's pool. The draw specs live with the draw code below
// (PACK_TIER_SPECS / drawLegendsPackFor); this block is only the
// purchasable catalog entries. The pack names follow the Legends
// cards' own printed branch banners — the §7a no-branch-wordmarks
// rule governs the original-design merchandise above, not the
// Legends set's own packs, whose spec Christian wrote with branch
// names, colors, and emblems on the wrappers.
//
// PRICES (derived, flagged in the port report): the preview ladder
// ascends $2.99 → $14.99 across the five tiers, and the Rare tier
// anchors to the physical Mystery Pack's $9.99 (pack-tiers.md), so:
// Common $2.99, Uncommon $4.99 (= the base digital pack), Rare
// $9.99 (the anchor), Epic $12.99 (interpolated between the anchor
// and the ceiling), Legendary $14.99. Branch packs price the same
// as their tier's All Branches pack — the preview priced by tier,
// not by branch.

export const LEGENDS_BRANCHES: string[] = [
  "Marine Corps",
  "Army",
  "Navy",
  "Air Force",
  "Space Force",
  "Coast Guard",
];

export const LEGENDS_BRANCH_SLUGS: Record<string, string> = {
  "Marine Corps": "marines",
  Army: "army",
  Navy: "navy",
  "Air Force": "air-force",
  "Space Force": "space-force",
  "Coast Guard": "coast-guard",
};

export interface PackTierCatalogEntry {
  tier: LegendsTier;
  label: string;
  priceCents: number;
}

export const PACK_TIER_CATALOG: PackTierCatalogEntry[] = [
  { tier: "common", label: "Common", priceCents: 299 },
  { tier: "uncommon", label: "Uncommon", priceCents: 499 },
  { tier: "rare", label: "Rare", priceCents: 999 },
  { tier: "epic", label: "Epic", priceCents: 1299 },
  { tier: "legendary", label: "Legendary", priceCents: 1499 },
];

/** Product id of a tier pack: the All Branches pack when branch is
 * null, otherwise that branch's pack of the tier. */
export function packProductId(tier: LegendsTier, branch: string | null): string {
  return branch
    ? `legends-pack-${tier}-${LEGENDS_BRANCH_SLUGS[branch] ?? "all"}`
    : `legends-pack-${tier}`;
}

for (const entry of PACK_TIER_CATALOG) {
  OUTPOST_PRODUCTS.push({
    id: packProductId(entry.tier, null),
    title: `Legends ${entry.label} Pack \u2014 5 Cards`,
    kind: "stock",
    route: "maker",
    basePriceCents: entry.priceCents,
    rights: "original",
    options: [],
  });
  for (const branch of LEGENDS_BRANCHES) {
    OUTPOST_PRODUCTS.push({
      id: packProductId(entry.tier, branch),
      title: `${branch} Legends ${entry.label} Pack \u2014 5 Cards`,
      kind: "stock",
      route: "maker",
      basePriceCents: entry.priceCents,
      rights: "original",
      options: [],
    });
  }
}

export const OUTPOST_PRODUCT_BY_ID = new Map(OUTPOST_PRODUCTS.map((p) => [p.id, p]));

/** Flat placeholder shipping, visibly added at the order step (spec
 * §10.5: shipping is inside the price or visibly added — never a
 * checkout surprise). Tax stays 0 until Christian's accountant call
 * (spec §7d) and the order page says so. */
export const OUTPOST_SHIPPING_CENTS = 500;
export const OUTPOST_TAX_CENTS = 0;

/* ------------------------- Charity give-back ------------------------- */

/** The share of every order total that goes to the military charity
 * the buyer picks at checkout. This is THE place to change it: the
 * donation on each order is computed from this value server-side at
 * order time and stored on the order row, so changing the percent
 * later never rewrites an existing order's recorded donation. The
 * client mirrors the value for display only
 * (client/src/outpost.ts DONATION_PERCENT). Selection + tracking
 * only — no donation transfer happens in the app; the money moves
 * with the order's payment once checkout is live. */
export const DONATION_PERCENT = 10;

export interface OutpostCharity {
  id: string;
  name: string;
}

/** The give-back list: well-known military charities, plus the
 * no-preference option (the donation is split evenly across the
 * named charities). Ids are stored on the order; names are display.
 * The client carries the same ids/names with a one-line blurb each. */
export const OUTPOST_CHARITIES: OutpostCharity[] = [
  { id: "wounded-warrior-project", name: "Wounded Warrior Project" },
  { id: "fisher-house", name: "Fisher House Foundation" },
  { id: "gary-sinise-foundation", name: "Gary Sinise Foundation" },
  { id: "tunnel-to-towers", name: "Tunnel to Towers Foundation" },
  { id: "uso", name: "USO" },
  { id: "semper-fi-americas-fund", name: "Semper Fi & America's Fund" },
  { id: "homes-for-our-troops", name: "Homes For Our Troops" },
  { id: "split-evenly", name: "No preference — split evenly" },
];

export const OUTPOST_CHARITY_BY_ID = new Map(OUTPOST_CHARITIES.map((c) => [c.id, c]));

/** The charity preselected at checkout — a buyer can always change
 * it, and every order records an explicit pick. */
export const DEFAULT_CHARITY_ID = "split-evenly";

export function isValidCharityId(id: string): boolean {
  return OUTPOST_CHARITY_BY_ID.has(id);
}

/** Display name for a stored charity id; "" for legacy orders placed
 * before the give-back existed (and for any unknown id). */
export function charityName(id: string): string {
  return OUTPOST_CHARITY_BY_ID.get(id)?.name ?? "";
}

/** The donation recorded on an order: DONATION_PERCENT of the order
 * total, rounded to the nearest cent. */
export function computeDonationCents(totalCents: number): number {
  return Math.round((totalCents * DONATION_PERCENT) / 100);
}

export function isCustomKind(kind: OutpostProductKind): boolean {
  return kind === "custom-shirt" || kind === "custom-patch" || kind === "custom-coin";
}

/** Validates a member's configuration against the product's option
 * table. Returns an error string, or null when the configuration is
 * complete and every choice exists. Unknown keys are refused — the
 * server never prices a choice it doesn't know. */
export function validateConfiguration(
  product: OutpostProductDef,
  configuration: Record<string, string>,
): string | null {
  for (const key of Object.keys(configuration)) {
    if (!product.options.some((o) => o.key === key)) {
      return `Unknown option "${key}" for ${product.title}.`;
    }
  }
  for (const opt of product.options) {
    const value = configuration[opt.key];
    if (value === undefined || value === "") {
      return `Pick a ${opt.key} for ${product.title}.`;
    }
    if (!opt.choices.some((c) => c.value === value)) {
      return `"${value}" is not a ${opt.key} choice for ${product.title}.`;
    }
  }
  return null;
}

/** Unit price in cents: base + the chosen options' deltas. Null when
 * the configuration is invalid (see validateConfiguration). */
export function computeUnitPriceCents(
  product: OutpostProductDef,
  configuration: Record<string, string>,
): number | null {
  if (validateConfiguration(product, configuration) !== null) return null;
  let total = product.basePriceCents;
  for (const opt of product.options) {
    const choice = opt.choices.find((c) => c.value === configuration[opt.key]);
    if (choice) total += choice.deltaCents;
  }
  return total;
}

/** Human label for a configuration, e.g. "Tee · Black · L" — the
 * variant label stored on the order item (§8 Variant.label). */
export function variantLabel(
  product: OutpostProductDef,
  configuration: Record<string, string>,
): string {
  return product.options
    .map((o) => configuration[o.key] ?? "")
    .filter(Boolean)
    .join(" · ");
}

/** §7a in data: a licensed product cannot be active without a
 * license record reference. Original products activate freely. */
export function canActivateProduct(rights: OutpostRights, licenseRef: string): boolean {
  if (rights === "licensed") return licenseRef.trim().length > 0;
  return true;
}

/* --------------------------- Order lifecycle --------------------------- */

export type OutpostOrderStatus =
  | "received"
  | "proof-pending"
  | "proof-approved"
  | "proof-changes-requested"
  | "in-production"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export const OUTPOST_ORDER_STATUSES: OutpostOrderStatus[] = [
  "received",
  "proof-pending",
  "proof-approved",
  "proof-changes-requested",
  "in-production",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export interface TransitionCheck {
  status: OutpostOrderStatus;
  next: OutpostOrderStatus;
  /** The order contains at least one custom item. */
  hasCustomItems: boolean;
  /** Every custom item's current proof is approved. */
  allCustomProofsApproved: boolean;
  /** Shipment details supplied with this transition (for "shipped"). */
  carrier?: string;
  trackingNumber?: string;
}

/** The §5 state machine, enforced server-side on every transition.
 * Returns { ok: true } or { ok: false, reason } — the reason is
 * plain language the UI can show verbatim. */
export function validateTransition(c: TransitionCheck): { ok: boolean; reason: string } {
  const { status, next } = c;
  const bad = (reason: string) => ({ ok: false, reason });
  if (status === next) return bad(`The order is already ${status}.`);
  if (status === "cancelled" || status === "refunded") {
    return bad(`A ${status} order can't change state.`);
  }
  if (status === "delivered" && next !== "refunded") {
    return bad("A delivered order's only further state is a refund.");
  }
  switch (next) {
    case "proof-pending":
      if (!c.hasCustomItems) return bad("Only a custom order has proofs.");
      if (status !== "received" && status !== "proof-changes-requested") {
        return bad(`A proof can only be sent from Received or Proof changes requested — this order is ${status}.`);
      }
      return { ok: true, reason: "" };
    case "proof-approved":
      if (status !== "proof-pending") return bad("A proof can only be approved while one is pending.");
      return { ok: true, reason: "" };
    case "proof-changes-requested":
      if (status !== "proof-pending") return bad("Changes can only be requested while a proof is pending.");
      return { ok: true, reason: "" };
    case "in-production":
      if (c.hasCustomItems) {
        // §2b rule 4 — the core rule. No path around it exists in
        // this table: production for a custom order starts ONLY
        // from an approved proof.
        if (status !== "proof-approved") {
          return bad("Nothing custom is produced before the member approves the proof.");
        }
        if (!c.allCustomProofsApproved) {
          return bad("Every custom item's proof must be approved before production.");
        }
        return { ok: true, reason: "" };
      }
      if (status !== "received") {
        return bad(`A stock order enters production from Received — this order is ${status}.`);
      }
      return { ok: true, reason: "" };
    case "shipped":
      if (status !== "in-production") return bad("Only an order in production can be marked shipped.");
      if (!c.carrier || c.carrier.trim() === "") return bad("A carrier is required to mark an order shipped.");
      if (!c.trackingNumber || c.trackingNumber.trim() === "") {
        return bad("A tracking number is required to mark an order shipped.");
      }
      return { ok: true, reason: "" };
    case "delivered":
      if (status !== "shipped") return bad("Only a shipped order can be marked delivered.");
      return { ok: true, reason: "" };
    case "cancelled":
      if (status === "in-production" || status === "shipped") {
        return bad("An order in production or shipped can't be cancelled — refund it instead if it can't be fulfilled.");
      }
      return { ok: true, reason: "" };
    case "refunded":
      return { ok: true, reason: "" };
    case "received":
      return bad("An order can't move back to Received.");
  }
}

/* ------------------------------ Order ids ------------------------------ */

// Same unambiguous alphabet as squad invite codes (no 0/O, 1/I/L,
// 5/S, 2/Z, 8/B): OP-XXXXXX.
const ORDER_ID_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";

export function generateOrderId(random: () => number = Math.random): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ORDER_ID_ALPHABET[Math.floor(random() * ORDER_ID_ALPHABET.length)];
  }
  return `OP-${code}`;
}

/* ---------------------- Legends trading cards ---------------------- */

// The Legends set: Battle Book's military-history trading cards,
// sold in The Outpost only as the blind "Mystery Military Trading
// Cards — 5 Pack" above. This registry is the server's canonical
// copy of the set (ids, checklist numbers, names, rarity tiers);
// the client carries the same data plus the card art
// (client/src/legendsCards.ts) for the set gallery. The card art is
// the shop's own design work over public-domain historical photos.
//
// The pack draw runs HERE, server-side, at order time
// (createOutpostOrder): the cards each pack contains are drawn by
// drawLegendsPack and recorded on the order item (design.packDraw).
// A draw is never chosen by, or trusted from, the client.

export const MYSTERY_PACK_PRODUCT_ID = "mystery-card-pack";
export const LEGENDS_PACK_SIZE = 5;

export type LegendsTier = "legendary" | "epic" | "rare" | "uncommon" | "common";

export interface LegendsCardDef {
  id: string;
  /** Checklist number as printed on the card ("#001"); "" for the
   * secret cards, which are not on the checklist. */
  number: string;
  name: string;
  tier: LegendsTier;
  secret?: boolean;
  /** The card's branch pool: branch packs draw only from their own
   * branch's cards — numbered cards and that branch's secrets alike;
   * the all-branches draw ignores it. Set on every card: numbered
   * cards carry the branch of the banner printed on the card itself
   * (the two "U.S. Armed Forces" cards are "Joint" and belong only
   * to the all-branches pool), and every secret card carries its
   * branch, the Devil Duck included (Marine Corps). */
  branch?: string;
  /** App-only cards live in the Digital Binder only and are NEVER
   * physically fulfilled (the living-person rule: a card depicting a
   * living person is not printed without their okay). No card in
   * this registry carries the flag today — the Squad subset
   * (#011–#017) is not part of this registry at all — but the
   * dual-format fulfillment filter below honors it structurally. */
  appOnly?: boolean;
}

export const LEGENDS_CARDS: LegendsCardDef[] = [
  { id: "001-reckless", number: "#001", name: "Reckless", tier: "legendary", branch: "Marine Corps" },
  { id: "002-puller", number: "#002", name: "Chesty Puller", tier: "legendary", branch: "Marine Corps" },
  { id: "003-basilone", number: "#003", name: "John Basilone", tier: "rare", branch: "Marine Corps" },
  { id: "004-daly", number: "#004", name: "Dan Daly", tier: "uncommon", branch: "Marine Corps" },
  { id: "005-butler", number: "#005", name: "Smedley Butler", tier: "common", branch: "Marine Corps" },
  { id: "006-murphy", number: "#006", name: "Audie Murphy", tier: "epic", branch: "Army" },
  { id: "007-patton", number: "#007", name: "George S. Patton", tier: "legendary", branch: "Army" },
  { id: "008-iwo-jima", number: "#008", name: "Iwo Jima", tier: "rare", branch: "Marine Corps" },
  { id: "009-m1-garand", number: "#009", name: "M1 Garand", tier: "uncommon", branch: "Army" },
  { id: "010-normandy", number: "#010", name: "Normandy", tier: "common", branch: "Joint" },
  { id: "018-pearl-harbor", number: "#018", name: "Pearl Harbor", tier: "epic", branch: "Navy" },
  { id: "019-parris-island", number: "#019", name: "Parris Island", tier: "common", branch: "Marine Corps" },
  { id: "020-camp-pendleton", number: "#020", name: "Camp Pendleton", tier: "uncommon", branch: "Marine Corps" },
  { id: "021-twentynine-palms", number: "#021", name: "Twentynine Palms", tier: "common", branch: "Marine Corps" },
  { id: "022-camp-lejeune", number: "#022", name: "Camp Lejeune", tier: "uncommon", branch: "Marine Corps" },
  { id: "023-mary-walker", number: "#023", name: "Mary Edwards Walker", tier: "epic", branch: "Army" },
  { id: "024-william-carney", number: "#024", name: "William H. Carney", tier: "rare", branch: "Army" },
  { id: "025-thomas-custer", number: "#025", name: "Thomas Custer", tier: "uncommon", branch: "Army" },
  { id: "026-theodore-roosevelt", number: "#026", name: "Theodore Roosevelt", tier: "legendary", branch: "Army" },
  { id: "027-alvin-york", number: "#027", name: "Alvin C. York", tier: "epic", branch: "Army" },
  { id: "028-henry-johnson", number: "#028", name: "Henry Johnson", tier: "rare", branch: "Army" },
  { id: "029-eddie-rickenbacker", number: "#029", name: "Eddie Rickenbacker", tier: "rare", branch: "Army" },
  { id: "030-william-donovan", number: "#030", name: "William J. Donovan", tier: "uncommon", branch: "Army" },
  { id: "031-charles-lindbergh", number: "#031", name: "Charles A. Lindbergh", tier: "epic", branch: "Army" },
  { id: "032-b17", number: "#032", name: "B-17 Flying Fortress", tier: "rare", branch: "Army" },
  { id: "033-p51", number: "#033", name: "P-51 Mustang", tier: "rare", branch: "Army" },
  { id: "034-b52", number: "#034", name: "B-52 Stratofortress", tier: "rare", branch: "Air Force" },
  { id: "035-sr71", number: "#035", name: "SR-71 Blackbird", tier: "epic", branch: "Air Force" },
  { id: "036-f14", number: "#036", name: "F-14 Tomcat", tier: "rare", branch: "Navy" },
  { id: "037-gettysburg", number: "#037", name: "Gettysburg", tier: "epic", branch: "Army" },
  { id: "038-antietam", number: "#038", name: "Antietam", tier: "uncommon", branch: "Army" },
  { id: "039-valley-forge", number: "#039", name: "Valley Forge", tier: "uncommon", branch: "Army" },
  { id: "040-yorktown", number: "#040", name: "Yorktown", tier: "uncommon", branch: "Army" },
  { id: "041-san-juan-hill", number: "#041", name: "San Juan Hill", tier: "uncommon", branch: "Army" },
  { id: "042-belleau-wood", number: "#042", name: "Belleau Wood", tier: "rare", branch: "Marine Corps" },
  { id: "043-midway", number: "#043", name: "Midway", tier: "rare", branch: "Navy" },
  { id: "044-guadalcanal", number: "#044", name: "Guadalcanal", tier: "uncommon", branch: "Marine Corps" },
  { id: "045-tarawa", number: "#045", name: "Tarawa", tier: "uncommon", branch: "Marine Corps" },
  { id: "046-bastogne", number: "#046", name: "Bastogne", tier: "rare", branch: "Army" },
  { id: "047-desmond-doss", number: "#047", name: "Desmond Doss", tier: "legendary", branch: "Army" },
  { id: "048-douglas-macarthur", number: "#048", name: "Douglas MacArthur", tier: "legendary", branch: "Army" },
  { id: "049-theodore-roosevelt-jr", number: "#049", name: "Theodore Roosevelt Jr.", tier: "rare", branch: "Army" },
  { id: "050-daniel-inouye", number: "#050", name: "Daniel K. Inouye", tier: "rare", branch: "Army" },
  { id: "051-vernon-baker", number: "#051", name: "Vernon J. Baker", tier: "uncommon", branch: "Army" },
  { id: "052-tony-stein", number: "#052", name: "Tony Stein", tier: "uncommon", branch: "Marine Corps" },
  { id: "053-mitchell-paige", number: "#053", name: "Mitchell Paige", tier: "uncommon", branch: "Marine Corps" },
  { id: "054-douglas-munro", number: "#054", name: "Douglas A. Munro", tier: "epic", branch: "Coast Guard" },
  { id: "055-jack-lucas", number: "#055", name: "Jack Lucas", tier: "rare", branch: "Marine Corps" },
  { id: "056-richard-bong", number: "#056", name: "Richard I. Bong", tier: "epic", branch: "Army" },
  { id: "057-hector-cafferata", number: "#057", name: "Hector A. Cafferata Jr.", tier: "uncommon", branch: "Marine Corps" },
  { id: "058-roy-benavidez", number: "#058", name: "Roy P. Benavidez", tier: "epic", branch: "Army" },
  { id: "059-robert-howard", number: "#059", name: "Robert L. Howard", tier: "epic", branch: "Army" },
  { id: "060-james-stockdale", number: "#060", name: "James B. Stockdale", tier: "uncommon", branch: "Navy" },
  { id: "061-michael-murphy", number: "#061", name: "Michael P. Murphy", tier: "epic", branch: "Navy" },
  { id: "062-jason-dunham", number: "#062", name: "Jason L. Dunham", tier: "epic", branch: "Marine Corps" },
  { id: "063-a10", number: "#063", name: "A-10 Thunderbolt II", tier: "uncommon", branch: "Air Force" },
  { id: "064-huey", number: "#064", name: "UH-1 Huey", tier: "uncommon", branch: "Army" },
  { id: "065-sherman", number: "#065", name: "M4 Sherman", tier: "uncommon", branch: "Army" },
  { id: "066-abrams", number: "#066", name: "M1 Abrams", tier: "uncommon", branch: "Army" },
  { id: "067-jeep", number: "#067", name: "Willys MB Jeep", tier: "uncommon", branch: "Army" },
  { id: "068-john-paul-jones", number: "#068", name: "John Paul Jones", tier: "legendary", branch: "Navy" },
  { id: "069-david-farragut", number: "#069", name: "David G. Farragut", tier: "epic", branch: "Navy" },
  { id: "070-chester-nimitz", number: "#070", name: "Chester W. Nimitz", tier: "legendary", branch: "Navy" },
  { id: "071-doris-miller", number: "#071", name: "Doris Miller", tier: "rare", branch: "Navy" },
  { id: "072-annapolis", number: "#072", name: "U.S. Naval Academy", tier: "uncommon", branch: "Navy" },
  { id: "073-nas-pensacola", number: "#073", name: "NAS Pensacola", tier: "common", branch: "Navy" },
  { id: "074-uss-constitution", number: "#074", name: "USS Constitution", tier: "rare", branch: "Navy" },
  { id: "075-uss-enterprise", number: "#075", name: "USS Enterprise (CV-6)", tier: "epic", branch: "Navy" },
  { id: "076-william-pitsenbarger", number: "#076", name: "William H. Pitsenbarger", tier: "rare", branch: "Air Force" },
  { id: "077-john-levitow", number: "#077", name: "John L. Levitow", tier: "rare", branch: "Air Force" },
  { id: "078-leo-thorsness", number: "#078", name: "Leo K. Thorsness", tier: "epic", branch: "Air Force" },
  { id: "079-george-day", number: "#079", name: "George E. Day", tier: "rare", branch: "Air Force" },
  { id: "080-f4-phantom", number: "#080", name: "F-4 Phantom II", tier: "rare", branch: "Air Force" },
  { id: "081-b2-spirit", number: "#081", name: "B-2 Spirit", tier: "epic", branch: "Air Force" },
  { id: "082-c130-hercules", number: "#082", name: "C-130 Hercules", tier: "uncommon", branch: "Air Force" },
  { id: "083-ac130", number: "#083", name: "AC-130 Gunship", tier: "uncommon", branch: "Air Force" },
  { id: "084-bernard-schriever", number: "#084", name: "Bernard A. Schriever", tier: "rare", branch: "Space Force" },
  { id: "085-space-force-founding", number: "#085", name: "Founding of the Space Force", tier: "uncommon", branch: "Space Force" },
  { id: "086-vandenberg", number: "#086", name: "Vandenberg Space Force Base", tier: "uncommon", branch: "Space Force" },
  { id: "087-cape-canaveral", number: "#087", name: "Cape Canaveral", tier: "rare", branch: "Space Force" },
  { id: "088-peterson", number: "#088", name: "Peterson Space Force Base", tier: "common", branch: "Space Force" },
  { id: "089-gps-constellation", number: "#089", name: "GPS Constellation", tier: "uncommon", branch: "Space Force" },
  { id: "090-atlas-v", number: "#090", name: "Atlas V", tier: "common", branch: "Space Force" },
  { id: "091-x37b", number: "#091", name: "X-37B", tier: "uncommon", branch: "Space Force" },
  { id: "092-alexander-hamilton", number: "#092", name: "Alexander Hamilton", tier: "epic", branch: "Coast Guard" },
  { id: "093-joshua-james", number: "#093", name: "Joshua James", tier: "rare", branch: "Coast Guard" },
  { id: "094-ida-lewis", number: "#094", name: "Ida Lewis", tier: "uncommon", branch: "Coast Guard" },
  { id: "095-bernard-webber", number: "#095", name: "Bernard C. Webber", tier: "rare", branch: "Coast Guard" },
  { id: "096-uscg-academy", number: "#096", name: "U.S. Coast Guard Academy", tier: "common", branch: "Coast Guard" },
  { id: "097-uscgc-eagle", number: "#097", name: "USCGC Eagle", tier: "uncommon", branch: "Coast Guard" },
  { id: "098-cg-36500", number: "#098", name: "CG 36500", tier: "rare", branch: "Coast Guard" },
  { id: "099-uscgc-polar-star", number: "#099", name: "USCGC Polar Star", tier: "common", branch: "Coast Guard" },
  { id: "100-paul-smith", number: "#100", name: "Paul R. Smith", tier: "rare", branch: "Army" },
  { id: "101-ross-mcginnis", number: "#101", name: "Ross A. McGinnis", tier: "rare", branch: "Army" },
  { id: "102-gary-gordon", number: "#102", name: "Gary I. Gordon", tier: "epic", branch: "Army" },
  { id: "103-randall-shughart", number: "#103", name: "Randall D. Shughart", tier: "epic", branch: "Army" },
  { id: "104-john-chapman", number: "#104", name: "John A. Chapman", tier: "epic", branch: "Air Force" },
  { id: "105-jared-monti", number: "#105", name: "Jared C. Monti", tier: "rare", branch: "Army" },
  { id: "106-john-canley", number: "#106", name: "John L. Canley", tier: "rare", branch: "Marine Corps" },
  { id: "107-alwyn-cashe", number: "#107", name: "Alwyn C. Cashe", tier: "rare", branch: "Army" },
  { id: "108-ralph-puckett", number: "#108", name: "Ralph H. Puckett Jr.", tier: "rare", branch: "Army" },
  { id: "109-larry-taylor", number: "#109", name: "Larry L. Taylor", tier: "uncommon", branch: "Army" },
  { id: "110-pappy-boyington", number: "#110", name: "Gregory \"Pappy\" Boyington", tier: "epic", branch: "Marine Corps" },
  { id: "111-david-mccampbell", number: "#111", name: "David McCampbell", tier: "epic", branch: "Navy" },
  { id: "112-jimmy-doolittle", number: "#112", name: "Jimmy Doolittle", tier: "legendary", branch: "Army" },
  { id: "113-george-sakato", number: "#113", name: "George T. Sakato", tier: "uncommon", branch: "Army" },
  { id: "114-william-crawford", number: "#114", name: "William J. Crawford", tier: "uncommon", branch: "Army" },
  { id: "115-john-pinder", number: "#115", name: "John J. Pinder Jr.", tier: "uncommon", branch: "Army" },
  { id: "116-george-washington", number: "#116", name: "George Washington", tier: "legendary", branch: "Army" },
  { id: "117-john-lejeune", number: "#117", name: "John A. Lejeune", tier: "epic", branch: "Marine Corps" },
  { id: "118-grace-hopper", number: "#118", name: "Grace M. Hopper", tier: "epic", branch: "Navy" },
  { id: "119-chuck-yeager", number: "#119", name: "Chuck Yeager", tier: "epic", branch: "Air Force" },
  { id: "120-harriet-tubman", number: "#120", name: "Harriet Tubman", tier: "epic", branch: "Army" },
  { id: "121-navajo-code-talkers", number: "#121", name: "Navajo Code Talkers", tier: "epic", branch: "Marine Corps" },
  { id: "122-tuskegee-airmen", number: "#122", name: "Tuskegee Airmen", tier: "epic", branch: "Army" },
  { id: "123-merrills-marauders", number: "#123", name: "Merrill's Marauders", tier: "rare", branch: "Army" },
  { id: "124-wasp", number: "#124", name: "Women Airforce Service Pilots", tier: "rare", branch: "Air Force" },
  { id: "125-bull-halsey", number: "#125", name: "William F. \"Bull\" Halsey", tier: "epic", branch: "Navy" },
  { id: "126-omar-bradley", number: "#126", name: "Omar N. Bradley", tier: "epic", branch: "Army" },
  { id: "127-horace-carswell", number: "#127", name: "Horace S. Carswell Jr.", tier: "uncommon", branch: "Air Force" },
  { id: "128-raymond-knight", number: "#128", name: "Raymond L. Knight", tier: "uncommon", branch: "Air Force" },
  { id: "129-leon-vance", number: "#129", name: "Leon R. Vance", tier: "rare", branch: "Air Force" },
  { id: "130-john-walmsley", number: "#130", name: "John S. Walmsley Jr.", tier: "uncommon", branch: "Air Force" },
  { id: "131-george-davis-af", number: "#131", name: "George A. Davis Jr.", tier: "rare", branch: "Air Force" },
  { id: "132-charles-loring", number: "#132", name: "Charles J. Loring Jr.", tier: "uncommon", branch: "Air Force" },
  { id: "133-louis-sebille", number: "#133", name: "Louis J. Sebille", tier: "uncommon", branch: "Air Force" },
  { id: "134-bernard-fisher", number: "#134", name: "Bernard F. Fisher", tier: "rare", branch: "Air Force" },
  { id: "135-john-bulkeley", number: "#135", name: "John D. Bulkeley", tier: "rare", branch: "Navy" },
  { id: "136-eugene-fluckey", number: "#136", name: "Eugene B. Fluckey", tier: "rare", branch: "Navy" },
  { id: "137-richard-okane", number: "#137", name: "Richard H. O'Kane", tier: "rare", branch: "Navy" },
  { id: "138-samuel-dealey", number: "#138", name: "Samuel D. Dealey", tier: "uncommon", branch: "Navy" },
  { id: "139-john-finn", number: "#139", name: "John W. Finn", tier: "rare", branch: "Navy" },
  { id: "140-william-charette", number: "#140", name: "William R. Charette", tier: "uncommon", branch: "Navy" },
  { id: "141-william-foster", number: "#141", name: "William A. Foster", tier: "common", branch: "Marine Corps" },
  { id: "142-robert-mccard", number: "#142", name: "Robert H. McCard", tier: "common", branch: "Marine Corps" },
  { id: "143-wilson-watson", number: "#143", name: "Wilson D. Watson", tier: "uncommon", branch: "Marine Corps" },
  { id: "144-carlton-rouh", number: "#144", name: "Carlton R. Rouh", tier: "uncommon", branch: "Marine Corps" },
  { id: "145-robert-reem", number: "#145", name: "Robert D. Reem", tier: "common", branch: "Marine Corps" },
  { id: "146-daniel-matthews", number: "#146", name: "Daniel P. Matthews", tier: "common", branch: "Marine Corps" },
  { id: "147-robert-burke", number: "#147", name: "Robert C. Burke", tier: "common", branch: "Marine Corps" },
  { id: "148-william-morgan", number: "#148", name: "William D. Morgan", tier: "common", branch: "Marine Corps" },
  { id: "149-edward-dahlgren", number: "#149", name: "Edward C. Dahlgren", tier: "common", branch: "Army" },
  { id: "150-william-soderman", number: "#150", name: "William A. Soderman", tier: "common", branch: "Army" },
  { id: "151-francis-wai", number: "#151", name: "Francis B. Wai", tier: "uncommon", branch: "Army" },
  { id: "152-jose-lopez", number: "#152", name: "Jose M. Lopez", tier: "uncommon", branch: "Army" },
  { id: "153-nicholas-oresko", number: "#153", name: "Nicholas Oresko", tier: "common", branch: "Army" },
  { id: "154-james-burt", number: "#154", name: "James M. Burt", tier: "uncommon", branch: "Army" },
  { id: "155-arthur-beyer", number: "#155", name: "Arthur O. Beyer", tier: "common", branch: "Army" },
  { id: "156-francis-currey", number: "#156", name: "Francis S. Currey", tier: "uncommon", branch: "Army" },
  { id: "157-emil-kapaun", number: "#157", name: "Emil J. Kapaun", tier: "rare", branch: "Army" },
  { id: "158-hiroshi-miyamura", number: "#158", name: "Hiroshi H. Miyamura", tier: "uncommon", branch: "Army" },
  { id: "159-ernest-west", number: "#159", name: "Ernest E. West", tier: "common", branch: "Army" },
  { id: "160-ralph-pomeroy", number: "#160", name: "Ralph E. Pomeroy", tier: "common", branch: "Army" },
  { id: "161-edward-schowalter", number: "#161", name: "Edward R. Schowalter Jr.", tier: "common", branch: "Army" },
  { id: "162-donald-evans", number: "#162", name: "Donald W. Evans Jr.", tier: "common", branch: "Army" },
  { id: "163-gary-beikirch", number: "#163", name: "Gary B. Beikirch", tier: "uncommon", branch: "Army" },
  { id: "164-michael-novosel", number: "#164", name: "Michael J. Novosel", tier: "uncommon", branch: "Army" },
  { id: "165-charles-hagemeister", number: "#165", name: "Charles C. Hagemeister", tier: "common", branch: "Army" },
  { id: "166-don-jenkins", number: "#166", name: "Don J. Jenkins", tier: "common", branch: "Army" },
  { id: "167-olivia-hooker", number: "#167", name: "Olivia J. Hooker", tier: "uncommon", branch: "Coast Guard" },
  { id: "168-frank-erickson", number: "#168", name: "Frank A. Erickson", tier: "uncommon", branch: "Coast Guard" },
  { id: "169-inchon", number: "#169", name: "Inchon", tier: "rare", branch: "Army" },
  { id: "170-chosin-reservoir", number: "#170", name: "Chosin Reservoir", tier: "rare", branch: "Marine Corps" },
  { id: "171-khe-sanh", number: "#171", name: "Khe Sanh", tier: "rare", branch: "Marine Corps" },
  { id: "172-hue-city", number: "#172", name: "Hue City", tier: "uncommon", branch: "Marine Corps" },
  { id: "173-fallujah", number: "#173", name: "Fallujah", tier: "uncommon", branch: "Marine Corps" },
  { id: "174-okinawa", number: "#174", name: "Okinawa", tier: "rare", branch: "Army" },
  { id: "175-mcrd-san-diego", number: "#175", name: "MCRD San Diego", tier: "common", branch: "Marine Corps" },
  { id: "176-quantico", number: "#176", name: "Quantico", tier: "uncommon", branch: "Marine Corps" },
  { id: "177-fort-bragg", number: "#177", name: "Fort Bragg", tier: "uncommon", branch: "Army" },
  { id: "178-fort-benning", number: "#178", name: "Fort Benning", tier: "common", branch: "Army" },
  { id: "179-west-point", number: "#179", name: "West Point", tier: "rare", branch: "Army" },
  { id: "180-arlington", number: "#180", name: "Arlington National Cemetery", tier: "epic", branch: "Joint" },
  { id: "181-schriever-sfb", number: "#181", name: "Schriever Space Force Base", tier: "common", branch: "Space Force" },
  { id: "182-buckley-sfb", number: "#182", name: "Buckley Space Force Base", tier: "common", branch: "Space Force" },
  { id: "183-uss-missouri", number: "#183", name: "USS Missouri (BB-63)", tier: "rare", branch: "Navy" },
  { id: "184-m2-browning", number: "#184", name: "M2 Browning .50-cal", tier: "uncommon", branch: "Army" },
  { id: "185-thompson", number: "#185", name: "Thompson Submachine Gun", tier: "uncommon", branch: "Army" },
  { id: "186-kabar", number: "#186", name: "Ka-Bar Fighting Knife", tier: "uncommon", branch: "Marine Corps" },
  { id: "187-b29", number: "#187", name: "B-29 Superfortress", tier: "rare", branch: "Air Force" },
  { id: "188-himars", number: "#188", name: "M142 HIMARS", tier: "uncommon", branch: "Army" },
  { id: "189-v22-osprey", number: "#189", name: "V-22 Osprey", tier: "uncommon", branch: "Marine Corps" },
  { id: "190-f35b", number: "#190", name: "F-35B Lightning II", tier: "rare", branch: "Marine Corps" },
  { id: "191-f4u-corsair", number: "#191", name: "F4U Corsair", tier: "rare", branch: "Navy" },
  { id: "192-ah64-apache", number: "#192", name: "AH-64 Apache", tier: "uncommon", branch: "Army" },
  { id: "193-lcvp", number: "#193", name: "LCVP Higgins Boat", tier: "uncommon", branch: "Navy" },
  { id: "194-m16", number: "#194", name: "M16 Rifle", tier: "common", branch: "Army" },
  { id: "195-m1911", number: "#195", name: "M1911 Pistol", tier: "common", branch: "Army" },
  { id: "196-m777", number: "#196", name: "M777 Howitzer", tier: "common", branch: "Army" },
  { id: "197-delta-iv", number: "#197", name: "Delta IV", tier: "common", branch: "Space Force" },
  { id: "198-uscgc-storis", number: "#198", name: "USCGC Storis", tier: "uncommon", branch: "Coast Guard" },
  { id: "199-uscgc-escanaba", number: "#199", name: "USCGC Escanaba", tier: "uncommon", branch: "Coast Guard" },
  { id: "secret-devil-duck", number: "", name: "Devil Duck", tier: "legendary", secret: true, branch: "Marine Corps" },
  // Wave 2 secrets (Dec 7, 2026): five per branch, approved by
  // Christian from the candidate list. SECRET is its own tier above
  // Legendary; in this registry it is carried as tier "legendary" +
  // secret: true, exactly like the Devil Duck — the draw gives the
  // secret pool its own, rarer share of Legendary slots (below).
  { id: "secret-william-perkins", number: "", name: "William T. Perkins Jr.", tier: "legendary", secret: true, branch: "Marine Corps" },
  { id: "secret-hashmark-johnson", number: "", name: "Hashmark Johnson", tier: "legendary", secret: true, branch: "Marine Corps" },
  { id: "secret-guy-gabaldon", number: "", name: "Guy Gabaldon", tier: "legendary", secret: true, branch: "Marine Corps" },
  { id: "secret-chuck-mawhinney", number: "", name: "Chuck Mawhinney", tier: "legendary", secret: true, branch: "Marine Corps" },
  { id: "secret-first-flag-suribachi", number: "", name: "The First Flag at Suribachi", tier: "legendary", secret: true, branch: "Marine Corps" },
  { id: "secret-ghost-army", number: "", name: "The Ghost Army", tier: "legendary", secret: true, branch: "Army" },
  { id: "secret-tibor-rubin", number: "", name: "Tibor Rubin", tier: "legendary", secret: true, branch: "Army" },
  { id: "secret-ritchie-boys", number: "", name: "The Ritchie Boys", tier: "legendary", secret: true, branch: "Army" },
  { id: "secret-ruby-bradley", number: "", name: "Ruby Bradley", tier: "legendary", secret: true, branch: "Army" },
  { id: "secret-eddie-slovik", number: "", name: "Eddie Slovik", tier: "legendary", secret: true, branch: "Army" },
  { id: "secret-uss-indianapolis", number: "", name: "USS Indianapolis", tier: "legendary", secret: true, branch: "Navy" },
  { id: "secret-ernest-evans", number: "", name: "Ernest E. Evans", tier: "legendary", secret: true, branch: "Navy" },
  { id: "secret-golden-thirteen", number: "", name: "The Golden Thirteen", tier: "legendary", secret: true, branch: "Navy" },
  { id: "secret-uss-barb", number: "", name: "USS Barb", tier: "legendary", secret: true, branch: "Navy" },
  { id: "secret-hopper-moth", number: "", name: "Grace Hopper's Moth", tier: "legendary", secret: true, branch: "Navy" },
  { id: "secret-lance-sijan", number: "", name: "Lance Sijan", tier: "legendary", secret: true, branch: "Air Force" },
  { id: "secret-bat-21", number: "", name: "Bat 21", tier: "legendary", secret: true, branch: "Air Force" },
  { id: "secret-operation-bolo", number: "", name: "Operation Bolo", tier: "legendary", secret: true, branch: "Air Force" },
  { id: "secret-project-corona", number: "", name: "Project Corona", tier: "legendary", secret: true, branch: "Air Force" },
  { id: "secret-steven-bennett", number: "", name: "Steven Bennett", tier: "legendary", secret: true, branch: "Air Force" },
  { id: "secret-project-west-ford", number: "", name: "Project West Ford", tier: "legendary", secret: true, branch: "Space Force" },
  { id: "secret-vela-incident", number: "", name: "The Vela Incident", tier: "legendary", secret: true, branch: "Space Force" },
  { id: "secret-gps-public-day", number: "", name: "The Day GPS Went Public", tier: "legendary", secret: true, branch: "Space Force" },
  { id: "secret-x37b-secret-missions", number: "", name: "The X-37B's Secret Missions", tier: "legendary", secret: true, branch: "Space Force" },
  { id: "secret-starfish-prime", number: "", name: "Starfish Prime", tier: "legendary", secret: true, branch: "Space Force" },
  { id: "secret-overland-relief", number: "", name: "The Overland Relief Expedition", tier: "legendary", secret: true, branch: "Coast Guard" },
  { id: "secret-marcus-hanna", number: "", name: "Marcus Hanna", tier: "legendary", secret: true, branch: "Coast Guard" },
  { id: "secret-john-cullen", number: "", name: "John Cullen", tier: "legendary", secret: true, branch: "Coast Guard" },
  { id: "secret-uscgc-taney", number: "", name: "USCGC Taney", tier: "legendary", secret: true, branch: "Coast Guard" },
  { id: "secret-uscgc-tamaroa", number: "", name: "USCGC Tamaroa", tier: "legendary", secret: true, branch: "Coast Guard" },
];

export const LEGENDS_CARD_BY_ID = new Map(LEGENDS_CARDS.map((c) => [c.id, c]));

/** Pull odds per card slot, in percent — the same numbers the
 * product page prints (client/src/legendsCards.ts mirrors them for
 * display). They sum to 100. Within a tier, every numbered card of
 * that tier is equally likely. Duplicates are possible: slots are
 * drawn independently, with no de-duplication. */
export const LEGENDS_TIER_ODDS: { tier: LegendsTier; percent: number }[] = [
  { tier: "common", percent: 40 },
  { tier: "uncommon", percent: 30 },
  { tier: "rare", percent: 18 },
  { tier: "epic", percent: 9 },
  { tier: "legendary", percent: 3 },
];

/** Secret cards can only appear in a Legendary slot, and only this
 * share of Legendary slots produce a secret instead of a numbered
 * Legendary card — an effective 0.3% of all slots, the rate the
 * Devil Duck set as the set's only secret. Wave 2 (Dec 7, 2026)
 * grew the secret pool to 31 cards (five per branch plus the Duck);
 * the AGGREGATE secret rate stays at that precedent, so each
 * individual secret is rarer than the Duck ever was solo. */
export const LEGENDS_SECRET_SHARE_OF_LEGENDARY = 0.1;

/** Every secret card in the set, the Devil Duck included. */
export const LEGENDS_SECRET_CARDS = LEGENDS_CARDS.filter((c) => c.secret);

/** Draws one secret card id. With no branch, the pick is uniform
 * across the whole secret pool (the all-branches pool). With a
 * branch, the pick is uniform across that branch's secrets only —
 * how branch packs draw (a branch with no secrets falls back to the
 * whole pool, so the draw never fails). */
export function drawLegendsSecret(
  random: () => number = Math.random,
  branch?: string,
): string {
  const branchPool = branch
    ? LEGENDS_SECRET_CARDS.filter((c) => c.branch === branch)
    : [];
  const pool = branchPool.length > 0 ? branchPool : LEGENDS_SECRET_CARDS;
  const pick = pool[Math.floor(random() * pool.length)] ?? pool[0];
  return pick ? pick.id : "secret-devil-duck";
}

/** Draws one card slot and returns the card's id. */
export function drawLegendsCard(random: () => number = Math.random): string {
  const roll = random() * 100;
  let tier: LegendsTier = "legendary";
  let acc = 0;
  for (const o of LEGENDS_TIER_ODDS) {
    acc += o.percent;
    if (roll < acc) {
      tier = o.tier;
      break;
    }
  }
  if (tier === "legendary" && random() < LEGENDS_SECRET_SHARE_OF_LEGENDARY) {
    return drawLegendsSecret(random);
  }
  const pool = LEGENDS_CARDS.filter((c) => c.tier === tier && !c.secret);
  const pick = pool[Math.floor(random() * pool.length)] ?? pool[0];
  // Unreachable in practice — every tier has at least one numbered
  // card — but the draw must never return an unknown id.
  return pick ? pick.id : "001-reckless";
}

/** Draws one pack: LEGENDS_PACK_SIZE independent card slots. */
export function drawLegendsPack(random: () => number = Math.random): string[] {
  return Array.from({ length: LEGENDS_PACK_SIZE }, () => drawLegendsCard(random));
}

/* ---------------- Tier & branch pack draws ---------------- */
// The odds tables below are Christian's pack-tiers.md spec: each
// tier pack's per-slot odds shift toward its named tier, every tier
// pack from Uncommon up guarantees at least one slot at its tier or
// better (a secret counts — it rides the Legendary slot — but a
// guarantee slot itself is always a NUMBERED card: a secret is
// never guaranteed), and the Legendary pack's first slot is always
// a numbered Legendary. The secret rate inside every table is the
// standard one — 10% of Legendary slots — so the aggregate secret
// rate stays ~0.3% of slots at standard odds and lower in the
// low-tier packs, exactly as the spec prints it.

export interface PackTierSpec {
  tier: LegendsTier;
  /** Per-slot odds in percent; sums to 100. The legendary percent
   * is the per-slot Legendary rate (secrets ride inside it). */
  odds: { tier: LegendsTier; percent: number }[];
  /** At least one slot at this tier or better; null = no floor. */
  floor: LegendsTier | null;
  /** Slot 1 is always a numbered card of the named tier. */
  firstSlotNamedTier?: boolean;
}

export const PACK_TIER_SPECS: Record<LegendsTier, PackTierSpec> = {
  common: {
    tier: "common",
    floor: null,
    odds: [
      { tier: "common", percent: 55 },
      { tier: "uncommon", percent: 30 },
      { tier: "rare", percent: 10 },
      { tier: "epic", percent: 4.5 },
      { tier: "legendary", percent: 0.5 },
    ],
  },
  uncommon: {
    tier: "uncommon",
    floor: "uncommon",
    odds: [
      { tier: "common", percent: 45 },
      { tier: "uncommon", percent: 33 },
      { tier: "rare", percent: 14 },
      { tier: "epic", percent: 7 },
      { tier: "legendary", percent: 1 },
    ],
  },
  rare: {
    tier: "rare",
    floor: "rare",
    odds: [
      { tier: "common", percent: 35 },
      { tier: "uncommon", percent: 32 },
      { tier: "rare", percent: 20 },
      { tier: "epic", percent: 11 },
      { tier: "legendary", percent: 2 },
    ],
  },
  epic: {
    tier: "epic",
    floor: "epic",
    odds: [
      { tier: "common", percent: 25 },
      { tier: "uncommon", percent: 30 },
      { tier: "rare", percent: 24 },
      { tier: "epic", percent: 16 },
      { tier: "legendary", percent: 5 },
    ],
  },
  legendary: {
    tier: "legendary",
    floor: "legendary",
    firstSlotNamedTier: true,
    odds: [
      { tier: "common", percent: 20 },
      { tier: "uncommon", percent: 28 },
      { tier: "rare", percent: 26 },
      { tier: "epic", percent: 21 },
      { tier: "legendary", percent: 5 },
    ],
  },
};

const LEGENDS_TIER_RANK: Record<LegendsTier, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
};

/** Numbered cards of one tier inside a branch scope (null branch =
 * the whole set, Joint cards included). */
function legendsNumberedPool(branch: string | null, tier: LegendsTier): LegendsCardDef[] {
  return LEGENDS_CARDS.filter(
    (c) => !c.secret && c.tier === tier && (branch === null || c.branch === branch),
  );
}

/** Draws one NUMBERED card of an exact tier inside a branch scope.
 * When the scope has no numbered card of that tier (rarity
 * integrity leaves real gaps — the Air Force, Space Force, and
 * Coast Guard pools have no numbered Legendary today), the draw
 * falls to the scope's best available tier: higher tiers first,
 * then lower, so a guarantee degrades to the pool's best honest
 * card instead of failing or inventing one. */
function drawLegendsNumberedOfTier(
  branch: string | null,
  tier: LegendsTier,
  random: () => number,
): string {
  const tiersByRank = (Object.keys(LEGENDS_TIER_RANK) as LegendsTier[]).sort(
    (a, b) => LEGENDS_TIER_RANK[a] - LEGENDS_TIER_RANK[b],
  );
  const want = LEGENDS_TIER_RANK[tier];
  const order = [
    tier,
    ...tiersByRank.filter((t) => LEGENDS_TIER_RANK[t] > want),
    ...tiersByRank.filter((t) => LEGENDS_TIER_RANK[t] < want).reverse(),
  ];
  for (const t of order) {
    const pool = legendsNumberedPool(branch, t);
    if (pool.length > 0) {
      const pick = pool[Math.floor(random() * pool.length)] ?? pool[0];
      if (pick) return pick.id;
    }
  }
  return "001-reckless"; // unreachable: every scope holds numbered cards
}

/** Draws one slot from a tier pack's odds table inside a branch
 * scope. Tiers the scope cannot fill drop out and the remaining
 * odds renormalize — a branch pack never deals another branch's
 * card, and never a Joint card. Legendary slots carry the standard
 * secret share, drawn from the scope's own secret pool. */
function drawTierPackSlot(
  spec: PackTierSpec,
  branch: string | null,
  random: () => number,
): string {
  // A tier drops out of the table only when the scope cannot fill
  // it at all. The Legendary tier NEVER drops out: even where a
  // branch pool holds no numbered Legendary, a Legendary slot can
  // still produce that branch's secret (the secret share below) —
  // and when the secret roll misses, the numbered draw degrades to
  // the scope's best tier (drawLegendsNumberedOfTier).
  const available = spec.odds.filter(
    (o) =>
      o.percent > 0 &&
      (o.tier === "legendary" || legendsNumberedPool(branch, o.tier).length > 0),
  );
  const table = available.length > 0 ? available : spec.odds;
  const total = table.reduce((s, o) => s + o.percent, 0);
  const roll = random() * total;
  let tier: LegendsTier = table[table.length - 1]?.tier ?? "common";
  let acc = 0;
  for (const o of table) {
    acc += o.percent;
    if (roll < acc) {
      tier = o.tier;
      break;
    }
  }
  if (tier === "legendary" && random() < LEGENDS_SECRET_SHARE_OF_LEGENDARY) {
    return drawLegendsSecret(random, branch ?? undefined);
  }
  return drawLegendsNumberedOfTier(branch, tier, random);
}

/** Draws one tier pack (all-branches when branch is null), with the
 * spec's floor guarantee and first-slot rule applied. */
export function drawLegendsTierPack(
  spec: PackTierSpec,
  branch: string | null,
  random: () => number = Math.random,
): string[] {
  const pack: string[] = [];
  for (let i = 0; i < LEGENDS_PACK_SIZE; i++) {
    if (i === 0 && spec.firstSlotNamedTier) {
      pack.push(drawLegendsNumberedOfTier(branch, spec.tier, random));
    } else {
      pack.push(drawTierPackSlot(spec, branch, random));
    }
  }
  if (spec.floor !== null) {
    const floorRank = LEGENDS_TIER_RANK[spec.floor];
    const meets = pack.some((id) => {
      const card = LEGENDS_CARD_BY_ID.get(id);
      return card !== undefined && LEGENDS_TIER_RANK[card.tier] >= floorRank;
    });
    if (!meets) {
      // The guarantee slot is always a numbered card — a secret is
      // never guaranteed (pack-tiers.md). Slot 1 keeps the
      // first-slot rule when the pack has one.
      const idx = spec.firstSlotNamedTier ? LEGENDS_PACK_SIZE - 1 : 0;
      pack[idx] = drawLegendsNumberedOfTier(branch, spec.floor, random);
    }
  }
  return pack;
}

export interface PackProductSpec {
  /** "standard" = the mystery/digital packs (standard odds, whole
   * set); "tier" = a tier pack spec, optionally branch-scoped. */
  kind: "standard" | "tier";
  tier?: LegendsTier;
  branch?: string | null;
}

/** Every purchasable Legends pack product and how it draws. The
 * mystery pack is the physical-native standard pack; the digital
 * pack and all 35 tier/branch SKUs are digital-native (delivered
 * in-app as sealed packs; the dual-format rule prints their twin
 * in "both"/"physical" format like the digital pack's). */
export const PACK_PRODUCT_SPECS = new Map<string, PackProductSpec>([
  [MYSTERY_PACK_PRODUCT_ID, { kind: "standard" }],
  ["legends-digital-pack", { kind: "standard" }],
]);
for (const entry of PACK_TIER_CATALOG) {
  PACK_PRODUCT_SPECS.set(packProductId(entry.tier, null), {
    kind: "tier",
    tier: entry.tier,
    branch: null,
  });
  for (const branch of LEGENDS_BRANCHES) {
    PACK_PRODUCT_SPECS.set(packProductId(entry.tier, branch), {
      kind: "tier",
      tier: entry.tier,
      branch,
    });
  }
}

export function isPackProductId(productId: string): boolean {
  return PACK_PRODUCT_SPECS.has(productId);
}

/** The digital-native pack products (everything except the physical
 * mystery pack): their draws seal into the buyer's unopened packs
 * instead of shipping by default. */
export const DIGITAL_NATIVE_PACK_PRODUCT_IDS: string[] = [...PACK_PRODUCT_SPECS.keys()].filter(
  (id) => id !== MYSTERY_PACK_PRODUCT_ID,
);

/** Draws one pack for any pack product: the standard packs use the
 * original drawLegendsPack unchanged (odds untouched); tier and
 * branch packs use their spec's table and pool. */
export function drawLegendsPackFor(
  productId: string,
  random: () => number = Math.random,
): string[] {
  const spec = PACK_PRODUCT_SPECS.get(productId);
  if (!spec || spec.kind === "standard" || !spec.tier) return drawLegendsPack(random);
  return drawLegendsTierPack(PACK_TIER_SPECS[spec.tier], spec.branch ?? null, random);
}

/* ------------------- Dual-format card packs ------------------- */
// Christian's rule (Dec 7, 2026): buying Legends cards in either
// format grants BOTH formats by default — a physical pack's draw
// also lands in the buyer's Digital Binder (as a sealed twin pack),
// and a digital pack's draw is also printed and shipped — unless the
// buyer selects at purchase that they want only one format. The
// format rides on the pack line's design; the server normalizes it
// (anything unrecognized, or absent, means "both").

export type PackFormat = "both" | "physical" | "digital";

export const PACK_FORMATS: PackFormat[] = ["both", "physical", "digital"];

/** Normalizes a client-sent pack format. Absent or unrecognized
 * values default to "both" — the dual-format default. */
export function normalizePackFormat(raw: unknown): PackFormat {
  return raw === "physical" || raw === "digital" ? raw : "both";
}

/** A card can be printed and shipped unless it is flagged app-only.
 * Unknown ids are never fulfillable. */
export function isPhysicallyFulfillable(cardId: string): boolean {
  const card = LEGENDS_CARD_BY_ID.get(cardId);
  return !!card && card.appOnly !== true;
}

/** The physically-fulfillable subset of a draw, order preserved —
 * what a digital pack's physical twin actually ships. */
export function physicalFulfillableDraw(ids: string[]): string[] {
  return ids.filter((id) => isPhysicallyFulfillable(id));
}
