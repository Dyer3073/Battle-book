// The Outpost — Battle Book's shop (spec:
// ~/workspace/battle-book/shop-spec.md, Step 1).
//
// One section, four stacked areas:
//   Shop        — the catalog: stock items + the custom shirt and
//                 custom patch configurators. Original/generic
//                 designs only (§7a); the no-endorsement disclaimer
//                 posts at the top of the section.
//   Gear Search — the existing store router + buying guides,
//                 embedded whole (App passes the GearView node in)
//                 inside a frame that says plainly: these are
//                 OUTSIDE stores, never Outpost orders.
//   My Orders   — the member's own orders (§5): status chips,
//                 the proof viewer with Approve / Request changes,
//                 tracking link-out, and the state timeline.
//   Outpost Admin — the maker queue (§6), rendered only for
//                 Outpost admins: state-filtered queue, proof
//                 workbench, ship form (carrier + tracking
//                 required), catalog overrides, sales totals,
//                 admin management.
//
// CHECKOUT IS GATED OFF (outpostCheckoutEnabled, server-governed):
// the payment step shows "Checkout opens soon" and placing an order
// creates an unpaid request — the full intake → proof → production
// → shipping loop runs in-app, no money moves, and no card is ever
// asked for. Prices shown are placeholder defaults (Christian's
// pricing decision is open, spec §10.5) that an admin can override.

import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { SectionHead } from "./NewSections";
import {
  DEFAULT_CHARITY_ID,
  DONATION_PERCENT,
  EXTRAS_CATALOG_PRODUCT_IDS,
  GIFTABLE_PRODUCT_IDS,
  GIFT_NAME_MAX_CHARS,
  GIFT_NOTE_MAX_CHARS,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_ORDER,
  OUTPOST_CARRIERS,
  OUTPOST_CHARITIES,
  OUTPOST_CHARITY_BY_ID,
  OUTPOST_DISCLAIMER,
  OUTPOST_EMBLEMS,
  OUTPOST_GIVEBACK_NOTE,
  OUTPOST_PRODUCTS,
  OUTPOST_PRODUCT_BY_ID,
  OUTPOST_COIN_BATCH_NOTE,
  OUTPOST_PROOF_NOTE,
  OUTPOST_QUALITY_NOTE,
  OUTPOST_SHIPPING_CENTS,
  PACK_BRANCH_DISPLAY,
  PACK_FORMAT_OPTIONS,
  PACK_PRODUCT_IDS,
  PACK_TIER_DISPLAY,
  PATCH_BORDER_COLORS,
  PERSONALIZABLE_PRODUCT_IDS,
  PERSONALIZATION_MAX_CHARS,
  PERSONALIZATION_UPCHARGE_CENTS,
  STICKER_PRODUCT_ID,
  SHIRT_FONTS,
  SHIRT_INKS,
  carrierTrackingUrl,
  displayUnitPriceCents,
  donationForTotalCents,
  formatCents,
  isPackProductIdDisplay,
  packProductIdDisplay,
  type OutpostProduct,
  type PackFormat,
} from "./outpost";
import {
  LEGENDS_CARDS,
  LEGENDS_CARD_BY_ID,
  LEGENDS_PACK_PRODUCT_ID,
  LEGENDS_PACK_SIZE,
  LEGENDS_SECRET_CARDS,
  LEGENDS_TIERS,
  LEGENDS_TIER_BY_ID,
  type LegendsCard,
} from "./legendsCards";
import { LegendsCollectionGrid, SealedPacks, useExtrasState } from "./ExtrasView";
import { FoilPack, PackOpeningExperience } from "./PackOpening";
import { packIdentity } from "./packs";

/** The tier & branch pack SKUs: sold from the Digital Packs
 * counter at the top of the Shop, not the general product grid
 * (the mystery pack stays in the grid — it's the physical
 * product; the digital pack sells from the Binder/Extras). */
const COUNTER_PACK_IDS = PACK_PRODUCT_IDS.filter(
  (id) => id !== LEGENDS_PACK_PRODUCT_ID && id !== "legends-digital-pack",
);

type Profile = NonNullable<ApiResponse<typeof api, "getProfile">["profile"]>;

const FIELDS = actionFields<typeof Actions>();
type OutpostOrder = ApiResponse<typeof api, "getMyOutpostOrders">["orders"][number];
type OutpostItem = OutpostOrder["items"][number];

const inputCls =
  "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const labelCls = "mb-1 block text-sm font-semibold text-[var(--text)]";
const btnPrimary =
  "rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)] disabled:opacity-50";
const btnGhost =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)] disabled:opacity-50";

