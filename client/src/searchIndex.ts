// Global Search index — built once, entirely client-side, from the same
// static data modules the sections themselves render. No external calls
// and no duplicated content: each hit carries the section's display name,
// the view to open, and — where the section renders labeled groups — the
// group title as the deep-link anchor (the same aria-label scroll
// mechanism Guided Paths uses). Library hits carry the entry id so the
// Library opens straight onto that job.

import { ALL_MOS_ENTRIES, GUIDES, PACK_ITEMS } from "./data";
import { MONTH_NAMES, THIS_DAY_ENTRIES } from "./thisday";
import { PATHS } from "./paths";
import { BRANCH_BENEFITS, STATE_BENEFIT, UNIVERSAL_BENEFITS } from "./benefits";
import { DEAL_PLATFORMS, FINDER_SOURCES, ONBASE_GROUPS, STANDING_PROGRAMS } from "./deals";
import { TRANSITION_GROUPS } from "./transition";
import { EDUCATION_SECTIONS } from "./education";
import { MONEY_GROUPS } from "./money";
import { PCS_GROUPS } from "./pcs";
import { FAMILY_GROUPS } from "./family";
import { CLAIMS_GROUPS } from "./claims";
import { READINESS_GROUPS } from "./readiness";
import { RETIREMENT_GROUPS } from "./retirement";
import { RECORDS_GROUPS } from "./records";
import { CARE_GROUPS } from "./care";
import { FIND_GROUPS } from "./find";
import { CHANGE_JOB_GROUPS } from "./changejob";
import { SWITCH_GROUPS } from "./switchbranches";
import { STATE_ENTRIES } from "./states";
import { MACP, MCMAP_BELTS, OTHER_BRANCH_PROGRAMS } from "./combatives";
import { TRADITION_GROUPS } from "./traditions";
import { MAIL_GROUPS } from "./mailcall";
import { BOOTCAMP_ENTRIES, ENTRY_FITNESS_ENTRIES, OFFICER_ENTRIES } from "./joining";
import { UNIFORM_GROUPS } from "./uniforms";
import { GEAR_GUIDE_GROUPS, GEAR_STORES } from "./gear";
import { MEDICAL_GROUPS } from "./medical";
import { SPOUSE_HUB_GROUPS } from "./spousehub";
import { ALL_LINGO_ENTRIES } from "./lingo";
import { OFF_BASE_CATEGORIES, ON_BASE_CATEGORIES } from "./installation";
import {
APP_HARVEST,
HARVEST_TOPICS,
HUBS,
MYPAY_WARNING,
UNIVERSAL_APPS,
hubAriaLabel,
} from "./installationApps";
import { INSTALLATIONS } from "./installation";
import {
ALL_WEAPON_SYSTEMS,
CYCLES,
OPERATOR_BASICS,
QUAL_BRANCHES,
SAFETY_SETS,
ZEROING_SERVICES,
} from "./weapons";
import { RESERVE_GROUPS } from "./reserve";
import { RIGHTS_GROUPS } from "./rights";
import { HOMELOAN_GROUPS } from "./homeloan";
import { DEPLOY_CHECKLIST, DEPLOY_GROUPS } from "./deployment";
import { FINDER_CONFIRMED, FINDER_INDEX, PREC_LISTS } from "./ribbons";
import { LES_ALL_FIELDS, LES_ALLOTMENT_CODES, LES_BLOCKS, LES_DEDUCTION_CODES, LES_ENTITLEMENT_CODES } from "./les";
import { NATO_US_TABLE, PARTNER_COUNTRIES } from "./partners";
import { CLEARANCE_GROUPS } from "./clearance";
import { KIDS_GROUPS } from "./kids";
import { TRAVEL_GROUPS } from "./travelhq";
import { TAXES_GROUPS } from "./taxes";
import { VOTING_GROUPS } from "./voting";
import { HEALTH_GROUPS } from "./healthhq";
import { SERVICE_SONGS, ALLIED_ANTHEMS } from "./songs";
import { FLAGS } from "./flags";
import { SPEC_BRANCHES } from "./specops";
import { ALLIED_COUNTRIES } from "./allied";
import { ALL_QUAL_TILES, NOT_CONFIRMED_REGISTER } from "./quals";
import { FIT_CALC_SEARCH } from "./FitnessCalcView";
import { CALC_SEARCH, CALC_TILES } from "./calculators";
import { FITNESS_DEPTH_SEARCH } from "./FitnessDepth";
import { NUTRITION_SEARCH } from "./NutritionView";
import { BEFORE_YOU_SIGN, CHECKLIST_TILE, COMPONENT_TILES } from "./components";
import {
BEFORE_YOU_SIGN as REENLIST_BEFORE_YOU_SIGN,
CHECKLIST_TILE as REENLIST_CHECKLIST_TILE,
REENLIST_TILES,
} from "./reenlist";
import { KNOTS, KNOT_FAMILIES, NOT_SOURCED_REGISTER } from "./knots";
import { FIRST30_TASKS } from "./first30";
import { EMERGENCY_CARDS } from "./emergency";
import { FIRSTYEAR_TASKS } from "./firstyear";
import { DECK_PANELS } from "./deck";
import { NOT_DESCRIBED_REGISTER, SIGNALS, signalFamilyName } from "./signals";
import { RECRUITER_TILES } from "./recruiters";
import { COMM_TILES } from "./commissioning";
import { RANK_SHEETS } from "./rankdetail";
import { COOL_SECTION } from "./cool";
import { ASSIGNMENTS_SECTION } from "./assignments";
import { EVALS_SECTION } from "./evals";
import { FEDJOBS_SECTION } from "./fedjobs";
import { TSP_SECTION } from "./tsp";
import { PARENTS_SECTION } from "./parents";
import { ROTC_SECTION } from "./rotc";
import { CHANNELS_SECTION } from "./channels";
import { VOLUNTEER_CHECKLIST_LABEL, VOLUNTEER_READINESS, VOLUNTEER_SECTION } from "./volunteer";
import { PME_SECTION } from "./pme";
import { CPL_COURSE_TILE, CPL_SEARCH_KEYWORDS } from "./cplcourse";
import { LIBRARY_ITEMS, LIBRARY_SHELVES } from "./libraryData";
import { OUTPOST_PRODUCTS } from "./outpost";
import { LANGUAGE_CONTENT, LANG_LEVEL_IDS, LANG_LEVEL_LABEL } from "./languageData";
import { RELIEF_SECTION } from "./relief";
import { CHAPLAINS_SECTION } from "./chaplains";
import { HONORS_SECTION } from "./honors";
import { OCONUS_SECTION } from "./oconus";
import { BOARD_SECTION } from "./boardprep";
import { WRITING_SECTION } from "./writing";
import { IDES_SECTION } from "./ides";
import { CLEPJST_SECTION } from "./clepjst";
import { HOUSING_SECTION } from "./housing";
import { CARBUYING_SECTION } from "./carbuying";
import { OPSEC_SECTION } from "./opsec";
import { GIVEBACK_SECTION } from "./giveback";
import { GO_SECTION } from "./generalorders";
import { SPOUSEWORK_SECTION, CAREGIVER_SECTION } from "./gapSpouseCare";
import { GERMANY_SECTION, CREDIT_SECTION, BARRACKS_SECTION, RETIREE_SECTION } from "./gapGermanyLife";
import { DRILL, FIRSTAID, LANDNAV } from "./closureField";
import {
  AFRC_ENTRY,
  BLM_CARD,
  CAMPENDIUM_CARD,
  FAMCAMPS,
  GUIDE_BASE_TRAILS,
  GUIDE_DISPERSED,
  GUIDE_LNT,
  GUIDE_OCONUS,
  NPS_CARD,
  ODR_ENTRY,
  ROUTE_ONLY_PLATFORMS,
  STATE_PARKS_CARD,
  UNOFFICIAL_DIRECTORY,
  USFS_CARD,
  VERIFIED_SEARCH_PLATFORMS,
} from "./trails";
import { DECORATED_PROFILES, DOCUMENTED_STORIES, MOH_PROFILES, MOH_ROUTES } from "./warstories";
import { DECK_TOPICS } from "./deckTopics";
import { PHRASE_CARDS } from "./phrases";
import { ENLISTED_PAY, OFFICER_PAY, OE_PAY, WARRANT_PAY } from "./paydata";
import { PAY_NOTES_ENTRIES, PAY_ROUTER_ENTRIES } from "./paycharts";
import type { PackSection } from "./seven";
import { branchNamedIn, branchesNamedIn, normalizeBranch } from "./branchTag";

export type SearchHit = {
  /** Display name of the section the hit lives in. */
  section: string;
  /** App view key to open. */
  view: string;
  title: string;
  summary: string;
  /** aria-label of the target group inside the view, when it has one. */
  anchor?: string;
  /** Library entry id — the Library opens this entry directly. */
  mosId?: string;
  /** Partner Forces country id — the section opens that profile. */
  partnerId?: string;
  /** Knots entry id — Field Tools opens the Knots tool on that knot's
   * card ("register" opens the Not-Sourced Register). */
  knotId?: string;
  /** Hand & Arm Signals entry id — Field Tools opens the Signals tool
   * on that signal's card ("annex" opens the Flags & Panels annex,
   * "register" opens the Not-Described Register). The section is in
   * NEITHER the future nor the spouse search scope — Field Tools is a
   * member view on those tracks (locked card only), the Knots
   * precedent, so no signal content reaches those tracks via search. */
  signalId?: string;
  /** Fitness depth card id + which Fitness tile holds it — the
   * Fitness view opens that tile straight onto the card. */
  fitId?: string;
  fitKind?: "exercise" | "warmup" | "stretch";
  /** Fitness tile deep link for a whole tool that lives behind a
   * Fitness hub tile rather than on a card (the Run Tracker): the
   * Fitness view opens straight onto that tile. */
  fitTile?: "runs";
  /** Nutrition card id + kind — the Nutrition tile inside Fitness
   * (member), the spouse Nutrition view, or the future shell's
   * prep-framing Nutrition education opens straight onto the card.
   * Section name "Nutrition" is in the member scope, the future
   * scope (prep framing), and the spouse Buddy scope (spouses get
   * the full Nutrition area on their own profile). */
  nutId?: string;
  nutKind?: "edu" | "food";
  /** Rank detail sheet key (branch|category|grade|abbr) — the Rank
   * Charts view opens straight onto that rank's detail sheet. */
  rankKey?: string;
  /** Practice Trainer id — the Trainers view opens straight onto
   * that trainer's setup. Member-only section: "Practice Trainers"
   * is in neither the future nor the spouse search/Buddy scope (its
   * source sections, Rank Charts and Field Tools, are member views
   * on those tracks — locked cards only), so nothing leaks. */
  trainerId?: "rank" | "knots" | "signals" | "generalorders";
  /** Closure Sweep field entry id (L-n / F-n / D-n) — Field Tools
   * opens the matching reference tool (Land Navigation / First Aid &
   * Buddy Aid / Drill & Ceremonies) straight onto that entry.
   * Member-only, like the rest of Field Tools: the field section
   * names are in neither the future nor the spouse search scope. */
  closureId?: string;
  /** Field Tools tool key (the ToolKey union in FieldTools.tsx) —
   * Field Tools opens straight onto that tool. Member-only, like
   * the rest of Field Tools. */
  toolId?: string;
  /** Library item id (Library Phase 1) — the Library hub opens
   * straight onto that item's detail in its shelf. The Library
   * section names (Reading Room, Screen Room, Bible, Language Lab,
   * Fieldcraft & Survival, Study Resources) are in NO spouse or
   * future scope list, so these hits are member-only by default. */
  libraryId?: string;
  /** Library shelf id — the Library hub opens on that shelf. */
  libraryShelf?: string;
  /** Extra match-only terms (aliases never printed as titles, e.g. the
   * civilian "Klemheist" spelling of the manual's Kleimhiest). */
  keywords?: string;
  /** Exact-match key (a job code) for top-tier ranking. */
  code?: string;
  /** The branch this hit belongs to, when the underlying entry is
   * branch-specific (a Library job, a branch Benefits item, a uniform,
   * a qualification branch entry, a rank sheet, a service song…). The
   * Personalization build (H-2): global search ALWAYS searches
   * everything; this tag only drives branch-first ranking and the
   * "Other branch" badge when the hit's section is currently in a
   * filtered view. Absent = universal / not branch-specific. An
   * array means the entry covers exactly those services. */
  branch?: string | string[];
};

function clip(s: string, n = 220): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

type NamedEntry = { name: string; summary: string };
type NamedGroup = { title: string; entries: NamedEntry[] };

function groupHits(
  out: SearchHit[],
  section: string,
  view: string,
  groups: readonly NamedGroup[],
): void {
  for (const g of groups) {
    for (const e of g.entries) {
      // Branch tagging for the badge + one-visit override (R-6):
      // an entry that names branch(es) in its own title carries
      // them; universal entries carry none. Harmless on sections
      // that never filter — the badge gate checks the view.
      const named = branchesNamedIn(e.name);
      const branch = named.length === 1 ? named[0] : named.length > 1 ? named : undefined;
      out.push({ section, view, title: e.name, summary: clip(e.summary), anchor: g.title, branch });
    }
  }
}


/* ------------------------- Synonym layer ------------------------- */
// ux-reorg.md §B.6.1, verbatim mapping: each plain word maps to
// section names + a landing card, so hits land on cards, not section
// tops, wherever a card is the answer.

export type SynonymDoor = { section: string; view: string };

type SynonymHitDef = { section: string; view: string; title: string; summary: string; anchor?: string };

