// Extras — the DISPLAY side of Battle Book's paid "want, not need"
// layer. The server's extrasLogic.ts is canonical for the catalog
// ids, prices, and rules; this module carries the same ids/prices
// plus everything only the client needs: how each cosmetic renders
// (frame borders, banner art, plate styles, theme palettes), the
// supporter copy, and the bugle-call sound packs.
//
// THE STANDING RULE (same as server-side): helpful features stay
// free. Nothing here is consulted by study, course, portal,
// tracker, or library code — the theme palette below is applied
// only as a cosmetic override of the accent variables, and taking
// it off restores the member's branch/default theme untouched.

import sndReveille from "./assets/sounds/reveille.mp3";
import sndFirstCall from "./assets/sounds/first-call.mp3";
import sndAssembly from "./assets/sounds/assembly.mp3";
import sndMessCall from "./assets/sounds/mess-call.mp3";
import sndMorningColors from "./assets/sounds/morning-colors.mp3";
import sndRetreat from "./assets/sounds/retreat.mp3";
import sndTaps from "./assets/sounds/taps.mp3";

/* ---------------------------- Cosmetics ---------------------------- */

export type CosmeticSlot = "frame" | "banner" | "plate" | "theme" | "poster-style";

export interface CosmeticThemePalette {
  accentDark: string;
  accentDarkText: string;
  accent2Dark: string;
  wordDark: string;
  accentLight: string;
  accentLightText: string;
  accent2Light: string;
  wordLight: string;
}

export interface CosmeticDisplay {
  id: string;
  slot: CosmeticSlot;
  name: string;
  priceCents: number;
  blurb: string;
  /** Frame slot: the border treatment for the profile plate. */
  frameCss?: { borderColor: string; borderWidth: string; shadowColor: string };
  /** Banner slot: the band rendered across the profile plate. */
  bannerCss?: { background: string; color: string };
  /** Plate slot: the callsign plate treatment. */
  plateCss?: { background: string; color: string; borderColor: string; letterSpacing: string };
  /** Theme slot: the accent palette (applied like a branch theme —
   * accents only; body text, background, and layout never change). */
  theme?: CosmeticThemePalette;
}

