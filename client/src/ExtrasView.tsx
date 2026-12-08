// Extras — Battle Book's paid "want, not need" layer, member side.
//
// Sections: your profile plate as it renders on Home (equipped
// cosmetics + supporter badge), the cosmetics catalog (own, equip,
// buy through the same gated Outpost order flow), the Supporter
// Pass + Supporters wall, the bugle-call sound packs, and the app
// credits. The Digital Binder lives in its own view (below).
//
// THE STANDING RULE, printed on the page and kept in the code:
// the helpful core of Battle Book is free and stays free. Extras
// are identity and keepsakes — nothing here is needed, nothing
// here unlocks help, and no helpful feature reads extras state.
//
// CHECKOUT IS GATED OFF (server-governed, same as The Outpost):
// buying an extra places an unpaid order REQUEST — no charge, no
// card asked — and the grant (ownership / supporter status /
// digital draw) is recorded server-side with the request, exactly
// like the mystery pack's draw.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { SectionHead } from "./NewSections";
import { useTrialsState } from "./TrialsView";
import {
  BUGLE_CALLS,
  COSMETICS_DISPLAY,
  COSMETIC_DISPLAY_BY_ID,
  COSMETIC_SLOT_LABEL,
  FREE_THEME_OPTION,
  SOUND_PACK_NOTE,
  SUPPORTER_BLURB,
  type CosmeticDisplay,
  type CosmeticSlot,
} from "./extras";
import {
  DEFAULT_CHARITY_ID,
  DONATION_PERCENT,
  OUTPOST_CHARITIES,
  OUTPOST_SHIPPING_CENTS,
  PACK_FORMAT_OPTIONS,
  formatCents,
  type PackFormat,
} from "./outpost";
import {
  LEGENDS_BRANCHES,
  LEGENDS_CARDS,
  LEGENDS_JOINT_BRANCH,
  LEGENDS_SECRET_CARDS,
  LEGENDS_TIER_BY_ID,
  branchOfCard,
  type LegendsCard,
  type LegendsCardRef,
} from "./legendsCards";
import { SECRET_ART } from "./secretArt";
import { FoilPack, PackOpeningExperience } from "./PackOpening";
import { packIdentity } from "./packs";

type Profile = NonNullable<ApiResponse<typeof api, "getProfile">["profile"]>;
export type ExtrasState = ApiResponse<typeof api, "getExtrasState">;

const inputCls =
  "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const labelCls = "mb-1 block text-sm font-semibold text-[var(--text)]";
const btnPrimary =
  "rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)] disabled:opacity-50";
const btnGhost =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)] disabled:opacity-50";
const cardCls =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4";

export function useExtrasState() {
  return useQuery({ queryKey: ["extras-state"], queryFn: () => api.getExtrasState({}) });
}

function money(cents: number): string {
  return formatCents(cents);
}

/* ------------------------- Profile plate ------------------------- */
// The member's equipped cosmetics as they render on the profile:
// the banner band, the frame around the plate, the callsign plate
// carrying the member's name, and the supporter badge. Renders
// nothing when nothing is equipped and the member is not a
// supporter — Home stays exactly as it was for everyone else.

