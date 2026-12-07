/* ------------------------------------------------------------------ */
/* The Trials — client display mirror of server/src/trialsLogic.ts.  */
/* Definitions, stories, and prompts live here for rendering; every  */
/* judgment (progress, grading, witnessing, bonuses) is the         */
/* server's. Stories are told straight from the design doc           */
/* (~/workspace/battle-book/trials-series-design.md): names, dates,   */
/* verified numbers, disagreements printed where sources disagree.   */
/*                                                                   */
/* FREE forever — nothing in the Trials is sold, gated, or locked    */
/* behind any cosmetic. Seasonal spotlights reorder the list; they   */
/* never lock a Trial.                                               */
/* ------------------------------------------------------------------ */

import { LEGENDS_TIERS, type LegendsTier } from "./legendsCards";

export type Rarity = LegendsTier;

export const RARITY_LADDER = LEGENDS_TIERS.map((t) => ({
  id: t.tier as Rarity,
  label: t.label.toUpperCase(),
  color: t.color,
}));

export const RARITY_BY_ID = new Map(RARITY_LADDER.map((r) => [r.id, r]));

/** Printed on every Trial screen, per the standing safety rule. */
export const TRIAL_SAFETY_LINE =
  "Stop if you feel chest pain, dizziness, or confusion. Hydrate. This honors them — it is not worth injuring yourself.";

/** Carried permanently on the memorial Trial screens (Murph, Chad). */
export const CRISIS_LINE =
  "If you are struggling, call or text 988 (Suicide & Crisis Lifeline) or call 988 and press 1 for the Veterans Crisis Line. Asking for help is a strength move.";

export type TrialKind =
  | "built"
  | "gps-window"
  | "gps-carries"
  | "split-reps"
  | "gps-session"
  | "witness-reps"
  | "journal"
  | "test"
  | "streak";

export interface TrialDivision {
  id: string;
  name: string;
  rarity: Rarity;
  targetLabel: string;
}

export interface TrialDef {
  id: string;
  number: number;
  name: string;
  ribbonName: string;
  kind: TrialKind;
  oneLiner: string;
  windowLabel: string;
  colors: [string, string, string];
  divisions: TrialDivision[];
  cardId: string | null;
  cardName: string | null;
  /** The story, told straight — short paragraphs. */
  story: string[];
  /** Trial-specific safety notes (beyond the standing line). */
  safety: string[];
  /** Honesty notes printed on the Trial page (source disagreements,
   * integrity notes, privacy notes). */
  notes: string[];
  /** Verification summary for the card/detail header. */
  verificationLabel: string;
}

