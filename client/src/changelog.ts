// ── What Changed — the book's changelog (SINGLE SOURCE) ─────────────
//
// This module is the ONLY source the What Changed page renders from.
// It is derived honestly from DATA-PLAN.md's build record: an entry
// exists only for work DATA-PLAN records as actually built (and, for
// the published waves, published). Corrections that DATA-PLAN marks
// pending / owed / pre-launch NEVER appear here — a pending fix is
// never pre-announced. (Standing example: the Türkiye allied-SOF
// wording correction was deliberately absent while it was pending;
// it appears below, tagged CORRECTED, only now that the final phase
// verified the regulation text and shipped the fix.)
//
// RULE FOR FUTURE BUILDS (also recorded in DATA-PLAN.md): every build
// wave MUST append its entry (or entries) here in the same change —
// one entry per section/feature/correction, tagged NEW, CORRECTED, or
// IMPROVED, dated with the wave's date, deep-linking to its section.
// If the wave did not ship, it does not get an entry.
//
// `view` is an App.tsx View key, kept as a plain string here so this
// module stays dependency-free; App.tsx casts it at the call site.
// `openIn` names the shells whose view whitelist (App.tsx:
// futureViews / spouseViews; the member shell opens every view) can
// actually open `view`. Shells not listed see the entry as a
// title-only line — never a dead link. The build probe verifies
// `openIn` against App.tsx's whitelists.

import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

export type ChangeTag = "NEW" | "CORRECTED" | "IMPROVED";
export type ShellTrack = "member" | "spouse" | "future";

export interface ChangeEntry {
  id: string;
  /** Wave date, YYYY-MM-DD (the DATA-PLAN build date). */
  date: string;
  /** Display label for the date group, e.g. "Nov 9, 2026". */
  dateLabel: string;
  /** Stable ordering / badge timestamp (ms since epoch). */
  at: number;
  tag: ChangeTag;
  title: string;
  /** One plain-language line: what changed and why it matters. */
  line: string;
  /** App view key the entry deep-links into. */
  view: string;
  /** Shells that can open `view`; others see a title-only line. */
  openIn: ShellTrack[];
}

const D8 = Date.UTC(2026, 10, 8, 12, 0, 0);
const D9 = Date.UTC(2026, 10, 9, 12, 0, 0);
const D10 = Date.UTC(2026, 10, 10, 12, 0, 0);
const M: ShellTrack[] = ["member"];
const MS: ShellTrack[] = ["member", "spouse"];
const MF: ShellTrack[] = ["member", "future"];
const ALL: ShellTrack[] = ["member", "spouse", "future"];

