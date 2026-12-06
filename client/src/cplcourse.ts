// Corporals Course Study Library — built Dec 4, 2026 from the
// course's OWN official student guides, supplied as PDFs from the
// Reserve Corporals Course Christian attended (Charleston, Dec 3–6,
// 2026). One study entry per guide, keyed by the guide's printed
// code and title, carrying its learning outcome, its section
// structure, and study notes in the guide's own language —
// classroom discussion level only, the same line the PME section
// holds everywhere: reference ABOUT the material, no tactics,
// employment, or procedural reproduction beyond the fundamentals
// these leadership / admin / communication / warfighting-theory
// guides themselves teach as concepts and definitions.
//
// The tile lives inside PME & Leadership Schools (pme.ts appends
// it to PME_SECTION) and is labeled "Marine Corps — …" so the
// section's existing scope toggle treats it as the USMC tile it
// is: Marines see it under "mine", every profile can reach it
// under "everything", and the spouse shell shows it the same way
// it shows the rest of PME.
//
// All nineteen guides of the course are in this build. The first
// thirteen were built from the first batch of PDFs; the final six —
// CPL-LDR-2401B (Keeper of Traditions), CPL-LDR-2401E (Philosophy
// of Combat Conditioning), CPL-LDR-2401F (Operational Culture),
// CPL-COMM-2461A (Introduction to Professional Communication),
// CPL-ADMN-2442A (Junior Enlisted Performance Evaluation System),
// and CPL-ADMN-2442B (The Promotion System) — were added the same
// day, when their PDFs arrived. Every entry is built from its
// guide's own extracted text — never from memory or from
// photographs of pages.

import type { PackEntry, PackTile } from "./seven";

/** The NCO Creed — verbatim, typeset as a ceremonial card entry.
 * The same text renders as the polished creed card in Traditions
 * & Lore (traditions.ts, "The NCO Creed (Marine Corps)"). */
export const NCO_CREED_PARAS: string[] = [
  "I am the backbone of the United States Marine Corps, I am a Marine Non-Commissioned Officer. I serve as part of the vital link between my commander (and all officers) and enlisted Marines. I will never forget who I am or what I represent. I will challenge myself to the limit and be ever attentive to duty. I am now, more than ever, committed to excellence in all that I do, so that I can set the proper example for other Marines.",
  "I will demand of myself all the energy, knowledge, and skills I possess, so that I can instill confidence in those I teach. I will constantly strive to perfect my own skills and to become a good leader. Above all I will be truthful in all I say or do. My integrity shall be impeccable as my appearance. I will be honest with myself, with those under my charge and with my superiors.",
  "I pledge to do my best to incorporate all the leadership traits into my character. For such is the heritage I have received from that long, illustrious line of professionals who have worn the bloodstripe so proudly before me. I must give the very best I have for my Marines, my Corps, and my Country for though today I instruct and supervise in peace, tomorrow, I may lead in war.",
];

export const NCO_CREED_ENTRY: PackEntry = {
  id: "cpl-nco-creed",
  name: "The NCO Creed",
  summary:
    "NCO Creed search terms: NCO Creed, noncommissioned officer creed, backbone of the Marine Corps, bloodstripe, corporal's creed. The creed of the Marine noncommissioned officer, word for word — the backbone statement every corporal is expected to know and live by, carried in the Corporals Course's own course material. It also appears as a polished ceremonial card in Traditions & Lore.",
  who: "Marine noncommissioned officers — corporals first. Recited, posted, and lived by; the Corporals Course carries it in its course material.",
  body: [...NCO_CREED_PARAS],
  flags: [],
  links: [],
  source: "Corporals Course course material (NCO Creed card) — text as carried in the course",
};