const SYNONYM_ROWS: { words: string[]; hits: SynonymHitDef[] }[] = [
  {
    // Red-team round 2 (F-8): dual-military and parent vocabulary must
    // land the round-2 entries. "both deploy" / "dual military" are
    // tokenized queries — scoreHits matches when any term lands, and
    // these keyword hits put the doors at the top.
    words: ["daycare", "childcare", "babysitter", "after school care"],
    hits: [
      { section: "Family & Life Events", view: "family", title: "Child care priorities — the published order for who gets a CDC spot first", summary: "The DoD priority order (1A–3) for military child development center spots, with single parents and dual-military couples at Priority 1B items 2–3." },
      { section: "Family & Life Events", view: "family", title: "Hourly care — the published drop-in layer at CDCs and school-age centers", summary: "Drop-in hourly child care at installation CDCs and school-age centers: registration first, reserve ahead, prices set per installation." },
      { section: "Family & Life Events", view: "family", title: "Sick-child care — the finding: no DoD program exists", summary: "A labeled negative finding: no DoD sick-child care program exists; the routes that do exist are hourly care, FCC homes, the CCYH pilot, and your Family Care Plan." },
    ],
  },
  {
    words: ["both deploy", "both of us deploy", "dual military", "two deployments"],
    hits: [
      { section: "Deployment Center", view: "deployment", title: "Dual-military couples — both members' plans must mesh", summary: "When both members deploy, each member's Family Care Plan arrangements must work with the other's — the DoD rule for dual-military couples." },
      { section: "Getting Orders & Your Next Job", view: "assignments", title: "Spouse co-location — being stationed together", summary: "Co-location (join spouse) assignment consideration for dual-military couples: how the services try to station spouses together, and what governs when they can't." },
      { section: "Pay & Money", view: "pay", title: "Dual-military BAH — two members, two entitlements", summary: "Each member's housing allowance is their own; children support exactly one with-dependent rate, by election — the members choose; the senior member claims by default." },
    ],
  },
  {
    words: ["co-location", "colocation", "stationed together", "join spouse"],
    hits: [
      { section: "Getting Orders & Your Next Job", view: "assignments", title: "Spouse co-location — being stationed together", summary: "Co-location (join spouse) assignment consideration for dual-military couples: how the services try to station spouses together, and what governs when they can't." },
    ],
  },
  {
    words: ["drill weekend"],
    hits: [
      { section: "Family & Life Events", view: "family", title: "Drill-weekend care — two published programs, neither of them DoD-wide", summary: "Air Force Expanded FCC Home Community Care (up to 12 hours per day during IDT) and the Army National Guard WDCC weekend drill initiative." },
      { section: "Guard & Reserve", view: "reserve", title: "Cross-link: drill-weekend child care — Air Force Home Community Care, and the WDCC initiative", summary: "The Guard & Reserve cross-link card to the drill-weekend child care entry in Family & Life Events." },
    ],
  },
  {
    words: ["two bah", "dual bah", "both get bah"],
    hits: [
      { section: "Pay & Money", view: "pay", title: "Dual-military BAH — two members, two entitlements (neither spouse is the other's dependent)", summary: "When two members are married to each other, each draws BAH or OHA in their own right — 37 U.S.C. § 421 and DoD FMR Vol. 7A Ch. 26 §4.5." },
      { section: "Pay & Money", view: "pay", title: "Dual-military BAH with children — one with-dependent rate, and the couple elects who draws it", summary: "Children support exactly one with-dependent housing allowance between two members; by election — the members choose; the senior member claims by default." },
    ],
  },
  {
    // Legacy official names (labeling pass, §B.5): the old section
    // names still land on the renamed sections.
    words: ["decoder"],
    hits: [
      { section: "Your Pay Stub, Explained", view: "les", title: "Your pay stub, explained — the LES", summary: "The section formerly labeled LES Decoder: every field and line code on your Leave & Earnings Statement, decoded from DFAS's own guide." },
    ],
  },
  {
    words: ["credentialing"],
    hits: [
      { section: "Credentials for Your Job", view: "cool", title: "Credentials for your job — COOL", summary: "The section formerly labeled the Credentialing (COOL) Center: your service's COOL program and credentialing assistance." },
    ],
  },
  {
    words: ["combatives"],
    hits: [
      { section: "Hand-to-Hand Programs", view: "combat", title: "Hand-to-hand programs", summary: "The section formerly labeled Close Combat: MCMAP, MACP, and the other services' combatives programs, catalog-level only." },
    ],
  },
  {
    words: ["vso"],
    hits: [
      { section: "VA Claims & Free Help", view: "claims", title: "VA claims & free help — the VSO guide", summary: "The section formerly labeled VA Claims & VSO Guide: how a claim moves and where the free accredited VSO help is." },
    ],
  },
  {
    words: ["money", "paycheck", "payday"],
    hits: [
      { section: "Pay & Money", view: "pay", title: "Payday — when you get paid and what your pay is made of", summary: "Pay dates, base pay, allowances, and deductions — the Pay & Money section explains the whole paycheck and routes to DFAS and myPay for your own figures." },
      { section: "Your Pay Stub, Explained", view: "les", title: "Your pay stub, explained — the LES", summary: "Every field and line code on your Leave & Earnings Statement, decoded from DFAS's own guide." },
    ],
  },
  {
    words: ["doctor", "medical", "dentist"],
    hits: [
      { section: "Health Care & TRICARE", view: "healthhq", title: "Find a doctor, dentist, or clinic", summary: "TRICARE's own find-care routes: milConnect for enrollment, your regional contractor's provider directory, MHS GENESIS for appointments and records." },
      { section: "Medical Training & Certs", view: "medical", title: "Medical training & certifications", summary: "TCCC, life support through the Military Training Network, EMT/NREMT and the medic pipelines — the training side of military medicine." },
    ],
  },
  {
    words: ["food", "commissary"],
    hits: [
      { section: "Deals & Discounts", view: "deals", title: "Commissary & free or cheap meals", summary: "The commissary, on-base dining, and the free-or-cheap meal routes in Deals & Discounts.", anchor: "Free or cheap meals & groceries" },
      { section: "My Installation", view: "installation", title: "Food on and around your installation", summary: "Your installation's own dining and grocery routes, plus what's off base nearby." },
    ],
  },
  {
    words: ["housing", "barracks", "lease"],
    hits: [
      { section: "PCS Move Center", view: "pcs", title: "Housing on a PCS — on base, off base, and the lease", summary: "Housing decisions on a move: privatized housing waitlists, housing-office lease review, barracks and dorms, and temporary lodging while you settle." },
      { section: "Housing Pack", view: "housing", title: "Housing Pack — your rights in military housing", summary: "The Tenant Bill of Rights (all 18), barracks and dorms, and off-post renting — including the SCRA lease-termination route." },
    ],
  },
  {
    words: ["divorce", "custody"],
    hits: [
      { section: "Family & Life Events", view: "family", title: "Family changes — marriage, divorce, and custody paperwork", summary: "The life-event checklists and family support routes for when a family's shape changes." },
      { section: "Know Your Rights", view: "rights", title: "Your legal protections — SCRA, custody, and deployment", summary: "The Servicemembers Civil Relief Act's protections, including custody and court-appearance protections during service." },
    ],
  },
  {
    words: ["car", "loan", "debt"],
    hits: [
      { section: "Car-Buying Guide", view: "carbuying", title: "Buying a car without the traps", summary: "Total cost over monthly payment, the dealer traps by their official names, and the MLA correction: the 36% MAPR cap does NOT cover ordinary purchase auto loans." },
      { section: "Know Your Rights", view: "rights", title: "Loans & the Military Lending Act", summary: "What the MLA's 36% MAPR cap does and does not cover, and the SCRA 6% interest cap on pre-service debts." },
      { section: "Calculators", view: "calculators", title: "Debt Payoff calculator", summary: "Work a payoff order for your debts from the balances and rates you enter — saved on your profile only." },
    ],
  },
  {
    words: ["school", "kids"],
    hits: [
      { section: "Kids & Schools", view: "kids", title: "Kids & schools — liaisons, the Compact, DoDEA", summary: "Your School Liaison, the Interstate Compact (MIC3), IEP & 504 continuity, and DoDEA — the three names that solve almost every military school problem." },
      { section: "Education Planner", view: "education", title: "Education Planner — transcripts, exams, degrees", summary: "Your JST, free CLEP/DSST exams, and degree planning with TA." },
    ],
  },
  {
    words: ["funeral", "burial"],
    hits: [
      { section: "Honors & Burial", view: "honors", title: "Honors & burial — eligibility and routing", summary: "VA national-cemetery burial, funeral honors, and the routing for a death in the family — factual and quiet, eligibility only." },
      { section: "Care & Crisis", view: "care", title: "Care & Crisis — support after a loss", summary: "Vet Centers, survivor support, and the crisis lines — free and confidential, for veterans, service members, and the people who support them." },
    ],
  },
  {
    words: ["emergency", "help now"],
    hits: [
      { section: "Care & Crisis", view: "care", title: "Help right now — the Veterans Crisis Line", summary: "Call 988 then press 1, text 838255, or chat online — free, confidential, 24/7. You do not need to be enrolled in VA benefits to use it." },
      { section: "When It Goes Wrong", view: "emergencydeck", title: "When It Goes Wrong — the first-24-hours deck", summary: "Eight calm, ordered action cards for a family emergency, a lost CAC, an accident or arrest overseas, a lost passport, identity theft, and more." },
    ],
  },
  {
    words: ["church", "chaplain"],
    hits: [
      { section: "Chaplains & Religious Life", view: "chaplains", title: "Chaplains & religious life", summary: "Why chaplains are different — the confidentiality rule (MRE 503) — and how to reach one of any faith, or none." },
    ],
  },
  {
    words: ["vote", "ballot"],
    hits: [
      { section: "Voting Center", view: "voting", title: "Voting from anywhere — the FPCA", summary: "One form registers you and requests your absentee ballot: a new FPCA every January and every move, 90+ days before the election." },
    ],
  },
  {
    words: ["taxes"],
    hits: [
      { section: "Tax & Residency", view: "taxes", title: "Taxes — free filing and the combat-zone rules", summary: "MilTax free filing, the IRS combat-zone extension formula in full, and state residency for service members and spouses." },
    ],
  },
  {
    words: ["move", "shipping", "household goods"],
    hits: [
      { section: "PCS Move Center", view: "pcs", title: "Your PCS move — household goods, timeline, entitlements", summary: "The move timeline, household goods shipping, the entitlements people forget (DLA, TLE/TLA, pet reimbursement), housing, and damage claims." },
    ],
  },
  {
    words: ["dog", "pet"],
    hits: [
      { section: "PCS Move Center", view: "pcs", title: "Moving with a pet", summary: "Pet reimbursement on a PCS, Patriot Express pet spaces, and the quarantine / paperwork routes for overseas moves." },
      { section: "My Installation", view: "installation", title: "Pets at your installation", summary: "Your installation's pet rules, vet clinic, and kennel routes from its own official pages." },
    ],
  },
  {
    words: ["pregnant", "baby"],
    hits: [
      { section: "Family & Life Events", view: "family", title: "New baby — the checklist", summary: "The new-baby life-event checklist: DEERS and TRICARE enrollment windows, childcare, and the family support routes." },
    ],
  },
  {
    words: ["retire"],
    hits: [
      { section: "Retirement Hub", view: "retirement", title: "Retirement — BRS vs legacy, SBP, and the timeline", summary: "The two retirement systems, the official calculators, Survivor Benefit Plan, CRDP vs CRSC, and the retirement timeline." },
      { section: "Calculators", view: "calculators", title: "Retirement Estimator", summary: "Legacy 2.5% / BRS 2.0% on a base pay figure you enter — the official formulas, your numbers saved on your profile only." },
    ],
  },
  {
    words: ["college", "classes"],
    hits: [
      { section: "Education Planner", view: "education", title: "College & classes — GI Bill, TA, and free exams", summary: "Degree planning, tuition assistance, and testing out of classes you already know with free CLEP/DSST exams." },
      { section: "Credentials for Your Job", view: "cool", title: "Credentials for your job — COOL", summary: "Turn military training into civilian credentials, service by service, through your service's COOL program." },
    ],
  },
  {
    words: ["gym", "workout"],
    hits: [
      { section: "Fitness Calculators", view: "fitness", title: "Fitness — tests, calculators, and training plans", summary: "Your branch's fitness test and its calculator, the exercise library with diagrams, warm-ups, stretching, and generated training plans." },
    ],
  },
];

/** The doors a plain-words query points at (zero-result suggestions). */
export function synonymDoorsFor(rawQuery: string): SynonymDoor[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const doors: SynonymDoor[] = [];
  for (const row of SYNONYM_ROWS) {
    const hit = row.words.some((w) => w === q || tokens.includes(w) || q.includes(w));
    if (!hit) continue;
    for (const h of row.hits) {
      if (!doors.some((d) => d.section === h.section)) doors.push({ section: h.section, view: h.view });
    }
  }
  return doors.slice(0, 3);
}