export const TRIALS: TrialDef[] = [
  {
    id: "carry-the-weight",
    number: 0,
    name: "Carry the Weight",
    ribbonName: "Carry the Weight",
    kind: "built",
    oneLiner: "SSgt Reckless carried almost five tons up a Korean hill in one day. Carry her weight.",
    windowLabel: "Rolling 7 days",
    colors: ["#b45309", "#7a1f1f", "#b45309"],
    divisions: [
      { id: "ctw-bronze", name: "Bronze", rarity: "common", targetLabel: "250 pound-miles in a rolling 7 days" },
      { id: "ctw-silver", name: "Silver", rarity: "uncommon", targetLabel: "1,000 pound-miles in a rolling 7 days" },
      { id: "ctw-reckless-gold", name: "Reckless Gold", rarity: "epic", targetLabel: "3,000 pound-miles in a rolling 7 days" },
    ],
    cardId: "001-reckless",
    cardName: "SSgt Reckless",
    story: [
      "On March 27, 1953, at Outpost Vegas, Korea, SSgt Reckless — a Marine Corps pack horse serving with a recoilless rifle platoon — made 51 trips in a single day under fire, carrying 386 rounds totaling almost 9,000 lbs over roughly 35 miles.",
      "Her day works out to roughly 3,000 pound-miles of loaded movement. The tiers climb toward it inside a rolling 7-day window: ruck with a declared pack weight and the tracker does the math.",
    ],
    safety: ["Start at a weight you already ruck with; the 7-day window is deliberately generous — there is no prize for compressing it into two days and breaking a foot."],
    notes: [],
    verificationLabel: "Tier 1 — GPS + pack weight",
  },
  {
    id: "crucible",
    number: 1,
    name: "The Crucible",
    ribbonName: "The Crucible — 54 Hours",
    kind: "gps-window",
    oneLiner: "Boot camp's 54-hour final test: 48 miles under a pack. The Trial takes the distance and the clock — nothing else.",
    windowLabel: "54 hours",
    colors: ["#7a1f1f", "#b8860b", "#7a1f1f"],
    divisions: [
      { id: "crucible-full", name: "The Crucible", rarity: "legendary", targetLabel: "48 GPS miles in 54 hours, 45-lb pack" },
      { id: "crucible-light", name: "Crucible — Light", rarity: "epic", targetLabel: "48 GPS miles in 54 hours, 25-lb pack" },
      { id: "crucible-unloaded", name: "Crucible — Unloaded", rarity: "rare", targetLabel: "48 GPS miles in 54 hours, no pack required" },
    ],
    cardId: null,
    cardName: "MCRD Parris Island / San Diego (Places)",
    story: [
      "Since 1996, every Marine recruit has finished boot camp the same way: the Crucible, a 54-hour final test created under Commandant Gen. Charles Krulak. In 54 hours recruits march 48 miles carrying about 45 lbs of gear, work through 36 warrior stations and 29 problem-solving events, and get roughly four hours of sleep a night and a couple of MREs a day.",
      "At the end they are handed the Eagle, Globe, and Anchor and called Marines for the first time.",
      "This Trial is not the Crucible virtual march in the Run Tracker (48 miles at your own pace, any timeframe). The gap between them is exactly the 54-hour window — and the pack.",
    ],
    safety: [
      "The real Crucible's sleep and food restrictions are NOT part of this Trial. Sleep and eat normally between efforts — the Trial takes the distance and the clock, nothing else.",
      "Do not attempt this in extreme heat, and do not attempt it on consecutive weekends. The abort button voids the attempt with no penalty — use it the moment something feels wrong.",
    ],
    notes: ["Published MRE counts for the real Crucible vary by source (2, 2½, or 3 across the 54 hours); the commonly cited official figures are 54 hours, 48 miles, 45 lbs, 36 stations, 29 events, ~4 hours of sleep per night."],
    verificationLabel: "Tier 1 — GPS miles in the window",
  },
  {
    id: "frozen-78",
    number: 2,
    name: "The Frozen Seventy-Eight",
    ribbonName: "Frozen Seventy-Eight",
    kind: "gps-window",
    oneLiner: "The 1st Marine Division fought its way out of the Chosin Reservoir down 78 miles of mountain road. Walk the same road.",
    windowLabel: "13 days",
    colors: ["#7dd3fc", "#f8fafc", "#dc2626"],
    divisions: [
      { id: "frozen-full", name: "Frozen Seventy-Eight", rarity: "epic", targetLabel: "78 GPS miles in 13 days" },
      { id: "frozen-long-road", name: "The Long Road", rarity: "rare", targetLabel: "78 GPS miles in 21 days" },
      { id: "frozen-first-leg", name: "First Leg", rarity: "uncommon", targetLabel: "39 GPS miles in 13 days" },
    ],
    cardId: null,
    cardName: "Chosin Reservoir (Places)",
    story: [
      "In late November 1950 the 1st Marine Division was surrounded at the Chosin Reservoir, North Korea, by roughly 120,000 Chinese troops, in the coldest winter in a century — temperatures routinely −25 °F and falling toward −35 °F.",
      "Ordered to break out, Maj. Gen. O.P. Smith told reporters his division was \"attacking in another direction.\" Over the following days the division fought down the single mountain road from Yudam-ni to the port of Hungnam, bringing its wounded and its dead with it, and destroyed the Chinese army group sent to annihilate it.",
    ],
    safety: ["Thirteen days is the point — pace it like a campaign, not a stunt. Rest days inside the window are allowed and expected; the historical division fought and rested in bounds, and so should you."],
    notes: [
      "A note on the distance, because sources disagree: the road from Yudam-ni to Hungnam measures about 78 miles, and that is the Trial's distance. Some respected accounts (notably the U.S. Naval Institute's Naval History Magazine) describe the fighting withdrawal as 70 miles — the difference is where you start counting the division's scattered positions. The Trial uses 78 and says why.",
    ],
    verificationLabel: "Tier 1 — GPS miles in the window",
  },
  {
    id: "doss-carry",
    number: 3,
    name: "The Doss Carry",
    ribbonName: "The Doss Carry",
    kind: "gps-carries",
    oneLiner: "Desmond Doss lowered about 75 wounded men down Hacksaw Ridge, one at a time. Carry 75 loads in his honor.",
    windowLabel: "7 days",
    colors: ["#dc2626", "#f8fafc", "#dc2626"],
    divisions: [
      { id: "doss-full", name: "The Doss Carry", rarity: "rare", targetLabel: "75 loaded carries in 7 days" },
      { id: "doss-count", name: "Doss's Count", rarity: "uncommon", targetLabel: "50 loaded carries in 7 days" },
      { id: "doss-first", name: "First Rescues", rarity: "common", targetLabel: "25 loaded carries in 7 days" },
    ],
    cardId: null,
    cardName: "Desmond Doss (Wave 1 Medal of Honor)",
    story: [
      "On Okinawa in May 1945, PFC Desmond T. Doss — an Army medic and conscientious objector who refused to carry a weapon — stayed alone on top of the Maeda Escarpment (Hacksaw Ridge) after his battalion was driven off it, and for roughly twelve hours dragged wounded men to the edge and lowered them down the cliff on a rope-supported litter, one at a time, under fire.",
      "Doss later said he saved about 50 men. His commanding officer wanted to credit him with 100. They compromised on 75 — the number history uses, and the number this Trial carries.",
      "A carry is one loaded-carry effort of 50–200 meters at a declared load of at least 45 lbs — sandbag, ruck, farmer's-carry implements, or a litter/drill dummy where a unit trains with one — GPS-logged as its own segment.",
    ],
    safety: [
      "Loaded carries are a spine-and-grip injury risk: a single carry segment is capped at 200 m (Doss's cliff edge was close; this is repetition, not distance), the load is set down between carries, and overhead or unbalanced loads are out.",
      "Members with back injuries: take the Doss's Count division with a lighter load — Doss would have counted the intent, not the weight.",
    ],
    notes: ["Doss's Medal of Honor citation itself gives no count of men saved; the 75 is the compromise figure from his own later account. The citation period is April 29 – May 21, 1945; the great rescue is commonly dated to May 5, 1945."],
    verificationLabel: "Tier 1 — GPS carry segments + load",
  },
  {
    id: "murph",
    number: 4,
    name: "The Murph",
    ribbonName: "Murph",
    kind: "split-reps",
    oneLiner: "Lt. Michael Murphy's \"Body Armor\": a mile, 100 pull-ups, 200 push-ups, 300 squats, another mile — in a vest.",
    windowLabel: "Single session",
    colors: ["#111827", "#d6c9a8", "#111827"],
    divisions: [
      { id: "murph-body-armor", name: "Body Armor", rarity: "rare", targetLabel: "Full Murph, 20-lb vest (14 lb women's), reps unpartitioned" },
      { id: "murph-classic", name: "Murph — Classic", rarity: "uncommon", targetLabel: "Full Murph, vest, reps partitioned as needed" },
      { id: "murph-scaled", name: "Murph — Scaled", rarity: "common", targetLabel: "Full Murph unvested/partitioned, or half Murph with vest" },
    ],
    cardId: null,
    cardName: "Michael P. Murphy (Wave 1 Medal of Honor)",
    story: [
      "Lt. Michael P. Murphy, a Navy SEAL from Patchogue, New York, trained a workout he called \"Body Armor\": a one-mile run, 100 pull-ups, 200 push-ups, and 300 squats, then another mile — all in his body armor.",
      "On June 28, 2005, during Operation Red Wings in Afghanistan, Murphy deliberately exposed himself to enemy fire to get a signal and call for his team's rescue, and was killed; he received the Medal of Honor. CrossFit posted his workout as \"Murph\" in August 2005, and every Memorial Day the Murph Challenge raises money for the LT Michael P. Murphy Memorial Scholarship Foundation.",
      "CrossFit's original posting allows the reps to be partitioned — \"partition the pull-ups, push-ups, and squats as needed\" — and the divisions respect that: partitioning is the classic form, not a shortcut. The unpartitioned version is a harder division, not the only honest one. Pull-up standard: chin over bar, full extension at the bottom; band-assisted pull-ups belong to the Scaled division and are labeled as such.",
    ],
    safety: [
      "Murph injures more people through enthusiasm than any workout in this series. Rhabdomyolysis is real: extreme muscle breakdown from unaccustomed volume — dark, cola-colored urine after a huge session means an emergency room, not a day off.",
      "Train partitioned and unvested first. If you don't have a recent 200+ rep week, the full volume is not your starting point.",
    ],
    notes: ["Split verification, stated plainly: the two runs are Tier 1 (GPS). The 600 reps are Tier 2 (witness) for Gauntlet points, or Tier 3 (honor system) without. The ribbon's proof label reads \"GPS + Witness Verified\" or \"GPS + Honor System\" — never just \"Verified.\""],
    verificationLabel: "Runs Tier 1 GPS · reps Tier 2 / Tier 3",
  },
  {
    id: "norwegian",
    number: 5,
    name: "The Norwegian Foot March",
    ribbonName: "Norwegian Foot March",
    kind: "gps-session",
    oneLiner: "Norway's Marsjmerket: 30 km under an 11-kg ruck, against your official age-and-sex time standard.",
    windowLabel: "Single session",
    colors: ["#ba0c2f", "#f8fafc", "#00285e"],
    divisions: [
      { id: "norwegian-standard", name: "Norwegian Standard", rarity: "epic", targetLabel: "30 km, ≥11 kg, inside your official time standard" },
      { id: "norwegian-finisher", name: "Norwegian — Finisher", rarity: "rare", targetLabel: "30 km, ≥11 kg, no time standard" },
      { id: "norwegian-half", name: "Norwegian — Half", rarity: "uncommon", targetLabel: "15 km, ≥11 kg, inside pro-rated time" },
    ],
    cardId: null,
    cardName: null,
    story: [
      "Since 1915, Norway has awarded the Marsjmerket — the Military Marching Badge — to soldiers who complete a 30-kilometer loaded march against the clock. It is a real proficiency badge of the Norwegian Armed Forces, administered abroad through the Royal Norwegian Embassy's Skill Badge Program, and one of the few foreign badges U.S. service members are authorized to wear on the uniform.",
      "Americans earn it by the thousands at unit-hosted events: bronze for a first completion, silver for the second through fourth, gold for the fifth — at most one counting completion per calendar year. This Trial tracks your career completions at the full standard the same way.",
      "The standard: 30 km (18.6 mi) with a rucksack of at least 11 kg (24.25 lbs) — dry weight, weighed at start and finish in the real event; water and food don't count — inside your age-and-sex time standard from the Embassy's Consolidated Skill Badge Manual (Foot March procedures v1.8, June 2026). Older, shorter tables circulate online; they are not used here.",
    ],
    safety: [
      "30 km under load in under 4½ hours is a fast, joint-pounding march: build up first (a completed 20-km loaded march in the prior 60 days is the honest unlock), mind your feet, and don't attempt it in service boots that aren't broken in.",
    ],
    notes: ["Integrity note: the Battle Book ribbon is a training equivalent. It is NOT the Marsjmerket and confers no right to wear the Norwegian badge — that requires a sanctioned event run under the Embassy's program. The honest outcome of this Trial is a member showing up to earn the real one. Pack weight is recorded as declared — the app cannot weigh a ruck."],
    verificationLabel: "Tier 1 — GPS + time + declared pack weight",
  },
  {
    id: "chad-1000x",
    number: 6,
    name: "Chad 1000X",
    ribbonName: "Chad 1000X",
    kind: "witness-reps",
    oneLiner: "1,000 step-ups for Senior Chief Chad Wilkinson, and for the conversation about veteran suicide prevention.",
    windowLabel: "Single day (splittable)",
    colors: ["#4b5563", "#9ca3af", "#4b5563"],
    divisions: [
      { id: "chad-expert", name: "Expert", rarity: "rare", targetLabel: "1,000 step-ups, 20-in box, 45-lb ruck (35 lb women's Rx)" },
      { id: "chad-standard", name: "Standard", rarity: "uncommon", targetLabel: "1,000 step-ups, any box height, 8–30 lbs" },
      { id: "chad-slick", name: "Slick", rarity: "common", targetLabel: "1,000 step-ups, no weight, any step height" },
    ],
    cardId: null,
    cardName: null,
    story: [
      "Senior Chief Petty Officer Chad Wilkinson, a Navy SEAL with 21 years of service, trained for a solo summit of Mt. Aconcagua — the highest peak in the Americas — by doing 1,000 step-ups onto a 20-inch box wearing a 45-lb ruck.",
      "On October 29, 2018, after the accumulated effects of many deployments, traumatic brain injuries, blast-wave injuries, and PTSD, Chad Wilkinson died by suicide. His widow, Sara Wilkinson, turned his garage workout into CHAD1000X: each year around Veterans Day, thousands of people do the 1,000 step-ups together to honor him and to raise awareness and money for veteran suicide prevention — first with GORUCK and the Navy SEAL Foundation (the 2019 event drew more than 4,500 participants and raised $104,125), and now through the Step Up Foundation Sara founded.",
      "Sara Wilkinson's own guidance governs this Trial: there is no shame in going Slick or sharing the steps — finishing, and thinking about why, is the point. Splitting the work across one day in multiple sessions is permitted at every division; the record shows sessions honestly. A partner/team completion is labeled \"Team\" at the division of the load used.",
    ],
    safety: [
      "1,000 loaded step-ups is a knee-and-calf endurance event lasting one to two-plus hours. You may stop, split, or scale at any point and the completion is honored at the division actually finished. Rhabdo warning, same as the Murph: dark urine after a huge session means an ER, not a day off.",
      "This Trial page never frames stopping as failing Chad — the event's own founder says the opposite.",
    ],
    notes: ["Wilkinson's service length is given as 21 years by GORUCK and the Navy SEAL Foundation; some secondary sources say 22 — the Trial uses 21. Phone step counts, when offered, are shown to witnesses as corroboration only — two footfalls per step-up cycle is expected variance — never as proof."],
    verificationLabel: "Tier 2 witness · Tier 3 honor system",
  },
];

