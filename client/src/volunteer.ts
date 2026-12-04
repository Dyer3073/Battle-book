// Volunteer for Deployment — built Nov 10, 2026 at Christian's request:
// how a serving member gets on, signs up for, and volunteers for
// deployments and active-duty tours, and where to go to do it.
// Official channels only, each verified against an official
// .mil / service page at build time (Nov 10, 2026):
//  - USMC: MARFORRES "Active Billets: ADOS Opportunities" (the G-1
//    Sourcing Cell's landing page) and HQMC Reserve Affairs (RAP-3)'s
//    ADOS program page on manpower.marines.mil, which prints the
//    Active Billets URL itself; MOL's address as printed in a current
//    MARADMIN (https://mol.tfs.usmc.mil).
//  - Army: the MOBCOP / Tour of Duty explainer carried on an official
//    National Guard site (ng.ms.gov), which prints TOD's own
//    definition, the DAMPS-A packet step, the G1 MOB Volunteer list
//    route, and the HRC contact — plus the Army Reserve's own HRC/IMA
//    article describing TOD on usar.army.mil.
//  - Navy: MyNavy HR's Augmentation pages (PERS-46) and the
//    IA/GSA page (PERS-41), the U.S. Fleet Forces IA site, and the
//    MyNavy Portal Deployment & Mobilization page.
//  - Air Force / Space Force: AFRC's IR Vacancy Guide (afrc.af.mil),
//    which describes the Volunteer Reserve System (VRS) on ARCNet,
//    MPA/RPA tours, RMVS via AFPC Secure, and myFSS/myIMA routing.
//    No clean public VRS URL was verified — VRS sits behind AFPC
//    Secure / ARCNet — so this section routes through myFSS and
//    prints that limit as a flag instead of guessing a link.
//  - Coast Guard: PSC-RPM-3's Volunteer Opportunities page and the
//    Surge Staffing Section's help guide (both dcms.uscg.mil), and
//    MyCG's Reserve Mobilization page — Direct Access Mobilization
//    System named as the application system on both official pages.
// No billet counts, vacancy lists, window dates, or tour-length
// tables anywhere: those change constantly and live at the official
// boards linked on the cards. Lengths and pay are concept-level
// only, from the services' own program descriptions. The call-up
// authorities themselves (§12301(d) voluntary orders and the rest)
// live in Guard & Reserve and are cross-named, never re-derived.

import type { PackSection } from "./seven";

export const VOLUNTEER_CHECKLIST_ID = "volunteer-readiness";
export const VOLUNTEER_CHECKLIST_LABEL = "Readiness Checklist — Get Green First";

export type VolunteerCheckItem = { n: number; title: string; text: string };

/** The readiness gate, in the order commands check it. Check state is
 * profile-saved through the app's standard checklist store
 * (profile_checklists via getChecklistState / setChecklistItem — the
 * Reenlistment / First 30 Days pattern). */
export const VOLUNTEER_READINESS: VolunteerCheckItem[] = [
  {
    n: 1,
    title: "Medical readiness current — PHA done, IMR green",
    text: "A current Periodic Health Assessment and green Individual Medical Readiness status are the first gate for almost every billet and mobilization. If your PHA is expired or a readiness item is red, fix that before you apply — sourcing cells screen on it.",
  },
  {
    n: 2,
    title: "Dental readiness current",
    text: "Dental classification is part of deployability. An overdue exam or untreated Class 3 condition can hold orders up; get the dental readiness line green with medical.",
  },
  {
    n: 3,
    title: "Admin record current — service record, DEERS, contact data",
    text: "Your personnel record is what a sourcing cell sees: grade, MOS/rating/AFSC, clearance-relevant data, and how to reach you. Marines check theirs in Marine Online (MOL); every branch has its own record home (MyNavy HR / NSIPS, IPPS-A, myFSS, Direct Access). Fix wrong data at S-1 / your admin shop first.",
  },
  {
    n: 4,
    title: "Fitness and standards current",
    text: "Current fitness test and height/weight (or your service's body-composition standard) on record. A lapsed test reads as not-ready on the same screens readiness does.",
  },
  {
    n: 5,
    title: "Family readiness in place — Family Care Plan where required",
    text: "If your service requires you to have a Family Care Plan, it must be signed, approved, and current before you are deployable — the full rules and the 32-item pre-deployment checklist live in Family Care Plan & Deployment Readiness. Even where no formal plan is required, your family should know the plan for your absence.",
  },
  {
    n: 6,
    title: "Legal papers started — will and powers of attorney route known",
    text: "A current will and the right powers of attorney are drawn up with your installation legal assistance office (free for eligible members) — not drafted from templates. Know the office and the appointment route before orders arrive; the Family Care Plan & Deployment Readiness section walks the paper list.",
  },
  {
    n: 7,
    title: "Emergency information current — My Emergency Card filled in",
    text: "Emergency contacts, unit, allergies, and medications in one place your family can reach. Battle Book's My Emergency Card holds exactly that, private to your profile.",
  },
  {
    n: 8,
    title: "Civilian life ready — employer and family conversation had",
    text: "Voluntary orders still activate your USERRA rights and duties: know the notice rules before you need them (Know Your Rights carries the USERRA deadlines and the ESGR → DOL VETS ladder). Tell your employer and family early, in the way your orders and chain of command direct — surprises are what break tours.",
  },
];

