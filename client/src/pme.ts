// PME & Leadership Schools — built Dec 4, 2026. The Rank Charts
// carry the GATES: every rank's detail sheet names the PME for the
// grade and tags it (REQ-PROMOTE / REQ-GRADE / EXPECTED, in each
// service's own construction). This section is the other half —
// the COURSES themselves: what each course is in plain language,
// who attends and when in the promotion timeline, how its resident
// and distance parts sequence, and how a member actually gets a
// seat. It never restates or re-derives the sheets' TIS/TIG/gate
// data; every card cross-links to its rank sheet and every sheet
// links back.
//
// SOURCES — official only, mirroring the promotion pack
// (~/workspace/military-app/ranks/promotion.md) the sheets were
// built from: USMC MCO 1553.4B as updated by MARADMIN 630/24 (plus
// the FY26 board MARADMINs and MARADMIN 222/26 the sheets cite);
// Army AR 600-8-19 (6 Mar 2026) §1-34 and the NCO Leadership
// Center of Excellence's own course pages; Navy BUPERSINST
// 1430.16H and NAVADMIN 237/23 (ELD) with NETC's Senior Enlisted
// Academy pages; DAFI 36-2502 with the Air University / Barnes
// Center syllabi; SPFI 36-2502 for the Space Force construction;
// Coast Guard COMDTINST M1000.2C, the CG-12C leadership pages,
// and ALCOAST 343/25. Lengths and locations print ONLY where one
// of those official sources states them; anything else is flagged
// NOT CONFIRMED on the card, never filled from schoolhouse lore.
// No curriculum content, techniques, or TTPs anywhere — this is
// reference ABOUT the courses, the same line the Qualifications
// section holds for its schools.

import type { PackEntry, PackSection } from "./seven";
import { CPL_COURSE_TILE } from "./cplcourse";

const USMC_SRC = "MCO 1553.4B via MARADMIN 630/24 · MCU College of Enlisted Military Education";
const ARMY_SRC = "AR 600-8-19 (6 Mar 2026) §1-34 · NCO Leadership Center of Excellence";
const NAVY_SRC = "BUPERSINST 1430.16H · NAVADMIN 237/23 · MyNavy HR";
const AF_SRC = "DAFI 36-2502 · Air University / Barnes Center for Enlisted Education";
const CG_SRC = "COMDTINST M1000.2C · CG-12C (Office of Leadership) · ALCOAST 343/25";