TRIALS.push(
  {
    id: "stockdale-30",
    number: 7,
    name: "The Stockdale 30",
    ribbonName: "The Stockdale 30",
    kind: "journal",
    oneLiner: "Thirty days of Epictetus, journaled in the app — the discipline James Stockdale carried through seven and a half years of captivity.",
    windowLabel: "30 consecutive days",
    colors: ["#1e3a5f", "#e8e3d3", "#1e3a5f"],
    divisions: [
      { id: "stockdale-full", name: "The Stockdale 30", rarity: "uncommon", targetLabel: "30 consecutive days of in-app journal entries" },
    ],
    cardId: null,
    cardName: "James B. Stockdale (Wave 1 Medal of Honor)",
    story: [
      "On September 9, 1965, Navy commander James B. Stockdale was shot down over North Vietnam. As he floated down under his parachute he told himself: \"I'm leaving the world of technology and entering the world of Epictetus\" — the Stoic philosopher whose Enchiridion his Stanford professor, Philip Rhinelander, had given him years before.",
      "Stockdale spent the next seven and a half years as the senior naval officer in the Hanoi Hilton — about four of them in solitary confinement — organizing the POW resistance and leading it by the Stoic discipline he had studied: control what is yours to control, endure what is not, and never let the enemy take the man inside. He came home in February 1973 and received the Medal of Honor.",
      "Each day for 30 days, read the day's prompt — an idea from Epictetus or from Stockdale's own writings on his captivity — and write a journal entry in the app applying it to something real in your own service or life. The prompts are the same 30, in the same order, for every member, so a unit can walk it together. A missed day ends the attempt; restarting is free and unpenalized. Stockdale didn't get to skip the hard days either — that is discipline framing, not a claim that journaling resembles captivity.",
    ],
    safety: ["Journaling about hardship can surface real weight. Prompts are reflective rather than trauma-probing, and standing resources (988 / Veterans Crisis Line, chaplain, Military OneSource) ride on this page."],
    notes: [
      "Your entries are private by default — never unit-visible, never leader-readable. You may share an entry voluntarily; the app never shares it for you.",
      "Captivity dates: September 9, 1965 – February 12, 1973 — seven years, five months, universally rounded to seven and a half years.",
    ],
    verificationLabel: "Tier 1 — in-app journal timestamps",
  },
  {
    id: "denton-code",
    number: 8,
    name: "The Denton Code",
    ribbonName: "The Denton Code",
    kind: "test",
    oneLiner: "Jeremiah Denton blinked T-O-R-T-U-R-E in Morse to a television camera in 1966. Learn the code. Pass the test.",
    windowLabel: "Self-paced course + test",
    colors: ["#111827", "#e8e3d3", "#111827"],
    divisions: [
      { id: "denton-full", name: "The Denton Code", rarity: "uncommon", targetLabel: "Pass the Morse test at 12 wpm" },
      { id: "denton-student", name: "Denton — Student", rarity: "common", targetLabel: "Pass the Morse test at 8 wpm (one in-sitting retake)" },
    ],
    cardId: null,
    cardName: "Jeremiah Denton (Wave 4 Medal of Honor)",
    story: [
      "On May 2, 1966, Navy commander Jeremiah A. Denton Jr. — shot down over North Vietnam in July 1965 — was paraded before a Japanese television camera for a propaganda interview. Pretending the bright lights hurt his eyes, he blinked, slowly and deliberately, in Morse code: T-O-R-T-U-R-E.",
      "U.S. Naval Intelligence officers watching the film got the message — the first confirmation that American POWs in North Vietnam were being tortured. Denton endured nearly eight years of captivity, came home in 1973, and later served as a U.S. Senator from Alabama.",
      "The course teaches Morse the way it would have been useful to him: characters in the order E, T, A, O first — the letters he reached for — with listen-and-decode drills and tap-to-key sending practice. The test: decode 10 words at test speed, key 5 words on the in-app key, and decode one final transmission, sent once. The Trial doesn't tell you what's coming in that last one. It should land the way it landed in 1966.",
    ],
    safety: ["None physical. The test offers audio and visual-flash modes so members with hearing or vision limits can take an equivalent test — Denton sent his message with his eyes; the mode matters less than the code."],
    notes: ["There is no honor-system path for this Trial: either the app heard you send it, or it didn't. Retakes are unlimited, but a failed test locks retest for 24 hours — the skill settles with sleep."],
    verificationLabel: "Tier 1 — in-app timed test",
  },
  {
    id: "hold-the-hill",
    number: 9,
    name: "Hold the Hill",
    ribbonName: "Hold the Hill",
    kind: "streak",
    oneLiner: "Khe Sanh held for 77 days. Log PT every day — no zero days. One resupply per attempt, like the garrison got.",
    windowLabel: "77 consecutive days",
    colors: ["#3f6212", "#a16207", "#3f6212"],
    divisions: [
      { id: "hill-full", name: "Hold the Hill", rarity: "epic", targetLabel: "77 consecutive days of logged PT" },
      { id: "hill-perimeter", name: "The Perimeter", rarity: "rare", targetLabel: "40 consecutive days of logged PT" },
      { id: "hill-first-week", name: "First Week on the Hill", rarity: "common", targetLabel: "7 consecutive days of logged PT" },
    ],
    cardId: null,
    cardName: "Khe Sanh (Places)",
    story: [
      "On January 21, 1968, North Vietnamese forces surrounded the Marine combat base at Khe Sanh, in the hills of northwestern South Vietnam, where about 6,000 Marines and their allies faced roughly 20,000 besiegers. For 77 days the base was shelled daily and supplied almost entirely from the air under fire. The defenders held.",
      "On April 8, 1968, relief forces fighting up Route 9 in Operation Pegasus linked up with the garrison and the siege was declared lifted. (The wider Battle of Khe Sanh is dated by some sources to July 1968, when the base was later abandoned — the Trial honors the siege itself: the 77 days.)",
      "Every day, log one qualifying PT activity in the app: a GPS run or ruck of at least 1 mile, a logged workout of at least 20 minutes, or a day of Doss carries. Any intensity above the floor counts — the Trial is not about hard days; it is about no zero days, which is what a siege actually tests. One resupply per attempt: a single missed day may be covered by logging double activity the following day, in honor of the air resupply that kept Khe Sanh alive. The completion record shows whether resupply was used. A second miss ends the attempt.",
    ],
    safety: [
      "Seventy-seven straight days invites overuse: the floor is deliberately low (a one-mile walk counts), rest-day-intensity activity is explicitly legitimate, and easy days are part of the defense, not a loophole.",
      "Injury ends an attempt honorably — the record keeps the days held, and the garrison itself rotated its wounded out.",
    ],
    notes: ["No backfilling: a workout entered today cannot be dated yesterday — the entry has no date picker, by design. GPS days are self-proving; workout days are logged, and the record labels them as such. A Stockdale journal entry does not count here — different hill."],
    verificationLabel: "Tier 1 — logged-activity streak",
  },
  {
    id: "code-talker",
    number: 10,
    name: "The Code Talker Test",
    ribbonName: "Code Talker",
    kind: "test",
    oneLiner: "The Navajo code was never broken. Memorize the published dictionary and pass the randomized test.",
    windowLabel: "Self-paced course + test",
    colors: ["#0f766e", "#d6c9a8", "#0f766e"],
    divisions: [
      { id: "talker-full", name: "Code Talker", rarity: "common", targetLabel: "Full test: 50 terms, the alphabet, and a transmission" },
      { id: "talker-first-platoon", name: "Code Talker — First Platoon", rarity: "common", targetLabel: "Terms section only, ≥90% (partial device)" },
    ],
    cardId: null,
    cardName: "Navajo Code Talkers (group card)",
    story: [
      "In May 1942, twenty-nine Navajo Marines — the \"Original 29\" — built a code from their own language: Navajo words standing for military terms (a submarine was an \"iron fish,\" a tank a \"tortoise,\" a fighter plane a \"hummingbird\") plus a Navajo-word alphabet for spelling anything else.",
      "The vocabulary grew from 211 terms to 411 by war's end, carried entirely in memory — nothing was written down in the field — and it was never broken. About 400 Navajo Marines served as code talkers. The code stayed classified until 1968; in 2001 the Original 29 received Congressional Gold Medals.",
      "This Trial is the series' gateway: entry-level memorization that teaches a new member how Trials, lessons, and tests work. Its COMMON rarity prices the effort honestly — days of flashcards — not the subject: the code talkers' achievement is not \"common,\" and this page says exactly that.",
    ],
    safety: [],
    notes: [
      "The course is built on the declassified Navajo Code Talkers' Dictionary (revised June 15, 1945, published by the Naval History and Heritage Command) — the official published dictionary, used without inventing terms. Some popular accounts say the vocabulary grew to \"600+ words\"; the official NHHC/CIA figures are 211 → 411, and the Trial uses those. Total code talkers ~400 (estimates 375–420).",
      "The code is declassified and the dictionary is published by the U.S. Navy — but it is the Navajo Nation's language and heritage. The course presents it as history to be honored, and does not gamify sacred or ceremonial content (there is none in the military dictionary, and none may be added). If the series ever profits from this Trial, a Navajo veterans' organization belongs in the give-back conversation.",
    ],
    verificationLabel: "Tier 1 — in-app randomized quiz",
  },
);

