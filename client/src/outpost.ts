// The Outpost — the shop inside Battle Book (spec:
// ~/workspace/battle-book/shop-spec.md). This module is the DISPLAY
// catalog: copy, option labels, design choices, and placeholder
// prices. The server's price table (server/src/outpostLogic.ts) is
// canonical for money — ids, base prices, option keys, choice
// values, and deltas here MUST match it, and the build probe
// compares the two field by field. Admin price/active overrides
// (getOutpostState) merge over this catalog at runtime.
//
// §7a discipline, in data: every product is rights "original" —
// original/generic designs only. No branch marks, insignia, unit
// designs, rank designs, seals, or service wordmarks appear in any
// title, description, emblem, or design option in this file, and
// the probe greps for them. The standing disclaimer below posts in
// the section header.

import imgCoinSomeGaveAll from "./assets/outpost/coin-some-gave-all.webp";
import imgCoinHurryUpAndWait from "./assets/outpost/coin-hurry-up-and-wait.webp";
import imgTeeSafetyBrief from "./assets/outpost/tee-safety-brief.webp";
import imgPatchPoppy from "./assets/outpost/patch-poppy.webp";
import imgTeeSpartan from "./assets/outpost/tee-spartan.webp";
import imgPatchEmbraceTheSuck from "./assets/outpost/patch-embrace-the-suck.webp";
import imgCoinCitizenSoldier from "./assets/outpost/coin-citizen-soldier.webp";
import imgTeeMreSommelier from "./assets/outpost/tee-mre-sommelier.webp";

export const OUTPOST_DISCLAIMER =
  "Battle Book is an independent shop and is not affiliated with or endorsed by the U.S. Marine Corps or the Department of Defense.";

/** Checkout gate (spec §10 decisions still open: POD provider,
 * business form, Stripe account). While false, the payment step
 * shows its plain "Checkout opens soon" state and orders are placed
 * as unpaid requests — the intake, proof, production, and shipping
 * loop all run, but no money moves and no card is ever asked for.
 * The server carries the same flag; the server's copy governs. */
export const OUTPOST_CHECKOUT_ENABLED = false;

export const OUTPOST_PROOF_NOTE =
  "Custom items are proofed before production — the maker sends you a digital proof, and nothing is made until you approve it here in the app.";

export const OUTPOST_QUALITY_NOTE =
  "Print quality: vector art or a 300-dpi image prints sharp; a screenshot will print like a screenshot. If your art is low-resolution, the maker will say so on the proof before anything is produced.";

/** Coins are Step 2 (spec §11): listed with their approved prices as
 * pre-order batch designs, but batch ordering is gated with checkout
 * — the coin page says so plainly instead of taking an order. */
export const OUTPOST_COIN_BATCH_NOTE =
  "Batch opens soon. Challenge coins aren't struck one at a time: a design opens as a pre-order batch, members commit against the mint minimum (50–100 per design), the batch is struck once it funds, and a batch that doesn't fund refunds in full. Until the first batch opens, this page is the design and the price — no coin can be ordered yet.";

export type OutpostKind = "stock" | "custom-shirt" | "custom-patch" | "custom-coin";
export type OutpostRouteName = "pod" | "maker" | "coin-batch";

export interface OutpostChoice {
  value: string;
  label: string;
  deltaCents: number;
}
export interface OutpostOption {
  key: string;
  label: string;
  choices: OutpostChoice[];
}
export interface OutpostProduct {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  kind: OutpostKind;
  route: OutpostRouteName;
  basePriceCents: number;
  /** True while a price is an undecided placeholder an admin can
   * change in the app. The eight designs carry Christian-approved
   * prices (Dec 5, 2026) as admin-editable defaults — false. The two
   * custom configurators are still placeholders — true. */
  pricePlaceholder: boolean;
  productionNote: string;
  /** Extra days the proof loop adds, for customs (spec §2b rule 5). */
  proofDays?: number;
  /** Product image (the approved design preview), when one exists. */
  image?: string;
  options: OutpostOption[];
  rights: "original" | "licensed";
}

const c = (value: string, label: string, deltaCents = 0): OutpostChoice => ({
  value,
  label,
  deltaCents,
});
const opt = (key: string, label: string, choices: OutpostChoice[]): OutpostOption => ({
  key,
  label,
  choices,
});