function Chip({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: "official" | "amber" | "red" | "plain";
}) {
  const cls =
    tone === "official"
      ? "bg-[var(--accent)] text-[var(--accent-text)]"
      : tone === "amber"
        ? "bg-[var(--amber-bg)] text-[var(--amber)]"
        : tone === "red"
          ? "bg-[var(--red-bg)] text-[var(--red)]"
          : "bg-[var(--surface2)] text-[var(--dim)]";
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold tracking-wide ${cls}`}>
      {children}
    </span>
  );
}

function AreaHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-3">
      <h3 className="font-display text-xl font-bold text-[var(--text)]">{title}</h3>
      {sub ? <p className="mt-1 text-sm text-[var(--dim)]">{sub}</p> : null}
    </div>
  );
}

function money(cents: number): string {
  return formatCents(cents);
}

function statusTone(status: string): "official" | "amber" | "red" | "plain" {
  if (status === "delivered" || status === "proof-approved") return "official";
  if (status === "cancelled" || status === "refunded") return "red";
  if (status === "proof-pending" || status === "proof-changes-requested") return "amber";
  return "plain";
}

function fmtDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Reads an image file to a data URL, refusing oversize files with a
 * plain message (proofs and design art ride in the order record). */
function readImageFile(file: File, maxBytes: number): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("That file isn't an image — proofs and design art are image files."));
      return;
    }
    if (file.size > maxBytes) {
      reject(
        new Error(
          `That image is ${(file.size / 1_000_000).toFixed(1)} MB — the limit here is ${(maxBytes / 1_000_000).toFixed(1)} MB. A smaller export will ride fine.`,
        ),
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.readAsDataURL(file);
  });
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
}

/* ------------------------------- The view ------------------------------- */

export function OutpostView({
  profile,
  gearSearch,
}: {
  profile: Profile;
  gearSearch: ReactNode;
}) {
  const stateQ = useQuery({ queryKey: ["outpost-state"], queryFn: () => api.getOutpostState({}) });
  const isAdmin = stateQ.data?.isAdmin ?? false;
  const checkoutEnabled = stateQ.data?.checkoutEnabled ?? false;
  const overrides = useMemo(() => {
    const map = new Map<string, { priceCents: number | null; active: boolean }>();
    for (const o of stateQ.data?.overrides ?? []) {
      map.set(o.productId, { priceCents: o.priceCents, active: o.active });
    }
    return map;
  }, [stateQ.data]);

  const isActive = (p: OutpostProduct) => overrides.get(p.id)?.active ?? true;
  const overridePrice = (p: OutpostProduct) => overrides.get(p.id)?.priceCents ?? null;

  // Legends Cards hub (Christian, Dec 7, 2026: the card packs took
  // up too much space in the shop — condensed, the same call he made
  // for the preview, ported here): the pack counter and the
  // collection no longer sit fully expanded on the shop page. They
  // live in one compact hub right under the area nav — two summary
  // rows (Digital Packs with the tier price range and any sealed
  // packs waiting; My Collection with the collected count) that
  // expand in place, one panel at a time. The full counter and
  // collection are unchanged inside: same SKUs, posted odds, floor
  // guarantees, prices, dual-format rule, and full-screen opening.
  const [cardsPanel, setCardsPanel] = useState<"packs" | "collection" | null>(null);
  const extrasQ = useExtrasState();
  const sealedCount = extrasQ.data?.sealedPacks.length ?? 0;
  const cardCounts = new Map<string, number>(
    (extrasQ.data?.digitalCards ?? []).map((c) => [c.cardId, c.count]),
  );
  const collectedCount =
    LEGENDS_CARDS.filter((c) => (cardCounts.get(c.id) ?? 0) > 0).length +
    LEGENDS_SECRET_CARDS.filter((c) => (cardCounts.get(c.id) ?? 0) > 0).length;
  const totalCards = LEGENDS_CARDS.length + LEGENDS_SECRET_CARDS.length;
  const packPriceCents = PACK_TIER_DISPLAY.map((t) => t.priceCents);
  const openCardsPanel = (panel: "packs" | "collection") => {
    setCardsPanel(panel);
    requestAnimationFrame(() => scrollToId("outpost-cards"));
  };

  return (
    <div>
      <SectionHead
        title="The Outpost"
        sub="Battle Book's own shop: gear and original designs sold here, custom shirts and patches made to order — and the Gear Search router for everything else, clearly marked as outside stores."
      />

      <div className="mb-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-sm text-[var(--text)]">{OUTPOST_DISCLAIMER}</p>
        <p className="mt-2 text-sm text-[var(--dim)]">
          Everything sold here is an original or generic design — no service emblems, insignia, or
          wordmarks, on anything, until a trademark license exists (and the shop will say so when it
          does).
        </p>
        <p className="mt-2 text-sm font-semibold text-[var(--text)]">{OUTPOST_GIVEBACK_NOTE}</p>
      </div>

      {!checkoutEnabled ? (
        <div className="mb-6 rounded-[var(--radius)] border-2 border-[var(--amber)] bg-[var(--amber-bg)] p-4">
          <p className="text-base font-semibold text-[var(--text)]">
            Checkout opens soon — order requests are open now.
          </p>
          <p className="mt-1 text-sm text-[var(--text)]">
            You can configure any item and place an order request today: the proof loop, production,
            and tracking all run here in the app. No payment is taken and no card is asked for until
            checkout opens — an order request is a request, never a charge.
          </p>
        </div>
      ) : null}

      <nav aria-label="Outpost areas" className="mb-8 flex flex-wrap gap-2">
        <button type="button" className={btnGhost} onClick={() => scrollToId("outpost-shop")}>
          Shop
        </button>
        <button type="button" className={btnGhost} onClick={() => openCardsPanel("packs")}>
          Digital Packs
          {sealedCount > 0 ? ` (${sealedCount} sealed)` : ""}
        </button>
        <button type="button" className={btnGhost} onClick={() => openCardsPanel("collection")}>
          My Collection
        </button>
        <button type="button" className={btnGhost} onClick={() => scrollToId("outpost-gear")}>
          Gear Search
        </button>
        <button type="button" className={btnGhost} onClick={() => scrollToId("outpost-orders")}>
          My Orders
          {(stateQ.data?.awaitingMyDecision ?? 0) > 0
            ? ` (${stateQ.data?.awaitingMyDecision} awaiting you)`
            : ""}
        </button>
        {isAdmin ? (
          <button type="button" className={btnGhost} onClick={() => scrollToId("outpost-admin")}>
            Maker Queue
          </button>
        ) : null}
      </nav>

      {/* Legends Cards hub: the pack counter and the collection,
          folded into two summary rows so they stop crowding out the
          shop. Expanding a row shows the full counter / collection
          in place, one panel at a time. */}
      <div
        id="outpost-cards"
        className="mb-8 scroll-mt-4 rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone="official">LEGENDS CARDS</Chip>
          <h4 className="font-display text-base font-bold text-[var(--text)]">
            Legends Cards — packs &amp; your collection
          </h4>
          <span className="text-sm text-[var(--dim)]">
            Five cards a pack, five tiers ({money(Math.min(...packPriceCents))}–
            {money(Math.max(...packPriceCents))}) — tap Digital Packs to see all the packs.
          </span>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            aria-expanded={cardsPanel === "packs"}
            aria-controls="outpost-cards-packs-panel"
            onClick={() => setCardsPanel(cardsPanel === "packs" ? null : "packs")}
            className={`flex items-center justify-between gap-3 rounded-[var(--radius)] p-3 text-left ${
              cardsPanel === "packs"
                ? "border-2 border-[var(--accent)] bg-[var(--surface2)]"
                : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            <span>
              <span className="font-display block text-base font-bold text-[var(--text)]">
                Digital Packs
                {sealedCount > 0 ? (
                  <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-bold text-[var(--accent-text)]">
                    {sealedCount} sealed
                  </span>
                ) : null}
              </span>
              <span className="block text-sm text-[var(--dim)]">
                {sealedCount > 0
                  ? `${sealedCount} sealed pack${sealedCount === 1 ? "" : "s"} waiting to tear open`
                  : "Pick a tier and a branch — tear one open here"}
              </span>
            </span>
            <span aria-hidden="true" className="text-lg font-bold text-[var(--accent-word)]">
              {cardsPanel === "packs" ? "▴" : "▾"}
            </span>
          </button>
          <button
            type="button"
            aria-expanded={cardsPanel === "collection"}
            aria-controls="outpost-cards-collection-panel"
            onClick={() => setCardsPanel(cardsPanel === "collection" ? null : "collection")}
            className={`flex items-center justify-between gap-3 rounded-[var(--radius)] p-3 text-left ${
              cardsPanel === "collection"
                ? "border-2 border-[var(--accent)] bg-[var(--surface2)]"
                : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            <span>
              <span className="font-display block text-base font-bold text-[var(--text)]">
                My Collection
              </span>
              <span className="block text-sm text-[var(--dim)]">
                {collectedCount} / {totalCards} collected — search and filter the set
              </span>
            </span>
            <span aria-hidden="true" className="text-lg font-bold text-[var(--accent-word)]">
              {cardsPanel === "collection" ? "▴" : "▾"}
            </span>
          </button>
        </div>
        {cardsPanel === "packs" ? (
          <div
            id="outpost-cards-packs-panel"
            className="mt-3 border-t border-[var(--border)] pt-3"
          >
            <DigitalPacksCounter
              overridePrice={overridePrice}
              checkoutEnabled={checkoutEnabled}
              profile={profile}
            />
          </div>
        ) : null}
        {cardsPanel === "collection" ? (
          <div
            id="outpost-cards-collection-panel"
            className="mt-3 border-t border-[var(--border)] pt-3"
          >
            <MyCollectionSection />
          </div>
        ) : null}
      </div>

      <section id="outpost-shop" aria-label="Shop" className="mb-10">
        <AreaHead
          title="Shop — sold by The Outpost"
          sub="These items are ordered and tracked right here. Prices marked PLACEHOLDER are starting defaults the shop owner can change in the Maker Queue — the price on your order is the price when you placed it."
        />
        <ShopArea
          products={OUTPOST_PRODUCTS.filter(isActive)
            .filter((p) => !EXTRAS_CATALOG_PRODUCT_IDS.includes(p.id))
            .filter((p) => !COUNTER_PACK_IDS.includes(p.id))}
          overridePrice={overridePrice}
          checkoutEnabled={checkoutEnabled}
          profile={profile}
          stickerDrop={stateQ.data?.stickerDrop ?? null}
        />
        <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <h4 className="font-display mb-1 text-base font-bold text-[var(--text)]">
            Challenge coins — sold as pre-order batches
          </h4>
          <p className="text-sm text-[var(--text)]">
            The three coins in the Shop above aren't one-off orders: a design opens as a batch,
            members commit against a minimum (mints run 50–100 per design), and an unfunded batch
            refunds in full. Batch ordering arrives in the shop's next step — until then, each coin
            page shows the design and its price, and no coin can be ordered.
          </p>
        </div>
      </section>

      <section id="outpost-gear" aria-label="Gear Search" className="mb-10">
        <div className="rounded-[var(--radius)] border-2 border-[var(--border)] bg-[var(--surface)] p-4">
          <AreaHead
            title="Gear Search — outside stores, not Outpost orders"
            sub="Everything below leaves Battle Book: the router opens each store's own site, prices are the store's live ones, and anything you buy there is between you and that store. Gear Search results are never Outpost orders and never appear in My Orders."
          />
          {gearSearch}
        </div>
      </section>

      <section id="outpost-orders" aria-label="My Orders" className="mb-10">
        <AreaHead
          title="My Orders"
          sub="Your Outpost orders and where they stand. Updates appear here as the maker works — check back here for updates. Nothing custom is ever made before you approve its proof."
        />
        <MyOrdersArea />
      </section>

      {isAdmin ? (
        <section id="outpost-admin" aria-label="Outpost Admin" className="mb-10">
          <AreaHead
            title="Maker Queue — Outpost Admin"
            sub="Only Outpost admins see this area. Members never see another member's order, proof, or address; a shipping address shows here only because this is the fulfillment desk."
          />
          <p className="mb-4 text-sm text-[var(--dim)]">
            The maker queue&apos;s home is now the{" "}
            <button
              type="button"
              aria-label="Open the Orders queue in the Creator Portal"
              onClick={() => {
                window.location.hash = "#/creator";
                window.location.reload();
              }}
              className="font-bold text-[var(--accent-word)] underline"
            >
              Creator Portal — Orders
            </button>{" "}
            (creator sign-in required). This desk stays live against the same orders.
          </p>
          <AdminArea overridePrice={overridePrice} />
        </section>
      ) : null}
    </div>
  );
}

/* --------------------------------- Shop --------------------------------- */

function ShopArea({
  products,
  overridePrice,
  checkoutEnabled,
  profile,
  stickerDrop,
}: {
  products: OutpostProduct[];
  overridePrice: (p: OutpostProduct) => number | null;
  checkoutEnabled: boolean;
  profile: Profile;
  stickerDrop: { active: boolean; endsAt: string } | null;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = selectedId ? (OUTPOST_PRODUCT_BY_ID.get(selectedId) ?? null) : null;
  const sticker = products.find((p) => p.id === STICKER_PRODUCT_ID) ?? null;
  const dropActive = Boolean(stickerDrop?.active && sticker);
  return (
    <div>
      {dropActive && sticker ? (
        <div className="mb-4 rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="official">DROP \u00b7 LIMITED TIME</Chip>
            <h4 className="font-display text-lg font-bold text-[var(--text)]">Drops</h4>
          </div>
          <p className="mt-1 text-sm text-[var(--text)]">
            <strong>{sticker.title}</strong> \u2014 {money(overridePrice(sticker) ?? sticker.basePriceCents)}.
            This drop closes{" "}
            {new Date(stickerDrop!.endsAt).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
            , and when it closes the sticker leaves the shop.
          </p>
          <button
            type="button"
            className="mt-3 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)]"
            onClick={() => setSelectedId(sticker.id)}
          >
            Shop the drop
          </button>
        </div>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        {products.map((p) => {
          const price = overridePrice(p) ?? p.basePriceCents;
          return (
            <button
              key={p.id}
              type="button"
              aria-label={p.title}
              aria-pressed={selectedId === p.id}
              onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}
              className={`flex min-h-32 flex-col items-start gap-2 rounded-[var(--radius)] border bg-[var(--surface)] p-4 text-left ${
                selectedId === p.id
                  ? "border-2 border-[var(--accent)]"
                  : "border-[var(--border)]"
              }`}
            >
              {p.image ? (
                <img
                  src={p.image}
                  alt={`${p.title} — design preview`}
                  className="w-full rounded-[var(--radius)] border border-[var(--border)] object-cover"
                  loading="lazy"
                />
              ) : null}
              <span className="flex flex-wrap gap-1">
                <Chip tone={p.kind === "stock" ? "plain" : "official"}>
                  {p.route === "coin-batch"
                    ? "COIN — BATCH OPENS SOON"
                    : p.kind === "stock"
                      ? "STOCK"
                      : "CUSTOM"}
                </Chip>
                {p.pricePlaceholder ? <Chip tone="amber">PLACEHOLDER PRICE</Chip> : null}
                {p.id === STICKER_PRODUCT_ID && dropActive ? <Chip tone="official">DROP</Chip> : null}
              </span>
              <span className="font-display text-base font-bold leading-tight text-[var(--text)]">
                {p.title}
              </span>
              <span className="text-sm leading-snug text-[var(--dim)]">{p.subtitle}</span>
              <span className="mt-auto text-base font-bold text-[var(--text)]">
                {p.kind === "stock" ? money(price) : `From ${money(price)}`}
              </span>
            </button>
          );
        })}
      </div>
      {selected ? (
        <ProductDetail
          key={selected.id}
          product={selected}
          overridePriceCents={overridePrice(selected)}
          checkoutEnabled={checkoutEnabled}
          profile={profile}
        />
      ) : (
        <p className="mt-4 text-sm text-[var(--dim)]" role="status">
          Tap an item to see it, configure it, and place an order request.
        </p>
      )}
    </div>
  );
}

/* --------------------- Legends set gallery (pack) --------------------- */

// The scrollable checklist under the mystery pack's buy area: every
// numbered card in the set, front and back (tap to flip), with its
// number, name, and rarity tier in the tier's color — plus the
// secret cards' hidden slot. Their art is never rendered here
// (legendsCards.ts doesn't even import it). The odds printed here
// mirror the server's draw table (outpostLogic LEGENDS_TIER_ODDS);
// the draw itself runs server-side when an order is placed.

function LegendsCardTile({ card }: { card: LegendsCard }) {
  const [flipped, setFlipped] = useState(false);
  const tier = LEGENDS_TIER_BY_ID.get(card.tier);
  return (
    <div className="w-40 shrink-0">
      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        aria-label={`${card.number} ${card.name}, ${tier?.label ?? card.tier} — showing the ${flipped ? "back" : "front"}, tap to flip`}
        aria-pressed={flipped}
        className="block w-full"
      >
        <img
          src={flipped ? card.back : card.front}
          alt={`${card.number} ${card.name} — card ${flipped ? "back" : "front"}`}
          className="aspect-[5/7] w-full rounded-[var(--radius)] border-2 object-cover"
          style={{ borderColor: tier?.color }}
          loading="lazy"
        />
      </button>
      <p className="mt-1 text-sm font-bold text-[var(--text)]">
        {card.number} · {card.name}
      </p>
      <p className="text-sm font-bold" style={{ color: tier?.color }}>
        {tier?.label}
      </p>
      <p className="text-xs text-[var(--dim)]">{flipped ? "Back — tap to flip" : "Front — tap to flip"}</p>
    </div>
  );
}

function LegendsSetGallery() {
  const legendary = LEGENDS_TIER_BY_ID.get("legendary");
  return (
    <div className="mt-6 border-t border-[var(--border)] pt-5">
      <h5 className="font-display text-base font-bold text-[var(--text)]">Browse the set</h5>
      <p className="mt-1 text-sm text-[var(--text)]">
        A pack holds {LEGENDS_PACK_SIZE} cards drawn at random from this set when your order is
        placed. Cards are random — duplicates possible, and pulling any specific card is never
        promised. Tap a card to see its back.
      </p>
      <p className="mt-1 text-sm font-semibold text-[var(--text)]">{OUTPOST_GIVEBACK_NOTE}</p>
      <div
        className="mt-3 flex gap-3 overflow-x-auto pb-2"
        aria-label="The Legends set, card by card"
      >
        {LEGENDS_CARDS.map((card) => (
          <LegendsCardTile key={card.id} card={card} />
        ))}
        <div className="w-40 shrink-0" aria-label="Secret card slot">
          <div
            className="flex aspect-[5/7] w-full flex-col items-center justify-center rounded-[var(--radius)] border-2 border-dashed bg-[#141311] p-3 text-center"
            style={{ borderColor: legendary?.color }}
          >
            <span className="font-display text-5xl font-bold" style={{ color: legendary?.color }}>
              ?
            </span>
            <span className="mt-2 text-sm font-bold text-[#f0eee6]">SECRET</span>
            <span className="mt-1 text-xs text-[#b4afa5]">Hidden cards in the set</span>
          </div>
          <p className="mt-1 text-sm font-bold text-[var(--text)]">
            SECRET — hidden cards in the set
          </p>
          <p className="text-sm font-bold" style={{ color: legendary?.color }}>
            Secret
          </p>
          <p className="text-xs text-[var(--dim)]">Never pictured — pull one to meet it</p>
        </div>
      </div>
      <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] p-3">
        <p className="text-sm font-semibold text-[var(--text)]">Pull odds — per card</p>
        <ul className="mt-1 space-y-0.5">
          {[...LEGENDS_TIERS].reverse().map((t) => (
            <li key={t.tier} className="text-sm text-[var(--text)]">
              <span className="font-bold" style={{ color: t.color }}>
                {t.label}
              </span>{" "}
              — {t.oddsPercent}% of cards
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-[var(--dim)]">
          The secret cards can only appear in a Legendary slot, and only a small share of Legendary
          pulls are secret — the rest are the numbered Legendary cards above.
        </p>
      </div>
    </div>
  );
}

/* ------------- Creator test opening (Digital Packs) ------------- */
// Free pack opening for testing the full card pool while checkout
// is closed (Christian, Dec 8, 2026) — gated by the EXISTING
// Creator Portal credential, never open to everyone. The counter
// below takes the creator code and unlocks through the portal's
// own creatorLogin (same server check, same lockout ladder); the
// session token lives in sessionStorage under the portal's key and
// never leaves the tab. Every test open is re-verified on the
// server by testOpenLegendsPack — this UI state only decides
// whether the buttons show.

const CREATOR_TOKEN_KEY = "bb-creator-token";

function readCreatorToken(): string {
  try {
    return window.sessionStorage.getItem(CREATOR_TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

function storeCreatorToken(token: string): void {
  try {
    if (token) window.sessionStorage.setItem(CREATOR_TOKEN_KEY, token);
    else window.sessionStorage.removeItem(CREATOR_TOKEN_KEY);
  } catch {
    /* sessionStorage unavailable — the unlock lasts this render only */
  }
}

/** The same per-device fingerprint the Creator Portal sends with
 * its logins (same localStorage key), so the gate's attempt log
 * sees one device identity across both doors. */
function creatorDeviceKey(): string {
  try {
    let key = window.localStorage.getItem("bb-creator-device-key");
    if (!key) {
      key = `device-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
      window.localStorage.setItem("bb-creator-device-key", key);
    }
    return key;
  } catch {
    return "unknown-device";
  }
}