export const TRIAL_BY_ID = new Map(TRIALS.map((t) => [t.id, t]));

/* --------------------------- Spotlights ---------------------------- */
/* Mirror of the server logic: always open, seasonally spotlighted. */

export function memorialDay(year: number): Date {
  const d = new Date(Date.UTC(year, 4, 31));
  while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() - 1);
  return d;
}

export function spotlightTrialIds(nowMs: number): { id: string; label: string }[] {
  const d = new Date(nowMs);
  const y = d.getUTCFullYear();
  const out: { id: string; label: string }[] = [];
  const md = memorialDay(y).getTime();
  if (Math.abs(nowMs - md) <= 10 * 86400000) out.push({ id: "murph", label: "Memorial Day spotlight" });
  const month = d.getUTCMonth();
  const day = d.getUTCDate();
  if (month === 10 && day >= 4 && day <= 18) out.push({ id: "chad-1000x", label: "Veterans Day spotlight" });
  if (month >= 2 && month <= 4) out.push({ id: "norwegian", label: "Spring spotlight — sanctioned-event season" });
  if (month === 2 && day >= 24 && day <= 30) out.push({ id: "carry-the-weight", label: "Outpost Vegas anniversary — March 27, 1953" });
  return out;
}

/* ------------------------- Stockdale prompts ----------------------- */
/* The same 30 prompts, in the same order, for every member — drawn
 * from Epictetus's Enchiridion and Stockdale's Courage Under Fire.
 * Passages are short public-domain renderings/paraphrases of the
 * ideas; the prompt is the day's application. */