export const COSMETICS_DISPLAY: CosmeticDisplay[] = [
  {
    id: "frame-scarlet-gold",
    slot: "frame",
    name: "Scarlet & Gold Frame",
    priceCents: 399,
    blurb: "A double-ruled scarlet frame with a gold inner line — dress-season sharp.",
    frameCss: { borderColor: "#a93226", borderWidth: "3px", shadowColor: "#d4af37" },
  },
  {
    id: "frame-night-ops",
    slot: "frame",
    name: "Night Ops Frame",
    priceCents: 299,
    blurb: "Matte black with a low-glow green edge. Nothing reflective, nothing loud.",
    frameCss: { borderColor: "#232a22", borderWidth: "3px", shadowColor: "#7d8f69" },
  },
  {
    id: "frame-woodland",
    slot: "frame",
    name: "Woodland Frame",
    priceCents: 299,
    blurb: "Deep woodland green and brown — the frame equivalent of staying off the skyline.",
    frameCss: { borderColor: "#4b5320", borderWidth: "3px", shadowColor: "#8a6d3b" },
  },
  {
    id: "frame-dress-blues",
    slot: "frame",
    name: "Dress Blues Frame",
    priceCents: 499,
    blurb: "Midnight blue with a scarlet blood-stripe line and bright trim. The formal one.",
    frameCss: { borderColor: "#1b2a4a", borderWidth: "3px", shadowColor: "#c8102e" },
  },
  {
    id: "banner-liberty",
    slot: "banner",
    name: "Liberty Banner",
    priceCents: 299,
    blurb: "A deep-blue field scattered with stars, fading to a clean horizon line.",
    bannerCss: {
      background: "linear-gradient(90deg, #16283f 0%, #274b73 55%, #7d94b5 100%)",
      color: "#f2ead8",
    },
  },
  {
    id: "banner-ridgeline",
    slot: "banner",
    name: "Ridgeline Banner",
    priceCents: 199,
    blurb: "Layered ridgelines at dusk — the view from the last hill before the objective.",
    bannerCss: {
      background: "linear-gradient(90deg, #2e3b2f 0%, #55684f 60%, #a8a06a 100%)",
      color: "#f4f1e6",
    },
  },
  {
    id: "banner-old-glory",
    slot: "banner",
    name: "Old Glory Banner",
    priceCents: 399,
    blurb: "Broad red and cream stripes under a navy canton corner. Classic, and it knows it.",
    bannerCss: {
      background:
        "linear-gradient(180deg, #b22234 0 22%, #f2ead8 22% 44%, #b22234 44% 66%, #f2ead8 66% 100%)",
      color: "#16283f",
    },
  },
  {
    id: "plate-stencil",
    slot: "plate",
    name: "Stencil Callsign Plate",
    priceCents: 199,
    blurb: "Your name the way it goes on a seabag: stencil caps on olive drab.",
    plateCss: { background: "#4b5320", color: "#f4f1e6", borderColor: "#333a16", letterSpacing: "0.18em" },
  },
  {
    id: "plate-brass",
    slot: "plate",
    name: "Brass Callsign Plate",
    priceCents: 299,
    blurb: "Brushed brass with engraved-dark lettering — the desk nameplate treatment.",
    plateCss: { background: "linear-gradient(180deg, #c9a227, #a37f14)", color: "#241a02", borderColor: "#7a5f0c", letterSpacing: "0.08em" },
  },
  {
    id: "plate-dog-tags",
    slot: "plate",
    name: "Dog Tag Plate",
    priceCents: 299,
    blurb: "Stamped-metal grey, letters pressed in — rendered like the tags themselves.",
    plateCss: { background: "linear-gradient(180deg, #9aa0a3, #787d80)", color: "#1e211a", borderColor: "#5c6063", letterSpacing: "0.12em" },
  },
  {
    id: "theme-night-ops",
    slot: "theme",
    name: "Night Ops Theme",
    priceCents: 299,
    blurb: "Low-glow greens on the accents — the app, dressed for after dark.",
    theme: {
      accentDark: "#a3b18a",
      accentDarkText: "#101410",
      accent2Dark: "#41503c",
      wordDark: "#c7d2b8",
      accentLight: "#3f5a36",
      accentLightText: "#ffffff",
      accent2Light: "#77815f",
      wordLight: "#3f5a36",
    },
  },
  {
    id: "theme-woodland",
    slot: "theme",
    name: "Woodland Theme",
    priceCents: 199,
    blurb: "Bark, leaf, and field-tan accents — woodland, without the face paint.",
    theme: {
      accentDark: "#c2a878",
      accentDarkText: "#171410",
      accent2Dark: "#5c6148",
      wordDark: "#d8c49a",
      accentLight: "#6b543a",
      accentLightText: "#ffffff",
      accent2Light: "#8a7a52",
      wordLight: "#6b543a",
    },
  },
  {
    id: "theme-scarlet-gold",
    slot: "theme",
    name: "Scarlet & Gold Theme",
    priceCents: 299,
    blurb: "Scarlet structure, gold words — the sharpest palette in the catalog.",
    theme: {
      accentDark: "#d4af37",
      accentDarkText: "#1a1206",
      accent2Dark: "#a93226",
      wordDark: "#e8c96a",
      accentLight: "#8c1d18",
      accentLightText: "#ffffff",
      accent2Light: "#b8860b",
      wordLight: "#8c1d18",
    },
  },
  {
    id: "poster-night-ops",
    slot: "poster-style",
    name: "Run Poster — Night Ops Style",
    priceCents: 199,
    blurb: "Unlocks the Night Ops style in the Run Poster maker: black ground, low-glow route.",
    // The poster palettes themselves live in runPoster.ts.
  },
  {
    id: "poster-scarlet-gold",
    slot: "poster-style",
    name: "Run Poster — Scarlet & Gold Style",
    priceCents: 199,
    blurb: "Unlocks the Scarlet & Gold style in the Run Poster maker: cream ground, scarlet route, gold trim.",
  },
];

export const COSMETIC_DISPLAY_BY_ID = new Map(COSMETICS_DISPLAY.map((c) => [c.id, c]));