function buildIndex(): SearchHit[] {
  const out: SearchHit[] = [];

  // MOS Library — every job, deep-linked to its entry.
  for (const e of ALL_MOS_ENTRIES) {
    out.push({
      section: "MOS Library",
      view: "mos",
      title: `${e.code} — ${e.title}`,
      summary: clip(`${e.branch} · ${e.field} · ${e.summary}`),
      mosId: e.id,
      code: e.code,
      branch: e.branch,
    });
  }

  // Guided Paths.
  for (const p of PATHS) {
    out.push({
      section: "Guided Paths",
      view: "paths",
      title: p.name,
      summary: clip(p.blurb),
      anchor: `${p.name} path`,
    });
  }

  // Benefits — universal categories deep-link to their labeled section;
  // branch items name their branch in the summary (the branch picker is
  // member-controlled, so no anchor); the state entry sits at the bottom.
  for (const cat of UNIVERSAL_BENEFITS) {
    for (const item of cat.items) {
      out.push({ section: "Benefits", view: "benefits", title: item.name, summary: clip(item.summary), anchor: cat.title });
    }
  }
  for (const b of BRANCH_BENEFITS) {
    for (const item of b.items) {
      out.push({ section: "Benefits", view: "benefits", title: item.name, summary: clip(`${b.branch} · ${item.summary}`), branch: b.branch });
    }
  }
  out.push({ section: "Benefits", view: "benefits", title: STATE_BENEFIT.name, summary: clip(STATE_BENEFIT.summary) });

  // Deals & Discounts — platforms lead the view; finder sources and the
  // on-base groups carry labeled sections to anchor to.
  for (const p of DEAL_PLATFORMS) {
    out.push({ section: "Deals & Discounts", view: "deals", title: p.name, summary: clip(p.what) });
  }
  for (const s of STANDING_PROGRAMS) {
    out.push({ section: "Deals & Discounts", view: "deals", title: s.name, summary: clip(s.note) });
  }
  for (const s of FINDER_SOURCES) {
    out.push({
      section: "Deals & Discounts",
      view: "deals",
      title: s.name,
      summary: clip(s.lists),
      anchor: "Find deals and events near you",
    });
  }
  for (const g of ONBASE_GROUPS) {
    for (const e of g.entries) {
      out.push({ section: "Deals & Discounts", view: "deals", title: e.name, summary: clip(e.body), anchor: g.title });
    }
  }

  // The grouped reference sections — one adapter, entry name + summary,
  // anchored to the group the section itself labels.
  groupHits(out, "Transition & Jobs", "transition", TRANSITION_GROUPS);
  groupHits(out, "Education Planner", "education", EDUCATION_SECTIONS);
  groupHits(out, "Pay & Money", "pay", MONEY_GROUPS);
  groupHits(out, "PCS Move Center", "pcs", PCS_GROUPS);
  groupHits(out, "Family & Life Events", "family", FAMILY_GROUPS);
  groupHits(out, "VA Claims & Free Help", "claims", CLAIMS_GROUPS);
  groupHits(out, "Duties, Uniforms & Everyday Know-How", "readiness", READINESS_GROUPS);
  groupHits(out, "Retirement Hub", "retirement", RETIREMENT_GROUPS);
  groupHits(out, "Your Records & DD214", "records", RECORDS_GROUPS);
  groupHits(out, "Care & Crisis", "care", CARE_GROUPS);
  groupHits(out, "Find an Office, Number, or Service", "find", FIND_GROUPS);
  groupHits(out, "Change Your Job", "changejob", CHANGE_JOB_GROUPS);
  groupHits(out, "Switch Branches", "switchbranches", SWITCH_GROUPS);
  /* The Oath of Enlistment (Dec 5, 2026) — the general hit is
   * pushed BEFORE the per-branch tradition entries below so the
   * bare phrase "oath of enlistment" lands on the oath group itself
   * (all six branch cards print the same statutory text); the
   * branch entries still win branch + oath queries on title match,
   * and the Start Here MEPS pointer is the step-by-step context. */
  out.push({
    section: "Traditions & Lore",
    view: "traditions",
    title: "Oath of Enlistment",
    anchor: "The Oath of Enlistment",
    summary:
      "The full text of the oath every enlistee swears, for all six branches — one statutory text set by Congress at 10 U.S.C. § 502: “I do solemnly swear (or affirm) that I will support and defend the Constitution of the United States against all enemies, foreign and domestic; that I will bear true faith and allegiance to the same…”",
    keywords:
      "oath enlistment swear affirm constitution 10 usc 502 army marine corps navy air force space force coast guard enlist swearing meps raised right hand so help me god oath of enlistment",
  });
  groupHits(out, "Traditions & Lore", "traditions", TRADITION_GROUPS);
  groupHits(out, "Mail Call", "mailcall", MAIL_GROUPS);

  // Pay & Money — the LES block-by-block decoder lives inside its group.
  for (const g of MONEY_GROUPS) {
    for (const b of g.lesBlocks ?? []) {
      out.push({
        section: "Pay & Money",
        view: "pay",
        title: `LES decoder: ${b.title}`,
        summary: clip(b.text),
        anchor: g.title,
      });
    }
  }

  // State Benefits — by state name, anchored to the state's own button.
  for (const s of STATE_ENTRIES) {
    out.push({
      section: "State Benefits Finder",
      view: "states",
      title: s.state,
      summary: clip(`${s.agency} · ${s.bullets.map((b) => b.text).join(" ")}`),
      anchor: `Open ${s.state} benefits`,
    });
  }

  // Hand-to-Hand Programs — belts, technique groups, MACP, and the other branches'
  // programs, anchored to the sections CombatView labels.
  for (const belt of MCMAP_BELTS) {
    out.push({
      section: "Hand-to-Hand Programs",
      view: "combat",
      title: `${belt.belt} — MCMAP`,
      summary: clip(`${belt.focus} ${belt.signifies}`),
      anchor: belt.belt,
    });
    for (const g of belt.groups) {
      out.push({
        section: "Hand-to-Hand Programs",
        view: "combat",
        title: g.family,
        summary: clip(
          g.note ?? `${belt.belt} · ${g.techniques.map((t) => t.name).join(", ")}`,
        ),
        anchor: belt.belt,
      });
      // Per-technique hits (coverage audit P2, Dec 5, 2026): a
      // named technique ("round kick") previously surfaced only
      // its group. Each technique now carries its own hit,
      // anchored to its belt — the deepest link the view offers.
      for (const t of g.techniques) {
        out.push({
          section: "Hand-to-Hand Programs",
          view: "combat",
          title: t.name,
          summary: clip(`${belt.belt} · ${g.family} · ${t.purpose}`),
          anchor: belt.belt,
          keywords: `${t.category} mcmap technique ${g.family}`.toLowerCase(),
        });
      }
    }
  }
  out.push({ section: "Hand-to-Hand Programs", view: "combat", title: MACP.name, summary: clip(MACP.purpose), anchor: "Army Combatives" });
  for (const lvl of MACP.levels) {
    out.push({ section: "Hand-to-Hand Programs", view: "combat", title: lvl.name, summary: clip(lvl.purpose), anchor: "Army Combatives" });
  }
  for (const p of OTHER_BRANCH_PROGRAMS) {
    out.push({ section: "Hand-to-Hand Programs", view: "combat", title: p.branch, summary: clip(p.text), anchor: "Other branch programs" });
  }

  // Joining (future-member) area — indexed once, under its own section
  // names, so the content never duplicates into member sections. Each
  // branch entry anchors to its labeled section inside the view.
  for (const e of BOOTCAMP_ENTRIES) {
    out.push({
      section: "Boot Camp",
      view: "bootcamp",
      title: `${e.branch} — ${e.officialName}`,
      summary: clip(`${e.locations} · ${e.length} · ${e.framing}`),
      anchor: `Boot camp — ${e.branch}`,
    });
  }
  for (const e of OFFICER_ENTRIES) {
    out.push({
      section: "Becoming an Officer",
      view: "officer",
      title: `${e.branch} — ${e.schoolName}`,
      summary: clip(`${e.location} · ${e.length} · ${e.framing}`),
      anchor: `Officer — ${e.branch}`,
    });
  }
  for (const e of ENTRY_FITNESS_ENTRIES) {
    out.push({
      section: "Get Ready",
      view: "getready",
      title: `${e.branch} — entry fitness`,
      summary: clip(`${e.gateTitle}. ${e.gateIntro}`),
      anchor: `Get ready — ${e.branch}`,
    });
  }

  // Gear Search (member side) — since The Outpost absorbed it
  // (Dec 5, 2026), its hits land in the Outpost view: stores anchor
  // to the "Gear Search" area, guides to their category group inside
  // it. Future-member search scope excludes this section, so the
  // router and guides never surface for that track; the Before You
  // Ship guide reaches future members through its Start Here card
  // instead.
  for (const s of GEAR_STORES) {
    out.push({ section: "Gear Search", view: "outpost", title: s.name, summary: clip(`${s.eligibility} ${s.note}`), anchor: "Gear Search" });
  }
  // The guides carry "buying guide" as keywords (coverage audit,
  // Dec 5, 2026): they ARE the app's buying guides, but the words
  // appeared in no field, so "boots buying guide" matched only
  // "boots" and fell short of every tier — the extra token sank
  // the query. Built directly instead of through groupHits so the
  // keywords ride along; titles/summaries/anchors unchanged.
  for (const g of GEAR_GUIDE_GROUPS) {
    for (const guide of g.guides) {
      out.push({
        section: "Gear Search",
        view: "outpost",
        title: guide.title,
        summary: clip(guide.summary),
        anchor: `Gear guides — ${g.title}`,
        keywords: "buying guide gear guide buyers guide",
      });
    }
  }

  // The Outpost (member side) — the shop section. One door hit, one
  // hit per catalog product (the eight approved designs + the two
  // custom configurators), a challenge-coin batch hit (coins are
  // Step 2 — the hit lands on the Shop with the batch note), a
  // Gear Search door hit, and a My Orders hit. The section name is
  // absent from the future/spouse scopes, so the shop never
  // surfaces for those tracks.
  out.push({
    section: "The Outpost",
    view: "outpost",
    title: "The Outpost",
    summary: clip(
      "Battle Book's shop: the eight original designs, custom shirts and patches proofed before production, and Gear Search — all in one section.",
    ),
    keywords: "outpost shop store buy merch merchandise order orders",
  });
  for (const p of OUTPOST_PRODUCTS) {
    out.push({
      section: "The Outpost",
      view: "outpost",
      title: p.title,
      summary: clip(`${p.subtitle}. ${p.description}`),
      anchor: "Shop",
      keywords:
        p.route === "coin-batch"
          ? "challenge coin coin batch pre-order preorder mint"
          : p.kind === "custom-shirt"
            ? "custom shirt t-shirt tee hoodie your own design text upload proof"
            : p.kind === "custom-patch"
              ? "custom patch morale patch embroidered woven pvc your own design proof"
              : p.kind === "stock" && p.route === "pod"
                ? "tee t-shirt shirt apparel"
                : "patch morale patch embroidered pvc",
    });
  }
  out.push({
    section: "The Outpost",
    view: "outpost",
    title: "Challenge Coins — Pre-Order Batches",
    summary: clip(
      "The Outpost's three challenge coins are sold in pre-order batches, not one at a time — the first batch opens soon, and a batch that doesn't fund refunds in full.",
    ),
    anchor: "Shop",
    keywords: "challenge coin coins batch pre-order preorder mint some gave all citizen soldier hurry up and wait",
  });
  out.push({
    section: "The Outpost",
    view: "outpost",
    title: "Gear Search",
    summary: clip(
      "One search box routed to 12 outside gear stores, plus 10 buying guides — now living inside The Outpost, clearly marked as outside stores, never Outpost orders.",
    ),
    anchor: "Gear Search",
    keywords: "gear search stores boots rucks uniforms buying guides outside stores",
  });
  out.push({
    section: "The Outpost",
    view: "outpost",
    title: "My Orders — The Outpost",
    summary: clip(
      "Your Outpost orders: proof approvals, production state, carrier tracking, and the full timeline for everything you've ordered from the shop.",
    ),
    anchor: "My Orders",
    keywords: "my orders order status tracking proof approval shipped delivered",
  });

  // Medical Training & Certs (member side only) — one hit per entry,
  // anchored to its group inside the view. Future-member search scope
  // excludes this section entirely: the section is a locked card for
  // future profiles, so its entries never surface for that track.
  groupHits(out, "Medical Training & Certs", "medical", MEDICAL_GROUPS);

  // Spouse Hub — one hit per entry, anchored to its group section
  // inside the view (the hub labels each group with its title).
  groupHits(out, "Spouse Hub", "spousehub", SPOUSE_HUB_GROUPS);

  // Lingo — open to every track (members, future members, spouses),
  // so its hits are in every track's search scope. One hit per entry,
  // anchored to its group inside the view, plus the alphabet tables.
  for (const e of ALL_LINGO_ENTRIES) {
    out.push({
      section: "Lingo",
      view: "lingo",
      title: e.expansion ? `${e.term} — ${e.expansion}` : e.term,
      summary: clip(e.definition),
      anchor: e.group,
    });
  }
  out.push({
    section: "Lingo",
    view: "lingo",
    title: "Phonetic alphabet (NATO / ICAO)",
    summary: clip("Alfa, Bravo, Charlie — the 26 letters with their published pronunciations, plus the digit pronunciations (WUN, TOO, TREE, FOW-ER, FIFE, NIN-ER), from the FAA AIM Table 4-2-2."),
    anchor: "Phonetic alphabet",
  });

  // My Installation — the router section: one hit for the section
  // itself plus its on-base and off-base category cards. The guide's
  // content depends on the member's set installation, so the hits
  // describe the categories, never an installation's facts. Not in the
  // future-member scope (the section is locked on that track).
  out.push({
    section: "My Installation",
    view: "installation",
    title: "My Installation",
    summary: clip("Set your installation from the MilitaryINSTALLATIONS directory's own list and open its guide: on-base services by category from its own official pages, the national locators, and what's off base within ~50 miles."),
  });
  for (const c of ON_BASE_CATEGORIES) {
    out.push({
      section: "My Installation",
      view: "installation",
      title: `${c.name} — on base`,
      summary: clip(c.blurb),
      anchor: "On-base guide",
    });
  }
  for (const c of OFF_BASE_CATEGORIES) {
    out.push({
      section: "My Installation",
      view: "installation",
      title: `${c.name} — off base`,
      summary: clip(`Off-base ${c.name.toLowerCase()} around your installation, searched on Google Maps with the exact phrase printed on the card — Battle Book builds no map-search links it could not verify.`),
      anchor: "Off-base guide",
    });
  }

  // Apps & Getting Around (three layers): the Layer 1 universal
  // official-app cards, the myPay warning, the Layer 2 harvested
  // topic cards, and the Layer 3 OCONUS hub entries. Anchors are the
  // blocks' own aria-labels, so a hit lands on the block or hub card
  // itself — the myPay hit landing on the warning is a feature.
  for (const a of UNIVERSAL_APPS) {
    out.push({
      section: "My Installation",
      view: "installation",
      title: a.name,
      summary: clip(a.what),
      anchor: "Apps & Getting Around",
    });
  }
  out.push({
    section: "My Installation",
    view: "installation",
    title: "myPay — no official app (warning)",
    summary: clip(MYPAY_WARNING.body),
    anchor: "Apps & Getting Around",
  });
  out.push({
    section: "My Installation",
    view: "installation",
    title: "Passio Go — shuttle tracking",
    summary: clip("Live shuttle tracking named on official pages: at JBSA the Passio Go agency code is “jbsa” (Fort Sam Houston / Lackland shuttles, free to DoD ID cardholders); at Camp Lejeune it tracks Jacksonville Transit's Scarlet Express, with fares in the Token Transit app."),
    anchor: "Apps & Getting Around",
  });
  const instName = new Map(INSTALLATIONS.map((i) => [i.slug, i.name]));
  for (const [slug, topics] of Object.entries(APP_HARVEST)) {
    for (const t of HARVEST_TOPICS) {
      const links = topics[t.id];
      if (!links?.length) continue;
      out.push({
        section: "My Installation",
        view: "installation",
        title: `${t.name} — ${instName.get(slug) ?? slug}`,
        summary: clip(links[0]?.note ?? t.blurb),
        anchor: "Apps & Getting Around",
      });
    }
  }
  for (const hub of HUBS) {
    for (const e of hub.entries) {
      out.push({
        section: "My Installation",
        view: "installation",
        title: e.name,
        summary: clip(e.what),
        anchor: hubAriaLabel(hub),
      });
    }
  }

  // Weapons & Qualification — four search sections over one view.
  // "Weapon Systems" (the 28 fact files) and "Annual Qualification"
  // are the public layer: they are in the future-member search scope.
  // "Zeroing & Fundamentals" and "Safety & Operator Basics" are
  // members-only — future-member scope excludes both section names,
  // so their hits never surface for that track (spouses neither).
  for (const s of ALL_WEAPON_SYSTEMS) {
    out.push({
      section: "Weapon Systems",
      view: "weapons",
      title: s.name,
      summary: clip(
        s.factFile
          ? `${s.group} · ${s.caliber ?? ""} · ${s.typeLine ?? ""}`
          : `${s.group} · No official fact file found — specifications not stated. ${s.note ?? ""}`,
      ),
      anchor: s.group,
    });
  }
  for (const svc of ZEROING_SERVICES) {
    out.push({
      section: "Zeroing & Fundamentals",
      view: "weapons",
      title: `Zeroing & fundamentals — ${svc.service}`,
      summary: clip(`${svc.manual}. ${svc.manualNote}`),
      anchor: svc.ariaLabel,
    });
  }
  for (const b of QUAL_BRANCHES) {
    out.push({
      section: "Annual Qualification",
      view: "weapons",
      title: `${b.branch} — annual qualification`,
      summary: clip(b.governing),
      anchor: b.ariaLabel,
      branch: b.branch,
    });
  }
  for (const set of SAFETY_SETS) {
    out.push({
      section: "Safety & Operator Basics",
      view: "weapons",
      title: `Weapons safety rules — ${set.service}`,
      summary: clip(set.rules ? set.rules.join(" ") : (set.flagLine ?? "")),
      anchor: set.ariaLabel,
    });
  }
  for (const op of OPERATOR_BASICS) {
    out.push({
      section: "Safety & Operator Basics",
      view: "weapons",
      title: `Operator basics — ${op.name}`,
      summary: clip(op.manual),
      anchor: op.ariaLabel,
    });
  }
  for (const c of CYCLES) {
    out.push({
      section: "Safety & Operator Basics",
      view: "weapons",
      title: `Cycle of operations — ${c.name}`,
      summary: clip(c.manualStatus),
      anchor: c.ariaLabel,
    });
  }

  // Uniforms (member side) — one hit per uniform, anchored to its
  // branch group inside the view.
  for (const g of UNIFORM_GROUPS) {
    for (const u of g.uniforms) {
      out.push({
        section: "Uniforms",
        view: "uniforms",
        title: `${g.branch} — ${u.name}`,
        summary: clip(u.worn),
        anchor: `Uniforms — ${g.branch}`,
        branch: g.branch,
      });
    }
  }

  // The six Nov 9, 2026 pack sections. RefEntry bodies stand in for
  // summaries (groupHits reads .summary; the packs' entries carry
  // .body), so these hits are built directly.
  const refHits = (
    section: string,
    view: string,
    groups: readonly { title: string; entries: readonly { name: string; body: string }[] }[],
  ): void => {
    for (const g of groups) {
      for (const e of g.entries) {
        out.push({ section, view, title: e.name, summary: clip(e.body), anchor: g.title });
      }
    }
  };
  refHits("Guard & Reserve", "reserve", RESERVE_GROUPS);
  refHits("Know Your Rights", "rights", RIGHTS_GROUPS);
  refHits("VA Home Loan Center", "homeloan", HOMELOAN_GROUPS);
  refHits("Family Care Plan & Deployment Readiness", "deployment", DEPLOY_GROUPS);
  // The second-wave six (Nov 9, 2026 packs) — same refHits pattern,
  // except each summary is prefixed with its group title: the packs'
  // group names carry the terms members actually search (MIC3,
  // Space-A, the FPCA), while the entry bodies often don't reach
  // those terms inside the 220-character summary clip.
  // Security Clearances is member-only: it is excluded from the
  // future and spouse search scopes by section name, so its hits
  // never surface on those tracks.
  const refHitsGrouped = (
    section: string,
    view: string,
    groups: readonly { title: string; entries: readonly { name: string; body: string }[] }[],
  ): void => {
    for (const g of groups) {
      for (const e of g.entries) {
        out.push({ section, view, title: e.name, summary: clip(`${g.title} — ${e.body}`), anchor: g.title });
      }
    }
  };
  refHitsGrouped("Security Clearances", "clearance", CLEARANCE_GROUPS);
  refHitsGrouped("Kids & Schools", "kids", KIDS_GROUPS);
  refHitsGrouped("Travel, Space-A & Lodging", "travelhq", TRAVEL_GROUPS);
  refHitsGrouped("Tax & Residency", "taxes", TAXES_GROUPS);
  refHitsGrouped("Voting Center", "voting", VOTING_GROUPS);
  refHitsGrouped("Health Care & TRICARE", "healthhq", HEALTH_GROUPS);
  for (const g of DEPLOY_CHECKLIST) {
    for (const item of g.items) {
      out.push({
        section: "Family Care Plan & Deployment Readiness",
        view: "deployment",
        title: item.title,
        summary: clip(item.note),
        anchor: "Pre-deployment readiness checklist",
      });
    }
  }

  // Your Pay Stub, Explained — one hit per field and per line code. Field hits
  // anchor to their statement block (the decoder's hub opens that
  // block's tile and scrolls to it); line-code hits anchor to the
  // line-codes tile.
  for (const f of LES_ALL_FIELDS) {
    const block = LES_BLOCKS.find((b) => b.fields.includes(f));
    out.push({
      section: "Your Pay Stub, Explained",
      view: "les",
      title: typeof f.id === "number" ? `LES field ${f.id} — ${f.label}` : `LES W-4 field — ${f.label}`,
      summary: clip(f.meaning),
      anchor: block?.title,
    });
  }
  for (const c of [...LES_ENTITLEMENT_CODES, ...LES_DEDUCTION_CODES, ...LES_ALLOTMENT_CODES]) {
    out.push({ section: "Your Pay Stub, Explained", view: "les", title: `LES line — ${c.code}`, summary: clip(c.meaning), anchor: "LES line codes" });
  }

  // Ribbons — finder entries (confirmed and index-only) plus one hit
  // per award on each branch's official precedence list.
  for (const e of FINDER_CONFIRMED) {
    out.push({
      section: "Awards & Ribbon Rack",
      view: "ribbons",
      title: e.name,
      summary: clip(`${e.branches} · ${e.summary}`),
      anchor: "Awards finder",
    });
  }
  for (const e of FINDER_INDEX) {
    out.push({
      section: "Awards & Ribbon Rack",
      view: "ribbons",
      title: e.name,
      summary: clip(`${e.branches} · Index entry — description not confirmed. Official reference: ${e.ref}`),
      anchor: "Awards finder",
    });
  }
  for (const [branchKey, lists] of Object.entries(PREC_LISTS)) {
    const branchLabel =
      branchKey === "usmc"
        ? "Marine Corps"
        : branchKey === "af"
          ? "Air Force"
          : branchKey === "sf"
            ? "Space Force"
            : branchKey === "cg"
              ? "Coast Guard"
              : branchKey === "navy"
                ? "Navy"
                : "Army";
    for (const list of lists) {
      list.items.forEach((name, i) => {
        out.push({
          section: "Awards & Ribbon Rack",
          view: "ribbons",
          title: `${name} — ${branchLabel} precedence`,
          summary: clip(
            list.unnumbered
              ? `${branchLabel} wear order (names only — numbering unverified). Source: ${list.source}`
              : `${branchLabel} order #${i + 1} in its group. Source: ${list.source}`,
          ),
          anchor: "Full precedence lists",
        });
      });
    }
  }

  // Partner Forces — the NATO grade-code explainer (one hit for the
  // explainer itself, one per U.S. correspondence row so a code like
  // "OF-5" lands on the explainer), the courtesy & protocol basics,
  // and one hit per country profile, deep-linked to that profile.
  // Open to all three tracks, like Lingo.
  out.push({
    section: "Partner Forces",
    view: "partners",
    title: "NATO grade codes — STANAG 2116 / APersP-01",
    summary: clip("OF-1…OF-10 and OR-1…OR-9 with the U.S. correspondence, the officer offset (O-1 and O-2 both = OF-1), and the caveat that the full APersP-01 annex is NSO-distributed with no public mirror."),
    anchor: "NATO grade codes",
  });
  for (const r of NATO_US_TABLE) {
    out.push({
      section: "Partner Forces",
      view: "partners",
      title: `${r.code} — ${r.titles}`,
      summary: clip(`NATO code ${r.code} = U.S. pay grade ${r.grade}: ${r.titles}. From the APersP-01 U.S. correspondence table in the Partner Forces explainer.`),
      anchor: "NATO grade codes",
    });
  }
  out.push({
    section: "Partner Forces",
    view: "partners",
    title: "Courtesy & protocol — working with partner forces",
    summary: clip("Saluting partner officers (AR 600-25 ¶2-1), anthem and colors respect, honors by equivalent grade, and addressing partner ranks by their own titles — from AR 600-25 and FM 7-21.13."),
    anchor: "Courtesy and protocol",
  });
  for (const c of PARTNER_COUNTRIES) {
    out.push({
      section: "Partner Forces",
      view: "partners",
      title: c.name,
      summary: clip(`${c.force} ${c.status}.`),
      partnerId: c.id,
    });
  }

  // Songs, Anthem & Pledge + Flags — one hit per service song, per
  // national item, per allied anthem, and per flag, each anchored to
  // its tile inside the section (the view opens that tile on arrival).
  // Open to all three tracks, like Partner Forces.
  for (const s of SERVICE_SONGS) {
    out.push({
      section: "Songs, Anthem & Pledge + Flags",
      view: "songs",
      title: `${s.branch} — ${s.title}`,
      summary: clip(`Service Songs: ${s.intro[0] ?? s.title}`),
      anchor: "Service Songs",
      branch: s.branch,
    });
  }
  out.push({
    section: "Songs, Anthem & Pledge + Flags",
    view: "songs",
    title: "The Star-Spangled Banner",
    summary: clip(
      "Anthem & Pledge: Verse 1 in full per the National Park Service; verses 2–4 named with their official link; the Fort McHenry facts per the Library of Congress; the 1931 Act specified no official text (LOC).",
    ),
    anchor: "Anthem & Pledge",
  });
  out.push({
    section: "Songs, Anthem & Pledge + Flags",
    view: "songs",
    title: "Anthem etiquette — 36 U.S.C. § 301(b)",
    summary: clip(
      "Anthem & Pledge: Conduct during the national anthem — uniformed salute at the first note, the salute provision for members and veterans not in uniform, hand over heart, and the flag-not-displayed rule.",
    ),
    anchor: "Anthem & Pledge",
  });
  out.push({
    section: "Songs, Anthem & Pledge + Flags",
    view: "songs",
    title: "The Pledge of Allegiance",
    summary: clip(
      "Anthem & Pledge: The current text verbatim from 4 U.S.C. § 4 — “one Nation under God” — and the history: Bellamy 1892, the 1923/1924 wording changes, 1942 recognition and the hand-over-heart change, the 1945 naming, “under God” in 1954.",
    ),
    anchor: "Anthem & Pledge",
  });
  for (const a of ALLIED_ANTHEMS) {
    out.push({
      section: "Songs, Anthem & Pledge + Flags",
      view: "songs",
      title: `${a.country} — ${a.title}`,
      summary: clip(`Allied Anthems: ${a.translationStatus}`),
      anchor: "Allied Anthems",
    });
  }
  for (const f of FLAGS) {
    out.push({
      section: "Songs, Anthem & Pledge + Flags",
      view: "songs",
      title: f.name,
      summary: clip(`Flags: ${f.description[0] ?? f.name}`),
      anchor: "Flags",
    });
  }

  // Switching Components — one hit per entry, anchored to its tile
  // inside the section (the view opens that tile on arrival), plus
  // one hit per Before You Sign checklist item anchored to the
  // checklist tile. Summaries are the entries' own search summaries:
  // they carry the program names members search (DAP, Palace Chase,
  // RC2AC) and deliberately none of the section's excluded matter —
  // the one trial-enlistment nickname lives only inside the Army
  // entry's flag, never in a title or summary, so it can never
  // surface here as a program. In the spouse search scope in full
  // (family-decision reference); excluded from the future-member
  // scope by section name — future profiles see a locked card.
  for (const t of COMPONENT_TILES) {
    for (const e of t.entries) {
      out.push({
        section: "Switching Components",
        view: "components",
        title: e.name,
        summary: clip(e.summary),
        anchor: t.label,
      });
    }
  }
  for (const item of BEFORE_YOU_SIGN) {
    out.push({
      section: "Switching Components",
      view: "components",
      title: `Before You Sign ${item.n} — ${item.title}`,
      summary: clip(item.text),
      anchor: CHECKLIST_TILE.label,
    });
  }

  // Reenlistment & IRR — one hit per entry, anchored to its tile
  // inside the section (the view opens that tile on arrival), plus
  // one hit per Before You Sign checklist item anchored to the
  // checklist tile. Summaries are the entries' own search summaries:
  // they carry the terms members search (SRB, ROW, C-WAY, CJR, RE
  // codes, muster, MSO, recall) and deliberately none of the
  // section's excluded matter — no current bonus amounts exist in
  // any title or summary because none exist in the section. In the
  // spouse search scope in full (family-decision reference);
  // excluded from the future-member scope by section name — future
  // profiles see a locked card.
  for (const t of REENLIST_TILES) {
    for (const e of t.entries) {
      out.push({
        section: "Reenlistment & IRR",
        view: "reenlist",
        title: e.name,
        summary: clip(e.summary),
        anchor: t.label,
      });
    }
  }
  for (const item of REENLIST_BEFORE_YOU_SIGN) {
    out.push({
      section: "Reenlistment & IRR",
      view: "reenlist",
      title: `Before You Sign ${item.n} — ${item.title}`,
      summary: clip(item.text),
      anchor: REENLIST_CHECKLIST_TILE.label,
    });
  }

  // Calculators — one hit per calculator, anchored to its tile in
  // the Calculators hub (the view opens that tile on arrival).
  // Summaries are scope-only: they name the formulas, tables, and
  // flags, and carry no personal inputs (inputs are per-profile and
  // never indexed). In the MEMBER search scope in full; excluded
  // from the future-member scope by section name (future profiles
  // see a locked card) and from the spouse Buddy scope — spouse
  // profiles open the area from their Home/More cards with the
  // Retirement/VA tiles locked to match their hub postures.
  for (const c of CALC_SEARCH) {
    const tile = CALC_TILES.find((x) => x.key === c.tile);
    out.push({
      section: "Calculators",
      view: "calculators",
      title: c.title,
      summary: clip(c.summary),
      anchor: tile?.label,
    });
  }

  // Special Forces & Elite Units — one hit per entry, anchored to its
  // branch tile inside the section (the view opens that tile on
  // arrival). Summaries lead with the terms members actually search
  // (Robin Sage, Guile Strike, AST), because the entry bodies reach
  // those terms past the summary clip. In the future-member search
  // scope (aspirational reference, same entries); excluded from the
  // spouse scope by section name — spouses see the locked card.
  for (const b of SPEC_BRANCHES) {
    for (const e of b.entries) {
      out.push({
        section: "Special Forces & Elite Units",
        view: "specops",
        title: e.name,
        summary: clip(e.summary),
        anchor: b.label,
        branch: b.label,
      });
    }
  }

  // Allied Special Forces — one hit per entry, anchored to its
  // country tile inside the section (the view opens that tile on
  // arrival). Summaries lead with the terms members actually search
  // (GROM, Marinejeger, Jægerkorpset, UDT/SEAL) and carry the level
  // wording (DELIBERATELY SILENT, ⚠ NOT VERIFIED, DATED) where the
  // pack flags it. In the future-member search scope (aspirational
  // reference, same entries); excluded from the spouse scope by
  // section name — spouses see the locked card.
  //
  // Country indexing (Nov 10, 2026 fix): the per-entry hits above are
  // titled by unit, so a country name itself found nothing —
  // "turkiye" returned no matches even though the Türkiye tile
  // exists (its label carries ü, which the plain-ASCII query never
  // matches, and no entry title or summary names the country). Each
  // country therefore ALSO gets a country-level hit — title
  // "<Country> — Allied Special Forces", summary from the country's
  // own tile line + intro (existing wording only, level flags
  // included), anchored to the country label exactly like the entry
  // hits, so it opens AlliedView on that country's tile with its
  // entries showing. The variant spellings members actually type
  // ride in `keywords` (match-only, never printed) on BOTH the
  // country hit and every entry hit for that country, so a country
  // search surfaces the country's landing hit first (index order
  // within a tier) and then its units. Keywords are country names
  // and demonyms only — no content terms — so no other query's
  // ranking changes.
  const ALLIED_COUNTRY_KEYWORDS: Record<string, string> = {
    germany: "germany german deutschland bundeswehr",
    norway: "norway norwegian norge noreg",
    canada: "canada canadian",
    uk: "united kingdom uk britain great britain british england",
    denmark: "denmark danish danmark",
    france: "france french francais français",
    australia: "australia australian aussie",
    newzealand: "new zealand nz aotearoa kiwi",
    japan: "japan japanese nippon nihon",
    greece: "greece greek hellas hellenic",
    netherlands: "netherlands holland dutch nederland",
    italy: "italy italian italia",
    spain: "spain spanish espana españa",
    poland: "poland polish polska",
    turkiye: "turkiye turkey türkiye turkish",
    southkorea: "south korea korea rok republic of korea korean",
    philippines: "philippines philippine filipino pilipinas",
  };
  for (const c of ALLIED_COUNTRIES) {
    const countryKeywords = ALLIED_COUNTRY_KEYWORDS[c.key] ?? c.label.toLowerCase();
    out.push({
      section: "Allied Special Forces",
      view: "alliedsf",
      title: `${c.label} — Allied Special Forces`,
      summary: clip(`${c.tileSub}. ${c.intro}`),
      anchor: c.label,
      keywords: countryKeywords,
    });
    for (const e of c.entries) {
      out.push({
        section: "Allied Special Forces",
        view: "alliedsf",
        title: e.name,
        summary: clip(e.summary),
        anchor: c.label,
        keywords: countryKeywords,
      });
    }
  }

  // Qualifications, Schools & Certifications — one hit per entry,
  // anchored to its tile inside the section (the view opens that tile
  // on arrival), plus one hit per NOT CONFIRMED register item anchored
  // to the register tile. Summaries are the entries' own search
  // summaries: they lead with the terms members actually search
  // (MCIWS, MAET, helo dunker, Pathfinder, coxswain) and carry the
  // gated-standard wording (NOT PUBLICLY PUBLISHED) where the packs
  // gate a standard. In the future-member search scope (aspirational
  // reference, same entries); excluded from the spouse scope by
  // section name — spouses see the locked card.
  for (const t of ALL_QUAL_TILES) {
    for (const e of t.entries) {
      out.push({
        section: "Qualifications, Schools & Certifications",
        view: "quals",
        title: e.name,
        summary: clip(e.summary),
        anchor: t.label,
        branch: e.branch,
      });
    }
  }
  for (const r of NOT_CONFIRMED_REGISTER) {
    out.push({
      section: "Qualifications, Schools & Certifications",
      view: "quals",
      title: `NOT CONFIRMED #${r.n} — ${r.title}`,
      summary: clip(`NOT CONFIRMED Register: ${r.detail}`),
      anchor: "NOT CONFIRMED Register",
      branch: r.branch,
    });
  }

  // Connect with a Recruiter — one hit per entry, anchored to its
  // tile inside the section (the view opens that tile on arrival).
  // Summaries are the entries' own scope summaries (doors and routes,
  // no numbers). In the future-member search scope — this area lives
  // behind the future-member front door; the section is in NEITHER
  // spouse scope, and on member surfaces a search hit lands on a
  // pointer card to the future-member door, never on recruiter
  // content (no recruiter content is duplicated into member/spouse
  // tracks).
  for (const t of RECRUITER_TILES) {
    for (const e of t.entries) {
      out.push({
        section: "Connect with a Recruiter",
        view: "recruiters",
        title: e.name,
        summary: clip(e.summary),
        anchor: t.label,
      });
    }
  }

  // Swearing in at MEPS (coverage audit P2, Dec 5, 2026; retitled
  // the same day when the oath itself became real content): the
  // oath's full text now lives in Traditions & Lore (the general
  // "Oath of Enlistment" hit above wins the bare phrase); this hit
  // keeps the step-by-step context — USMEPCOM's own five-step MEPS
  // sequence on the MEPS & the Delayed Entry Program card, where
  // swearing in is Step 5.
  out.push({
    section: "Connect with a Recruiter",
    view: "recruiters",
    title: "Swearing In — Step 5 at MEPS",
    summary: clip(
      "Step 5 of USMEPCOM's own “A Day at the MEPS” sequence — aptitude testing, medical examination, job search, background screening, then the Oath of Enlistment — on the MEPS & the Delayed Entry Program card. The oath's full text is in Traditions & Lore.",
    ),
    anchor: "Before You Sign",
    keywords: "oath of enlistment swear in swearing in enlistment oath meps dep",
  });

  // Field Tools — the 15 interactive tools themselves (coverage
  // audit P1, Dec 5, 2026): the reference libraries inside Field
  // Tools (Knots, Signals, the Closure Sweep sets, the Deck) were
  // indexed, but the tools were not — searching "compass" or
  // "morse code" found everything except the tool. One hit per
  // tool, deep-landing on the tool itself (toolId). Names and
  // blurbs mirror the TOOLS table in FieldTools.tsx. The section
  // name "Field Tools" is in neither the future nor the spouse
  // search scope — member-only, like the rest of the view.
  const FIELD_TOOLS: { key: string; name: string; blurb: string; keywords: string }[] = [
    { key: "compass", name: "Compass", blurb: "Heading in degrees and mils, with back azimuth", keywords: "compass heading degrees mils back azimuth direction north" },
    { key: "redlight", name: "Red Lens Light", blurb: "Full-screen red light — steady, slow flash, SOS", keywords: "red lens light red light flashlight night dark adaptation sos flash torch" },
    { key: "pace", name: "Pace Counter", blurb: "Digital ranger beads with your own pace count", keywords: "pace counter ranger beads pace count distance beads" },
    { key: "zulu", name: "Zulu Clock & Converters", blurb: "Local and Zulu side by side, plus field conversions", keywords: "zulu clock converters utc gmt time zone conversion military time" },
    { key: "light", name: "Light Data", blurb: "Sunrise, sunset, BMNT / EENT, and moon phase", keywords: "light data sunrise sunset bmnt eent moon phase illumination twilight" },
    { key: "grid", name: "Grid Reference", blurb: "Your position as MGRS, plus GPS elevation, and a two-way converter", keywords: "grid reference mgrs gps position elevation converter coordinates location" },
    { key: "comms", name: "Comms Card", blurb: "Phonetic alphabet, prowords, the 24-hour clock, and a Morse code chart with a text translator", keywords: "comms card morse code phonetic alphabet prowords 24-hour clock translator communications radio" },
    { key: "calc", name: "Scientific Calculator", blurb: "Full calculator — trig, logs, powers, roots, memory keys", keywords: "scientific calculator trig logs powers roots memory math calculate" },
    { key: "timer", name: "Timer", blurb: "Stopwatch with laps, countdown, and work / rest intervals", keywords: "timer stopwatch countdown laps intervals work rest clock" },
    { key: "march", name: "March Calculator", blurb: "Distance, speed, and time — enter any two, get the third and your arrival", keywords: "march calculator distance speed time arrival movement rate" },
    { key: "milrel", name: "Mil-Relation Estimator", blurb: "Range = size × 1000 ÷ mils — solve for range, size, or mils", keywords: "mil-relation mil relation estimator range size mils reticle ranging" },
    { key: "load", name: "Load Calculator", blurb: "What you're carrying, totaled and as a share of your body weight", keywords: "load calculator weight carrying body weight ruck load total" },
    { key: "watchbill", name: "Watchbill Builder", blurb: "Names, shift length, and days in — a full rotation table out, printable", keywords: "watchbill builder watch rotation shift schedule duty roster printable guard" },
    { key: "hydration", name: "Hydration Tracker", blurb: "Your daily water goal and a tap-to-log running total", keywords: "hydration tracker water goal log intake drink dehydration" },
    { key: "notes", name: "Field Notes", blurb: "Your private notebook — saved on your profile, never shared", keywords: "field notes notebook notes private journal write notebook" },
  ];
  for (const t of FIELD_TOOLS) {
    out.push({
      section: "Field Tools",
      view: "fieldtools",
      title: t.name,
      summary: clip(t.blurb),
      toolId: t.key,
      keywords: t.keywords,
    });
  }

  // Knots (Field Tools) — one hit per library entry, deep-landing on
  // the knot's card. Aliases ride in keywords so the pack §16.7 name
  // collisions resolve: "Klemheist" lands on Kleimhiest, "becket bend"
  // on the sheet bend, "alpine butterfly" / "butterfly knot" on the
  // wireman's knot, and "double bowline" vs "bowline on a bight" stay
  // separate entries. Register entries land on the Not-Sourced
  // Register — they are listed there, not taught.
  for (const k of KNOTS) {
    const fam = KNOT_FAMILIES.find((f) => f.key === k.family)?.name ?? k.family;
    out.push({
      section: "Knots",
      view: "fieldtools",
      title: k.name,
      summary: clip(`${fam} · ${k.purpose}`),
      knotId: k.id,
      keywords: [...k.aliases, ...(k.searchAliases ?? [])].join(" ").toLowerCase(),
    });
  }
  for (const r of NOT_SOURCED_REGISTER) {
    out.push({
      section: "Knots",
      view: "fieldtools",
      title: `${r.name} — Not-Sourced Register`,
      summary: clip(`Not taught in the swept military sources. ${r.status}`),
      knotId: "register",
    });
  }

  // Hand & Arm Signals (Field Tools) — one hit per library entry,
  // deep-landing on the signal's card through its family tile.
  // Variant forms are separate hits under their own published names
  // (Army / USMC / FM), so "disperse", "halt", "freeze", "echelon",
  // "column", and "I do not understand" each surface every published
  // form, and the throat-cut pair (Danger Area / Stop Engines) both
  // land. Annex and register hits land on those tiles — listed there,
  // not taught. Section name is in the member scope only (Field Tools
  // posture): absent from FUTURE_SEARCH_SECTIONS and both Buddy
  // allowlists, so nothing leaks to future/spouse tracks.
  for (const s of SIGNALS) {
    out.push({
      section: "Hand & Arm Signals",
      view: "fieldtools",
      title: s.name,
      summary: clip(`${signalFamilyName(s.family)} · ${s.service} · ${s.meaning}`),
      signalId: s.id,
      keywords: `${s.source} ${s.steps.join(" ")}`.toLowerCase(),
    });
  }
  out.push({
    section: "Hand & Arm Signals",
    view: "fieldtools",
    title: "Flags & Panels — Annex",
    summary: clip(
      "Flag color code (red = danger/enemy in sight; green = all clear/ready/understood; yellow = disregard/vehicle out of action), the 6 named flag signals and 5 range-flag signals — name + status only, no diagrams — and the ground-to-air panel system (Wind-T, Message Pickup, Message Not Received, Enemy Aircraft Near, Direction Indicator).",
    ),
    signalId: "annex",
  });
  for (const r of NOT_DESCRIBED_REGISTER) {
    out.push({
      section: "Hand & Arm Signals",
      view: "fieldtools",
      title: `${r.name} — Not-Described Register`,
      summary: clip(`Named but not described in the opened sources. ${r.status}`),
      signalId: "register",
    });
  }

  // First 30 Days — the guided newcomer path. One section hit plus
  // one hit per task (34), all deep-landing on the path view. Section
  // name is deliberately absent from FUTURE_SEARCH_SECTIONS, so the
  // future track never sees it (locked card only); member search is
  // unfiltered and the spouse shell renders the view, so spouse
  // profiles land on their family view.
  out.push({
    section: "First 30 Days",
    view: "first30",
    title: "First 30 Days — Guided Newcomer Path",
    summary: clip(
      "Your first month at a new duty station, sequenced: 34 checkable tasks in four phases (Before Arrival, Week 1, Weeks 2–4, By Day 30), situation-filtered, with the four hard clocks as published — travel voucher 5 working days, TRICARE move-QLE 90 days from the DEERS update, Navy INDOC within 30 days, USMC Welcome Aboard within 90 days (Okinawa NOWA 72 hours).",
    ),
    keywords: "first 30 days newcomer arrival in-processing check-in sponsorship welcome aboard indoc pcs landing",
  });
  for (const t of FIRST30_TASKS) {
    out.push({
      section: "First 30 Days",
      view: "first30",
      title: `${t.id} — ${t.title}`,
      summary: clip(`${t.when} ${t.where}`),
      keywords: `${t.tags.join(" ")} ${t.linkLabel}`.toLowerCase(),
    });
  }

  // When It Goes Wrong — the emergency deck. One section hit plus one
  // hit per card (8), all deep-landing on the deck view. The deck
  // follows the Care & Crisis posture: the section name is absent
  // from FUTURE_SEARCH_SECTIONS, so the future track never sees it
  // (locked card only); member search is unfiltered and the spouse
  // shell renders the view in full.
  out.push({
    section: "When It Goes Wrong",
    view: "emergencydeck",
    title: "When It Goes Wrong — First-24-Hours Emergency Deck",
    summary: clip(
      "First-24-hours action cards in the shape DO FIRST → CALL → THEN → WATCH OUT: family emergency at home (Red Cross Hero Care 1-877-272-7337), lost or stolen CAC (DSO 1-800-538-9552), car accident overseas (Germany / Türkiye / Okinawa only), arrest abroad (State Department 1-888-407-4747 / +1-202-501-4444), a death in the family, lost passport (DS-64 / NPIC), identity theft (IdentityTheft.gov, active-duty alert), and medical emergency overseas (TRICARE Overseas call centers).",
    ),
    keywords: "emergency deck when it goes wrong first 24 hours red cross hero care cac lost stolen accident overseas arrest detained passport lost stolen identity theft tricare overseas medical emergency",
  });
  for (const c of EMERGENCY_CARDS) {
    out.push({
      section: "When It Goes Wrong",
      view: "emergencydeck",
      title: `${c.id} — ${c.title}`,
      summary: clip(c.intro),
      keywords: "emergency deck do first call then watch out",
    });
  }

  // First Year Out — the guided transition path. One section hit plus
  // one hit per task (31), all deep-landing on the path view. Section
  // name is deliberately absent from FUTURE_SEARCH_SECTIONS, so the
  // future track never sees it (locked card only); member search is
  // unfiltered and the spouse shell renders the view, so spouse
  // profiles land on their family view.
  out.push({
    section: "First Year Out",
    view: "firstyear",
    title: "First Year Out — Guided Transition Path",
    summary: clip(
      "From 12 months before separation to 12 months after, in five phases: 31 checkable tasks, 15 deadline-bearing — TAP no later than 365 days out, Capstone no later than 90 days, BDD 90–180 days, TRICARE end / TAMP 180 days (eligible categories only), CHCBP within 60 days, VGLI 240 days / final deadline 1 year + 120 days, SGLI day-120, UCX, and the IRR 8-year MSO.",
    ),
    keywords: "first year out transition getting out separation tap capstone bdd tamp chcbp vgli sgli ucx irr dd214 final move",
  });
  for (const t of FIRSTYEAR_TASKS) {
    out.push({
      section: "First Year Out",
      view: "firstyear",
      title: `Task ${t.n} — ${t.title}`,
      summary: clip(`${t.when} ${t.where}`),
      keywords: `${t.linkLabel}`.toLowerCase(),
    });
  }

  // Fieldcraft (coverage audit P1, Dec 5, 2026) — the view shipped
  // with no hits at all: its four field guides (GUIDES in data.ts),
  // the packing checklist, and the ruck planner were unfindable by
  // name. Anchors are the view's own section labels.
  out.push({
    section: "Fieldcraft",
    view: "fieldcraft",
    // Bare title, matching the view's own header: "fieldcraft"
    // typed plain is an exact-title (tier 0) match, ahead of the
    // "Field …" MOS titles the word-prefix rule pulls in.
    title: "Fieldcraft",
    summary: clip(
      "Packing lists, rucking, and field skills: the ruck packing checklist with live weight, the hike / ruck planner, and four short field guides.",
    ),
    keywords: "fieldcraft field skills packing rucking outdoors field guides",
  });
  const FIELD_GUIDE_KEYWORDS: Record<string, string> = {
    "guide-hygiene": "field hygiene sanitation feet socks blister latrine hand washing field sickness",
    "guide-cold": "cold weather layering frostbite hypothermia cold injury layers freezing",
    "guide-landnav": "land navigation basics pace count map compass attack points handrails catching features orient the map",
    "guide-ruck": "ruck marching ruck march pack weight boots socks posture hip belt build distance load",
  };
  for (const g of GUIDES) {
    out.push({
      section: "Fieldcraft",
      view: "fieldcraft",
      title: g.title,
      summary: clip(g.body.join(" ")),
      anchor: "Field guides",
      keywords: FIELD_GUIDE_KEYWORDS[g.id] ?? "",
    });
  }
  out.push({
    section: "Fieldcraft",
    view: "fieldcraft",
    title: "Ruck / Packing Checklist — the field packing list",
    summary: clip(
      `The ${PACK_ITEMS.length}-item packing checklist: check items as you pack and the estimated ruck weight updates live, by category — carry, sleep, water & food, clothing, admin & hygiene, gear, navigation.`,
    ),
    anchor: "Ruck packing checklist",
    keywords: "packing list pack list ruck checklist packing checklist kit list field packing what to pack",
  });
  out.push({
    section: "Fieldcraft",
    view: "fieldcraft",
    title: "Hike / Ruck Planner",
    summary: clip(
      "Distance, pace, and elevation gain in — movement time and water needs out, with a hot-weather adjustment.",
    ),
    anchor: "Hike and ruck planner",
    keywords: "ruck planner hike planner movement planner march planner plan a ruck movement time water",
  });

  // Field Cards (coverage completion, Dec 5, 2026) — the three
  // fill-in cards FieldCardsSections renders at the foot of the
  // Fieldcraft view (the 9-Line MEDEVAC Chart builder and the
  // Range / Kill sketch cards, all saved to the member's field
  // kit) shipped with no hits of their own: "medevac" landed on
  // the Smart-Card Deck's printed panel and "sketch card" on a
  // study-questions chapter. Anchors are the sections' own
  // aria-labels, so the generic anchor scroll lands on the card.
  out.push(
    {
      section: "Fieldcraft",
      view: "fieldcraft",
      title: "9-Line MEDEVAC Chart",
      summary: clip(
        "The fill-in 9-line MEDEVAC chart: pickup-site location, radio frequency and call sign, patients by precedence and by type, special equipment, pickup-site security, marking method, patient nationality and status, and NBC contamination or terrain — wartime and peacetime formats with the read-off summary, saved to your field kit.",
      ),
      anchor: "9-line MEDEVAC chart",
      keywords: "9-line medevac chart builder nine line medevac request casevac field card field kit pickup site read-off",
    },
    {
      section: "Fieldcraft",
      view: "fieldcraft",
      title: "Range Card",
      summary: clip(
        "The standard range card for a fighting position: your position in the center, left and right limits of your sector, and target reference points with azimuth, range, and description — sketch it here, keep it on your profile, print it like a Binder sheet.",
      ),
      anchor: "Range cards",
      keywords: "range card sketch card sector sketch target reference points trp fighting position field card field kit",
    },
    {
      section: "Fieldcraft",
      view: "fieldcraft",
      title: "Kill Card",
      summary: clip(
        "Your kill card: the serialized-gear card — every serialized item you are signed for, kept on your profile and printable. It holds your own personal data, visible only to you, and opens with a member or spouse profile.",
      ),
      anchor: "Kill card",
      keywords: "kill card serialized gear serial numbers weapons card field card field kit",
    },
  );

  // This Day in Military History (coverage audit P1, Dec 5, 2026)
  // — the dated calendar had no hits at all. One section hit plus
  // one hit per entry; the view opens on today's entry and carries
  // the full calendar, so entry hits land on the view itself.
  out.push({
    section: "This Day in History",
    view: "thisday",
    title: "This Day in Military History",
    summary: clip(
      "A 90-entry sourced calendar — battles, firsts, Medal of Honor actions, milestones, and branch birthdays — matched to today's date, with the branch history commands' entry points for days with no entry.",
    ),
    keywords: "this day in history today in military history on this day anniversaries calendar history today",
  });
  for (const e of THIS_DAY_ENTRIES) {
    const dateLabel = e.monthDay
      ? `${MONTH_NAMES[Number(e.monthDay.slice(0, 2)) - 1]} ${Number(e.monthDay.slice(3, 5))}`
      : "Memorial Day — last Monday in May";
    out.push({
      section: "This Day in History",
      view: "thisday",
      title: e.title,
      summary: clip(`${dateLabel}, ${e.yearLabel ?? e.year} · ${e.branch} · ${e.category} · ${e.summary}`),
      keywords: `${dateLabel} ${e.branch} ${e.category}`.toLowerCase(),
    });
  }

  // Feature section hits (coverage audit P1/P2, Dec 5, 2026) —
  // whole features that shipped with no search row: News, Check-In
  // & Squads, Battle Buddy, Find a Mentor, Find Your People, War
  // Stories, Wall of Honor, Spouse Connect, and the personal tools
  // (Deadlines & Countdowns, My Emergency Card, VA Claim Tracker).
  // Their contents are personal or server-fed and stay unindexed;
  // the features themselves are findable by name. None of these
  // section names sits in a scoped shell's list, so the scoped
  // shells are unchanged; member search is unfiltered.
  out.push(
    {
      section: "News",
      view: "news",
      title: "News — stories from the verified source list",
      summary: clip(
        "The latest stories from Battle Book's verified source list, filtered to your branch, with official messages — For You, Branch, Pay, and Veterans tabs, plus your saved stories.",
      ),
      keywords: "news headlines stories latest updates official messages current events articles",
    },
    {
      section: "Check-In & Squads",
      view: "checkin",
      title: "Check-In & Squads — your daily check-in and your squad",
      summary: clip(
        "Check in each day — Good, Rough day, Need to talk, or Going Dark with a return date — and keep your squad in view. Your own squad only: no strangers, no feed, no location. The Veterans Crisis Line (988, press 1) stays pinned.",
      ),
      keywords: "check-in check in squads squad daily check in status going dark rough day need to talk squad check-in",
    },
    {
      section: "Battle Buddy",
      view: "buddy",
      title: "Battle Buddy — ask anything",
      summary: clip(
        "Ask anything — answers come from Battle Book's own sections, with a link to where it found them. Or just talk; no task required.",
      ),
      keywords: "battle buddy ask anything assistant chat help questions ai buddy",
    },
    {
      section: "Find a Mentor",
      view: "mentors",
      title: "Find a Mentor",
      summary: clip(
        "Members who've been where you are, by branch, job, and topic — listings reviewed before they publish, requests and connections kept inside the app.",
      ),
      keywords: "find a mentor mentors mentorship guidance career advice been there mentor",
    },
    {
      section: "Find Your People",
      view: "people",
      title: "Find Your People",
      summary: clip(
        "An opt-in directory of past and current service members up for mentorship, workouts and rucks, hunting and fishing, work talk, or just someone to talk to — reviewed listings, and mutual accept before a private connection opens in Check-In.",
      ),
      keywords: "find your people directory connect members community meet people directory",
    },
    {
      section: "War Stories",
      view: "warstories",
      title: "War Stories",
      summary: clip(
        "Documented stories from official sources, Medal of Honor profiles, the most decorated — unranked — and member stories, reviewed before they publish.",
      ),
      keywords: "war stories medal of honor profiles most decorated member stories stories",
    },
    {
      section: "Wall of Honor",
      view: "wallofhonor",
      title: "Wall of Honor",
      summary: clip(
        "A quiet wall of member tributes to the fallen — add a name, light a candle, and remember them on their day.",
      ),
      keywords: "wall of honor fallen tributes remember candle memorial names honor wall",
    },
    {
      section: "Spouse Connect",
      view: "spouseconnect",
      title: "Spouse Connect",
      summary: clip(
        "The spouses-only directory: spouses finding spouses who are living the same life — same branch, same season of it — to talk to, hang out with, or get through a deployment alongside.",
      ),
      keywords: "spouse connect spouses directory connect spouses community deployment friends spouse",
    },
    {
      section: "Deadlines & Countdowns",
      view: "deadlines",
      title: "Deadlines & Countdowns",
      summary: clip(
        "Your countdowns from your own dates: TAP, SkillBridge, the BDD window, intent-to-file expiry, ID card, and the January FPCA.",
      ),
      keywords: "deadlines countdowns countdown due dates tap skillbridge bdd intent to file id card fpca expiry reminders",
    },
    {
      section: "My Emergency Card",
      view: "emergency",
      title: "My Emergency Card",
      summary: clip(
        "Your private quick card: up to three emergency contacts with one-tap call buttons, your unit, self-reported blood type, allergies, and medications — filled in by you, visible only to you, never shared.",
      ),
      keywords: "my emergency card emergency contacts blood type allergies medications ice card quick card",
    },
    {
      section: "VA Claim Tracker",
      view: "claimtracker",
      title: "VA Claim Tracker",
      summary: clip(
        "Your private organizer for your own claims — stage, key dates, the intent-to-file one-year countdown, and an evidence checklist. Yours only, never shared, and not VA's status.",
      ),
      keywords: "va claim tracker claim tracker disability claim stage intent to file evidence checklist claims tracking",
    },
    {
      section: "My Service Timeline",
      view: "timeline",
      title: "My Service Timeline",
      summary: clip(
        "Your private career keepsake — the day you joined, boot camp, units, deployments, promotions, and the day it ended — oldest first, printable, and never shown to anyone else.",
      ),
      keywords: "my service timeline career timeline service timeline keepsake joined boot camp units deployments promotions printable",
    },
    {
      section: "Send Feedback",
      view: "feedback",
      title: "Send Feedback",
      summary: clip(
        "Tell the owner what's working, what's broken, what's missing, or what needs correcting in Battle Book.",
      ),
      keywords: "send feedback feedback report a problem suggestion correction contact the owner inbox",
    },
  );

  // Trails & Camping (coverage completion, Dec 5, 2026) — the
  // whole section shipped with NO hits at all: "trails", "camping",
  // and "famcamp" found everything except the finder, and
  // "alltrails" / "hipcamp" / "odr" / "blm" found nothing. One hit
  // per platform, official route, military-camping card, and guide,
  // built from trails.ts itself. Titles are the cards' own names
  // verbatim — TrailsView opens the tile that holds the card whose
  // name the hit carries (its focusCard mechanism, driven from
  // handleSearchHit via pendingCard). The section is open to all
  // three tracks, so "Trails & Camping" joins FUTURE_SEARCH_SECTIONS
  // and both Buddy scopes alongside this block.
  out.push({
    section: "Trails & Camping",
    view: "trails",
    title: "Trails & Camping",
    summary: clip(
      "The finder for trails, campsites, and military camping — for members, spouses, and future members alike. Type a place and it builds the real platforms' own search links; the platforms hold the live data, and this section routes you to them honestly.",
    ),
    keywords:
      "trails camping campsites hiking campgrounds finder outdoor recreation famcamps dispersed camping leave no trace find trails campsites near me",
  });
  for (const p of VERIFIED_SEARCH_PLATFORMS) {
    out.push({
      section: "Trails & Camping",
      view: "trails",
      title: p.name,
      summary: clip(`${p.coverage} ${p.lists}`),
      keywords:
        p.id === "recreation-gov"
          ? "recreation.gov recreation gov federal campgrounds booking permits passes national parks forest service blm"
          : p.id === "the-dyrt"
            ? "the dyrt dyrt campgrounds camping reviews dispersed famcamps"
            : "hiking project rei trails trail maps gps tracks hiking",
    });
  }
  for (const card of [NPS_CARD, CAMPENDIUM_CARD, STATE_PARKS_CARD, USFS_CARD, BLM_CARD]) {
    out.push({
      section: "Trails & Camping",
      view: "trails",
      title: card.name,
      summary: clip(`${card.coverage} ${card.lists}`),
      keywords:
        card.id === "nps"
          ? "national park service nps park finder parks findapark national parks"
          : card.id === "campendium"
            ? "campendium campgrounds dispersed camping boondocking dump stations cell coverage"
            : card.id === "state-parks"
              ? "state parks state park systems find a park official state campgrounds"
              : card.id === "usfs"
                ? "forest service usfs national forests recreation trails campgrounds"
                : "blm bureau of land management public land visit campgrounds dispersed",
    });
  }
  for (const p of ROUTE_ONLY_PLATFORMS) {
    out.push({
      section: "Trails & Camping",
      view: "trails",
      title: p.name,
      summary: clip(`${p.coverage} ${p.lists}`),
      keywords:
        p.id === "alltrails"
          ? "alltrails trails hiking trail maps elevation conditions"
          : p.id === "reserveamerica"
            ? "reserveamerica campground reservations state parks booking"
            : p.id === "hipcamp"
              ? "hipcamp private land camping farms ranches vineyards instant book"
              : p.id === "ioverlander"
                ? "ioverlander overlanding wild camping international overlander spots"
                : p.id === "park4night"
                  ? "park4night motorhome campervan rv overnight parking europe aires"
                  : "gaia gps hike directory topo maps navigation route planning",
    });
  }
  out.push(
    {
      section: "Trails & Camping",
      view: "trails",
      title: FAMCAMPS.name,
      summary: clip(FAMCAMPS.what),
      keywords: "famcamp famcamps military camping installation campgrounds rv parks mwr campground eligibility check ahead",
    },
    {
      section: "Trails & Camping",
      view: "trails",
      title: AFRC_ENTRY.name,
      summary: clip(AFRC_ENTRY.body),
      keywords: "afrc armed forces recreation centers shades of green hale koa edelweiss dragon hill resorts lodging",
    },
    {
      section: "Trails & Camping",
      view: "trails",
      title: ODR_ENTRY.name,
      summary: clip(ODR_ENTRY.body),
      keywords: "odr outdoor recreation rentals gear rental tents sleeping bags canoes kayaks campers boats mwr trips",
    },
    {
      section: "Trails & Camping",
      view: "trails",
      title: UNOFFICIAL_DIRECTORY.name,
      summary: clip(UNOFFICIAL_DIRECTORY.body),
      keywords: "militarycampgrounds.us unofficial military campgrounds directory rv parks verify with the base",
    },
    {
      section: "Trails & Camping",
      view: "trails",
      title: GUIDE_DISPERSED.name,
      summary: clip(GUIDE_DISPERSED.intro),
      keywords: "dispersed camping public land blm forest service 14 days permits lotteries free camping boondocking mvum",
    },
    {
      section: "Trails & Camping",
      view: "trails",
      title: GUIDE_BASE_TRAILS.name,
      summary: clip(GUIDE_BASE_TRAILS.start),
      keywords: "trails on base near bases installation trails range safety training areas closed ordnance isportsman hunting fishing",
    },
    {
      section: "Trails & Camping",
      view: "trails",
      title: GUIDE_OCONUS.name,
      summary: clip(GUIDE_OCONUS.coverage),
      keywords: "camping outside the united states overseas international wild camping legality sofa liberty policy off base",
    },
    {
      section: "Trails & Camping",
      view: "trails",
      title: GUIDE_LNT.name,
      summary: clip(GUIDE_LNT.intro),
      keywords: "leave no trace seven principles lnt outdoor ethics pack it out durable surfaces campfire wildlife",
    },
  );

  // War Stories (coverage completion, Dec 5, 2026) — the section
  // carried only its one feature hit: the documented stories, the
  // Medal of Honor routes and profiles, and the most-decorated
  // profiles had no hits of their own, so "audie murphy" found
  // nothing and "mary walker" found Maryland. One hit per item,
  // landing on the view (the This Day in History precedent — the
  // view carries the full collection). Member-only: the section
  // name is in no scoped shell's list.
  for (const s of DOCUMENTED_STORIES) {
    out.push({
      section: "War Stories",
      view: "warstories",
      title: s.title,
      summary: clip(`${s.person} · ${s.branch} · ${s.era} · ${s.summary}`),
      keywords: `${s.person} ${s.branch} ${s.era} documented story war stories`.toLowerCase(),
    });
  }
  for (const r of MOH_ROUTES) {
    out.push({
      section: "War Stories",
      view: "warstories",
      title: r.name,
      summary: clip(r.summary),
      keywords: "medal of honor recipients database lookup cmohs valor route",
    });
  }
  for (const p of MOH_PROFILES) {
    out.push({
      section: "War Stories",
      view: "warstories",
      title: p.name,
      summary: clip(`${p.rank} · ${p.branch} · ${p.conflict} · ${p.placeDate} · ${p.summary}`),
      keywords: "medal of honor recipient profile moh citation",
    });
  }
  for (const p of DECORATED_PROFILES) {
    out.push({
      section: "War Stories",
      view: "warstories",
      title: p.name,
      summary: clip(`${p.branch} · ${p.era} · ${p.decorations}`),
      keywords: "most decorated unranked decorated profile war stories",
    });
  }

  // 1371 Source Decks (coverage completion, Dec 5, 2026) — the
  // topic index inside the 1371 Combat Engineer Library entry
  // (DeckTopicSearch: 166 topics, each opening its deck on the
  // exact slide) was reachable only from inside the entry:
  // "revetment" and "breaching" found nothing from Home. One hit
  // per topic plus one for the index itself, all deep-linking to
  // the entry that holds it (mosId). The deck search renders on
  // the member layer only, so the section name stays out of every
  // scoped shell's list.
  out.push({
    section: "1371 Source Decks",
    view: "mos",
    title: "Search the Source Decks — 1371 Combat Engineer",
    summary: clip(
      `The topic index of the USMC 1371 Combat Engineer source decks: ${DECK_TOPICS.length} topics across the decks — tap a topic inside the 1371 entry to open it on the exact slide.`,
    ),
    mosId: "usmc-1371",
    keywords: "1371 source decks slides topic index combat engineer decks deck topics search the decks",
  });
  for (const t of DECK_TOPICS) {
    out.push({
      section: "1371 Source Decks",
      view: "mos",
      title: t.topic,
      summary: clip(`${t.deckTitle} · ${t.slideStart === t.slideEnd ? `Slide ${t.slideStart}` : `Slides ${t.slideStart}–${t.slideEnd}`}`),
      mosId: "usmc-1371",
      keywords: t.keywords.toLowerCase(),
    });
  }

  // My Binder + What Changed + the Benefits household scope — the
  // Nov 10 features (final-phase find, Nov 10, 2026): these views
  // shipped with NO search rows at all, so "what changed", "my
  // binder", "print my binder" and "my household" returned nothing
  // relevant. One section hit each, in the established style. "My
  // Binder" and "What Changed" are added to FUTURE_SEARCH_SECTIONS
  // in App.tsx (both views are future-open); the household hit rides
  // the existing "Benefits" section, which is already in scope for
  // every shell that can open Benefits.
  out.push({
    section: "What Changed",
    view: "whatchanged",
    title: "What Changed — what's new, corrected, and improved in the book",
    summary: clip(
      "The running record of what was added and what got corrected in Battle Book, newest first — corrections included, in the open.",
    ),
    keywords: "what changed what's new changelog updates corrections new features recent changes",
  });
  out.push({
    section: "My Binder",
    view: "binder",
    title: "My Binder — your saved cards",
    summary: clip(
      "Every card you save, gathered in one place, grouped by section with its sources — private to your profile.",
    ),
    keywords: "binder my binder saved cards bookmarks collection saved",
  });
  out.push({
    section: "My Binder",
    view: "binder",
    title: "Print my Binder — your saved cards as one clean printout",
    summary: clip(
      "Print My Binder: a Battle Book cover with your branch and job, then your saved cards grouped by section with their sources, resolved live from your own Binder when the sheet opens.",
    ),
    keywords: "print binder printable printout print my binder print saved cards",
  });
  out.push({
    section: "Benefits",
    view: "benefits",
    title: "My household — two branches, one household",
    summary: clip(
      "Dual-military household? Set your partner's branch on your profile and Benefits, search, and section filters include their branch too — one household, both services' content, and search marks your partner's branch instead of calling it “Other branch.”",
    ),
    keywords: "my household household partner branch dual military spouse serves both branches partner's branch",
  });

  // Smart-Card Deck (Field Tools) — the printable pocket deck. Hits
  // land on Field Tools, whose header carries the deck panel. Member
  // scope only, like the rest of Field Tools.
  for (const p of DECK_PANELS) {
    out.push({
      section: "Field Tools",
      view: "fieldtools",
      title: p.n === 1 ? "Smart-Card Deck — Pocket Deck" : `Smart-Card Deck — ${p.title}`,
      summary: clip(p.note),
      keywords: "smart-card deck pocket deck printable cards cut guides medevac kill card range card signals knots comms",
    });
  }

  // Run Tracker — the Fitness hub's GPS tool has no reference cards
  // of its own, so without this hit "run tracker" surfaced exercise
  // cards instead of the tool itself. One feature hit, deep-linked
  // onto the runs tile (fitTile). Section name "Fitness" is in
  // neither the future nor the spouse search scope — the tracker is
  // a member profile tool.
  out.push({
    section: "Fitness",
    view: "fitness",
    title: "Run Tracker",
    summary: clip(
      "GPS runs with live time, distance, and pace and your route drawn as you run; Runner Navigation with foot-path routing and turn cues; Chase the Standard ghost pace; weekly missions, the branch run-rank ladder, the ribbon rack, and the virtual marches (Bataan, the Crucible, Okinawa, Nijmegen). Saved runs with route replay stay private to your profile.",
    ),
    fitTile: "runs",
    keywords:
      "run tracker gps run running log runs jogging miles pace route navigation chase the standard ghost pace missions run rank ribbons virtual march bataan crucible okinawa nijmegen saved runs route replay",
  });

  // Fitness Calculators — one hit per calculator/checker/entry, anchored
  // to its group (U.S. Tests / SOF & Assessment Checkers / Allied Tests)
  // inside the Fitness view (the view opens that group on arrival).
  // Section name "Fitness Calculators" is in the member scope and the
  // future-member scope (fitness prep is future-open); excluded from the
  // spouse scope by section name — spouse Fitness access is unchanged.
  for (const f of FIT_CALC_SEARCH) {
    out.push({
      section: "Fitness Calculators",
      view: "fitness",
      title: f.title,
      summary: clip(f.summary),
      anchor: f.anchor,
    });
  }

  // Nutrition — one hit per Fueling Education entry (17) and one per
  // food in the bundled USDA database, deep-linked to the card in
  // the Nutrition tile/view. The tracker and meal plans are private
  // per-profile tools, not reference cards, so they carry no hits of
  // their own — the education entry that teaches each guardrail is
  // the searchable surface.
  for (const n of NUTRITION_SEARCH) {
    out.push({
      section: "Nutrition",
      view: "fitness",
      title: n.title,
      summary: clip(n.summary),
      nutId: n.id,
      nutKind: n.kind,
      keywords: n.keywords,
    });
  }

  // Fitness depth — one hit per Exercise Library card, Warm-Up &
  // Cool-Down movement, and Stretching card, deep-linked to the card
  // in its Fitness tile. Section names are new (not in the future or
  // spouse search scopes), so future-member fitness reach stays
  // exactly as built and nothing leaks into spouse search.
  const FIT_SECTION: Record<string, string> = {
    exercise: "Exercise Library",
    warmup: "Warm-Up & Cool-Down",
    stretch: "Stretching",
  };
  for (const f of FITNESS_DEPTH_SEARCH) {
    out.push({
      section: FIT_SECTION[f.kind] ?? "Fitness",
      view: "fitness",
      title: f.title,
      summary: clip(f.summary),
      fitId: f.id,
      fitKind: f.kind,
      keywords: f.keywords,
    });
  }

  // Commissioning from the Ranks — one hit per route card, anchored
  // to its direction tile inside the section (the view opens that
  // tile on arrival). Summaries are the entries' own search
  // summaries: they carry the verdict wording where the pack rules
  // one (STA-21 ACTIVE, Flying CWO CLOSED, AF warrants NEW /
  // EVOLVING, Coast Guard figures WITHHELD, Space Force VERIFIED
  // NEGATIVE) and the Officer → Enlisted zero-programs finding. In
  // the member scope in full, the spouse scope in full
  // (family-decision reference), and the future-member scope as
  // aspirational reference (published routes only — the same cards).
  for (const t of COMM_TILES) {
    for (const e of t.entries) {
      out.push({
        section: "Commissioning from the Ranks",
        view: "commissioning",
        title: e.name,
        summary: clip(e.summary),
        anchor: t.label,
      });
    }
  }

  // Rank Charts — one hit per rank detail sheet, deep-landing on
  // the sheet (rankKey). Titles are the sheets' own Binder titles
  // ("{Branch} {grade} — {title}"); summaries lead with the grade
  // and the sheet's Typical field so searches for "CWO2 time in
  // grade" or "sergeant typical time" land on the right sheet.
  // Rank Charts is a member-only view: the section name is in
  // neither the future nor the spouse search scope, so nothing
  // leaks into those tracks.
  for (const s of RANK_SHEETS) {
    out.push({
      section: "Rank Charts",
      view: "ranks",
      title: `${s.branch} ${s.grade} — ${s.title}`,
      summary: clip(`${s.branch} ${s.grade} (${s.abbr}) promotion detail. Typical: ${s.typical}`),
      rankKey: s.key,
      keywords: `${s.abbr.toLowerCase()} ${s.grade.toLowerCase()} ${s.title.toLowerCase()} promotion time in grade time in service`,
      branch: s.branch,
    });
  }

  // Practice Trainers — one hit per trainer, deep-landing on that
  // trainer's setup (trainerId). Scope-only summaries: no drilled
  // content and no personal stats ever appear in a summary.
  out.push(
    {
      section: "Practice Trainers",
      view: "trainers",
      title: "Rank Insignia Trainer",
      summary: clip("Flashcards and quizzes over the Rank Charts: name the rank and branch from the insignia, branch filter included. Air Force warrants drill by text description only."),
      trainerId: "rank",
      keywords: "trainer trainers drill practice flashcards quiz insignia rank",
    },
    {
      section: "Practice Trainers",
      view: "trainers",
      title: "Knots Trainer",
      summary: clip("Flashcards and quizzes over the Knots library: name the knot from its dressed diagram, or pick the right diagram for a name. Family filter included."),
      trainerId: "knots",
      keywords: "trainer trainers drill practice flashcards quiz knots",
    },
    {
      section: "Practice Trainers",
      view: "trainers",
      title: "Signals Trainer",
      summary: clip("Flashcards and quizzes over the Hand & Arm Signals: name the signal from its poses, with family and service filters — USMC forms drill as published."),
      trainerId: "signals",
      keywords: "trainer trainers drill practice flashcards quiz signals hand arm",
    },
    {
      section: "Practice Trainers",
      view: "trainers",
      title: "General Orders Trainer",
      summary: clip("Flashcards and quizzes over the General Orders: recite each order verbatim — Army 3, Marine Corps 11, Navy 11, each exactly as its service publishes it."),
      trainerId: "generalorders",
      keywords: "trainer trainers drill practice flashcards quiz general orders sentry guard duty verbatim",
    },
  );

  // The seven Nov 9, 2026 additions — one hit per card, anchored to
  // its tile label so PackSectionView opens the tile and scrolls to
  // the card (data-card-anchor). Track scoping is by section display
  // name in App.tsx: COOL / Assignments / TSP are member + spouse;
  // Evaluations is member-only (its name is in no other scope);
  // Federal Jobs is member in full and spouse via its routed tiles
  // (the spouse scope lists the section name — the view itself hides
  // memberOnly tiles there); Parents & Loved Ones and ROTC &
  // Academies are future-track sections (their names are in
  // FUTURE_SEARCH_SECTIONS) and are not opened on member/spouse
  // shells at all. Pinned cards (the Red Cross card) carry no tile
  // anchor — they sit above the hub, where the hit lands.
  const PAYCHARTS_HITS: SearchHit[] = [
    {
      section: "Pay Charts & Rates",
      view: "paycharts",
      title: "Enlisted Pay Table — 2026",
      summary:
        "2026 DFAS monthly basic pay, enlisted grades " +
        ENLISTED_PAY.map((r) => r[0]).join(", ") +
        ", all 22 years-of-service columns. E-9 Over 12 = $7,066.50. E-7 Over 26 = $7,067.40. E-1 under 4 months $2,225.70.",
      anchor: "Enlisted Pay Table — 2026",
    },
    {
      section: "Pay Charts & Rates",
      view: "paycharts",
      title: "Warrant Officer Pay Table — 2026",
      summary:
        "2026 DFAS monthly basic pay, warrant grades " +
        WARRANT_PAY.map((r) => r[0]).join(", ") +
        ", all 22 years-of-service columns. W-3 Over 14 = $7,397.70.",
      anchor: "Warrant Officer Pay Table — 2026",
    },
    {
      section: "Pay Charts & Rates",
      view: "paycharts",
      title: "Officer Pay Table — 2026",
      summary:
        "2026 DFAS monthly basic pay, officer grades " +
        OFFICER_PAY.map((r) => r[0]).join(", ") +
        ", all 22 years-of-service columns. Caps: O-10 $18,999.90; O-7 to O-9 over-26-and-beyond $15,408.30. Cadet/midshipman pay $1,452.90.",
      anchor: "Officer Pay Table — 2026",
    },
    {
      section: "Pay Charts & Rates",
      view: "paycharts",
      title: "O-1E / O-2E / O-3E Pay Table — 2026",
      summary:
        "2026 DFAS monthly basic pay, prior-service officer grades " +
        OE_PAY.map((r) => r[0]).join(", ") +
        " — more than 4 years of active service as enlisted or warrant, or more than 1,460 points.",
      anchor: "O-1E / O-2E / O-3E Pay Table — 2026",
    },
    ...PAY_ROUTER_ENTRIES.map((e) => ({
      section: "Pay Charts & Rates",
      view: "paycharts" as const,
      title: e.name,
      summary: e.summary,
      anchor: "Allowances — Calculators Only",
    })),
    ...PAY_NOTES_ENTRIES.map((e) => ({
      section: "Pay Charts & Rates",
      view: "paycharts" as const,
      title: e.name,
      summary: e.summary,
      anchor: "Read First & Notes",
    })),
  ];

  const PACK_SECTIONS: PackSection[] = [
    COOL_SECTION,
    ASSIGNMENTS_SECTION,
    EVALS_SECTION,
    FEDJOBS_SECTION,
    TSP_SECTION,
    PARENTS_SECTION,
    ROTC_SECTION,
    CHANNELS_SECTION,
    VOLUNTEER_SECTION,
    PME_SECTION,
    RELIEF_SECTION,
    CHAPLAINS_SECTION,
    HONORS_SECTION,
    OCONUS_SECTION,
    // Closure Sweep (Nov 9, 2026) — Career + Life PackSections, same
    // one-hit-per-card deep-landing through tiles. Track scoping by
    // section display name: Board Prep and Writing Helpers are
    // member-only (in no other scope); IDES, CLEP/DANTES + JST,
    // Housing Pack, Car-Buying Guide, OPSEC & Social Media, and
    // Give-Back are member + spouse (names in BUDDY_SPOUSE_SECTIONS);
    // none of the eight is in the future scope.
    BOARD_SECTION,
    WRITING_SECTION,
    IDES_SECTION,
    CLEPJST_SECTION,
    HOUSING_SECTION,
    CARBUYING_SECTION,
    OPSEC_SECTION,
    GIVEBACK_SECTION,
    // Red-Team Gap Fills (Nov 9, 2026) — one hit per card through the
    // same PackSection loop. Track scoping by section display name:
    // Spouse Work Abroad & After a PCS, VA Caregiver Support & EFMP
    // Respite, Germany Living Guide, Building Credit From Zero,
    // General Orders, and Retiree Uniform & Ceremony are member +
    // spouse (names in BUDDY_SPOUSE_SECTIONS); Barracks Daily Life is
    // member-only (in no other scope); none is in the future scope.
    SPOUSEWORK_SECTION,
    CAREGIVER_SECTION,
    GERMANY_SECTION,
    CREDIT_SECTION,
    BARRACKS_SECTION,
    GO_SECTION,
    RETIREE_SECTION,
  ];

  // Closure Sweep — Field Tools reference entries. One hit per entry,
  // deep-landing through closureId onto the entry card in its tool.
  for (const e of LANDNAV) {
    out.push({
      section: "Land Navigation",
      view: "fieldtools",
      title: `${e.code} — ${e.title}`,
      summary: clip(e.body[0] ?? e.title),
      closureId: e.id,
    });
  }
  for (const e of FIRSTAID) {
    out.push({
      section: "First Aid & Buddy Aid",
      view: "fieldtools",
      title: `${e.code} — ${e.title}`,
      summary: clip(e.body[0] ?? e.title),
      closureId: e.id,
    });
  }
  for (const e of DRILL) {
    out.push({
      section: "Drill & Ceremonies",
      view: "fieldtools",
      title: `${e.code} — ${e.title}`,
      summary: clip(e.body[0] ?? e.title),
      closureId: e.id,
    });
  }

  // Closure Sweep — Phrase Cards on the My Installation OCONUS hubs.
  // One hit per card (section "My Installation" — in the member and
  // spouse scopes; the future track's My Installation is locked).
  // Every phrase rides in keywords (matched unclipped) so any word on
  // the card finds it; the summary stays a clipped preview. Korea's
  // gaps get NO keywords: a gap has no phrase to land on.
  for (const card of Object.values(PHRASE_CARDS)) {
    out.push({
      section: "My Installation",
      view: "installation",
      title: card.title,
      summary: clip(`${card.sub} ${card.rows.map((r) => `${r.english} ${r.phrase}`).join(" · ")}`),
      keywords: `phrase card phrases language ${card.place.toLowerCase()} ${card.rows.map((r) => `${r.english} ${r.phrase}`).join(" ").toLowerCase()}`,
    });
  }

  // Closure Sweep — OPSEC reporting recall: the reporting card's
  // summary is long and the iSALUTE route sits past the summary clip,
  // so the card also carries a keywords hit (PAYCHARTS_HITS pattern)
  // landing on the same tile and card.
  out.push({
    section: "OPSEC & Social Media",
    view: "opsec",
    title: "Where OPSEC concerns get reported (layered — no single hotline)",
    summary: clip("The layered reporting route: chain of command / unit OPSEC manager first, USMC MOST, Army iSALUTE for suspicious solicitation, COR for contractors, platform support for a compromised account. No DoD-wide OPSEC hotline exists."),
    anchor: "Reporting OPSEC Concerns",
    keywords: "isalute 1-800-225-5779 call-spy report opsec violation concern counterintelligence suspicious solicitation most mcioc",
  });
  for (const sec of PACK_SECTIONS) {
    for (const e of sec.pinned ?? []) {
      out.push({
        section: sec.title,
        view: sec.view,
        title: e.name,
        summary: clip(e.summary),
      });
    }
    for (const t of sec.tiles) {
      for (const e of t.entries) {
        out.push({
          section: sec.title,
          view: sec.view,
          title: e.name,
          summary: clip(e.summary),
          anchor: t.label,
          branch: branchNamedIn(t.label) ?? branchNamedIn(e.name) ?? undefined,
        });
      }
    }
    if (sec.checklist) {
      out.push({
        section: sec.title,
        view: sec.view,
        title: sec.checklist.title,
        summary: clip(sec.checklist.line),
        anchor: sec.checklist.tileLabel,
      });
    }
  }

  // Volunteer for Deployment — the readiness checklist items (the
  // checklist is pinned above the section's hub, so its hits anchor
  // to the checklist label and VolunteerView lands on the hub with
  // the checklist in view) plus one section-level keyword hit so the
  // plain-language asks ("volunteer", "sign up for a deployment",
  // "mobilize") land on the section even when no card title matches.
  // Track scoping is by section display name, exactly like the
  // PACK_SECTIONS hits above: member in full, spouse in full (the
  // name is in BUDDY_SPOUSE_SECTIONS), future excluded.
  for (const item of VOLUNTEER_READINESS) {
    out.push({
      section: "Volunteer for Deployment",
      view: "volunteer",
      title: item.title,
      summary: clip(item.text),
      anchor: VOLUNTEER_CHECKLIST_LABEL,
    });
  }
  out.push({
    section: "Volunteer for Deployment",
    view: "volunteer",
    title: "Volunteer for Deployment — where to go, by branch",
    summary: clip(
      "How to get on, sign up for, and volunteer for a deployment or active-duty tour: readiness first, then your branch's official board — MARFORRES Active Billets and ADOS for Marines, Tour of Duty (MOBCOP) for the Army, MyNavy HR augmentation and the IA family for the Navy, VRS via AFPC Secure / myFSS for the Air Force and Space Force, Direct Access Mobilization for the Coast Guard — always routed through your chain of command and S-1.",
    ),
    keywords:
      "volunteer deployment deploy mobilize mobilization ados sign up get on a deployment volunteer for deployment mrows tour of duty mobcop marforres active billets individual augmentee direct access vrs sourcing",
  });

  // PME & Leadership Schools — one section-level keyword hit so the
  // plain-language asks ("pme", "leadership school", "corporals
  // course") land on the section even when no card title matches.
  // Track scoping is by section display name, exactly like the
  // PACK_SECTIONS hits above: member in full, spouse in full (the
  // name is in BUDDY_SPOUSE_SECTIONS), future excluded.
  out.push({
    section: "PME & Leadership Schools",
    view: "pme",
    title: "PME & Leadership Schools — the courses behind the promotion gates",
    summary: clip(
      "Every leadership course on the promotion ladders, explained: what the course is, who attends and when (required to promote, required in grade, or expected), the resident and distance parts, length and location where an official source states them, and how a member gets enrolled — LCpl Seminar, Corporals Course, Sergeants School, and the EPME ladder; BLC, ALC, SLC, MLC, and the Sergeants Major Course; FLDC to the Senior Enlisted Academy; ALS, NCOA, SNCOA; ALP, LAMS, CPO Academy, SELC.",
    ),
    keywords:
      "pme professional military education epme leadership school leadership schools corporals course sergeants school lcpl seminar lance corporal seminar leading marines marinenet blc alc slc mlc basic leader course senior enlisted academy airman leadership school nco academy snco academy lams cpo academy chief petty officer academy selc fldc ildc aldc pmk-ee cornerstone ejpme schoolhouse promotion course distance education resident course",
  });

  // Corporals Course Study Library (Dec 4, 2026) — keyword recall
  // hits for the study entries and the NCO Creed: each guide's
  // signature terms (codes, MCDP 1's friction, the Gary Stein case,
  // MAGTF, BAMCIS) sit past the 220-char summary clip on the
  // PACK_SECTIONS hits above, so each entry also carries a
  // keywords hit landing on the SAME tile and card. Titles match
  // the entry names exactly.
  for (const e of CPL_COURSE_TILE.entries) {
    const kw = CPL_SEARCH_KEYWORDS[e.id];
    if (!kw) continue;
    out.push({
      section: "PME & Leadership Schools",
      view: "pme",
      title: e.name,
      summary: clip(e.summary),
      anchor: CPL_COURSE_TILE.label,
      branch: "Marine Corps",
      keywords: kw,
    });
  }

  // EPME4000 study pack (Dec 5, 2026) — the flashcards + study
  // questions panel at the top of the Study Library tile. One hit
  // for the pack itself: "flashcards" and every guide code ride in
  // keywords (matched unclipped), so "flashcards", "study
  // questions", and "<guide code> flashcards" all land on the tile
  // with the pack at the top. The per-guide hits above still land
  // a bare guide-code search on the guide's own card in the tile.
  out.push({
    section: "PME & Leadership Schools",
    view: "pme",
    title: "EPME4000 Flashcards & Study Questions — Corporals Course Study Pack",
    summary: clip(
      "Drill the Corporals Course material itself: 411 flashcards — the full course or one deck per student guide, with Know / Still-learning marks kept on your device — and the same 411 items as study questions, one chapter per guide under its learning outcome. Built from the guides' and workbooks' own text; not the MarineNet test questions.",
    ),
    anchor: CPL_COURSE_TILE.label,
    branch: "Marine Corps",
    keywords:
      "flashcards flash cards study questions study pack epme4000 drill deck decks quiz yourself know still learning corporals course cpl-ldr-2401a cpl-ldr-2401b cpl-ldr-2401c cpl-ldr-2401d cpl-ldr-2401e cpl-ldr-2401f cpl-comm-2461a cpl-comm-2462a cpl-admn-2442a cpl-admn-2442b cpl-wrfg-2421a cpl-wrfg-2421b cpl-wrfg-2422a cpl-wrfg-2422b cpl-wrfg-2422c cpl-wrfg-2422d cpl-wrfg-2422e cpl-wrfg-2423a cpl-wrfg-2424a",
  });

  // Per-guide pack hits (coverage audit P2, Dec 5, 2026): the
  // pack was indexed as the single hit above, so a guide's own
  // deck or question chapter had no door of its own — "2401B
  // flashcards" could only land on the whole pack. One flashcards
  // hit and one study-questions hit per student guide (the Creed
  // and the workbooks carry no deck of their own — workbook cards
  // ride in their companion guides' decks), anchored on the same
  // tile, whose pack panel sits at the top.
  for (const e of CPL_COURSE_TILE.entries) {
    if (e.id === "cpl-nco-creed" || e.id.startsWith("cpl-wb-")) continue;
    const kw = CPL_SEARCH_KEYWORDS[e.id] ?? "";
    out.push({
      section: "PME & Leadership Schools",
      view: "pme",
      title: `Flashcards — ${e.name}`,
      summary: clip(
        `The ${e.name} deck of the EPME4000 study pack: flashcards built from the guide's own text, drilled with Know / Still-learning marks kept on your device.`,
      ),
      anchor: CPL_COURSE_TILE.label,
      branch: "Marine Corps",
      keywords: `${kw} flashcards flash cards deck drill epme4000 study pack`,
    });
    out.push({
      section: "PME & Leadership Schools",
      view: "pme",
      title: `Study Questions — ${e.name}`,
      summary: clip(
        `The ${e.name} chapter of the EPME4000 study pack: study questions under the guide's own learning outcome, each answer revealed on tap. Built from the guide's own text.`,
      ),
      anchor: CPL_COURSE_TILE.label,
      branch: "Marine Corps",
      keywords: `${kw} study questions chapter epme4000 study pack`,
    });
  }

  // The Study Library tile itself — the per-entry hits above land
  // on individual guides, but "study library" / "study book" typed
  // plain should land on the shelf as a whole: one hit titled for
  // the tile, anchored to it, carrying the reader vocabulary
  // (flip, save the PDF, worksheets) in keywords.
  out.push({
    section: "PME & Leadership Schools",
    view: "pme",
    title: "Corporals Course Study Library",
    summary: clip(
      "The Corporals Course's own shelf: the NCO Creed, all nineteen student guides, and the three student workbooks, each one a digital study book — open it to flip through the book's real pages in the reader, which remembers where you left off, or save the original PDF. The EPME4000 flashcards and study questions sit at the top of the tile.",
    ),
    anchor: CPL_COURSE_TILE.label,
    branch: "Marine Corps",
    keywords:
      "study library study book study books digital book reader read the guide save the pdf download pdf worksheets student guides workbooks page flip flip pages corporals course study library epme4000",
  });

  // Red-Team Gap Fills — keyword recall hits (the OPSEC / phrase-card
  // precedent): these cards' key terms sit past the 220-char summary
  // clip, so each also carries a keywords hit landing on the SAME
  // tile and card. Titles match the entry names exactly.
  out.push(
    {
      section: "Spouse Work Abroad & After a PCS",
      view: "spousework",
      title: "What SOFA status means for a dependent who wants to work in Germany",
      summary: clip("SOFA status for a dependent who wants to work in Germany: the SOFA certificate in the passport, exemption from the German Residence Act and from a labor permit, and why you do not register at Town Hall."),
      anchor: "SOFA & Working in Germany",
      keywords: "sofa spouse employment germany work permit dependent labor",
    },
    {
      section: "Spouse Work Abroad & After a PCS",
      view: "spousework",
      title: "Working on the German economy",
      summary: clip("Working on the German economy: no SOFA status in the job, German taxes and social insurance, and the 11-digit IdNr through the BZSt."),
      anchor: "SOFA & Working in Germany",
      keywords: "idnr tax identification number bzst german economy job social insurance minijob",
    },
    {
      section: "Spouse Work Abroad & After a PCS",
      view: "spousework",
      title: "The general rule: quitting to follow a relocating service member",
      summary: clip("Unemployment insurance after a spouse quits to follow a PCS: state law decides — 46 states have passed laws that may qualify a spouse who resigns to move with the service member, per the Coast Guard Spouse Employment Program page."),
      anchor: "Unemployment After a PCS Quit",
      keywords: "unemployment insurance pcs quit resign move spouse benefits claim",
    },
    {
      section: "VA Caregiver Support & EFMP Respite",
      view: "caregiver",
      title: "Program of Comprehensive Assistance for Family Caregivers (PCAFC)",
      summary: clip("PCAFC: the 70% rating test, Form 10-10CG, CHAMPVA, and the stipend as VA's published formula — OPM GS grade 4 step 1 locality rate divided by 12, Level One x0.625, Level Two x1.00. No dollar figure is published by VA."),
      anchor: "VA Caregiver Programs (PCAFC + PGCSS)",
      keywords: "pcafc stipend formula champva caregiver payment 10-10cg grade 4 step 1 locality",
    },
    {
      section: "Germany Living Guide",
      view: "germany",
      title: "Utility-bill VAT relief — UTAP, not VAT forms",
      summary: clip("UTAP: tax-free utilities in Germany through the Tax Relief Office — electricity, gas, and water — not through NF-1 / NF-2 VAT forms."),
      anchor: "VAT Relief & UTAP",
      keywords: "utap utilities germany electricity gas water tax relief nebenkosten",
    },
    {
      section: "Germany Living Guide",
      view: "germany",
      title: "EU pet passport — after arrival",
      summary: clip("The EU pet passport is issued after arrival in the EU by an authorised vet — entry from the U.S. is on the EU animal health certificate."),
      anchor: "Bringing a Pet to Germany",
      keywords: "eu pet passport germany dog cat ferret travel",
    },
    {
      section: "Germany Living Guide",
      view: "germany",
      title: "German driving age and why a U.S. teen license does not simply transfer",
      summary: clip("Teen driving in Germany: a valid U.S. license plus the USAREUR license; the minimum age conflicts across official pages — 17 vs. 18 — and prints both sides."),
      anchor: "Teenagers in Germany",
      keywords: "teenager teen driving usareur license germany 17 18 pov",
    },
    {
      section: "Retiree Uniform & Ceremony",
      view: "retireewear",
      title: "The flag: how the retirement flag is provided, and the flown-flag option",
      summary: clip("The retirement flag the service presents at no cost by statute, and the separate Capitol-flown keepsake flag ordered through a member of Congress."),
      anchor: "Retirement Ceremony Planning",
      keywords: "retirement flag capitol flown congress presented nsn 8345-00-656-1435",
    },
    {
      section: "Retiree Uniform & Ceremony",
      view: "retireewear",
      title: "Shadow box: pointers only — official sources are thin",
      summary: clip("No official shadow-box how-to exists; the Navy's MILPERSMAN note says shadow boxes are gifts paid from separate resources, not official funds."),
      anchor: "Retirement Ceremony Planning",
      keywords: "shadowbox shadow box display case flag medals gift",
    },
  );

  // Personalization build — the synonym layer (ux-reorg.md §B.6.1):
  // plain words members actually type, mapped to the sections and
  // cards that answer them. Match-only: the words ride in `keywords`
  // (the established keywords-hit precedent), never printed as titles.
  // Each door hit lands on its section (anchored to its group where
  // the group is the answer). Section names match the sections' own
  // display names so track scoping applies exactly as for real hits.
  for (const row of SYNONYM_ROWS) {
    for (const h of row.hits) {
      out.push({ ...h, summary: clip(h.summary), keywords: row.words.join(" ") });
    }
  }

  // Library Phase 1 (Dec 5, 2026) — the Library hub's shelves and
  // every catalog item (libraryData.ts): the six branch reading
  // lists, the doctrine starter set, the survival collection, the
  // five Bible versions, the Language Lab languages (four in
  // Phase 1; German and French joined in the Dec 5 additions
  // wave, and the second doctrine set with them), and the
  // Screen Room canon. One hit per item, deep-landing on the item's
  // detail in its shelf (libraryId), plus one door hit per shelf
  // (libraryShelf) and one for the hub itself. Titles/subtitles/tags
  // carry the match; the description rides the summary. These hits
  // also power the Library hub's own search (runLibrarySearch
  // filters the same scored index to view "library").
  const LIB_BRANCH: Record<string, string> = {
    USMC: "Marine Corps",
    Army: "Army",
    Navy: "Navy",
    "Air Force": "Air Force",
    "Coast Guard": "Coast Guard",
    "Space Force": "Space Force",
  };
  const shelfName = (id: string): string =>
    LIBRARY_SHELVES.find((s) => s.id === id)?.name ?? "Library";
  out.push({
    section: "Library",
    view: "library",
    title: "Library",
    summary: clip(
      "The Library hub: seven shelves — MOS & Specialties, Study Resources, the Reading Room (branch reading lists and doctrine in full), Language Lab, the Bible in five public-domain versions, the Screen Room, and Fieldcraft & Survival.",
    ),
    keywords:
      "library shelves books reading room screen room bible language lab survival doctrine study resources hub",
  });
  for (const s of LIBRARY_SHELVES) {
    if (s.id === "mos") continue; // MOS jobs carry their own mosId hits.
    out.push({
      section: s.name,
      view: "library",
      title: s.name,
      summary: clip(s.blurb),
      libraryShelf: s.id,
      keywords:
        s.id === "study"
          ? "study resources corporals course study library epme4000 guides workbooks flashcards"
          : s.id === "reading"
            ? "reading room reading lists commandant chief of staff cno csaf books doctrine"
            : s.id === "bible"
              ? "bible scripture kjv king james versions testament psalms genesis"
              : s.id === "language"
                ? "language lab spanish japanese korean arabic german french learn a language phrases flashcards quiz review lessons"
                : s.id === "screen"
                  ? "screen room movies films series documentaries watch canon"
                  : "fieldcraft survival off-grid foraging manuals fm 21-76 canning",
    });
  }
  for (const item of LIBRARY_ITEMS) {
    const tagWords = item.tags
      .map((t) => (t.startsWith("genre:") || t.startsWith("conflict:") ? t.slice(t.indexOf(":") + 1) : t))
      .join(" ");
    const branchTag = item.tags.find((t) => LIB_BRANCH[t]);
    out.push({
      section: shelfName(item.shelf),
      view: "library",
      title: item.title,
      summary: clip(item.description),
      libraryId: item.id,
      branch: branchTag ? LIB_BRANCH[branchTag] : undefined,
      keywords: [item.subtitle ?? "", item.collection ?? "", tagWords, item.rating ?? ""]
        .join(" ")
        .replace(/\s+/g, " ")
        .trim(),
    });
  }

  // Library Phase 2 (Dec 5, 2026) — Language Lab lessons: one hit
  // per language per mode (flashcards / quiz / phrases & review),
  // each deep-landing on that language's detail (libraryId), where
  // the lab opens at the member's picked level. Titles carry the
  // language name so "spanish flashcards", "japanese quiz",
  // "arabic phrases" land on the right language in BOTH the Home
  // global index and the Library hub's own search (these hits are
  // view "library", so runLibrarySearch picks them up too). Card
  // and question counts are computed from the shipped content.
  for (const item of LIBRARY_ITEMS) {
    if (item.shelf !== "language") continue;
    const content = LANGUAGE_CONTENT[item.id];
    if (!content) continue;
    const totalCards = LANG_LEVEL_IDS.reduce((n, lv) => n + content.levels[lv].cards.length, 0);
    const levelWords = LANG_LEVEL_IDS.map((lv) => LANG_LEVEL_LABEL[lv].toLowerCase()).join(" ");
    const nativeWord = (item.subtitle ?? "").split("·")[0]!.trim().toLowerCase();
    out.push({
      section: "Language Lab",
      view: "library",
      title: `${item.title} Flashcards`,
      summary: clip(
        `${totalCards} flashcards for ${item.title} in the Language Lab — Beginner, Intermediate, and Advanced decks with tap-to-flip cards, Know it / Still learning marks, and a listen button that speaks each phrase.`,
      ),
      libraryId: item.id,
      keywords: `${item.title.toLowerCase()} ${nativeWord} flashcards flash cards vocabulary words phrases learn language lab ${levelWords}`,
    });
    out.push({
      section: "Language Lab",
      view: "library",
      title: `${item.title} Quiz`,
      summary: clip(
        `An 8-question multiple-choice quiz per level for ${item.title} in the Language Lab, drawn from the same decks' vocabulary, with instant right/wrong feedback and a score at the end.`,
      ),
      libraryId: item.id,
      keywords: `${item.title.toLowerCase()} ${nativeWord} quiz test questions check knowledge learn language lab ${levelWords}`,
    });
    out.push({
      section: "Language Lab",
      view: "library",
      title: `${item.title} Phrases & Review`,
      summary: clip(
        `The ${item.title} phrase decks in the Language Lab: greetings, directions, and help-and-coordination sentences, plus a review deck that resurfaces every card you marked Still learning.`,
      ),
      libraryId: item.id,
      keywords: `${item.title.toLowerCase()} ${nativeWord} phrases review still learning speak say hello help directions language lab ${levelWords}`,
    });
  }

  out.push(...PAYCHARTS_HITS);

  return out;
}