export interface StockdalePrompt {
  day: number;
  title: string;
  passage: string;
  prompt: string;
}

export const STOCKDALE_PROMPTS: StockdalePrompt[] = [
  { day: 1, title: "The two columns", passage: "Epictetus opens the Enchiridion by dividing the world: some things are up to us — judgment, impulse, desire, aversion — and some are not — body, property, reputation, office. Freedom, he says, begins with knowing which column a thing sits in.", prompt: "Write today's problem in two columns: what part of it is actually yours to control, and what part is not. What changes when you work only the first column?" },
  { day: 2, title: "Entering Epictetus's world", passage: "Floating down under his parachute on September 9, 1965, Stockdale told himself he was leaving the world of technology and entering the world of Epictetus. He had five years of Stanford philosophy in his head and nothing else he could keep.", prompt: "What do you carry in your head that no circumstance can take from you? Name the training, texts, or habits that are truly yours." },
  { day: 3, title: "Desire only what is yours", passage: "Epictetus: if you desire things that are not up to you, you will be disappointed; if you confine desire to what is up to you, no one can hinder you.", prompt: "Name one outcome you are currently wanting that is not yours to decide. What is the part of it that IS yours — effort, preparation, conduct?" },
  { day: 4, title: "The event and the judgment", passage: "\"Men are disturbed not by things, but by the views which they take of things.\" The event arrives; the judgment is added by us — and the judgment is the part we own.", prompt: "Take the last thing that angered or rattled you. Separate the bare event from your judgment of it, in writing. Which of the two actually hurt?" },
  { day: 5, title: "Acting a part well", passage: "Epictetus compares life to a play: your business is to act well the character assigned you; to choose the cast is another's business. Stockdale, the senior officer in the prison, played his assigned part — resistance leader — for seven and a half years.", prompt: "What role has been assigned to you right now — in your unit, your family, your job — that you did not choose? What does playing it well look like this week?" },
  { day: 6, title: "The body is not the man", passage: "Stockdale was tortured, kept in leg irons, and spent about four years in solitary. His captors could command his body. His writings insist the inner man stayed his own — that was the whole war.", prompt: "Where do you let a physical condition — pain, fatigue, injury, a bad PFT — speak for your worth? Write the correction you would give a junior Marine who said the same about himself." },
  { day: 7, title: "Never call a thing yours that can be taken", passage: "Epictetus: never say of anything 'I have lost it,' but 'I have returned it.' What can be taken was only ever lent — rank, postings, even people, in time.", prompt: "Name something you hold as if it were permanent that is really on loan. How would you hold it differently — more gratefully, less fearfully?" },
  { day: 8, title: "Endure and renounce", passage: "Two words, Epictetus says, for bearing what comes: endure and renounce. Stockdale's men had a plainer version taped into their conduct: don't bow, don't beg, don't break faith.", prompt: "What are you currently enduring that cannot be fixed today? Write what enduring it well — not passively, but deliberately — requires of you tomorrow morning." },
  { day: 9, title: "The first movement", passage: "When a harsh impression strikes — insult, bad news, fear — Epictetus teaches you to say to it: 'You are an impression, and not at all what you appear to be.' Then test it before obeying it.", prompt: "Recall today's strongest first reaction. Write the impression as it arrived, then the tested version. What did the pause change?" },
  { day: 10, title: "Unity of the men", passage: "Stockdale organized the POW resistance under one rule set — the code the prisoners lived by — because a man alone in a cell breaks, and men who know their comrades are holding out can hold out too. Unity was a survival technology.", prompt: "Who is holding out because they believe you are? Write about one obligation you carry purely because your people are counting on you — and what it costs and gives." },
  { day: 11, title: "Wealth is not the good", passage: "Epictetus, who had been a slave, measured wealth by wants: the man who wants little is richer than the man who has much and wants more.", prompt: "List what you actually needed today to do your job and live decently. Compare it to what you spent wanting. Where is the gap costing you?" },
  { day: 12, title: "Reputation is another's", passage: "If you want things to be good that are not in your control — including what others think of you — Epictetus says you have handed your freedom to whoever controls them.", prompt: "Whose opinion of you has too much voting power right now? Write the case for deciding your own standard anyway — without contempt for theirs." },
  { day: 13, title: "The dichotomy under torture", passage: "In Courage Under Fire, Stockdale describes the prison's real contest: not information, but the will. The interrogator's goal was to make a man betray himself; the defense was knowing, in advance, what he would not trade.", prompt: "Decide in writing, today, one line you will not cross under pressure — any pressure. Why that line? What makes it yours?" },
  { day: 14, title: "Use hardship as material", passage: "Epictetus: difficulties show what men are. The wrestler needs an opponent; the Stoic treats every obstacle as training equipment provided free of charge.", prompt: "Take your current worst recurring annoyance — a schedule, a commute, a policy. Write how a trainer would deliberately assign it to build the exact quality you lack." },
  { day: 15, title: "Halfway — the paradox", passage: "The 'Stockdale Paradox,' as later writers named it: he never doubted he would prevail in the end, and he confronted the most brutal facts of his current reality daily. Faith and facts, both, without letting either cancel the other.", prompt: "Write your own paradox: the brutal fact of your current situation, stated without softening — and beside it, the end you do not doubt. Hold both in the entry." },
  { day: 16, title: "Do not explain your philosophy", passage: "Epictetus: 'Don't explain your philosophy. Embody it.' Sheep don't bring farmers grass to prove they ate — they produce wool.", prompt: "Where are you explaining instead of embodying — talking about discipline, faith, or standards more than showing them? Write the wool you owe." },
  { day: 17, title: "The right use of impressions", passage: "The first and greatest task, Epictetus says, is to distinguish impressions and not be carried away by them: pause, strip the thing bare, see it as it is.", prompt: "Pick one headline, rumor, or piece of barracks news from this week. Strip it bare in writing: what is known, what is guessed, what is decoration." },
  { day: 18, title: "No one can make you degraded", passage: "Epictetus: no one can steal your will, and you cannot be made base without your own consent. Another's cruelty is their act; your response remains your property.", prompt: "Write about a time someone tried to make you smaller — a superior, a system, a circumstance. What part of your response stayed yours?" },
  { day: 19, title: "Begin where you are", passage: "If you want things to progress, Epictetus says, be content to appear clueless or stupid in extraneous matters — and start. The perfect moment is not a Stoic category.", prompt: "What have you been postponing until conditions improve? Write the version of it that can start tomorrow at whatever standard tomorrow allows." },
  { day: 20, title: "The evening review", passage: "The Stoics examined the day each night: what did I do wrong, what did I do right, what duty was left undone? Stockdale's men, with nothing, kept their days accounted the same way.", prompt: "Do the review for today, in the three questions. No excuses and no self-contempt — accounting only." },
  { day: 21, title: "Community of the rational", passage: "Epictetus taught that we are citizens of a larger city than our hometown — bound to every rational being, including, uncomfortably, the difficult ones in the next rack.", prompt: "Name the person in your orbit you find hardest to treat as a fellow citizen of that larger city. Write what changes if you do it anyway." },
  { day: 22, title: "When you are offended", passage: "Epictetus: when someone provokes you, remember that your impression is what provokes you — and that the man acted from what seemed right to him, rightly or wrongly.", prompt: "Take the last offense you carried for more than an hour. Write the offender's view as they would tell it — not to excuse it, but to see the machinery." },
  { day: 23, title: "Endurance is a decision renewed daily", passage: "Seven and a half years was not endured in one act of will. It was endured one day, then another — Stockdale's captivity is a record of ordinary days refused surrender, stacked.", prompt: "What in your life is a long captivity of small days — a debt, a degree, a recovery, a hard posting? Write about today's single day of it, done on purpose." },
  { day: 24, title: "Do not fear what you cannot prevent", passage: "Epictetus: if you fear things that are not in your power to prevent, you will be a slave to whoever can threaten you with them.", prompt: "List your current fears and mark each: preventable by me, influenceable, or not mine at all. What happens to the third column when you stop paying it rent?" },
  { day: 25, title: "Character is habit", passage: "Every habit and capability is confirmed by its corresponding actions: walking by walking, running by running. If you want to be a good man, Epictetus says, the reps are the argument.", prompt: "You are on day 25 of writing daily — a habit built by reps. Name the next quality you intend to build the same unglamorous way, and its daily rep." },
  { day: 26, title: "What a leader owes", passage: "Stockdale understood his rank in prison as a debt: the senior officer owed the men under him a standard he could not ask them to meet past his own example — including refusing early release that would have left them behind.", prompt: "What does your rank, seniority, or experience owe the people below it — specifically, this week, in actions rather than sentiments?" },
  { day: 27, title: "Accept the treatment as prescribed", passage: "Epictetus compares the philosopher's school to a hospital: you don't leave feeling pleased; you leave treated. Hard feedback is the same instrument.", prompt: "Write the last piece of criticism you received that stung because it was accurate. What is the treatment it prescribed, and have you taken it?" },
  { day: 28, title: "Gratitude for the terms", passage: "Do not seek to have events happen as you want them to, Epictetus says, but want them to happen as they do happen, and your life will flow well.", prompt: "Name one event of this year you would not have chosen, and write — honestly, without forced cheer — what it has made possible or made of you." },
  { day: 29, title: "The man inside", passage: "Stockdale came home in February 1973, stood as tall as his injuries allowed, and later wrote that the experience had been, in his word, 'definitional.' The enemy had held everything except the man inside — and lost.", prompt: "Tomorrow is the last prompt. Today, write your definition: what is the man (or woman) inside, in your case — the part no circumstance gets a vote on?" },
  { day: 30, title: "The thirtieth day", passage: "Thirty days of columns, impressions, and evening reviews. Epictetus would ask not what you now know, but what you now do — knowledge that isn't practiced is, in his phrase, just words learned by rote.", prompt: "Write the rule you are keeping. One sentence, yours, earned over these 30 days — the one you would want taped inside your own cell door. Then write the first action it demands tomorrow." },
];

/* --------------------------- Morse data ---------------------------- */

export const MORSE_CODE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.", "0": "-----",
};

/** Course teaching order: E, T, A, O first (the letters Denton
 * reached for), then the rest in usefulness order. */
export const MORSE_LESSON_ORDER = [
  "E", "T", "A", "O", "I", "N", "S", "R", "H", "L",
  "D", "U", "M", "W", "C", "F", "G", "Y", "P", "B",
  "V", "K", "J", "X", "Q", "Z", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0",
];

export function morseOfWord(word: string): string {
  return word
    .toUpperCase()
    .split("")
    .map((ch) => MORSE_CODE[ch] ?? "?")
    .join(" ");
}