export const COSMETIC_SLOT_LABEL: Record<CosmeticSlot, string> = {
  frame: "Profile frame",
  banner: "Profile banner",
  plate: "Callsign plate",
  theme: "App theme",
  "poster-style": "Run poster style",
};

/** The free theme's display entry (not a product): equipping it is
 * taking a paid theme off, and it always works. */
export const FREE_THEME_OPTION = {
  id: "theme-default",
  name: "Default Theme",
  blurb: "Your branch theme, or the standard olive — the way the app ships. Always free.",
};

/* ---------------------------- Supporter ---------------------------- */

export const SUPPORTER_PASS_PRODUCT_ID = "supporter-pass";
export const SUPPORTER_PASS_DAYS = 30;

export const SUPPORTER_BLURB =
  "Battle Book's helpful core — the study packs, course prep, Leadership Portal, trackers, and library — is free and stays free. Supporters are the members who chip in to keep it that way: a pass buys the badge, a place on the Supporters wall, and early access when new features preview. It buys nothing you need, on purpose.";

/* ---------------------------- Sound packs --------------------------- */

export interface BugleCall {
  id: string;
  name: string;
  blurb: string;
  src: string;
  /** Performer + rights line, printed with the call. */
  credit: string;
  /** The Wikimedia Commons file page the recording came from. */
  sourcePage: string;
}

/** Real public-domain recordings only — every file below is a work
 * of a U.S. service member performing official duties (public
 * domain), downloaded from Wikimedia Commons and transcoded to MP3
 * for browser playback. No synthesized calls, no placeholders. */
export const BUGLE_CALLS: BugleCall[] = [
  {
    id: "reveille",
    name: "Reveille",
    blurb: "The wake-up. Played at sunrise to start the duty day — and to raise the flag.",
    src: sndReveille,
    credit: "Sgt. Codie Lynn Williams, U.S. Marine Corps — public domain (Wikimedia Commons).",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Reveille.ogg",
  },
  {
    id: "first-call",
    name: "First Call",
    blurb: "The warning call — sounded minutes before Assembly or guard mounting. Get ready.",
    src: sndFirstCall,
    credit: "Sgt. Codie Lynn Williams, U.S. Marine Corps — public domain (Wikimedia Commons).",
    sourcePage: "https://commons.wikimedia.org/wiki/File:First_Call.ogg",
  },
  {
    id: "assembly",
    name: "Assembly",
    blurb: "Fall in. The call that brings the formation together.",
    src: sndAssembly,
    credit: "Sgt. Codie Lynn Williams, U.S. Marine Corps — public domain (Wikimedia Commons).",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Assembly_bugle_call.ogg",
  },
  {
    id: "mess-call",
    name: "Mess Call",
    blurb: "Chow. Arguably the best-received call in the entire book.",
    src: sndMessCall,
    credit: "Sgt. Codie Lynn Williams, U.S. Marine Corps — public domain (Wikimedia Commons).",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Mess_Call.ogg",
  },
  {
    id: "morning-colors",
    name: "Morning Colors Sequence",
    blurb: "The full morning colors ceremony sequence, including To the Colors as the flag is raised.",
    src: sndMorningColors,
    credit: "Sgt. Codie Lynn Williams, U.S. Marine Corps — public domain (Wikimedia Commons).",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Morning_Colors_Sequence.ogg",
  },
  {
    id: "retreat",
    name: "Retreat",
    blurb: "Sounded at sunset as the flag is lowered — the duty day's formal close.",
    src: sndRetreat,
    credit: "U.S. Army Bands — public domain (Wikimedia Commons).",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Retreat.ogg",
  },
  {
    id: "taps",
    name: "Taps",
    blurb: "Day is done. Twenty-four notes for lights out — and for honoring the fallen. Play it with respect.",
    src: sndTaps,
    credit: "Sgt. Codie Lynn Williams, U.S. Marine Corps (Marine Corps Band Manual version) — public domain (Wikimedia Commons).",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Taps_(Marine_Corps_Band_Manual_version).ogg",
  },
];

export const SOUND_PACK_NOTE =
  "Every recording here is a real bugler — a U.S. service member performing official duties, public domain, sourced from Wikimedia Commons. Nothing synthesized, nothing simulated.";