// The index is built LAZILY, on first use, never at module load
// (boot fix, Dec 4, 2026): buildIndex() walks every data module in
// the book — thousands of hits with per-hit string work. Running it
// eagerly meant the phone paid that whole cost inside the bundle's
// first evaluation, before React could paint anything; on a slower
// phone webview the shell's loading screen cleared and the page sat
// on a black screen until evaluation finished — or never finished.
// Global Search, Battle Buddy, and the Discover carousel all reach
// the index through getSearchIndex(), after the shell has painted.
let cachedSearchIndex: SearchHit[] | null = null;

export function getSearchIndex(): SearchHit[] {
  if (!cachedSearchIndex) cachedSearchIndex = buildIndex();
  return cachedSearchIndex;
}

export type SearchGroup = { section: string; hits: SearchHit[] };

const PER_SECTION_CAP = 6;
const TOTAL_CAP = 48;
/** Best fuzzy-tier (tier 5) rows a single query keeps — the
 * display caps above bound the whole result set; this bounds the
 * near-miss tail within it. */
const FUZZY_CAP = 12;

/**
 * Ranked search: exact title/code matches first, then title keyword
 * matches, then summary keyword matches. Multi-word queries also match
 * when every word appears (title for tier 2, title+summary for tier 3).
 * Results come back grouped by section, in index (section) order.
 */