/** Newest first. Within a date, later builds sit above earlier ones. */
export const CHANGELOG: ChangeEntry[] = [
  // ── Dec 9, 2026 — Legendary and secret pulls reveal last ──
  {
    id: "wc-pack-reveal-finale",
    date: "2026-12-09", dateLabel: "Dec 9, 2026", at: Date.UTC(2026, 11, 9, 12, 0, 0),
    tag: "IMPROVED",
    title: "Legendary and secret pulls save themselves for the end",
    line: "When you tear a pack open now, the regular cards reveal first, the Legendary cards come at the end, and a secret card reveals after them — a secret is always the very last card in the pack, no matter what order the pack was drawn in. Legendary and secret reveals also spin for double the time of any other card (1.8 seconds against 0.9), and because the order is set when the pack opens, packs you sealed before this change reorder too. The cards, the odds, and the draw never changed — only the reveal. A Legendary still fires the gold screen, fireworks, and anthem; a secret keeps its own black-and-red reveal.",
    view: "outpost", openIn: M,
  },

  // ── Dec 8, 2026 — Creator test opening for Legends packs ──
  {
    id: "wc-pack-test-open",
    date: "2026-12-08", dateLabel: "Dec 8, 2026", at: Date.UTC(2026, 11, 8, 16, 0, 0),
    tag: "NEW",
    title: "Creator test opening for Legends packs",
    line: "While checkout is closed, the Digital Packs counter in The Outpost takes the creator code: enter it and every pack — all five tiers and every branch pack — gains a free test open, drawn on the server at the same posted odds and floor guarantees as a bought pack and torn open through the same full-screen reveal, with the pulls filed into the collection. No code, no test opens: everyone else sees only the normal order form, and the code is verified on the server for every single pack.",
    view: "outpost", openIn: M,
  },

  // ── Dec 8, 2026 — Fitness calculator time entry, fixed ──
  {
    id: "wc-pft-time-entry",
    date: "2026-12-08", dateLabel: "Dec 8, 2026", at: Date.UTC(2026, 11, 8, 14, 30, 0),
    tag: "CORRECTED",
    title: "Fitness calculator times — type them the way you say them",
    line: "The time fields in the Fitness Calculators (PFT plank and 3-mile run, CFT Movement to Contact and Maneuver Under Fire, and every other timed event) take a colon now — 3:45, 20:00 — and they also read bare digits the way a stopwatch does: type 345 and it scores a 3:45, type 2000 and it scores a 20:00. Before this fix the fields fought the colon and read bare digits as total seconds, so a 3:45 plank typed as 345 scored as 5:45 and a 20:00 run typed as 2000 scored as 33:20. The scoring tables themselves never changed — only how your typed time is read. (Reported from the fleet — thank you, Gunny.)",
    view: "fitness", openIn: MF,
  },

  // ── Dec 7, 2026 — The shop's card packs, condensed ──
  {
    id: "wc-shop-cards-hub",
    date: "2026-12-07", dateLabel: "Dec 7, 2026", at: Date.UTC(2026, 11, 7, 23, 59, 30),
    tag: "IMPROVED",
    title: "The Outpost's card packs no longer crowd the shop",
    line: "The Digital Packs counter and My Collection used to sit fully expanded across the shop page. They now live in one compact Legends Cards hub right under the shop's area nav: a Digital Packs row showing the $2.99–$14.99 tier range (and how many sealed packs you have waiting) and a My Collection row with your collected count — tap either row and the full counter or collection opens in place. Same packs, same posted odds and floor guarantees, same dual-format rule, same full-screen opening — just folded up until you ask for them.",
    view: "outpost", openIn: M,
  },

  // ── Dec 7, 2026 — The Trials Wall moves to the Trials page ──
  {
    id: "wc-trials-wall-move",
    date: "2026-12-07", dateLabel: "Dec 7, 2026", at: Date.UTC(2026, 11, 7, 23, 59, 0),
    tag: "IMPROVED",
    title: "The Trials Wall moved to the Trials page",
    line: "Your Trials Wall — all eleven Trial ribbons in rarity order, earned in full color with their proof labels — now hangs at the top of the Trials page in Fitness, where the Trials themselves live. It no longer sits under your profile on Home; the Trials page is its only home now.",
    view: "fitness", openIn: M,
  },

  // ── Dec 7, 2026 — Tier & branch packs, the pack counter, the opening ──
  {
    id: "wc-tier-branch-packs",
    date: "2026-12-07", dateLabel: "Dec 7, 2026", at: Date.UTC(2026, 11, 7, 22, 0, 0),
    tag: "NEW",
    title: "Tier & branch packs, a Digital Packs counter, and the full-screen pack opening",
    line: "The Outpost's new Digital Packs counter sells five tier packs — Common through Legendary, odds posted on every pack, the better packs guaranteeing a card at their tier or better and the Legendary pack's first slot always Legendary — and every tier as a branch pack for the six branches, drawing only from that branch's cards. Every pack you buy now seals into the counter and the Digital Binder until you tear it open on a dedicated full-screen opening: the real foil wrapper in its own colors, the tear, the cards one at a time spinning in — and only a Legendary pull fires the fireworks and the anthem, while a secret pull keeps its own black-and-red reveal. My Collection joins the shop with the same name search and rarity/branch filters as the binder, and your initials at the top of Home now open My Account — Customize and Cards & Digital Binder in one place.",
    view: "outpost", openIn: M,
  },

  // ── Dec 7, 2026 — Dual-format packs + the full set, live ──
  {
    id: "wc-dual-format",
    date: "2026-12-07", dateLabel: "Dec 7, 2026", at: Date.UTC(2026, 11, 7, 20, 30, 0),
    tag: "NEW",
    title: "Dual-format packs — buy cards either way, get them both ways",
    line: "Legends packs are dual-format by default now: buy the printed Mystery Pack and the same five cards also land in your Digital Binder as a sealed twin pack, and buy a Digital Pack and the same cards are printed and shipped to you — no second purchase either way. At the order step you can still pick Physical only or Digital only if that's all you want. The full Legends set ships with this build too: 192 numbered cards plus 31 secrets (Secret sits above Legendary — a secret pull is the rarest in the game), with gold-iridescent Legendaries and black-and-red-iridescent Secrets.",
    view: "outpost", openIn: M,
  },

  // ── Dec 7, 2026 — The Trials ──
  {
    id: "wc-trials",
    date: "2026-12-07", dateLabel: "Dec 7, 2026", at: Date.UTC(2026, 11, 7, 14, 0, 0),
    tag: "NEW",
    title: "The Trials — eleven ordeals from military history, in Fitness",
    line: "A new Fitness tile: eleven Trials built from real ordeals — Carry the Weight (SSgt Reckless's 3,000 pound-miles), The Crucible (48 GPS miles in 54 hours — with sleep and food kept normal on purpose; the real Crucible's sleep restriction is the one part never copied), the Frozen Seventy-Eight, the Doss Carry, the Murph, the Norwegian Foot March judged against the official table, Chad 1000X, the Stockdale 30 journal, Hold the Hill, the Denton Code Morse test, and the Code Talker test built on the real 1945 dictionary. Every ribbon in the app now carries a rarity (COMMON to LEGENDARY) and a proof label: app-verified, witness-verified through your unit in the Leadership Portal, or honor system — honor finishes earn the ribbon and zero Gauntlet points, and the label says so. Your eleven ribbons hang on a Trials Wall under your profile. All of it is free, always.",
    view: "fitness", openIn: M,
  },

  // ── Dec 6, 2026 — Leadership Portal un-buried ──
  {
    id: "wc-leadership-portal-home",
    date: "2026-12-06", dateLabel: "Dec 6, 2026", at: Date.UTC(2026, 11, 6, 17, 0, 0),
    tag: "IMPROVED",
    title: "The Leadership Portal is no longer buried — a featured card on Home",
    line: "The Leadership Portal used to sit as one tile deep in More, below the whole Career & PME section, and members who hadn't joined a unit yet had no signpost to it at all. Now, if you haven't claimed or joined a unit, Home carries a featured Leadership Portal card right below The Outpost — your unit's command hub, claim your unit or join one with its code — and tapping it opens the portal. Once you're in a unit, the \"From your unit\" card takes that slot as before. In More, the Leadership Portal tile also moves to the first spot in My Account. Nothing else moved: the portal itself, its codes, and its data are untouched.",
    view: "leadership", openIn: M,
  },

  // ── Dec 6, 2026 — Leadership Portal ──
  {
    id: "wc-leadership-portal",
    date: "2026-12-06", dateLabel: "Dec 6, 2026", at: Date.UTC(2026, 11, 6, 16, 0, 0),
    tag: "NEW",
    title: "The Leadership Portal — your unit's command hub is open",
    line: "A new tile in More (My Account): a leader claims the unit from the hierarchy (branch → battalion/regiment → company → platoon) and gets a join code — first claim wins, and a second leader joins as a co-leader by the claimer's invite code. Members join by code (or the QR join poster at the duty desk), get a sponsor and the welcome packet (unit board + First 30 Days), and land on a roster organized by platoon, squad, and fire team. Inside: one-way broadcasts with acknowledge taps, layered chat from fire team up to the leaders channel (plus code-shared cross-unit leaders rooms — no directory), events with headcount-only RSVPs that surface on Home, the one-tap muster form (Present · Accounted for · UA · Unknown · Other, mark-all-present, UA + Unknown auto-collected into a follow-up list, saved as accountability history and shareable to the leaders channel), polls and sign-ups, taskings with proof of receipt that reach each member's fire team and squad leaders automatically, the pinned unit board, a passdown log for leaders and the duty, and unit merch & money collection — claim, pay the collector directly (Cash App, PayPal, Venmo, or cash), tap Sent, the collector confirms, and every confirmed payment becomes a receipt on file. Money itself never moves through the app. Leaders see Battle Buddy check-ins as counts only — no names, no statuses. Unofficial comms only: the portal never replaces official channels.",
    view: "leadership", openIn: M,
  },

  // ── Dec 5, 2026 — Today strip always shows ──
  {
    id: "wc-today-strip-always",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 6, 3, 30, 0),
    tag: "CORRECTED",
    title: "The Today strip now always shows — with honest fallbacks",
    line: "The Today strip under Home's search used to vanish whenever all three of its sources were quiet — which was most mornings: not checked in yet counted as nothing to show, no personal dates set counted as nothing, and a day with no entry in the history calendar counted as nothing. Now the strip is always there, and each slot says what's true instead: \"Not checked in today\" until you check in, \"Set your dates\" until your profile carries dates, and on a day the calendar has no entry for, the nearest dated entry — labeled \"Closest in the calendar,\" never passed off as today's. Each slot still taps through to its own section.",
    view: "home", openIn: M,
  },

  // ── Dec 5, 2026 — Calm Home ──
  {
    id: "wc-calm-home",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 6, 2, 30, 0),
    tag: "IMPROVED",
    title: "Home, calmed down — a Today strip, a Continue card, and everything in its place",
    line: "The member Home screen is reorganized, not reduced: nothing was removed. Search now sticks to the top as you scroll. Under it, a quiet Today strip gathers your check-in status, your next deadline, and today's This Day in Military History headline, each tapping through to its section — and a new Continue card offers the book, Bible passage, flashcard deck, or run you most recently left, resumed where you stopped. Battle Buddy stays high; your pins show only when you have some; the profile and The Outpost keep their places; For You and Essentials are tidy tile groups with See all; and Discover and What Changed move lower and quieter — all 48 Discover slides included. The spouse and future-member Homes are unchanged.",
    view: "home", openIn: M,
  },

  // ── Dec 5, 2026 — The Outpost gets a Home header door ──
  {
    id: "wc-outpost-header-icon",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 6, 1, 30, 0),
    tag: "IMPROVED",
    title: "The Outpost is one tap from Home — a storefront icon beside the bell",
    line: "The Home header gains a small storefront button beside the alerts bell: tap it and you're in The Outpost, the same shop the More tile (Field Tools) opens — that door stays, this is a second one. The icon carries a count badge only when the shop is actually waiting on you: a proof that needs your decision or an order that has shipped (for makers, orders waiting in the queue). The badge is counted from the same alerts the bell reads, so the two never disagree, and it clears when those alerts are read — no badge for catalog news or anything else.",
    view: "outpost", openIn: M,
  },

  // ── Dec 5, 2026 — Creator Portal, Step 1: complaints, suggestions, and one accountable operator ──
  {
    id: "wc-creator-portal",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 6, 1, 0, 0),
    tag: "NEW",
    title: "Feedback grows up: complaints with replies, suggestions with a lifecycle — and a Creator Portal behind them",
    line: "Send Feedback gains two new kinds. A COMPLAINT opens a case: pick what it's about (content, another member's conduct, a moderation decision, a shop order, privacy or safety — those jump the queue), write it, and it lands in My Feedback under the form, where the creator's replies and the outcome appear in the same thread; you can reply back while the case is open. A SUGGESTION carries a public state — planned, done, or declined (a decline always comes with a reason) — and you're notified in Alerts the moment it moves. Published field notes gain a Report button, so a bad note can be flagged to the creator without hunting for a form. Behind all of it sits the new Creator Portal: a separate, code-gated console (the discreet Creator link in the sign-in gate's footer) where the app's owner works every queue in one place — Outpost orders, flags, complaints, suggestions, approvals, and feedback — with an audit log of every action. The portal is owner-only: your profile sign-in never opens it, and nothing in it is visible to members except the replies and notices meant for you.",
    view: "feedback", openIn: M,
  },

  // ── Dec 5, 2026 — The Outpost, Step 1: the shop opens (requests, proofs, tracking) ──
  {
    id: "wc-outpost-step1",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 6, 0, 30, 0),
    tag: "NEW",
    title: "The Outpost — Battle Book's shop is built, with the proof rule at its center",
    line: "A new section in More (Field Tools) holds two clearly separated areas: the Shop, which sells Battle Book's own gear and tracks every order in the app, and Gear Search — the 12-store router and buying guides, now living inside The Outpost and labeled as outside stores, never Outpost orders. The starter catalog is the eight approved designs (three challenge coins, three tees, two patches — names and prices set by the owner) plus custom shirt and custom patch configurators: build yours from the option tables or upload your art, and the maker sends a digital proof — NOTHING custom is produced before you approve that proof in My Orders, where the order's state, proof, and carrier tracking all live. Coins are sold in pre-order batches and the first batch opens soon, so coin pages show the design and price with no order button yet. Checkout itself opens soon: order requests run end-to-end today, but no payment is taken and no card is ever asked for. Everything in the shop is an original design — no service emblems or wordmarks — and the shop states plainly that it is independent and not endorsed by the Marine Corps or the DoD.",
    view: "outpost", openIn: M,
  },

  // ── Dec 5, 2026 — Light reorganization: More grouped, tiles pinnable ──
  {
    id: "wc-more-groups-pins",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 23, 45, 0),
    tag: "IMPROVED",
    title: "More is grouped, and every More tile can be pinned to Home",
    line: "The More hub's flat drawer is now five labeled groups — Career & PME, My Account, Field Tools, Family, and Traditions — in all three shells, with every section it held before still one tap away under its group. Each More tile also gains a 📌 button: pin a whole section (PME & Leadership Schools, the Run Tracker, any of them) and it sits in the Pinned row at the top of Home as a shortcut, next to any cards you've pinned. Pins are per profile, capped at eight so the row stays a shortcut row and not a second More — the app says so plainly when you're at the limit — and a pin never shows in a shell that can't open its destination.",
    view: "more", openIn: ALL,
  },

  // ── Dec 5, 2026 — Language Lab: German + French ──
  {
    id: "wc-language-lab-german-french",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 23, 30, 0),
    tag: "NEW",
    title: "German and French join the Language Lab",
    line: "The Lab's fifth and sixth languages teach the same way the first four do: at each of the three levels your picker sets, a 30-card flashcard deck (greetings and numbers at Beginner, directions, bigger numbers, and service words at Intermediate, full help-and-coordination sentences at Advanced), an 8-question quiz drawn from that deck's own vocabulary, a review deck built from your “Still learning” marks, and a listen button that speaks each phrase (de-DE and fr-FR voices). German cards use formal Sie address and French cards formal vous — the register you would use with the public. Search “german flashcards” or “french quiz” and tap straight in.",
    view: "library", openIn: M,
  },

  // ── Dec 5, 2026 — Reading Room: doctrine, second set ──
  {
    id: "wc-doctrine-second-set",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 23, 15, 0),
    tag: "NEW",
    title: "Six more doctrine publications in full — the Reading Room's doctrine shelf doubles",
    line: "The full-text doctrine set grows from six publications to twelve, all at the capstone / leadership / profession level and all read in the same page-flip reader with a Save-the-PDF button: MCDP 1-4 Competing (2020), JP 1 Doctrine for the Armed Forces of the United States (the joint capstone), ADP 1 The Army, ADP 6-22 Army Leadership and the Profession (with Change 2), FM 6-22 Developing Leaders, and AFDP 1 The Air Force. NDP 1 Naval Warfare was the sixth pick, but the Navy distributes it only through its doctrine portal and hard copy — there is no official public PDF to ship — so ADP 1 takes the capstone slot. Search “competing”, “army leadership”, or “air force doctrine” and tap straight in.",
    view: "library", openIn: M,
  },

  // ── Dec 5, 2026 — Traditions & Lore: the Oath of Enlistment ──
  {
    id: "wc-oaths-of-enlistment",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 23, 0, 0),
    tag: "NEW",
    title: "The Oath of Enlistment, in full, for all six branches",
    line: "Traditions & Lore gains a group of its own: the oath every enlistee swears, set out as a ceremonial card for each branch — Army, Marine Corps, Navy, Air Force, Space Force, and Coast Guard. One honest note the cards themselves make: Congress set a single text at 10 U.S.C. § 502, so the words are the same for every service — what changes is the uniform of the person swearing. Search “oath of enlistment” and it now lands on the oath itself, not just the MEPS step where you take it.",
    view: "traditions", openIn: M,
  },

  // ── Dec 5, 2026 — Library Phase 2: Language Lab lessons ──
  {
    id: "wc-language-lab-phase2",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 22, 0, 0),
    tag: "NEW",
    title: "Language Lab lessons are in — flashcards, quizzes, and review for Spanish, Japanese, Korean, and Arabic",
    line: "The Language Lab's four languages now teach: at each of the three levels your picker sets, a flashcard deck (374 cards across the lab — greetings and basic needs at Beginner, directions, time, and service words at Intermediate, and full help-and-coordination sentences at Advanced), an 8-question quiz drawn from that deck's own vocabulary with instant feedback and a kept score, and a review deck that resurfaces everything you marked “Still learning” until you mark it “Know it.” Japanese, Korean, and Arabic cards carry romanization on every card, Arabic reads right-to-left, and a listen button speaks each phrase with your device's own voice in that language — no downloads, nothing leaves the phone. Marks and scores are per profile, on-device, exactly like the study pack's. Search “spanish flashcards”, “japanese quiz”, or “arabic phrases” and tap straight in.",
    view: "library", openIn: M,
  },

  // ── Dec 5, 2026 — Library Phase 1: search ──
  {
    id: "wc-library-search",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 21, 30, 0),
    tag: "IMPROVED",
    title: "Everything on the new Library shelves is searchable — from Home, and inside the Library",
    line: "Every new Library item — all 240 reading-list books, the six doctrine publications, the eight survival manuals, the five Bible versions, the four languages, and all 38 Screen Room titles — is in Home search by name, subtitle, and tags, and the Library hub has its own search bar that runs the same matching (partial words, abbreviations, typos forgiven) over Library items only and returns the same rich cards, shelf and genre tags included. An active genre filter on a shelf applies to Library search results too, and says so.",
    view: "library", openIn: M,
  },

  // ── Dec 5, 2026 — Library Phase 1: the seven-shelf hub ──
  {
    id: "wc-library-phase1",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 21, 0, 0),
    tag: "NEW",
    title: "The Library is now seven shelves — Reading Room, Bible, Screen Room, Survival, and more",
    line: "The Library tab opens a hub of seven shelves, every item on the same rich card (cover or poster, description, tags, links). MOS & Specialties is the Library you know, unchanged. Study Resources holds the Corporals Course Study Library — guides, workbooks, flashcards — keyed by course and rank for the ranks to come. The Reading Room carries all six branch reading lists (240 books, card + publisher/official links) plus six core Marine Corps doctrine publications in full text. The Bible shelf carries five public-domain translations in full — King James by default, switchable in a book-and-chapter reader that keeps your place. The Screen Room holds a 38-title core canon of military film, series, and documentary with rating chips and live JustWatch where-to-watch links. Fieldcraft & Survival carries eight public-release manuals in full text — ATP 3-50.21, FM 21-76 with its plant appendixes paired, the USDA canning guide, TCCC first aid, cold weather, and FEMA preparedness. Language Lab opens with Spanish, Japanese, Korean, and Arabic and a level picker; the lessons themselves land in Phase 2.",
    view: "library", openIn: M,
  },

  // ── Dec 5, 2026 — Search coverage completion ──
  {
    id: "wc-search-coverage-complete",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 20, 0, 0),
    tag: "IMPROVED",
    title: "Search now covers everything in the book — nothing left unindexed",
    line: "A full coverage sweep closed the last gaps the earlier audit left: Trails & Camping is in search for the first time — every platform (Recreation.gov, The Dyrt, Hiking Project, AllTrails, Hipcamp, iOverlander, park4night, Gaia GPS), the official routes (NPS, Campendium, state parks, Forest Service, BLM), military camping (FamCamps, ODR gear rentals, the UNOFFICIAL campground directory), and all four guides, in every shell that opens the section. War Stories is findable by name — “Audie Murphy” and “Mary Walker” land on their profiles, and every documented story is indexed. The 1371 Combat Engineer source decks are searchable by topic (“revetment”, “breaching”) from Home, landing on the entry that holds the deck index. The Fieldcraft field cards — the 9-Line MEDEVAC Chart builder and the Range / Kill cards — My Service Timeline, and Send Feedback each carry their own hit now, and Battle Buddy's grounding scopes were reconciled so a spouse or future member's Buddy can draw on every section their shell opens, Trails & Camping included.",
    view: "trails", openIn: ALL,
  },

  // ── Dec 5, 2026 — Global Search: partial words & abbreviations ──
  {
    id: "wc-global-search-recall",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 18, 0, 0),
    tag: "IMPROVED",
    title: "Search finds it the way you type it — partial words, abbreviations, code fragments",
    line: "Global Search (Home and the More hub) now matches the way people actually type: a partial word finds the whole one (“promo” → The Promotion System, “nav” → Land Navigation, “cond” → Combat Conditioning); abbreviations work both ways — “JEPES”, “PME”, “COSC”, “MAGTF”, “METT-TC” find the spelled-out entries, and the spelled-out words find the entries that only carry the short form; rank abbreviations too — “lcpl”, “sgt”, “gysgt”, or the full “lance corporal” / “gunnery sergeant” all land on the right rank sheets and course cards, with the exact rank ahead of its longer cousins (Sergeant before SSgt/GySgt on “sgt”, Corporal before LCpl on “cpl”); code fragments find their guide (“2421”, “2422b”, “cpl-wrfg”); multi-word searches match in any order across a card's title, keywords, and summary, and a search that matches most of your words still offers those cards instead of nothing; a one-letter typo in a longer word is forgiven, ranked below every real match; and a card that used to appear twice (its section hit and its keyword hit) now shows once.",
    view: "home", openIn: MS,
  },

  // ── Dec 5, 2026 — EPME4000 study pack: flashcards + study questions ──
  {
    id: "wc-cpl-study-pack-flashcards",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 15, 0, 0),
    tag: "NEW",
    title: "Corporals Course Study Library — EPME4000 study pack: flashcards & study questions",
    line: "The Study Library tile (PME & Leadership Schools) now opens with a study pack built from the same guides and workbooks: 411 flashcards — the full course or one deck per guide — with tap-to-flip cards, shuffle, a “Card X of Y” marker, and Know / Still-learning marks that persist per profile on your device, plus the same 411 items as study questions, one chapter per guide under its learning outcome with each answer revealed on tap. It is study material built from the course content, not the MarineNet test questions. Search “flashcards”, “study questions”, or any guide code and tap straight in.",
    view: "pme", openIn: MS,
  },

  // ── Dec 5, 2026 — Study Library becomes a digital study book ──
  {
    id: "wc-cpl-study-book-reader",
    date: "2026-12-05", dateLabel: "Dec 5, 2026", at: Date.UTC(2026, 11, 5, 13, 0, 0),
    tag: "NEW",
    title: "Corporals Course Study Library — now a digital study book, workbooks included",
    line: "Every entry in the Corporals Course Study Library (PME & Leadership Schools) is now the book itself: tap “Read the guide” on any of the nineteen student guides to flip through its actual pages — previous/next buttons, tap-the-edge paging, swipe, a page slider, and a “Page X of Y” marker — and the reader remembers where you left off, per guide, on your device. “Save the PDF” on every entry (and inside the reader) downloads the guide's original file. The course's three student workbooks join the tile after the guides, with the same reader and save: Workbook 1, Career Progression (the Mission and Goals Form and HCC Assessment), Workbook 2, Introduction to Warfighting (the “Nature of War” Worksheet), and Workbook 3, The Promotion System's Evaluation Book (the PES-score homework). Search “workbook”, “2401C”, “JEPES”, or any guide code and tap straight in.",
    view: "pme", openIn: MS,
  },

  // ── Dec 4, 2026 — Recruiting videos on Start Here ─────────────
  {
    id: "wc-recruiting-videos-start-here",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 23, 45, 0),
    tag: "NEW",
    title: "Your branch's recruiting film, right on Start Here",
    line: "Start Here now carries the recruiting video of the branch you're looking at, near the top of the page, from that service's own YouTube channel: the Army's “Be All You Can Be” brand trailer, the Marines' “Battles Won: Anthem,” the Navy's “Never” (Forged by the Sea), the Air Force's “Own the Sky,” and the trailer for the Space Force's “Always Above.” Nothing loads until you tap play, a “Watch on YouTube” link sits under every film, and offline the card says plainly that the video needs a connection. One honest exception: the Coast Guard's current “Protect. Defend. Save.” campaign runs as short videos on its own site rather than one flagship YouTube film, so its card links to GoCoastGuard.com instead of embedding a substitute.",
    view: "starthere", openIn: ["future"],
  },

  // ── Dec 4, 2026 — Discover: the Home rotating showcase ────────
  {
    id: "wc-discover-carousel",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 23, 30, 0),
    tag: "NEW",
    title: "Discover — a rotating showcase on Home",
    line: "Home gains a Discover card that cycles through the whole book one item at a time — a Corporals Course guide, then the VA home loan, then a knot, a rank, a benefit — eight seconds each, mixed across sections, with Back and Next buttons (and swipe) for anything you missed. Tap a slide and you land exactly where it lives, the same landing a search result gives you. The pool is drawn from the book's own search index, scoped to your household's branches, and pauses when you touch it, when the app goes to the background, or when your device asks for reduced motion. On the spouse Home the rotation only shows sections the spouse shell opens.",
    view: "home", openIn: MS,
  },

  // ── Dec 4, 2026 — Corporals Course Study Library, complete ─────
  {
    id: "wc-cpl-course-study-library-complete",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 22, 0, 0),
    tag: "IMPROVED",
    title: "Corporals Course Study Library — complete: all nineteen student guides",
    line: "The last six guides of the course join the Study Library in PME & Leadership Schools, completing the set: Keeper of Traditions (the NCO sword and guidon manuals, Mess Night and its order of toasts), Philosophy of Combat Conditioning (the CCP, Semper Fit, MyPlate, and injury prevention), Operational Culture (the Five Dimensions), Introduction to Professional Communication (mind mapping, the nine-element outline, and the FOCUS principles), and the two administration guides — Junior Enlisted Performance Evaluation System and The Promotion System — carrying JEPES, the four PES components, Command Input bands, cutting scores, and the meritorious and regular TIG/TIS tables — with Table 2's Sergeant TIS shown at the current 30 months (MARADMIN 612/19), superseding the 24 months in the guide's July 2021 printing. Search “JEPES”, “cutting score”, “Mess Night”, “NCO sword”, “MyPlate”, or “FOCUS” and you land on the right study entry.",
    view: "pme", openIn: MS,
  },

  // ── Dec 4, 2026 — Corporals Course Study Library ───────────────
  {
    id: "wc-cpl-course-study-library",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 20, 0, 0),
    tag: "NEW",
    title: "Corporals Course Study Library — the course's own student guides, as study entries",
    line: "PME & Leadership Schools gains a Marine Corps tile built from the Corporals Course's actual student guides: thirteen lessons — Foundations of Marine Corps Leadership, Career Progression, Combat and Operational Stress Control, Interact with Social Media (the Gary Stein case), Introduction to Warfighting (MCDP 1 and friction), Irregular Warfare, Land Navigation, Tactical Communication, Operations I–III, Marine Corps Organization and the MAGTF, and Joint Operations — each keyed by its printed guide code (CPL-LDR-2401A through CPL-WRFG-2424A) with its learning outcome, section structure, and study notes in the guide's own language. Search any guide code, “friction”, “Gary Stein”, “BAMCIS”, or “MAGTF” and you land on the right entry.",
    view: "pme", openIn: MS,
  },

  // ── Dec 4, 2026 — The NCO Creed ────────────────────────────────
  {
    id: "wc-nco-creed",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 19, 0, 0),
    tag: "NEW",
    title: "The NCO Creed — typeset as a ceremonial card, word for word",
    line: "The Marine Corps' NCO Creed now lives in the book two ways, neither of them a photograph: as a polished ceremonial card in Traditions & Lore — corporal chevrons flanking the title, the three paragraphs set clean — and as the lead entry of the new Corporals Course Study Library in PME & Leadership Schools, where the course that carries it teaches. Search “NCO Creed” from anywhere in the book.",
    view: "traditions", openIn: M,
  },

  // ── Dec 4, 2026 — Run Tracker heading clipped ───────────────────
  {
    id: "wc-run-tracker-heading",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 18, 0, 0),
    tag: "CORRECTED",
    title: "Run Tracker heading — no longer clipped at the top of the screen",
    line: "Opening the Run Tracker — and starting a run from halfway down its home screen — could land you with the “Run Tracker” heading half-scrolled off the top of the screen, its letters sheared in half. The Fitness view kept whatever scroll position you arrived with, and the tracker kept it again when it switched to the live run screen. Both now start at the top, the way the book's other sections do, and the tracker headings (Run Tracker, Live Run, Run Detail, and the tracker home's title card) carry the same full line-height treatment as the other Fitness headings, so the title always renders whole. Nothing about GPS tracking changed — a run still starts at your first good fix, exactly as before.",
    view: "fitness", openIn: MF,
  },

  // ── Dec 4, 2026 — Ranks opens on the chart ──────────────────────
  {
    id: "wc-ranks-chart-first",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 17, 0, 0),
    tag: "IMPROVED",
    title: "Ranks now opens on the rank chart",
    line: "Tapping Ranks used to be able to land you deep in the insignia reference, halfway down the page. The section now always opens at the top, on the chart itself: pick your branch, tap any rank, and its detail sheet opens — time in service and grade, the PME for the grade, and how promotion to it works. The insignia and uniform reference hasn't gone anywhere: it sits below the chart under its own heading, with the five-star note, the insignia guide, the by-uniform explainer, and the sources all intact.",
    view: "ranks", openIn: M,
  },

  // ── Dec 4, 2026 — Runner Navigation ─────────────────────────────
  {
    id: "wc-runner-navigation",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 14, 0, 0),
    tag: "NEW",
    title: "Runner Navigation — run to a destination, guided turn by turn",
    line: "The Run Tracker can now take you somewhere: set a destination from the tracker home or the live run screen — search for a place by name or address, or pick a point by direction and distance from your GPS fix — and Battle Book plans a runner's route for it through a pedestrian routing service over OpenStreetMap data: foot paths, trails, and walkable streets only, never highways or roads where people on foot aren't allowed. The planned route draws dashed on the trail map while your own path draws solid over it, and the directions are a runner's, not a driver's — turn left onto a street, bear right onto the trail, continue straight — with a next-turn card counting down as you run, the full direction list, distance remaining, and an ETA at your pace. Stray too far from the line and it says so and offers a re-route from where you stand. An out-and-back toggle brings you home along the same path, with the total distance shown before you start. If no pedestrian route can be fetched, it says exactly that and falls back to clearly labeled straight-line compass guidance — never a fake route. Planned routes save with the run, private to your profile like every route; the one thing that leaves the device is the route lookup itself, which sends your start and destination to the routing service, and the planner says so on screen.",
    view: "fitness", openIn: MF,
  },

  // ── Dec 4, 2026 — Run Tracker ────────────────────────────────────
  {
    id: "wc-run-tracker",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 13, 0, 0),
    tag: "NEW",
    title: "Run Tracker — GPS runs with a game layer, in Fitness",
    line: "Fitness gains a Run Tracker: start a run and it follows you with GPS — elapsed time, distance, current and average pace, per-mile or per-kilometer splits, and your route drawn live as a trail. Finished runs save to your profile (date, distance, time, pace, the full route) and tapping one redraws its trail. Around the tracker sits a game layer: lifetime miles climb a run-rank ladder styled on your branch's enlisted ranks, three missions rotate in every Monday (Dark Start, Long Haul, Ten-Mile Week…), a ribbon rack fills in as you hit milestones, four virtual marches (Bataan 26.2, the Crucible's 48, Okinawa end to end, Nijmegen 160 km) advance with every run, and a ghost can chase you at your service's run pass line from the Fitness Calculators' own tables. Runs and routes are private to your profile — the only number that can leave is your lifetime miles, and only if you opt in to your squads' mileage boards. One honest limit, printed on the run screen: a web app tracks while it's open, so keep Battle Book on the run screen while you run.",
    view: "fitness", openIn: MF,
  },

  // ── Dec 4, 2026 — PME & Leadership Schools ───────────────────────
  {
    id: "wc-pme-schools",
    date: "2026-12-04", dateLabel: "Dec 4, 2026", at: Date.UTC(2026, 11, 4, 12, 0, 0),
    tag: "NEW",
    title: "PME & Leadership Schools — the courses behind the promotion gates",
    line: "A new section explaining every leadership course on the promotion ladders, one card per course: what it is in plain language, who attends and when in the promotion timeline (the Rank Charts' own tags — required to promote, required in grade, or expected), the resident and distance parts and how they sequence, length and location only where an official source states them (everything else flagged not confirmed, never invented), and how a member actually gets enrolled. The Marine Corps EPME ladder from LCpl Seminar through Cornerstone and EJPME, Army BLC/ALC/SLC/MLC and the Sergeants Major Course, Navy ELD and the Senior Enlisted Academy, Air Force ALS/NCOA/SNCOA/CLC, the Space Force's mandatory-but-not-gating rule, and the Coast Guard's ALP/LAMS/CPO Academy/SELC — every card cross-linked to its rank detail sheet, and every sheet links back.",
    view: "pme", openIn: MS,
  },

  // ── Nov 10, 2026 — Volunteer for Deployment ──────────────────────
  {
    id: "wc-volunteer-deployment",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 13000,
    tag: "NEW",
    title: "Volunteer for Deployment — how to get on a tour, and where to go",
    line: "A new section on volunteering for deployments and active-duty tours: the kinds of opportunities (mobilization, ADOS, Individual Augmentee–style billets, attaching to a deploying unit), the five steps as they actually run, an 8-item readiness checklist that saves to your profile, and the official board for your branch — MARFORRES Active Billets and ADOS/MROWS for Marines, Tour of Duty for the Army, MyNavy HR for the Navy, VRS/myFSS for the Air Force and Space Force, and Direct Access for the Coast Guard — always through your chain of command and S-1, with the guardrails printed: volunteering is never guaranteed and no real billet is ever sold.",
    view: "volunteer", openIn: MS,
  },

  // ── Nov 10, 2026 — Allied Special Forces Country Search ──────────
  {
    id: "wc-allied-country-search",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 12000,
    tag: "IMPROVED",
    title: "Allied Special Forces — search by country",
    line: "Global search now finds every Allied Special Forces country by name — including the spellings people actually type, like “turkey” for Türkiye, “korea” for South Korea, and “holland” for the Netherlands — and each result opens the section on that country's entries. Before, searching “turkiye” found nothing at all, even though the country was in the book the whole time.",
    view: "alliedsf", openIn: MF,
  },

  // ── Nov 10, 2026 — Life-Event Search ─────────────────────────────
  {
    id: "wc-life-event-search",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 11000,
    tag: "NEW",
    title: "Life-event search — say it like you'd say it",
    line: "Search now understands whole situations: type “we just had a baby”, “my pay is messed up”, “we're PCSing”, or “my dad just died” and a short “Sounds like…” bundle of the right sections appears above your results — the full results still show below, nothing is filtered or hidden, and every door in the bundle opens a section already in the book.",
    view: "home", openIn: ALL,
  },

  // ── Nov 10, 2026 — Essentials Lane ───────────────────────────────
  {
    id: "wc-essentials-lane",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 10000,
    tag: "NEW",
    title: "Essentials — start here, on every Home",
    line: "Every Home now carries an Essentials lane: the handful of sections a person in your track needs first — safety, pay, benefits, health, and getting settled — in order, as shortcuts to the sections already in the book. Members, spouses, and future members each get their own list, and nothing in the lane is new content: every card opens the real section it names.",
    view: "home", openIn: ALL,
  },

  // ── Nov 10, 2026 — Pin to Home ───────────────────────────────────
  {
    id: "wc-pin-to-home",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 9000,
    tag: "NEW",
    title: "Pin to Home — your cards, one tap from Home",
    line: "Every card now carries a 📌 Pin to Home control next to Save to Binder: pin the cards you reach for most and they sit in a Pinned row at the very top of your Home, above For You — tap one to jump straight back to it, unpin it from the row or from the card itself. Pins are private to your profile, like your Binder, and they're shortcuts, not saves: pinning never puts a card in your Binder.",
    view: "home", openIn: ALL,
  },

  // ── Nov 10, 2026 — Home Placement: Field Tools & Fieldcraft ─────
  {
    id: "wc-home-field",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 8000,
    tag: "IMPROVED",
    title: "Field Tools and Fieldcraft now live on Home",
    line: "The field kit no longer hides behind More and search: Home now carries an “In the field” pair up top — Field Tools (compass kit, Land Navigation, First Aid, Knots, Signals, the pocket deck) and Fieldcraft (ruck packing and planning, field guides, Kill Card and Range Card), each one tap from Home.",
    view: "fieldtools", openIn: M,
  },

  // ── Nov 10, 2026 — Final Verification: Allied SOF ────────────────
  {
    id: "wc-turkiye-correction",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 7000,
    tag: "CORRECTED",
    title: "Türkiye ÖKK — a wrong claim, corrected",
    line: "The book's research note said Türkiye's ÖKK takes “no direct civilian entry.” The regulation itself (Assignment Regulation Art. 50, as amended Apr 28, 2026) says otherwise: contracted officers and NCOs can be recruited directly into the armed forces to serve directly in ÖKK. The entry now prints the selection route as the regulation publishes it, with the correction stated on the card.",
    view: "alliedsf", openIn: MF,
  },
  {
    id: "wc-allied-verified",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 6500,
    tag: "IMPROVED",
    title: "Allied Special Forces — Poland, South Korea & the Netherlands verified",
    line: "Entries that shipped flagged are now verified from the official pages: Poland's GROM (who can apply, the three selection stages) and AGAT (official fitness criteria — its 100 m swim standard is under 2 minutes, correcting a secondhand report), South Korea's SWC NCO announcement (scoring exactly as published; it prints no pass/fail minima, so none are claimed), and the Netherlands KCT vacancy, with both of its age figures printed as published.",
    view: "alliedsf", openIn: MF,
  },
  {
    id: "wc-search-newest",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 6250,
    tag: "IMPROVED",
    title: "Search now finds the newest pages",
    line: "Global search had no way to land on My Binder, this What Changed page, or the household view — searching “what changed”, “my binder”, “print my binder”, or “my household” found nothing relevant. All four now land where they should.",
    view: "binder", openIn: ALL,
  },

  // ── Nov 10, 2026 — Printable Binder Export ───────────────────────
  {
    id: "wc-binder-print",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 6000,
    tag: "NEW",
    title: "Print my Binder — your saved cards as one clean printout",
    line: "My Binder now prints as one clean document: a Battle Book cover with your branch and job, your saved cards grouped by section with their sources, resolved live from your own Binder when the sheet opens — remove a card and it's out of the next printout. Nothing leaves your device except your own print, and your Binder is now private to your profile.",
    view: "binder", openIn: ALL,
  },

  // ── Nov 10, 2026 — Red-Team Round 2 ──────────────────────────────
  {
    id: "wc-this-page",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 5000,
    tag: "NEW",
    title: "What Changed — this page",
    line: "A running record of what's new and what got corrected in the book, so you can see what changed since your last visit — corrections included, in the open.",
    view: "whatchanged", openIn: ALL,
  },
  {
    id: "wc-household-scope",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 4000,
    tag: "IMPROVED",
    title: "Household view — two branches, one household",
    line: "Set a partner's branch and Benefits, search, and section filters include their branch too — dual-military households no longer have to pick one service's book.",
    view: "benefits", openIn: ALL,
  },
  {
    id: "wc-userra-leave",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 3000,
    tag: "NEW",
    title: "USERRA paid leave — in Know Your Rights",
    line: "The regulation's own wording on using accrued paid leave during service, next to the five USERRA conditions — accrued leave only, sick leave separate, and the ESGR → VETS → DOJ/OSC ladder.",
    view: "rights", openIn: ALL,
  },
  {
    id: "wc-childcare",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 2000,
    tag: "NEW",
    title: "Childcare priorities & backup care",
    line: "The full published priority order (1A–3), hourly and drill-weekend care, and an honest finding where no program exists: there is no DoD sick-child care program, and the book says so instead of inventing one.",
    view: "family", openIn: MS,
  },
  {
    id: "wc-dual-bah",
    date: "2026-11-10", dateLabel: "Nov 10, 2026", at: D10 + 1000,
    tag: "NEW",
    title: "Dual BAH — when both spouses serve",
    line: "How housing allowance actually works for dual-military couples: one with-dependent rate, by election — the members choose; the senior member claims by default, and no dollar figures the source doesn't publish.",
    view: "pay", openIn: M,
  },

  // ── Nov 9, 2026 ──────────────────────────────────────────────────
  {
    id: "wc-offline",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 42000,
    tag: "IMPROVED",
    title: "Offline mode",
    line: "The whole reference book works with no connection in a loaded session; your saved info shows as a labeled last-synced copy, and changes you make offline queue and send when you're back.",
    view: "home", openIn: ALL,
  },
  {
    id: "wc-reorg",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 41000,
    tag: "IMPROVED",
    title: "Your branch first — personalization & a cleaner book",
    line: "Sections default to your branch (one tap shows everything), Home gained a For You row, More is grouped in labeled clusters, sections got plain-language names, and search understands plain words — crisis and safety content is never filtered.",
    view: "home", openIn: ALL,
  },
  {
    id: "wc-gap-fills",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 40000,
    tag: "NEW",
    title: "Gap fills — 46 entries in 7 new sections",
    line: "Spouse Work Abroad, VA Caregiver Support & EFMP Respite, the Germany Living Guide, Building Credit From Zero, Barracks Daily Life, the verbatim General Orders (+ a trainer), and Retiree Uniform & Ceremony — found by red-teaming the book as a spouse, a single parent, and a dual-military couple.",
    view: "generalorders", openIn: MS,
  },
  {
    id: "wc-closure-sweep",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 39000,
    tag: "NEW",
    title: "Closure Sweep — field, career & life",
    line: "Land Navigation (26), First Aid & Buddy Aid (17), Drill & Ceremonies (17), Board Prep, Writing Helpers, the MEB/PEB (IDES) guide, CLEP/DANTES + JST, Housing with all 18 Tenant Bill of Rights cards, the Car-Buying Guide, OPSEC, Give-Back, and OCONUS phrase cards — the pocket deck grew to 40 panels.",
    view: "housing", openIn: MS,
  },
  {
    id: "wc-mla-correction",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 38000,
    tag: "CORRECTED",
    title: "Car loans & the MLA cap — corrected",
    line: "The Military Lending Act's 36% MAPR cap does NOT cover ordinary purchase auto loans. An earlier summary could be read as if it did; the Car-Buying Guide now states the exclusion up front and prints the conflicting sentence only inside a flagged conflict box.",
    view: "carbuying", openIn: MS,
  },
  {
    id: "wc-emergency-deck",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 37000,
    tag: "NEW",
    title: "Emergency Deck, First Year Out & Flag This Entry",
    line: "Eight first-24-hours action cards (family emergency, lost CAC, arrest or accident overseas, lost passport, identity theft), the 31-task First Year Out path, and a flag control on every card so a wrong entry can be reported from where it stands.",
    view: "emergencydeck", openIn: MS,
  },
  {
    id: "wc-trainers",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 36000,
    tag: "NEW",
    title: "Practice Trainers",
    line: "Flashcards and quizzes drilled from the book's own cards — Rank Insignia, Knots, Hand & Arm Signals, and later the General Orders. Missed cards come back in the same session; streaks and bests save to your profile only.",
    view: "trainers", openIn: M,
  },
  {
    id: "wc-deck-first30",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 35000,
    tag: "NEW",
    title: "Smart-Card Deck & First 30 Days",
    line: "A printable pocket deck (9-Line MEDEVAC, the blank Kill Card, Range Card, signals, knots, comms) and the First 30 Days path — your first month at a new station as a checkable list, with a family view for spouses.",
    view: "first30", openIn: MS,
  },
  {
    id: "wc-calculators",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 34000,
    tag: "NEW",
    title: "Calculators — retirement, VA ratings, PCS money, debt",
    line: "Four working calculators: Retirement Estimator, VA Combined Ratings (the VA's own combined table, not addition), PCS Entitlements, and Debt Payoff. Your inputs save to your profile only.",
    view: "calculators", openIn: MS,
  },
  {
    id: "wc-nutrition",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 33000,
    tag: "NEW",
    title: "Nutrition — tracker & goal-based meal plans",
    line: "A private food and weight tracker plus meal plans built to your goal, inside Fitness. What you log never shows on any shared surface.",
    view: "nutrition", openIn: MS,
  },
  {
    id: "wc-fitness-depth",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 32000,
    tag: "NEW",
    title: "Fitness depth — exercises, warm-ups & stretching",
    line: "127 cards: 51 exercises and 34 stretches with original diagrams, each saying what it's good for and why it goes before or after a workout.",
    view: "fitness", openIn: MF,
  },
  {
    id: "wc-signals",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 31000,
    tag: "NEW",
    title: "Hand & Arm Signals library",
    line: "185 signals with diagrams inside Field Tools — USMC forms shown as the Marine Corps publishes them, never blended with another service's version.",
    view: "fieldtools", openIn: M,
  },
  {
    id: "wc-final-six",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 30000,
    tag: "NEW",
    title: "Final Six — clearance, kids, travel, tax, voting, health",
    line: "Security Clearances, Kids & Schools, Travel / Space-A & Lodging, Tax & Residency, the Voting Center, and Health Care & TRICARE — the last six sections of the second wave.",
    view: "healthhq", openIn: MS,
  },
  {
    id: "wc-seven-additions",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 29000,
    tag: "NEW",
    title: "Seven Additions — credentials, assignments & more",
    line: "Credentials for Your Job (COOL), How Assignments Work, Evals, Veterans' Preference & Federal Jobs, the TSP Center, Parents & Loved Ones, ROTC & Academies, Official Channels, Relief Societies, Pay Charts & Rates, Chaplains, Honors & Burial, and OCONUS Family Papers.",
    view: "cool", openIn: MS,
  },
  {
    id: "wc-commissioning",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 28000,
    tag: "NEW",
    title: "Commissioning, Reenlistment & Recruiters",
    line: "Commissioning from the Ranks (every published enlisted-to-officer and warrant route, with rank detail sheets), Reenlistment & IRR, Switching Components, and Connect with a Recruiter — each branch's official door.",
    view: "commissioning", openIn: ALL,
  },
  {
    id: "wc-fitness-calculators",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 27000,
    tag: "NEW",
    title: "Fitness Calculators — every branch test",
    line: "Score or check the USMC PFT/CFT, Army AFT, Navy PRT, Air Force PFRA, Space Force HPA, and Coast Guard screens, plus the SOF assessment checkers and allied tests — each entry names its governing document and date.",
    view: "fitness", openIn: MF,
  },
  {
    id: "wc-pft-correction",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 26000,
    tag: "CORRECTED",
    title: "Marine PFT score — corrected to the published table",
    line: "The worked example (male 21–25: 15 pull-ups, 3:00 plank, 22:30 run) scores 227 in the published table, not 226 — the pull-up ladder cell read 72 points where the order publishes 73. The calculator now uses the published 73, so the example totals 227.",
    view: "fitness", openIn: MF,
  },
  {
    id: "wc-quals",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 25000,
    tag: "NEW",
    title: "Qualifications, Schools & Certifications",
    line: "89 entries — swim and weapons tables, egress, Airborne, dive, SERE, mountain, sniper, instructor and maritime quals — plus the 45-item NOT CONFIRMED register, where rumored schools are labeled rumors and nothing unverified is presented as real.",
    view: "quals", openIn: MF,
  },
  {
    id: "wc-swim-correction",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 24000,
    tag: "CORRECTED",
    title: "Marine swim levels — the current order, settled",
    line: "Two published systems disagreed. MARADMIN 084/26 was read directly: it publishes MCO 1500.52E, so the five-level system (Basic, Novice, Competent, Proficient, Advanced) ships as current and the cancelled 1500.52D three-level system is labeled history.",
    view: "quals", openIn: MF,
  },
  {
    id: "wc-quals-corrections",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 23000,
    tag: "CORRECTED",
    title: "Qualifications — school facts corrected as printed",
    line: "Engineer Diver trains at Fort Leonard Wood and Panama City (not Eglin — that's EOD/Ranger swamp), the NWTC course is BMMC (there is no “BPMC” course), and SERE governance is JPRA as the current DoD office — each correction is flagged on its own entry.",
    view: "quals", openIn: MF,
  },
  {
    id: "wc-kill-card-correction",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 22000,
    tag: "CORRECTED",
    title: "Kill Card — corrected to what a kill card actually is",
    line: "The first build put range-card material on it. A kill card is a personal data card: name, rank, zap number (last + first initials, then the last 5 of your EDIPI), blood type, allergies, then your serialized gear with serial numbers. The range material already lived on the Range Card, which is unchanged.",
    view: "fieldcraft", openIn: M,
  },
  {
    id: "wc-field-tools",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 21000,
    tag: "NEW",
    title: "Field Tools, Fieldcraft & Knots",
    line: "On-device tools that store and send nothing — compass and MGRS grid, pace counter, 9-Line MEDEVAC, light data, a scientific calculator, timers, march and load calculators, watchbills, hydration, field notes — plus the 59-knot library with diagrams.",
    view: "fieldtools", openIn: M,
  },
  {
    id: "wc-specops",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 20000,
    tag: "NEW",
    title: "Special Forces & Elite Units + Allied Special Forces",
    line: "Every branch's elite units and the special forces of 17 partner countries, from each government's own pages — published qualifications and pipelines only, with deliberate silences printed as findings where a country publishes nothing.",
    view: "specops", openIn: MF,
  },
  {
    id: "wc-partner-forces",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 19000,
    tag: "NEW",
    title: "Partner Forces — allied ranks & protocol",
    line: "The NATO grade codes with the U.S. correspondence, 17 partner-country rank profiles at exactly the level each country's official pages support (Canada complete but code-free, because Canada publishes none), and courtesy & protocol from AR 600-25.",
    view: "partners", openIn: ALL,
  },
  {
    id: "wc-songs-flags",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 18000,
    tag: "NEW",
    title: "Songs, Anthem & Pledge + Flags",
    line: "The six service songs as the services publish them, the anthem and Pledge with their etiquette, 17 allies' anthems (an English side only where the government itself publishes one), and 24 flags with official descriptions — symbolism printed only where a government states it.",
    view: "songs", openIn: ALL,
  },
  {
    id: "wc-theming",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 17000,
    tag: "NEW",
    title: "Branch & job theming",
    line: "Your book wears your branch: its colors head every section, its emblem and your job's device appear on Home and your Binder cover — profile art only, never the app's branding. (Marines: no per-MOS device exists, so the EGA and your MOS in text — verified, not invented.)",
    view: "home", openIn: ALL,
  },
  {
    id: "wc-installation",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 16000,
    tag: "NEW",
    title: "My Installation + Apps & Getting Around",
    line: "Set your installation from the official directory's own list and Home becomes its guide — on-base services from its own pages, the national locators, what's around it, and the apps that get you around post.",
    view: "installation", openIn: MS,
  },
  {
    id: "wc-lingo-emergency",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 15000,
    tag: "NEW",
    title: "Lingo, My Emergency Card & Morse",
    line: "The plain-English dictionary families actually use, your private emergency card (contacts, blood type, allergies — visible only to you), and the Morse chart.",
    view: "lingo", openIn: ALL,
  },
  {
    id: "wc-weapons",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 14000,
    tag: "NEW",
    title: "Weapons & Qualification",
    line: "The weapon-system fact files and every branch's annual qualification, as officially published — safety sets pinned first, never filtered away.",
    view: "weapons", openIn: MF,
  },
  {
    id: "wc-trails",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 13000,
    tag: "NEW",
    title: "Trails & Camping",
    line: "Type a place and get the real platforms' own search links for trails and campsites, plus FamCamps, ODR rentals, and the camping guides — the unofficial campground directory is labeled unofficial.",
    view: "trails", openIn: ALL,
  },
  {
    id: "wc-uniforms-gear",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 12000,
    tag: "NEW",
    title: "Uniforms & Gear Search",
    line: "Every standard uniform for all six branches — labeled diagrams, wear-order checklists, the governing regulation — and one gear search box routed to verified store searches and buying guides.",
    view: "uniforms", openIn: M,
  },
  {
    id: "wc-spouse-side",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 11000,
    tag: "NEW",
    title: "The spouse side — Spouse Hub & Spouse Connect",
    line: "A spouse's own shell: orientation, careers and licenses, money and legal, deployment support — and Spouse Connect, a spouses-only directory with reviewed listings and mutual accept.",
    view: "spousehub", openIn: MS,
  },
  {
    id: "wc-joining",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 10000,
    tag: "NEW",
    title: "Joining — the future-member front door",
    line: "Thinking about serving? A separate walled area: per-branch boot camp explainers, OCS and officer qualifications, every job at the public layer, open benefits, and fitness prep for the test you're training for.",
    view: "bootcamp", openIn: MF,
  },
  {
    id: "wc-six-pack",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 9000,
    tag: "NEW",
    title: "Six pack — Reserve, Rights, LES, Home Loan, Ribbons, Deployment",
    line: "Guard & Reserve, Know Your Rights (SCRA / USERRA / MLA from the agencies that run them), Your Pay Stub Explained, the VA Home Loan Center, Awards & Ribbon Rack, and Family Care Plan & Deployment Readiness.",
    view: "rights", openIn: ALL,
  },
  {
    id: "wc-feedback-claims-people",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 8000,
    tag: "NEW",
    title: "Feedback, Alerts, VA Claim Tracker & Find Your People",
    line: "Send Feedback and the Alerts Center, a private VA Claim Tracker (your claims, your profile only), and Find Your People — member listings by branch, base, and interest.",
    view: "claimtracker", openIn: M,
  },
  {
    id: "wc-buddy",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 7000,
    tag: "NEW",
    title: "Battle Buddy — the AI helper",
    line: "Ask a question and it answers from the book's own content, naming the section and linking you straight there. Each shell's Buddy only knows what that shell can open.",
    view: "buddy", openIn: ALL,
  },
  {
    id: "wc-medical-certs",
    date: "2026-11-09", dateLabel: "Nov 9, 2026", at: D9 + 6000,
    tag: "NEW",
    title: "Medical Training & Certs",
    line: "The medical training and certification picture — CLS/TCCC cross-links and the published course routes, at the level the official pages support.",
    view: "medical", openIn: M,
  },

  // ── Nov 8, 2026 ──────────────────────────────────────────────────
  {
    id: "wc-library",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 12000,
    tag: "NEW",
    title: "The MOS Library — 820 jobs, all six branches",
    line: "Every job in the Army, Marine Corps, Navy, Air Force, Space Force, and Coast Guard — what it does, how its pipeline runs, and the deep entries built from official sources and the 1371 source decks.",
    view: "mos", openIn: MF,
  },
  {
    id: "wc-home-search",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 11000,
    tag: "NEW",
    title: "Personalized Home & global search",
    line: "Home is built around your profile — your job, installation, deadlines, and squad — and one search box reaches every section and lands on the exact card.",
    view: "home", openIn: ALL,
  },
  {
    id: "wc-benefits",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 10000,
    tag: "NEW",
    title: "Benefits",
    line: "VA & DoD benefits, each branch's own programs, and state help — with the framing on every card: what applies while you serve and what applies after.",
    view: "benefits", openIn: ALL,
  },
  {
    id: "wc-pay-money",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 9000,
    tag: "NEW",
    title: "Pay & Money",
    line: "How military pay actually works — the allowances, the deductions, and the money traps named by their official names.",
    view: "pay", openIn: M,
  },
  {
    id: "wc-pcs",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 8000,
    tag: "NEW",
    title: "PCS Move Center",
    line: "The whole move in one place: timeline, entitlements, household goods, housing, and claims when something breaks.",
    view: "pcs", openIn: MS,
  },
  {
    id: "wc-family",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 7000,
    tag: "NEW",
    title: "Family & Life Events",
    line: "DEERS and ID cards, childcare and school, EFMP, and the support centers — the family's side of service, from the services' own pages.",
    view: "family", openIn: MS,
  },
  {
    id: "wc-claims",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 6000,
    tag: "NEW",
    title: "VA Claims & Free Help",
    line: "How a claim actually moves, what the evidence rules are, and where the free accredited help is — VSOs before anyone who charges.",
    view: "claims", openIn: M,
  },
  {
    id: "wc-care",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 5000,
    tag: "NEW",
    title: "Care & Crisis",
    line: "Crisis lines pinned at the top — 988 (press 1 for the Veterans Crisis Line) — then Vet Centers, VA health enrollment, housing help, and funeral honors. This section is never filtered, in any view, ever.",
    view: "care", openIn: MS,
  },
  {
    id: "wc-paths-binder",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 4000,
    tag: "NEW",
    title: "Guided Paths, Deadlines & My Binder",
    line: "Named journeys (Getting Out, PCS Orders, Deploying, Retiring…) as step-by-step checklists, countdowns from your own dates, and My Binder — every card you save, in one place, printable.",
    view: "paths", openIn: M,
  },
  {
    id: "wc-community",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 3000,
    tag: "NEW",
    title: "Community & Story",
    line: "War Stories, the Wall of Honor, This Day in Military History, Find a Mentor, My Service Timeline, Traditions & Lore, and Mail Call — the book's memory, kept by its members.",
    view: "warstories", openIn: M,
  },
  {
    id: "wc-core-sections",
    date: "2026-11-08", dateLabel: "Nov 8, 2026", at: D8 + 2000,
    tag: "NEW",
    title: "The core book — ranks, transition, education, retirement & more",
    line: "Rank Charts for all six branches, Transition & Jobs, the Education Planner, the Retirement Hub, Your Records & DD214, Deals & Discounts, the State Benefits Finder, Find Anything, Change Your Job, and Switch Branches — the founding sections everything since has built on.",
    view: "ranks", openIn: M,
  },
];