export const VOLUNTEER_SECTION: PackSection = {
  view: "volunteer",
  title: "Volunteer for Deployment",
  headSub:
    "Getting on a deployment, a mobilization, or an active-duty tour on purpose: the kinds of opportunities, how volunteering actually works step by step, and the official board for your branch — Marines deepest, because that's this book's home branch.",
  intro:
    "Every volunteer path in every branch runs through the same two doors: your chain of command and your unit admin / S-1. The boards and systems in this section are where opportunities are advertised — but no board selects you around your command, and readiness gates everything: a member whose PHA, dental, admin record, or family readiness is red is not a candidate yet, whatever the board says. Start with the checklist above, then find your branch's board below.",
  standing:
    "Official channels only. Volunteering is never guaranteed — a billet has to exist, be funded, and fit your grade and job, and your command has to release you. Never pay anyone to find or 'broker' a deployment: no legitimate billet is sold, and every official route in this section is free.",
  tiles: [
    {
      key: "kinds",
      label: "The Kinds of Opportunities",
      tileSub: "Mobilization · ADOS · augmentee billets · attaching to a deploying unit",
      intro:
        "Four shapes cover almost every way a member ends up on a deployment or tour by choice. They differ in who writes the orders, how long they run, and how you raise your hand — the order type on the orders themselves is what controls pay and benefits, so read the authority line when orders come (Guard & Reserve prints the call-up authorities by name).",
      entries: [
        {
          id: "kind-mobilization",
          name: "Mobilization orders — your unit, or a requirement, is called up",
          summary:
            "Mobilization search terms: mobilize, mobilization orders, call-up, 12302, 12304, 12304b. A mobilization orders a unit or named individuals to active duty under a Title 10 authority. Members volunteer for mobilization billets through their unit and service sourcing channels — you do not apply to the Pentagon; you make sure your command knows you want to go and your readiness is green.",
          who: "Mostly Reserve Component members; active-component members are tasked through their unit and detailer/assignment system instead.",
          body: [
            "The authorities, at concept level (the full table lives in Guard & Reserve): full mobilization (§12301(a)), partial mobilization (§12302, up to 24 consecutive months), the Presidential Reserve Call-up (§12304, up to 365 days), disaster response (§12304a, up to 120 days), and preplanned missions (§12304b, up to 365 days). Some are involuntary by law — volunteering puts you in the pool your service sources from first, which is exactly how the sourcing cells describe their work.",
            "Pay and benefits on mobilization orders are active-duty pay and benefits for the orders period — orders of more than 30 days move you onto the active-duty pay cycle and active-duty TRICARE (Guard & Reserve walks the transitions, including the 180-day pre-activation eligibility and TAMP after). Length is whatever the orders say; extensions and follow-on orders are new decisions, not automatic.",
          ],
          flags: [],
          links: [],
          source: "10 U.S.C. §§12301–12304b, as printed in Guard & Reserve",
        },
        {
          id: "kind-ados",
          name: "ADOS — Active Duty Operational Support (the volunteer tour)",
          summary:
            "ADOS search terms: ADOS, active duty operational support, CO-ADOS, OP-ADOS, voluntary active duty tour. ADOS is short-term active duty that augments the force for a specific need — the Marine Corps' own program page: it 'provides personnel augmentation for both Active and Reserve forces to accomplish special projects, and to meet operational, administrative, and exercise support requirements of short-term duration.'",
          who: "Primarily Reserve Component members volunteering for a funded billet; each branch runs its own board (the branch tiles below).",
          body: [
            "The legal home of voluntary orders is 10 U.S.C. §12301(d): a reservist may be ordered to active duty with the member's consent. ADOS is the everyday program built on that idea — a gaining command has a funded requirement, advertises the billet on the branch's board, and a volunteer with the right grade and skills is selected and put on orders.",
            "On ADOS you are on active-duty orders: active-duty pay for the tour, and the tour's length is the billet's length — days to months, occasionally longer with waivers (the Marine Corps prints its waiver triggers on the ADOS card in the Marine Corps tile). When the orders end, you return to your drilling or prior status unless a follow-on is separately approved. Nothing about ADOS is a permanent accession — that door is Switching Components.",
          ],
          flags: [],
          links: [
            {
              label: "USMC Reserve Affairs (RAP-3) — the ADOS program",
              url: "https://www.manpower.marines.mil/Divisions/Plans-and-Policies/Reserve-Affairs-Policy-Plans-Programming-Branch/Reserve-Affairs-Programming-and-Budgeting/",
            },
          ],
          source: "HQMC Reserve Affairs (RAP-3), manpower.marines.mil",
        },
        {
          id: "kind-ia",
          name: "Individual Augmentee–style billets — one member, someone else's mission",
          summary:
            "Individual Augmentee search terms: IA, augmentee, IAMM, GSA, OSA, individual deployment. Instead of deploying with your own unit, you fill a single billet inside a joint or another command's mission — the Navy runs the most formal version (its IA family is in the Navy tile), and every service fills individual requirements through its sourcing channels.",
          who: "Active and Reserve members whose command will release them; the parent command lives without you for the tour — there is no automatic backfill.",
          body: [
            "The Navy's own framing, from MyNavy HR: traditional IA billets 'are managed by the operational chain of command,' and the first step it prints is to 'discuss your desires with your chain of command.' That sentence is true in every branch: an augmentee tour starts as a conversation at home, not an application around your command.",
            "Expect a training track between your parent command and the mission (the Navy routes its IAs through mobilization processing sites and mission-specific training), TDY or PCS-style orders depending on the flavor of the assignment, and a return to your parent command at the end for the TDY flavors. The billet's orders — not the mission's glamour — decide the entitlements.",
          ],
          flags: [],
          links: [
            {
              label: "MyNavy HR — IA / GSA (PERS-41)",
              url: "https://www.mynavyhr.navy.mil/career-management/detailing/officer/pers-41-swo/career-info/ia-gsa/",
            },
          ],
          source: "MyNavy HR (PERS-41 / PERS-46)",
        },
        {
          id: "kind-attach",
          name: "Attaching to a deploying unit — the cross-deck route",
          summary:
            "Attach search terms: attach to a deploying unit, cross-deck, fill a vacancy, join another unit's deployment. Units deploying short-handed source fills from other units — through the same sourcing cells and boards, and through command-to-command requests. There is no separate application system for this: it is the mobilization and ADOS machinery, plus your command offering you.",
          who: "Members whose own unit is not deploying; Reserve members especially — MARFORRES describes its Active Billets page as 'the connection between the Active and Reserve Components' for exactly this flow.",
          body: [
            "How it works in practice: the deploying unit's shortfall becomes a sourced requirement; your branch's sourcing cell advertises it or asks commands for volunteers; your command endorses you; orders are written attaching you for the deployment. Your S-1 is the office that makes the attachment real on paper — which is why the first move is telling your chain of command, in writing where your unit wants it, that you are volunteering.",
            "Guard members: the state is part of the chain. Army Guard Soldiers who want to volunteer for mobilizations are told by their own Guard channels to contact their unit and ask to be added to the G1 MOB Volunteer list (the Army tile) — the state G1 is the sourcing desk for its own Soldiers.",
          ],
          flags: [],
          links: [
            {
              label: "MARFORRES — Active Billets: ADOS Opportunities",
              url: "https://www.marforres.marines.mil/Staff-Sections/General-Staff/G-1-Administration/Active-Billets/",
            },
          ],
          source: "MARFORRES G-1 Sourcing Cell; state Guard G1 channels",
        },
      ],
    },
    {
      key: "how",
      label: "How Volunteering Actually Works",
      tileSub: "The five steps, in order — readiness, boards, S-1, orders, pre-deployment admin",
      intro:
        "The same five steps in every branch; only the board's name changes. Skip step 1 and the rest stalls — sourcing cells screen readiness before they screen anything else.",
      entries: [
        {
          id: "how-five-steps",
          name: "The five steps — from 'I want to go' to orders in hand",
          summary:
            "How to volunteer search terms: how do I volunteer, sign up for deployment, steps to deploy, volunteer process. (1) Make readiness green, (2) watch the official boards and sourcing messages, (3) route the request through your S-1 and chain of command, (4) orders get written, (5) work the pre-deployment admin. Every step below is the branch-neutral shape; your branch tile names your board.",
          who: "Everyone in this section — read this before your branch tile.",
          body: [],
          steps: [
            "Make readiness green. Work the Readiness Checklist at the top of this section: PHA/medical, dental, admin record, fitness, family readiness, legal-paper route, emergency information, and the employer/family conversation. This is the step you fully control, and it is the screen applied first.",
            "Watch the official boards and sourcing messages. Your branch tile names the board (Marines: MARFORRES Active Billets; Army: Tour of Duty in MOBCOP; Navy: MyNavy HR augmentation channels; Air Force: VRS via AFPC Secure / myFSS; Coast Guard: Direct Access Mobilization). Sourcing also arrives as official messages and emails from your service's sourcing channels — check them, and keep your contact data current so they reach you.",
            "Route the request through your S-1 / admin and chain of command. Tell your command you are volunteering, apply or express interest exactly as the board directs, and let your admin shop build the package. No board bypasses the parent command — the command's release is part of every selection.",
            "Orders get written. Selection becomes orders in your service's order-writing system — for Marines, MROWS (Marine Resource Order Writing Service); Army packets flow through DAMPS-A after a Tour of Duty selection; Coast Guard ADOS orders are created in Direct Access. Read the orders when they land: the authority line, dates, and reporting instructions control your pay, your coverage, and your move.",
            "Work the pre-deployment admin. Service record and DEERS verified, wills and powers of attorney at legal assistance, Family Care Plan activated where required, emergency contacts set, employer notified as USERRA requires. Family Care Plan & Deployment Readiness carries the full checklist; My Emergency Card holds the quick card; Know Your Rights carries the employer-notice rules.",
          ],
          flags: [],
          links: [],
          source: "Service sourcing channels, as printed on the branch cards",
        },
        {
          id: "how-orders",
          name: "When orders arrive — read the authority line first",
          summary:
            "Orders search terms: read my orders, authority line, 12301(d), voluntary orders. The citation at the top of your orders is the tour's legal engine: §12301(d) marks voluntary orders (your consent is the basis); the mobilization sections (§§12302/12304/12304b) mark call-ups with their own caps and rules, printed in Guard & Reserve.",
          who: "The day any orders — volunteered or not — land in your record.",
          body: [
            "Three checks before anything else: the authority matches what you volunteered for; the dates match the billet you accepted; and the reporting instructions name the right place and date. Errors are cheapest to fix before you execute the orders — route corrections through the S-1/admin shop that services you, immediately.",
            "Orders of more than 30 days change your pay cycle and your family's health coverage (Guard & Reserve walks the activation transitions, the family's 90-day enrollment window, and TAMP on the way back). Short orders may not — which is one more reason the authority and the day count on the orders themselves, not the recruiting pitch for the billet, are what count.",
          ],
          flags: [],
          links: [],
          source: "10 U.S.C. ch. 1209; TRICARE activation pages, via Guard & Reserve",
        },
      ],
    },
    {
      key: "usmc",
      label: "Marine Corps",
      tileSub: "MARFORRES Active Billets · RAP-3 ADOS · MROWS · MOL · your S-1",
      intro:
        "The Marine Corps runs volunteer sourcing through Marine Forces Reserve: the MARFORRES G-1 Sourcing Cell advertises funded billets, Reserve Affairs (RAP) manages the ADOS program and its money, orders are written in MROWS, and your admin home is Marine Online (MOL) and your unit S-1. This is the deepest tile in the section because it is this book's home branch — and because the Corps publishes the clearest public sourcing page of any service.",
      entries: [
        {
          id: "usmc-active-billets",
          name: "MARFORRES Active Billets — the sourcing board (start here)",
          summary:
            "MARFORRES search terms: Active Billets, ADOS opportunities, MARFORRES sourcing, G-1 Sourcing Cell, mfr_sourcing. In MARFORRES's own words, Active Billets is 'the landing page for the MARFORRES G-1 Sourcing Cell and the connection between the Active and Reserve Components' — designed 'to assist units across the Total Force in advertising funded billets and to provide that information to interested Reserve Marines.' Its header: 'Opportunities to activate or mobilize in support of requirements across the Total Force.'",
          who: "Reserve Marines looking to activate or mobilize — SMCR, IMA, and IRR Marines sourcing through MARFORRES; active-component Marines hear requirements through their monitors and chain of command.",
          body: [
            "How sourcing actually reaches you: billets are advertised on Active Billets, and sourcing messages also go out from MARFORRES's sourcing channel — the G-1 Sourcing Cell's organizational mailbox, printed on the page itself, is mfr_sourcing@usmc.mil. Watch both. A sourcing email from that official channel is a real door; the Guardrails tile covers telling the real thing from noise.",
            "Found a billet that fits? The application route is the one the billet posting and your command direct: your unit S-1 and chain of command are in the loop from the start, because your command's endorsement and release are part of the package — there is no version of this where MARFORRES selects a Marine their command has not released.",
          ],
          flags: [],
          links: [
            {
              label: "MARFORRES — Active Billets: ADOS Opportunities",
              url: "https://www.marforres.marines.mil/Staff-Sections/General-Staff/G-1-Administration/Active-Billets/",
            },
          ],
          source: "MARFORRES G-1 Sourcing Cell (marforres.marines.mil)",
        },
        {
          id: "usmc-ados-rap",
          name: "The ADOS program — Reserve Affairs (RAP-3) runs it, MROWS writes it",
          summary:
            "ADOS USMC search terms: RAP-3, ADOS waivers, 1095, 1825, HADTW, MROWS orders. HQMC Reserve Affairs' programming branch (RAP-3) holds the ADOS money and rules: the program 'through short terms of active duty, provides Marine Corps Reserve personnel of appropriate grades and skills to support the existing and emerging personnel augmentation requirements of the Total Force Marine Corps and Traditional Combatant Commands.'",
          who: "Reserve Marines on, or applying for, ADOS orders — and the S-1s building their packages.",
          body: [
            "Orders mechanics, from the RAP-3 page: ADOS orders are created in MROWS (Marine Resource Order Writing Service) and, once created and routed, route to the Reserve Affairs (RA) box for the funding and waiver actions that apply. Your parent command builds SMCR orders in MROWS; IMA and IRR Marines route through the MARFORRES customer service center (the PME MARADMIN prints its number as 1-800-255-5082) and their sponsors.",
            "Waivers are real gates, printed by RAP so nobody is surprised late: a High Active-Duty Time waiver is needed past 5,840 days (16 years) of total active-duty points; ADOS over 1,825 days in the previous 2,190 requires an 1825 waiver approved by Reserve Affairs; 1,095 consecutive ADOS days (3 years) require a 1095 waiver. Packages route with endorsements through RA — build the time into your plan.",
          ],
          flags: [],
          links: [
            {
              label: "Reserve Affairs Programming and Budgeting (RAP-3) — ADOS",
              url: "https://www.manpower.marines.mil/Divisions/Plans-and-Policies/Reserve-Affairs-Policy-Plans-Programming-Branch/Reserve-Affairs-Programming-and-Budgeting/",
            },
          ],
          source: "HQMC Reserve Affairs (RAP-3), manpower.marines.mil",
        },
        {
          id: "usmc-mol-s1",
          name: "Your admin home — MOL and your unit S-1",
          summary:
            "MOL search terms: Marine Online, MOL, S-1, admin shop, readiness record. Marine Online (MOL) is where a Marine's own admin life lives — personal information, readiness and record data, and the updates MARADMINs direct Marines to make there. Your unit S-1 is the human side of the same door: the shop that builds orders packages, fixes record errors, and routes your volunteer request.",
          who: "Every Marine in this section — before the board, during the package, and when orders land.",
          body: [
            "Practical sequence for a Marine volunteer: (1) check MOL and confirm your record and readiness data are right — a sourcing cell sees what the record says, not what you meant; (2) tell your chain of command and S-1 you are volunteering and for what; (3) watch Active Billets and MARFORRES sourcing messages; (4) when selected, your orders are built in MROWS and routed as the ADOS card above describes.",
            "Active-component Marines: your deployment volunteer conversations run through your chain of command and your monitor — the Reserve sourcing board above is a Reserve door, and this card does not pretend otherwise.",
          ],
          flags: [],
          links: [{ label: "Marine Online (MOL)", url: "https://mol.tfs.usmc.mil" }],
          source: "Marine Online, as directed in current MARADMINs",
        },
      ],
    },
    {
      key: "army",
      label: "Army",
      tileSub: "Tour of Duty (MOBCOP) · DAMPS-A packets · HRC · your unit & state G1",
      intro:
        "The Army's volunteer marketplace is Tour of Duty (TOD), reached through MOBCOP: commands post active-duty tours, Reserve Component Soldiers search and volunteer, and hiring commands screen and select. Human Resources Command (HRC) is the personnel center behind the system; for mobilizations specifically, your unit and your state G1 keep the volunteer lists.",
      entries: [
        {
          id: "army-tod",
          name: "Tour of Duty — the Army's volunteer marketplace (in MOBCOP)",
          summary:
            "Tour of Duty search terms: TOD, MOBCOP, volunteer for active duty tours, DAMPS. TOD's own published description: 'a system for advertising AD opportunities where RC Soldiers can look for available tours that match their skills and desire to serve. Soldiers can volunteer for consideration for the tours and the hiring commands can screen and recommend interested candidates as part of the TOD process.'",
          who: "Army Reserve Component Soldiers — USAR, Army National Guard, IRR, and IMA Soldiers (HRC describes TOD as open to Reserve Component Soldiers including Guard Soldiers). Access is through MOBCOP on Army networks with Army authentication.",
          body: [
            "After selection: 'Soldiers recommended to fill the tours sign automatically generated request packets in DAMPS-A' — the packet is your formal voluntary request for active duty, and the command that issues the orders for the tour receives the approved packet. TOD is a marketplace, not a duty status: the vacancy's own authority decides whether the tour runs as ADOS or another order type, and the orders say which.",
            "HRC also runs the IMA program's personnel side — its own article notes IMA Soldiers 'can also volunteer to serve on active-duty mobilization orders by applying for positions through the Tour of Duty.' If TOD is unreachable from where you sit, your unit admin and your state's mobilization office work the same inventory from their side.",
          ],
          flags: [
            "The official Guard page that publishes TOD's description and the MOBCOP portal link also prints the HRC contact two ways that do not match: '1-888-ARMYHRC (1-800-276-9472)' — the vanity number spells 1-888-276-9472, not the 1-800 number in parentheses. Both print here as published; verify the number in HRC's own directory before relying on either.",
          ],
          links: [
            { label: "MOBCOP portal (official Guard explainer + portal link)", url: "https://www.ng.ms.gov/careers/mobcop" },
            { label: "MOBCOP — Tour of Duty portal", url: "https://mobcop.aoc.army.pentagon.mil/" },
            {
              label: "Army Reserve — HRC supports IMA Soldiers (TOD described)",
              url: "https://www.usar.army.mil/News/News-Display/Article/3679503/human-resources-command-supports-ima-soldiers-through-workshop/",
            },
          ],
          source: "MOBCOP / Tour of Duty, via official Guard and Army Reserve pages",
        },
        {
          id: "army-unit-g1",
          name: "Mobilizations — your unit and the G1 MOB Volunteer list",
          summary:
            "Army mobilization volunteer search terms: G1 MOB Volunteer list, volunteer for mobilization, state mobilization office. The published instruction for Soldiers who want to volunteer for mobilizations (as opposed to posted tours) is direct: 'Soldiers that would like to volunteer for mobilizations should contact their unit and ask to be added to the G1 MOB Volunteer list.'",
          who: "Army Reserve and Guard Soldiers who want to be in the pool before a requirement has a posted vacancy.",
          body: [
            "This is the start-here truth in Army form: the unit is the door, the G1 list is the pool, and readiness (the checklist at the top of this section) is what keeps your name usable when the list is worked. Active-component Soldiers volunteer for individual requirements through their branch manager at HRC and their chain of command — the same conversation, a different desk.",
          ],
          flags: [],
          links: [{ label: "MOBCOP • Tour of Duty — the G1 volunteer-list route", url: "https://www.ng.ms.gov/careers/mobcop" }],
          source: "Official Guard MOBCOP page (ng.ms.gov)",
        },
      ],
    },
    {
      key: "navy",
      label: "Navy",
      tileSub: "MyNavy HR · PERS-46 augmentation · the IA family (IAMM / GSA / OSA) · detailers",
      intro:
        "The Navy's volunteer machinery lives in the MyNavy HR ecosystem. Its augmentation division, PERS-46, is the order-issuing authority for contingency augmentation and runs the ADOS program; the augmentee assignments themselves come in three named flavors — IAMM, GSA, and OSA — each with its own detailing route, and all of them starting, in the Navy's own words, with your chain of command.",
      entries: [
        {
          id: "navy-ia-family",
          name: "The IA family — IAMM, GSA, and OSA (which door is yours)",
          summary:
            "Navy IA search terms: Individual Augmentee, IAMM, GSA, OSA, volunteer IA. MyNavy HR's FAQ names the three categories of Individual Augmentation for active-component members: GSA (officer Global Support Assignment, detailed through PERS-41 in your normal detailing window), OSA (enlisted Overseas Contingency Operations Support Assignment, volunteered for in the detailing system), and IAMM (the traditional TDY augmentee assignment — you go, then return to your parent command).",
          who: "Active-component Sailors: officers look at GSA, enlisted Sailors at OSA, and both at IAMM with parent-command approval. Reserve Sailors mobilize through PERS-46's RC channels and their NOSC/chain of command.",
          body: [
            "The volunteering mechanics, as MyNavy HR prints them: for a traditional IA, 'discuss your desires with your chain of command' — IA billets are managed by the operational chain, not the detailer. For OSA, enlisted Sailors elect to participate through the special-programs/preference route in the detailing system inside their orders-negotiation window and work with the OSA detailing cell (PERS-4013). For IAMM, members 'may volunteer for IAMM assignment with approval from parent command.'",
            "Every command designates a Command Individual Augmentee Coordinator (CIAC) — that person runs your pre-deployment requirements, suitability screening (MILPERSMAN 1300-318, within 30 days of orders), and family preparation. If you don't know who your CIAC is, that is the first question to ask your chain of command. U.S. Fleet Forces' IA site walks the lifecycle in four published phases: Pre-Deployment, Train and Equip, Boots on the Ground, and Return, Reunion and Reintegration.",
          ],
          flags: [],
          links: [
            {
              label: "MyNavy HR — Augmentation FAQs (GSA / OSA / IAMM)",
              url: "https://www.mynavyhr.navy.mil/Career-Management/Detailing/Augmentation/463-Augmentation/Augmentation-FAQs/",
            },
            {
              label: "U.S. Fleet Forces — Individual Augmentees",
              url: "https://www.usff.navy.mil/Organization/Headquarters/Individual-Augmentees/",
            },
          ],
          source: "MyNavy HR (PERS-46 / PERS-4013); U.S. Fleet Forces Command",
        },
        {
          id: "navy-pers46",
          name: "PERS-46 — augmentation management and Navy ADOS",
          summary:
            "PERS-46 search terms: Augmentation Management Division, RC Mob, Navy ADOS, mobilization orders. 'PERS-46 is the Navy's order issuing authority for all declared contingency operations' — it issues deployment and mobilization orders for individual augmentation and RC mobilization, and 'also manages the Active Duty for Operational Support (ADOS) program' for the Navy.",
          who: "Sailors in receipt of augmentation or mobilization orders, and Reserve Sailors pursuing ADOS through official channels.",
          body: [
            "The MyNavy Portal's Deployment & Mobilization pages are the family-facing companion: resources for before, during, and after deployment, the IA program, and the re-deployment process — worth handing to your family at the same time you start the conversation with your command.",
          ],
          flags: [],
          links: [
            { label: "MyNavy HR — Augmentation (PERS-46)", url: "https://www.mynavyhr.navy.mil/Career-Management/Detailing/Augmentation/" },
            { label: "MyNavy Portal — Deployment & Mobilization", url: "https://www.mn3p.navy.mil/web/deployment-and-mobilization/overview" },
          ],
          source: "MyNavy HR (PERS-46); MyNavy Portal",
        },
      ],
    },
    {
      key: "daf",
      label: "Air Force & Space Force",
      tileSub: "Volunteer Reserve System (VRS) on ARCNet · myFSS · AFPC · ARPC / HQ RIO",
      intro:
        "The Department of the Air Force advertises volunteer tours through the Volunteer Reserve System (VRS), hosted on ARCNet: in AFRC's own guide, 'VRS advertises short-term and funded Guard/Reserve assignment vacancies (MPA/RPA)' and 'is used for temporary duty only' — additional tours on top of your current assignment, not a new permanent billet. Access runs through AFPC Secure, and the personnel front door for Airmen and Guardians is myFSS; Individual Mobilization Augmentees work through ARPC and HQ RIO.",
      entries: [
        {
          id: "daf-vrs",
          name: "VRS — the Volunteer Reserve System (ARCNet, via AFPC Secure)",
          summary:
            "VRS search terms: Volunteer Reserve System, ARCNet, MPA, RPA, volunteer tour Air Force. VRS is the DAF's board for funded short-term Guard/Reserve vacancies — Military Personnel Appropriation (MPA) and Reserve Personnel Appropriation (RPA) tours. Vacancy questions go to the POC listed on the requisition itself, per AFRC's guide.",
          who: "Air Force Reserve and Air National Guard members volunteering for temporary tours; IMA members additionally volunteer for deployment/exercise opportunities through VRS, myFSS, or their AFRC Functional Area Managers.",
          body: [
            "Keep the neighboring systems straight, because the names blur: RMVS (Reserve Management Vacancy System) manages vacant IMA billets — permanent position vacancies, reached via AFPC Secure — while VRS advertises temporary MPA/RPA tours. Applications for IMA positions are submitted and processed within myFSS (the myIMA tile), with your HQ RIO detachment as the point of contact. Deployment and exercise taskings run on valid Unit Line Numbers through the force-generation channels, and HQ RIO's published first rule for IMA volunteers is to be 'GREEN-TO-GO' — the readiness checklist at the top of this section, in DAF's own shorthand.",
          ],
          flags: [
            "No clean public VRS URL was verified at build time: VRS sits behind AFPC Secure / ARCNet (CAC-gated), so this section routes you through myFSS and your unit instead of printing a guessed link. If a site outside .af.mil offers you a 'VRS login,' treat it as the Guardrails tile describes.",
          ],
          links: [
            { label: "AFRC — IR Vacancy Guide (VRS / RMVS / myFSS routes)", url: "https://www.afrc.af.mil/Portals/87/05292024_IR%20Vacancy%20Guide.pdf" },
            { label: "myFSS", url: "https://myfss.us.af.mil/USAFCommunity/s/login/" },
          ],
          source: "AFRC IR Vacancy Guide; HQ RIO (ARPC)",
        },
        {
          id: "daf-active-space",
          name: "Active-component Airmen, and Space Force Guardians",
          summary:
            "Active duty volunteer search terms: AFPC assignments, volunteer for deployment, Space Force volunteer. Active-component deployment taskings are filled through AFPC's assignment system and your chain of command — there is no separate public volunteer board for the active force, and any page claiming to sell or broker active-duty taskings is not an official channel.",
          who: "Regular Air Force Airmen and Space Force Guardians.",
          body: [
            "Guardians: the Space Force has no reserve component of its own (the single-component model is explained in Guard & Reserve), so there is no Space Force reserve-volunteer board to point at — part-time Guardians serve inside the component, and DAF channels (AFPC, myFSS, your chain of command) are the route for volunteer opportunities, exactly as for Airmen.",
          ],
          flags: [],
          links: [{ label: "myFSS", url: "https://myfss.us.af.mil/USAFCommunity/s/login/" }],
          source: "AFPC / myFSS; Space Force PMA, via Guard & Reserve",
        },
      ],
    },
    {
      key: "cg",
      label: "Coast Guard",
      tileSub: "Direct Access Mobilization System · Surge Staffing (PSC-PSD-SSS) · RPM-3 for the IRR",
      intro:
        "The Coast Guard runs volunteer TDY and ADOS through one system: in the Personnel Service Center's own words, 'Members who desire to apply for volunteer TDY/ADOS opportunities must do so by using the Direct Access Mobilization System.' Surge Staffing (PSC-PSD-SSS) runs the volunteer solicitations; IRR members start with RPM-3.",
      entries: [
        {
          id: "cg-direct-access",
          name: "Direct Access Mobilization — the Coast Guard's volunteer board",
          summary:
            "Coast Guard volunteer search terms: Direct Access Mobilization, ADOS USCG, Surge Staffing, volunteer TDY. Units with a short-term vacancy decide whether it is volunteer-only or mission-critical, then submit the request through the chain of command to CG PSC-PSD-SSS (Surge Staffing); approved volunteers are notified through the requesting unit, which selects — and the selected member's ADMIN/SPO issues the orders.",
          who: "Coast Guard active and Reserve members applying for volunteer TDY/ADOS opportunities in Direct Access; Selected Reserve members are the ADOS population under COMDTINST 1330.1E.",
          body: [
            "Funding honesty, straight from the Surge Staffing guide: 'Surge Staffing does not coordinate or provide funding' — funding is coordinated and provided with the request, by the requesting side. And from the ADOS instruction: ADOS orders 'must be created and documented in Direct Access, in advance of reservists reporting for duty. Verbal orders are not authorized for ADOS.' If it isn't in Direct Access, it isn't an ADOS tour yet.",
            "MyCG's Reserve Mobilization page gathers the supporting material in one place — ADOS resources and policy, how to apply, the Direct Access Mobilization Self-Service User Guide, and the Title 10 / Title 14 mobilization information.",
          ],
          flags: [],
          links: [
            {
              label: "Surge Staffing — Volunteer Solicitation Procedures Help Guide",
              url: "https://www.dcms.uscg.mil/PSD/ssb/Volunteer-Solicitation-Help-Guide/",
            },
            { label: "MyCG — Reserve Mobilization (ADOS resources)", url: "https://www.mycg.uscg.mil/Reserve/Mobilization/" },
          ],
          source: "CG PSC-PSD-SSS (Surge Staffing); COMDTINST 1330.1E",
        },
        {
          id: "cg-irr-rpm3",
          name: "IRR members — the RPM-3 door",
          summary:
            "CG IRR search terms: IRR volunteer, RPM-3, Voluntary IRR Mobilization Request. Coast Guard IRR members who want to volunteer start on PSC-RPM-3's Volunteer Opportunities page: complete the Voluntary IRR Mobilization Request Form and send it to the RPM-3 SPO mailbox printed there — the page warns the form contains PII, so password-protect it and send the password in a separate email.",
          who: "Coast Guard Individual Ready Reserve members volunteering for mobilization.",
          body: [
            "What happens next, per the page: RPM-3 identifies whether you need a PHA, a dental exam, or an updated weigh-in, and gives you guidance to complete them — the readiness checklist at the top of this section, administered. Members who have lost Direct Access access restore it through a PPC trouble ticket (the route the page prints); your SPO is the human fallback for everything in this tile.",
          ],
          flags: [],
          links: [
            {
              label: "PSC-RPM-3 — Volunteer Opportunities (IRR)",
              url: "https://www.dcms.uscg.mil/Our-Organization/Assistant-Commandant-for-Human-Resources-CG-1/Personnel-Service-Center-PSC/Reserve-Personnel-Management-PSC-RPM/RPM-3/Individual-Ready-Reserve-IRR/Volunteer-Opportunities/",
            },
          ],
          source: "CG PSC-RPM-3 (dcms.uscg.mil)",
        },
      ],
    },
    {
      key: "guardrails",
      label: "Guardrails",
      tileSub: "Not guaranteed · official channels only · sourcing-message hygiene",
      intro:
        "Three cautions that protect every other tile in this section — read them before you act on any opportunity, wherever you found it.",
      entries: [
        {
          id: "guard-not-guaranteed",
          name: "Volunteer ≠ guaranteed — what has to line up",
          summary:
            "Not guaranteed search terms: volunteer not selected, why wasn't I picked, deployment not guaranteed. Four things must line up at once: a funded requirement exists; your grade and job fit it; your readiness is green; and your command releases you. Missing any one ends the application, and none of the four is a judgment on you.",
          who: "Everyone — especially after a first application doesn't land.",
          body: [
            "What to do with a 'no': ask your S-1 or detailer what screened you out (readiness, grade, timing, and release are the usual four), fix the fixable one, and stay on the board — sourcing is continuous, and the member who is green when the short-fuse requirement lands is the member who goes.",
          ],
          flags: [],
          links: [],
          source: "Service sourcing channels, as printed on the branch cards",
        },
        {
          id: "guard-official-only",
          name: "Official channels only — never pay a 'broker'",
          summary:
            "Scam search terms: pay for deployment, deployment broker, guaranteed deployment, unofficial list. No legitimate billet is sold, listed for a fee, or guaranteed by a middleman. Every real route in this section is free and official: your chain of command, your S-1/admin, and the branch boards on .mil systems.",
          who: "Everyone — and anyone who has been approached with an offer that skips the command.",
          body: [
            "Red flags that an 'opportunity' is not real: it asks for money or gift cards; it asks for your CAC, passwords, or full SSN by email or social media; it cannot name the requiring command or the orders system your orders would be written in; or it pressures you to keep it from your chain of command. Real sourcing does the opposite of all four — it runs through your command, in the open, on official systems.",
          ],
          flags: [],
          links: [],
          source: "Standing rule for this section",
        },
        {
          id: "guard-sourcing-email",
          name: "Watch for sourcing messages — and verify them",
          summary:
            "Sourcing email search terms: sourcing email, MFR_SOURCING, MARFORRES email, is this message real. Sourcing is announced through official channels: MARADMINs and ALNAVs, your service's board, and organizational mailboxes — MARFORRES's G-1 Sourcing Cell publishes its own as mfr_sourcing@usmc.mil, and USMC sourcing messages arrive from that official MFR channel.",
          who: "Everyone waiting on a requirement — your inbox is one of the boards.",
          body: [
            "Keep the channel usable: keep your official email and contact data current (Marines: in MOL), actually read sourcing messages when they land, and answer inside the window they give. Verify before you act on any message: an official sourcing note names the requirement, the command, and the official route back — and it will survive you confirming it through your S-1. A message that fails the Guardrails card above fails here too.",
          ],
          flags: [],
          links: [
            {
              label: "MARFORRES — Active Billets (the Sourcing Cell's page)",
              url: "https://www.marforres.marines.mil/Staff-Sections/General-Staff/G-1-Administration/Active-Billets/",
            },
          ],
          source: "MARFORRES G-1 Sourcing Cell",
        },
      ],
    },
  ],
};