function normalizeCodeText(v: string): string {
  return v.replace(/[\s-]+/g, "").toUpperCase();
}

/** Bounded edit distance: true when a and b differ by at most one
 * insertion, deletion, or substitution (and are not identical). */
function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  if (la === lb) {
    // One substitution, or one adjacent transposition ("unifrom").
    let firstDiff = -1;
    let diffs = 0;
    for (let k = 0; k < la; k++) {
      if (a[k] !== b[k]) {
        diffs++;
        if (firstDiff < 0) firstDiff = k;
        if (diffs > 2) return false;
      }
    }
    if (diffs === 1) return true;
    if (diffs === 2) {
      const k = firstDiff;
      return a[k] === b[k + 1] && a[k + 1] === b[k] && k + 1 < la;
    }
    return false;
  }
  // One insertion / deletion.
  const short = la < lb ? a : b;
  const long = la < lb ? b : a;
  let x = 0;
  let y = 0;
  let skipped = false;
  while (x < short.length && y < long.length) {
    if (short[x] === long[y]) {
      x++;
      y++;
    } else {
      if (skipped) return false;
      skipped = true;
      y++;
    }
  }
  return true;
}

/* ----------------- Tolerant matching (Dec 5, 2026) -----------------
 * Christian's ask: "no matter what — a word, an abbreviated version
 * of a word, a title of anything in Battle Book — it should pop up."
 * The old scorer matched literal substrings of the raw query, so
 * partial words, abbreviations typed against spelled-out entries
 * (and the reverse), code fragments, and out-of-order multi-word
 * queries all missed entries that exist. The scorer below matches
 * per word, in tiers, against a prepared form of each hit:
 *
 * - Each hit's title / keywords / summary is word-split once (lazily,
 *   alongside the index's own lazy build — never at boot) and
 *   AUGMENTED with the abbreviation map: a field that spells out
 *   "lance corporal" also carries the token "lcpl", and a field that
 *   carries "lcpl" also carries "lance" + "corporal". The map is the
 *   app's own vocabulary — the EPME/JEPES/PES family, the guide-code
 *   stems, and the full rank-abbreviation set the Rank Charts print
 *   (Pvt…MGySgt, 2ndLt…Col, and the other branches' equivalents).
 * - A query token matches a field at a quality: exact word 30,
 *   abbreviation-expansion 24, word-prefix ("promo" → "promotion")
 *   20, the word as a prefix of the token ("promotions") 18,
 *   abbreviation prefix 16, substring 10, abbreviation substring 8.
 *   Prefix/substring need a 3+ character token, so short tokens only
 *   ever match whole words or abbreviations. Quality is what keeps
 *   the rank discipline: "sgt" is an exact word on the Sergeant
 *   sheet (30) but only a substring of SSgt/GySgt/MSgt (10), and
 *   "cpl" is exact for Corporal (30) against a substring of LCpl
 *   (10) — exact ranks surface first, the family follows.
 * - Hyphen-joined forms ("mett-tc", "cpl-wrfg", "2421a") also match
 *   against each field's whitespace segments with separators
 *   stripped, and a bare code fragment equal to — or the tail of — a
 *   code segment ("2421a" in "cplwrfg2421a") takes the top tier.
 */