export function ProfileCosmeticsStrip({ profile }: { profile: Profile }) {
  const extrasQ = useExtrasState();
  const ex = extrasQ.data;
  if (!ex) return null;
  const frame = ex.equipped.frameId ? COSMETIC_DISPLAY_BY_ID.get(ex.equipped.frameId) : undefined;
  const banner = ex.equipped.bannerId ? COSMETIC_DISPLAY_BY_ID.get(ex.equipped.bannerId) : undefined;
  const plate = ex.equipped.plateId ? COSMETIC_DISPLAY_BY_ID.get(ex.equipped.plateId) : undefined;
  const supporter = ex.supporter.active;
  if (!frame && !banner && !plate && !supporter) return null;
  const name = [profile.rank, profile.displayName].filter(Boolean).join(" ") || "Service Member";
  return (
    <div
      className="mt-4 overflow-hidden rounded-[var(--radius)]"
      style={
        frame?.frameCss
          ? {
              border: `${frame.frameCss.borderWidth} solid ${frame.frameCss.borderColor}`,
              boxShadow: `inset 0 0 0 2px ${frame.frameCss.shadowColor}`,
            }
          : { border: "1px solid var(--border)" }
      }
      aria-label="Your equipped profile extras"
    >
      {banner?.bannerCss ? (
        <div
          className="px-4 py-2"
          style={{ background: banner.bannerCss.background, color: banner.bannerCss.color }}
        >
          <span className="font-display text-sm font-bold tracking-widest">
            {profile.branch.toUpperCase()} \u00b7 {profile.component.toUpperCase()}
          </span>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-3 bg-[var(--surface)] px-4 py-3">
        {plate?.plateCss ? (
          <span
            className="inline-block rounded px-3 py-1.5 font-display text-lg font-bold uppercase"
            style={{
              background: plate.plateCss.background,
              color: plate.plateCss.color,
              border: `1px solid ${plate.plateCss.borderColor}`,
              letterSpacing: plate.plateCss.letterSpacing,
            }}
          >
            {name}
          </span>
        ) : (
          <span className="font-display text-lg font-bold text-[var(--text)]">{name}</span>
        )}
        {supporter ? (
          <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-bold text-[var(--accent-text)]">
            \u2605 SUPPORTER
          </span>
        ) : null}
        {frame ? (
          <span className="text-sm text-[var(--dim)]">{frame.name}</span>
        ) : null}
      </div>
    </div>
  );
}

/* --------------------- Digital order (extras) --------------------- */
// One digital product, one order request: no address, no shipping
// (the server applies the same rule). The give-back charity pick
// rides along like every Outpost order.

export function DigitalOrderForm({
  productId,
  priceCents,
  cta,
  doneNote,
  pack,
}: {
  productId: string;
  priceCents: number;
  cta: string;
  doneNote: string;
  /** True for the Legends digital pack: dual-format applies. */
  pack?: boolean;
}) {
  const queryClient = useQueryClient();
  const [charityId, setCharityId] = useState<string>(DEFAULT_CHARITY_ID);
  const [placedId, setPlacedId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  // Dual-format: both by default. In both/physical format the same
  // draw is printed and shipped, so the order needs an address and
  // carries the flat shipping charge; digital-only ships nothing.
  const [packFormat, setPackFormat] = useState<PackFormat>("both");
  const [addr, setAddr] = useState({ name: "", line1: "", line2: "", city: "", state: "", zip: "" });
  const ships = !!pack && packFormat !== "digital";
  const totalCents = priceCents + (ships ? OUTPOST_SHIPPING_CENTS : 0);
  const donation = Math.round((totalCents * DONATION_PERCENT) / 100);
  const place = useMutation({
    mutationFn: () =>
      api.createOutpostOrder({
        items: [
          {
            productId,
            qty: 1,
            configuration: {},
            design: pack ? { format: packFormat } : {},
          },
        ],
        ...(ships ? { shippingAddress: addr } : {}),
        charityId,
      }),
    onSuccess: (res) => {
      setPlacedId(res.orderId);
      void queryClient.invalidateQueries({ queryKey: ["extras-state"] });
      void queryClient.invalidateQueries({ queryKey: ["outpost-my-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["supporters-wall"] });
      void queryClient.invalidateQueries({ queryKey: ["alerts"] });
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : "That didn't go through."),
  });
  if (placedId) {
    return (
      <p className="mt-2 text-sm font-semibold text-[var(--text)]" role="status">
        {doneNote} (Order {placedId} \u2014 a request, no charge: checkout opens soon.)
      </p>
    );
  }
  const submit = () => {
    setFormError("");
    if (ships && (!addr.name.trim() || !addr.line1.trim() || !addr.city.trim() || !addr.state.trim() || !addr.zip.trim())) {
      setFormError("The printed twin ships to you \u2014 the address needs a name, street, city, state, and ZIP. Or pick Digital only.");
      return;
    }
    place.mutate();
  };
  return (
    <div className="mt-2">
      {pack ? (
        <div className="mb-3">
          <span className={labelCls}>Format \u2014 both ways by default</span>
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
          <p className="mt-1 text-sm text-[var(--dim)]">
            {PACK_FORMAT_OPTIONS.find((o) => o.value === packFormat)?.note}
            {ships ? ` The printed twin carries the flat ${money(OUTPOST_SHIPPING_CENTS)} shipping.` : ""}
          </p>
          {ships ? (
            <div className="mt-3 space-y-3">
              <input aria-label="Full name" className={inputCls} placeholder="Full name" value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} />
              <input aria-label="Street address" className={inputCls} placeholder="Street address" value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} />
              <input aria-label="Apartment, suite (optional)" className={inputCls} placeholder="Apartment, suite (optional)" value={addr.line2} onChange={(e) => setAddr({ ...addr, line2: e.target.value })} />
              <div className="grid grid-cols-3 gap-3">
                <input aria-label="City" className={inputCls} placeholder="City" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} />
                <input aria-label="State" className={inputCls} placeholder="State" value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} />
                <input aria-label="ZIP" className={inputCls} placeholder="ZIP" value={addr.zip} onChange={(e) => setAddr({ ...addr, zip: e.target.value })} />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      <label className={labelCls} htmlFor={`extras-charity-${productId}`}>
        Give-back charity \u2014 {DONATION_PERCENT}% of this order ({money(donation)})
      </label>
      <select
        id={`extras-charity-${productId}`}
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
      {formError ? (
        <p className="mt-2 text-sm font-semibold text-[var(--red)]" role="alert">
          {formError}
        </p>
      ) : null}
      <button
        type="button"
        className={`${btnPrimary} mt-2`}
        disabled={place.isPending}
        onClick={submit}
      >
        {place.isPending ? "Placing\u2026" : `${cta} \u2014 ${money(totalCents)}, no charge today`}
      </button>
    </div>
  );
}

/* --------------------------- Cosmetics --------------------------- */

function CosmeticSwatch({ cosmetic, sampleName }: { cosmetic: CosmeticDisplay; sampleName: string }) {
  if (cosmetic.frameCss) {
    return (
      <div
        aria-hidden="true"
        className="flex h-16 items-center justify-center rounded-[var(--radius)] bg-[var(--surface2)] font-display text-sm font-bold text-[var(--text)]"
        style={{
          border: `${cosmetic.frameCss.borderWidth} solid ${cosmetic.frameCss.borderColor}`,
          boxShadow: `inset 0 0 0 2px ${cosmetic.frameCss.shadowColor}`,
        }}
      >
        {sampleName}
      </div>
    );
  }
  if (cosmetic.bannerCss) {
    return (
      <div
        aria-hidden="true"
        className="flex h-16 items-center rounded-[var(--radius)] px-3 font-display text-sm font-bold tracking-widest"
        style={{ background: cosmetic.bannerCss.background, color: cosmetic.bannerCss.color }}
      >
        YOUR BANNER
      </div>
    );
  }
  if (cosmetic.plateCss) {
    return (
      <div aria-hidden="true" className="flex h-16 items-center bg-[var(--surface2)] px-3">
        <span
          className="inline-block rounded px-3 py-1.5 font-display text-base font-bold uppercase"
          style={{
            background: cosmetic.plateCss.background,
            color: cosmetic.plateCss.color,
            border: `1px solid ${cosmetic.plateCss.borderColor}`,
            letterSpacing: cosmetic.plateCss.letterSpacing,
          }}
        >
          {sampleName}
        </span>
      </div>
    );
  }
  if (cosmetic.theme) {
    const t = cosmetic.theme;
    return (
      <div aria-hidden="true" className="flex h-16 items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] px-3">
        {[t.accentLight, t.accent2Light, t.wordLight, t.accentDark].map((hex, i) => (
          <span
            key={i}
            className="h-8 w-8 rounded-full border border-[var(--border)]"
            style={{ background: hex }}
          />
        ))}
        <span className="text-sm font-semibold" style={{ color: t.wordLight }}>
          Accented words
        </span>
      </div>
    );
  }
  // Poster styles: a pocket poster in the style's colors.
  const night = cosmetic.id === "poster-night-ops";
  return (
    <div
      aria-hidden="true"
      className="flex h-16 flex-col items-center justify-center rounded-[var(--radius)]"
      style={{
        background: night ? "#101410" : "#faf3df",
        border: `2px solid ${night ? "#41503c" : "#c9a227"}`,
      }}
    >
      <span
        className="font-display text-sm font-bold"
        style={{ color: night ? "#a3b18a" : "#a11c14" }}
      >
        5.02 MI \u00b7 41:20
      </span>
      <span className="text-xs" style={{ color: night ? "#93a184" : "#7a6a45" }}>
        run poster preview
      </span>
    </div>
  );
}

function CosmeticRow({
  cosmetic,
  owned,
  equipped,
  sampleName,
}: {
  cosmetic: CosmeticDisplay;
  owned: boolean;
  equipped: boolean;
  sampleName: string;
}) {
  const queryClient = useQueryClient();
  const [equipError, setEquipError] = useState("");
  const equip = useMutation({
    mutationFn: (cosmeticId: string) =>
      api.equipCosmetic({ slot: cosmetic.slot as "frame" | "banner" | "plate" | "theme", cosmeticId }),
    onSuccess: () => {
      setEquipError("");
      void queryClient.invalidateQueries({ queryKey: ["extras-state"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err) => setEquipError(err instanceof Error ? err.message : "That didn't equip."),
  });
  const equippable = cosmetic.slot !== "poster-style";
  return (
    <div className={cardCls}>
      <CosmeticSwatch cosmetic={cosmetic} sampleName={sampleName} />
      <p className="font-display mt-3 text-base font-bold text-[var(--text)]">{cosmetic.name}</p>
      <p className="mt-0.5 text-sm text-[var(--dim)]">{cosmetic.blurb}</p>
      {owned ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[var(--border)] px-3 py-1 text-sm font-bold text-[var(--text)]">
            OWNED
          </span>
          {equippable ? (
            equipped ? (
              <button type="button" className={btnGhost} disabled={equip.isPending} onClick={() => equip.mutate("")}>
                Take off
              </button>
            ) : (
              <button type="button" className={btnPrimary} disabled={equip.isPending} onClick={() => equip.mutate(cosmetic.id)}>
                Equip
              </button>
            )
          ) : (
            <span className="text-sm text-[var(--dim)]">Unlocked in the Run Poster maker</span>
          )}
          {equipped ? (
            <span className="text-sm font-bold text-[var(--accent-word)]">EQUIPPED</span>
          ) : null}
        </div>
      ) : (
        <DigitalOrderForm
          productId={cosmetic.id}
          priceCents={cosmetic.priceCents}
          cta="Add to my cosmetics"
          doneNote={`${cosmetic.name} is in your cosmetics.`}
        />
      )}
      {equipError ? (
        <p className="mt-2 text-sm font-semibold text-[var(--red)]" role="alert">
          {equipError}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------ Extras ------------------------------ */

export function ExtrasView({ profile, go }: { profile: Profile; go: (v: string) => void }) {
  const extrasQ = useExtrasState();
  const wallQ = useQuery({ queryKey: ["supporters-wall"], queryFn: () => api.getSupportersWall({}) });
  const ex = extrasQ.data;
  const owned = new Set(ex?.ownedCosmeticIds ?? []);
  const sampleName = [profile.rank, profile.displayName].filter(Boolean).join(" ") || "YOUR NAME";
  const slots: CosmeticSlot[] = ["frame", "banner", "plate", "theme", "poster-style"];
  const equippedFor = (slot: CosmeticSlot): string => {
    if (!ex) return "";
    if (slot === "frame") return ex.equipped.frameId;
    if (slot === "banner") return ex.equipped.bannerId;
    if (slot === "plate") return ex.equipped.plateId;
    if (slot === "theme") return ex.equipped.themeId;
    return "";
  };
  const queryClient = useQueryClient();
  const equipFreeTheme = useMutation({
    mutationFn: () => api.equipCosmetic({ slot: "theme", cosmeticId: "theme-default" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["extras-state"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  return (
    <div>
      <SectionHead
        title="Extras"
        sub="The want-not-need shelf: profile cosmetics, the Supporter Pass, bugle calls, and the credits. Everything helpful in Battle Book \u2014 study packs, course prep, the Leadership Portal, the trackers, the library \u2014 is free and stays free. Extras are the keepsakes that help pay for that."
      />

      <div className="mb-6 rounded-[var(--radius)] border-2 border-[var(--amber)] bg-[var(--amber-bg)] p-4">
        <p className="text-base font-semibold text-[var(--text)]">Checkout opens soon \u2014 extras orders are requests today.</p>
        <p className="mt-1 text-sm text-[var(--text)]">
          Same as The Outpost: placing an extras order takes no payment and asks for no card. The
          cosmetic, pass, or cards are recorded to your profile with the request, and requests are
          confirmed in order when checkout opens.
        </p>
      </div>

      <section aria-label="Your profile plate" className="mb-10">
        <h3 className="font-display mb-3 text-xl font-bold text-[var(--text)]">Your profile plate</h3>
        <p className="mb-3 text-sm text-[var(--dim)]">
          This is the plate that rides under your profile on Home \u2014 what you equip below is what
          shows there.
        </p>
        <ProfileCosmeticsStrip profile={profile} />
        {!ex || (!ex.equipped.frameId && !ex.equipped.bannerId && !ex.equipped.plateId && !ex.supporter.active) ? (
          <p className="mt-2 text-sm text-[var(--dim)]" role="status">
            Nothing equipped yet \u2014 your plate is the standard one. Equip a frame, banner, or plate
            below and it appears here and on Home.
          </p>
        ) : null}
      </section>

      {slots.map((slot) => (
        <section key={slot} aria-label={COSMETIC_SLOT_LABEL[slot]} className="mb-10">
          <h3 className="font-display mb-3 text-xl font-bold text-[var(--text)]">{COSMETIC_SLOT_LABEL[slot]}s</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {COSMETICS_DISPLAY.filter((c) => c.slot === slot).map((c) => (
              <CosmeticRow
                key={c.id}
                cosmetic={c}
                owned={owned.has(c.id)}
                equipped={equippedFor(slot) === c.id}
                sampleName={sampleName}
              />
            ))}
            {slot === "theme" ? (
              <div className={cardCls}>
                <p className="font-display text-base font-bold text-[var(--text)]">{FREE_THEME_OPTION.name}</p>
                <p className="mt-0.5 text-sm text-[var(--dim)]">{FREE_THEME_OPTION.blurb}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[var(--border)] px-3 py-1 text-sm font-bold text-[var(--text)]">
                    FREE \u00b7 ALWAYS
                  </span>
                  {equippedFor("theme") === "" ? (
                    <span className="text-sm font-bold text-[var(--accent-word)]">IN USE</span>
                  ) : (
                    <button
                      type="button"
                      className={btnGhost}
                      disabled={equipFreeTheme.isPending}
                      onClick={() => equipFreeTheme.mutate()}
                    >
                      Use the default theme
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ))}

      <section aria-label="Supporter" className="mb-10">
        <h3 className="font-display mb-3 text-xl font-bold text-[var(--text)]">Supporter</h3>
        <div className={cardCls}>
          <p className="text-base text-[var(--text)]">{SUPPORTER_BLURB}</p>
          {ex?.supporter.active ? (
            <p className="mt-3 text-base font-semibold text-[var(--text)]" role="status">
              \u2605 You&apos;re a Supporter \u2014 your pass runs through{" "}
              {ex.supporter.until
                ? new Date(ex.supporter.until).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
                : ""}
              . Your badge is on your plate and your name is on the wall below.
            </p>
          ) : ex?.supporter.until ? (
            <p className="mt-3 text-base text-[var(--text)]" role="status">
              Your last pass has lapsed \u2014 the badge and wall entry rest until you renew. Nothing
              else changes; everything you use is still free.
            </p>
          ) : (
            <p className="mt-3 text-base text-[var(--text)]" role="status">
              You&apos;re not a Supporter right now. That changes nothing about what you can use \u2014
              it never will.
            </p>
          )}
          {ex?.supporter.earlyAccess ? (
            <p className="mt-1 text-sm text-[var(--dim)]">Early access: on for your account.</p>
          ) : null}
          <DigitalOrderForm
            productId="supporter-pass"
            priceCents={299}
            cta={ex?.supporter.active ? "Renew for 30 more days" : "Become a Supporter \u2014 30 days"}
            doneNote="Supporter status recorded \u2014 thank you for keeping the helpful stuff free."
          />
        </div>

        <div className={`${cardCls} mt-3`}>
          <h4 className="font-display text-base font-bold text-[var(--text)]">The Supporters wall</h4>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Every member whose pass is current. When a pass lapses, the name rests with it.
          </p>
          {(wallQ.data?.supporters.length ?? 0) === 0 ? (
            <p className="mt-3 text-base text-[var(--text)]" role="status">
              No current supporters yet \u2014 the wall is waiting for its first name.
            </p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {(wallQ.data?.supporters ?? []).map((s, i) => (
                <li key={i} className="text-base font-semibold text-[var(--text)]">
                  \u2605 {s.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-label="Digital Binder" className="mb-10">
        <h3 className="font-display mb-3 text-xl font-bold text-[var(--text)]">Digital Binder</h3>
        <div className={cardCls}>
          <p className="text-base text-[var(--text)]">
            The Legends set, collected in the app: digital packs draw at the same odds as the
            physical mystery pack, and every card you pull fills its slot in your binder.
          </p>
          <button type="button" className={`${btnPrimary} mt-3`} onClick={() => go("cardbinder")}>
            Open my Digital Binder
          </button>
        </div>
      </section>

      <section aria-label="Bugle calls" className="mb-10">
        <h3 className="font-display mb-3 text-xl font-bold text-[var(--text)]">Bugle Calls</h3>
        <p className="mb-3 text-sm text-[var(--dim)]">{SOUND_PACK_NOTE} Free for every member \u2014 press play, or download a call for your own reveille.</p>
        <div className="space-y-3">
          {BUGLE_CALLS.map((call) => (
            <div key={call.id} className={cardCls}>
              <p className="font-display text-base font-bold text-[var(--text)]">{call.name}</p>
              <p className="mt-0.5 text-sm text-[var(--text)]">{call.blurb}</p>
              <audio controls src={call.src} className="mt-3 w-full" aria-label={`${call.name} \u2014 bugle call recording`} />
              <p className="mt-2 text-sm text-[var(--dim)]">
                {call.credit}{" "}
                <a href={call.src} download className="font-bold text-[var(--accent-word)] underline">
                  Download
                </a>{" "}
                \u00b7{" "}
                <a href={call.sourcePage} target="_blank" rel="noreferrer" className="font-bold text-[var(--accent-word)] underline">
                  Source file
                </a>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Credits" className="mb-6">
        <h3 className="font-display mb-3 text-xl font-bold text-[var(--text)]">Credits</h3>
        <div className={cardCls}>
          <p className="text-base text-[var(--text)]">
            Battle Book is built and kept by its creator, for the members who carry it. The
            Supporters above are the members chipping in to keep the helpful core free for
            everyone \u2014 the wall in the Supporter section is their credit, and it only ever
            lists members whose pass is current.
          </p>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Bugle calls: public-domain recordings by U.S. service members, via Wikimedia Commons.
            Legends card art: the shop&apos;s own design work over public-domain historical photos.
          </p>
        </div>
      </section>
    </div>
  );
}

/* --------------------------- Digital Binder --------------------------- */

function BinderTile({
  card,
  count,
  secret,
  stampNote,
}: {
  card: LegendsCard | null;
  count: number;
  secret?: boolean;
  /** Trials stamp line (Dec 7, 2026): shown when this member's Trial
   * record stamps the card — the stamp is earned in the Trials, never
   * bought, and the binder says how many members carry it. */
  stampNote?: string | null;
}) {
  const [flipped, setFlipped] = useState(false);
  const ownedCard = count > 0;
  if (secret) {
    if (!ownedCard) {
      return (
        <div className="w-full" aria-label="Secret card slot \u2014 not yet pulled">
          <div className="flex aspect-[5/7] w-full flex-col items-center justify-center rounded-[var(--radius)] border-2 border-dashed border-[#3c4033] bg-[#141311] p-3 text-center">
            <span className="font-display text-5xl font-bold text-[#b8860b]">?</span>
            <span className="mt-2 text-sm font-bold text-[#f0eee6]">SECRET</span>
            <span className="mt-1 text-xs text-[#b4afa5]">Hidden cards in the set</span>
          </div>
          <p className="mt-1 text-sm font-bold text-[var(--text)]">SECRET</p>
          <p className="text-xs text-[var(--dim)]">Not pulled yet \u2014 they only hide in Legendary draws</p>
        </div>
      );
    }
    const duckArt = SECRET_ART["secret-devil-duck"];
    return (
      <div className="w-full">
        <button
          type="button"
          onClick={() => setFlipped(!flipped)}
          aria-label={`Secret card \u2014 Devil Duck, showing the ${flipped ? "back" : "front"}, tap to flip`}
          aria-pressed={flipped}
          className="block w-full"
        >
          <img
            src={flipped ? duckArt?.back : duckArt?.front}
            alt={`Secret card \u2014 Devil Duck, card ${flipped ? "back" : "front"}`}
            className="aspect-[5/7] w-full rounded-[var(--radius)] border-2 border-[#b8860b] object-cover"
            loading="lazy"
          />
        </button>
        <p className="mt-1 text-sm font-bold text-[var(--text)]">SECRET \u2014 Devil Duck</p>
        <p className="text-xs font-bold text-[#b8860b]">Legendary \u00b7 You pulled her \u00d7{count}</p>
      </div>
    );
  }
  if (!card) return null;
  const tier = LEGENDS_TIER_BY_ID.get(card.tier);
  if (!ownedCard) {
    return (
      <div className="w-full" aria-label={`${card.number} ${card.name} \u2014 not yet collected`}>
        <img
          src={card.front}
          alt=""
          aria-hidden="true"
          className="aspect-[5/7] w-full rounded-[var(--radius)] border-2 border-[var(--border)] object-cover"
          style={{ filter: "grayscale(1) brightness(0.55)" }}
          loading="lazy"
        />
        <p className="mt-1 text-sm font-bold text-[var(--text)]">
          {card.number} \u00b7 {card.name}
        </p>
        <p className="text-sm font-bold" style={{ color: tier?.color }}>
          {tier?.label}
        </p>
        <p className="text-xs text-[var(--dim)]">Not yet collected</p>
        {stampNote ? <p className="mt-1 text-xs font-bold text-[var(--accent-word)]">{stampNote}</p> : null}
      </div>
    );
  }
  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        aria-label={`${card.number} ${card.name}, ${tier?.label ?? card.tier} \u2014 showing the ${flipped ? "back" : "front"}, tap to flip`}
        aria-pressed={flipped}
        className="block w-full"
      >
        <img
          src={flipped ? card.back : card.front}
          alt={`${card.number} ${card.name} \u2014 card ${flipped ? "back" : "front"}`}
          className="aspect-[5/7] w-full rounded-[var(--radius)] border-2 object-cover"
          style={{ borderColor: tier?.color }}
          loading="lazy"
        />
      </button>
      <p className="mt-1 text-sm font-bold text-[var(--text)]">
        {card.number} \u00b7 {card.name}
      </p>
      <p className="text-sm font-bold" style={{ color: tier?.color }}>
        {tier?.label}
        {count > 1 ? ` \u00b7 \u00d7${count} copies` : ""}
      </p>
      <p className="text-xs text-[var(--dim)]">{flipped ? "Back \u2014 tap to flip" : "Front \u2014 tap to flip"}</p>
      {stampNote ? <p className="mt-1 text-xs font-bold text-[var(--accent-word)]">{stampNote}</p> : null}
    </div>
  );
}

/** One pulled secret card in the binder. A secret renders only once
 * the member owns it — unpulled secrets share the single hidden
 * slot (BinderTile's secret tile), so the binder never lists what
 * a member hasn't found. */
function SecretBinderTile({ cardRef, count }: { cardRef: LegendsCardRef; count: number }) {
  const [flipped, setFlipped] = useState(false);
  const art = SECRET_ART[cardRef.id];
  if (!art) return null;
  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        aria-label={`Secret card \u2014 ${cardRef.name}, showing the ${flipped ? "back" : "front"}, tap to flip`}
        aria-pressed={flipped}
        className="block w-full"
      >
        <img
          src={flipped ? art.back : art.front}
          alt={`Secret card \u2014 ${cardRef.name}, card ${flipped ? "back" : "front"}`}
          className="aspect-[5/7] w-full rounded-[var(--radius)] border-2 border-[#b8860b] object-cover"
          loading="lazy"
        />
      </button>
      <p className="mt-1 text-sm font-bold text-[var(--text)]">SECRET \u2014 {cardRef.name}</p>
      <p className="text-xs font-bold text-[#b8860b]">
        Secret \u00b7 You pulled it{count > 1 ? ` \u00d7${count}` : ""}
      </p>
    </div>
  );
}

export interface SealedPackInfo {
  id: number;
  orderId: string;
  cardCount: number;
  productId: string;
}

/* Sealed packs waiting unopened: the digital twins of dual-format
 * physical orders AND the digital-native packs themselves (the
 * digital pack and every tier/branch SKU seal their draw at order
 * time). Opening one takes the member to the dedicated full-screen
 * opening experience (PackOpening.tsx) — the pack alone, the tear,
 * the one-at-a-time spinning reveal — and files the cards into the
 * collection. The same list drives the shop's Digital Packs
 * counter, so a pack can be torn open from either place. */
export function SealedPacks({ packs }: { packs: SealedPackInfo[] }) {
  const queryClient = useQueryClient();
  const [openingId, setOpeningId] = useState<number | null>(null);
  const opening = packs.find((p) => p.id === openingId) ?? null;
  if (packs.length === 0) return null;
  return (
    <div className="mb-6 rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4">
      <h4 className="font-display text-lg font-bold text-[var(--text)]">Sealed packs \u2014 waiting to be torn open</h4>
      <p className="mt-1 text-sm text-[var(--text)]">
        Every pack you buy seals its draw here (digital packs, and the digital twin of a physical
        order) until you open it. Opening is a full-screen moment: the pack, the tear, the reveal.
      </p>
      <div className="mt-4 flex flex-wrap gap-4">
        {packs.map((p) => {
          const identity = packIdentity(p.productId);
          return (
            <div key={p.id} className="flex w-32 flex-col items-center text-center">
              <FoilPack identity={identity} width={104} />
              <p className="mt-2 text-xs font-bold text-[var(--text)]">{identity.title}</p>
              <p className="text-xs text-[var(--dim)]">
                {p.cardCount} cards \u00b7{" "}
                {p.orderId === "CREATOR-TEST" ? "free creator test pack" : `order ${p.orderId}`}
              </p>
              <button
                type="button"
                className={`${btnPrimary} mt-2 px-3 py-2 text-sm`}
                onClick={() => setOpeningId(p.id)}
              >
                Open pack
              </button>
            </div>
          );
        })}
      </div>
      {opening ? (
        <PackOpeningExperience
          identity={packIdentity(opening.productId)}
          onOpen={async () => {
            const res = await api.openSealedDigitalPack({ packId: opening.id });
            void queryClient.invalidateQueries({ queryKey: ["extras-state"] });
            return res.cardIds;
          }}
          onClose={() => setOpeningId(null)}
        />
      ) : null}
    </div>
  );
}

/* --------------------- Collection search grid --------------------- */
// The Legends collection with the search + filters Christian asked
// for in the shop, the binder, and My Account alike (Dec 7, 2026):
// search by card name, filter by rarity tier and by branch. Owned
// cards stand in full color; the rest of the set waits in grey.
// Secret cards are hidden until owned — an unpulled secret never
// appears in search or filters, only the single hidden slot, and
// only when no search or filter is narrowing the set.

export function LegendsCollectionGrid({
  counts,
  stamps,
}: {
  counts: Map<string, number>;
  stamps?: { cardId: string | null; mine: boolean; finisherCount: number }[];
}) {
  const [query, setQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const q = query.trim().toLowerCase();
  const filtering = q !== "" || tierFilter !== "all" || branchFilter !== "all";
  const matches = (ref: LegendsCardRef) => {
    if (q && !ref.name.toLowerCase().includes(q)) return false;
    if (tierFilter === "secret") {
      if (!ref.secret) return false;
    } else if (tierFilter !== "all") {
      if (ref.secret || ref.tier !== tierFilter) return false;
    }
    if (branchFilter !== "all" && branchOfCard(ref) !== branchFilter) return false;
    return true;
  };
  const numbered = LEGENDS_CARDS.filter((c) => matches(c));
  const ownedSecrets = LEGENDS_SECRET_CARDS.filter(
    (c) => (counts.get(c.id) ?? 0) > 0 && matches(c),
  );
  const showHiddenSlot =
    !filtering && ownedSecrets.length < LEGENDS_SECRET_CARDS.length;
  const tierChips: { value: string; label: string }[] = [
    { value: "all", label: "All rarities" },
    { value: "legendary", label: "Legendary" },
    { value: "epic", label: "Epic" },
    { value: "rare", label: "Rare" },
    { value: "uncommon", label: "Uncommon" },
    { value: "common", label: "Common" },
    { value: "secret", label: "Secret" },
  ];
  const branchChips: { value: string; label: string }[] = [
    { value: "all", label: "All branches" },
    ...LEGENDS_BRANCHES.map((b) => ({ value: b, label: b })),
    { value: LEGENDS_JOINT_BRANCH, label: "Joint" },
  ];
  const chipCls = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-bold ${
      active
        ? "bg-[var(--accent)] text-[var(--accent-text)]"
        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
    }`;
  return (
    <div>
      <div className="mb-4 space-y-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your collection by card name\u2026"
          aria-label="Search the Legends collection by card name"
          className={inputCls}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by rarity tier">
          {tierChips.map((chip) => (
            <button
              key={chip.value}
              type="button"
              aria-pressed={tierFilter === chip.value}
              onClick={() => setTierFilter(chip.value)}
              className={chipCls(tierFilter === chip.value)}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by branch">
          {branchChips.map((chip) => (
            <button
              key={chip.value}
              type="button"
              aria-pressed={branchFilter === chip.value}
              onClick={() => setBranchFilter(chip.value)}
              className={chipCls(branchFilter === chip.value)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>
      {numbered.length === 0 && ownedSecrets.length === 0 ? (
        <p className="text-sm text-[var(--dim)]" role="status">
          No cards match that search \u2014 secrets stay hidden until you pull one.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3" aria-label="The Legends set, your collection">
          {numbered.map((card) => {
            const stamp = stamps?.find((s) => s.cardId === card.id && s.mine);
            return (
              <BinderTile
                key={card.id}
                card={card}
                count={counts.get(card.id) ?? 0}
                stampNote={
                  stamp
                    ? `★ Trial stamp earned — ${stamp.finisherCount} member${stamp.finisherCount === 1 ? "" : "s"} in the series`
                    : null
                }
              />
            );
          })}
          {ownedSecrets.map((c) => (
            <SecretBinderTile key={c.id} cardRef={c} count={counts.get(c.id) ?? 0} />
          ))}
          {showHiddenSlot ? <BinderTile card={null} count={0} secret /> : null}
        </div>
      )}
    </div>
  );
}

export function DigitalBinderView() {
  const extrasQ = useExtrasState();
  const trialsQ = useTrialsState();
  const stamps = trialsQ.data?.stamps ?? [];
  const counts = new Map<string, number>(
    (extrasQ.data?.digitalCards ?? []).map((c) => [c.cardId, c.count]),
  );
  const ownedSecrets = LEGENDS_SECRET_CARDS.filter((c) => (counts.get(c.id) ?? 0) > 0);
  const collected = LEGENDS_CARDS.filter((c) => (counts.get(c.id) ?? 0) > 0).length +
    ownedSecrets.length;
  const total = LEGENDS_CARDS.length + LEGENDS_SECRET_CARDS.length;
  return (
    <div>
      <SectionHead
        title="Digital Binder"
        sub="Your Legends collection in the app. Digital packs draw at the same odds as the physical mystery pack \u2014 duplicates possible, and the secret cards only ever hide in Legendary draws. Collectibles only: these cards grant nothing and unlock nothing."
      />
      <div className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="font-display text-lg font-bold text-[var(--text)]" role="status">
          {collected} / {total} collected
        </p>
        <p className="mt-1 text-sm text-[var(--text)]">
          {collected === 0
            ? "No digital cards yet \u2014 your first pack fills the first slots."
            : collected === total
              ? "The full set \u2014 including every secret. That's the whole binder."
              : "Owned cards stand in full color; the rest of the set waits in grey."}
        </p>
        <DigitalOrderForm
          productId="legends-digital-pack"
          priceCents={499}
          cta="Buy a digital pack \u2014 5 cards"
          doneNote="Pack ordered \u2014 it waits sealed with your unopened packs below; tear it open whenever you're ready. In the default dual format the printed twin ships too."
          pack
        />
      </div>
      <SealedPacks packs={extrasQ.data?.sealedPacks ?? []} />
      <LegendsCollectionGrid counts={counts} stamps={stamps} />
    </div>
  );
}

/* --------------------------- My Account hub --------------------------- */
// The Home account-logo hub (Dec 7, 2026): the member's initials at
// the top of Home open My Account — one place with the two tabs
// Christian named: Customize (frames, banners, callsign plates,
// themes — the Extras view) and Cards & Digital Binder (the
// collection). More → My Account keeps its own tiles as-is; this
// hub is the second, faster door.

export function AccountHubView({ profile, go }: { profile: Profile; go: (v: string) => void }) {
  const [tab, setTab] = useState<"customize" | "binder">("customize");
  const tabCls = (active: boolean) =>
    `rounded-full px-4 py-2 text-base font-bold ${
      active
        ? "bg-[var(--accent)] text-[var(--accent-text)]"
        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
    }`;
  return (
    <div>
      <SectionHead
        title="My Account"
        sub="Your plate, your look, your cards. Customize carries your frames, banners, callsign plates, and themes; Cards & Digital Binder is your Legends collection \u2014 packs, sealed packs, and every card you've pulled."
      />
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="My Account sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "customize"}
          className={tabCls(tab === "customize")}
          onClick={() => setTab("customize")}
        >
          Customize
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "binder"}
          className={tabCls(tab === "binder")}
          onClick={() => setTab("binder")}
        >
          Cards &amp; Digital Binder
        </button>
      </div>
      {tab === "customize" ? (
        <ExtrasView profile={profile} go={go} />
      ) : (
        <DigitalBinderView />
      )}
    </div>
  );
}