export const PME_SECTION: PackSection = {
  view: "pme",
  title: "PME & Leadership Schools",
  headSub:
    "The leadership courses themselves — what each one is, who attends and when, how the resident and distance parts fit together, where it runs where an official source says so, and how a seat actually happens — every branch's ladder, Marines deepest.",
  intro:
    "Every promotion ladder in the services runs through a schoolhouse. The Rank Charts tell you the gate: open a rank's detail sheet and its PME line names the course for the next grade and tags it — required to promote, required in grade, or expected. This section tells you about the course behind that line: what it actually is, which part you take at a desk and which part you travel for, and who you talk to when it's your turn. Start with the Start Here tile, then find your branch.",
  standing:
    "Reference about the courses only — no course material or curriculum lives here. Lengths and locations print only where an official source states them; anything the governing sources don't state is flagged NOT CONFIRMED on the card rather than filled in. The Rank Charts' gate data controls: if a card here and a rank sheet ever seem to disagree, the sheet is the authority and this section is the explanation.",
  tiles: [
    {
      key: "start",
      label: "Start Here — How the Ladders Work",
      tileSub: "The gate vs. the course · resident, distance, seminar · how a seat happens",
      intro:
        "Three cards that make every other tile in this section readable: how this section and the Rank Charts divide the work, the three shapes a leadership course comes in, and the enrollment path that is the same in every service even though every name on it changes.",
      entries: [
        {
          id: "start-gate-vs-course",
          name: "Two halves of one system — the gate and the course",
          summary:
            "PME search terms: PME, professional military education, EPME, leadership school, promotion course, what is PME. PME (professional military education) is the school ladder that runs beside the rank ladder: almost every grade has a course attached to it, and the services attach real consequences to finishing it. The Rank Charts print the consequence; this section explains the course.",
          who: "Everyone — read this card first, whichever branch is yours.",
          body: [
            "The tags, as the Rank Charts print them: REQUIRED TO PROMOTE means the course must be complete before the promotion happens — the services phrase it their own way (the Army calls it a pin-on requirement, the Air Force withholds the sew-on, the Navy makes it a prerequisite to sit the exam or face the board), but the shape is the same. REQUIRED IN GRADE means the course is owed during the grade you're already wearing — finish it there, and it is usually what makes you eligible or fully qualified for the next board. EXPECTED means boards and precepts look for it; it is competitiveness, not a hard gate, and the cards here never upgrade it into one.",
            "One service deliberately breaks the pattern, and its card says so in its own tile: in the Space Force the same DAF courses are mandatory but are NOT a promotion gate at all. Where a service's construction differs from the three tags above, the branch tile prints the difference rather than smoothing it over.",
          ],
          flags: [],
          links: [],
          source: "The promotion pack behind the Rank Charts (MCO 1553.4B · AR 600-8-19 · BUPERSINST 1430.16H · DAFI/SPFI 36-2502 · COMDTINST M1000.2C)",
        },
        {
          id: "start-three-shapes",
          name: "Resident, distance, and seminar — the three shapes a course comes in",
          summary:
            "Resident vs distance search terms: DEP, distance education, resident course, seminar, MarineNet, MCeLE, JKO, blended. Most ladders split each rung into a part you do at a computer and a part you travel for — and the order matters: the distance part is normally the prerequisite, and the resident part is normally the scarce seat.",
          who: "Everyone — the shapes repeat in every branch's tile, under branch names.",
          body: [
            "DISTANCE: self-paced online coursework — the Marine Corps' EPME distance courses on MarineNet / MCeLE (the EPME3000–7000 series), the Army's Distributed Leader Courses, the Navy's PMK-EE, the joint EJPME courses on JKO. You enroll yourself, you work it around your job, and completion posts to your record. RESIDENT: you travel to a schoolhouse or academy and attend full-time — BLC at an NCO academy, the Senior Enlisted Academy in Newport, CPO Academy in Petaluma. Seats are limited, scheduled, and given out by the service, which is why the resident half is the half members wait on. SEMINAR: the middle form — a facilitated class that meets on a schedule (weekly, often in the evening) near your unit instead of taking you away; the Marine Corps runs seminar versions of several resident rungs.",
            "Sequencing is the part members get wrong: in most ladders the distance course comes FIRST and unlocks the resident seat. In the Marine Corps' sequenced system a board can select you on the distance course alone — but then the resident or seminar half is owed inside a set window after selection, and missing the window can revoke the selection (the Sergeants School card carries the current numbers, as the MARADMINs print them).",
          ],
          flags: [],
          links: [],
          source: "MCO 1553.4B via MARADMIN 630/24 · AR 350-1 / NCOLCoE · NAVADMIN 237/23 · CJCSI 1805.01 (EJPME)",
        },
        {
          id: "start-how-a-seat-happens",
          name: "How a seat actually happens — nobody self-books a resident course",
          summary:
            "Enrollment search terms: how do I sign up, enroll, get a seat, school quota, training chief, schools NCO, ATRRS, ETR, nominate. The distance half you enroll in yourself. The resident half runs through your unit — chain of command, training chief or schools NCO, and the service's quota system — in every branch, whatever the local names are.",
          who: "Everyone approaching a resident rung — start here before your branch tile.",
          body: [],
          steps: [
            "Finish the distance prerequisite first, if your ladder has one (MarineNet/MCeLE for Marines, DLC for Soldiers, the ELD facilitators' schedule for Sailors). A resident seat request without the prerequisite complete is a request that goes nowhere.",
            "Tell your chain of command and your training shop — unit training chief, schools NCO, training officer, or command career counselor, depending on the service. They hold the quota picture: which classes exist, when they convene, and how many seats your command gets.",
            "The command nominates or the service announces. Resident seats are allocated — by MARADMIN and academy schedules (USMC), ATRRS reservations (Army), command ELD scheduling (Navy), installation class rosters (Air Force), and Electronic Training Requests (Coast Guard). Watch your service's message traffic; several ladders announce classes and solicitations by message, not by website.",
            "Orders or a TAD/TDY authorization get written. A seat is not real until the paperwork exists — verbal 'you're going' is not a seat in any service.",
            "After graduation, verify the completion is in your record (Marines: MOL; Soldiers: IPPS-A; Sailors: your Electronic Service Record; the record is what boards and promotion systems read). If it isn't posted, fix it through your admin shop while the certificate is still in your hand.",
          ],
          flags: [],
          links: [],
          source: "Service enrollment channels, as printed on the branch cards in this section",
        },
      ],
    },
    {
      key: "usmc",
      label: "Marine Corps",
      tileSub: "EPME3000–7000 · LCpl Seminar · Corporals Course · Sergeants School · SNCO Leadership School · First Sergeants · Cornerstone · EJPME",
      intro:
        "The Marine Corps ladder is a paired system: at almost every grade there is a distance course (the EPME series, EPME3000 through EPME7000, taken on MarineNet / MCeLE) AND a resident or seminar course, and the pair together is the requirement — one half alone rarely satisfies the gate. The College of Enlisted Military Education (CEME) at Marine Corps University owns the system; the resident courses run at the SNCO academies and, for the two junior rungs, inside commands themselves. This is the deepest tile in the section because it is this book's home branch.",
      entries: [
        {
          id: "usmc-epme3000-lcpl-seminar",
          name: "EPME3000 (Leading Marines) + LCpl Leadership and Ethics Seminar",
          summary:
            "LCpl seminar search terms: EPME3000, Leading Marines, lance corporal seminar, LCpl Leadership and Ethics Seminar, course 341, MarineNet T8J. The first rung of the Corps' ladder is a pair: EPME3000, the Leading Marines distance course, plus the resident Lance Corporal Leadership and Ethics Seminar — and BOTH are required before a LCpl can promote.",
          who: "Lance Corporals — both parts are REQUIRED TO PROMOTE to Cpl (the tag on the Cpl rank sheet), completed in grade as a LCpl.",
          body: [
            "The parts: EPME3000 (course T8J) is the distance half — the Leading Marines program taken online through MarineNet / MCeLE, self-paced around your work schedule. The LCpl Leadership and Ethics Seminar (course 341) is the resident half — but 'resident' at this rung means local: the seminar is command-sponsored and run under your unit's SNCOIC, not at a distant schoolhouse. The pair is the design: the distance course carries the material, the seminar is where your own SNCOs run the leadership-and-ethics conversation with the LCpls who are about to become NCOs.",
            "How you get in: enroll yourself in EPME3000 on MarineNet — no nomination needed, and there is no reason to wait for one. The seminar is scheduled by your command; if you are a LCpl without a seminar date, your SNCOIC and training chief are the ask. Both completions must be recorded (check MOL) before the promotion can post.",
          ],
          flags: [
            "Length NOT CONFIRMED: MCO 1553.4B and MARADMIN 630/24 — the governing sources the rank sheets cite — do not publish a length for EPME3000 or for the seminar, so none is printed here. Your command's seminar schedule is the operative document.",
          ],
          links: [],
          source: USMC_SRC,
          rankSheetKey: "Marine Corps|enlisted|E-4|Cpl",
          rankSheetLabel: "the Cpl rank sheet",
        },
        {
          id: "usmc-epme4000-corporals-course",
          name: "EPME4000 + Corporals Course",
          summary:
            "Corporals Course search terms: EPME4000, Corporals Course, course L9Q, course C21, command-sponsored course. The Corporal's rung pairs the EPME4000 distance course with the resident Corporals Course — the course Christian's own cohort is sitting in this week — and both are required before promotion to Sergeant.",
          who: "Corporals — both parts REQUIRED TO PROMOTE to Sgt (the tag on the Sgt rank sheet), completed in grade as a Cpl.",
          body: [
            "The parts: EPME4000 (course L9Q) is the distance half, taken on MarineNet / MCeLE. The Corporals Course (course C21) is the resident half, and it is command-sponsored: Marine Corps University writes and owns the courseware, but the course is convened by commands and by the regional SNCO academies — which is why two Corporals in different units can have visibly different courses that are the same requirement. It is a full-time school period away from your normal duties, run by a cadre, not an evening add-on.",
            "How you get in: self-enroll for EPME4000 on MarineNet. For the resident course, your command builds the class or sends you to an academy-run class — your training chief holds the schedule. Do not wait until you are in the promotion zone to ask: the resident half is the half with limited seats.",
          ],
          flags: [
            "Length, dated source: the courseware message for the command-sponsored Corporals Course (MARADMIN, 2007) describes a minimum three-week program of instruction. That figure is nearly two decades old and the convening command sets the current schedule — treat three weeks as the historical floor the Corps published, and your command's course announcement as the operative length.",
          ],
          links: [],
          source: USMC_SRC,
          rankSheetKey: "Marine Corps|enlisted|E-5|Sgt",
          rankSheetLabel: "the Sgt rank sheet",
        },
        {
          id: "usmc-epme5000-sergeants-school",
          name: "EPME5000 + Sergeants School (resident or seminar)",
          summary:
            "Sergeants School search terms: EPME5000, Sergeants School, Sergeants Course, course T3W, course T4M, seminar 315, MCeLE. The Sergeant's rung: the EPME5000 distance course is the board gate, and the resident Sergeants School — or its seminar version — is owed in grade under the Corps' sequenced-education rule.",
          who: "Sergeants — EPME5000 is REQUIRED TO PROMOTE (the FY26 SSgt board's eligibility gate); Sergeants School is REQUIRED IN GRADE in Sgt, sequenced after selection (tags on the SSgt rank sheet).",
          body: [
            "The parts: EPME5000 (course T3W) is now delivered as the MCeLE EPME5000 course online. The resident half comes in two forms that both count: Sergeants School (course T4M), the full-time resident course run at the SNCO academies under CEME, and the Sergeants School Seminar (course 315), the facilitated seminar form that meets on a recurring schedule near your unit. MCU's own Quantico reporting has described the resident course as four weeks at MCU or an affiliate site, with the seminar running once a week across 14 weeks — 2017 reporting, printed as dated; CEME's current course schedule is the operative source.",
            "How you get in: complete EPME5000 online first — for the FY26 board cycle, the distance course alone was the eligibility gate, and resident/seminar completion made a Marine 'higher qualified' rather than eligible. Resident and seminar seats flow through your command's nomination to the academy; MARADMIN traffic announces the classes. If you are selected on the distance course alone, the resident half becomes a sequenced debt with a deadline — see the flag.",
          ],
          flags: [
            "Sequenced-education window (as the sheets print it): a Sergeant selected for SSgt on EPME5000 alone must complete Sergeants School or the seminar after selection — the window was 365 days, cut to 270 days by MARADMIN 222/26 (AC/AR) — or the selection is revoked. Verify the current FY board MARADMIN for your cycle; board-year rules are set per cycle.",
          ],
          links: [],
          source: USMC_SRC + " · FY26 SSgt board MARADMIN; MARADMIN 222/26",
          rankSheetKey: "Marine Corps|enlisted|E-6|SSgt",
          rankSheetLabel: "the SSgt rank sheet",
        },
        {
          id: "usmc-epme6000-career-course",
          name: "EPME6000 + Career Course",
          summary:
            "Career Course search terms: EPME6000, Career Course, course T5P, staff sergeant PME. The Staff Sergeant's rung is distance-led: EPME6000 is owed in grade in SSgt, and completing it before the board is what makes a SSgt fully qualified for Gunnery Sergeant.",
          who: "Staff Sergeants — EPME6000 is REQUIRED IN GRADE in SSgt (complete within 12 months after promotion if it wasn't done before), and REQUIRED TO PROMOTE in effect for the GySgt board, where it is the fully-qualified gate (tags on the GySgt rank sheet).",
          body: [
            "The parts: EPME6000 (course T5P) is the distance course, taken on MarineNet / MCeLE. The resident half of this rung changed shape recently: the stand-alone resident Career Course was merged — with the Advanced Course — into the SNCO Leadership School in December 2024, so the resident experience for this rung now lives on the SNCO Leadership School card below. A SSgt's EPME6000 completion is also the 'advancement sufficiency' the sequenced rule measures: finish it before promotion and nothing is owed; finish it after and the 12-month in-grade clock on the rank sheet is yours.",
            "How you get in: self-enroll on MarineNet / MCeLE. There is no seat to wait for on the distance half — the only failure mode at this rung is starting late.",
          ],
          flags: [],
          links: [],
          source: USMC_SRC + " · MCBUL 1560 (sequenced education)",
          rankSheetKey: "Marine Corps|enlisted|E-7|GySgt",
          rankSheetLabel: "the GySgt rank sheet",
        },
        {
          id: "usmc-epme7000-advanced-course",
          name: "EPME7000 — the Advanced Course (distance + resident)",
          summary:
            "Advanced Course search terms: EPME7000, EPME7000BA, Advanced School, course T3X, gunnery sergeant PME. The Gunnery Sergeant's rung: the EPME7000 distance course plus a resident Advanced School — and the distance completion is the eligibility key for the MSgt/1stSgt board.",
          who: "Gunnery Sergeants — EPME7000 is REQUIRED IN GRADE in GySgt, and its distance completion (cited as EPME7000BA in board messages) is REQUIRED TO PROMOTE as the FY26 board-eligibility gate to MSgt/1stSgt (tags on the MSgt rank sheet).",
          body: [
            "The parts: the distance course (course T3X) on MarineNet / MCeLE, and the resident Advanced School. Like the Career Course, the resident Advanced School folded into the SNCO Leadership School in December 2024 — and the FY26 board's own language shows the resulting menu: EPME7000BA complete, plus ONE of SNCO Leadership School (resident), the SNCO Leadership School Seminar, the resident Advanced School, or the Marine Corps Senior Enlisted Leader (MCSEL) Course. All four count; the board message for your cycle is the authority on which set is open.",
            "How you get in: self-enroll for the distance course; the resident set runs through command nomination to the academies, as on the SNCO Leadership School card. Boards read the record — confirm EPME7000 shows complete in MOL well before your board convenes.",
          ],
          flags: [
            "Length NOT CONFIRMED: neither MCO 1553.4B / MARADMIN 630/24 nor the FY26 board language states a length for the EPME7000 resident set, so none is printed. CEME's course schedule controls.",
          ],
          links: [],
          source: USMC_SRC + " · FY26 MSgt/1stSgt board MARADMIN",
          rankSheetKey: "Marine Corps|enlisted|E-8|MSgt",
          rankSheetLabel: "the MSgt rank sheet",
        },
        {
          id: "usmc-snco-leadership-school",
          name: "SNCO Leadership School (and its seminar)",
          summary:
            "SNCO Leadership School search terms: SNCO Leadership School, SNCOIC school, course 31Q, seminar 31R, merged Career Advanced school. Since December 2024 this is the Corps' single resident schoolhouse for the SNCO rungs — the merged successor to the resident Career and Advanced Courses — run at the SNCO academies under CEME.",
          who: "Staff Sergeants (in-grade development) and Gunnery Sergeants — for GySgts it is REQUIRED IN GRADE, paired with EPME7000 (tag on the GySgt rank sheet), and it is one of the resident options the MSgt/1stSgt board accepts.",
          body: [
            "The parts: the resident school (course 31Q) and the SNCO Leadership School Seminar (course 31R), the facilitated form. Which Marines owe which form is set by grade and by the current board/order language — the SSgt sheet tags the school as recommended in-grade development in SSgt, while the GySgt sheet makes it a grade requirement alongside EPME7000. That difference is deliberate and prints as-is: the same schoolhouse serves two rungs at two levels of obligation.",
            "How you get in: command nomination — your training chief and SNCOIC route you to an academy class; there is no self-booking. If your record needs the resident half for a board, ask early: academy classes are scheduled on the academies' calendars, not on yours.",
          ],
          flags: [
            "Length NOT CONFIRMED in the governing sources this book cites (MCO 1553.4B via MARADMIN 630/24 names the courses and the requirement, not a duration). The academies publish current class dates and lengths.",
          ],
          links: [],
          source: USMC_SRC,
          rankSheetKey: "Marine Corps|enlisted|E-7|GySgt",
          rankSheetLabel: "the GySgt rank sheet",
        },
        {
          id: "usmc-first-sergeant-school",
          name: "First Sergeant School & the First Sergeants Course — two courses, one track",
          summary:
            "First Sergeant school search terms: First Sergeant School, First Sergeants Course, course L64, 1stSgt school, 8999. Two similarly named courses sit on the command track and are easy to conflate: First Sergeant School is attended AFTER selection to 1stSgt; the First Sergeants Course is the later course required before promotion to Sergeant Major.",
          who: "Gunnery Sergeants selected to First Sergeant (First Sergeant School, REQUIRED IN GRADE after selection), then First Sergeants bound for SgtMaj (First Sergeants Course, REQUIRED TO PROMOTE — tags on the 1stSgt and SgtMaj rank sheets).",
          body: [
            "First Sergeant School (course L64): MARADMIN 630/24 lists it under 'Attended After Selection to 1stSgt' — the board selects you into the 8999 track first (your latest fitness report must carry the 'F' in block 8h for you to be considered at all), and the school follows as part of entering the track. There is no separate application to shop for; selectees are slated through the selection pipeline and their commands.",
            "The First Sergeants Course is a different, later requirement: MCO 1553.4B lists it as required prior to promotion to SgtMaj, and the SgtMaj rank sheet carries it as that grade's PME gate. A 1stSgt who completed First Sergeant School has NOT thereby completed the First Sergeants Course — the names differ by one letter and the requirements differ by a whole grade.",
          ],
          flags: [
            "Host and length NOT CONFIRMED: the governing sources cited here (MCO 1553.4B via MARADMIN 630/24; MCO P1400.32D) name both courses and their place in the sequence but do not state a location or duration this book can print. MCU/CEME publishes the current convening information.",
          ],
          links: [],
          source: USMC_SRC + " · MCO P1400.32D Ch. 4",
          rankSheetKey: "Marine Corps|enlisted|E-8|1stSgt",
          rankSheetLabel: "the 1stSgt rank sheet",
        },
        {
          id: "usmc-cornerstone",
          name: "Cornerstone — the command senior enlisted leader capstone",
          summary:
            "Cornerstone search terms: Cornerstone Course, course 57D, CSEL course, command senior enlisted leader PME. Cornerstone is the capstone course for Marines serving as command senior enlisted leaders — the SgtMaj/1stSgt in the command seat — paired on the sheets with EJPME II as the CSEL billet requirement.",
          who: "Sergeants Major in (or slated for) CSEL billets — REQUIRED IN GRADE in SgtMaj for CSEL billets per MARADMIN 630/24; recommended for 1stSgts slated to an O-5-level CSEL billet (tags on the SgtMaj rank sheet).",
          body: [
            "What it is: the terminal rung of the Corps' enlisted PME ladder, aimed at the command-seat job itself rather than at a promotion — which is why its tag is a grade/billet requirement, not a promotion gate. It sits beside the Marine Corps Senior Enlisted Leader (MCSEL) Course, which the MSgt sheet names as in-grade development for CSEL-track MGySgts and the FY26 board accepts in the EPME7000 resident set.",
            "How you get in: by nomination through the CSEL and senior-enlisted-academy channels when you are slated to a command seat — this is not a course a Marine self-nominates into off the street. If you are selected for a CSEL billet, your gaining command and the Sergeant Major of the Marine Corps' office machinery drive the seat.",
          ],
          flags: [
            "Host and length NOT CONFIRMED in MCO 1553.4B / MARADMIN 630/24 as cited by the rank sheets — the order names the course (57D) and the requirement; convening details live with MCU and the CSEL community, and are not printed here rather than guessed.",
          ],
          links: [],
          source: USMC_SRC,
          rankSheetKey: "Marine Corps|enlisted|E-9|SgtMaj",
          rankSheetLabel: "the SgtMaj rank sheet",
        },
        {
          id: "usmc-ejpme",
          name: "EJPME I & II — the joint layer (the SEJPME successor)",
          summary:
            "EJPME search terms: EJPME, SEJPME, Enlisted Joint PME, Senior Enlisted Joint PME, JKO, Joint Knowledge Online, course 57X. The joint rung that sits across all services' ladders: two self-paced online courses on Joint Knowledge Online, run by the Joint Staff J-7 — renamed from SEJPME to EJPME in 2022.",
          who: "Senior enlisted in every service. In the Marine Corps: EJPME II is REQUIRED IN GRADE in MGySgt for CSEL billets (MCO 1553.4B via MARADMIN 630/24), and the MSgt sheet recommends EJPME I & II in grade (tags on the MGySgt rank sheet).",
          body: [
            "The parts: EJPME I is aimed at the E-5/E-6 level (about 40 hours of online learning) and EJPME II at E-7 and above (about 45 hours), per the Joint Staff's program descriptions — sequential, self-paced, available around the clock on JKO with a CAC login. There is no resident half and no seat to compete for: the enrollment step is logging in and finishing, and the completion (for Marines, course 57X for EJPME II) must land in your service record to count for anything.",
            "Why it is on this tile and in every other service's story too: joint billets read joint education. The Coast Guard's own solicitations treat EJPME completion as a prerequisite or recommendation for several joint and senior courses, and sister-service senior academies expect it — it is the one course in this section that follows you across services.",
          ],
          flags: [],
          links: [
            {
              label: "Joint Staff J-7 — the EJPME program (JKO)",
              url: "https://www.jcs.mil/DesktopModules/ArticleCS/Print.aspx?PortalId=36&ModuleId=116101&Article=3021239",
            },
          ],
          source: "Joint Staff J-7 / JKO · CJCSI 1805.01 · MCO 1553.4B via MARADMIN 630/24",
          rankSheetKey: "Marine Corps|enlisted|E-9|MGySgt",
          rankSheetLabel: "the MGySgt rank sheet",
        },
      ],
    },
    {
      key: "army",
      label: "Army",
      tileSub: "BLC · ALC · SLC · MLC · Sergeants Major Course (USASMA)",
      intro:
        "The Army's NCO Education System ladder is set by AR 600-8-19 §1-34 in its 6 Mar 2026 edition: each resident course graduation is a pin-on requirement for a specific grade — and the 2026 edition moved the gates. BLC is no longer the Sergeant gate (there is no PME gate to SGT at all in the current regulation); it is the Staff Sergeant pin-on gate. The NCO Leadership Center of Excellence (NCOLCoE) at Fort Bliss owns the common-core courses; ALC and SLC belong to the branch schoolhouses.",
      entries: [
        {
          id: "army-blc",
          name: "Basic Leader Course (BLC)",
          summary:
            "BLC search terms: Basic Leader Course, BLC, Warrior Leader Course, WLC, PLDC, DLC I, NCO academy. The first resident course of the Army's NCO ladder — a branch-immaterial leadership course for junior NCOs, run at NCO academies across the Army — and, under the 2026 regulation, the Staff Sergeant pin-on gate.",
          who: "Specialists, Corporals, and Sergeants — graduation is REQUIRED TO PROMOTE (pin-on) to SSG (AR 600-8-19 §1-34a(1)); BLC graduates competing for SGT earn +150 promotion points, an advantage, not a gate (tags on the SSG rank sheet).",
          body: [
            "The parts: BLC is a single resident course — 22 academic days, 169 academic hours, per the NCO Leadership Center of Excellence, which owns the curriculum every NCO academy teaches. Its distance front-end is Distributed Leader Course I (DLC I): under AR 350-1, DLC I completion is the prerequisite to ATTEND BLC (the academies' own welcome letters print it) — a course prerequisite, not a promotion gate, and the cards here keep those two ideas separate the way the regulation does.",
            "How you get in: through your unit — your training/schools NCO reserves the seat in ATRRS, and HRC's priority categories put Soldiers with a deferred education requirement and those not previously afforded the opportunity first. If you are promotable and not scheduled, that conversation starts with your first-line leader and the unit schools NCO, not with the academy.",
          ],
          flags: [
            "Version trap, as the rank sheets print it: pre-2026 STEP policy (SSD 1 + BLC required for SGT) is SUPERSEDED for the Regular Army by the 6 Mar 2026 AR 600-8-19. Any source still telling you BLC gates Sergeant is quoting the old system.",
          ],
          links: [
            { label: "NCOLCoE — Basic Leader Course", url: "https://www.ncoworldwide.army.mil/Academics/Basic-Leader-Course/" },
          ],
          source: ARMY_SRC,
          rankSheetKey: "Army|enlisted|E-6|SSG",
          rankSheetLabel: "the SSG rank sheet",
        },
        {
          id: "army-alc",
          name: "Advanced Leaders Course (ALC)",
          summary:
            "ALC search terms: Advanced Leaders Course, ALC, BNCOC, branch schoolhouse, sergeant PME. The Sergeant's rung: a branch- and MOS-specific course run by your branch proponent's schoolhouse — the technical half of the NCO ladder, where BLC's branch-immaterial common core gives way to your own field's senior-leader course.",
          who: "Sergeants — graduation is REQUIRED TO PROMOTE (pin-on) to SFC (AR 600-8-19 §1-34a(2)), except RA Soldiers awarded PMOS 42S (Special Band Musicians, who run on their own board) (tag on the SFC rank sheet).",
          body: [
            "The parts: ALC is not one course but a family of them — each branch (Infantry, Signal, Adjutant General, and the rest) runs its own ALC at its own schoolhouse, built on the common core with the branch's technical and tactical content on top. ALC graduates earn +150 promotion points toward SSG while they are SGTs — an advantage at the grade below, separate from ALC's own gate at SFC.",
            "How you get in: seats are reserved in ATRRS through your unit training NCO, with many branch ALCs managed against HRC and branch priorities. Your branch schoolhouse publishes its own class dates, phases, and prerequisites — that page, not a general Army page, is the operative document for your ALC.",
          ],
          flags: [
            "Length NOT CONFIRMED as a single figure — deliberately: ALC lengths and phase structures are set by each branch proponent and differ by MOS, so no Army-wide number exists to print. Your branch schoolhouse's ALC page states yours.",
          ],
          links: [],
          source: ARMY_SRC,
          rankSheetKey: "Army|enlisted|E-7|SFC",
          rankSheetLabel: "the SFC rank sheet",
        },
        {
          id: "army-slc",
          name: "Senior Leaders Course (SLC)",
          summary:
            "SLC search terms: Senior Leaders Course, SLC, ANCOC, senior leader course. The Sergeant First Class's rung — again a branch-proponent course at the branch schoolhouse — and the Master Sergeant pin-on gate in the 2026 regulation.",
          who: "Sergeants First Class — graduation is REQUIRED TO PROMOTE (pin-on) to MSG (AR 600-8-19 §1-34a(3)), except PMOS 42S (tag on the MSG rank sheet).",
          body: [
            "The parts: like ALC, SLC is a family of branch courses rather than a single schoolhouse course — the senior-leader counterpart to ALC in the same proponent system, taken in grade as a SFC looking at the centralized MSG board. The 2026 temporary merit path runs through this card: a SFC serving 12+ months in a 1SG/E-8 billet can be promoted to MSG on the strength of SLC completion plus MQ/FQ standing on the current Evaluation Board OML — the one route where this course, served in the billet, substitutes for the vacancy mechanics.",
            "How you get in: ATRRS reservation through your unit, against branch/HRC priorities, as with ALC. Centralized-board timing matters: SLC completion is read from your record by the board system, so verify it posts.",
          ],
          flags: [
            "Length NOT CONFIRMED as a single figure, for the same reason as ALC: SLC is branch-run and its length is the branch schoolhouse's to state.",
          ],
          links: [],
          source: ARMY_SRC,
          rankSheetKey: "Army|enlisted|E-8|MSG",
          rankSheetLabel: "the MSG rank sheet",
        },
        {
          id: "army-mlc",
          name: "Master Leaders Course (MLC)",
          summary:
            "MLC search terms: Master Leaders Course, MLC, sergeants major course prerequisite. The short resident course that stands between a Master Sergeant and the Sergeants Major Course: completing MLC is not itself the SGM gate — it is the requirement for being SELECTED to the academy where the gate is earned.",
          who: "Master Sergeants — completion is REQUIRED IN GRADE in effect: a requirement for SGM-A selection (AR 600-8-19 §1-34a(4)), sequenced before the pin-on gate on the SGM rank sheet.",
          body: [
            "The parts: MLC is a resident course of two weeks, per the NCO Leadership Center of Excellence's own course list — the shortest rung on the Army ladder and the only one whose job is purely to prepare and screen for the next school. It is run under NCOLCoE, the same center that owns BLC's curriculum and the Sergeants Major Academy itself.",
            "How you get in: through your unit in ATRRS, timed against the CSM/SGM Evaluation Board cycle — MLC completion is a selection input for the academy, so MSGs who want the SGM-A door open finish MLC before the board, not after it.",
          ],
          flags: [],
          links: [
            {
              label: "NCOLCoE course list (BLC · MLC · Sergeants Major Course)",
              url: "https://www.ncoworldwide.army.mil/Portals/76/home/ref/2023%20NCOLCoE%20trifold.pdf?ver=my4bDqoCPO1LkJpaJ6luFw%3D%3D",
            },
          ],
          source: ARMY_SRC,
          rankSheetKey: "Army|enlisted|E-9|SGM",
          rankSheetLabel: "the SGM rank sheet",
        },
        {
          id: "army-sergeants-major-course",
          name: "Sergeants Major Course — U.S. Army Sergeants Major Academy (SGM-A)",
          summary:
            "Sergeants Major Course search terms: Sergeants Major Course, USASMA, SGM-A, Sergeants Major Academy, Fort Bliss, SMC, SMC-DL. The capstone of the Army's enlisted ladder: a board-selected academy course at Fort Bliss whose graduation is the Sergeant Major pin-on requirement.",
          who: "Master Sergeants selected by the annual CSM/SGM Evaluation Board — graduation is REQUIRED TO PROMOTE (pin-on) to SGM (AR 600-8-19 §1-34a(5)), except PMOS 42S (tag on the SGM rank sheet).",
          body: [
            "The parts: the resident Sergeants Major Course runs 10 months at the U.S. Army Sergeants Major Academy, Fort Bliss, Texas (NCOLCoE). A distance-learning version (SMC-DL) runs 18 to 24 months including a two-week resident phase — the non-resident path the temporary-promotion rules contemplate for enrolled students. On graduation from the resident course, graduates are designated promotable with sequence numbers from the prior year's CSM/SGM board OML, and HRC promotes by CPMOS against requirements.",
            "How you get in: you do not apply to the academy — the board selects. The annual CSM/SGM Evaluation Board builds the OML from the MSG file; MLC completion (the card above) is the selection prerequisite; suitability screening applies, and Soldiers found unsuitable, or disenrolled through their own fault, are permanently ineligible for SGM. Your levers are your file and your MLC completion — the academy seat follows the board, not the other way around.",
          ],
          flags: [
            "Wording conflict, printed as the rank sheet prints it: the HRC Oct 2026 memo phrases pin-on eligibility as 'USASMC graduate OR making satisfactory progress in the USASMC non-resident course,' which is looser than §1-34a(5)'s graduation requirement. The regulation controls; the memo reflects the non-resident / temporary-promotion (§1-35c) path for enrolled students.",
          ],
          links: [
            {
              label: "NCOLCoE course list (Sergeants Major Course, resident & distance)",
              url: "https://www.ncoworldwide.army.mil/Portals/76/home/ref/2023%20NCOLCoE%20trifold.pdf?ver=my4bDqoCPO1LkJpaJ6luFw%3D%3D",
            },
          ],
          source: ARMY_SRC,
          rankSheetKey: "Army|enlisted|E-9|SGM",
          rankSheetLabel: "the SGM rank sheet",
        },
      ],
    },
    {
      key: "navy",
      label: "Navy",
      tileSub: "FLDC · ILDC · ALDC · CPO-LDC · PMK-EE · Senior Enlisted Academy",
      intro:
        "The Navy runs two systems side by side. The Enlisted Leader Development (ELD) continuum — FLDC, ILDC, ALDC, CPO-LDC — is a set of short, facilitated classroom courses delivered at commands by Naval Leadership and Ethics Command (NLEC)-trained facilitators, sequenced by the grade you hold. Beside it sits PMK-EE, the online knowledge exam owed once per grade. At the top, the Senior Enlisted Academy in Newport is the E-9 gate. BUPERSINST 1430.16H carries the advancement rules; NAVADMIN 237/23 carries the ELD course facts.",
      entries: [
        {
          id: "navy-fldc",
          name: "Foundational Leader Development Course (FLDC)",
          summary:
            "FLDC search terms: FLDC, Foundational Leader Development Course, ELD, E-3 E-4 leadership course. The first ELD course: a 3-day facilitated classroom course for E-3 and E-4 Sailors, delivered at the command level by NLEC-trained facilitators — and, unlike the courses above it, not an advancement gate.",
          who: "E-3 and E-4 Sailors — BY-GRADE development, NOT a requirement: the E-4 rank sheet tags FLDC as delivered by grade band and not a gate to E-4, and BUPERSINST 1430.16H states E-4 Sailors may attend without it being an eligibility requirement.",
          body: [
            "The parts: FLDC is a formal 3-day course of instruction (NAVADMIN 237/23) — 8 hours of facilitation per day, classes of 8 to 20 Sailors, curriculum that may not be shortened or altered locally. It replaced the old Petty Officer Selectee Leadership Course. There is no distance half; the ELD courses are the resident-style half of the Navy's system, with PMK-EE (below) as the online counterpart at the higher grades.",
            "How you get in: your command schedules you. NAVADMIN 237/23 puts ELD planning and tracking on the command's chief/senior enlisted leader, working with the command's ELD facilitators — if you are an E-3/E-4 without a class date, your chief is the route, and the course is worth taking early: it is the foundation ILDC assumes.",
          ],
          flags: [],
          links: [
            {
              label: "NAVADMIN 237/23 — ELD course lengths & delivery",
              url: "https://www.mynavyhr.navy.mil/Portals/55/Messages/NAVADMIN/NAV2023/NAV23237.txt",
            },
          ],
          source: NAVY_SRC,
          rankSheetKey: "Navy|enlisted|E-4|PO3",
          rankSheetLabel: "the PO3 rank sheet",
        },
        {
          id: "navy-ildc",
          name: "Intermediate Leader Development Course (ILDC)",
          summary:
            "ILDC search terms: ILDC, Intermediate Leader Development Course, E-5 leadership course, E-6 exam prerequisite. The E-5 ELD course — same facilitated format as FLDC, one grade up — and from calendar year 2025 a hard prerequisite: no ILDC, no E-6 advancement exam.",
          who: "E-5 Sailors — REQUIRED TO PROMOTE to E-6: ILDC is a prerequisite to take the E-6 NWAE starting CY2025 (tag on the PO1 rank sheet).",
          body: [
            "The parts: a 3-day formal course (NAVADMIN 237/23), delivered by NLEC-trained fleet facilitators at commands and fleet sites, 8-hour days, classes of 8–20. ILDC is taken IN grade as an E-5 — it is not something you can knock out early as an E-4 or late as an E-6 selectee without consequence, because the exam-eligibility check reads completion against the cycle's deadlines.",
            "How you get in: through your command's ELD schedule — your chief and the command facilitators build the class rosters. The practical trap is timing: an E-5 who waits until the exam cycle is announced may find the local classes full, so this is a course to ask about at the start of the cycle year, not the end.",
          ],
          flags: [],
          links: [
            { label: "MyNavy HR — Enlisted Leader Development", url: "https://www.mynavyhr.navy.mil/Support-Services/Culture-Resilience/Leaders-Toolkit/Enlisted-Leader/" },
          ],
          source: NAVY_SRC,
          rankSheetKey: "Navy|enlisted|E-6|PO1",
          rankSheetLabel: "the PO1 rank sheet",
        },
        {
          id: "navy-aldc",
          name: "Advanced Leader Development Course (ALDC)",
          summary:
            "ALDC search terms: ALDC, Advanced Leader Development Course, E-6 leadership course, chief exam prerequisite. The E-6 ELD course and the gate in front of the Chief's exam: from CY2025, ALDC completion is a prerequisite to take the E-7 NWAE.",
          who: "E-6 Sailors — REQUIRED TO PROMOTE to E-7 (tag on the CPO rank sheet).",
          body: [
            "The parts: a 4-day formal course (NAVADMIN 237/23) in the same facilitated ELD format — NLEC curriculum, fleet facilitators, 8-hour days. ALDC is the last of the petty-officer ELD courses; the chief-grade counterpart (CPO-LDC) is the next card.",
            "How you get in: your command's ELD roster, as with ILDC. Because ALDC gates the E-7 exam itself — not just advancement after it — an E-6 approaching exam eligibility without ALDC is blocked upstream of everything else in the cycle; treat it as the first deadline of your chief season, not an errand during it.",
          ],
          flags: [],
          links: [
            {
              label: "NAVADMIN 237/23 — ELD course lengths & delivery",
              url: "https://www.mynavyhr.navy.mil/Portals/55/Messages/NAVADMIN/NAV2023/NAV23237.txt",
            },
          ],
          source: NAVY_SRC,
          rankSheetKey: "Navy|enlisted|E-7|CPO",
          rankSheetLabel: "the CPO rank sheet",
        },
        {
          id: "navy-cpo-ldc",
          name: "Chief Petty Officer Leader Development Course (CPO-LDC)",
          summary:
            "CPO-LDC search terms: CPO-LDC, Chief Petty Officer Leader Development Course, E-7 leadership course, E-8 board prerequisite. The chief-grade ELD course: 5 days, taken as an E-7, and the prerequisite for advancement to Senior Chief from the FY26 selection board.",
          who: "E-7 Sailors — REQUIRED TO PROMOTE to E-8: CPO-LDC is a prerequisite for E-8 advancement/selection commencing with the FY26 board (tag on the SCPO rank sheet).",
          body: [
            "The parts: a 5-day formal course (NAVADMIN 237/23) — the longest of the ELD line — tied closely to the CPO Mission, Vision and Guiding Principles. Note what it is not: CPO-LDC does not substitute for the Senior Enlisted Academy at the next grade, and the Senior Enlisted Academy does not substitute for it. They are separate requirements at separate grades, and the E-8 sheet is explicit that CPO-LDC is the gate while SEA at that grade is the expectation.",
            "How you get in: command ELD scheduling, as with the rest of the continuum — with one difference in weight: because CPO-LDC gates a selection board rather than an exam, the deadline that matters is the board's eligibility date, and chiefs approaching an E-8 board should verify completion is in the Electronic Service Record well before it convenes.",
          ],
          flags: [],
          links: [
            { label: "MyNavy HR — Enlisted Leader Development", url: "https://www.mynavyhr.navy.mil/Support-Services/Culture-Resilience/Leaders-Toolkit/Enlisted-Leader/" },
          ],
          source: NAVY_SRC,
          rankSheetKey: "Navy|enlisted|E-8|SCPO",
          rankSheetLabel: "the SCPO rank sheet",
        },
        {
          id: "navy-pmk-ee",
          name: "PMK-EE — Professional Military Knowledge Eligibility Exam",
          summary:
            "PMK-EE search terms: PMK-EE, Professional Military Knowledge, eligibility exam, PMK, once per grade. The Navy's online knowledge exam that runs beside the ELD classroom courses: a pass, once per pay grade, is an eligibility requirement for advancement to E-5, E-6, and E-7 — and for no other grades.",
          who: "Sailors advancing TO E-5, E-6, or E-7 — REQUIRED TO PROMOTE at exactly those three grades (BUPERSINST 1430.16H ¶201.c). NOT required for E-4 (automatic advancement) and NOT required for E-8/E-9 boards.",
          body: [
            "The parts: PMK-EE is a single online exam per grade — there is no resident half and no class to attend. You take the exam for the grade you are advancing TO, once, and the pass stands for that grade's cycles. The deadlines are administrative, not academic: each advancement cycle's NAVADMIN sets the PMK-EE completion deadline for that cycle, and missing it makes you ineligible for the cycle regardless of your exam score or eval.",
            "How you get in: you enroll and test online through MyNavy HR's PMK-EE system — this is the one Navy requirement in this tile that is genuinely self-service. Do it early in the cycle: the system records the pass, and the cycle NAVADMIN's deadline is the wall.",
          ],
          flags: [
            "Scope conflict, printed as the sheets print it: earlier Navy material (2018-era NAVADMINs and app descriptions) described PMK-EE as required for 'E-4 through E-7.' BUPERSINST 1430.16H limits the requirement to advancement TO E-5, E-6, and E-7 — the H instruction controls, and this book follows H.",
          ],
          links: [],
          source: NAVY_SRC,
          rankSheetKey: "Navy|enlisted|E-5|PO2",
          rankSheetLabel: "the PO2 rank sheet",
        },
        {
          id: "navy-sea",
          name: "Senior Enlisted Academy (SEA)",
          summary:
            "Senior Enlisted Academy search terms: SEA, Senior Enlisted Academy, Newport, Naval War College, 8SEA, E-9 prerequisite. The Navy's senior enlisted capstone: a blended academy course at the Naval War College in Newport, Rhode Island — and a hard prerequisite for advancement to Master Chief.",
          who: "Senior Chiefs (E-8) — completion is REQUIRED TO PROMOTE to E-9: a prerequisite to be selection-board eligible for MCPO, evidenced by NEC 8SEA in the Electronic Service Record (tag on the MCPO rank sheet). SEA has also long been required before a first Command Master Chief or Chief of the Boat tour.",
          body: [
            "The parts, per NETC's current program overview: the course runs 7 weeks start to finish — 3 weeks of facilitated distance learning, a 1-week nonacademic period, and 3 weeks in residence in Newport. The phases are consecutive and may not be split. It is a single course for all students — active, reserve, sister-service, and international senior enlisted sit the same program.",
            "How you get in: through your command — NETC publishes the eligibility rules and class schedule on the SEA pages, and commands route their senior chiefs into classes against the board calendar. Plan it against your E-9 board eligibility, not after selection: the requirement is to be board-ELIGIBLE, which means the course must be complete (and the 8SEA NEC posted) before the board, not after it.",
          ],
          flags: [
            "Format history, because old pages still circulate: the SEA previously ran longer distance phases (a 9-week DL + 3-week resident structure from the 2016-era expansion). NETC's current program overview — the 7-week structure above — is the operative description.",
          ],
          links: [
            { label: "NETC — Senior Enlisted Academy: Program Overview", url: "https://www.netc.navy.mil/Commands/Senior-Enlisted-Academy/Program-Overview/" },
          ],
          source: "NETC (Naval Education and Training Command) · BUPERSINST 1430.16H ¶201.e",
          rankSheetKey: "Navy|enlisted|E-9|MCPO",
          rankSheetLabel: "the MCPO rank sheet",
        },
      ],
    },
    {
      key: "airforce",
      label: "Air Force",
      tileSub: "ALS · NCO Academy · SNCO Academy · Chief Leadership Course",
      intro:
        "The Department of the Air Force runs its enlisted PME through the Thomas N. Barnes Center for Enlisted Education at Maxwell AFB: the Barnes Center owns the curriculum, and the schoolhouses — base ALS schools and the academies — deliver it. Under DAFI 36-2502 the first three rungs are in-residence and carry the hardest enforcement in this section: promotion is withheld until the course is complete, and a promotion left incomplete past its cycle can be removed. TSgt and CMSgt have no sew-on gate — the sheets say so, and the cards here don't invent one.",
      entries: [
        {
          id: "af-als",
          name: "Airman Leadership School (ALS)",
          summary:
            "ALS search terms: ALS, Airman Leadership School, first EPME, staff sergeant school. The first level of Air Force enlisted PME: a resident schoolhouse course at bases worldwide that prepares Senior Airmen to supervise — and the course a SSgt select must complete before sewing on.",
          who: "Senior Airmen selected for SSgt — ALS in-residence is REQUIRED TO PROMOTE in the Air Force's construction: promotion is WITHHELD until ALS is complete (DAFI 36-2502 Table 1.1; tag on the SSgt rank sheet).",
          body: [
            "The parts: ALS is 24 academic days — 192 hours — per the Air University course syllabus, taught at base-level schoolhouses (68 active-duty schools and one Air National Guard school, on curriculum the Barnes Center provides to all of them). For Airmen it is an in-residence requirement; the Barnes Center also fields a self-study version for Guard and Reserve Airmen when resident attendance is not possible — that distance version does not satisfy the Regular Air Force in-residence rule (prior DL credit carried in from the Reserve side is the stated exception on the sheet).",
            "How you get in: your unit and first sergeant schedule you through your base's ALS — classes are filled at installation level against promotion cycles. The practical fact every SrA should know: your sew-on date is hostage to a class seat, so an early conversation with your supervisor and the unit training manager beats a late one.",
          ],
          flags: [
            "The withhold rule has a second edge (DAFI 36-2502, Table 1.1/Note 9 as the sheets print it): if EPME is not complete by the end of the promotion cycle, the promotion is removed and not reinstated — SSgt is the stated exception to removal. Squadron commanders may defer EPME up to 179 days in the published circumstances. The SSgt rank sheet carries the full rule.",
          ],
          links: [
            {
              label: "Air University (Barnes Center) — ALS course syllabus",
              url: "https://www.airuniversity.af.edu/Portals/10/Barnes/ALS/ALS%20Course%20Syllabus%20(30%20Jun%2024)%20(1).pdf",
            },
          ],
          source: AF_SRC,
          rankSheetKey: "Air Force|enlisted|E-5|SSgt",
          rankSheetLabel: "the SSgt rank sheet",
        },
        {
          id: "af-ncoa",
          name: "Noncommissioned Officer Academy (NCOA)",
          summary:
            "NCOA search terms: NCOA, NCO Academy, master sergeant school, EPME level 2. The second level of DAF EPME: a resident academy course for Technical Sergeants, at a small set of academy sites worldwide — and the MSgt sew-on gate.",
          who: "Technical Sergeants selected for MSgt — NCOA in-residence is REQUIRED TO PROMOTE (sew-on withheld without it), mirroring the ALS rule one grade down (DAFI 36-2502 Table 1.1; tag on the MSgt rank sheet). Note the gap the sheets insist on: there is NO EPME gate for TSgt itself — NCOA gates E-7, not E-6.",
          body: [
            "The parts: a resident course of 25 academic days / 196 hours per the Barnes Center, delivered at the Air Force's NCO academies — Air University's published site list includes Keesler, Lackland, Sheppard, and Tyndall in CONUS and Hickam, Kadena, and McGhee Tyson ANGB among the academies. Unlike ALS, this is a travel course: most students attend away from their home station on TDY orders.",
            "How you get in: through your unit training manager against academy class dates and your promotion increment — the same withhold mechanics as ALS apply, so the seat search starts when you are selected, not when your line number is near.",
          ],
          flags: [],
          links: [
            {
              label: "Air University — NCOA & SNCOA (international PME listing)",
              url: "https://www.airuniversity.af.edu/International-Affairs/Display/Article/3206315/international-professional-military-education/",
            },
          ],
          source: AF_SRC,
          rankSheetKey: "Air Force|enlisted|E-7|MSgt",
          rankSheetLabel: "the MSgt rank sheet",
        },
        {
          id: "af-sncoa",
          name: "Senior Noncommissioned Officer Academy (SNCOA)",
          summary:
            "SNCOA search terms: SNCOA, Senior NCO Academy, Airmanship 800, Gunter Annex, senior master sergeant school. The third level of DAF EPME: a single-schoolhouse resident academy at Maxwell AFB–Gunter Annex, Alabama — and the SMSgt sew-on gate.",
          who: "Master Sergeants selected for SMSgt — SNCOA in-residence is REQUIRED TO PROMOTE (DAFI 36-2502 Table 1.1; tag on the SMSgt rank sheet). Joint and other-service senior enlisted academies listed in the DAFI's Note 10 are equivalent to SNCOA.",
          body: [
            "The parts: 25 academic days — 200 classroom hours — per Air University, at one schoolhouse: the SNCO Academy at Maxwell AFB–Gunter Annex. The single-site design is deliberate at this level: the whole DAF senior enlisted cohort passes through one academy, which is also why class seats are scheduled centrally rather than by installations.",
            "How you get in: selection drives scheduling — MSgts selected for SMSgt are slated into academy classes through the DAF's EPME scheduling system and their units; the withhold rule (promotion held until graduation) is the reason the academy seat is arranged as part of the promotion itself.",
          ],
          flags: [],
          links: [
            {
              label: "Air University — SNCOA (international PME listing)",
              url: "https://www.airuniversity.af.edu/International-Affairs/Display/Article/3206315/international-professional-military-education/",
            },
          ],
          source: AF_SRC,
          rankSheetKey: "Air Force|enlisted|E-8|SMSgt",
          rankSheetLabel: "the SMSgt rank sheet",
        },
        {
          id: "af-clc",
          name: "Chief Leadership Course (CLC)",
          summary:
            "CLC search terms: CLC, Chief Leadership Course, chief master sergeant course, post-promotion EPME. The top of the DAF enlisted ladder is different in kind: CLC is not a gate to CMSgt — nothing is — it is a course a new Chief owes inside the grade, within the first year.",
          who: "New Chief Master Sergeants — CLC is REQUIRED IN GRADE: complete within 1 year of promotion (DAFI 36-2502 Table 1.1 lists the EPME requirement TO E-9 as N/A; the CLC obligation runs the other direction) (tag on the CMSgt rank sheet).",
          body: [
            "What it is: the capstone enlisted course of the Barnes Center system, taken after the promotion it follows — the only rung in the Air Force tile where the school comes after the stripe. That ordering matters for planning: a new CMSgt's first year carries a hard education deadline alongside the new job, and units schedule it the way they schedule any other grade requirement.",
            "How you get in: through the same DAF EPME scheduling channels as the SNCOA, arranged by your unit after promotion — there is no board and no competition for the seat; the requirement is automatic with the grade.",
          ],
          flags: [
            "Length and class format NOT CONFIRMED here: DAFI 36-2502 — the source the rank sheets cite — carries the requirement and the 1-year clock but not a course length this book can print, so none is. The Barnes Center's current course schedule states it.",
          ],
          links: [],
          source: AF_SRC,
          rankSheetKey: "Air Force|enlisted|E-9|CMSgt",
          rankSheetLabel: "the CMSgt rank sheet",
        },
      ],
    },
    {
      key: "spaceforce",
      label: "Space Force",
      tileSub: "The DAF schoolhouses — under the opposite rule",
      intro:
        "The Space Force has no separate enlisted schoolhouse ladder in its promotion instruction: Guardians attend the Department of the Air Force courses on the Air Force tile (ALS, NCOA, SNCOA) — but the Space Force Promotion Instruction (SPFI 36-2502) attaches the opposite consequence to them. This tile exists so that difference is never blurred by borrowing the Air Force's tags.",
      entries: [
        {
          id: "sf-epme-mandatory-not-gating",
          name: "Guardian EPME — mandatory, tracked, and NOT a promotion gate",
          summary:
            "Space Force EPME search terms: Space Force PME, Guardian EPME, SPFI 36-2502, ALS for Guardians, mandatory not gating. Guardians complete the same DAF enlisted PME courses as Airmen — ALS at the Sergeant rung, the academy courses above it — as a service requirement. What the Space Force does not do is hold a promotion hostage to them.",
          who: "Guardians at every enlisted rung — EPME is MANDATORY but NOT a promotion gate (SPFI 36-2502 §1.9; the Sgt rank sheet carries this as pack flag F7, and the TSgt–CMSgt sheets repeat it).",
          body: [
            "The contrast, stated plainly because it decides real careers: an Airman selected for SSgt does not sew on until ALS is complete — the Air Force card in this section. A Guardian selected for Sergeant promotes on the board's timeline while the EPME requirement is tracked separately as a service obligation. Same schoolhouses, same courses, opposite enforcement — which is why this book never copies an Air Force EPME tag onto a Space Force sheet, and why a Guardian reading the Air Force tile should take the course facts and leave the gate language there.",
            "How you get in: through your unit and the DAF EPME scheduling system, exactly as Airmen do — the courses, sites, and lengths are the Air Force tile's cards (ALS 24 academic days; NCOA 25; SNCOA 25 at Gunter Annex). What differs is only the consequence printed above.",
          ],
          flags: [],
          links: [],
          source: "SPFI 36-2502 §1.9 · DAFI 36-2502 (course facts, Air Force tile)",
          rankSheetKey: "Space Force|enlisted|E-5|Sgt",
          rankSheetLabel: "the Space Force Sgt rank sheet",
        },
      ],
    },
    {
      key: "coastguard",
      label: "Coast Guard",
      tileSub: "ALP · LAMS · Chief Petty Officer Academy · SELC",
      intro:
        "The Coast Guard's enlisted leadership continuum is run by the Office of Leadership (CG-12C) and the Leadership Development Center: four courses — ALP, LAMS, the Chief Petty Officer Academy, and SELC — each bolted to a specific advancement, with the commanding officer required to verify completion (or an approved waiver) before the advancement takes effect. The annual ALCOAST leadership-training messages carry the current course facts; ALCOAST 343/25 is the one cited here.",
      entries: [
        {
          id: "cg-alp",
          name: "Apprentice Leadership Program (ALP)",
          summary:
            "ALP search terms: ALP, Apprentice Leadership Program, A-school leadership, E-4 advancement requirement. The first rung of the Coast Guard continuum — a leadership course delivered primarily inside 'A' school — and a requirement to advance to Petty Officer Third Class.",
          who: "Members approaching E-4 — ALP is REQUIRED TO PROMOTE to E-4 (CG-12C; tag on the PO3 rank sheet).",
          body: [
            "The parts: ALP is built into the front of the pipeline — CG-12C describes it as primarily delivered to students attending their respective 'A' school, so most members complete it before they ever reach the fleet as rated petty-officer candidates; members who reach E-4 eligibility without it complete it through their unit's arrangements. It is the foundation the rest of the continuum assumes: LAMS at the next rung builds on the same leadership framework.",
            "How you get in: for most, you don't apply — the course arrives with A-school. If you are an E-3 in the fleet without ALP on your record, your unit training officer is the route, and the time to fix it is before your advancement eligibility date, not after.",
          ],
          flags: [
            "Length NOT CONFIRMED: the CG-12C sources the rank sheets cite establish ALP's requirement and its A-school delivery but do not state a single course length this book can print, so none is.",
          ],
          links: [],
          source: CG_SRC,
          rankSheetKey: "Coast Guard|enlisted|E-4|PO3",
          rankSheetLabel: "the PO3 rank sheet",
        },
        {
          id: "cg-lams",
          name: "Leadership and Management School (LAMS)",
          summary:
            "LAMS search terms: LAMS, Leadership and Management School, course 340720, SWE eligibility, E-6 requirement. The Coast Guard's first-line-supervisor school: a 5-day course for members heading to E-6 — and an eligibility requirement for the Servicewide Exam that gets them there.",
          who: "E-5s — LAMS (course 340720) is REQUIRED for SWE eligibility for E-6 (ALCOAST 279/24, carried forward in ALCOAST 343/25; tag on the PO1 rank sheet).",
          body: [
            "The parts: LAMS is a 5-day course, run three ways: resident at Training Center Petaluma, Training Center Yorktown, and the Coast Guard Academy in New London; virtually (a one-week virtual format taught by instructors from those same three centers); and as an exportable course delivered at units across the service (the Leadership Development Center's own course page and ALCOAST 343/25 agree on the shape). One week, first-line-supervisor content, small classes.",
            "How you get in: through your unit training officer against the LAMS schedule — and mind the clock that makes this card matter: LAMS gates SWE ELIGIBILITY, so it must be complete before you may compete, not before you advance. If your graduation would fall after the SWE correction deadline and you could not attend during the prior year, a memo-waiver route exists — requests route to PPC (Personnel Service Center) through FORCECOM's Leadership Development Branch (FC-LDR) for endorsement (ALCOAST 343/25).",
          ],
          flags: [
            "Timing nuance, as the pack prints it: ALCOAST 279/24's wording (required for SWE eligibility) is the more specific statement and is the one used here; CG-12C's general FAQ phrases the continuum as 'required in order to advance to the next higher pay grade.' Both are official; the SWE-eligibility framing is the operative one for planning.",
          ],
          links: [
            {
              label: "CG Office of Leadership — LAMS (340720)",
              url: "https://www.dcms.uscg.mil/Our-Organization/Assistant-Commandant-for-Human-Resources-CG-1/Civilian-Human-Resources-Diversity-and-Leadership-Directorate-CG-12/Office-of-Leadership-DCMS-DPR-5/Courses/LAMS-340720/",
            },
          ],
          source: CG_SRC,
          rankSheetKey: "Coast Guard|enlisted|E-6|PO1",
          rankSheetLabel: "the PO1 rank sheet",
        },
        {
          id: "cg-cpoacad",
          name: "Chief Petty Officer Academy (CPOACAD)",
          summary:
            "CPOACAD search terms: CPO Academy, Chief Petty Officer Academy, CPOACAD, course 230442, Petaluma, E-7 advancement. The Coast Guard's chief-grade school: a 4-week resident course in Petaluma, California — attended AFTER you make the advancement cut, and your advancement waits on it.",
          who: "E-6s above the published SWE cutoff — REQUIRED before advancing to E-7: the commanding officer shall withhold the advancement until CPOACAD is complete or a CG-12C waiver is approved (tag on the CPO rank sheet).",
          body: [
            "The parts: a 4-week resident course held in Petaluma, CA (ALCOAST 343/25). The sequencing is this card's whole point: unlike LAMS, which gates competing, CPOACAD gates the advancement itself — you compete in the SWE, make the cutoff, get slated to the academy by list order (frocked to E-7 the day before departing, per the CG-12C business rules), graduate, and only then does the advancement take effect. If the course isn't complete and no waiver is approved before the eligibility list expires (16 Dec), the member must re-compete.",
            "How you get in: you are slated, not self-enrolled — CG-12C's slating runs off the advancement list. Your job is readiness and availability when your number comes up; the academy's seat follows the list.",
          ],
          flags: [
            "Double listing, reconciled as the sheets reconcile it: CG-12C material also lists CPOACAD as 'required for advancement to E-8' (ALCOAST 279/24). That is the backstop for legacy chiefs who never completed it before advancing — the E-8 listing catches them (they are automatically slated) — not a second, separate course. One academy, one completion.",
          ],
          links: [
            { label: "ALCOAST 343/25 — enlisted leadership training requirements update", url: "https://content.govdelivery.com/accounts/USDHSCG/bulletins/3ed8acb" },
          ],
          source: CG_SRC,
          rankSheetKey: "Coast Guard|enlisted|E-7|CPO",
          rankSheetLabel: "the CPO rank sheet",
        },
        {
          id: "cg-selc",
          name: "Senior Enlisted Leadership Course (SELC)",
          summary:
            "SELC search terms: SELC, Senior Enlisted Leadership Course, course 501799, E-9 requirement, New London. The top of the Coast Guard continuum: a blended course — six weeks online, then two weeks resident at the Leadership Development Center in New London — required for advancement to Master Chief.",
          who: "E-8s — SELC (course 501799) is REQUIRED TO PROMOTE to E-9 (ALCOAST 279/24 / 343/25; tag on the MCPO rank sheet).",
          body: [
            "The parts: 6 weeks of online, asynchronous training followed by 2 weeks resident in New London, CT (ALCOAST 343/25) — the only blended course on the Coast Guard ladder, built for members who are already in senior billets. The continuum also accepts substitutes at this level: authorized DoD senior enlisted academies (the Navy's SEA, the Air Force SNCOA) are accepted in the CG continuum per CG-12C — a Coast Guardsman who has graduated a sister-service academy is not sent back through SELC for the same rung.",
            "How you get in: members above the E-9 advancement cut submit an Electronic Training Request (ETR) for the earliest available SELC and complete it — or hold a CG-12C waiver — before advancing; the CO withholds the advancement otherwise. Advancement to E-9 itself runs through the Master Chief Advancement Panel (MCAP), not an exam — the MCPO rank sheet carries that mechanism.",
          ],
          flags: [],
          links: [
            { label: "ALCOAST 343/25 — enlisted leadership training requirements update", url: "https://content.govdelivery.com/accounts/USDHSCG/bulletins/3ed8acb" },
          ],
          source: CG_SRC,
          rankSheetKey: "Coast Guard|enlisted|E-9|MCPO",
          rankSheetLabel: "the MCPO rank sheet",
        },
      ],
    },
    // Corporals Course Study Library (Dec 4, 2026) — the USMC
    // course's own student guides as study entries, built in
    // cplcourse.ts. Appended after the branch tiles; its label
    // names the Marine Corps, so the scope toggle files it with
    // the USMC tile under "mine".
    CPL_COURSE_TILE,
  ],
};

/** Every PME entry, flattened — used by the search index's section
 * hit and by the Rank Charts back-link lookup. */
export const PME_ENTRIES: PackEntry[] = PME_SECTION.tiles.flatMap((t) => t.entries);

/** The PME card a rank detail sheet links back to: the entry whose
 * cross-link points at that sheet. Returns the entry name (the
 * PackSectionView focusCard key) or null when no card claims the
 * sheet — most officer/warrant sheets have no leadership-school
 * card, and their sheets simply show no door. */
export function pmeEntryNameForSheet(sheetKey: string): string | null {
  const e = PME_ENTRIES.find((x) => x.rankSheetKey === sheetKey);
  return e ? e.name : null;
}