/** Abbreviation ⇄ expansion, keyed by the abbreviation as typed
 * (lowercase, separators stripped by tokenization). Expansions are
 * the plain words of the spelled-out form. */
const ABBR_EXPANSIONS: Record<string, string> = {
  // Courses, programs, and the field vocabulary the book uses.
  pme: "professional military education",
  epme: "enlisted professional military education",
  jepes: "junior enlisted performance evaluation system",
  pes: "performance evaluation system",
  nco: "noncommissioned officer",
  snco: "staff noncommissioned officer",
  cosc: "combat operational stress control",
  magtf: "marine air ground task force",
  mett: "mission enemy terrain troops time civil",
  bamcis: "begin planning arrange reconnaissance make plan issue orders supervise",
  salute: "size activity location unit time equipment",
  tccc: "tactical combat casualty care",
  mos: "military occupational specialty",
  pt: "physical training",
  pft: "physical fitness test",
  cft: "combat fitness test",
  acft: "army combat fitness test",
  aft: "army fitness test",
  asvab: "armed services vocational aptitude battery",
  jst: "joint services transcript",
  ta: "tuition assistance",
  clep: "college level examination program",
  rotc: "reserve officers training corps",
  dd214: "discharge",
  les: "leave earnings statement",
  tsp: "thrift savings plan",
  bah: "basic allowance housing",
  sgli: "servicemembers group life insurance",
  scra: "servicemembers civil relief act",
  mla: "military lending act",
  pcs: "permanent change station",
  ets: "expiration term service",
  irr: "individual ready reserve",
  srb: "selective reenlistment bonus",
  mcmap: "marine corps martial arts program",
  macp: "modern army combatives program",
  opsec: "operations security",
  ucmj: "uniform code military justice",
  njp: "nonjudicial punishment",
  deers: "defense enrollment eligibility reporting system",
  cac: "common access card",
  ides: "integrated disability evaluation system",
  sbp: "survivor benefit plan",
  dla: "dislocation allowance",
  tle: "temporary lodging expense",
  tla: "temporary lodging allowance",
  oha: "overseas housing allowance",
  // Services, as typed.
  usmc: "marine corps",
  usaf: "air force",
  usn: "navy",
  uscg: "coast guard",
  ussf: "space force",
  usa: "army",
  // Guide-code stems (CPL-LDR / CPL-WRFG / CPL-COMM / CPL-ADMN).
  ldr: "leadership",
  wrfg: "warfighting",
  comm: "communication",
  admn: "administration",
  // Rank abbreviations — the set the Rank Charts print, USMC first,
  // then the other branches' equivalents the sheets use.
  pvt: "private",
  pfc: "private first class",
  lcpl: "lance corporal",
  cpl: "corporal",
  sgt: "sergeant",
  ssgt: "staff sergeant",
  gysgt: "gunnery sergeant",
  msgt: "master sergeant",
  "1stsgt": "first sergeant",
  sgtmaj: "sergeant major",
  mgysgt: "master gunnery sergeant",
  smmc: "sergeant major marine corps",
  "2ndlt": "second lieutenant",
  "1stlt": "first lieutenant",
  capt: "captain",
  maj: "major",
  ltcol: "lieutenant colonel",
  col: "colonel",
  bgen: "brigadier general",
  majgen: "major general",
  ltgen: "lieutenant general",
  gen: "general",
  pv1: "private",
  pv2: "private",
  spc: "specialist",
  spc1: "specialist",
  spc2: "specialist",
  spc3: "specialist",
  spc4: "specialist",
  sfc: "sergeant first class",
  msg: "master sergeant",
  "1sg": "first sergeant",
  sgm: "sergeant major",
  csm: "command sergeant major",
  sma: "sergeant major army",
  "2lt": "second lieutenant",
  "1lt": "first lieutenant",
  cpt: "captain",
  ltc: "lieutenant colonel",
  bg: "brigadier general",
  mg: "major general",
  ltg: "lieutenant general",
  sn: "seaman",
  sa: "seaman apprentice",
  sr: "seaman recruit",
  po3: "petty officer third class",
  po2: "petty officer second class",
  po1: "petty officer first class",
  cpo: "chief petty officer",
  scpo: "senior chief petty officer",
  mcpo: "master chief petty officer",
  mcpon: "master chief petty officer navy",
  mcpocg: "master chief petty officer coast guard",
  ens: "ensign",
  ltjg: "lieutenant junior grade",
  lt: "lieutenant",
  lcdr: "lieutenant commander",
  cdr: "commander",
  rdml: "rear admiral lower half",
  radm: "rear admiral",
  vadm: "vice admiral",
  adm: "admiral",
  ab: "airman basic",
  amn: "airman",
  a1c: "airman first class",
  sra: "senior airman",
  tsgt: "technical sergeant",
  smsgt: "senior master sergeant",
  cmsgt: "chief master sergeant",
  cmsaf: "chief master sergeant air force",
  cmssf: "chief master sergeant space force",
  wo1: "warrant officer",
  cw2: "chief warrant officer",
  cw3: "chief warrant officer",
  cw4: "chief warrant officer",
  cw5: "chief warrant officer",
  cwo2: "chief warrant officer",
  cwo3: "chief warrant officer",
  cwo4: "chief warrant officer",
  cwo5: "chief warrant officer",
};