/** The newest entry's timestamp — what "seen" means once read. */
export const LATEST_CHANGE_AT: number = CHANGELOG.reduce((m, e) => Math.max(m, e.at), 0);

/**
 * How many entries a profile hasn't seen. A profile that has NEVER
 * opened What Changed (hasSeen = false) gets NO badge — no wall of
 * fake newness on a first visit; its card reads "Start here" instead.
 */
export function unseenChangeCount(hasSeen: boolean, lastSeenAt: number | null): number {
  if (!hasSeen || lastSeenAt == null) return 0;
  return CHANGELOG.filter((e) => e.at > lastSeenAt).length;
}

/** Entries grouped by date, newest date first, order preserved. */
export function changelogByDate(): { date: string; dateLabel: string; entries: ChangeEntry[] }[] {
  const groups: { date: string; dateLabel: string; entries: ChangeEntry[] }[] = [];
  for (const e of CHANGELOG) {
    const g = groups.find((x) => x.date === e.date);
    if (g) g.entries.push(e);
    else groups.push({ date: e.date, dateLabel: e.dateLabel, entries: [e] });
  }
  return groups;
}

/**
 * The signed-in profile's What Changed seen-state, server-side and
 * profile-isolated (the section_scopes pattern): the server resolves
 * the profile; no profile id is ever sent. The query key embeds the
 * profile id so one profile's state can never render under another.
 */
export function useChangelogSeen(profileId: number) {
  return useQuery({
    queryKey: ["changelogSeen", profileId],
    queryFn: () => api.getChangelogSeen({}),
  });
}