/** Study entries assembled from the guide drafts (see file head). */
export const CPL_GUIDE_ENTRIES: PackEntry[] = [
  {
    "id": "cpl-2401a",
    "name": "CPL-LDR-2401A — Foundation of Marine Corps Leadership",
    "summary": "CPL-LDR-2401A, 2401A, Foundation of Marine Corps Leadership, MCWP 6-11, ethos, warrior ethos, core values — Honor, Courage, Commitment, leadership traits, leadership principles, morals, ethics, decentralized leadership, NCO mindset, leadership styles — telling, selling, participating, delegating, OODA Loop, leadership challenges. This lesson grounds corporals in values, morals, and ethics as the foundation for inspiring and leading Marines, making sound and timely decisions, and assuming progressively greater responsibility while staying true to Marine Corps doctrine and core values.",
    "who": "Corporals Course students — noncommissioned officers learning to discuss and share ideas that enhance decision-making while staying grounded in the foundation of Marine Corps leadership. Approximate completion time is 10.5 hours: student guide reading / Professional Study Time 30 minutes / 2.5 hours, classroom instruction 1.5 hours, and Leadership Series and Peer Evaluations 7.5 hours.",
    "body": [
      "Learning outcome: Discuss MCWP 6-11 concepts focusing on the development of character leadership and professional ethics. The educational objective is to discuss the leadership principles based on the foundation of Marine Corps leadership, through instructional components that explain Marine Corps ethos, explain the foundation and objectives of Marine Corps leadership, explain the NCO mindset, discuss the decision-making process, and discuss leaders' challenges. The introduction, quoting General Charles C. Krulak on the Strategic Corporal, stresses that outcomes may hinge on decisions by small unit leaders at the lowest level, so NCOs are expected to make difficult decisions remaining true to core values and doctrine.",
      "The guide's structure is: Introduction and Learning Analysis; Student Reading — Foundation of Marine Corps Leadership, covering ethos and warrior ethos, values, morals, and ethics, Elements of Decentralized Leadership, Objective of Marine Corps Leadership, Developing the NCO Mindset, Leadership Styles, Decision-making Process, and Leadership Challenges; then Annex A: Foundation of Marine Corps Leadership, Annex B: Leadership Scenarios, Annex C: Leadership Series, and Appendix A: References. Ethos is defined as the characteristic and distinguishing attitudes, habits, and beliefs of an individual or group. Warrior Ethos, from MCMAP, is having the physical, mental, and character discipline obtained only through developing mind, body, and spirit simultaneously and equally.",
      "The foundation consists of values, morals, and ethics. Values are basic ideas about the worth or importance of people, concepts, or objects, guiding attitudes, behavior, and decisions about right and wrong. Organizational values are the Core Values — Honor, Courage, and Commitment — plus the 14 leadership traits and the leadership principles. Morals pertain to right conduct and the distinction between right and wrong; norms include folkways, accepted out of habit, and mores, whose breaking threatens social organization. Ethics are a set of standards or a value system by which free human actions are determined as right or wrong, good or evil, including professional ethics and a code of ethics.",
      "Decentralized leadership, per MCWP 6-11, is authorizing subordinates to act, guided by commander's intent and focus of effort, and its elements are authority, responsibility, and accountability — accountability is called the cornerstone of leadership. The objective of Marine Corps leadership is to develop Marines' leadership qualities so they can assume progressively greater responsibilities, shown in morale, esprit de corps, and discipline. Leadership styles range from autocratic to democratic, in four basic forms: telling, selling, participating, and delegating, chosen by the individual or group, mission, situation, and leader. Decision-making uses Col. John Boyd's OODA Loop — observe, orient, decide, act — to gain decision-making superiority.",
      "Leadership challenges are physical, mental, and moral. Physical challenges are generally seen and measured — equipment, supplies, terrain, losses; mental challenges require grasping complex situations and making estimates, decisions, tactics, and plans; moral challenges are less tangible and difficult to quantify. To overcome challenges, the guide directs leaders to embody adaptability, innovation, decentralization, and will, combining tangible activities of war — maneuver, firepower, and protection — with intangible elements — leadership, unit esprit, and individual courage — to create and sustain fighting power and win. Leaders must never quit and must hold Marines accountable while tolerating honest mistakes so initiative develops."
    ],
    "bullets": [
      {
        "title": "Core Values",
        "text": "Honor — integrity, responsibility, honesty, and respect; Courage — mental, moral, and physical strength to do what is right; Commitment — unwavering, selfless dedication to mission and responsibilities."
      },
      {
        "title": "Leadership traits",
        "text": "Integrity, knowledge, courage, decisiveness, dependability, initiative, tact, justice, enthusiasm, bearing, endurance, unselfishness, loyalty, and judgment."
      },
      {
        "title": "OODA Loop",
        "text": "Observe — examine the environment and collect information; Orient — apply information to your situation; Decide — consider options and select a course of action; Act — carry out the decision and learn from it."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-LDR-2401A (17 April 2015)"
  },
  {
    "id": "cpl-2401b",
    "name": "CPL-LDR-2401B — Keeper of Traditions",
    "summary": "CPL-LDR-2401B, 2401B, Keeper of Traditions, traditions, customs, courtesies, Blood Stripe, First to Fight, Leathernecks, Devil Dogs, Marine Corps Birthday, the salute, significant NCOs — Mackie, Pruitt, Smedley, Dunham, Genaust, Montford Point Marines, women Marines, Opha Mae Johnson, drill, close order drill, NCO sword, sword manual, guidon manual, ceremonies, Mess Night, Warrior Night, Mr. Vice, fining, order of toasts. This lesson explains the noncommissioned officer's role as Keeper of Traditions: the traditions, customs, and courtesies corporals uphold and pass on, the NCOs who made Corps history, the drill, sword, and guidon manual of MCO P5060.20, and the components and procedures of a Mess Night.",
    "who": "Corporals Course students — noncommissioned officers charged with preserving the Corps' customs, courtesies, and traditions and passing them to future Marines. Approximate completion time is 16.5 hours: student guide reading 1 hour, classroom instruction and demonstration 3 hours, practical application (sword and guidon) 6.5 hours, performance evaluation (sword and guidon) 2 hours, and Warrior Night 4 hours.",
    "body": [
      "Learning outcome: Discuss MCWP 6-11 concepts focusing on the development of character leadership and professional ethics. The educational objective is to explain the noncommissioned officer's role as “Keeper of Traditions.” Sergeant Major of the Marine Corps Kent's 28 January 2008 memorandum states it plainly: “SNCOs and NCOs are the keepers of traditions and standards!” Traditions are the transmissions of knowledge, opinions, doctrines, customs, and practices from generation to generation, by word of mouth or by example; customs are the practices of preserving ideas and actions from generation to generation; courtesies are a set of rules to guide behavior — in the Marine Corps, an expression of respect for authority and for the Corps as a whole, and the salute is probably the most important courtesy. Four traditional terms anchor the lesson: the Blood Stripe, the scarlet trouser stripe whose legend commemorates the blood shed at Chapultepec, with the all-scarlet stripe adopted for NCOs in 1904; First to Fight, for Marines in the forefront of every American war since 1775 and more than 300 landings on foreign shores; Leathernecks, from the leather stock worn 1775 to 1875, ancestor of today's standing collar; and Devil Dogs, from Belleau Wood in 1918, where the Germans called the Marines “Teufelhunden.” The most famous custom is the observance of the Marine Corps Birthday, formally commemorated since 10 November 1921, with the reading of the excerpt from the Marine Corps Manual and the Commandant's message, and the first and second pieces of cake presented to the oldest and youngest Marine present.",
      "The NCO's place in history runs from the exceptional legionaries of the Roman Empire, through the “corporals” and “lance corporals” of the 15th century, to the Continental Marines of 1775. Baron Von Steuben's 1778 “Blue Book” — the Regulations for the Order and Discipline of the Troops of the United States — officially established the structure of the NCO Corps and the duties of corporals, sergeants, first sergeants, quartermaster sergeants, and sergeants major. The Continental Marines were disbanded in 1785 and re-established in 1798 under President John Adams; the modern NCO evolved in the early 1900s, in small detachments commanded by NCOs serving abroad. The guide profiles five significant NCOs: Corporal John Freeman Mackie, the first Marine Medal of Honor recipient, at Drewry's Bluff aboard USS Galena on 15 May 1862; Corporal John Henry Pruitt, awarded two Medals of Honor (Navy and Army) for Blanc Mont Ridge on 3 October 1918, where he single-handedly captured two machinegun nests and 40 prisoners, and who died the next day, his 22nd birthday; Corporal Larry Eugene Smedley, Medal of Honor in Vietnam on 20–21 December 1967, whose six-man squad's action against some 100 enemy regulars subverted the planned attack on Danang; Corporal Jason Lee Dunham, Medal of Honor (awarded 2007) for smothering a grenade with his helmet and body at Karabilah, Iraq, on 14 April 2004, saving his Marines; and Sergeant William “Bill” Genaust, the combat cameraman whose 16mm film captured the flag raising on Mount Suribachi on 23 February 1945 — the still photograph won Joe Rosenthal a Pulitzer — and who was killed nine days later, his name nearly lost to history.",
      "NCOs also carry the Corps' diverse history. The Montford Point Marines: Executive Order 8802 of 25 June 1941 opened enlistment to African-Americans, who trained segregated at Montford Point from 1942 to 1949 — some 20,000 recruits — and fought at Iwo Jima, the Chosin Reservoir, and the Tet Offensive. The first five African-American drill instructors were Mortimer A. Cox, Arnold R. Bostick, Edgar R. Davis Jr., Gilbert H. Johnson, and Edgar R. Huff; Camp Gilbert H. Johnson is named for Sergeant Major Gilbert H. “Hashmark” Johnson of the 52nd Defense Battalion, who led 25 combat patrols. The Montford Point Marines received the Congressional Gold Medal in 2011. Women Marines begin with Opha Mae Johnson, the first woman Marine, enrolled 13 August 1918 — about 300 women entered that year; the Women's Reserve followed in February 1943 and the Women's Armed Services Integration Act of 12 June 1948 made women a permanent part of the Corps; 2,787 women served in Korea and about 2,700 in Vietnam; by 1975 women were assigned to all fields except infantry, artillery, armor, and pilot/air crew, more than 1,000 deployed in Desert Shield and Desert Storm, and the guide lists women as 6.2 percent of the Corps, with a milestones table running 1918 to 2009. The section closes on communicating current events — a leader's responsibility to keep Marines informed, in the words the guide quotes from Colin Powell: “America's success abroad is founded on the rock of an informed and involved public.”",
      "The Overview of Drill (MCO P5060.20) gives the object of close order drill — to teach Marines by exercise to obey orders immediately and in the correct way — and the Corps' place of honor, “First on foot, and right on the line,” bestowed by the Secretary of the Navy on 9 August 1876. Commanders use drill to move units in a standard, orderly manner, provide simple formations, teach discipline, increase junior leaders' confidence, and give troops an opportunity to handle individual weapons; formations build cohesion, maintain accountability, and let leaders observe appearance and readiness. There are four types of commands — preparatory, command of execution, combined, and supplementary — delivered with a command voice. The NCO sword is a unique honor: Marine NCOs and SNCOs are the only enlisted members of any U.S. service authorized to carry a sword — the Army discontinued the enlisted saber in 1934 (AG 474.71), and MCO P5060.20 is the only authorizing order. The prototype was adopted in 1859; the NCO sword differs from the officer's in its plain brass hilt and plain scabbard, leather grip, single scabbard mount with frog, and a blade originally wider, heavier, and unetched (etching authorized 1875, blade narrowed 1934, when its role became ceremonial). The Sword Manual names the movements — Draw Sword, Carry Sword, Order Sword, Present Sword, the rests (Parade Rest, At Ease, and Rest, which differ chiefly in whether the Marine may move and may talk), and Return Sword — with general rules for when Carry Sword and Present Sword are assumed, and how the sheathed sword is carried unrigged, under the left arm. The Guidon Manual covers the guidon as the company or battery identification flag on an 8-foot staff: its nomenclature (ferrules, staff connector, spear head), the two grips (strong grip for marching and facings, the “V” grip at the order and for Present Guidon and Eyes Right/Left), the positions and movements — Order Guidon with the ferrule on the deck at the outside edge of the right shoe, Carry Guidon with the ferrule six inches above the deck, Double Time, Present Guidon, Ready Guidon as a signal when verbal commands are hard to hear, the Guidon Salute, and the rests with the guidon.",
      "Ceremonies — reviews, parades, and indoor ceremonies such as decorations and retirements, changes of command, post and relief of the sergeant major, activations and deactivations, the birthday cake cutting, and the mess night — close the guide. Mess Night traces to 1927 Shanghai, where the Scots Guards' “Guest Night” impressed Captain Lemuel C. Shepherd, later the 20th Commandant; the first Mess Night as Marines know it was held at Marine Barracks, Washington, in late summer 1954. Its variations are the Field Mess Night — “Warrior Night” or “Viking Night,” the Corporals Course's own variant — and the Dining Out, where spouses and dates are invited and fining is omitted or modified. The officers of the Mess are the President, normally the senior Marine, who conducts the night and maintains decorum, and the Vice President, “Mr./Madam Vice,” normally the junior noncommissioned officer, who owns the planning, coordination, execution, and all funds — supported by the Mess committee, escorts, and the members. The required equipment carries the symbolism: the smoking lamp, the gavel (whose raps signal the Mess), the unit colors, the NCO sword, the barracks cover with white cap, the Purple Heart, blank identification tags, the black tablecloth with inverted dinner set, the black candle, the ship's bell, and the seating chart. The uniform is the best the Marine possesses — Dress Blue “A” per MCO P1020.34 — and guests are of three types: official guests, the guest of honor, and personal guests, invited at least 15 days before. The procedures run from a cocktail hour of no more than 45 minutes, through the calls to dinner (First Call or Dinner Chimes 15 minutes out, Officer's Call or Mess Call at five), the march-on, grace, and dinner etiquette — no off-color jokes or boisterous conversation, and no discussion of women, politics, or religion — to the beef ceremony, in which the president tastes the roast and declares, “I find this beef to be tasty and fit for human consumption.” Fining opens after the main course; after dinner come dessert and coffee, the smoking lamp, the Loyalty Toast to the President with the National Anthem, the guest of honor's remarks and gift, toasts proposed through Mr./Madam Vice, the toast to fallen comrades with Taps, the rum punch and the toast to the Marine Corps with all three verses of the Marines' Hymn sung at attention, applause for the serving staff, and the president's close: “Join me at the bar.” Annex A gives the fining procedures — only the president levies fines, guests and the head table are exempt, unfounded accusations fine the accuser, and fines are token amounts agreed in advance — and the order of toasts: the President to the Commander-in-Chief and to Corps and Country, then the members to the Continental Marines, the 19th Century, World War I, World War II, Korea, Vietnam, Lebanon and Grenada, Desert Shield and Desert Storm, Operations Enduring and Iraqi Freedom, Navy Corpsmen, deployed Marines, and fallen comrades. Annex B reprints the full Mess Night sequence and script from MCO P5060.20."
    ],
    "bullets": [
      {
        "title": "Blood Stripe",
        "text": "The scarlet trouser stripe: legend ties it to the blood shed at Chapultepec; scarlet appeared from 1798 onward, and the all-scarlet stripe was adopted for NCOs in 1904."
      },
      {
        "title": "The salute",
        "text": "Probably the most important Marine Corps courtesy — courtesies express respect for authority and for the Corps as a whole."
      },
      {
        "title": "NCO sword",
        "text": "Marine NCOs and SNCOs are the only enlisted members of any U.S. service authorized to carry a sword; prototype adopted 1859, MCO P5060.20 the only authorizing order."
      },
      {
        "title": "Officers of the Mess",
        "text": "The President — normally the senior Marine — conducts the Mess Night and maintains decorum; the Vice President, “Mr./Madam Vice,” normally the junior NCO, owns planning, coordination, execution, and all funds."
      },
      {
        "title": "Fining",
        "text": "Only the president levies fines; guests and the head table are exempt; an unfounded accusation fines the accuser; amounts are token sums agreed in advance, disbursed by the vice president for after-dinner drinks or as a gratuity to the serving staff."
      },
      {
        "title": "Order of toasts",
        "text": "Commander-in-Chief, then Continental Marines, 19th Century, World War I, World War II, Korea, Vietnam, Lebanon and Grenada, Desert Shield/Storm, OEF/OIF, Navy Corpsmen, deployed Marines, and fallen comrades."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-LDR-2401B (31 May 2012)"
  },
  {
    "id": "cpl-2401c",
    "name": "CPL-LDR-2401C — Career Progression",
    "summary": "CPL-LDR-2401C, 2401C, Career Progression, MOS Roadmap, TECOMO 1500.1, Marine Corps Mentoring Program, MCMP, MCO 1500.58, counseling, NAVMC 2795, proficiency and conduct markings, Mission and Goals Form, SMART goals, Honor Courage Commitment Assessment, HCC Assessment. This lesson teaches corporals to use the MOS Roadmap, mentoring, and counseling to educate junior Marines, close the gap between what they know and what supervisors expect, and guide their technical skill, professional knowledge, and intellectual development toward promotion and readiness. JEPES, PES scores, and cutting scores are covered by the CPL-ADMN-2442A and CPL-ADMN-2442B entries in this tile.",
    "who": "Corporals Course students — corporals and other NCOs responsible for explaining career progression to subordinate Marines. Approximate completion time is 5 hours: student guide reading 1 hour, classroom instruction 3 hours, and Practical Application 1 hour. Instructional components are: discuss the purpose of the MOS Roadmap, explain its components, discuss mentoring, and discuss counseling.",
    "body": [
      "Learning outcome: Discuss MCWP 6-11 concepts focusing on the development of character leadership and professional ethics. The educational objective is to explain career progression to subordinate Marines. The introduction states Marines achieve superiority in technical skill, professional knowledge, and intellectual development through a combination of MOS skill training, Professional Military Education, and off-duty, voluntary education, adhered to through effective communication by the NCO. Career progression is a shared responsibility: junior Marines identify personal goals and areas to expand, and supervisors provide leadership, facilitate development, and create an environment of learning and professional growth reflecting the unit mission.",
      "The guide's structure is: Introduction and Learning Analysis; Military Occupational Specialty Roadmaps, including Components of the MOS Roadmap; Marine Corps Mentoring Program, including Mentoring, Role of the Mentor, Role of the Mentee, and Mentoring Log Worksheets; Counseling, including Frequency of Counseling, Prepare for a Counseling Session, Conduct a Counseling Session, and Documenting a Counseling Session; then Annex A: Mission and Goals Form, Annex B: Honor, Courage, Commitment Assessment, Annex C: Mentoring Guidebook Pages, Annex D: Mentoring / MOS Roadmap Scenarios, Annex E: Completed Counseling Worksheet, Annex F: Practical Application with a sample 1341 MOS Roadmap, and Appendix A: References.",
      "MOS Roadmaps, from TECOMO 1500.1, are specific career guidelines pinpointing what a Marine needs to succeed, laying out the training and education continuum from private to master gunnery sergeant / sergeant major by MOS, rank, formal schools, and billet assignments. Each roadmap has three sections: Skill Training — required and recommended training and recommended billet assignments; Professional Military Education — required PME including MCI, recommended PME, and professional reading; and Voluntary Education — MOS-related and general distance learning and college courses and degrees. The roadmap assists the small unit leader by aligning a Marine's personal, professional, and institutional goals with unit and Marine Corps goals.",
      "Mentoring and counseling differ in focus. Counseling, per NAVMC 2795, focuses on the subordinate's job performance; mentoring, per MCO 1500.58 and NAVMC DIR 1500.58, focuses on development of the total Marine and reaching full potential — both require monthly sessions. A mentor is a wise advisor, teacher, and guardian, acting as teacher, guide, counselor, motivator, sponsor, coach, advisor, referral agent, role model, and door opener; a mentee must be willing, active, accepting, respectful, professional, and prepared. Effective mentoring skills are self-awareness, questioning, listening, empathy, and feedback. Tools include the Mission and Goals Form, with SMART goals — specific, measurable, attainable, realistic, and time-bound — and the HCC Assessment.",
      "Counseling is a basic leadership responsibility involving two-way communication between a Marine senior and junior to help the junior achieve or maintain the highest possible level of performance, benefiting senior, junior, and unit. Informal counseling can occur anytime and is not documented; formal counseling must occur at least every 30 days and is always scheduled and documented. Lance corporals and below receive an initial session within 30 days of a new junior / senior relationship, follow-on sessions at least every 30 days, and event-related sessions using determine, discuss, develop. Proficiency and conduct markings focus on past performance, while counseling focuses on future goals, and the two should directly correlate."
    ],
    "bullets": [
      {
        "title": "MOS Roadmap sections",
        "text": "Skill Training, Professional Military Education, and Voluntary Education."
      },
      {
        "title": "Counseling vs. mentoring",
        "text": "Counseling focuses on job performance and unit readiness; mentoring focuses on the whole Marine and developing leaders. Both require monthly sessions, but the sessions should not be conducted simultaneously."
      },
      {
        "title": "Prepare to counsel",
        "text": "Review the junior's BIR and BTR on Marine Online, focus on performance, and be able to answer: What are the junior's tasks? What is our unit's mission? How does the junior's performance affect that mission?"
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-LDR-2401C (31 May 2012)"
  },
  {
    "id": "cpl-2401d",
    "name": "CPL-LDR-2401D — Combat and Operational Stress Control",
    "summary": "CPL-LDR-2401D, 2401D, Combat and Operational Stress Control, COSC, MCRP 6-11C, stress continuum, Ready Zone green, Reacting Zone yellow, Injured Zone orange, Ill Zone red, stress injury, life threat, loss / grief injury, wear and tear, inner conflict / moral injury, PTSD, OSCAR Program, OSCAR mentor, OSCAR extender. This lesson teaches corporals to describe COSC, recognize physical and mental stressors and stress reactions in themselves and their Marines, use the continuum to decide when chaplain, medical, or mental-health help is needed, and look out for troop welfare in garrison and combat.",
    "who": "Corporals Course students — Marine leaders responsible for ensuring troop welfare and intervening when combat and operational stressors affect mission and individual readiness. Approximate completion time is 2 hours: student guide reading 30 minutes and classroom instruction 1.5 hours. Instructional components are: describe COSC, describe elements of combat and operational stress, describe the stress continuum, describe sources of stress injuries, and describe the OSCAR Program.",
    "body": [
      "Learning outcome: Discuss MCWP 6-11 concepts focusing on the development of character leadership and professional ethics. The educational objective is to explain Combat and Operational Stress Control to subordinates. Combat and Operational Stress Control (COSC) encompasses all policies and programs to prevent, identify, and treat stress problems caused by combat or other operations; per MCRP 6-11C, its two overarching objectives are to create and preserve a ready force, and the long-term health and well-being of Marines, sailors, and their family members. Stress is any challenge, or set of challenges, to body or mind, and moderate stress improves performance — stress is not all bad, it is used to build strength.",
      "The guide's structure is: Introduction and Learning Analysis; Combat and Operational Stress Control, including COSC, Combat and Operational Stress Definitions, and Sources of Combat and Operational Stress; Combat and Operational Stress Continuum, including Four Sources of Combat and Operational Stress Injuries; Operational Stress Control and Readiness Program; then Annex A: Stress Continuum Decision Matrix, Annex B: Scenarios, and Appendix A: Reference. Combat stress is changes in physical or mental functioning or behavior due to exposure to lethal force or its aftermath; operational stress is the same due to military operations other than combat, in peacetime or war, on land, sea, or in the air — either can be positive or negative.",
      "Sources are two basic types of stressors. Physical stressors come from external environmental sources — heat, cold, noise, blast, poor visibility, difficult terrain — and internal physiological sources — sleep deprivation, dehydration, malnutrition, poor hygiene, fatigue, illness or injury, substance use. Mental stressors act in the cognitive area — too much or too little information, ambiguity, time pressure, difficult decisions, working beyond skill level — and the emotional area — fear, grief, resentment and guilt, boredom, conflicting loyalties, loss of faith, home-front worries, exposure to combat or dead bodies, and having to kill. Early recognition of outward behavior changes enables leaders to assist Marines and prevent stress injuries.",
      "The stress continuum, from MCRP 6-11C, has four zones. Green, Ready Zone: adaptive coping and wellness — calm, confident, in control, sleeping and eating well, ethical, with a sense of humor. Yellow, Reacting Zone: mild, easily reversible distress or loss of function — anxious, irritable, worrying, cutting corners, trouble sleeping — returning quickly to Ready when stress ends. Orange, Injured Zone: more severe, persistent distress or loss of function, often described as stuck — losing control, nightmares, intense guilt or shame, panic or blind rage, serious suicidal or homicidal thoughts. Red, Ill Zone: unremitting, clinically diagnosable disorders needing professional treatment, including PTSD, anxiety, depressive disorder, and substance abuse or dependency.",
      "The four sources of Orange Zone stress injuries are life threat — a trauma injury from a close brush with death; loss — a grief injury, of a leader, friend, job, spouse, limb, or hopes and dreams; wear and tear — a composite of stresses over time, where too much Yellow Zone stress evolves into injury; and inner conflict — a belief or moral injury from a perceived betrayal of what is right or breaking the warrior code. The most important distinction for leaders is Yellow reactions versus Orange injuries; the Orange versus Red distinction is made by a clinical professional. The OSCAR Program embeds mental-health professionals, OSCAR extenders — medical staff, chaplains, counselors, corpsmen — and trained OSCAR mentors in units to prevent, identify, and manage COS early and reduce stigma."
    ],
    "bullets": [
      {
        "title": "Continuum at a glance",
        "text": "Green Ready — good-to-go; Yellow Reacting — mild, reversible distress; Orange Injured — severe, persistent distress, chaplain and medical may be required; Red Ill — clinical disorder, requires professional mental-health intervention and will not get better on its own."
      },
      {
        "title": "Four injury sources",
        "text": "Life threat (trauma injury), loss (grief injury), wear and tear, and inner conflict (belief / moral injury) — recognize immediately and mitigate quickly."
      },
      {
        "title": "Leader's responsibility",
        "text": "Know your Marines and look out for their welfare, know yourself and seek self-improvement, and set the example — asking for help is not a sign of weakness, but an act of courage."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-LDR-2401D (31 May 2012)"
  },
  {
    "id": "cpl-2401e",
    "name": "CPL-LDR-2401E — Philosophy of Combat Conditioning",
    "summary": "CPL-LDR-2401E, 2401E, Philosophy of Combat Conditioning, Combat Conditioning Program, CCP, MCO 6100.13, MCRP 3-02A, combat readiness, CCI, CPTR, fitness traits — strength, endurance, agility, coordination, Semper Fit, MCO P1700.29, sports nutrition, MyPlate, injury prevention, overtraining, DOMS, warm-up, workout, cool-down. This lesson explains the philosophy of the Combat Conditioning Program: what the CCP is and what it is for, how fitness produces combat readiness, the roles of the Combat Conditioning Instructor and Command Physical Training Representative, Semper Fit and nutrition support, injury prevention, and how conditioning sessions are conducted.",
    "who": "Corporals Course students — leaders responsible for their Marines' physical readiness. Approximate completion time is 22.5 hours: student guide reading 30 minutes, classroom instruction 1 hour, demonstration 30 minutes, and combat conditioning sessions and recovery 20.5 hours. Instructional components are: describe the combat conditioning program, describe the relationship between fitness and combat readiness, describe the impact of leadership on the combat conditioning program, discuss Semper Fit resources, discuss the proper conduct of the combat conditioning program, and participate in a combat conditioning program.",
    "body": [
      "Learning outcome: Discuss MCWP concepts focusing on the development of character leadership and professional ethics. The educational objective is to discuss the function of the combat conditioning program. The guide opens with MCRP 3-02A: physical fitness training in the Marine Corps has one purpose — to prepare Marines to physically withstand the rigors of combat — and all other goals are subordinate to it. The Combat Conditioning Program (CCP) is a comprehensive organizational and individual program focusing on combat fitness through a mix of aerobic and muscle-strengthening exercises conducted frequently, at great intensity, and for short duration; its effectiveness is assessed via the Physical Fitness Test (PFT), the Combat Fitness Test (CFT), and the Remedial Conditioning Program (RCP). The four stated objectives (MCO 6100.13) are to contribute to the overall health and wellness of every Marine through regular exercise, proper nutrition, health education, and fitness evaluations; to develop Marines who can perform their jobs in any environment; to develop a reserve level of fitness and endurance for survivability in combat; and to develop self-confidence and a competitive spirit through shared physical challenge and adversity. The implied objectives prepare Marines for the physical, psychological, mental, and moral demands of combat, facilitate unit physical readiness training, tie combat fitness to values-based training, and develop moral responsibility.",
      "Commanders own the overall combat readiness of their command; the Combat Conditioning Instructor / Command Physical Training Representative (CCI/CPTR) assists them — reviewing the MCO 6100 series and MCRP 3-02A upon assignment, developing, implementing, managing, and supervising all organizational CCP, coordinating and supervising organizational PFTs and CFTs (including monitor selection and training, course and route selection, Operational Risk Management, and performance data), and developing RCP training plans. Combat readiness is the state of preparedness of the command to perform its assigned mission, and fitness is an indispensable element of it — unfit Marines are a detraction and detriment to combat readiness. A combat-ready Marine holds four attributes: technical competency, mental fitness, emotional fitness, and physical fitness. An effective program builds three elements: lower body strength and stamina, upper body strength and stamina, and a competitive combative “warrior” spirit. The fitness traits to develop are Strength; Endurance — muscular endurance and cardiovascular-respiratory endurance; Agility; and Coordination.",
      "The CCP must address the unit's Mission Essential Task List (METL) — Marines must meet the physical demands of their unit's mission, under various environmental and operational conditions. Because the uncertainty and stress of combat have major physical as well as psychological effects, training events must be physically demanding, produce fatigue and psychological doubt, and at the same time build self-confidence and unit morale: “the unit that sweats more in peacetime will bleed less in battle.” Operationalizing the CCP means success in battle is not a function of how many show up, but who they are — combat mindset, observation skills, and competitive combative spirit are required regardless of MOS, and formation and individual running alone are not enough. Leadership is decisive: a leader's commitment to the CCP and enthusiastic participation is the only “show me” necessary to inspire others, and General James T. Conway, the 34th Commandant, wrote that a proper warrior mindset “must be ingrained beforehand by mature leaders, realistic training, and the steady resolve of a principled warrior.” Values-based training threads the core values — honor, courage, commitment — and the organizational values (Every Marine a Rifleman, First to Fight, Taking Care of Our Own, Teamwork, Esprit de Corps) through conditioning, which must include moral decision making, not physical activity alone.",
      "Semper Fit (MCO P1700.29) is the comprehensive fitness, recreation, and health promotion program whose certified professionals support unit CCPs with fitness and health assessments, exercise orientation, Semper Fit Toolkits, individual instruction and skill development, health promotion programs, nutritional information, and injury prevention. On nutrition, the guide's rule is that combat fitness begins with nutritional fitness: food is fuel that can either enhance or limit performance, and eating smart from all the food groups serves four purposes — maintain good health, provide energy, enhance performance, and recover from injury. Performance-enhancing fuels are nutritionally dense foods such as lean meats, multi-grains, variety (fruits, vegetables, nuts, and seeds), and baked rather than fried foods; performance-limiting foods are highest in calories with little nutritional value, lowest in vitamins and minerals, and lacking variety. Annex A carries the USDA's Choose MyPlate recommendations — make half your plate fruits and vegetables, at least half your grains whole grains, switch to skim or 1 percent milk, vary protein choices, and cut back on sodium and empty calories — with a serving-size table for a 2,000-calorie daily food plan.",
      "Injury prevention carries the DoD's numbers: musculoskeletal injuries develop in 50 percent of service members and account for 2 million sick call visits and 25 million lost work days a year. The CCP reduces injury risk three ways — progression training that considers fitness levels; variety in exercises, intensity, duration, and mechanics of movement; and preventing overtraining, whose signs are a sudden decrease in physical performance, long fatigue periods, changes in sleep or eating patterns, and mood changes. Injuries are addressed before execution, not with Navy medicine after, using Operational Risk Management in pre-event, event, and post-event planning. Formation and cadence runs are deemphasized — they build esprit de corps but do not improve fitness as effectively and raise injury risk — and distance running is likewise deemphasized as highly repetitive; interval training at distances such as the 220, 440, and 880 provides great benefits, the emphasis is quality not quantity, and ability groups improve run times while minimizing injuries. Delayed Onset Muscle Soreness (DOMS) is distinguished from real injury: soreness the day after a new workout is expected and fades within days, but DOMS does not involve a joint or produce swelling or bruising — swelling or joint pain lasting more than a few days means a possible injury needing self-care or a health care provider. Conduct of the CCP (MCO 6100.13 and MCRP 3-02A) requires at least five 30-minute combat conditioning sessions per week, a blend of organizational and individual CCP, and the commander's assessment of effectiveness via the PFT and CFT. Units write their own CCP SOP — intent and core values tie-in, uniforms, equipment, coaching points, course guidance, supplemental programs, planning and execution guides, maps, and resources — and every session has three parts: a Warm-up of about 15 minutes raising core temperature and stretching the major muscle groups; the Workout, varied session to session, geared to the METL, and always including core training such as crunches, flutter kicks, and mountain climbers; and a Cool-down and Recovery with flexibility training in every session."
    ],
    "bullets": [
      {
        "title": "CCP defined",
        "text": "A comprehensive organizational and individual Combat Conditioning Program focusing on combat fitness — aerobic and muscle-strengthening exercises, frequent, high intensity, short duration — assessed by the PFT, CFT, and RCP."
      },
      {
        "title": "Combat-ready Marine",
        "text": "Four attributes: technical competency, mental fitness, emotional fitness, and physical fitness — built on lower body strength and stamina, upper body strength and stamina, and a competitive combative “warrior” spirit."
      },
      {
        "title": "Fitness traits",
        "text": "Strength, Endurance (muscular and cardiovascular-respiratory), Agility, and Coordination."
      },
      {
        "title": "Signs of overtraining",
        "text": "Sudden decrease in physical performance, long fatigue periods, changes in sleep or eating patterns, and mood changes."
      },
      {
        "title": "Every session, three parts",
        "text": "Warm-up (about 15 minutes), Workout (varied, METL-geared, always including core training), and Cool-down and Recovery (flexibility training every session)."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-LDR-2401E (31 May 2012)"
  },
  {
    "id": "cpl-2401f",
    "name": "CPL-LDR-2401F — Operational Culture",
    "summary": "CPL-LDR-2401F, 2401F, Operational Culture, culture, Salmoni and Holmes-Eber, Operational Culture for the Warfighter, five operational culture dimensions — physical environment, economy, social structure, political structure, belief systems, RCLF, Regional Culture and Language Familiarization, MARADMIN 619/12, Combined Action Program, CAP. This lesson gives corporals a foundational knowledge of operational culture: what culture and operational culture are, why cultural considerations belong in mission planning, and how the Marine Corps' Five Operational Culture Dimensions interlock in any culture, anywhere in the world.",
    "who": "Corporals Course students — approximate completion time 2.5 hours: student guide pre-reading 1 hour, classroom instruction 30 minutes, practical application 30 minutes, and informal evaluation (video feedback) 30 minutes. Instructional components are: discuss Operational Culture, and discuss the influence of each of the five dimensions — physical environment, economic system, social structure, political structure, and belief system.",
    "body": [
      "Learning outcome: Discuss MCWP 6-11 concepts focusing on the development of character leadership and professional ethics. The educational objective is to discuss cultural factors vital to Operational Culture. MARADMIN 619/12 directs a focus on cultural skill development and proficiency through training, and cognitive development through education, across each Marine's career. The guide's historical anchor is the Vietnam-era Combined Action Program (CAP), whose Marines integrated with villages, learned Vietnamese phrases, beliefs, and practices, and earned villagers' trust and loyalty — lessons that grew into the Regional, Culture, and Language Familiarization (RCLF) program, which prepares Marines to identify factors that create centers of gravity and critical vulnerabilities and to build relationships within the battlespace.",
      "Two definitions carry the lesson, both from Salmoni and Holmes-Eber's Operational Culture for the Warfighter. Culture is “the shared world view and social structures of a group of people that influence a person's and a group's actions and choices” — a culture group is a group of people whose common world view unites them in a system of social structures and shared behaviors. Operational culture is “those aspects of culture that influence the outcome of a military operation; conversely, the military actions that influence the culture of an AO.” Because the Marine Corps is an expeditionary force that must respond appropriately in any battlespace — Marine Security Guards in Abuja, squad leaders in Sangin, staff Marines in the Pentagon — the same cultural challenges appear regardless of mission or location.",
      "The Marine Corps model is the Five Operational Culture Dimensions, and the guide stresses that cultures are an integrated open system, not a fixed set of unrelated parts: listing the dimensions no more explains a culture than listing a rifle's components explains how or why the rifle works — the assessment's end state is understanding how the dimensions interact and affect one another, and the impact of courses of action on that environment. The five dimensions, found in any culture anywhere in the world, are: Environment — all cultures have developed a unique interdependent relationship with their physical environment; Economy — all cultures have a specific system for obtaining, producing, and distributing the items people need or want to survive, which does not necessarily require money or banks; Social Structure — all cultures assign people different roles, status, and power within the group; Political Structure — all cultures have a system that determines who leads the group and how decisions about its welfare are made; and Belief Systems — all cultures have a shared set of beliefs and symbols that unite the group.",
      "Each dimension is then examined. The physical environment covers water — a resource that frequently causes conflict, with some communities spending up to half their day hauling it under intricate, often unspoken rules — land, food, shelter materials matched to the location's challenges, climate and seasons, fuel and power, and transportation and communication networks. Economic systems divide into formal economies, with government oversight of currency, employment, and trade, and informal economies, which lack oversight, promote unofficial employment, and encourage barter — and in which most people, in developing and industrialized societies alike, conduct much of their daily business. Social structure is read through age thresholds, gender roles, kinship (blood relatives, relatives by law, and closely built relationships), tribal membership, class — “a way of stratifying groups of people according to their economic status and power in a society” — and ethnic and religious membership. Political structure distinguishes formal leaders, who hold authoritative power by position, from informal leaders, who hold no official position but are granted more power by the people for their knowledge, skills, and example; ineffective formal leadership creates instability as informal leaders rise. Belief systems — “a certainty, learned through inherited group experiences and practices, about the substance and meaning of phenomena and human activity” — are expressed through communication symbols (physical, verbal, and non-verbal), rituals such as a change of command, and formal and informal religions.",
      "The dimensions connect: the guide traces a Kentucky mine closure from the economic box to social structure, back to economics, and on into environment and politics as tax revenue, services, and safety decline — and contrasts it with the Battle of Grozny, where Russian reliance on brute force destroyed the population's belief that the Russians could provide a better future and fed lasting political tension. The summary: applying the Five Operational Culture Dimensions sheds light on a society's ability to acquire food, procure goods and services, socially classify its population, lead its people, and practice religion, equipping Marines to anticipate the positive and negative effects a society will have on military operations — and the impact missions will have on local communities. Annexes A through D are four practical-application scenarios — a well sited by a river rather than in an African village, a road contract awarded across a class divide in Afghanistan, an Iraqi battalion working through tribal rather than formal leadership, and a Central African training team whose students' beliefs overrode their tactics training."
    ],
    "bullets": [
      {
        "title": "Culture defined",
        "text": "The shared world view and social structures of a group of people that influence a person's and a group's actions and choices (Salmoni and Holmes-Eber)."
      },
      {
        "title": "Operational culture defined",
        "text": "Those aspects of culture that influence the outcome of a military operation; conversely, the military actions that influence the culture of an AO."
      },
      {
        "title": "The Five Dimensions",
        "text": "Environment, Economy, Social Structure, Political Structure, and Belief Systems — an integrated open system: the point is how the dimensions interact, not the list itself."
      },
      {
        "title": "Formal vs. informal leaders",
        "text": "Formal leaders hold power by position; informal leaders hold it by the people's grant, for knowledge, skills, and example — and rise when formal leadership fails to meet the community's needs."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-LDR-2401F (1 February 2015)"
  },
  {
    "id": "cpl-2461a",
    "name": "CPL-COMM-2461A — Introduction to Professional Communication",
    "summary": "CPL-COMM-2461A, 2461A, Introduction to Professional Communication, communication, speaker, message, audience, purpose — inform, persuade, entertain, audience analysis, mind mapping, research, types of support — definition, example, testimony, statistics, fact, explanation, outline format, attention gainer, credibility statement, relevancy statement, transitions, speaker notes, verbal communication, nonverbal communication, eye contact, FOCUS, AFH 33-337, The Tongue and Quill. This lesson teaches the fundamentals of written and oral communication: how to plan, prepare, and deliver an effective presentation, from purpose and audience analysis through the nine-element outline to delivery.",
    "who": "Corporals Course students — leaders who must communicate to bring people together and achieve a common goal. Approximate completion time is 5 hours: student reading 30 minutes, classroom instruction 2 hours, and performance evaluation 2.5 hours. Learning outcomes: apply the fundamentals of written and oral communication; prepare written communication using proper grammar, format, and style; and deliver an oral presentation. Instructional components are: plan a written outline, prepare a written outline, prepare for a presentation, and deliver a presentation.",
    "body": [
      "Communication is “the imparting or interchange of thoughts, opinions, or information by speech, writing, or signs,” and in the Marine Corps its most common forms are speaking and writing. Any communication breaks into three parts — the speaker, the message, and the audience — and it succeeds only when the audience not only accepts the message but interprets it the way the sender intended. Planning starts with purpose: most military speaking is designed to Inform (clear, direct communication of accurate, adequate information tailored to the audience), to Persuade (sell the audience on a new idea or a change in operations), or to Entertain on a special occasion. Audience analysis comes with it: the audience's knowledge base, the language and jargon to avoid or use, demographics, and an anticipation of the message's reaction — never overlook the audience.",
      "Brainstorming through mind mapping develops the topic: a mind map compares to a tree — the trunk is the main idea, the main branches are the key thoughts, and the twigs are the secondary thoughts or subheadings. Creating one takes five steps: form the main idea as a central image; let ideas radiate from it as branches; give each branch a key image or key word on its line; let branches grow their own twigs; and the branches form a connected nodal structure. Research then gathers support — military publications such as orders, directives, and technical manuals are the most reliable references because they align with doctrine and policy, official correspondence and unit records serve, scholarly resources are acceptable, and online sources should be academic or government sites (.edu, .org, .mil, .gov). The types of support are definition, example, testimony, statistics, fact, and explanation — explanation including analysis, comparison and contrast, and description — and all support must be credible, accurate, and relevant to the audience (AFH 33-337).",
      "Preparing the presentation means organizing it into introduction, body, and conclusion around the nine-element outline format: (1) Attention Gainer — a quote, story, question, or bold statement relevant to the main point; (2) Credibility Statement — why the speaker is qualified, which in the military rank or position alone can supply; (3) Relevancy Statement — why the topic matters to this audience; (4) Preview of Main Point; (5) Transitions — the links between introduction and body, between supporting elements, and between body and closing; (6) Main Point/Idea; (7) Supporting Elements/Evidence; (8) Summary of Main Point; and (9) Closing Statement. Proofreading is word-for-word, asking: Did I use proper grammar and punctuation? Did I clearly state the ideas I want to communicate? Am I staying within the time parameters assigned? Speaker notes go on note cards in bullet style — reminders, cues, and possibly quotes only, never the entire presentation — and rehearsing means reading the full-sentence outline aloud, practicing from the notes until the delivery takes the form of natural conversation, and timing the run.",
      "Verbal communication is driven by technique. Rate: there is no single correct speed — listeners can process four to five times faster than the normal spoken rate of about 120 words per minute, so vary the rate to hold attention and add emphasis. Volume: speak louder or softer to emphasize, and a softer level is often the more effective emphasis. Pitch: a downward inflection carries an air of certainty, an upward inflection uncertainty — the guide's example sentence, “I never said he stole the money,” changes meaning with each stressed word. Pause works like punctuation in writing, dividing points and setting off important ones. Articulation is expressing words distinctly; pronunciation is saying them correctly — the two are different skills. Length: keep it short and sweet. Nonverbal communication carries more than half of a presentation's meaning, and eye contact is its most important factor: it lets listeners know the speaker is interested in them, lets the speaker receive nonverbal feedback, and enhances the speaker's credibility. Body movement should be free and purposeful — when checking note cards, drop the eyes, not the head — and gestures should be natural and purposeful; fidgeting distracts the audience.",
      "Delivery rests on the principles of effective communication summarized as FOCUS (AFH 33-337): Focused — a clear idea of the audience and purpose, staying on track; Organized — the message presented in a logical manner; Clear — every word counts; Understanding — the speaker understands the audience's knowledge level, expectations, and interests; and Supported — logic and compelling information build credibility and trust. On the day, arrive early and learn the surroundings, use the note cards as a guide, and if asked a question you cannot answer, say you will get back to them. First impressions form in the first eight to ten seconds, so start strong; finish the same way — maintain your tone, make the closing statement refined and practiced, and leave it sticking with the audience. Annex A gives mind map examples, Annex B is the Sentence Outline Worksheet used for the course's graded presentation outline, and Appendix A is headed by AFH 33-337, The Tongue and Quill."
    ],
    "bullets": [
      {
        "title": "FOCUS",
        "text": "Focused, Organized, Clear, Understanding of the audience, Supported — the principles of effective communication from AFH 33-337, The Tongue and Quill."
      },
      {
        "title": "The nine-element outline",
        "text": "Attention Gainer, Credibility Statement, Relevancy Statement, Preview of Main Point, Transitions, Main Point/Idea, Supporting Elements/Evidence, Summary of Main Point, Closing Statement."
      },
      {
        "title": "Mind mapping",
        "text": "Trunk = main idea, branches = key thoughts, twigs = subheadings: central image, radiating branches with key words, twigs of their own, all one connected nodal structure."
      },
      {
        "title": "Eye contact",
        "text": "The most important factor in nonverbal communication — it shows interest in the audience, reads their feedback, and builds the speaker's credibility. Drop your eyes to your notes, not your head."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-COMM-2461A (17 April 2015)"
  },
  {
    "id": "cpl-2462a",
    "name": "CPL-COMM-2462A — Interact with Social Media",
    "summary": "CPL-COMM-2462A, 2462A, Interact with Social Media, Gary Stein, Armed Forces Tea Party, free speech, DoDD 1344.10 political activities, DoDI 1325.06 dissident and protest activities, UCMJ Articles 88, 89, 90, 91, 92, 134, plus Articles 82 and 117, OPSEC, social networks, blogs, microblogs, wikis, content communities. This lesson reviews what social media is, the DoD guidance and military law governing a service member's online and political conduct on and off duty, and applies that guidance to the discharge case of former Marine Sergeant Gary Stein.",
    "who": "Corporals Course students — Marines who use social media and must conduct themselves appropriately on any platform, on and off duty. Approximate completion time is 1.5 hours: student guide reading 30 minutes and classroom instruction 1 hour. Instructional components are: identify the guidelines associated with social media networks, discuss social media networks, and identify security measures / risks. The learning outcome is to discuss the advantages and risks associated with social media tools.",
    "body": [
      "Learning outcome: Discuss the advantages and risks associated with the social media tools; educational objective: Interact with social media. The introduction warns that social media lets Marines engage with friends, family, organizations, and communities far from home, but Marines are subject to the UCMJ even when off duty — speaking negatively about supervisors or releasing sensitive information to the public is punishable under the UCMJ. The lesson centers on reviewing the military discharge case of 26-year-old former Marine Sergeant Gary Stein and discussing, as a class, how to learn from his situation and conduct oneself appropriately on social media platforms.",
      "The guide's structure is: Introduction and Learning Analysis; What is the Social Media?; Publications, Guidance, and Military Law — DoD Directive 1344.10, Political Activities by Members of the Armed Forces, DoD Instruction 1325.06 on Handling Dissident and Protest Activities, and the Uniform Code of Military Justice; Summary; then Annex A: Case Study Overview and Questions, Annex B: Huffington Post article, Annex C and E: letters from Gary Stein, Annex D: Advisory 12-06, Annex F: Advisory 10-12 on Sergeant Stein separated, Annex G: CBS News article, and Appendix A: References. Annex A also poses the OPSEC questions — what OPSEC means and what posted information would violate it.",
      "Social media, from Anthony Mayfield's What is Social Media?, is a group of new kinds of online media sharing participation, openness, conversation, community, and connectedness. Basic forms are social networks such as Facebook and MySpace — personal pages connecting friends to share content; blogs such as Blogger and WordPress — online journals, newest entry first, with tone, topic, links and trackbacks, comments, and RSS subscription; microblogs such as Twitter; wikis such as Wikipedia — communal databases users add to or edit; and content communities such as Flickr and YouTube, which organize and share photos, videos, and links. Forums are the longest-established form, and mash-ups combine two or more pieces of content or software.",
      "DoDD 1344.10 encourages members to carry out the obligations of citizenship while keeping active-duty members out of partisan political activity and avoiding any inference of official sponsorship, approval, or endorsement. On active duty a member may register, vote, and express a personal opinion — not as a representative of the Armed Forces — join a political club and attend meetings when not in uniform, and display a political bumper sticker on a private vehicle. A member shall not participate in partisan fundraising, rallies, conventions, or campaign management, use official authority to interfere with an election, speak before a partisan gathering, serve as a sponsor of a partisan club, march in a partisan parade, or display a large political sign on a private vehicle.",
      "DoDI 1325.06 preserves a service member's right of expression to the maximum extent possible, consistent with good order, discipline, and security: demonstrations must be off-post, not in uniform, not on duty, not a breach of law and order, and not where violence is likely. It prohibits active advocacy of, or active participation in, supremacist, extremist, or criminal gang causes. Under the UCMJ, Article 88 covers contemptuous words by commissioned officers toward officials; 89, disrespect toward a superior commissioned officer; 90, assaulting or willfully disobeying one; 91, insubordinate conduct toward a warrant, noncommissioned, or petty officer; 92, failure to obey an order or regulation or dereliction; and 134, the General Article — disorders prejudicial to good order and discipline or bringing discredit, including disloyal statements, which the prosecution argued Stein's comments violated. The summary stresses: social media sites are public forums, conduct yourself as a Marine at all times — you are a Marine 24/7."
    ],
    "bullets": [
      {
        "title": "UCMJ articles named",
        "text": "Article 88 contempt toward officials, 89 disrespect toward a superior commissioned officer, 90 assaulting / willfully disobeying a superior commissioned officer, 91 insubordinate conduct toward warrant / NCO / petty officer, 92 failure to obey order or regulation, 134 General Article; the guide also notes Articles 82 and 117 could pertain."
      },
      {
        "title": "DoDD 1344.10 line",
        "text": "Express personal views as a private citizen, never as a representative of the Armed Forces, and avoid any inference or appearance of official sponsorship, approval, or endorsement of a partisan party, candidate, or cause."
      },
      {
        "title": "Case study",
        "text": "Former Sergeant Gary Stein — Annexes B through G trace his Armed Forces Tea Party Facebook case from hearing through separation, from multiple sources and perspectives."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-COMM-2462A (31 May 2012)"
  },
  {
    "id": "cpl-2442a",
    "name": "CPL-ADMN-2442A — Junior Enlisted Performance Evaluation System",
    "summary": "CPL-ADMN-2442A, 2442A, Junior Enlisted Performance Evaluation System, JEPES, MCO 1616.1, PES score, Performance Evaluation System, the four components — Command Input, Warfighting, Physical Toughness, Mental Agility, 250 points each, 1000 maximum, cutting score, select grade, Marine Reported On, MRO, Command Input marks and scoring bands, NOT REC. This lesson explains JEPES, the system by which Marines in the grades private through corporal are evaluated: the four components that build a PES score, how each component is calculated, the Command Input scoring bands, the twelve occasions for assigning Command Input marks, and the monthly PES score and promotion cycle.",
    "who": "Corporals Course students — JEPES evaluates every Marine from private through corporal, and a corporal must be able to compute a PES score and counsel junior Marines on theirs. Approximate completion time is 2 hours: student guide reading 30 minutes and classroom instruction 1 hour. Learning outcome: explain the purpose of JEPES. Educational objective: calculate a Performance Evaluation System (PES) score in accordance with MCO 1616.1. Instructional components are: explain Command Input and its components, explain Warfighting and its components, explain Physical Toughness and its components, explain Mental Agility and its components, and list the reporting occasions for receiving Command Input marks.",
    "body": [
      "JEPES is how Marines in the grades private through corporal are evaluated. It aids enlisted retention and future assignments by more precisely showing how a Marine has compared to peers throughout his career — Career Retention Specialists, Monitors, and others draw on it to compare Marines to their peers, so the best Marines are promoted, retained, and set up for success with duty assignments. JEPES takes information from four areas — Command Input, Warfighting, Physical Toughness, and Mental Agility — to compute a PES score: a maximum of 250 points from each area, for a combined maximum PES score of 1000. Headquarters Marine Corps publishes a cutting score monthly based on its needs; if the Marine Reported On (MRO) meets the Time in Grade (TIG) and Time in Service (TIS) requirements and his PES score is higher than the appropriate cutting score, he earns a select grade.",
      "Command Input is submitted and approved by your chain of command and based on your day-to-day performance as a Marine. It breaks into three categories of its own: Individual Character, MOS and/or Mission Accomplishment, and Leadership. To calculate it: average your in-grade MOS/MSN marks (per MOL) and multiply by 50 (max 250); average your in-grade Leadership marks and multiply by 50 (max 250); average your in-grade Character marks and multiply by 50 (max 250); then average those three scores together for your Command Input score. The three components measure: MOS and/or Mission Accomplishment — how well the Marine demonstrates technical knowledge and practical skill, and translates skills into actions that contribute to mission accomplishment; Leadership — a natural and instinctive interest in the well-being of all Marines, visibly setting the example as a role model while demonstrating the highest standards of conduct, ethical behavior, fitness, and appearance; and Character — qualities such as courage, initiative, honor, and commitment, and how well the Marine favors initiative and creative thinking.",
      "Command Input marks run on a 5.0–0.0 scale in five bands. “Exceptional,” 4.1–5.0: only Marines who displayed the highest levels in all three areas; a high mark in any category requires a justification comment, and normally only the top 10–20 percent of a unit is marked here. “Exceeds Expectations,” 3.1–4.0: solid performers whose accomplishments did not rate formal commendatory material. “Meets Expectations,” 2.0–3.0: the standard for the grade — until proven otherwise, an average Marine begins at 2.5 in all three categories. “Working Toward Expectations,” 1.0–1.9: struggling but making concerted efforts; this is not adverse and does not require the commander to NOT REC the MRO. “Below Expectations,” 0.1–0.9: struggles evidenced by counseling, documented or informal, during the reporting period; marking here requires a justification comment, but it is not adverse and does not by itself NOT REC the Marine. A “0.0” in any category in effect NOT RECs the Marine — and with a directed justification comment, the commander may NOT REC a Marine regardless of how high or low the marks are.",
      "Mental Agility points are awarded for education: add 20 points per associate degree and 40 points per bachelor's degree (maximum 40); add Continuing Education Units (CEUs) earned from MarineNet courses completed in-grade, per the scoring table in MCO 1616.1 (max 100); add 10 points per off-duty education course completed in-grade in MCTIMS (max 30) and 10 points per off-duty course completed in-service (max 30); multiply the total by 1.25 for the Mental Agility score. Physical Toughness is built from the MRO's PFT and CFT scores, compared by peer group using the scoring tables in MCO 1616.1 Appendix B — separate tables for lance corporals and corporals: PFT points (max 100) plus CFT points (max 100), multiplied by 1.25 (max 250). Warfighting points come equally from rifle qualification and MCMAP belt level, each compared against the grade's table (max 100 each), added and multiplied by 1.25 (max 250).",
      "There are twelve occasions for assigning Command Input marks: PR (Promotion to Corporal or Sergeant), TR (Transfer), CD (Change of Primary Duty), TD (To TAD), TC (TAD Complete), AN (Annual — Reserve only), SA (Semi-Annual), AT (Completion of Annual Training — Reserve only), DC (Discharge), RD (Reduction), DD (Declared Deserter), and RT (Active Duty Operational Support — Reserve only). It is the MRO's responsibility to know when he should receive marks — the only way to raise the Command Input portion of a PES score is to raise average in-grade marks. The PES score and promotion cycle runs monthly: on the last day of the previous month, the MCTFS cutoff fixes the objective scores and Command Input marks to be used; on or about the 11th–13th of the current month, the JEPES score is calculated; on or about the 24th, the cutting score is applied and select grades released; on the 1st of the following month, select grades are promoted; and on or about the 6th of the following month comes the last day NOT RECs are accepted for Marines with select grades. The MRO's own responsibilities are to ensure scores are up to date and accurate in MCTIMS and MOL, understand JEPES and know how to compute a PES score, understand his role in accomplishing the unit's mission, and know the expectations of his chain of command; junior Marines are encouraged, but not required, to submit accomplishments during their Command Input reporting period. Annex A is the JEPES Worksheet, also found in MCO 1616.1 Appendix B."
    ],
    "bullets": [
      {
        "title": "The four components",
        "text": "Command Input, Warfighting, Physical Toughness, and Mental Agility — 250 points maximum from each, 1000 maximum combined PES score."
      },
      {
        "title": "Command Input calculation",
        "text": "Average the in-grade marks in each of MOS/MSN Accomplishment, Leadership, and Character, multiply each average by 50, then average the three results."
      },
      {
        "title": "Scoring bands",
        "text": "Exceptional 4.1–5.0 (justification required; top 10–20%), Exceeds Expectations 3.1–4.0, Meets Expectations 2.0–3.0 (the average Marine starts at 2.5), Working Toward Expectations 1.0–1.9, Below Expectations 0.1–0.9 (justification required)."
      },
      {
        "title": "The 0.0 rule",
        "text": "A 0.0 in any Command Input category in effect NOT RECs the Marine for promotion — and a commander may NOT REC a Marine at any mark level with a directed justification comment."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-ADMN-2442A (1 July 2021)"
  },
  {
    "id": "cpl-2442b",
    "name": "CPL-ADMN-2442B — The Promotion System",
    "summary": "CPL-ADMN-2442B, 2442B, The Promotion System, promotion, MCO P1400.32, MARCORPROMMAN Volume 2 Enlisted Promotions, MMPR-2, meritorious promotion, regular promotion, TIG, TIS, time in grade, time in service, eligibility requirements, promotion restricted status, BCP, MAP, PME requirements, EPME3000, EPME4000, PES score, Performance Evaluation System, cutting score, JEPES, special programs — PLC, MEOP, PSEP, RPAP, MECEP, NROTC. This lesson explains the promotion system process from private first class to sergeant: the two types of promotion and how they compare, the minimum TIG and TIS requirements for each, what places a Marine in a promotion-restricted status, the PME gates, and how PES scores measured against cutting scores decide regular promotions to corporal and sergeant.",
    "who": "Corporals Course students — a corporal who understands the promotion system is better prepared to advance professionally and better able to counsel subordinates on it. Approximate completion time is 3 hours: student guide reading 30 minutes, classroom instruction 1.5 hours, and homework assignment 1 hour. Learning outcome: explain the promotion system process from private first class to sergeant. Instructional components are: identify the types of promotions, describe the promotion process from private first class to sergeant, and calculate a Performance Evaluation System (PES) score — Annex A works a step-by-step PES calculation, with MCMAP, rifle, PFT, and CFT scoring tables in Annexes B and C.",
    "body": [
      "The authority is MCO P1400.32, Volume 2 — the Marine Corps Promotions Manual, Volume 2, Enlisted Promotions (MARCORPROMMAN, VOL 2, ENLPROM) — the only authority for all enlisted promotions; every promotion must be effected in accordance with it or its implementing directives. The office of Manpower and Reserve Affairs (MMPR-2) provides staff assistance administering the Commandant's promotion policies. Chapter 2 covers regular promotions, privates through sergeants; Chapter 4 covers meritorious promotions; MCO 1616.1 covers PES score calculation for regular promotions and how to operate JEPES. In the system, Marines within each grade and MOS/Occupational Field compete against one another for promotion to the next grade, and the manual's central point is that promotion should not be perceived as a reward for past performance but as an expectation of future performance — every Marine recommended must earn the title “noncommissioned officer” and the next higher grade. The Commandant uses automated PES scores to determine the number of Marines promoted to corporal and sergeant, based on vacancies throughout the Marine Corps; PES scores are computed automatically each month for each eligible lance corporal and corporal, and promotions update monthly. The objectives for promotion are to advance the best qualified Marines to the next higher grade, maintaining combat readiness in each grade and MOS/OccFld, ensuring all eligible Marines receive full and equitable opportunity to compete, and ensuring only the best qualified Marines are promoted.",
      "Meritorious promotions (Chapter 4): the Commandant will promote exceptionally well-qualified Marines meritoriously in recognition of outstanding leadership and performance, based entirely on the Marine's demonstrated capability to discharge the responsibilities and duties of the higher grade in an exceptional manner. They are not used as rewards, or when a personal commendation or award is appropriate. There is no minimum Time in Grade requirement, but minimum Time in Service applies in some cases — the guide's Table 1: Sergeant, 18 months TIS; Corporal, 6 months TIS; Lance Corporal and Private First Class, none (TIG is N/A throughout). The regular meritorious factors commanders weigh: the Marine has completed the required PME for the grade to which he is being recommended; his performance of duty, compared with all known Marines of the same grade without regard to MOS/OccFld, is to a significant degree superior to his peers'; he demonstrates outstanding leadership to a degree rarely attained by Marines of equal grade; he exhibits superior performance on unusual assignments that reflects favorably on the Marine Corps; and he is not in a promotion restriction status, such as formal assignment to the Body Composition Program / Military Appearance Program (BCP/MAP). The combat meritorious factors: the Marine demonstrated outstanding leadership in combat; that leadership justifies advancing him ahead of all other Marines of the same grade, regardless of TIG or TIS; eligibility rests on the command's recommendation, combat performance, and past military record; and the recommendation must be submitted within one year of the meritorious action and performance in combat or under combat conditions.",
      "Regular promotion (Chapter 2) is for all Marines who demonstrate a high degree of maturity, leadership, professionalism, and the desire to assume positions of higher responsibility; lance corporals and corporals who positively demonstrate the potential, motivation, and maturity to discharge a small unit leader's duties are promoted to corporal and sergeant, and the Commandant controls the numbers through the automated PES score. Table 2 gives the minimum TIG/TIS for regular promotion (USMC and USMCR): Sergeant — 12 months TIG / 30 months TIS (the current requirement; this guide's July 2021 printing shows 24 months TIS, superseded — Sergeant TIS was raised from 24 to 30 months per MARADMIN 612/19, the same MARADMIN this lesson's regular-promotion section cites); Corporal — 12 months TIG, 12 months TIS; Lance Corporal — 8 months TIG, 9 months TIS; Private First Class — 6 months TIG, 6 months TIS (the remaining rows as printed). The guide's worked example: a contract PFC with a date of rank of 27 June 2019 meets the eight months TIG and nine months TIS for lance corporal on 1 March 2020.",
      "Eligibility: a Marine may meet the standards — performance, maturity, leadership, professionalism, TIS, and TIG — yet sit in a promotion-restricted status that prevents promotion. The guide's categories: within three months of the date NJP was awarded; promotion restricted status; assigned to BCP or MAP; on probation from NJP under UCMJ Article 15; within six months of punitive or administrative reduction to lance corporal or corporal by a Competency Review Board (CRB); within three months of reduction to private or PFC by a CRB; within 18 months of the date of confirmed distribution, use, or possession of illegal drugs; within 12 months of conviction by military (including a military magistrate) or civil authorities for DUI/DWI; after failing the semi-annual PFT, until the Marine passes the PFT; while pending court-martial or NJP; when not recommended for reenlistment; and while attending mandatory rehabilitation for a level III, IV, or V domestic violence or child abuse offense. A second gate is PME: for promotion, a lance corporal must have completed MarineNet “Leading Marines” (EPME3000) and a Command-Sponsored Lance Corporals Leadership and Ethics Seminar; a corporal must have completed MarineNet “Corporals Course” (EPME4000) and a Command-Sponsored Corporals Course.",
      "The PES score is a mathematical calculation, computed monthly, of data elements reported in the unit diary, used as the measuring factor for Corps-wide comparison of Marines within a given grade and MOS or OccFld; the determination of which eligible Marines will be promoted, subject to the PES score stipulation, is the sole responsibility of the commander. The cutting score is the score the Commandant announces for each MOS or OccFld: if a Marine is recommended for promotion and his PES score is equal to or greater than the cutting score, he will be promoted. Promotion provisions vary for special programs — and a Marine in a promotion restriction status is not promoted under any of them: PLC (Platoon Leaders Class) Marines are officer candidates, not eligible for enlisted promotion unless SMCR enlisted and accepted in the Simultaneous Membership Program; MEOP guarantees promotions PFC through sergeant to otherwise-qualified Marines; PSEP (implemented January 1995, MCO 1130.80) returns qualified prior-service Marines at the pay grade held in their previous enlistment; RPAP is a retention incentive for Reserve and former active-duty lance corporals and corporals who join or remain affiliated with an SMCR unit (annual MCBul 1400); MECEP consideration for corporal and sergeant is non-competitive for satisfactory participants (per CG, MCRC), disenrolled Marines lose program promotions with remedial consideration possible, MECEP Marines are not eligible for meritorious promotions, and NAPS attendees are not eligible for non-competitive consideration; NROTC and USNA participants are appointed midshipman and are no longer carried in an enlisted status."
    ],
    "bullets": [
      {
        "title": "Meritorious TIG/TIS (Table 1)",
        "text": "No minimum TIG for any grade. Minimum TIS: Sergeant 18 months, Corporal 6 months, Lance Corporal none, Private First Class none."
      },
      {
        "title": "Regular TIG/TIS (Table 2)",
        "text": "Sergeant 12 months TIG / 30 months TIS — the current requirement (MARADMIN 612/19 raised Sergeant TIS from 24 to 30 months; this guide's July 2021 printing shows 24 months, superseded); Corporal 12 / 12; Lance Corporal 8 / 9; Private First Class 6 / 6."
      },
      {
        "title": "Cutting score",
        "text": "The score announced by the CMC for each MOS or OccFld — a recommended Marine whose PES score equals or exceeds it will be promoted."
      },
      {
        "title": "PME gates",
        "text": "Lance Corporal: EPME3000 “Leading Marines” plus a Command-Sponsored Lance Corporals Leadership and Ethics Seminar. Corporal: EPME4000 “Corporals Course” plus a Command-Sponsored Corporals Course."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-ADMN-2442B (1 July 2021)"
  },
  {
    "id": "cpl-2421a",
    "name": "CPL-WRFG-2421A — Introduction to Warfighting",
    "summary": "CPL-WRFG-2421A, 2421A, Introduction to Warfighting, nature of war, MCDP 1 Warfighting Chapter 1, friction, fog of war, uncertainty, fluidity, disorder, complexity, human dimension, violence and danger, physical moral and mental forces, science art and dynamic of war, Clausewitz, Von Schell, Young Company Commander in a Rapidly Changing Situation. A guided discussion of the nature of war from MCDP 1, Warfighting, and the Von Schell reading, focused on how those concepts affect planning and execution at the fireteam level.",
    "who": "Corporals Course students — approximate completion time 3.5 hours: 1.5 hours student guide reading, 1 hour classroom instruction, and 1 hour to complete The Nature of War Worksheet.",
    "body": [
      "Learning outcome: Discuss the impact of the nature of war concepts on planning and execution of military operations at the fireteam level. The educational objective is to discuss warfighting concepts, and the instructional component is to discuss the nature of war concepts to tactical decision making through guided discussion. Before class, students read Chapter 1 of MCDP 1 and Young Company Commander in a Rapidly Changing Situation by Adolf Von Schell, from Battle Leadership, then answer the questions in Annex A: The Nature of War Worksheet.",
      "The guide defines war as a violent clash of interests between or among organized groups characterized by the use of military force. Its essence is a violent struggle between two hostile, independent, and irreconcilable wills, each trying to impose itself on the other — Clausewitz's Zweikampf, pictured as a pair of wrestlers. War is a process of continuous mutual adaptation, move and countermove, and the object is to impose our will on the enemy; the enemy is not an inanimate object but an independent force with its own objectives and plans.",
      "The central characteristics are friction, uncertainty, fluidity, disorder, and complexity. Friction is the force that resists all action and saps energy — Clausewitz's force that makes the apparently easy so difficult — and it may be mental or physical, external or self-induced. Uncertainty is the fog of war: all actions are based on incomplete, inaccurate, or even contradictory information, so certainty is impossible and risk must be estimated and accepted. Fluidity means each episode is a unique combination of circumstances merging into a continuous, fluctuating flow, requiring flexibility and adaptation. Disorder is inherent — plans go awry and communications fail — and complexity reflects that each belligerent is a system of many individual parts, not a single will guided by a single intelligence.",
      "The human dimension is central because war is a clash between opposing human wills. War is an extreme trial of moral and physical strength and stamina, shaped by danger, fear, exhaustion, and privation, and human will instilled through leadership is the driving force of all action in war. Courage is not the absence of fear but the strength to overcome fear. War is characterized by the interaction of physical, moral, and mental forces, and although physical factors are more easily measured, the guide states the moral and mental forces exert a greater influence on the nature and outcome of war.",
      "War is both timeless and ever changing: its basic nature is constant while its means and methods evolve, including through technology. The science of war covers activities subject to the laws of nature, the art of war is the creative, situational application of that knowledge through judgment and experience, and beyond both is the dynamic of war — competitive human interaction driven ultimately by human will. The Von Schell reading is used at the discussion level to illustrate incomplete information, rapidly changing situations, and the difficulty of recognizing the moment for making a decision, with the lesson that these things must be learned in peace, not only in theory but in application."
    ],
    "bullets": [
      {
        "text": "A violent clash of interests between or among organized groups characterized by the use of military force; the object is to impose our will on our enemy.",
        "title": "War defined"
      },
      {
        "text": "The force that resists all action and saps energy; it makes the simple difficult and the difficult seemingly impossible, and it cannot be eliminated — the requirement is to fight effectively despite it.",
        "title": "Friction"
      },
      {
        "text": "The fog of war — unknowns about the enemy, the environment, and even the friendly situation; actions rest on incomplete, inaccurate, or contradictory information.",
        "title": "Uncertainty"
      },
      {
        "text": "War is an extreme test of will; friction, uncertainty, fluidity, disorder, and danger are its essential features, and while dependent on science and art, war takes its fundamental character from the dynamic of human interaction.",
        "title": "Conclusion of MCDP 1 Chapter 1"
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2421A (31 May 2012)"
  },
  {
    "id": "cpl-2421b",
    "name": "CPL-WRFG-2421B — Irregular Warfare",
    "summary": "CPL-WRFG-2421B, 2421B, Irregular Warfare, IW, insurgency, counterinsurgency, COIN, JP 1-02 definition, legitimacy and influence over the population, MCDP 1 nature of war in IW, DoD Directive 3000.07, Commandant's Planning Guidance 2010, Small Wars Manual, unconventional warfare, foreign internal defense, counterterrorism. A discussion of irregular warfare for the small unit leader — its definition, its relation to the nature of war, its history, and the types of IW missions — at the concept and definition level.",
    "who": "Corporals Course students — approximate completion time 1 hour and 30 minutes: 30 minutes student guide reading and 1 hour classroom instruction.",
    "body": [
      "Learning outcome: Discuss the impact of Nature of War concepts in the planning and execution of military operations at the fire team level. The educational objective is to discuss irregular warfare as it relates to the small unit leader. The instructional components are to define irregular warfare as it relates to the Nature of War (MCDP 1, chapter 1), discuss the history of irregular warfare, and discuss irregular warfare missions. The guide opens by defining insurgency in simple terms as an organization attempting to overthrow a government through the use of subversion and armed conflict (JP 1-02), and notes such campaigns are often measured in decades, not years.",
      "JP 1-02 defines irregular warfare as a violent struggle among state and non-state actors for legitimacy and influence over the relevant population(s). IW favors indirect and asymmetric approaches, though it may employ the full range of military and other capacities, in order to erode an adversary's power, influence, and will. Insurgency and counterinsurgency are described as complex subsets of warfare. The guide then relates IW to MCDP 1: friction, uncertainty or fog of war, fluidity and tempo, disorder, complexity, and the human dimension all apply in IW, and human will instilled through leadership remains the driving force of all action in war.",
      "The guide excerpts the 35th Commandant's Planning Guidance 2010, including the stated priorities to continue providing the best trained and equipped units to Afghanistan, rebalance the Corps and posture it for the future, better educate and train Marines for distributed operations and increasingly complex environments, and keep faith with Marines, Sailors, and families. It also summarizes DoD policy from DoD Directive 3000.07: IW is as strategically important as traditional warfare, DoD proficiency for IW should be improved, IW may be conducted independently of or in combination with traditional warfare, and DoD activities should be synchronized with other U.S. Government agencies, foreign security partners, and selected international organizations.",
      "The history section presents IW as dating back to the beginning of war itself, with the recurring theme of adaptation — identifying one's own strengths and an adversary's vulnerabilities. Historical discussion examples in the guide include Lexington and Concord, Francis Marion (the Swamp Fox) in the Revolutionary War, John Singleton Mosby in the Civil War, and Marines in the Dominican Republic 1916-1924, where the guide notes the phrase win the hearts and minds was coined. It also introduces the Small Wars Manual definition of small wars and notes that from 1800 to 1934 Marines landed troops more than 180 times in 37 countries. Annex B provides further historical examples of Marine Corps irregular warfare for group discussion.",
      "Types of IW missions are given as JP 1-02 definitions only: unconventional warfare, foreign internal defense, military information support operations, counterterrorism, and counterinsurgency — with a printed note that some of these are generally conducted by Special Operations Forces, with Marines often in a supporting role. Counterinsurgency is defined as comprehensive civilian and military efforts taken to defeat an insurgency and to address any core grievances, and the guide identifies COIN as the most probable IW mission a corporal will see. Its summary states that successful COIN requires a flexible, adaptive force led by agile, well-informed, culturally astute Marines, and that the primary objective is to foster effective governance by a legitimate government, with the host nation ultimately having to win on its own."
    ],
    "bullets": [
      {
        "text": "A violent struggle among state and non-state actors for legitimacy and influence over the relevant population(s), favoring indirect and asymmetric approaches to erode an adversary's power, influence, and will.",
        "title": "Irregular warfare (JP 1-02)"
      },
      {
        "text": "Comprehensive civilian and military efforts taken to defeat an insurgency and to address any core grievances.",
        "title": "Counterinsurgency (COIN)"
      },
      {
        "text": "Participation by civilian and military agencies of a government in action programs taken by another government or designated organization to free and protect its society from subversion, lawlessness, insurgency, terrorism, and other threats to its security.",
        "title": "Foreign internal defense (FID)"
      },
      {
        "text": "A broad spectrum of military and paramilitary operations, normally of long duration, predominantly conducted through, with, or by indigenous or surrogate forces, as defined in JP 1-02.",
        "title": "Unconventional warfare (UW)"
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2421B (31 May 2012)"
  },
  {
    "id": "cpl-2422a",
    "name": "CPL-WRFG-2422A — Land Navigation",
    "summary": "CPL-WRFG-2422A, 2422A, land navigation, land nav, lensatic compass, azimuth, back azimuth, grid reference, grid coordinates, read right then up, plotting points, protractor, contour lines, marginal information, declination diagram, terrain features, terrain association, dead reckoning. This guide reviews the fundamentals of navigating with a compass and a topographic map: what an azimuth is, how grid references identify a point, how contour lines and marginal information are read, and how terrain features on the ground correspond to their depiction on a map.",
    "who": "Corporals Course students — small-unit leaders responsible for their own compass and map proficiency and for teaching it to their Marines. Approximate completion time 8.5 hours: student guide reading 30 minutes, classroom instruction 4 hours, performance evaluation 4 hours.",
    "body": [
      "Learning outcome: explain concepts related to offensive and defensive fundamentals through tactical scenarios. Educational objective: execute land navigation. The instructional components are using a compass, using a map, plotting points on a map, and executing land navigation, including terrain association and day land navigation, with night land navigation if the cadre has the resources.",
      "The lensatic compass is described as the most common and simplest instrument for measuring direction, and it provides an azimuth. An azimuth is defined in Annex A as a horizontal angle measured clockwise from a north base line, which may be true north, magnetic north, or grid north; a back azimuth is the opposite direction of an azimuth. The guide covers the compass's parts and their functions, inspection as a delicate instrument, simple maintenance, and the concept that metal objects and electrical sources can affect compass performance.",
      "All military maps in the guide are topographic — they show elevation bands called contours as well as instructions for reading the map. Contour lines are imaginary lines on the ground joining points at the same elevation, in three types: index, intermediate, and supplementary. Marginal information is the instruction placed around the outer edge of the map, including the sheet name and number, series name and number, scale, edition number, index to boundaries, adjoining sheets diagram, elevation guide, declination diagram, bar scales, contour interval note, and legend. The declination diagram shows the angular relationships of true north, grid north, and magnetic north.",
      "Grid lines form a system of squares on the map. The basic map-reading rule is 'read right then up': read right on the vertical grid lines, then up on the horizontal grid lines, and the coordinates of a grid square come from the lines forming its lower left-hand corner. A four-digit grid coordinate locates a point within a 1,000-meter grid square, a six-digit coordinate locates it within 100 meters, and an eight-digit coordinate within 10 meters; the guide notes that accurately determined six-digit coordinates should meet most land navigation needs.",
      "The guide names the common terrain features a navigator must recognize and associate between ground and map — hill, ridge, saddle, finger (spur), draw, valley, cuts and fills, depression, and cliff — interpreted using contour lines and the SOSES approach (shape, orientation, size, elevation, and slope). At the concept level it also introduces steering marks, terrain association, and dead reckoning — navigating using only pace counts and azimuths when terrain association cannot be used — and notes that a combination of the two is normally used rather than relying on either alone."
    ],
    "bullets": [
      {
        "title": "Azimuth",
        "text": "A horizontal angle measured clockwise from a north base line — true north, magnetic north, or grid north."
      },
      {
        "title": "Grid rule",
        "text": "Read right then up: vertical grid reading first, then the horizontal reading."
      },
      {
        "title": "Contour lines",
        "text": "Imaginary lines joining points at the same elevation; index, intermediate, and supplementary types."
      },
      {
        "title": "Terrain features named",
        "text": "Hill, ridge, saddle, finger/spur, draw, valley, cuts and fills, depression, and cliff."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2422A (31 May 2012)"
  },
  {
    "id": "cpl-2422b",
    "name": "CPL-WRFG-2422B — Tactical Communication",
    "summary": "CPL-WRFG-2422B, 2422B, tactical communication, tactical comms, single-channel radio, SCR, radio principles, radio link, ground wave, sky wave, HF VHF UHF bands, prowords, phonetic spelling, I spell, call signs, transmission format, radio check, SALUTE report. This guide explains at the fundamentals level how a radio link works, what single-channel radio contributes to a MAGTF, why radio discipline and standard voice procedure matter, and the standard meanings of common prowords and call signs.",
    "who": "Corporals Course students — fire team leaders who must know how to both operate and communicate using a radio. Approximate completion time 3.5 hours: pre-reading of student guide 1 hour, classroom instruction 1 hour, practical application 1.5 hours, practicing transmitting a SALUTE report in breakout groups.",
    "body": [
      "Learning outcome: explain concepts related to offensive and defensive fundamentals through tactical scenarios. Educational objective: conduct tactical communications. The instructional components are explaining the theory of how a radio works, identifying common radio platforms in use by the Marine Corps, troubleshooting a Marine Corps tactical radio, applying voice radio procedures and transmission format, and identifying characteristics and capabilities of a Marine Corps tactical radio. The introduction frames communications systems as supporting the commander and staff by facilitating information flow, shared situational awareness, informed decision-making, and rapid dissemination of decisions.",
      "A radio link — the equipment for communication between two stations and the path the signal follows through the air — consists of seven components: the transmitter, power supply, transmission lines, transmitting antenna, propagation path, receiving antenna, and receiver. Propagation is the method by which waves travel through a medium or transmission path, and radio waves travel by two principal paths: ground wave, directly from transmitter to receiver, and sky wave, which travels up to the ionosphere and is refracted back to Earth. Frequency is the number of complete cycles per second, measured in hertz, and radio frequencies are grouped into bands; Marine Corps single-channel radios use the HF, VHF, and UHF bands. The guide also defines the three radio modes: simplex, half duplex, and full duplex.",
      "The Single-channel Radio (SCR) is presented as the principal means of communications support for MAGTF maneuver units: easy to operate, with networks easily established, rapidly reconfigured, and maintained on the move, providing secure voice communications and supporting limited data exchange. The guide discusses at the concept level why antennas matter, how terrain, environment, and power affect range, sources of natural and man-made radio interference, and how desert, jungle, cold weather, mountainous, and urban environments each affect radio operations.",
      "Voice procedure rests on radio discipline and authorized procedures as the primary measures of transmission security. Call signs are any combination of characters that identify a unit, are assigned by a higher authority, and are designed so the enemy cannot readily identify a friendly unit. Every transmission follows a four-part format concept: the call sign of the station called, your call sign, the text of the message, and the ending — 'over' or 'out,' never both. Two common transmissions introduced are the radio check and the SALUTE report (size, activity, location, unit, time, and equipment).",
      "Procedure words (prowords) are words or phrases assigned specific meanings to facilitate communication in a condensed standard form. The guide's annexes identify, at the platform level only, the multiband and manpack/hand-held radio families covered in the course, and its appendices collect operating hints, acronyms, and definitions."
    ],
    "bullets": [
      {
        "title": "Proword: Over",
        "text": "End of a transmission to you and a reply is required."
      },
      {
        "title": "Proword: Out",
        "text": "End of a transmission to you and a reply is not required; 'over' and 'out' are never used together."
      },
      {
        "title": "Proword: Roger",
        "text": "I have received your last transmission satisfactorily."
      },
      {
        "title": "Proword: Say again / I say again",
        "text": "Used to request or provide a repeat of all or part of a transmission; the guide stresses 'repeat' is not used in place of 'say again.'"
      },
      {
        "title": "Proword: I spell",
        "text": "I shall spell the next word phonetically — the phonetic alphabet is used to reduce the chance of error on difficult words, code groups, and single letters."
      },
      {
        "title": "Proword: Read back / Correct / Wrong",
        "text": "Read back asks for a transmission to be repeated back exactly as received; correct and wrong answer a read back."
      },
      {
        "title": "Radio link",
        "text": "Transmitter, power supply, transmission lines, transmitting antenna, propagation path, receiving antenna, and receiver."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2422B (31 May 2012)"
  },
  {
    "id": "cpl-2422c",
    "name": "CPL-WRFG-2422C — Operations I",
    "summary": "CPL-WRFG-2422C, 2422C, Operations I, rifle squad organization, fire team, squad formations, hand-and-arm signals, patrols, reconnaissance patrol, combat patrol, security patrol, immediate actions, fire commands, patrol reports, SALUTE, SITREP, CASREP, SPOTREP. This guide introduces the offensive fundamentals a corporal needs as a fire team leader: how a rifle squad is organized, why formations and standard signals exist, what patrols are for, and how information is reported to the command in standard formats.",
    "who": "Corporals Course students — young leaders who lead a fire team within a patrol. Approximate completion time 8.5 hours including student reading: student guide reading 30 minutes, classroom instruction 4 hours, practical application 4 hours.",
    "body": [
      "Learning outcome: explain concepts related to offensive and defensive fundamentals through tactical scenarios. Educational objective: conduct a security patrol. The instructional components are organizing a rifle squad in preparation for offensive operations, executing squad combat formations, executing hand-and-arm signals, defining the purpose of the two types of patrols, participating in the steps associated with a security patrol, executing immediate actions, and submitting patrol reports.",
      "The mission of the Marine Corps rifle squad is stated as: to locate, close with and destroy the enemy by fire and maneuver, or to repel the enemy's assault by fire and close combat. A rifle squad consists of 13 Marines — a squad leader and three fire teams of four Marines each: team leader, automatic rifleman, assistant automatic rifleman, and rifleman — and the guide outlines each member's responsibilities at the organizational level. Formation choice at fire team and squad level is driven by METT-T (Mission, Enemy, Terrain and weather, Troops and fire support available, Time), and dispersion — maintaining distance between Marines — is identified as a key factor in any formation.",
      "Standard hand-and-arm signals are presented as the common language units use when they have not rehearsed special signals together; special signals are any non-standard methods or devices a unit uses, and all special signals must be rehearsed and understood by each member before use. A patrol is defined as a detachment of troops sent out by a larger unit for the purpose of gathering information or carrying out destructive, harassing, or security missions, ranging in size from fire team to platoon. The two types are reconnaissance patrols, which gather information about the enemy, terrain, and resources and rely on stealth rather than combat strength, and combat patrols, which are fighting patrols assigned missions requiring engagement with the enemy; the guide names raid, ambush, contact, and security patrols as types of combat patrol.",
      "The keys to successful patrolling are listed as detailed planning, productive and realistic rehearsals, thorough reconnaissance, positive control, and all-around security. The six steps for conducting a patrol are given at the concept level: reconnoiter and complete the estimate, complete the plan, prepare the order, issue the order, supervise-inspect-rehearse, and execute the mission. Immediate actions are defined as simple courses of action designed to provide swift and positive small-unit reaction to visual or physical contact with the enemy, requiring minimal signals or commands; the guide introduces the concept categories of immediate-action drills and a framework for reacting to a suspected explosive hazard without treating any single drill as covering every situation.",
      "Reporting exists to give the command the most current information for planning and decision-making, and every message should be accurate, clear, and complete. The guide introduces standard report concepts: the SALUTE enemy spotting report (Size, Activity, Location, Unit, Time, Equipment), the situation report (SITREP), the casualty report (CASREP), the position report (POSREP), and the concept that explosive hazards are reported in a standard multi-line spot report format so the chain of command can request Explosive Ordnance Disposal support. Fire commands are introduced as the squad leader's standard, structured way of directing the unit's fires."
    ],
    "bullets": [
      {
        "title": "Rifle squad",
        "text": "13 Marines: a squad leader and three fire teams of four — team leader, automatic rifleman, assistant automatic rifleman, and rifleman."
      },
      {
        "title": "Patrol",
        "text": "A detachment sent out by a larger unit to gather information or carry out destructive, harassing, or security missions."
      },
      {
        "title": "Two patrol types",
        "text": "Reconnaissance patrols gather information and rely on stealth; combat patrols are fighting patrols that engage the enemy."
      },
      {
        "title": "SALUTE",
        "text": "Size, Activity, Location, Unit, Time, Equipment — the standard format for reporting enemy information."
      },
      {
        "title": "Immediate action",
        "text": "A simple course of action providing swift, positive small-unit reaction to visual or physical contact with the enemy."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2422C (31 May 2012)"
  },
  {
    "id": "cpl-2422d",
    "name": "CPL-WRFG-2422D — Operations II",
    "summary": "CPL-WRFG-2422D, 2422D, Operations II, combat orders, five-paragraph order, SMEAC, BAMCIS, troop leading steps, METT-T, estimate of the situation, OCOKA-W, SALUTE, DRAW-D, HAS, warning order, operation order, fragmentary order, FragO, commander's intent, mission statement, 5 Ws. This guide teaches the nature and structure of combat orders: why orders exist, what makes an order effective, and how the six troop leading steps and the estimate of the situation support a small-unit leader's planning.",
    "who": "Corporals Course students — squad leaders who must be able to copy, write, and issue a mission-type order for their squad, including writing a warning order in the non-collaborative practical application in Annex B. Approximate completion time 6 hours including student reading: preread 30 minutes, classroom instruction 4 hours, practical application 1.5 hours.",
    "body": [
      "Learning outcome: explain the concepts related to offensive and defensive fundamentals through tactical scenarios. Educational objective: execute the six troop leading steps, BAMCIS. The instructional components are identifying the purpose and characteristics of combat orders, identifying BAMCIS, defining the estimate of the situation (METT-T), discussing the composition of an operations order (SMEAC), discussing techniques for issuing combat orders, and identifying the composition of the different types of combat orders.",
      "The essential purpose of the combat order is to convey a mission and a plan to accomplish that mission. All combat orders are derived from the five-paragraph order, which is structured to meet the needs of a small unit leader, is structured for oral presentation, can be used at all levels of command, and is primarily used at the company level and below. Effective combat orders are characterized by clarity, completeness, brevity, recognition of the subordinate leader's prerogative (mission-type orders that do not limit subordinate initiative), use of the affirmative form, avoidance of qualified directives, authoritative expression, and timeliness.",
      "BAMCIS is the six troop leading steps: Begin planning, Arrange for reconnaissance and coordination, Make reconnaissance, Complete the plan, Issue the order, and Supervise. The receipt of the mission triggers the cycle, the steps do not always occur in a specific order and may occur concurrently, supervision is continuous throughout, and reverse planning — starting from the last action for which time is given and working backward — is used to build the timeline. A warning order is often issued at the start of the process so subordinates can begin preparing while the leader plans.",
      "METT-T is the estimate of the situation: Mission analysis, Enemy forces, Terrain and weather, Troops and fire support available, and Time/Space/Logistics. Within it, the guide defines supporting memory aids at the concept level: SALUTE for describing the enemy, DRAW-D for enemy capabilities (Defend, Reinforce, Attack, Withdraw, Delay), HAS for friendly forces (Higher, Adjacent, Supporting), OCOKA-W for the military aspects of terrain and weather, the enemy center of gravity as a strength critical to the enemy, and a critical vulnerability as a gap or weakness which, if exploited, will do the most significant damage to the enemy's resistance.",
      "An operation order consists of an orientation and the five SMEAC paragraphs: Situation, Mission, Execution, Administration and Logistics, and Command and Signal. The mission statement is a clear, concise single sentence expressing the unit's task and purpose through the 5 Ws — who, what, when, where, and why — with the purpose expressed by 'in order to.' Commander's intent is described in terms of purpose, method, and desired end state. The guide distinguishes the types of combat orders by purpose and timing: the warning order as an early 'heads up' planning directive, the operation order as the full five-paragraph order, and the fragmentary order (FragO) as an abbreviated follow-on order conveying only updated or new information. Annex C adds the concept topic of sleep management and counteracting fatigue."
    ],
    "bullets": [
      {
        "title": "BAMCIS",
        "text": "Begin planning, Arrange for reconnaissance, Make reconnaissance, Complete the plan, Issue the order, Supervise."
      },
      {
        "title": "SMEAC",
        "text": "Situation, Mission, Execution, Administration and Logistics, and Command and Signal — the five paragraphs of an operation order, preceded by an orientation."
      },
      {
        "title": "METT-T",
        "text": "Mission, Enemy, Terrain and weather, Troops and fire support available, Time/Space/Logistics."
      },
      {
        "title": "Warning order",
        "text": "A planning directive that describes the situation, allocates forces and resources, establishes command relationships, provides initial planning guidance, and initiates subordinate unit mission planning."
      },
      {
        "title": "Fragmentary order",
        "text": "An abbreviated form of an operations order issued as an operation progresses, containing at a minimum the mission and execution paragraphs plus any changed information."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2422D (23 March 2015)"
  },
  {
    "id": "cpl-2422e",
    "name": "CPL-WRFG-2422E — Operations III",
    "summary": "CPL-WRFG-2422E, 2422E, Operations III, defense, defensive fundamentals, cover, camouflage, concealment, SAFE, security, automatic weapons placement, fields of fire, entrenchment, fire plan sketch, sector of fire, principal direction of fire, PDF, final protective line, FPL, range card. This guide, the third and final operations lesson, teaches defensive fundamentals at the concept level: how cover, camouflage, and concealment differ, how SAFE organizes the tasks of establishing a defense, and what a fire plan sketch and a range card are for.",
    "who": "Corporals Course students — Marines who may be assigned to a unit that must occupy and defend a small outpost. Approximate completion time 7.5 hours including student reading: preread 30 minutes, classroom instruction 4 hours, practical applications 3 hours, composing a fire plan sketch and completing a range card individually in breakout groups.",
    "body": [
      "Learning outcome: explain concepts related to offensive and defensive fundamentals through tactical scenarios. Educational objective: conduct defensive actions. The instructional components are applying the fundamentals of cover, camouflage, and concealment, applying SAFE, composing a fire plan sketch, organizing a fire team for defense, discussing the rifle squad in the defense, and applying range card information to the defense.",
      "The guide distinguishes three related fundamentals. Cover is protection from hostile fire using natural and man-made materials — natural cover includes logs, trees, stumps, ravines, hollows, and slopes, and man-made cover includes fighting positions, vehicles, fortified positions, trenches, walls, rubble, and craters — and cover needs to be concealed using camouflage methods. Camouflage is the use of concealment and disguise to minimize the possibility of detection and/or identification of troops, materials, equipment, and installations. Concealment is anything that hides a Marine, his position, unit, or equipment from enemy observation; the guide stresses that darkness alone does not hide a unit from an enemy with night vision and other detection devices, and that being concealed is not the same as being covered.",
      "Factors that disrupt concealment include using obvious areas, movement, shadows, recognizable shapes, shine, contrasting colors, and poor intervals and dispersion. Discipline in concealment — camouflage, light, noise, and movement discipline enforced by the small-unit leader — is presented as the responsibility of every Marine, since a single undisciplined Marine could cause the entire camouflage to fail.",
      "SAFE is the acronym for the tasks critical to establishing a successful defense: Security posting, Automatic weapons placement, Fields of fire, and Entrenchment. At the concept level, security posting means local security measures that prevent surprise and deny the enemy information; automatic weapons are positioned to cover the most likely avenues of approach and the assigned sector of fire; fields of fire are cleared without disclosing the position by excessive or careless clearing; and entrenchment follows once sectors of fire have been selected, examined, and approved.",
      "A fire plan sketch records how a unit's fires are organized in the defense. Its core elements are the fighting position — a location on the ground from which fire is delivered — the sector of fire, an area required to be covered by an individual, fire unit, or crew-served weapon, bounded by lateral limits and a forward limit, and the Principal Direction of Fire (PDF), a specific direction within the sector of fire given to a flat-trajectory weapon as its primary fire mission. A range card is defined by its purpose: a sketch of the terrain a weapon system has been assigned to cover by fire, containing information that assists in planning and controlling fire and in the rapid detection and engagement of targets, with one copy kept at the gun position and the other passed up so the weapon is incorporated into the higher unit's fire plan sketch."
    ],
    "bullets": [
      {
        "title": "Cover",
        "text": "Protection from hostile fire using natural and man-made materials."
      },
      {
        "title": "Camouflage",
        "text": "The use of concealment and disguise to minimize the possibility of detection and/or identification of troops, materials, equipment, and installations."
      },
      {
        "title": "Concealment",
        "text": "Anything that hides a Marine, his position, unit, or equipment from enemy observation."
      },
      {
        "title": "SAFE",
        "text": "Security posting, Automatic weapons placement, Fields of fire, Entrenchment — the tasks critical to establishing a successful defense."
      },
      {
        "title": "Sector of fire",
        "text": "An area required to be covered by an individual, a fire unit, or a crew-served weapon, enclosed by two lateral limits and a forward limit."
      },
      {
        "title": "Range card",
        "text": "A sketch of the terrain a weapon system is assigned to cover by fire, used to plan and control fire and to rapidly detect and engage targets."
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2422E (31 May 2012)"
  },
  {
    "id": "cpl-2423a",
    "name": "CPL-WRFG-2423A — Introduction to Marine Corps Organization and the MAGTF",
    "summary": "CPL-WRFG-2423A, 2423A, Marine Corps Organization, MAGTF, Marine Air-Ground Task Force, CE GCE ACE LCE, command element, ground combat element, aviation combat element, logistics combat element, MEF, MEB, MEU, SPMAGTF, six functions of Marine aviation, six functions of tactical logistics, DoD chain of command, Headquarters Marine Corps, operating forces, supporting establishment, Marine Corps Forces Reserve, MARSOC, MARFORCYBER. An introduction to how the Marine Corps is organized, its mission and functions, and the structure and four types of MAGTFs.",
    "who": "Corporals Course students — approximate completion time 1.5 hours: 30 minutes student guide reading and 1 hour classroom instruction.",
    "body": [
      "Learning outcome: Define the roles and functions of the different elements of the MAGTF during Marine Corps operations. The educational objective is to discuss the Marine Corps organizational structure (MAGTF). Instructional components are to discuss the Marine Corps mission, discuss the seven functions of the Marine Corps as listed in the guide's student reading from DoD Directive 5100.01, define the Department of Defense chain of command, identify the Marine Corps organization and structure, and identify the elements of the Marine Air-Ground Task Force (MAGTF).",
      "The guide states the DoD mission is to provide the military forces needed to deter war and to protect the security of the country, and describes the Marine Corps as trained, organized, and equipped for offensive amphibious employment and as a force in readiness, historically characterized by the phrase The First to Fight. There are two parallel DoD chains of command: the operational chain runs from the President, through the Secretary of Defense, directly to the commanders of combatant commands, while the service chain runs from the President, through the Secretary of Defense and the Secretary of the Navy, to the Commandant of the Marine Corps, and is tasked with manning, training, and equipping forces. The Commandant is responsible for the readiness of the Marine Corps, including administration, discipline, internal organization, training, requirements, and efficiency.",
      "The organization of the Marine Corps consists of Headquarters, U.S. Marine Corps; the Marine Corps operating forces; the supporting establishment; and Marine Corps Forces Reserve. Operating forces include Marine Corps forces normally task-organized as MAGTFs and assigned to combatant commanders, security forces, and special activity forces. The supporting establishment assists in training, sustainment, equipping, and embarkation of deploying forces and includes bases and air stations and training installations. Marine Corps Forces Reserve provides trained units and qualified individuals for active duty in time of war or national emergency and consists of the Ready Reserve (including the Selected Marine Corps Reserve and the Individual Ready Reserve), the Retired Reserve, and the Standby Reserve.",
      "A MAGTF is a balanced, air-ground combined arms formation under a single commander, task-organized for operations with no standard structure, and is the principal organization for Marine Corps missions across all ranges of military operations. All MAGTFs consist of four core elements: a Command Element (CE), the MAGTF headquarters providing command and control; a Ground Combat Element (GCE), which task-organizes to conduct ground operations and is the only MAGTF element that can seize and occupy terrain; an Aviation Combat Element (ACE), which task-organizes to conduct air operations and performs some or all of the six functions of Marine aviation — antiair warfare, assault support, offensive air support, air reconnaissance, electronic warfare, and control of aircraft and missiles; and a Logistics Combat Element (LCE), which provides the six functions of tactical logistics — supply, maintenance, transportation, health services, general engineering, and other services. The MAGTF is modular and tailorable, and a key feature is its expandability.",
      "The four types of MAGTFs are the Marine Expeditionary Force (MEF), the principal warfighting organization, with a division, aircraft wing, and logistics group and approximately 40,000 Marines and sailors for the largest standing MEFs (I, II, and III MEF); the Marine Expeditionary Brigade (MEB), a mid-sized MAGTF of approximately 16,000, described as the smallest MAGTF capable of performing all six functions of Marine aviation; the Marine Expeditionary Unit (MEU), embarked aboard Navy Amphibious Ready Groups to provide forward naval presence and immediate crisis response, built around a battalion landing team, a composite squadron, and a combat logistics battalion; and the Special Purpose MAGTF (SPMAGTF), formed for a particular mission when a MEU or other unit is inappropriate or unavailable, normally no larger than a MEU. The guide also introduces MARSOC, established February 2006 as the Marine Corps component of USSOCOM, and MARFORCYBER, established October 2010, with a section on cyber security awareness concepts and personal protective guidelines."
    ],
    "bullets": [
      {
        "text": "Command Element (CE), Ground Combat Element (GCE), Aviation Combat Element (ACE), and Logistics Combat Element (LCE) — present in every MAGTF.",
        "title": "MAGTF elements"
      },
      {
        "text": "Marine Expeditionary Force (MEF), Marine Expeditionary Brigade (MEB), Marine Expeditionary Unit (MEU), and Special Purpose Marine Air-Ground Task Force (SPMAGTF).",
        "title": "Four types of MAGTF"
      },
      {
        "text": "Antiair warfare, assault support, offensive air support, air reconnaissance, electronic warfare, and control of aircraft and missiles.",
        "title": "Six functions of Marine aviation"
      },
      {
        "text": "Supply, maintenance, transportation, health services, general engineering, and other services.",
        "title": "Six functions of tactical logistics"
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2423A (31 May 2012)"
  },
  {
    "id": "cpl-2424a",
    "name": "CPL-WRFG-2424A — Joint Operations",
    "summary": "CPL-WRFG-2424A, 2424A, Joint Operations, joint, National Security Act of 1947, Goldwater-Nichols Act 1986, Joint Chiefs of Staff, CJCS, unified combatant commands, COCOM, USAFRICOM USCENTCOM USEUCOM USPACOM USNORTHCOM USSOUTHCOM USSOCOM USSTRATCOM USTRANSCOM, roles and functions of the services, Army Navy Marine Corps Air Force, homeland defense, civil support. An introduction to joint operations: its background, the Joint Chiefs of Staff, the combatant commands, what each service does, and the military roles in homeland defense and civil support.",
    "who": "Corporals Course students — approximate completion time 1.5 hours: 30 minutes pre-read of the student guide and 1 hour classroom instruction.",
    "body": [
      "Learning outcome: Define the roles and functions of the military services in joint operations. The educational objective is to describe the background of joint operations. Instructional components are to identify the background of joint operations, identify the Joint Chiefs of Staff, describe the primary roles and functions of the services, and describe the military's role in homeland defense and civil support.",
      "Background: Despite the successes of the individual services in World War II, the U.S. military recognized the need to more closely unify its command structure. The National Security Act of 1947 created, among other things, the Joint Chiefs of Staff and several standing unified and specified commands. After four decades characterized by heavy service infighting, the Goldwater-Nichols Department of Defense Reorganization Act of 1986 established the framework for modern Defense Department operations: the Chairman of the Joint Chiefs of Staff became the principal military advisor to the President, the Secretary of Defense, and the National Security Council; forces were assigned to the Unified Combatant Commands for employment; and service chiefs retained responsibility to train, organize, and equip their services but possess no operational command of those forces.",
      "The Joint Chiefs of Staff consists of the Chairman (CJCS), the senior-ranking member of the Armed Forces who advises the President, the Secretary of Defense, and the National Security Council and presents the range of opinions received; the Vice Chairman (VCJCS), the second-ranking member, who performs duties prescribed by the CJCS and replaces the CJCS in his absence or disability; and the chiefs of each major branch — Chief of Staff of the U.S. Army, Chief of Naval Operations, Chief of Staff of the U.S. Air Force, and Commandant of the Marine Corps — each serving four-year terms as listed in the guide. Responsibility for conducting military operations goes from the President to the Secretary of Defense directly to the combatant commands. The guide lists 10 combatant commands: six geographic — USAFRICOM, USCENTCOM, USEUCOM, USPACOM, USNORTHCOM, and USSOUTHCOM — and the remaining functionally organized commands, listed as USSOCOM, USSTRATCOM, and USTRANSCOM.",
      "Primary roles and functions of the services: the Army, rooted in the Continental Army of 1775 and the largest branch, is responsible for land-based operations and organizing, training, and equipping for prompt and sustained combat on land. The Navy, tracing its origins to the Continental Navy of 1775, is responsible for conducting naval operations and maintaining, training, and equipping combat-ready naval forces capable of winning wars, deterring aggression, and maintaining freedom of the seas. The Marine Corps, founded in 1775, serves as an amphibious and expeditionary combined-arms task force-in-readiness; its three primary areas of responsibility are the seizure or defense of advanced naval bases and other land operations to support naval campaigns, the development of tactics, techniques, and equipment used by amphibious landing forces, and other duties as the President may direct. The Air Force, officially separated from the Army in 1947, is the air and space branch, with responsibilities including air and space superiority, global attack, rapid global mobility, precision engagement, agile combat support, and information superiority. The guide also notes seven uniformed services in total, with the Coast Guard under the Department of Homeland Security in peacetime and the Department of the Navy in wartime.",
      "Homeland defense and civil support: DoD contributes to the Department of Homeland Security by conducting homeland defense operations overseas and in the approaches to the United States, and by providing civil support in disasters, declared emergencies, designated law enforcement situations, and other situations. In homeland defense missions DoD is the lead federal agency, and the purpose is to protect against and mitigate the impact of incursions or attacks on sovereign territory, the domestic population, and defense-critical infrastructure. Civil support is the overarching term for DoD support to civilian authorities, divided into domestic emergencies, designated law enforcement support, and other activities; for civil support missions DoD supports the lead federal agency, support is contingent on request by the appropriate authority and approval by the Secretary of Defense, and requests may occur under Stafford Act or non-Stafford Act conditions."
    ],
    "bullets": [
      {
        "text": "Made the CJCS principal military advisor to the President, the Secretary of Defense, and the National Security Council; assigned forces to the Unified Combatant Commands for employment; service chiefs train, organize, and equip but hold no operational command.",
        "title": "Goldwater-Nichols Act 1986"
      },
      {
        "text": "U.S. Africa Command, U.S. Central Command, U.S. European Command, U.S. Pacific Command, U.S. Northern Command, and U.S. Southern Command.",
        "title": "Geographic combatant commands listed"
      },
      {
        "text": "U.S. Special Operations Command, U.S. Strategic Command, and U.S. Transportation Command.",
        "title": "Functional combatant commands listed"
      },
      {
        "text": "For homeland defense missions DoD is the lead federal agency; for civil support missions DoD plays a supporting role to the lead federal agency.",
        "title": "Homeland defense vs. civil support"
      }
    ],
    "flags": [],
    "links": [],
    "source": "USMC Enlisted PME Corporals Course student guide CPL-WRFG-2424A (4 May 2015)"
  }
];

/** The course's three student workbooks, added Dec 5, 2026 when
 * Christian supplied their PDFs. Each is the worksheet companion to
 * one of the guides above — it carries no study notes of its own to
 * speak of; its entry exists so the workbook itself sits in the
 * tile, searchable, with the same digital-study-book reader and
 * original-PDF save as every guide (guideFiles.ts). */
export const CPL_WORKBOOK_ENTRIES: PackEntry[] = [
  {
    id: "cpl-wb-2401c",
    name: "Workbook 1 — CPL-LDR-2401C Career Progression, Student Workbook",
    summary:
      "Workbook 1, student workbook, CPL-LDR-2401C workbook, career progression workbook, Mission and Goals Form, Honor Courage Commitment assessment, HCC assessment, mentoring worksheet, NAVMC 1500.58. The student workbook for the Career Progression lesson: the fill-in worksheets a corporal works during CPL-LDR-2401C — the mentoring Mission and Goals Form and the Honor, Courage, Commitment (HCC) Assessment. It companions the Career Progression study entry above; this entry is the workbook itself, page for page.",
    who: "Corporals Course students working the Career Progression lesson (CPL-LDR-2401C) — the workbook is completed as part of that lesson's mentoring and counseling work.",
    body: [
      "The cover reads: Career Progression, Student Workbook — United States Marine Corps, Enlisted Professional Military Education, Corporals Course, CPL LDR 2401C, 31 May 2012. It is the worksheet half of the Career Progression lesson, the companion to the CPL-LDR-2401C student guide in this tile.",
      "Annex A is the Mission and Goals Form (reprinted from NAVMC DIR 1500.58, pg. 66): paragraph 1, Situation (mentor's and mentee's names, RUC/UIC, unit address); paragraph 2, Mission (the unit mission and the mentee's critical role in support of it); paragraph 3, Execution — goals stated as 3–4 specific, measurable, attainable, realistic, time-bound goals across professional, personal, and combat skills/readiness, with the tasks (action steps and deadlines) that accomplish them. Annex B is the Honor, Courage, Commitment (HCC) Assessment, the lesson's self-assessment worksheet against the three Core Values.",
      "Read it here in the study book reader or save the original PDF from this entry — the reader remembers where you left off.",
    ],
    bullets: [],
    flags: [],
    links: [],
    source: "USMC Enlisted PME Corporals Course student workbook for CPL-LDR-2401C (31 May 2012)",
  },
  {
    id: "cpl-wb-2421a",
    name: "Workbook 2 — CPL-WRFG-2421A Introduction to Warfighting, Student Workbook",
    summary:
      "Workbook 2, student workbook, CPL-WRFG-2421A workbook, introduction to warfighting workbook, Nature of War worksheet, MCDP 1 worksheet, friction worksheet, guided discussion questions, Von Schell. The student workbook for the Introduction to Warfighting lesson: its Annex A is “The Nature of War” Worksheet — the pre-class guided-discussion questions on MCDP 1, Warfighting, chapter 1. It companions the Introduction to Warfighting study entry above; this entry is the workbook itself, page for page.",
    who: "Corporals Course students preparing the Introduction to Warfighting lesson (CPL-WRFG-2421A) — the worksheet is completed before class, from the assigned reading, and discussed in class.",
    body: [
      "The cover reads: Introduction to Warfighting, Student Workbook — United States Marine Corps, Enlisted Professional Military Education, Corporals Course, CPL-WRFG-2421A, 31 May 2012. It is the worksheet half of the Warfighting lesson, the companion to the CPL-WRFG-2421A student guide in this tile.",
      "Its Annex A is “The Nature of War” Worksheet. The workbook's own framing: “War is about killing… Boiled down to its bare essentials, the nature of war, supported by thousands of years of history, is one of death and destruction,” and “as corporals, leaders of Marines, you must learn to thrive in this dynamic battlefield.” Before class the student reads both excerpts in the student guide (MCDP 1, Warfighting, chapter 1, and Von Schell) and answers the worksheet's questions to the best of his ability — the definition of war, why MCDP 1 defines it, friction and whether it can be eliminated, uncertainty, fluidity, disorder, complexity, the human dimension, violence and danger, the interaction of the physical, moral, and mental forces, the evolution of war, and whether war is art or science — then takes additional notes as each question is discussed in class.",
      "Read it here in the study book reader or save the original PDF from this entry — the reader remembers where you left off.",
    ],
    bullets: [],
    flags: [],
    links: [],
    source: "USMC Enlisted PME Corporals Course student workbook for CPL-WRFG-2421A (31 May 2012)",
  },
  {
    id: "cpl-wb-2442b",
    name: "Workbook 3 — CPL-ADMN-2442B The Promotion System, Student Workbook (Evaluation Book)",
    summary:
      "Workbook 3, student workbook, CPL-ADMN-2442B workbook, promotion system workbook, evaluation book, PES score worksheet, composite score worksheet, PES calculation homework, Patterson scenario. The student workbook — styled the Evaluation Book — for The Promotion System lesson: the graded homework of PES-score scenarios and a composite score worksheet that a corporal completes on his own after the lesson. It companions The Promotion System study entry above; this entry is the workbook itself, page for page.",
    who: "Corporals Course students in The Promotion System lesson (CPL-ADMN-2442B) — the evaluation book is the lesson's homework assignment, completed individually and turned in on the instructor's due date.",
    body: [
      "The cover reads: The Promotion System, Student Workbook — United States Marine Corps, College of Enlisted Military Education, Corporals Course, CPL-ADMN-2442B, 1 July 2021; inside, the book is styled the Evaluation Book. It is the assignment half of the Promotion System lesson, the companion to the CPL-ADMN-2442B student guide in this tile.",
      "The book's own instructions: immediately following the lecture and in-class practical application, the instructor distributes the evaluation book and sets the due date. Students read each scenario, answer the associated questions, and complete a composite score worksheet — on their own: “Collaboration is not permitted.” Students may use their student guides, associated annexes, and their own notes. The instructor reviews the turned-in assignment, annotates corrections, and returns it within three training days with remediation as necessary. Scenario #1 asks for Lance Corporal Patterson's PES score for June 2021.",
      "Read it here in the study book reader or save the original PDF from this entry — the reader remembers where you left off.",
    ],
    bullets: [],
    flags: [],
    links: [],
    source: "USMC College of Enlisted Military Education Corporals Course student workbook (Evaluation Book) for CPL-ADMN-2442B (1 July 2021)",
  },
];

export const CPL_COURSE_TILE: PackTile = {
  key: "cplcourse",
  label: "Marine Corps — Corporals Course Study Library",
  tileSub:
    "The course's own student guides, one study entry each · leadership, traditions, career, stress control, combat conditioning, operational culture, communication, social media, the promotion system and JEPES, warfighting, organization, joint operations · plus the NCO Creed · plus the course's three student workbooks · every guide and workbook opens in the study book reader · plus the EPME4000 study pack: 411 flashcards and 411 study questions built from the same guides",
  studyPack: true,
  intro:
    "The Corporals Course (EPME4000's resident half) teaches from a shelf of official student guides, one per lesson. This tile turns all nineteen of them into study entries — each keyed by its printed guide code, carrying the lesson's learning outcome, its section structure, and faithful study notes in the guide's own language, so a corporal can review the material the way the course teaches it. The set is complete: leadership, traditions, career progression, stress control, combat conditioning, operational culture, professional communication, social media, JEPES and the promotion system, and the warfighting, organization, and joint operations lessons are all here, built from the guides themselves. The NCO Creed leads the tile — the course carries it, and every corporal is expected to know it. After the guides sit the course's three student workbooks — Career Progression, Introduction to Warfighting, and The Promotion System's evaluation book. Every guide and workbook in this tile is also a digital study book: tap Read on any entry to flip through the book's own pages in the reader — it remembers where you left off — or tap Save the PDF to keep the original file. At the top of the tile sits the EPME4000 study pack: 411 flashcards (the full course, or one deck per guide) with Know / Still-learning marks that stay on your device, and the same 411 items as study questions, one chapter per guide under its learning outcome — all of it built from these guides' own text, so the material itself can be drilled.",
  entries: [NCO_CREED_ENTRY, ...CPL_GUIDE_ENTRIES, ...CPL_WORKBOOK_ENTRIES],
};

/** Match-only search keywords per entry (the search index's
 * keywords-hit pattern): the terms a Marine types that live past
 * the 220-character summary clip. */
export const CPL_SEARCH_KEYWORDS: Record<string, string> = {
  "cpl-nco-creed":
    "nco creed noncommissioned officer creed backbone of the marine corps bloodstripe corporals creed i am the backbone",
  "cpl-2401a":
    "cpl-ldr-2401a 2401a foundation of marine corps leadership mcwp 6-11 leading marines ethos warrior ethos core values honor courage commitment leadership traits decentralized leadership ooda loop leadership styles",
  "cpl-2401b":
    "cpl-ldr-2401b 2401b keeper of traditions traditions customs courtesies blood stripe leathernecks devil dogs marine corps birthday montford point marines women marines opha mae johnson nco sword sword manual guidon manual mess night warrior night mr vice madam vice fining order of toasts drill and ceremonies mco p5060.20 first on foot",
  "cpl-2401c":
    "cpl-ldr-2401c 2401c career progression mos roadmap tecomo 1500.1 mentoring program mcmp mco 1500.58 counseling navmc 2795 proficiency conduct markings smart goals mission and goals form hcc assessment",
  "cpl-2401e":
    "cpl-ldr-2401e 2401e philosophy of combat conditioning combat conditioning program ccp mco 6100.13 mcrp 3-02a combat readiness cci cptr semper fit sports nutrition myplate choosemyplate injury prevention overtraining doms warm-up cool-down metl",
  "cpl-2401f":
    "cpl-ldr-2401f 2401f operational culture five dimensions physical environment economy social structure political structure belief systems rclf regional culture language familiarization salmoni holmes-eber combined action program cap maradmin 619/12 culture",
  "cpl-2461a":
    "cpl-comm-2461a 2461a introduction to professional communication focus principles mind mapping outline format attention gainer credibility statement relevancy statement speaker notes verbal nonverbal communication eye contact tongue and quill afh 33-337 presentation public speaking",
  "cpl-2442a":
    "cpl-admn-2442a 2442a junior enlisted performance evaluation system jepes pes score performance evaluation system command input mental agility physical toughness warfighting component cutting score mco 1616.1 mro marine reported on select grade not rec command input marks",
  "cpl-2442b":
    "cpl-admn-2442b 2442b promotion system jepes pes score cutting score meritorious promotion regular promotion tig tis time in grade time in service mco p1400.32 marcorpromman mmpr-2 promotion restricted status bcp map plc meop psep rpap mecep",
  "cpl-2401d":
    "cpl-ldr-2401d 2401d combat and operational stress control cosc stress continuum oscar combat stress operational stress green yellow orange red zones",
  "cpl-2462a":
    "cpl-comm-2462a 2462a interact with social media gary stein dod directive 1344.10 dod instruction 1325.06 ucmj article 88 article 89 article 91 article 92 article 134 opsec social media",
  "cpl-2421a":
    "cpl-wrfg-2421a 2421a introduction to warfighting nature of war mcdp 1 friction fog of war uncertainty fluidity disorder complexity human dimension clausewitz von schell",
  "cpl-2421b":
    "cpl-wrfg-2421b 2421b irregular warfare insurgency counterinsurgency coin jp 1-02 legitimacy influence population small wars manual unconventional warfare foreign internal defense",
  "cpl-2422a":
    "cpl-wrfg-2422a 2422a land navigation grid reference azimuth declination map compass mgrs terrain association",
  "cpl-2422b":
    "cpl-wrfg-2422b 2422b tactical communication phonetic alphabet prowords radio communication comms card",
  "cpl-2422c":
    "cpl-wrfg-2422c 2422c operations i rifle squad offensive operations patrols salute report hand and arm signals fire commands patrol reports",
  "cpl-2422d":
    "cpl-wrfg-2422d 2422d operations ii combat orders bamcis mett-t mett-tc metttc five paragraph order operation order warning order troop leading steps estimate of the situation",
  "cpl-2422e":
    "cpl-wrfg-2422e 2422e operations iii defense cover camouflage concealment range card fire plan sketch safe fire team in the defense squad in the defense",
  "cpl-2423a":
    "cpl-wrfg-2423a 2423a marine corps organization magtf marine air-ground task force mef meb meu spmagtf command element ground combat element aviation combat element logistics combat element",
  "cpl-2424a":
    "cpl-wrfg-2424a 2424a joint operations goldwater-nichols joint chiefs of staff combatant commands cocom homeland defense civil support",
  "cpl-wb-2401c":
    "workbook 1 student workbook cpl-ldr-2401c career progression workbook mission and goals form hcc assessment honor courage commitment assessment mentoring worksheet navmc 1500.58 read the workbook save the pdf study book reader",
  "cpl-wb-2421a":
    "workbook 2 student workbook cpl-wrfg-2421a introduction to warfighting workbook nature of war worksheet mcdp 1 worksheet friction guided discussion von schell read the workbook save the pdf study book reader",
  "cpl-wb-2442b":
    "workbook 3 student workbook cpl-admn-2442b promotion system workbook evaluation book pes score worksheet composite score worksheet pes calculation homework patterson read the workbook save the pdf study book reader",
};