const EXPANSION_WORDS: Record<string, string[]> = Object.fromEntries(
  Object.entries(ABBR_EXPANSIONS).map(([k, v]) => [k, v.split(" ")]),
);

type FieldPrep = {
  /** The field's own words (split on non-alphanumerics). */
  words: Set<string>;
  /** Words added by the abbreviation map, both directions. */
  aug: Set<string>;
  /** The abbreviation-map keys this field carries — literally, or
   * via a fully spelled-out expansion. The fuzzy tier matches
   * short typos against this known vocabulary. */
  abbrKeys: Set<string>;
  /** Whitespace-delimited segments, separators stripped ("mett-tc"
   * → "metttc", "cpl-wrfg-2421a" stays whole) — the joined forms a
   * hyphenated or code query is typed in. */
  segments: Set<string>;
  /** The segments that carry a digit — the code-like ones. */
  codeSegs: Set<string>;
};

function prepField(text: string): FieldPrep {
  const lower = text.toLowerCase();
  const words = new Set(lower.split(/[^a-z0-9]+/).filter(Boolean));
  const aug = new Set<string>();
  const abbrKeys = new Set<string>();
  for (const abbr of Object.keys(EXPANSION_WORDS)) {
    const exp = EXPANSION_WORDS[abbr];
    if (!exp) continue;
    if (words.has(abbr)) {
      abbrKeys.add(abbr);
      for (const w of exp) if (!words.has(w)) aug.add(w);
    } else if (exp.every((w) => words.has(w))) {
      aug.add(abbr);
      abbrKeys.add(abbr);
    }
  }
  const segments = new Set<string>();
  const codeSegs = new Set<string>();
  for (const rawSeg of lower.split(/\s+/)) {
    const seg = rawSeg.replace(/[^a-z0-9]+/g, "");
    if (seg.length >= 3) {
      segments.add(seg);
      if (/\d/.test(seg)) codeSegs.add(seg);
    }
  }
  return { words, aug, abbrKeys, segments, codeSegs };
}

