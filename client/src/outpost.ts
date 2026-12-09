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
import imgCardPack from "./assets/outpost/card-pack.webp";
import imgLogoSticker from "./assets/outpost/logo-sticker.webp";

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
    id: "mystery-card-pack",
    title: "Mystery Military Trading Cards \u2014 5 Pack",
    subtitle: "Blind pack · five random cards from the Legends set",
    description:
      "Five cards, drawn at random from the Legends set — the people, places, and hardware that made military history, printed as full trading cards with the story on the back. Cards are random: duplicates are possible, and no pack is promised to match any other. One card in the set is secret, and she only hides in the rarest pulls. Every pack is dual-format by default: the same five cards also land in your Digital Binder as a sealed twin pack, unless you pick physical-only at the order step. The full set and the pull odds are below — browse every card before you buy.",
    kind: "stock",
    route: "maker",
    basePriceCents: 999,
    pricePlaceholder: false,
    productionNote: MAKER_STOCK_PRODUCTION_NOTE,
    image: imgCardPack,
    options: [],
    rights: "original",
  },
  {
    id: "supporter-pass",
    title: "Supporter Pass \u2014 30 Days",
    subtitle: "Digital \u00b7 badge, wall, and early access",
    description:
      "Thirty days as a Battle Book Supporter: the badge on your profile, your name on the Supporters wall, and early access when new features preview. The helpful core of this app is free and stays free \u2014 a pass buys nothing you need, and that's the point: it's how members who can chip in keep it free for the ones who can't.",
    kind: "stock",
    route: "maker",
    basePriceCents: 299,
    pricePlaceholder: false,
    productionNote: "Digital delivery \u2014 supporter status starts with your order request. Nothing ships.",
    options: [],
    rights: "original",
  },
  {
    id: "legends-digital-pack",
    title: "Legends Digital Pack \u2014 5 Cards",
    subtitle: "Digital \u00b7 five random Legends cards for your in-app binder",
    description:
      "The digital twin of the mystery pack: five cards drawn at random from the Legends set at the same pull odds, recorded straight into your Digital Binder in Extras \u2014 owned cards in full color, the rest of the set waiting greyed in the grid. Dual-format by default: the same five cards are also printed and shipped to you (shipping applies), unless you pick digital-only at the order step. Collectibles only: they grant nothing, unlock nothing, and that's exactly what makes them fun. Cards are random \u2014 duplicates possible. One card in the set is secret, and she only hides in the rarest pulls.",
    kind: "stock",
    route: "maker",
    basePriceCents: 499,
    pricePlaceholder: false,
    productionNote: "The draw happens when your order is placed and the cards land in your binder; in the default dual format the printed twin ships too.",
    options: [],
    rights: "original",
  },
  {
    id: "battle-book-logo-sticker",
    title: "Battle Book Logo Sticker",
    subtitle: "Limited-time drop \u00b7 the book's own mark",
    description:
      "The Battle Book logo as a die-cut sticker \u2014 for the water bottle, the laptop, the range box. This one is a drop: it sells only inside its window, and when the window closes it's gone from the shop.",
    kind: "stock",
    route: "maker",
    basePriceCents: 399,
    pricePlaceholder: false,
    productionNote: MAKER_STOCK_PRODUCTION_NOTE,
    image: imgLogoSticker,
    options: [],
    rights: "original",
  },
  // Cosmetics \u2014 sold from the Extras catalog (frames, banners,
  // plates, themes, poster styles), never from the shop grid; these
  // entries exist so the order flow can price them. Display copy
  // for each lives in client/src/extras.ts.
  { id: "frame-scarlet-gold", title: "Scarlet & Gold Frame", subtitle: "Profile cosmetic \u00b7 frame", description: "A double-ruled scarlet frame with a gold inner line for your profile plate.", kind: "stock", route: "maker", basePriceCents: 399, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "frame-night-ops", title: "Night Ops Frame", subtitle: "Profile cosmetic \u00b7 frame", description: "Matte black frame with a low-glow green edge for your profile plate.", kind: "stock", route: "maker", basePriceCents: 299, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "frame-woodland", title: "Woodland Frame", subtitle: "Profile cosmetic \u00b7 frame", description: "Deep woodland green and brown frame for your profile plate.", kind: "stock", route: "maker", basePriceCents: 299, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "frame-dress-blues", title: "Dress Blues Frame", subtitle: "Profile cosmetic \u00b7 frame", description: "Midnight blue frame with a scarlet blood-stripe line for your profile plate.", kind: "stock", route: "maker", basePriceCents: 499, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "banner-liberty", title: "Liberty Banner", subtitle: "Profile cosmetic \u00b7 banner", description: "A deep-blue starred banner band for your profile plate.", kind: "stock", route: "maker", basePriceCents: 299, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "banner-ridgeline", title: "Ridgeline Banner", subtitle: "Profile cosmetic \u00b7 banner", description: "Layered ridgelines at dusk across your profile plate.", kind: "stock", route: "maker", basePriceCents: 199, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "banner-old-glory", title: "Old Glory Banner", subtitle: "Profile cosmetic \u00b7 banner", description: "Red and cream stripes under a navy canton corner, across your profile plate.", kind: "stock", route: "maker", basePriceCents: 399, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "plate-stencil", title: "Stencil Callsign Plate", subtitle: "Profile cosmetic \u00b7 callsign plate", description: "Your name in stencil caps on olive drab, seabag style.", kind: "stock", route: "maker", basePriceCents: 199, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "plate-brass", title: "Brass Callsign Plate", subtitle: "Profile cosmetic \u00b7 callsign plate", description: "Your name on brushed brass, desk nameplate style.", kind: "stock", route: "maker", basePriceCents: 299, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "plate-dog-tags", title: "Dog Tag Plate", subtitle: "Profile cosmetic \u00b7 callsign plate", description: "Your name on stamped-metal grey, dog tag style.", kind: "stock", route: "maker", basePriceCents: 299, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "theme-night-ops", title: "Night Ops Theme", subtitle: "App cosmetic \u00b7 color theme", description: "Low-glow green accents across the app. Accents only \u2014 the book itself never changes.", kind: "stock", route: "maker", basePriceCents: 299, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "theme-woodland", title: "Woodland Theme", subtitle: "App cosmetic \u00b7 color theme", description: "Bark, leaf, and field-tan accents across the app. Accents only \u2014 the book itself never changes.", kind: "stock", route: "maker", basePriceCents: 199, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "theme-scarlet-gold", title: "Scarlet & Gold Theme", subtitle: "App cosmetic \u00b7 color theme", description: "Scarlet structure and gold words across the app. Accents only \u2014 the book itself never changes.", kind: "stock", route: "maker", basePriceCents: 299, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "poster-night-ops", title: "Run Poster \u2014 Night Ops Style", subtitle: "Run Poster cosmetic \u00b7 style unlock", description: "Unlocks the Night Ops style in the Run Poster maker. The Basic poster stays free for every runner.", kind: "stock", route: "maker", basePriceCents: 199, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
  { id: "poster-scarlet-gold", title: "Run Poster \u2014 Scarlet & Gold Style", subtitle: "Run Poster cosmetic \u00b7 style unlock", description: "Unlocks the Scarlet & Gold style in the Run Poster maker. The Basic poster stays free for every runner.", kind: "stock", route: "maker", basePriceCents: 199, pricePlaceholder: false, productionNote: "Digital delivery \u2014 added to your cosmetics when your order is placed. Nothing ships.", options: [], rights: "original" },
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

/* ------------- Tier & branch pack SKUs (Dec 7, 2026) ------------- */
// Display mirrors of the server's tier & branch pack products
// (server/src/outpostLogic.ts — ids, titles, and prices MUST
// agree; the server's draw specs govern). Five tier packs whose
// odds climb toward the named tier, and every tier as a branch
// pack for the six branches, drawing only from that branch's pool.
// Odds are always posted (Christian's pack spec): the secret cards
// ride inside the Legendary rate and are never in the posted odds.
// Prices ascend the preview ladder $2.99 → $14.99 with the Rare
// tier anchored to the physical Mystery Pack's $9.99 — see the
// server copy for the derivation note. These packs are sold from
// the shop's Digital Packs counter, not the main shop grid.

export interface PackTierDisplay {
  tier: string;
  label: string;
  priceCents: number;
  /** Posted per-slot odds line, e.g. "Common 55% · … · Legendary 0.5%". */
  oddsLine: string;
  /** The pack's floor guarantee, or "" when the tier has none. */
  guarantee: string;
}

export const PACK_TIER_DISPLAY: PackTierDisplay[] = [
  {
    tier: "common",
    label: "Common",
    priceCents: 299,
    oddsLine: "Common 55% · Uncommon 30% · Rare 10% · Epic 4.5% · Legendary 0.5%",
    guarantee: "",
  },
  {
    tier: "uncommon",
    label: "Uncommon",
    priceCents: 499,
    oddsLine: "Common 45% · Uncommon 33% · Rare 14% · Epic 7% · Legendary 1%",
    guarantee: "At least one card is Uncommon or better.",
  },
  {
    tier: "rare",
    label: "Rare",
    priceCents: 999,
    oddsLine: "Common 35% · Uncommon 32% · Rare 20% · Epic 11% · Legendary 2%",
    guarantee: "At least one card is Rare or better.",
  },
  {
    tier: "epic",
    label: "Epic",
    priceCents: 1299,
    oddsLine: "Common 25% · Uncommon 30% · Rare 24% · Epic 16% · Legendary 5%",
    guarantee: "At least one card is Epic or better.",
  },
  {
    tier: "legendary",
    label: "Legendary",
    priceCents: 1499,
    oddsLine: "Common 20% · Uncommon 28% · Rare 26% · Epic 21% · Legendary 5%",
    guarantee: "Always holds a Legendary card, revealed at the end; a secret card reveals after it.",
  },
];

export const PACK_BRANCH_DISPLAY: { branch: string; slug: string }[] = [
  { branch: "Marine Corps", slug: "marines" },
  { branch: "Army", slug: "army" },
  { branch: "Navy", slug: "navy" },
  { branch: "Air Force", slug: "air-force" },
  { branch: "Space Force", slug: "space-force" },
  { branch: "Coast Guard", slug: "coast-guard" },
];

export function packProductIdDisplay(tier: string, branchSlug: string | null): string {
  return branchSlug ? `legends-pack-${tier}-${branchSlug}` : `legends-pack-${tier}`;
}

const PACK_PRODUCTION_NOTE =
  "Drawn server-side the moment your order is placed, and sealed into your Digital Packs counter — tear it open there or in the Digital Binder whenever you're ready. Orders are requests while checkout is gated: no charge today.";

for (const t of PACK_TIER_DISPLAY) {
  OUTPOST_PRODUCTS.push({
    id: packProductIdDisplay(t.tier, null),
    title: `Legends ${t.label} Pack \u2014 5 Cards`,
    subtitle: `${t.label} pack odds \u00b7 all branches`,
    description:
      `Five Legends cards drawn at ${t.label} pack odds \u2014 ${t.oddsLine} per slot. ` +
      (t.guarantee ? `${t.guarantee} ` : "") +
      "Secret cards ride inside the Legendary rate and are never in the posted odds. " +
      "Buying either format gets you both by default \u2014 the same draw sealed in the app and printed for shipping \u2014 unless you pick one format only; app-only cards are never printed.",
    kind: "stock",
    route: "maker",
    basePriceCents: t.priceCents,
    pricePlaceholder: false,
    productionNote: PACK_PRODUCTION_NOTE,
    options: [],
    rights: "original",
  });
  for (const b of PACK_BRANCH_DISPLAY) {
    OUTPOST_PRODUCTS.push({
      id: packProductIdDisplay(t.tier, b.slug),
      title: `${b.branch} Legends ${t.label} Pack \u2014 5 Cards`,
      subtitle: `${t.label} pack odds \u00b7 ${b.branch} cards only`,
      description:
        `Five Legends cards drawn only from the ${b.branch} pool at ${t.label} pack odds \u2014 ${t.oddsLine} per slot. ` +
        (t.guarantee ? `${t.guarantee} ` : "") +
        `This branch's secret cards ride inside its Legendary rate and are never in the posted odds. ` +
        "Buying either format gets you both by default \u2014 the same draw sealed in the app and printed for shipping \u2014 unless you pick one format only; app-only cards are never printed.",
      kind: "stock",
      route: "maker",
      basePriceCents: t.priceCents,
      pricePlaceholder: false,
      productionNote: PACK_PRODUCTION_NOTE,
      options: [],
      rights: "original",
    });
  }
}

/** Every Legends pack product id (the mystery pack, the digital
 * pack, and the 35 tier/branch SKUs) — the shop grid keeps these
 * out of the general product tiles; they sell from the Digital
 * Packs counter. */
export const PACK_PRODUCT_IDS: string[] = [
  "mystery-card-pack",
  "legends-digital-pack",
  ...PACK_TIER_DISPLAY.flatMap((t) => [
    packProductIdDisplay(t.tier, null),
    ...PACK_BRANCH_DISPLAY.map((b) => packProductIdDisplay(t.tier, b.slug)),
  ]),
];

export function isPackProductIdDisplay(productId: string): boolean {
  return PACK_PRODUCT_IDS.includes(productId);
}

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

/** Dual-format pack purchase (Dec 7, 2026): buying Legends cards in
 * either format grants BOTH formats by default — the buyer may opt
 * down to one format only. Display mirror of the server's PackFormat
 * (server/src/outpostLogic.ts); the server normalizes and governs. */
export type PackFormat = "both" | "physical" | "digital";

export const PACK_FORMAT_OPTIONS: { value: PackFormat; label: string; note: string }[] = [
  {
    value: "both",
    label: "Physical + Digital (included)",
    note: "Every card you pull arrives printed AND lands in your Digital Binder — no second purchase.",
  },
  {
    value: "physical",
    label: "Physical only",
    note: "Just the printed cards in the mail. Nothing is added to your Digital Binder.",
  },
  {
    value: "digital",
    label: "Digital only",
    note: "Just the cards in your Digital Binder. Nothing is printed or shipped, and no shipping is charged.",
  },
];

/** Charity give-back: this share of every order total goes to the
 * military charity the buyer picks at checkout. Display mirror of
 * the server's DONATION_PERCENT (server/src/outpostLogic.ts) — the
 * server's copy governs the donation stored on the order. Selection
 * + tracking only: no donation moves until the order itself is paid
 * (checkout is still gated). */
export const DONATION_PERCENT = 10;

export const OUTPOST_GIVEBACK_NOTE =
  "10% of every purchase goes to a military charity you pick at checkout.";

export interface OutpostCharity {
  id: string;
  name: string;
  blurb: string;
}

/** The give-back list — ids and names MUST match the server's
 * OUTPOST_CHARITIES (server/src/outpostLogic.ts); the blurbs are
 * display copy that lives only here. */
export const OUTPOST_CHARITIES: OutpostCharity[] = [
  {
    id: "wounded-warrior-project",
    name: "Wounded Warrior Project",
    blurb: "Support, programs, and advocacy for wounded veterans and their families.",
  },
  {
    id: "fisher-house",
    name: "Fisher House Foundation",
    blurb: "Free lodging near military and VA hospitals for military and veteran families.",
  },
  {
    id: "gary-sinise-foundation",
    name: "Gary Sinise Foundation",
    blurb: "Homes, support, and appreciation for defenders, veterans, and first responders.",
  },
  {
    id: "tunnel-to-towers",
    name: "Tunnel to Towers Foundation",
    blurb: "Mortgage-free homes for the families of fallen and catastrophically injured heroes.",
  },
  {
    id: "uso",
    name: "USO",
    blurb: "Connection and support for service members and their families, worldwide.",
  },
  {
    id: "semper-fi-americas-fund",
    name: "Semper Fi & America's Fund",
    blurb: "Direct support for wounded, ill, and injured service members and their families.",
  },
  {
    id: "homes-for-our-troops",
    name: "Homes For Our Troops",
    blurb: "Custom adapted homes for severely injured post-9/11 veterans.",
  },
  {
    id: "split-evenly",
    name: "No preference — split evenly",
    blurb: "No preference — this order's donation is split evenly across the charities above.",
  },
];

export const OUTPOST_CHARITY_BY_ID = new Map(OUTPOST_CHARITIES.map((c) => [c.id, c]));

/** The charity preselected at checkout (matches the server's
 * DEFAULT_CHARITY_ID) — every order records an explicit pick. */
export const DEFAULT_CHARITY_ID = "split-evenly";

/** Display donation for an order total: DONATION_PERCENT of it,
 * rounded to the nearest cent — the same math the server runs when
 * it stores the donation on the order. */
export function donationForTotalCents(totalCents: number): number {
  return Math.round((totalCents * DONATION_PERCENT) / 100);
}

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

/* ------------------------------- Extras ------------------------------- */
// Display mirrors of the server's extras rules (server/src/
// extrasLogic.ts) — the server's copies govern validation and
// pricing; these exist so the forms can price and prompt honestly
// before anything is sent.

/** Products sold from the Extras catalog instead of the shop grid:
 * every cosmetic, the supporter pass, and the digital pack. They
 * stay in OUTPOST_PRODUCTS so the order flow can price them, and
 * the shop grid filters them out (see OutpostView). */
export const EXTRAS_CATALOG_PRODUCT_IDS: string[] = [
  "supporter-pass",
  "legends-digital-pack",
  "frame-scarlet-gold",
  "frame-night-ops",
  "frame-woodland",
  "frame-dress-blues",
  "banner-liberty",
  "banner-ridgeline",
  "banner-old-glory",
  "plate-stencil",
  "plate-brass",
  "plate-dog-tags",
  "theme-night-ops",
  "theme-woodland",
  "theme-scarlet-gold",
  "poster-night-ops",
  "poster-scarlet-gold",
];

/** Digital products: delivered in the app, never shipped. An order
 * of only these needs no shipping address and no shipping charge
 * (the server applies the same rule). */
export const DIGITAL_PRODUCT_IDS: string[] = [...EXTRAS_CATALOG_PRODUCT_IDS];

export function isDigitalProduct(id: string): boolean {
  return DIGITAL_PRODUCT_IDS.includes(id);
}

/** Personalization: one line of the member's own text (name /
 * callsign / unit) on the stock tees and patches, flat upcharge.
 * Mirrors extrasLogic PERSONALIZABLE_PRODUCT_IDS /
 * PERSONALIZATION_UPCHARGE_CENTS / PERSONALIZATION_MAX_CHARS. */
export const PERSONALIZABLE_PRODUCT_IDS: string[] = [
  "safety-brief-tee",
  "spartan-tee",
  "mre-sommelier-tee",
  "poppy-patch",
  "embrace-the-suck-patch",
];
export const PERSONALIZATION_UPCHARGE_CENTS = 300;
export const PERSONALIZATION_MAX_CHARS = 24;

/** "Send as a gift" products: the card pack and the coins. Mirrors
 * extrasLogic GIFTABLE_PRODUCT_IDS and its length limits. */
export const GIFTABLE_PRODUCT_IDS: string[] = [
  "mystery-card-pack",
  "some-gave-all-coin",
  "hurry-up-and-wait-coin",
  "citizen-soldier-coin",
];
export const GIFT_NAME_MAX_CHARS = 60;
export const GIFT_NOTE_MAX_CHARS = 140;

/** The sticker drop's product id (extrasLogic STICKER_PRODUCT_ID).
 * The window itself is served by getOutpostState (stickerDrop) —
 * the server is the clock. */
export const STICKER_PRODUCT_ID = "battle-book-logo-sticker";