const TEE_SIZE_OPTION = opt("size", "Size", [
  c("s", "S"),
  c("m", "M"),
  c("l", "L"),
  c("xl", "XL"),
  c("2xl", "2XL (+$2)", 200),
  c("3xl", "3XL (+$2)", 200),
]);
const COIN_BATCH_PRODUCTION_NOTE =
  "Sold in pre-order batches — a batch opens when enough members commit, and the coins are struck once it funds. Batch opens soon.";
const POD_TEE_PRODUCTION_NOTE =
  "Printed to order — produced in 2–4 business days, then shipped with tracking.";
const MAKER_STOCK_PRODUCTION_NOTE = "In the maker's stock — ships in 2–3 business days with tracking.";

/** The starter catalog: the eight designs Christian approved on
 * Dec 5, 2026 (names + prices are his, loaded as admin-editable
 * defaults), followed by the two custom configurators from the
 * spec. All original/generic designs, rights "original". */
export const OUTPOST_PRODUCTS: OutpostProduct[] = [
  {
    id: "some-gave-all-coin",
    title: "\u201CSome Gave All\u201D Memorial Coin",
    subtitle: "Challenge coin · antique bronze",
    description:
      "The battlefield cross on the front, laurel and \u201CLest We Forget\u201D on the back, struck in antique bronze. All gave some — this one is for the ones who gave all.",
    kind: "stock",
    route: "coin-batch",
    basePriceCents: 2499,
    pricePlaceholder: false,
    productionNote: COIN_BATCH_PRODUCTION_NOTE,
    image: imgCoinSomeGaveAll,
    options: [],
    rights: "original",
  },
  {
    id: "hurry-up-and-wait-coin",
    title: "\u201CHurry Up and Wait\u201D Coin",
    subtitle: "Challenge coin · the official coin of waiting",
    description:
      "A skeleton still holding deli ticket 047, with \u201CNow Serving 047\u201D on the back. If you have ever hurried up just to wait, this coin already has your number.",
    kind: "stock",
    route: "coin-batch",
    basePriceCents: 1999,
    pricePlaceholder: false,
    productionNote: COIN_BATCH_PRODUCTION_NOTE,
    image: imgCoinHurryUpAndWait,
    options: [],
    rights: "original",
  },
  {
    id: "safety-brief-tee",
    title: "\u201CI Survived Another Safety Brief\u201D Tee",
    subtitle: "Stock tee · printed to order",
    description:
      "You sat through it, you stayed awake for most of it, and you did not touch a single thing you were told not to touch. You earned the shirt.",
    kind: "stock",
    route: "pod",
    basePriceCents: 2999,
    pricePlaceholder: false,
    productionNote: POD_TEE_PRODUCTION_NOTE,
    image: imgTeeSafetyBrief,
    options: [TEE_SIZE_OPTION],
    rights: "original",
  },
  {
    id: "poppy-patch",
    title: "\u201CLest We Forget\u201D Poppy Patch",
    subtitle: "Embroidered shield patch · poppy & laurel",
    description:
      "An embroidered shield carrying the remembrance poppy and laurel — for the pack, the jacket, and the days we stop and remember.",
    kind: "stock",
    route: "maker",
    basePriceCents: 1299,
    pricePlaceholder: false,
    productionNote: MAKER_STOCK_PRODUCTION_NOTE,
    image: imgPatchPoppy,
    options: [
      opt("backing", "Backing", [
        c("hook", "Hook (sticks to loop panels)"),
        c("iron-on", "Iron-on"),
        c("sew-on", "Sew-on"),
      ]),
    ],
    rights: "original",
  },
  {
    id: "spartan-tee",
    title: "\u201CHonor the Fallen\u201D Spartan Tee",
    subtitle: "Stock tee · printed to order",
    description:
      "A Spartan helm over a simple charge: honor the fallen. No slogans to explain, nothing to qualify — wear it like you mean it.",
    kind: "stock",
    route: "pod",
    basePriceCents: 2999,
    pricePlaceholder: false,
    productionNote: POD_TEE_PRODUCTION_NOTE,
    image: imgTeeSpartan,
    options: [TEE_SIZE_OPTION],
    rights: "original",
  },
  {
    id: "embrace-the-suck-patch",
    title: "\u201CEmbrace the Suck\u201D Patch",
    subtitle: "PVC morale patch · hook-backed",
    description:
      "A PVC cactus that thrives on neglect, heat, and terrible conditions — just like you. Hook-backed and ready to ride out whatever the day is serving.",
    kind: "stock",
    route: "maker",
    basePriceCents: 1199,
    pricePlaceholder: false,
    productionNote: MAKER_STOCK_PRODUCTION_NOTE,
    image: imgPatchEmbraceTheSuck,
    options: [],
    rights: "original",
  },
  {
    id: "citizen-soldier-coin",
    title: "\u201CThe Citizen Soldier\u201D Heritage Coin",
    subtitle: "Challenge coin · antique silver",
    description:
      "The Minuteman on the front, thirteen stars and \u201CSince 1775\u201D on the back, struck in antique silver — for everyone who answers the call from civilian life.",
    kind: "stock",
    route: "coin-batch",
    basePriceCents: 2299,
    pricePlaceholder: false,
    productionNote: COIN_BATCH_PRODUCTION_NOTE,
    image: imgCoinCitizenSoldier,
    options: [],
    rights: "original",
  },
  {
    id: "mre-sommelier-tee",
    title: "\u201CMRE Sommelier\u201D Tee",
    subtitle: "Stock tee · printed to order",
    description:
      "Tasting notes: jalape\u00F1o cheese spread up front, a bold beef-stew finish, hints of tiny hot sauce. The sommelier has sampled every menu so you don't have to.",
    kind: "stock",
    route: "pod",
    basePriceCents: 2999,
    pricePlaceholder: false,
    productionNote: POD_TEE_PRODUCTION_NOTE,
    image: imgTeeMreSommelier,
    options: [TEE_SIZE_OPTION],
    rights: "original",
  },
  {
    id: "custom-shirt",
    title: "Custom Shirt",
    subtitle: "Your words or your art, proofed before it's made",
    description:
      "Configure the shirt, add up to three lines of your own text (or upload your artwork), and the maker sends a digital proof before anything is printed or stitched. Reunion shirts, section shirts, inside jokes made permanent — your design, your approval, then production.",
    kind: "custom-shirt",
    route: "pod",
    basePriceCents: 2800,
    pricePlaceholder: true,
    productionNote:
      "Proofed before production — add 2 days for proofing, then 2–4 business days to produce, then shipping with tracking.",
    proofDays: 2,
    options: [
      opt("style", "Base style", [
        c("tee", "Tee"),
        c("long-sleeve", "Long-sleeve (+$4)", 400),
        c("hoodie", "Hoodie (+$12)", 1200),
      ]),
      opt("size", "Size", [
        c("xs", "XS"),
        c("s", "S"),
        c("m", "M"),
        c("l", "L"),
        c("xl", "XL"),
        c("2xl", "2XL (+$2)", 200),
        c("3xl", "3XL (+$2)", 200),
      ]),
      opt("color", "Color", [
        c("black", "Black"),
        c("olive", "Olive"),
        c("coyote", "Coyote"),
        c("navy", "Navy"),
        c("charcoal", "Charcoal"),
        c("white", "White"),
      ]),
      opt("location", "Print location", [
        c("front", "Front"),
        c("back", "Back"),
        c("front-back", "Front + back (+$6)", 600),
        c("chest", "Chest (pocket-size)"),
      ]),
      opt("decoration", "Decoration", [
        c("print", "Print"),
        c("embroidery", "Embroidery (+$5)", 500),
      ]),
    ],
    rights: "original",
  },
  {
    id: "custom-patch",
    title: "Custom Patch",
    subtitle: "Your text around an original emblem — or your own art",
    description:
      "Build a patch the way patches actually get built: shape, size, construction, border, and backing, with your own words arced over and under an original center emblem — or upload artwork of your own. Proofed by the maker before a single stitch.",
    kind: "custom-patch",
    route: "pod",
    basePriceCents: 1100,
    pricePlaceholder: true,
    productionNote:
      "Proofed before production — add 2 days for proofing, then 3–5 business days to produce, then shipping with tracking.",
    proofDays: 2,
    options: [
      opt("shape", "Shape", [
        c("round", "Round"),
        c("shield", "Shield"),
        c("rectangle", "Rectangle"),
        c("die-cut", "Custom die-cut (+$3)", 300),
      ]),
      opt("size", "Size (longest edge)", [
        c("2in", "2″"),
        c("3in", "3″ (+$2)", 200),
        c("4in", "4″ (+$4)", 400),
      ]),
      opt("type", "Type", [
        c("embroidered", "Embroidered"),
        c("woven", "Woven"),
        c("pvc", "PVC (+$3)", 300),
      ]),
      opt("border", "Border", [
        c("merrowed", "Merrowed (wrapped edge)"),
        c("hot-cut", "Hot-cut"),
        c("none", "None"),
      ]),
      opt("backing", "Backing", [
        c("hook", "Hook (sticks to loop panels)"),
        c("loop-panel", "Hook + loop panel included (+$1.50)", 150),
        c("iron-on", "Iron-on"),
        c("sew-on", "Sew-on"),
      ]),
    ],
    rights: "original",
  },
];