type HitPrep = { title: FieldPrep; kw: FieldPrep; sum: FieldPrep };

/** Prepared hits, built once alongside the index's first use and
 * cached against that exact index array — the lazy discipline is
 * unchanged: nothing here runs at module load or at boot. */
let prepCache: { index: SearchHit[]; preps: HitPrep[] } | null = null;

function getPreps(): HitPrep[] {
  const index = getSearchIndex();
  if (!prepCache || prepCache.index !== index) {
    prepCache = {
      index,
      preps: index.map((hit) => ({
        title: prepField(hit.title),
        kw: prepField(hit.keywords ?? ""),
        sum: prepField(hit.summary),
      })),
    };
  }
  return prepCache.preps;
}

/** How well one query token matches one field, best first: exact
 * word 30 · abbreviation-expansion word 24 · the token is a prefix
 * of a word ("promo" → "promotion") 20 · a word is a prefix of the
 * token ("promotions" → "promotion") 18 · abbreviation prefix 16 ·
 * substring 10 · abbreviation substring 8 · no match 0. Prefix and
 * substring matching need a 3+ character token. */
function tokenQuality(token: string, f: FieldPrep): number {
  if (f.words.has(token)) return 30;
  if (f.aug.has(token)) return 24;
  if (token.length < 3) return 0;
  let best = 0;
  for (const w of f.words) {
    if (w.length > token.length && w.startsWith(token)) return 20;
    if (w.length >= 4 && token.length > w.length && token.startsWith(w)) best = Math.max(best, 18);
    else if (w.includes(token)) best = Math.max(best, 10);
  }
  if (best > 0) return best;
  for (const w of f.aug) {
    if (w.length > token.length && w.startsWith(token)) return 16;
    if (w.includes(token)) best = Math.max(best, 8);
  }
  return best;
}

const ABBR_KEY_SET = new Set(Object.keys(ABBR_EXPANSIONS));

/** True when every character of `needle` appears in `hay`, in
 * order but not necessarily adjacent ("bmcs" inside "bamcis").
 * Equal length is excluded — that is an exact word, matched by
 * the tiers above, never by the fuzzy tier. */
function isSubsequence(needle: string, hay: string): boolean {
  if (needle.length >= hay.length) return false;
  let i = 0;
  for (let j = 0; j < hay.length && i < needle.length; j++) {
    if (hay[j] === needle[i]) i += 1;
  }
  return i === needle.length;
}

/**
 * Fuzzy points for one unmatched query token against one hit's
 * prepared title/keywords — 0 when the token is out of reach:
 *
 *   6  one edit from a title word or a title abbreviation key
 *   4  one edit from a keywords word or a keywords abbreviation key
 *   3  a subsequence of a title word or title abbreviation key
 *   2  a subsequence of a keywords abbreviation key
 *
 * A token needs 4+ characters to fuzz at all. The first wave's
 * 5+ rule survives for what it was protecting — summary/body
 * words are never fuzzy candidates, at any length — while the
 * 4-character reach extends only to the app's KNOWN vocabulary
 * (title/keywords words and the abbreviation map's keys): a
 * 4-letter typo of a known abbreviation ("jpes" for JEPES, found
 * via the key the 2442A title carries through its spelled-out
 * expansion) is exactly the abbreviated-version case Christian
 * asked for, while free fuzz on short tokens floods. One guard:
 * a token that IS an abbreviation key ("lcpl") never fuzz-matches
 * a different key ("cpl"), in either candidate set — the typed
 * abbreviation means itself, so the Corporal sheet stays out of
 * an "lcpl" search even though its keywords carry "cpl".
 */
function fuzzyTokenPoints(t: string, p: HitPrep): number {
  if (t.length < 4) return 0;
  const tokenIsKey = ABBR_KEY_SET.has(t);
  const nearEdit = (cands: Set<string>, minLen: number): boolean => {
    for (const w of cands) {
      if (w.length < minLen) continue;
      if (tokenIsKey && ABBR_KEY_SET.has(w)) continue;
      if (Math.abs(w.length - t.length) <= 1 && withinOneEdit(t, w)) return true;
    }
    return false;
  };
  const nearSubseq = (cands: Set<string>): boolean => {
    for (const w of cands) {
      if (tokenIsKey && ABBR_KEY_SET.has(w)) continue;
      if (isSubsequence(t, w)) return true;
    }
    return false;
  };
  // A typo of a TITLE word or key earns more than one of a
  // keywords word or key, so "promtion" surfaces The Promotion
  // System ahead of the rank sheets that merely carry "promotion"
  // in their keywords.
  if (nearEdit(p.title.words, 4) || nearEdit(p.title.abbrKeys, 3)) return 6;
  if (nearEdit(p.kw.words, 4) || nearEdit(p.kw.abbrKeys, 3)) return 4;
  if (nearSubseq(p.title.words) || nearSubseq(p.title.abbrKeys)) return 3;
  if (nearSubseq(p.kw.abbrKeys)) return 2;
  return 0;
}

/** The identity of the card a hit opens — two index hits for the
 * same card (a PackSection hit and its keywords-recall twin) are
 * one result, never two rows. */
function targetKey(hit: SearchHit): string {
  return [
    hit.view,
    hit.title,
    hit.anchor ?? "",
    hit.mosId ?? "",
    hit.partnerId ?? "",
    hit.knotId ?? "",
    hit.signalId ?? "",
    hit.fitId ?? "",
    hit.fitTile ?? "",
    hit.nutId ?? "",
    hit.rankKey ?? "",
    hit.trainerId ?? "",
    hit.closureId ?? "",
    hit.toolId ?? "",
    hit.libraryId ?? "",
    hit.code ?? "",
  ].join("|");
}

/**
 * Score every hit for a query. Tiers: 0 exact title/code (code
 * comparison is space/dash-normalized, so "03 11" and "0311" both
 * resolve — §B.6.2; a bare code fragment equal to a title/keywords
 * code segment or its tail — "2421a" — also lands here), 1 every
 * token matches the title (any quality above) or the query's joined
 * form is a title/keywords segment, 2 every token matches title or
 * keywords, 3 every token matches title, keywords, or summary,
 * 4 most tokens match somewhere (at least one in title/keywords),
 * 5 fuzzy (misspellings of the known vocabulary — one edit from a
 * title/keywords word or an abbreviation-map key, tokens of 4+
 * characters, or a subsequence of the same vocabulary at the
 * lowest rung — or one edit from a job code; the lowest tier,
 * never outranking an exact or partial hit, and capped at
 * FUZZY_CAP rows). Within a tier: branch-first
 * (§B.6.3), then match quality, then index order. Global search
 * ALWAYS searches everything (H-2): no scope or filter is applied
 * here; `branch` only orders within a tier. Duplicate index hits
 * for the same target collapse to the best-ranked one.
 */
function scoreHits(
  rawQuery: string,
  opts?: { branch?: string; partnerBranch?: string },
): { hit: SearchHit; tier: number; idx: number }[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = [...new Set(q.split(/[^a-z0-9]+/).filter(Boolean))];
  if (!tokens.length) return [];
  const qCode = normalizeCodeText(q);
  const phraseNorm = qCode.toLowerCase();
  const singlePhrase = !/\s/.test(rawQuery.trim());
  const myBranch = opts?.branch ? normalizeBranch(opts.branch) : null;
  const partnerBranch = opts?.partnerBranch ? normalizeBranch(opts.partnerBranch) : null;

  const index = getSearchIndex();
  const preps = getPreps();
  const scored: { hit: SearchHit; tier: number; quality: number; idx: number }[] = [];
  index.forEach((hit, idx) => {
    const p = preps[idx];
    if (!p) return;
    const title = hit.title.toLowerCase();
    const summary = hit.summary.toLowerCase();
    const keywords = hit.keywords ?? "";
    let tier = -1;
    let quality = 0;

    if ((hit.code && (hit.code.toLowerCase() === q || normalizeCodeText(hit.code) === qCode)) || title === q) {
      tier = 0;
    } else if (singlePhrase && phraseNorm.length >= 4) {
      // Code-fragment equality: "2421a" is the tail of the guide's
      // code segment "cplwrfg2421a"; "1371"-style bare codes and
      // full codes ("cplwrfg2421a") equal their segment outright.
      for (const seg of [...p.title.codeSegs, ...p.kw.codeSegs]) {
        if (seg === phraseNorm || seg.endsWith(phraseNorm)) {
          tier = 0;
          break;
        }
      }
    }

    if (tier < 0) {
      let allTitle = true;
      let allTitleKw = true;
      let allAny = true;
      let matched = 0;
      let matchedStrong = 0;
      let qSum = 0;
      const unmatched: string[] = [];
      for (const t of tokens) {
        const qt = tokenQuality(t, p.title);
        const qk = tokenQuality(t, p.kw);
        const qs = tokenQuality(t, p.sum);
        const best = Math.max(qt, qk * 0.7, qs * 0.4);
        if (qt <= 0) allTitle = false;
        if (qt <= 0 && qk <= 0) allTitleKw = false;
        if (best <= 0) {
          allAny = false;
          unmatched.push(t);
        } else {
          matched += 1;
          if (qt > 0 || qk > 0) matchedStrong += 1;
        }
        // Quality SUMS across fields (title full, keywords 0.7,
        // summary 0.4): a hit carrying the token in more of its own
        // text outranks one that reaches it only through the
        // abbreviation map — this is what puts the Corporal sheet
        // (raw "cpl" in its keywords and summary) ahead of the LCpl
        // sheet (augmentation only) on "cpl", while both stay
        // behind nothing else in their tier.
        qSum += qt + qk * 0.7 + qs * 0.4;
      }

      // Joined-form match for a single hyphenated/code query:
      // "mett-tc" tokenizes apart, but its joined form is a segment
      // of the hit that carries it.
      let segmentHit = false;
      if (singlePhrase && phraseNorm.length >= 4) {
        if (p.title.segments.has(phraseNorm) || p.kw.segments.has(phraseNorm)) segmentHit = true;
        else {
          for (const seg of [...p.title.segments, ...p.kw.segments]) {
            if (seg.length > phraseNorm.length && seg.includes(phraseNorm)) {
              segmentHit = true;
              break;
            }
          }
        }
      }

      if (allTitle) tier = 1;
      else if (allTitleKw) tier = 2;
      else if (allAny) tier = 3;
      else if (tokens.length >= 2 && matched >= Math.ceil(tokens.length / 2) && matchedStrong >= 1) tier = 4;
      else {
        // Fuzzy tier: every token either matched somewhere or sits
        // within fuzzy reach of the hit's title/keywords vocabulary
        // (fuzzyTokenPoints — one edit, or as a last rung a
        // subsequence, against title/keywords words and the
        // abbreviation map's keys), with at least one token needing
        // the fuzz. Tokens under 4 characters never fuzz — prefix
        // and substring matching already cover their near misses,
        // and short-token fuzz floods.
        let fuzzyOk = true;
        let usedFuzzy = false;
        let fuzzyQuality = 0;
        for (const t of unmatched) {
          const pts = fuzzyTokenPoints(t, p);
          if (pts <= 0) {
            fuzzyOk = false;
            break;
          }
          fuzzyQuality += pts;
          usedFuzzy = true;
        }
        if (fuzzyOk && usedFuzzy) {
          tier = 5;
          qSum += fuzzyQuality;
        }
        else if (
          tokens.length === 1 &&
          qCode.length >= 4 &&
          hit.code &&
          withinOneEdit(qCode.toLowerCase(), normalizeCodeText(hit.code).toLowerCase())
        ) {
          tier = 5;
        }
      }

      if (tier >= 0) {
        quality =
          qSum +
          (title.includes(q) ? 40 : keywords.includes(q) ? 20 : summary.includes(q) ? 10 : 0) +
          (segmentHit ? 30 : 0);
        if (segmentHit && tier > 1) tier = 1;
      }
    }
    if (tier >= 0) scored.push({ hit, tier, quality, idx });
  });
  scored.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (myBranch) {
      // Household ordering (red-team round 2, F-1): own branch first,
      // the partner branch second, other branches after. A single-
      // branch profile passes no partnerBranch and orders exactly as
      // before.
      const rankOf = (br: string | string[] | undefined): number => {
        const bs = Array.isArray(br) ? br.map((x) => normalizeBranch(x)) : br != null ? [normalizeBranch(br)] : [];
        if (bs.some((x) => x === myBranch)) return 0;
        if (partnerBranch && bs.some((x) => x === partnerBranch)) return 1;
        return 2;
      };
      const aRank = rankOf(a.hit.branch);
      const bRank = rankOf(b.hit.branch);
      if (aRank !== bRank) return aRank - bRank;
    }
    if (a.quality !== b.quality) return b.quality - a.quality;
    return a.idx - b.idx;
  });
  // One row per target: the same card indexed twice (a PackSection
  // hit and its keywords-recall twin) keeps only its best-ranked
  // instance. Fuzzy-tier rows are additionally capped: they sort
  // last by construction, and a query with real tier 0–4 hits
  // keeps at most FUZZY_CAP of them, so a near-miss never floods
  // a result set that already has answers.
  const seen = new Set<string>();
  let fuzzyKept = 0;
  return scored.filter((s) => {
    const key = targetKey(s.hit);
    if (seen.has(key)) return false;
    seen.add(key);
    if (s.tier >= 5) {
      fuzzyKept += 1;
      if (fuzzyKept > FUZZY_CAP) return false;
    }
    return true;
  });
}

export function runGlobalSearch(rawQuery: string, opts?: { branch?: string; partnerBranch?: string }): SearchGroup[] {
  const scored = scoreHits(rawQuery, opts);

  const groups: SearchGroup[] = [];
  const bySection = new Map<string, SearchGroup>();
  let total = 0;
  for (const s of scored) {
    if (total >= TOTAL_CAP) break;
    let g = bySection.get(s.hit.section);
    if (!g) {
      g = { section: s.hit.section, hits: [] };
      bySection.set(s.hit.section, g);
      groups.push(g);
    }
    if (g.hits.length >= PER_SECTION_CAP) continue;
    g.hits.push(s.hit);
    total += 1;
  }
  return groups;
}

/**
 * Library-scoped search (Library Phase 1, Addendum 3): the SAME
 * scoring engine as global search — partial words, abbreviations
 * both ways, code fragments, any-order tokens, typo tolerance —
 * over the Library's slice of the index only (view "library":
 * shelf doors + every catalog item). Returns hits in ranked order;
 * the hub renders them as rich cards and applies any active genre
 * filter on top. Global (Home) search is unchanged and still covers
 * the Library as part of everything.
 */
export function runLibrarySearch(rawQuery: string, opts?: { branch?: string }): SearchHit[] {
  const scored = scoreHits(rawQuery, opts);
  const out: SearchHit[] = [];
  for (const s of scored) {
    if (s.hit.view !== "library") continue;
    out.push(s.hit);
    if (out.length >= 48) break;
  }
  return out;
}

/**
 * Zero-result rescue (§B.6.4): the closest fuzzy matches across the
 * whole index, one per section, best tier first — so a misspelled or
 * near-miss query always offers a next tap instead of a dead end.
 */
export function closestMatches(rawQuery: string, opts?: { branch?: string; partnerBranch?: string }): SearchHit[] {
  const scored = scoreHits(rawQuery, opts);
  const seen = new Set<string>();
  const out: SearchHit[] = [];
  for (const s of scored) {
    if (seen.has(s.hit.section)) continue;
    seen.add(s.hit.section);
    out.push(s.hit);
    if (out.length >= 5) break;
  }
  return out;
}
