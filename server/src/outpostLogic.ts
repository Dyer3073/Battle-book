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

export const OUTPOST_PRODUCT_BY_ID = new Map(OUTPOST_PRODUCTS.map((p) => [p.id, p]));

/** Flat placeholder shipping, visibly added at the order step (spec
 * §10.5: shipping is inside the price or visibly added — never a
 * checkout surprise). Tax stays 0 until Christian's accountant call
 * (spec §7d) and the order page says so. */
export const OUTPOST_SHIPPING_CENTS = 500;
export const OUTPOST_TAX_CENTS = 0;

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