export const OUTPOST_PRODUCT_BY_ID = new Map(OUTPOST_PRODUCTS.map((p) => [p.id, p]));

/** The shop's original-design set for the custom patch's center
 * emblem (§2d) — all generic motifs, drawn for this shop. */
export const OUTPOST_EMBLEMS = [
  { value: "compass-star", label: "Compass Star" },
  { value: "ridgeline", label: "Ridgeline Peaks" },
  { value: "lantern", label: "Lantern" },
  { value: "pine-stone", label: "Pine & Stone" },
  { value: "open-road", label: "Open Road Arrow" },
  { value: "high-tide", label: "High Tide Wave" },
] as const;

/** Text-design choices for the custom shirt (§2c). */
export const SHIRT_FONTS = [
  { value: "block", label: "Block" },
  { value: "stencil", label: "Stencil" },
  { value: "script", label: "Script" },
] as const;
export const SHIRT_INKS = [
  { value: "white", label: "White" },
  { value: "black", label: "Black" },
  { value: "olive", label: "Olive" },
  { value: "sand", label: "Sand" },
  { value: "red", label: "Red" },
] as const;

/** Border thread colors for a merrowed custom patch. */
export const PATCH_BORDER_COLORS = [
  { value: "black", label: "Black" },
  { value: "olive", label: "Olive" },
  { value: "sand", label: "Sand" },
  { value: "navy", label: "Navy" },
  { value: "red", label: "Red" },
  { value: "white", label: "White" },
] as const;