/* --------------------- Digital Packs counter --------------------- */
// The shop's pack counter (Dec 7, 2026, ported from the preview):
// "Legends Digital Packs — tear them open here." The member's
// unopened sealed packs sit at the top with their Open buttons
// (the full-screen opening experience lives in PackOpening.tsx,
// shared with the binder); below them, the pack shelf — the five
// tier packs and every tier as a branch pack, each tile carrying
// the pack's real foil wrapper, its posted odds, and its floor
// guarantee. Buying runs through the same ProductDetail order
// form as every Outpost product (checkout gated; dual-format
// applies; the draw seals into this counter at order time).

function DigitalPacksCounter({
  overridePrice,
  checkoutEnabled,
  profile,
}: {
  overridePrice: (p: OutpostProduct) => number | null;
  checkoutEnabled: boolean;
  profile: Profile;
}) {
  const extrasQ = useExtrasState();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = selectedId ? (OUTPOST_PRODUCT_BY_ID.get(selectedId) ?? null) : null;
  const sealed = extrasQ.data?.sealedPacks ?? [];
  // Creator test opening: unlocked by the creator code (checked on
  // the server by creatorLogin; every draw re-verified server-side
  // by testOpenLegendsPack). Only exists while checkout is closed.
  const [creatorToken, setCreatorToken] = useState<string>(() => readCreatorToken());
  const [codeInput, setCodeInput] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [testError, setTestError] = useState("");
  const [testOpening, setTestOpening] = useState<{ packId: number; productId: string } | null>(
    null,
  );
  const testUnlocked = !checkoutEnabled && creatorToken !== "";
  const unlock = useMutation({
    mutationFn: () => api.creatorLogin({ code: codeInput, deviceKey: creatorDeviceKey() }),
    onSuccess: (res) => {
      if (res.ok && res.token) {
        storeCreatorToken(res.token);
        setCreatorToken(res.token);
        setCodeInput("");
        setUnlockError("");
      } else {
        setUnlockError(res.message || "That code didn't work.");
      }
    },
    onError: (err) =>
      setUnlockError(err instanceof Error ? err.message : "That code didn't work."),
  });
  const testOpen = useMutation({
    mutationFn: (productId: string) =>
      api.testOpenLegendsPack({ token: creatorToken, productId }),
    onSuccess: (res) => {
      setTestError("");
      setTestOpening({ packId: res.packId, productId: res.productId });
    },
    onError: (err) => {
      const message = err instanceof Error ? err.message : "The test open didn't go through.";
      if (message.includes("Creator sign-in required")) {
        storeCreatorToken("");
        setCreatorToken("");
        setTestError("That creator session ended — enter the code again to keep test opening.");
      } else {
        setTestError(message);
      }
    },
  });
  return (
    <div className="rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4">
      <h4 className="font-display text-lg font-bold text-[var(--text)]">
        Legends Digital Packs \u2014 tear them open here
      </h4>
      <p className="mt-1 text-sm text-[var(--text)]">
        Tier packs stack the odds toward their tier; branch packs draw only from that branch&apos;s
        pool. Every pack&apos;s odds are posted on its tile \u2014 secret cards ride inside the
        Legendary rate and are never in the posted odds. A pack you buy seals here (and in the
        Digital Binder) until you tear it open.
      </p>
      {!checkoutEnabled ? (
        <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] p-3">
          {testUnlocked ? (
            <p className="text-sm text-[var(--text)]" role="status">
              <strong>Creator test opening is ON</strong> in this tab \u2014 every pack below
              carries a free test open at the same posted odds, and the pulls land in your
              collection. It ends when this tab closes.
            </p>
          ) : (
            <>
              <p className="text-sm text-[var(--text)]">
                <strong>Creator test opening:</strong> while checkout is closed, the creator
                code unlocks free test opens of any pack \u2014 the same server draw at the same
                posted odds, pulls filed in the collection. Everyone else sees only the normal
                order form below.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label className="text-sm font-bold text-[var(--text)]" htmlFor="pack-test-code">
                  Creator code
                </label>
                <input
                  id="pack-test-code"
                  type="password"
                  autoComplete="off"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && codeInput !== "" && !unlock.isPending) {
                      unlock.mutate();
                    }
                  }}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                />
                <button
                  type="button"
                  className={`${btnPrimary} px-3 py-2 text-sm`}
                  disabled={codeInput === "" || unlock.isPending}
                  onClick={() => unlock.mutate()}
                >
                  {unlock.isPending ? "Checking\u2026" : "Unlock free test opening"}
                </button>
              </div>
              {unlockError ? (
                <p className="mt-2 text-sm font-semibold text-[var(--accent-word)]" role="alert">
                  {unlockError}
                </p>
              ) : null}
            </>
          )}
          {testError ? (
            <p className="mt-2 text-sm font-semibold text-[var(--accent-word)]" role="alert">
              {testError}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="mt-4">
        <SealedPacks packs={sealed} />
      </div>
      {PACK_TIER_DISPLAY.map((tier) => (
        <div key={tier.tier} className="mt-5">
          <p className="font-display text-base font-bold text-[var(--text)]">
            {tier.label} packs
            <span className="ml-2 text-sm font-semibold text-[var(--dim)]">{tier.oddsLine}</span>
          </p>
          {tier.guarantee ? (
            <p className="text-sm font-semibold text-[var(--accent-word)]">{tier.guarantee}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-3">
            {[{ branch: null as string | null, slug: null as string | null, label: "All Branches" },
              ...PACK_BRANCH_DISPLAY.map((b) => ({ branch: b.branch as string | null, slug: b.slug as string | null, label: b.branch })),
            ].map((entry) => {
              const id = packProductIdDisplay(tier.tier, entry.slug);
              const product = OUTPOST_PRODUCT_BY_ID.get(id);
              if (!product) return null;
              const price = overridePrice(product) ?? product.basePriceCents;
              const identity = packIdentity(id);
              const active = selectedId === id;
              return (
                <div
                  key={id}
                  className={`flex w-28 flex-col items-center rounded-[var(--radius)] border bg-[var(--surface2)] p-2 text-center ${
                    active ? "border-2 border-[var(--accent)]" : "border-[var(--border)]"
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`${product.title} \u2014 ${money(price)}`}
                    aria-pressed={active}
                    onClick={() => setSelectedId(active ? null : id)}
                    className="flex flex-col items-center"
                  >
                    <FoilPack identity={identity} width={72} />
                    <span className="mt-2 text-xs font-bold leading-tight text-[var(--text)]">
                      {entry.label}
                    </span>
                    <span className="text-xs text-[var(--dim)]">{tier.label} pack</span>
                    <span className="mt-1 text-sm font-bold text-[var(--text)]">{money(price)}</span>
                  </button>
                  {testUnlocked ? (
                    <button
                      type="button"
                      aria-label={`Test open the ${product.title} free`}
                      className={`${btnPrimary} mt-2 px-2 py-1.5 text-xs`}
                      disabled={testOpen.isPending}
                      onClick={() => testOpen.mutate(id)}
                    >
                      Test open \u2014 free
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {selected ? (
        <ProductDetail
          key={selected.id}
          product={selected}
          overridePriceCents={overridePrice(selected)}
          checkoutEnabled={checkoutEnabled}
          profile={profile}
        />
      ) : (
        <p className="mt-4 text-sm text-[var(--dim)]" role="status">
          Tap a pack to see its odds and place an order request \u2014 it seals into this counter the
          moment the order lands.
        </p>
      )}
      {testOpening ? (
        <PackOpeningExperience
          identity={packIdentity(testOpening.productId)}
          onOpen={async () => {
            const res = await api.openSealedDigitalPack({ packId: testOpening.packId });
            void queryClient.invalidateQueries({ queryKey: ["extras-state"] });
            return res.cardIds;
          }}
          onClose={() => {
            setTestOpening(null);
            void queryClient.invalidateQueries({ queryKey: ["extras-state"] });
          }}
        />
      ) : null}
    </div>
  );
}

/* ------------------------- My Collection ------------------------- */
// The member's Legends collection inside the shop (Dec 7, 2026):
// the shared collection grid — the same name search and rarity /
// branch filters as the Digital Binder and My Account. Stamps are
// a binder surface; the shop grid passes none.

function MyCollectionSection() {
  const extrasQ = useExtrasState();
  const counts = new Map<string, number>(
    (extrasQ.data?.digitalCards ?? []).map((c) => [c.cardId, c.count]),
  );
  const collected =
    LEGENDS_CARDS.filter((c) => (counts.get(c.id) ?? 0) > 0).length +
    LEGENDS_SECRET_CARDS.filter((c) => (counts.get(c.id) ?? 0) > 0).length;
  const total = LEGENDS_CARDS.length + LEGENDS_SECRET_CARDS.length;
  return (
    <div>
      <p className="font-display mb-3 text-lg font-bold text-[var(--text)]" role="status">
        {collected} / {total} collected
      </p>
      <LegendsCollectionGrid counts={counts} />
    </div>
  );
}

/* ----------------------------- Product detail ---------------------------- */

function defaultConfiguration(product: OutpostProduct): Record<string, string> {
  const out: Record<string, string> = {};
  for (const o of product.options) out[o.key] = o.choices[0]?.value ?? "";
  return out;
}

function ProductDetail({
  product,
  overridePriceCents,
  checkoutEnabled,
  profile,
}: {
  product: OutpostProduct;
  overridePriceCents: number | null;
  checkoutEnabled: boolean;
  profile: Profile;
}) {
  const queryClient = useQueryClient();
  const isCustom = product.kind !== "stock";
  const [configuration, setConfiguration] = useState<Record<string, string>>(() =>
    defaultConfiguration(product),
  );
  const [qty, setQty] = useState(1);
  // Design state (customs).
  const [designMode, setDesignMode] = useState<"text" | "emblem" | "upload">(
    product.kind === "custom-patch" ? "emblem" : "text",
  );
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [line3, setLine3] = useState("");
  const [font, setFont] = useState<string>(SHIRT_FONTS[0].value);
  const [ink, setInk] = useState<string>(SHIRT_INKS[0].value);
  const [arcTop, setArcTop] = useState("");
  const [arcBottom, setArcBottom] = useState("");
  const [emblem, setEmblem] = useState<string>(OUTPOST_EMBLEMS[0].value);
  const [borderColor, setBorderColor] = useState<string>(PATCH_BORDER_COLORS[0].value);
  const [designNote, setDesignNote] = useState("");
  const [uploadRef, setUploadRef] = useState<string>("");
  const [uploadName, setUploadName] = useState("");
  const [uploadError, setUploadError] = useState("");
  // Address state.
  const [addr, setAddr] = useState({
    name: profile.displayName ?? "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    zip: "",
  });
  const [placedId, setPlacedId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  // Give-back charity pick — every order records one; the donation
  // is DONATION_PERCENT of the total, computed again server-side and
  // stored on the order.
  const [charityId, setCharityId] = useState<string>(DEFAULT_CHARITY_ID);
  // Extras on a stock line: personalization (one printed line on
  // the stock tees/patches, flat upcharge) and the gift record
  // (card pack + coins). Both ride in the design; the server
  // validates and prices them — these fields only collect.
  const [personalization, setPersonalization] = useState("");
  const [giftOn, setGiftOn] = useState(false);
  const [giftName, setGiftName] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const isPersonalizable = !isCustom && PERSONALIZABLE_PRODUCT_IDS.includes(product.id);
  const isGiftable = !isCustom && GIFTABLE_PRODUCT_IDS.includes(product.id);
  // Dual-format (every Legends pack product): both formats by
  // default — every pack's draw also seals into the buyer's
  // Digital Packs counter as an unopened pack. The buyer may opt
  // down to one format; a digital-only pack ships nothing and
  // needs no address.
  const isPack = isPackProductIdDisplay(product.id);
  const [packFormat, setPackFormat] = useState<PackFormat>("both");
  const shipsPhysical = !isPack || packFormat !== "digital";

  const unitPrice =
    displayUnitPriceCents(product, overridePriceCents, configuration) +
    (isPersonalizable && personalization.trim() !== "" ? PERSONALIZATION_UPCHARGE_CENTS : 0);
  const subtotal = unitPrice * qty;
  const total = subtotal + (shipsPhysical ? OUTPOST_SHIPPING_CENTS : 0);
  const donation = donationForTotalCents(total);
  const charity = OUTPOST_CHARITY_BY_ID.get(charityId);

  const place = useMutation({
    mutationFn: () =>
      api.createOutpostOrder({
        items: [
          {
            productId: product.id,
            qty,
            configuration,
            design: isCustom
              ? {
                  mode: designMode,
                  lines: [line1, line2, line3].filter((l) => l.trim() !== ""),
                  font,
                  ink,
                  arcTop,
                  arcBottom,
                  emblem,
                  borderColor: configuration["border"] === "merrowed" ? borderColor : "",
                  note: designNote,
                  uploadRefs: uploadRef ? [uploadRef] : [],
                  uploadName,
                }
              : {
                  ...(isPersonalizable && personalization.trim() !== ""
                    ? { personalization: personalization.trim() }
                    : {}),
                  ...(isGiftable && giftOn
                    ? { gift: { recipientName: giftName.trim(), note: giftNote.trim() } }
                    : {}),
                  ...(isPack ? { format: packFormat } : {}),
                },
          },
        ],
        ...(shipsPhysical ? { shippingAddress: addr } : {}),
        charityId,
      }),
    onSuccess: (res) => {
      setPlacedId(res.orderId);
      void queryClient.invalidateQueries({ queryKey: ["outpost-my-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["outpost-state"] });
      void queryClient.invalidateQueries({ queryKey: ["alerts"] });
      if (isPack) void queryClient.invalidateQueries({ queryKey: ["extras-state"] });
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : "That didn't go through."),
  });

  const onUpload = async (file: File | undefined) => {
    setUploadError("");
    if (!file) return;
    try {
      const dataUrl = await readImageFile(file, 700_000);
      setUploadRef(dataUrl);
      setUploadName(file.name);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Couldn't read that file.");
    }
  };

  const submit = () => {
    setFormError("");
    if (isCustom && configuration["decoration"] === "embroidery" && configuration["location"] !== "chest") {
      setFormError("Embroidery is chest-only on this shirt — pick the chest location, or switch the decoration back to print.");
      return;
    }
    if (isCustom && designMode === "text" && product.kind === "custom-shirt" && [line1, line2, line3].every((l) => l.trim() === "")) {
      setFormError("Add at least one line of text for your design — or switch to uploading your own artwork.");
      return;
    }
    if (isCustom && designMode === "upload" && !uploadRef) {
      setFormError("Upload your artwork first — or switch the design to text.");
      return;
    }
    if (isPersonalizable && personalization.trim().length > PERSONALIZATION_MAX_CHARS) {
      setFormError(`Personalization is one line, up to ${PERSONALIZATION_MAX_CHARS} characters.`);
      return;
    }
    if (isGiftable && giftOn && giftName.trim() === "") {
      setFormError("A gift needs the recipient's name — or turn gifting off.");
      return;
    }
    if (isGiftable && giftOn && giftNote.trim().length > GIFT_NOTE_MAX_CHARS) {
      setFormError(`A gift note is up to ${GIFT_NOTE_MAX_CHARS} characters.`);
      return;
    }
    if (shipsPhysical && (!addr.name.trim() || !addr.line1.trim() || !addr.city.trim() || !addr.state.trim() || !addr.zip.trim())) {
      setFormError("The shipping address needs a name, street, city, state, and ZIP — the maker ships to exactly what you enter here.");
      return;
    }
    place.mutate();
  };

  if (placedId) {
    return (
      <div className="mt-4 rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4">
        <h4 className="font-display text-lg font-bold text-[var(--text)]">
          Order request placed — {placedId}
        </h4>
        <p className="mt-1 text-sm text-[var(--text)]">
          {isCustom
            ? "The maker has it now. Your next step is theirs: a digital proof lands in My Orders, and nothing is produced until you approve it."
            : "The maker has it now. Its state changes will land in My Orders as it moves to production and ships."}
        </p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          No payment was taken — checkout opens soon, and this request holds your place in the queue.
        </p>
        {charity ? (
          <p className="mt-1 text-sm text-[var(--text)]">
            Give-back recorded: <strong>{money(donation)}</strong> ({DONATION_PERCENT}% of this
            order) goes to <strong>{charity.name}</strong> — it moves with the order&apos;s payment
            once checkout opens.
          </p>
        ) : null}
        <button type="button" className={`${btnPrimary} mt-3`} onClick={() => scrollToId("outpost-orders")}>
          See it in My Orders
        </button>
      </div>
    );
  }

  if (product.route === "coin-batch") {
    // Coins are Step 2: the page is the design, the price, and the
    // batch story — deliberately no order form (the server refuses
    // coin lines too).
    const coinPrice = overridePriceCents ?? product.basePriceCents;
    return (
      <article className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-display text-lg font-bold text-[var(--text)]">{product.title}</h4>
          <Chip tone="amber">COIN — BATCH OPENS SOON</Chip>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">{product.subtitle}</p>
        {product.image ? (
          <img
            src={product.image}
            alt={`${product.title} — front and back design preview`}
            className="mt-3 w-full max-w-md rounded-[var(--radius)] border border-[var(--border)] object-cover"
          />
        ) : null}
        <p className="mt-3 text-base text-[var(--text)]">{product.description}</p>
        <p className="mt-2 text-base font-bold text-[var(--text)]">{money(coinPrice)}</p>
        <p className="mt-1 text-sm font-semibold text-[var(--text)]">{product.productionNote}</p>
        <div className="mt-4 rounded-[var(--radius)] border-2 border-[var(--amber)] bg-[var(--amber-bg)] p-4">
          <h5 className="font-display text-base font-bold text-[var(--text)]">Batch opens soon</h5>
          <p className="mt-1 text-sm text-[var(--text)]">{OUTPOST_COIN_BATCH_NOTE}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="font-display text-lg font-bold text-[var(--text)]">{product.title}</h4>
        <Chip tone={product.kind === "stock" ? "plain" : "official"}>
          {product.kind === "stock" ? "STOCK" : "CUSTOM — PROOFED FIRST"}
        </Chip>
        {product.pricePlaceholder ? <Chip tone="amber">PLACEHOLDER PRICE</Chip> : null}
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">{product.subtitle}</p>
      {product.image ? (
        <img
          src={product.image}
          alt={`${product.title} — design preview`}
          className="mt-3 w-full max-w-md rounded-[var(--radius)] border border-[var(--border)] object-cover"
        />
      ) : null}
      <p className="mt-2 text-base text-[var(--text)]">{product.description}</p>
      <p className="mt-2 text-sm font-semibold text-[var(--text)]">{product.productionNote}</p>
      {isCustom ? <p className="mt-1 text-sm text-[var(--dim)]">{OUTPOST_PROOF_NOTE}</p> : null}

      {product.options.map((option) => (
        <fieldset key={option.key} className="mt-4">
          <legend className={labelCls}>{option.label}</legend>
          <div className="flex flex-wrap gap-2">
            {option.choices.map((choice) => {
              const active = configuration[option.key] === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setConfiguration({ ...configuration, [option.key]: choice.value })}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-text)]"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      {isCustom ? (
        <fieldset className="mt-5">
          <legend className={labelCls}>Your design</legend>
          <div className="mb-3 flex flex-wrap gap-2">
            {(product.kind === "custom-shirt"
              ? ([
                  ["text", "Text design"],
                  ["upload", "Upload my art"],
                ] as const)
              : ([
                  ["emblem", "Text + emblem"],
                  ["upload", "Upload my art"],
                ] as const)
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={designMode === mode}
                onClick={() => setDesignMode(mode)}
                className={`rounded-full px-4 py-2 text-sm font-bold ${
                  designMode === mode
                    ? "bg-[var(--accent)] text-[var(--accent-text)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {designMode === "text" && product.kind === "custom-shirt" ? (
            <div className="space-y-3">
              <div>
                <label className={labelCls} htmlFor="shirt-line-1">Line 1</label>
                <input id="shirt-line-1" className={inputCls} value={line1} maxLength={30} onChange={(e) => setLine1(e.target.value)} />
              </div>
              <div>
                <label className={labelCls} htmlFor="shirt-line-2">Line 2 (optional)</label>
                <input id="shirt-line-2" className={inputCls} value={line2} maxLength={30} onChange={(e) => setLine2(e.target.value)} />
              </div>
              <div>
                <label className={labelCls} htmlFor="shirt-line-3">Line 3 (optional)</label>
                <input id="shirt-line-3" className={inputCls} value={line3} maxLength={30} onChange={(e) => setLine3(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} htmlFor="shirt-font">Font</label>
                  <select id="shirt-font" className={inputCls} value={font} onChange={(e) => setFont(e.target.value)}>
                    {SHIRT_FONTS.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls} htmlFor="shirt-ink">Ink / thread color</label>
                  <select id="shirt-ink" className={inputCls} value={ink} onChange={(e) => setInk(e.target.value)}>
                    {SHIRT_INKS.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ) : null}

          {designMode === "emblem" && product.kind === "custom-patch" ? (
            <div className="space-y-3">
              <div>
                <label className={labelCls} htmlFor="patch-arc-top">Top arc text</label>
                <input id="patch-arc-top" className={inputCls} value={arcTop} maxLength={24} onChange={(e) => setArcTop(e.target.value)} placeholder="e.g., RIDGELINE CREW" />
              </div>
              <div>
                <label className={labelCls} htmlFor="patch-arc-bottom">Bottom arc text (optional)</label>
                <input id="patch-arc-bottom" className={inputCls} value={arcBottom} maxLength={24} onChange={(e) => setArcBottom(e.target.value)} placeholder="e.g., EST. 2026" />
              </div>
              <div>
                <span className={labelCls}>Center emblem — the shop's original designs</span>
                <div className="flex flex-wrap gap-2">
                  {OUTPOST_EMBLEMS.map((e) => (
                    <button
                      key={e.value}
                      type="button"
                      aria-pressed={emblem === e.value}
                      onClick={() => setEmblem(e.value)}
                      className={`rounded-full px-4 py-2 text-sm font-bold ${
                        emblem === e.value
                          ? "bg-[var(--accent)] text-[var(--accent-text)]"
                          : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                      }`}
                    >
                      {e.label}
                    </button>
                  ))}
                </div>
              </div>
              {configuration["border"] === "merrowed" ? (
                <div>
                  <label className={labelCls} htmlFor="patch-border-color">Border thread color</label>
                  <select id="patch-border-color" className={inputCls} value={borderColor} onChange={(e) => setBorderColor(e.target.value)}>
                    {PATCH_BORDER_COLORS.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>
          ) : null}

          {designMode === "upload" ? (
            <div>
              <label className={labelCls} htmlFor={`upload-${product.id}`}>
                Your artwork (image file, up to ~0.7 MB here)
              </label>
              <input
                id={`upload-${product.id}`}
                type="file"
                accept="image/*"
                className={inputCls}
                onChange={(e) => void onUpload(e.target.files?.[0])}
              />
              {uploadName ? (
                <p className="mt-2 text-sm font-semibold text-[var(--text)]" role="status">
                  Attached: {uploadName}
                </p>
              ) : null}
              {uploadError ? (
                <p className="mt-2 text-sm font-semibold text-[var(--red)]" role="alert">{uploadError}</p>
              ) : null}
              <p className="mt-2 text-sm text-[var(--dim)]">{OUTPOST_QUALITY_NOTE}</p>
            </div>
          ) : null}

          <div className="mt-3">
            <label className={labelCls} htmlFor={`note-${product.id}`}>
              Note for the maker (optional)
            </label>
            <textarea
              id={`note-${product.id}`}
              className={inputCls}
              rows={2}
              maxLength={500}
              value={designNote}
              onChange={(e) => setDesignNote(e.target.value)}
              placeholder="Anything the proof should get right…"
            />
          </div>
        </fieldset>
      ) : null}

      {isPersonalizable ? (
        <fieldset className="mt-5">
          <legend className={labelCls}>
            Personalize it (optional) \u2014 +{money(PERSONALIZATION_UPCHARGE_CENTS)}
          </legend>
          <input
            id={`personalize-${product.id}`}
            className={inputCls}
            value={personalization}
            maxLength={PERSONALIZATION_MAX_CHARS}
            onChange={(e) => setPersonalization(e.target.value)}
            placeholder="A name, callsign, or unit \u2014 printed on the item"
            aria-describedby={`personalize-note-${product.id}`}
          />
          <p id={`personalize-note-${product.id}`} className="mt-1 text-sm text-[var(--dim)]">
            One line, up to {PERSONALIZATION_MAX_CHARS} characters, printed exactly as written \u2014
            it rides on the order where the maker sees it, and in your My Orders.
          </p>
        </fieldset>
      ) : null}

      {isGiftable ? (
        <fieldset className="mt-5">
          <legend className={labelCls}>Send as a gift</legend>
          <label className="flex items-center gap-2 text-base text-[var(--text)]">
            <input
              type="checkbox"
              checked={giftOn}
              onChange={(e) => setGiftOn(e.target.checked)}
              aria-label="Send this as a gift"
            />
            This one&apos;s a gift
          </label>
          {giftOn ? (
            <div className="mt-3 space-y-3">
              <div>
                <label className={labelCls} htmlFor={`gift-name-${product.id}`}>Recipient&apos;s name</label>
                <input
                  id={`gift-name-${product.id}`}
                  className={inputCls}
                  value={giftName}
                  maxLength={GIFT_NAME_MAX_CHARS}
                  onChange={(e) => setGiftName(e.target.value)}
                  placeholder="Who it's for"
                />
              </div>
              <div>
                <label className={labelCls} htmlFor={`gift-note-${product.id}`}>Gift note (optional)</label>
                <input
                  id={`gift-note-${product.id}`}
                  className={inputCls}
                  value={giftNote}
                  maxLength={GIFT_NOTE_MAX_CHARS}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="A short note, recorded on the order"
                />
              </div>
              <p className="text-sm text-[var(--dim)]">
                The name and note are recorded on the order \u2014 the maker sees them in the queue,
                and they show in your My Orders. Fulfillment is the normal order flow.
              </p>
            </div>
          ) : null}
        </fieldset>
      ) : null}

      {isPack ? (
        <fieldset className="mt-5">
          <legend className={labelCls}>Format — every card, both ways, unless you say otherwise</legend>
          <div className="flex flex-wrap gap-2">
            {PACK_FORMAT_OPTIONS.map((opt) => {
              const active = packFormat === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPackFormat(opt.value)}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-text)]"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]">
            {PACK_FORMAT_OPTIONS.find((o) => o.value === packFormat)?.note}
          </p>
        </fieldset>
      ) : null}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls} htmlFor={`qty-${product.id}`}>Quantity</label>
          <select id={`qty-${product.id}`} className={inputCls} value={qty} onChange={(e) => setQty(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <span className={labelCls}>Price</span>
          <p className="text-base text-[var(--text)]">
            {money(unitPrice)} each · Subtotal {money(subtotal)}
          </p>
          <p className="text-sm text-[var(--dim)]">
            {shipsPhysical ? (
              <>
                Shipping {money(OUTPOST_SHIPPING_CENTS)} flat · Tax $0.00 for now (set when checkout
                opens) · <strong className="text-[var(--text)]">Total {money(total)}</strong>
              </>
            ) : (
              <>
                Nothing ships — no shipping charge ·{" "}
                <strong className="text-[var(--text)]">Total {money(total)}</strong>
              </>
            )}
          </p>
          <p className="text-sm text-[var(--dim)]">
            {money(donation)} of that total is the give-back donation — pick its charity below.
          </p>
        </div>
      </div>

      {shipsPhysical ? (
      <fieldset className="mt-5">
        <legend className={labelCls}>Ship to</legend>
        <div className="space-y-3">
          <input aria-label="Full name" className={inputCls} placeholder="Full name" value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} />
          <input aria-label="Street address" className={inputCls} placeholder="Street address" value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} />
          <input aria-label="Apartment, suite (optional)" className={inputCls} placeholder="Apartment, suite (optional)" value={addr.line2} onChange={(e) => setAddr({ ...addr, line2: e.target.value })} />
          <div className="grid grid-cols-3 gap-3">
            <input aria-label="City" className={inputCls} placeholder="City" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} />
            <input aria-label="State" className={inputCls} placeholder="State" value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} />
            <input aria-label="ZIP" className={inputCls} placeholder="ZIP" value={addr.zip} onChange={(e) => setAddr({ ...addr, zip: e.target.value })} />
          </div>
        </div>
      </fieldset>
      ) : null}

      <fieldset className="mt-5">
        <legend className={labelCls}>
          Give-back charity — {DONATION_PERCENT}% of every purchase goes to a military charity
        </legend>
        <label className="sr-only" htmlFor={`charity-${product.id}`}>
          Charity for this order&apos;s give-back donation
        </label>
        <select
          id={`charity-${product.id}`}
          className={inputCls}
          value={charityId}
          onChange={(e) => setCharityId(e.target.value)}
        >
          {OUTPOST_CHARITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {charity ? (
          <p className="mt-2 text-sm text-[var(--dim)]">
            {charity.blurb} This order sends <strong className="text-[var(--text)]">{money(donation)}</strong>{" "}
            there — recorded on the order now, and it moves when the order is paid.
          </p>
        ) : null}
      </fieldset>

      <div className="mt-5 rounded-[var(--radius)] border-2 border-[var(--amber)] bg-[var(--amber-bg)] p-4">
        <h5 className="font-display text-base font-bold text-[var(--text)]">Payment — checkout opens soon</h5>
        {checkoutEnabled ? (
          <p className="mt-1 text-sm text-[var(--text)]">Checkout is open — you'll pay on the next step.</p>
        ) : (
          <>
            <p className="mt-1 text-sm text-[var(--text)]">
              The shop isn't taking payments yet, so this places an <strong>order request</strong> —
              no charge, no card, nothing owed today. When checkout opens, requests are confirmed in
              the order they were placed.
            </p>
            {formError ? (
              <p className="mt-2 text-sm font-semibold text-[var(--red)]" role="alert">{formError}</p>
            ) : null}
            <button type="button" className={`${btnPrimary} mt-3`} disabled={place.isPending} onClick={submit}>
              {place.isPending ? "Placing…" : `Place order request — ${money(total)}, no charge`}
            </button>
          </>
        )}
      </div>
      {product.id === LEGENDS_PACK_PRODUCT_ID ? <LegendsSetGallery /> : null}
    </article>
  );
}

/* ------------------------------- My Orders ------------------------------- */

function designSummary(item: OutpostItem): string[] {
  const d = item.design as Record<string, unknown>;
  const lines: string[] = [];
  // Mystery card packs: the draw was made server-side at order time
  // and recorded on the item — show the buyer exactly what each of
  // their packs holds.
  const packDraw = Array.isArray(d["packDraw"]) ? (d["packDraw"] as unknown[]) : null;
  if (packDraw) {
    packDraw.forEach((pack, i) => {
      const ids = Array.isArray(pack) ? (pack as string[]) : [];
      const names = ids.map((id) => {
        const card = LEGENDS_CARD_BY_ID.get(id);
        if (!card) return id;
        const tier = LEGENDS_TIER_BY_ID.get(card.tier)?.label ?? card.tier;
        return card.secret
          ? `SECRET — ${card.name} (Secret)`
          : `${card.number} ${card.name} (${tier})`;
      });
      lines.push(`Pack ${i + 1}: ${names.join(" · ")}`);
    });
  }
  // Personalization: the exact line the maker prints, word for word.
  if (typeof d["personalization"] === "string" && d["personalization"].trim() !== "") {
    lines.push(`Personalize with: \u201c${d["personalization"] as string}\u201d`);
  }
  // Gift record: who it's for and the note, for the buyer and the
  // maker alike.
  const gift = d["gift"] as { recipientName?: unknown; note?: unknown } | undefined;
  if (gift && typeof gift.recipientName === "string" && gift.recipientName !== "") {
    lines.push(`Gift for: ${gift.recipientName}`);
    if (typeof gift.note === "string" && gift.note.trim() !== "") {
      lines.push(`Gift note: \u201c${gift.note}\u201d`);
    }
  }
  // Digital packs: the draw that filled the buyer's binder.
  const digitalDraw = Array.isArray(d["digitalDraw"]) ? (d["digitalDraw"] as unknown[]) : null;
  if (digitalDraw) {
    digitalDraw.forEach((pack, i) => {
      const ids = Array.isArray(pack) ? (pack as string[]) : [];
      const names = ids.map((id) => {
        const card = LEGENDS_CARD_BY_ID.get(id);
        if (!card) return id;
        const tier = LEGENDS_TIER_BY_ID.get(card.tier)?.label ?? card.tier;
        return card.secret
          ? `SECRET \u2014 ${card.name} (Secret)`
          : `${card.number} ${card.name} (${tier})`;
      });
      lines.push(`Digital pack ${i + 1}: ${names.join(" \u00b7 ")} \u2014 in the buyer's Digital Binder`);
    });
  }
  // Dual-format: the pack line's format, and the printed twin of a
  // digital pack (physicalDraw) — the maker prints exactly these.
  const format = typeof d["format"] === "string" ? (d["format"] as string) : "";
  if (format === "both") lines.push("Format: Physical + Digital (both included)");
  if (format === "physical") lines.push("Format: Physical only");
  if (format === "digital") lines.push("Format: Digital only — nothing ships");
  const physicalDraw = Array.isArray(d["physicalDraw"]) ? (d["physicalDraw"] as unknown[]) : null;
  if (physicalDraw) {
    physicalDraw.forEach((pack, i) => {
      const ids = Array.isArray(pack) ? (pack as string[]) : [];
      const names = ids.map((id) => {
        const card = LEGENDS_CARD_BY_ID.get(id);
        if (!card) return id;
        const tier = LEGENDS_TIER_BY_ID.get(card.tier)?.label ?? card.tier;
        return card.secret
          ? `SECRET \u2014 ${card.name} (Secret)`
          : `${card.number} ${card.name} (${tier})`;
      });
      lines.push(`Printed twin ${i + 1}: ${names.join(" \u00b7 ")} \u2014 print and ship these`);
    });
  }
  const mode = typeof d["mode"] === "string" ? (d["mode"] as string) : "";
  if (mode === "text") {
    const textLines = Array.isArray(d["lines"]) ? (d["lines"] as string[]) : [];
    if (textLines.length > 0) lines.push(`Text: “${textLines.join(" / ")}”`);
    if (d["font"]) lines.push(`Font: ${String(d["font"])} · Ink: ${String(d["ink"] ?? "")}`);
  }
  if (mode === "emblem") {
    if (d["arcTop"]) lines.push(`Top arc: “${String(d["arcTop"])}”`);
    if (d["arcBottom"]) lines.push(`Bottom arc: “${String(d["arcBottom"])}”`);
    if (d["emblem"]) lines.push(`Emblem: ${String(d["emblem"])}`);
    if (d["borderColor"]) lines.push(`Border thread: ${String(d["borderColor"])}`);
  }
  if (mode === "upload") {
    lines.push(`Your artwork: ${String(d["uploadName"] ?? "uploaded file")}`);
  }
  if (typeof d["note"] === "string" && d["note"].trim() !== "") {
    lines.push(`Note to the maker: ${d["note"] as string}`);
  }
  return lines;
}

function configSummary(item: OutpostItem): string {
  const product = OUTPOST_PRODUCT_BY_ID.get(item.productId);
  if (!product) return item.variantLabel;
  const parts = product.options.map((o) => {
    const value = item.configuration[o.key];
    const choice = o.choices.find((ch) => ch.value === value);
    return choice ? `${o.label}: ${choice.label}` : "";
  });
  return parts.filter(Boolean).join(" · ") || item.variantLabel;
}

function MyOrdersArea() {
  const ordersQ = useQuery({
    queryKey: ["outpost-my-orders"],
    queryFn: () => api.getMyOutpostOrders({}),
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const orders = ordersQ.data?.orders ?? [];
  if (ordersQ.isLoading) {
    return <p className="text-sm text-[var(--dim)]" role="status">Loading your orders…</p>;
  }
  if (orders.length === 0) {
    return (
      <p className="text-sm text-[var(--dim)]" role="status">
        No orders yet. When you place one from the Shop above, it lives here — proof, production,
        tracking, and all.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <article
          key={order.id}
          className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <button
            type="button"
            aria-label={`Order ${order.id}`}
            aria-expanded={openId === order.id}
            onClick={() => setOpenId(openId === order.id ? null : order.id)}
            className="flex w-full flex-wrap items-center gap-2 text-left"
          >
            <span className="font-display text-base font-bold text-[var(--text)]">{order.id}</span>
            <Chip tone={statusTone(order.status)}>{ORDER_STATUS_LABEL[order.status] ?? order.status}</Chip>
            {order.paymentState === "unpaid" ? <Chip tone="amber">UNPAID REQUEST</Chip> : null}
            <span className="ml-auto text-sm text-[var(--dim)]">
              {fmtDate(order.createdAt)} · {money(order.totalCents)}
            </span>
          </button>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {order.items.map((i) => `${i.qty} × ${i.productTitle}`).join(", ")}
          </p>
          {openId === order.id ? <OrderDetail order={order} /> : null}
        </article>
      ))}
    </div>
  );
}

function OrderDetail({ order }: { order: OutpostOrder }) {
  const queryClient = useQueryClient();
  const [changeNote, setChangeNote] = useState("");
  const [actionError, setActionError] = useState("");
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["outpost-my-orders"] });
    void queryClient.invalidateQueries({ queryKey: ["outpost-state"] });
    void queryClient.invalidateQueries({ queryKey: ["alerts"] });
  };
  const decide = useMutation({
    mutationFn: (args: { itemId: number; decision: "approved" | "changes" }) =>
      api.decideOutpostProof({
        orderId: order.id,
        itemId: args.itemId,
        decision: args.decision,
        note: args.decision === "changes" ? changeNote : "",
      }),
    onSuccess: () => {
      setChangeNote("");
      setActionError("");
      invalidate();
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : "That didn't go through."),
  });
  const cancel = useMutation({
    mutationFn: () => api.cancelOutpostOrder({ orderId: order.id }),
    onSuccess: invalidate,
    onError: (err) => setActionError(err instanceof Error ? err.message : "That didn't go through."),
  });
  const arrived = useMutation({
    mutationFn: () => api.markOutpostOrderArrived({ orderId: order.id }),
    onSuccess: invalidate,
    onError: (err) => setActionError(err instanceof Error ? err.message : "That didn't go through."),
  });

  const trackingUrl = order.shipment
    ? carrierTrackingUrl(order.shipment.carrier, order.shipment.trackingNumber)
    : null;
  const cancellable = ["received", "proof-pending", "proof-approved", "proof-changes-requested"].includes(
    order.status,
  );

  return (
    <div className="mt-3 border-t border-[var(--border)] pt-3">
      {order.items.map((item) => (
        <div key={item.id} className="mb-4">
          <h5 className="font-display text-base font-bold text-[var(--text)]">
            {item.qty} × {item.productTitle} — {money(item.unitPriceCents)} each
          </h5>
          <p className="mt-0.5 text-sm text-[var(--text)]">{configSummary(item)}</p>
          {designSummary(item).map((line) => (
            <p key={line} className="text-sm text-[var(--dim)]">{line}</p>
          ))}
          {item.proof ? (
            <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-bold text-[var(--text)]">
                  Proof v{item.proof.version}
                </span>
                <Chip tone={item.proof.state === "approved" ? "official" : item.proof.state === "pending" ? "amber" : "red"}>
                  {item.proof.state === "approved"
                    ? "APPROVED BY YOU"
                    : item.proof.state === "pending"
                      ? "WAITING ON YOU"
                      : "CHANGES REQUESTED"}
                </Chip>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {item.proof.imageRefs.map((ref, i) => (
                  <img
                    key={i}
                    src={ref}
                    alt={`Proof v${item.proof?.version ?? 1} for ${item.productTitle}, image ${i + 1}`}
                    className="max-h-64 rounded-[var(--radius)] border border-[var(--border)] object-contain"
                  />
                ))}
              </div>
              {item.proof.state === "changes-requested" && item.proof.memberNote ? (
                <p className="mt-2 text-sm text-[var(--text)]">
                  Your note to the maker: “{item.proof.memberNote}”
                </p>
              ) : null}
              {item.proof.state === "pending" ? (
                <div className="mt-3">
                  <p className="text-sm font-semibold text-[var(--text)]">
                    This is the gate: nothing is produced until you approve this proof.
                  </p>
                  <label className={labelCls} htmlFor={`changes-${item.id}`}>
                    If it needs work, say what (required to request changes)
                  </label>
                  <textarea
                    id={`changes-${item.id}`}
                    className={inputCls}
                    rows={2}
                    {...FIELDS.decideOutpostProof.note}
                    value={changeNote}
                    onChange={(e) => setChangeNote(e.target.value)}
                    placeholder="e.g., The second line is too small — bump it up and center it."
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={btnPrimary}
                      disabled={decide.isPending}
                      onClick={() => decide.mutate({ itemId: item.id, decision: "approved" })}
                    >
                      Approve proof
                    </button>
                    <button
                      type="button"
                      className={btnGhost}
                      disabled={decide.isPending}
                      onClick={() => decide.mutate({ itemId: item.id, decision: "changes" })}
                    >
                      Request changes
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : item.kind !== "stock" ? (
            <p className="mt-2 text-sm text-[var(--dim)]" role="status">
              No proof yet — the maker is preparing it. It appears here the moment it's sent, and
              production waits for your approval.
            </p>
          ) : null}
        </div>
      ))}

      <p className="text-sm text-[var(--text)]">
        Subtotal {money(order.subtotalCents)} · Shipping {money(order.shippingCents)} · Tax{" "}
        {money(order.taxCents)} · <strong>Total {money(order.totalCents)}</strong>
        {order.paymentState === "unpaid" ? " — unpaid request, nothing charged." : ""}
      </p>
      {order.charityId ? (
        <p className="mt-1 text-sm text-[var(--text)]">
          Charity give-back: <strong>{money(order.donationCents)}</strong> ({DONATION_PERCENT}% of
          the total) to <strong>{order.charityName}</strong>.
        </p>
      ) : null}

      {order.shipment ? (
        <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] p-3">
          <p className="text-sm font-semibold text-[var(--text)]">
            Shipped {fmtDate(order.shipment.shippedAt)} via {order.shipment.carrier} — tracking{" "}
            {order.shipment.trackingNumber}
          </p>
          {trackingUrl ? (
            <a
              href={trackingUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Track with ${order.shipment.carrier} (opens in new tab)`}
              className="mt-1 inline-block text-sm font-bold text-[var(--accent-word)] underline"
            >
              Track on {order.shipment.carrier}&apos;s site ↗
            </a>
          ) : (
            <p className="mt-1 text-sm text-[var(--dim)]">
              Enter the tracking number on the carrier&apos;s site to follow it.
            </p>
          )}
          {order.status === "shipped" ? (
            <div className="mt-2">
              <button type="button" className={btnGhost} disabled={arrived.isPending} onClick={() => arrived.mutate()}>
                Mark arrived
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3">
        <h6 className="font-display text-sm font-bold text-[var(--text)]">Timeline</h6>
        <ul className="mt-1 space-y-1">
          {order.events.map((e, i) => (
            <li key={i} className="text-sm text-[var(--dim)]">
              <span className="font-semibold text-[var(--text)]">
                {ORDER_STATUS_LABEL[e.state] ?? e.state}
              </span>{" "}
              — {fmtDate(e.at)}
              {e.by === "maker" ? " · by the maker" : e.by === "member" ? " · by you" : ""}
            </li>
          ))}
        </ul>
      </div>

      {actionError ? (
        <p className="mt-2 text-sm font-semibold text-[var(--red)]" role="alert">{actionError}</p>
      ) : null}
      {cancellable ? (
        <button
          type="button"
          className={`${btnGhost} mt-3`}
          disabled={cancel.isPending}
          onClick={() => cancel.mutate()}
        >
          Cancel this order
        </button>
      ) : null}
    </div>
  );
}

/* ------------------------------ Maker queue ------------------------------ */

type OutpostStatusFilter = Parameters<typeof api.listOutpostOrders>[0]["status"];

function AdminArea({
  overridePrice,
}: {
  overridePrice: (p: OutpostProduct) => number | null;
}) {
  const [filter, setFilter] = useState<OutpostStatusFilter>("all");
  const ordersQ = useQuery({
    queryKey: ["outpost-admin-orders", filter],
    queryFn: () => api.listOutpostOrders({ status: filter }),
  });
  const salesQ = useQuery({ queryKey: ["outpost-sales"], queryFn: () => api.getOutpostSales({}) });
  const adminsQ = useQuery({
    queryKey: ["outpost-admins"],
    queryFn: () => api.getOutpostAdmins({}),
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const orders = ordersQ.data?.orders ?? [];

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter orders by state">
        {(["all", ...ORDER_STATUS_ORDER] as OutpostStatusFilter[]).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              filter === s
                ? "bg-[var(--accent)] text-[var(--accent-text)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            }`}
          >
            {s === "all" ? "All" : (ORDER_STATUS_LABEL[s as string] ?? s)}
          </button>
        ))}
      </div>

      {ordersQ.isLoading ? (
        <p className="text-sm text-[var(--dim)]" role="status">Loading the queue…</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-[var(--dim)]" role="status">
          Nothing in this state right now.
        </p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <button
                type="button"
                aria-label={`Maker view of order ${order.id}`}
                aria-expanded={openId === order.id}
                onClick={() => setOpenId(openId === order.id ? null : order.id)}
                className="flex w-full flex-wrap items-center gap-2 text-left"
              >
                <span className="font-display text-base font-bold text-[var(--text)]">{order.id}</span>
                <Chip tone={statusTone(order.status)}>
                  {ORDER_STATUS_LABEL[order.status] ?? order.status}
                </Chip>
                <span className="text-sm text-[var(--text)]">{order.memberName}</span>
                <span className="ml-auto text-sm text-[var(--dim)]">
                  {fmtDate(order.createdAt)} · {money(order.totalCents)}
                </span>
              </button>
              <p className="mt-1 text-sm text-[var(--dim)]">
                {order.items.map((i) => `${i.qty} × ${i.productTitle}`).join(", ")}
              </p>
              {openId === order.id ? <AdminOrderDetail order={order} /> : null}
            </article>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <h4 className="font-display mb-2 text-base font-bold text-[var(--text)]">Sales totals</h4>
          {salesQ.data ? (
            <div className="space-y-1 text-sm text-[var(--text)]">
              <p>Today: <strong>{money(salesQ.data.todayCents)}</strong> · This week: <strong>{money(salesQ.data.weekCents)}</strong> · This month: <strong>{money(salesQ.data.monthCents)}</strong></p>
              <p>Refunded: {money(salesQ.data.refundedCents)} · Live orders: {salesQ.data.orderCount}</p>
              <p className="text-[var(--dim)]">
                Order-request totals — checkout is gated off, so no payments have actually moved.
                When Stripe is live, its dashboard is the financial record; this stays a simple
                totals screen.
              </p>
              {salesQ.data.perProduct.map((p) => (
                <p key={p.productId} className="text-[var(--dim)]">
                  {p.title}: {p.units} sold · {money(p.grossCents)}
                </p>
              ))}
              {salesQ.data.charityTotals.length > 0 ? (
                <>
                  <p className="mt-2 font-semibold">Charity give-back recorded</p>
                  {salesQ.data.charityTotals.map((ct) => (
                    <p key={ct.charityId} className="text-[var(--dim)]">
                      {ct.charityName}: {money(ct.donationCents)} across {ct.orderCount}{" "}
                      {ct.orderCount === 1 ? "order" : "orders"}
                    </p>
                  ))}
                </>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-[var(--dim)]" role="status">Loading totals…</p>
          )}
        </div>

        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <h4 className="font-display mb-2 text-base font-bold text-[var(--text)]">Catalog — prices & pauses</h4>
          <p className="mb-3 text-sm text-[var(--dim)]">
            Placeholder prices are the starting defaults; set a real price here (blank = back to the
            catalog default), or pause a product you can&apos;t fulfill on its stated window — a
            paused product leaves the Shop until you resume it.
          </p>
          <div className="space-y-3">
            {OUTPOST_PRODUCTS.map((p) => (
              <CatalogRow key={p.id} product={p} currentOverride={overridePrice(p)} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <h4 className="font-display mb-2 text-base font-bold text-[var(--text)]">Makers (Outpost admins)</h4>
        {adminsQ.data ? (
          <div className="space-y-2">
            {adminsQ.data.profiles.map((p) => {
              const isAdmin = adminsQ.data.adminIds.includes(p.id);
              return (
                <div key={p.id} className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--text)]">{p.name}</span>
                  {isAdmin ? <Chip tone="official">MAKER</Chip> : null}
                  <AdminToggle profileId={p.id} isAdmin={isAdmin} />
                </div>
              );
            })}
            <p className="text-sm text-[var(--dim)]">
              A maker sees the whole queue — orders, proofs, and shipping addresses. Grant it only
              to the person actually fulfilling orders.
            </p>
          </div>
        ) : (
          <p className="text-sm text-[var(--dim)]" role="status">Loading makers…</p>
        )}
      </div>
    </div>
  );
}

function AdminToggle({ profileId, isAdmin }: { profileId: number; isAdmin: boolean }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const toggle = useMutation({
    mutationFn: () => api.setOutpostAdmin({ profileId, admin: !isAdmin }),
    onSuccess: () => {
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["outpost-admins"] });
      void queryClient.invalidateQueries({ queryKey: ["outpost-state"] });
    },
    onError: (err) => setError(err instanceof Error ? err.message : "That didn't go through."),
  });
  return (
    <span>
      <button type="button" className="text-sm font-bold text-[var(--accent-word)] underline" disabled={toggle.isPending} onClick={() => toggle.mutate()}>
        {isAdmin ? "Revoke" : "Make maker"}
      </button>
      {error ? <span className="ml-2 text-sm font-semibold text-[var(--red)]" role="alert">{error}</span> : null}
    </span>
  );
}

function CatalogRow({
  product,
  currentOverride,
}: {
  product: OutpostProduct;
  currentOverride: number | null;
}) {
  const queryClient = useQueryClient();
  const stateQ = useQuery({ queryKey: ["outpost-state"], queryFn: () => api.getOutpostState({}) });
  const override = stateQ.data?.overrides.find((o) => o.productId === product.id);
  const active = override?.active ?? true;
  const [priceText, setPriceText] = useState(
    currentOverride !== null ? (currentOverride / 100).toFixed(2) : "",
  );
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: (args: { priceCents: number | null; active: boolean }) =>
      api.setOutpostProductOverride({ productId: product.id, priceCents: args.priceCents, active: args.active }),
    onSuccess: () => {
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["outpost-state"] });
    },
    onError: (err) => setError(err instanceof Error ? err.message : "That didn't go through."),
  });
  const submitPrice = () => {
    const trimmed = priceText.trim();
    if (trimmed === "") {
      save.mutate({ priceCents: null, active });
      return;
    }
    const dollars = Number(trimmed);
    if (Number.isNaN(dollars) || dollars < 0) {
      setError("Enter a price like 24.00 — or leave it blank for the catalog default.");
      return;
    }
    save.mutate({ priceCents: Math.round(dollars * 100), active });
  };
  return (
    <div className="border-b border-[var(--border)] pb-3 last:border-b-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-[var(--text)]">{product.title}</span>
        <Chip tone={active ? "official" : "red"}>{active ? "LIVE" : "PAUSED"}</Chip>
        <span className="text-sm text-[var(--dim)]">
          Catalog {money(product.basePriceCents)}
          {currentOverride !== null ? ` · override ${money(currentOverride)}` : ""}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          aria-label={`Price override for ${product.title}, in dollars`}
          className="w-28 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
          inputMode="decimal"
          placeholder={(product.basePriceCents / 100).toFixed(2)}
          value={priceText}
          onChange={(e) => setPriceText(e.target.value)}
        />
        <button type="button" className="text-sm font-bold text-[var(--accent-word)] underline" disabled={save.isPending} onClick={submitPrice}>
          Set price
        </button>
        <button
          type="button"
          className="text-sm font-bold text-[var(--accent-word)] underline"
          disabled={save.isPending}
          onClick={() => save.mutate({ priceCents: currentOverride, active: !active })}
        >
          {active ? "Pause" : "Resume"}
        </button>
      </div>
      {error ? <p className="mt-1 text-sm font-semibold text-[var(--red)]" role="alert">{error}</p> : null}
    </div>
  );
}

function AdminOrderDetail({ order }: { order: OutpostOrder }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [carrier, setCarrier] = useState<string>(OUTPOST_CARRIERS[0]);
  const [tracking, setTracking] = useState("");

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["outpost-admin-orders"] });
    void queryClient.invalidateQueries({ queryKey: ["outpost-state"] });
    void queryClient.invalidateQueries({ queryKey: ["outpost-sales"] });
    void queryClient.invalidateQueries({ queryKey: ["alerts"] });
  };
  const onFail = (err: unknown) =>
    setError(err instanceof Error ? err.message : "That didn't go through.");

  const advance = useMutation({
    mutationFn: (next: "in-production" | "delivered" | "refunded") =>
      api.advanceOutpostOrder({ orderId: order.id, next }),
    onSuccess: () => {
      setError("");
      invalidate();
    },
    onError: onFail,
  });
  const ship = useMutation({
    mutationFn: () =>
      api.shipOutpostOrder({ orderId: order.id, carrier, trackingNumber: tracking }),
    onSuccess: () => {
      setError("");
      setTracking("");
      invalidate();
    },
    onError: onFail,
  });
  const cancel = useMutation({
    mutationFn: () => api.cancelOutpostOrder({ orderId: order.id }),
    onSuccess: () => {
      setError("");
      invalidate();
    },
    onError: onFail,
  });
  const uploadProof = useMutation({
    mutationFn: async (args: { itemId: number; file: File }) => {
      const dataUrl = await readImageFile(args.file, 1_400_000);
      return api.uploadOutpostProof({ orderId: order.id, itemId: args.itemId, imageRefs: [dataUrl] });
    },
    onSuccess: () => {
      setError("");
      invalidate();
    },
    onError: onFail,
  });

  const addr = order.shippingAddress;
  const hasCustom = order.items.some((i) => i.kind !== "stock");
  const canProduce =
    (order.status === "proof-approved") || (order.status === "received" && !hasCustom);

  return (
    <div className="mt-3 border-t border-[var(--border)] pt-3">
      <p className="text-sm text-[var(--text)]">
        Ship to: <strong>{addr["name"] ?? ""}</strong> — {addr["line1"] ?? ""}
        {addr["line2"] ? `, ${addr["line2"]}` : ""}, {addr["city"] ?? ""}, {addr["state"] ?? ""}{" "}
        {addr["zip"] ?? ""}
      </p>
      {order.charityId ? (
        <p className="mt-1 text-sm text-[var(--text)]">
          Charity give-back: <strong>{money(order.donationCents)}</strong> to {order.charityName}.
        </p>
      ) : null}
      {order.items.map((item) => (
        <div key={item.id} className="mt-3">
          <h5 className="font-display text-base font-bold text-[var(--text)]">
            {item.qty} × {item.productTitle} — {money(item.unitPriceCents)} each
          </h5>
          <p className="mt-0.5 text-sm text-[var(--text)]">{configSummary(item)}</p>
          {designSummary(item).map((line) => (
            <p key={line} className="text-sm text-[var(--dim)]">{line}</p>
          ))}
          {Array.isArray(item.design["uploadRefs"]) && (item.design["uploadRefs"] as string[]).length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {(item.design["uploadRefs"] as string[]).map((ref, i) => (
                <img
                  key={i}
                  src={ref}
                  alt={`Member artwork for ${item.productTitle}, file ${i + 1}`}
                  className="max-h-48 rounded-[var(--radius)] border border-[var(--border)] object-contain"
                />
              ))}
            </div>
          ) : null}
          {item.kind !== "stock" ? (
            <div className="mt-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] p-3">
              {item.proof ? (
                <p className="text-sm text-[var(--text)]">
                  Proof v{item.proof.version}: <strong>{item.proof.state}</strong>
                  {item.proof.state === "changes-requested" && item.proof.memberNote
                    ? ` — member's note: “${item.proof.memberNote}”`
                    : ""}
                </p>
              ) : (
                <p className="text-sm text-[var(--text)]">No proof sent yet.</p>
              )}
              {(order.status === "received" || order.status === "proof-changes-requested") ? (
                <div className="mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    aria-label={`Upload a proof for ${item.productTitle}`}
                    className={inputCls}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadProof.mutate({ itemId: item.id, file });
                      e.target.value = "";
                    }}
                  />
                  <p className="mt-1 text-sm text-[var(--dim)]">
                    Uploading sends the proof to the member — the order moves to Proof pending and
                    production stays locked until they approve it.
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ))}

      <div className="mt-4 flex flex-wrap gap-2">
        {canProduce ? (
          <button type="button" className={btnPrimary} disabled={advance.isPending} onClick={() => advance.mutate("in-production")}>
            Mark in production
          </button>
        ) : null}
        {order.status === "shipped" ? (
          <button type="button" className={btnPrimary} disabled={advance.isPending} onClick={() => advance.mutate("delivered")}>
            Mark delivered
          </button>
        ) : null}
        {["received", "proof-pending", "proof-approved", "proof-changes-requested"].includes(order.status) ? (
          <button type="button" className={btnGhost} disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            Cancel order
          </button>
        ) : null}
        {!["cancelled", "refunded", "delivered"].includes(order.status) ? (
          <button type="button" className={btnGhost} disabled={advance.isPending} onClick={() => advance.mutate("refunded")}>
            Mark refunded
          </button>
        ) : null}
      </div>

      {order.status === "in-production" ? (
        <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] p-3">
          <h6 className="font-display text-sm font-bold text-[var(--text)]">Ship it</h6>
          <div className="mt-2 grid gap-3 md:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor={`carrier-${order.id}`}>Carrier (required)</label>
              <select id={`carrier-${order.id}`} className={inputCls} value={carrier} onChange={(e) => setCarrier(e.target.value)}>
                {OUTPOST_CARRIERS.map((carrierName) => (
                  <option key={carrierName} value={carrierName}>{carrierName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor={`tracking-${order.id}`}>Tracking number (required)</label>
              <input
                id={`tracking-${order.id}`}
                className={inputCls}
                {...FIELDS.shipOutpostOrder.trackingNumber}
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="The order can't ship without it"
              />
            </div>
          </div>
          <button type="button" className={`${btnPrimary} mt-3`} disabled={ship.isPending} onClick={() => ship.mutate()}>
            Mark shipped
          </button>
        </div>
      ) : null}

      {order.shipment ? (
        <p className="mt-3 text-sm text-[var(--text)]">
          Shipped {fmtDate(order.shipment.shippedAt)} via {order.shipment.carrier} — tracking{" "}
          {order.shipment.trackingNumber}
          {order.shipment.deliveredAt ? ` · delivered ${fmtDate(order.shipment.deliveredAt)}` : ""}
        </p>
      ) : null}

      {error ? (
        <p className="mt-2 text-sm font-semibold text-[var(--red)]" role="alert">{error}</p>
      ) : null}
    </div>
  );
}