/** Flat placeholder shipping, visibly added on the order step —
 * mirrors OUTPOST_SHIPPING_CENTS server-side (the server computes
 * the real totals; this is display only). */
export const OUTPOST_SHIPPING_CENTS = 500;

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** Display unit price from the catalog + an admin override price
 * (null = catalog price), with the configuration's deltas. */
export function displayUnitPriceCents(
  product: OutpostProduct,
  overridePriceCents: number | null,
  configuration: Record<string, string>,
): number {
  let total = overridePriceCents ?? product.basePriceCents;
  for (const option of product.options) {
    const choice = option.choices.find((ch) => ch.value === configuration[option.key]);
    if (choice) total += choice.deltaCents;
  }
  return total;
}

export const ORDER_STATUS_LABEL: Record<string, string> = {
  received: "Received",
  "proof-pending": "Proof pending",
  "proof-approved": "Proof approved",
  "proof-changes-requested": "Changes requested",
  "in-production": "In production",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const ORDER_STATUS_ORDER = [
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

/** Carrier tracking link-outs (§5: display the number and link out;
 * the app never scrapes carrier status). Unknown carriers get no
 * link — the number alone, honestly. */
export function carrierTrackingUrl(carrier: string, trackingNumber: string): string | null {
  const n = encodeURIComponent(trackingNumber.trim());
  switch (carrier.trim().toLowerCase()) {
    case "usps":
      return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}`;
    case "ups":
      return `https://www.ups.com/track?tracknum=${n}`;
    case "fedex":
      return `https://www.fedex.com/fedextrack/?trknbr=${n}`;
    case "dhl":
      return `https://www.dhl.com/us-en/home/tracking.html?tracking-id=${n}`;
    default:
      return null;
  }
}

export const OUTPOST_CARRIERS = ["USPS", "UPS", "FedEx", "DHL", "Other"] as const;
