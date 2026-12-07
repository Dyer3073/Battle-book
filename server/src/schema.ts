// Drizzle schema for the Battle Book prototype.
//
// Reference content (the MOS library entries and fieldcraft guides) is
// static, editorial data shipped in the client bundle — it is not user
// data and does not belong in tables. Everything below is state the
// member creates or the news refresh writes.

import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Single-member profile created by onboarding. Identity is a simulated
// demo login and the MOS is self-reported; the labels live in the row so
// the UI can never present them as verified.
export const profiles = sqliteTable("profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  displayName: text("display_name").notNull().default(""),
  branch: text("branch").notNull().default(""),
  component: text("component").notNull().default(""),
  status: text("status").notNull().default(""),
  mosCode: text("mos_code").notNull().default(""),
  rank: text("rank").notNull().default(""),
  goals: text("goals").notNull().default(""),
  // Optional member-entered home state (full state name as listed in the
  // State Benefits Finder, "" when unset). Drives only display wiring:
  // the finder's HOME map marker, its "Your state" shortcut, and the
  // Home state card link. Never inferred from branch, job, or location.
  homeState: text("home_state").notNull().default(""),
  // My Installation: the member's installation, stored as the
  // MilitaryINSTALLATIONS directory's own slug + display name, taken
  // from the directory's own installation list (slugs are data, not
  // formulas — "fort-hood" not Cavazos, "buckley-afb" for Buckley SFB).
  // "" when unset. For a spouse profile this is the family's
  // installation. Drives only routing: the My Installation page builds
  // the installation's official links from the slug; no installation
  // facts (hours, phones, buildings) are ever stored.
  installationSlug: text("installation_slug").notNull().default(""),
  installationName: text("installation_name").notNull().default(""),
  // Branch theming preference (Branch & Job Theming): "branch" themes
  // the app's accent palette from this profile's branch; "olive" is the
  // member's revert to the default olive theme. Per profile, persists,
  // and never changes body text, background, or layout — accents only.
  // Existing rows default to "branch".
  themeMode: text("theme_mode", { enum: ["branch", "olive"] }).notNull().default("branch"),
  // Member track: "member" (serving / former, the simulated-ID.me path),
  // "future" (the Joining front door — "I'm thinking about joining"), or
  // "spouse" (the Spouse door — "I'm a military spouse/partner").
  // Future and spouse profiles never went through the ID.me step; future
  // profiles are badged FUTURE MEMBER — NOT VERIFIED and spouse profiles
  // MILITARY SPOUSE everywhere, both self-reported. Existing rows
  // default to "member".
  track: text("track", { enum: ["member", "future", "spouse"] }).notNull().default("member"),
  // Spouse-track onboarding only: the spouse's family status — "Spouse
  // of a serving member", "Spouse of a veteran", "Dual-military
  // spouse", or "Surviving spouse of a deceased service member or
  // veteran". "" for member and future profiles. For a spouse profile,
  // `branch` holds their service member's branch.
  familyStatus: text("family_status").notNull().default(""),
  // Future-member onboarding only: which path they are considering —
  // "Enlisted", "Officer", or "Not sure". "" for member profiles.
  pathInterest: text("path_interest").notNull().default(""),
  // Future-member onboarding only: optional target date (YYYY-MM-DD,
  // "" when unset) — a ship date or class date they are aiming at.
  // Carried onto the profile when a future member converts to serving.
  targetDate: text("target_date").notNull().default(""),
  // Optional member-entered dates (YYYY-MM-DD, "" when unset) that drive
  // the Deadlines & Countdowns view. Stored only in this profile row;
  // never sent anywhere.
  easDate: text("eas_date").notNull().default(""),
  itfDate: text("itf_date").notNull().default(""),
  idCardExpiry: text("id_card_expiry").notNull().default(""),
  // Household scope (Red-Team Round 2, F-1): the branch of a partner
  // who also serves, when the member sets one (one of the six
  // canonical branches, "" when none). Drives only the SHOWING
  // household scope, search badging, and the For You partner door —
  // never a lock, never what the server serves.
  partnerBranch: text("partner_branch").notNull().default(""),
  // Spouse track only (F-1): a serving spouse's OWN branch, when they
  // say "I also serve" on the spouse profile. "" means the spouse
  // does not serve and H-3 applies unchanged (the spouse profile's
  // branch IS the member's branch). When set, it is the spouse's own
  // branch for scope, badging, and ordering — their own branch is
  // never "Other branch" on their own phone.
  spouseOwnBranch: text("spouse_own_branch").notNull().default(""),
  // Family Care Plan clocks (F-9): member-entered dates only.
  // fcpReviewDate is the review date the member (or their command)
  // set; fcpLastValidated is when the plan was last validated, from
  // which the app may SUGGEST a review date only for the branches
  // whose published annual clock was verified in gap-fills-2
  // (Navy / Marine Corps / Air Force). partnerReturnDate is a free
  // member-entered date with no rules attached.
  fcpReviewDate: text("fcp_review_date").notNull().default(""),
  fcpLastValidated: text("fcp_last_validated").notNull().default(""),
  partnerReturnDate: text("partner_return_date").notNull().default(""),
  onboarded: integer("onboarded").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Member contributions. Nothing is public until a reviewer approves it
// from the Review Queue.
export const contributions = sqliteTable("contributions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  targetType: text("target_type", { enum: ["mos", "guide"] }).notNull(),
  targetId: text("target_id").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  kind: text("kind", { enum: ["OFFICIAL", "FIELD_NOTE"] }).notNull(),
  sourceUrl: text("source_url").notNull().default(""),
  status: text("status", { enum: ["pending", "approved", "rejected", "returned"] })
    .notNull()
    .default("pending"),
  // Creator Portal additions (spec §9): the submitter snapshot, taken
  // the way feedback snapshots its profile, so the approval detail
  // reads correctly after profile edits. Null on legacy rows.
  submitterProfileId: integer("submitter_profile_id"),
  submitterDisplayName: text("submitter_display_name").notNull().default(""),
  submitterRank: text("submitter_rank").notNull().default(""),
  submitterBranch: text("submitter_branch").notNull().default(""),
  submitterJobCode: text("submitter_job_code").notNull().default(""),
  // The member's original submission, preserved when edit-and-approve
  // changes the live title/body/sourceUrl. "" until a creator edits.
  submittedTitle: text("submitted_title").notNull().default(""),
  submittedBody: text("submitted_body").notNull().default(""),
  submittedSourceUrl: text("submitted_source_url").notNull().default(""),
  // Required on return/reject, optional note on approve.
  reviewReason: text("review_reason").notNull().default(""),
  reviewedByCredentialId: integer("reviewed_by_credential_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
});

// News stories from the verified source list only. Seeded rows are real
// published articles collected at build time; refreshed rows come from
// ctx.tool.web_search filtered to the same allow-list.
export const newsStories = sqliteTable("news_stories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  headline: text("headline").notNull(),
  summary: text("summary").notNull(),
  sourceName: text("source_name").notNull(),
  sourceType: text("source_type", { enum: ["OFFICIAL", "INDEPENDENT"] }).notNull(),
  branch: text("branch").notNull().default("All"),
  category: text("category").notNull().default("General"),
  url: text("url").notNull(),
  publishedLabel: text("published_label").notNull().default(""),
  affectsYou: text("affects_you").notNull().default(""),
  fetchedAt: integer("fetched_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const bookmarks = sqliteTable("bookmarks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  storyId: integer("story_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Daily check-ins (Battle Buddy model). dayKey is the member's local
// calendar date, YYYY-MM-DD. profileId is the profile that posted the
// check-in — added with the Alerts center so a squadmate's check-in can
// be attributed to them by name. It is null ONLY on rows written before
// the column existed; the migration backfilled those to the first
// profile, so null should not occur in practice.
export const checkins = sqliteTable("checkins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id"),
  dayKey: text("day_key").notNull(),
  status: text("status", {
    enum: ["good", "rough", "talk", "dark"],
  }).notNull(),
  returnDate: text("return_date").notNull().default(""),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The member's own squad — names they add themselves. No strangers, no
// discovery, no location.
export const squadMembers = sqliteTable("squad_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull().default("Buddy"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Generated fitness plans (both paths). inputs/plan are JSON text.
export const fitnessPlans = sqliteTable("fitness_plans", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  path: text("path", { enum: ["test", "dream"] }).notNull(),
  branch: text("branch").notNull().default(""),
  testName: text("test_name").notNull().default(""),
  inputsJson: text("inputs_json").notNull().default("{}"),
  planJson: text("plan_json").notNull().default("[]"),
  caloriesLow: integer("calories_low"),
  caloriesHigh: integer("calories_high"),
  proteinLow: integer("protein_low"),
  proteinHigh: integer("protein_high"),
  sanityFlag: text("sanity_flag").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const workoutLogs = sqliteTable("workout_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  planId: integer("plan_id"),
  dayLabel: text("day_label").notNull().default(""),
  title: text("title").notNull(),
  detail: text("detail").notNull().default(""),
  done: integer("done").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Guided Paths progress: one row per path the member has touched.
// completedJson is a JSON array of completed step keys for that path;
// the path/step definitions themselves are static client data.
export const pathProgress = sqliteTable("path_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pathId: text("path_id").notNull(),
  completedJson: text("completed_json").notNull().default("[]"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// My Binder: reference cards the member starred in any content section.
// One row per saved card PER PROFILE, keyed by (profile, section,
// itemKey) — the section is the App view key and itemKey is the card's
// stable key inside that section (entry name, MOS entry id, state
// name, technique name…). Title, summary, and source are the Binder
// record's own display fields, written at save time from the card's
// live data; WHICH cards a member has saved is resolved live at read
// time (profile-scoped, migration 0032 — before it, this table was a
// legacy global list with no owner column, and the printable export
// could not be owner-only; legacy rows were assigned to the first
// profile, the migration-0013 precedent). The printable Binder export
// reads through getBinder like every other Binder surface — it never
// queries this table directly and carries no content copy of its own.
export const binderItems = sqliteTable("binder_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id"),
  section: text("section").notNull(),
  itemKey: text("item_key").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull().default(""),
  source: text("source").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Member war stories (War Stories section, Part 4 of the pack spec).
// Same trust model as contributions: every submission lands PENDING and
// publishes only after review (PENDING → APPROVED / RETURNED with a
// reason / REJECTED). A report on a published story sends it back into
// the queue as PENDING with reported = 1. photoBlobKey is RESERVED for
// the later photo phase — no upload is built in v1.
export const warStories = sqliteTable("war_stories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  branch: text("branch").notNull(),
  era: text("era").notNull(),
  eraDetail: text("era_detail").notNull().default(""),
  category: text("category", {
    enum: [
      "Combat",
      "Deployment",
      "In the Field",
      "Mentorship",
      "Humor",
      "Loss & Remembrance",
      "Home Front",
    ],
  }).notNull(),
  displayChoice: text("display_choice", {
    enum: ["full", "rank_last", "callsign", "anonymous"],
  }).notNull(),
  // The byline text the member supplied for their chosen display option;
  // never rendered when displayChoice is "anonymous".
  displayName: text("display_name").notNull().default(""),
  body: text("body").notNull(),
  status: text("status", {
    enum: ["pending", "approved", "returned", "rejected"],
  })
    .notNull()
    .default("pending"),
  reviewNote: text("review_note").notNull().default(""),
  reported: integer("reported").notNull().default(0),
  photoBlobKey: text("photo_blob_key"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
  reviewedByCredentialId: integer("reviewed_by_credential_id"),
});

export const weightLogs = sqliteTable("weight_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  weightLb: real("weight_lb").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Wall of Honor tributes (member-added memorials). Same trust model as
// war stories: every submission lands PENDING and publishes only after
// review (PENDING → APPROVED / RETURNED with a reason / REJECTED). A
// report on a published tribute sends it back into the queue as PENDING
// with reported = 1. Dates are member-entered and may be a full date
// ("YYYY-MM-DD"), a bare year ("YYYY"), or "" when not recorded — the
// "Today we remember" surface matches month/day from full dates only.
export const wallOfHonor = sqliteTable("wall_of_honor", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  rank: text("rank").notNull().default(""),
  branch: text("branch").notNull(),
  unit: text("unit").notNull().default(""),
  era: text("era").notNull(),
  birthDate: text("birth_date").notNull().default(""),
  lossDate: text("loss_date").notNull().default(""),
  tributeText: text("tribute_text").notNull(),
  // The member who added the tribute; shown on the card only when
  // showAdder is 1.
  addedBy: text("added_by").notNull().default(""),
  relationship: text("relationship").notNull().default(""),
  showAdder: integer("show_adder").notNull().default(0),
  status: text("status", {
    enum: ["pending", "approved", "returned", "rejected"],
  })
    .notNull()
    .default("pending"),
  reviewNote: text("review_note").notNull().default(""),
  reported: integer("reported").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
  reviewedByCredentialId: integer("reviewed_by_credential_id"),
});

// Remembrance candles: one row per candle the member has lit. The app
// is single-profile, so a row's presence means this member lit one for
// that tribute; the count of rows is the remembrance count.
export const tributeCandles = sqliteTable("tribute_candles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tributeId: integer("tribute_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Mentor listings (Find a Mentor). Same trust model as war stories and
// tributes: members only, every listing lands PENDING and publishes
// only after review (PENDING → APPROVED / RETURNED with a reason /
// REJECTED). A report on a published listing sends it back into the
// queue as PENDING with reported = 1. The job is a snapshot of the
// Library entry the member picked (code + title), so the listing reads
// correctly even if the library text changes later. topicsJson is a
// JSON array of topic labels from the section's fixed topic list.
export const mentors = sqliteTable("mentors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  branch: text("branch").notNull(),
  jobCode: text("job_code").notNull().default(""),
  jobTitle: text("job_title").notNull().default(""),
  topicsJson: text("topics_json").notNull().default("[]"),
  bio: text("bio").notNull(),
  yearsService: integer("years_service"),
  displayChoice: text("display_choice", {
    enum: ["full", "rank_last", "callsign"],
  }).notNull(),
  // The byline text the member supplied for their chosen display
  // option. Mentors always publish under one of the three named
  // choices — there is no anonymous mentor listing.
  displayName: text("display_name").notNull().default(""),
  availability: text("availability", { enum: ["open", "paused"] })
    .notNull()
    .default("open"),
  status: text("status", {
    enum: ["pending", "approved", "returned", "rejected"],
  })
    .notNull()
    .default("pending"),
  reviewNote: text("review_note").notNull().default(""),
  reported: integer("reported").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
  reviewedByCredentialId: integer("reviewed_by_credential_id"),
});

// My Service Timeline entries (private, per-profile career keepsake).
// One member's own career milestones — never public, never reviewed,
// never shown to other members, and never part of any official record.
// entryDate is member-entered at one of three precisions, stored as
// "YYYY-MM-DD" (full), "YYYY-MM" (month), or "YYYY" (year only); the
// chronological sort pads partial dates to their first day in the
// client, so a year-only entry sorts at the start of that year.
export const serviceTimelineEntries = sqliteTable("service_timeline_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  entryDate: text("entry_date").notNull(),
  entryType: text("entry_type", {
    enum: [
      "joined",
      "bootcamp",
      "school",
      "unit",
      "deployment",
      "promotion",
      "pcs",
      "award",
      "reenlistment",
      "separation",
      "other",
    ],
  }).notNull(),
  title: text("title").notNull(),
  unit: text("unit").notNull().default(""),
  place: text("place").notNull().default(""),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Squads (Check-In). A squad is created by a member, who leads it. The
// ONLY way in is claiming a seat with the squad's invite code — nobody
// is ever added by typing a name. inviteCode is generated server-side
// from an unambiguous alphabet (no 0/O, 1/I/L) and stored normalized
// (uppercase, no separators); it is null only between a migration
// backfill and the first read, which generates it. While invitesPaused
// is 1, claims are refused. Auto-created mentorship pairs are NOT
// squads — they stay in squad_members and never get invite codes or
// invite controls.
export const squads = sqliteTable("squads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  inviteCode: text("invite_code"),
  invitesPaused: integer("invites_paused").notNull().default(0),
  // "squad" is a normal invite-code squad. "connection" is a private
  // two-person squad created when a Find Your People request is
  // accepted: it never carries an invite code or invite controls, and
  // it is removed only by ending the connection (or a block) in Find
  // Your People — never by Leave Squad.
  kind: text("kind", { enum: ["squad", "connection"] }).notNull().default("squad"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per seat in a squad. profileId is the member's own profile —
// a seat exists only because that profile claimed it (or created the
// squad). It is null ONLY for "legacy" rows: names that sat in the old
// add-by-name squad list before invite codes existed, carried over by
// the migration so nobody's existing squad vanished; they hold no
// profile and can never sign in. displayName is the member's profile
// display name, snapshotted at claim time. joinedVia records how the
// seat was taken: "created" (the leader), "invite" (claimed with the
// code — rendered "joined by invite"), or "legacy".
export const squadMemberships = sqliteTable("squad_memberships", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  squadId: integer("squad_id").notNull(),
  profileId: integer("profile_id"),
  displayName: text("display_name").notNull().default(""),
  role: text("role", { enum: ["Leader", "Member"] }).notNull().default("Member"),
  joinedVia: text("joined_via", { enum: ["created", "invite", "legacy"] })
    .notNull()
    .default("invite"),
  joinedAt: integer("joined_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// VA Claim Tracker entries (private, per profile). A claim belongs to
// exactly one profile and is visible ONLY to that profile — there is no
// review queue, no sharing, and no other action ever reads another
// profile's claims. label is the member's own words for what the claim
// is for. stage is where the member says the claim sits in the
// lifecycle the Claims section publishes. Dates are member-entered
// full dates ("YYYY-MM-DD", "" when unset). evidenceJson is a JSON
// array of the evidence-category keys the member has checked off, from
// the Claims section's own evidence categories. The tracker is an
// organizer only: nothing here is VA's status, and no rating, outcome,
// or money figure is ever stored or computed from a claim.
export const vaClaims = sqliteTable("va_claims", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  label: text("label").notNull(),
  claimType: text("claim_type", {
    enum: ["new", "increase", "supplemental", "bdd"],
  }).notNull(),
  stage: text("stage", {
    enum: [
      "intent",
      "gathering",
      "filed",
      "exam_scheduled",
      "exam_done",
      "waiting",
      "decision",
      "appealing",
    ],
  }).notNull(),
  itfDate: text("itf_date").notNull().default(""),
  filedDate: text("filed_date").notNull().default(""),
  examDate: text("exam_date").notNull().default(""),
  evidenceJson: text("evidence_json").notNull().default("[]"),
  notes: text("notes").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Tiny key/value store for app-level state. One key today:
// "active_profile_id" — which profile the simulated sign-in is acting
// as. Sign-in is simulated in this prototype (no real accounts), so a
// member picks their own profile at the gate; every profile-scoped
// read resolves through it and falls back to the first profile.
export const appState = sqliteTable("app_state", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});

// Mentorship requests. A member sends one to an OPEN, published mentor
// (topic + short intro). The mentor accepts or declines; on accept the
// pair connects inside the app's Check-In space — a squad_members row
// is created for the mentorship and its id is stored here so ending
// the mentorship removes exactly that row. Either side can end an
// accepted mentorship (status → ended, squad row removed). A report on
// a request flags it for the review queue (reported = 1) without
// changing its status; a moderator clears the flag or ends/removes the
// request. No contact details ever live in a request — topic and intro
// text only.
// Member feedback (Send Feedback). Every submission is tied to the
// profile that sent it: profileId is the live link, and displayName /
// rank / branch / mosCode are snapshotted from that profile at submit
// time ("name, branch, job as on the profile") so the inbox reads
// correctly even if the profile is edited later. The inbox lists every
// submission — in the prototype it stays visible to every member so the
// owner can read feedback in the same copy testers use; the UI labels
// it owner-only in production. Only the submitter can delete a row.
export const feedback = sqliteTable("feedback", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  displayName: text("display_name").notNull().default(""),
  rank: text("rank").notNull().default(""),
  branch: text("branch").notNull().default(""),
  mosCode: text("mos_code").notNull().default(""),
  type: text("type", {
    enum: ["working", "broken", "missing", "correction", "flag", "complaint", "suggestion"],
  }).notNull(),
  // Creator Portal triage fields (spec §9). queueState carries the
  // canonical per-type lifecycle: complaints new | in_review |
  // waiting_on_member | resolved | closed_no_action; suggestions
  // new | planned | done | declined; ordinary feedback new | read |
  // closed; entry flags open | decided. "" on legacy rows — readers
  // treat "" as the type's initial state.
  queueState: text("queue_state").notNull().default(""),
  priority: text("priority", {
    enum: ["normal", "high", "safety_or_privacy"],
  })
    .notNull()
    .default("normal"),
  // Complaint category (§6c) or suggestion area; "" for ordinary
  // feedback and entry flags.
  category: text("category").notNull().default(""),
  // Optional link to the order, report, content item, or profile the
  // submission is about.
  relatedType: text("related_type").notNull().default(""),
  relatedId: text("related_id").notNull().default(""),
  // The member-visible outcome note, when the creator writes one.
  resolutionNote: text("resolution_note").notNull().default(""),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
  resolvedByCredentialId: integer("resolved_by_credential_id"),
  // Optional section the feedback is about (an app section name), ""
  // when the member didn't pick one.
  section: text("section").notNull().default(""),
  // Entry flags ONLY (type "flag", added with the Flag This Entry
  // build): the flagged reference entry's identifier,
  // "<binder-section>::<item key>" exactly as the card's CardTools
  // footer names it. "" on every ordinary feedback row. A flag is a
  // feedback row of the new type — the existing Feedback Inbox /
  // review-queue plumbing carries it; there is no parallel flag
  // store. One flag per (profile, entryId): the flag actions upsert,
  // so a second flag on the same entry edits the member's note
  // instead of duplicating, and withdrawing deletes the owner's row.
  entryId: text("entry_id").notNull().default(""),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Alerts read state: one row per (profile, alert) the member has marked
// read. Alerts themselves are computed live from the member's own app
// data (check-ins, profile dates, mentor requests, review queues) and
// are never stored; alertKey is the computed alert's stable key, which
// embeds the underlying record/date it was computed from, so a new
// occurrence of the same kind of alert arrives unread again.
export const alertReads = sqliteTable("alert_reads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  alertKey: text("alert_key").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Find Your People listings (opt-in peer-connection directory). A
// listing belongs to exactly one profile (profileId) and snapshots the
// profile fields the card shows (display name, branch, job, component,
// service status, home state) at submit time, so a listing reads as
// the member wrote it even if the profile is edited later. gender and
// connectWith are listing-only fields: gender is required to list,
// connectWith is shown on the card AND enforced server-side on every
// connection request, in both directions. city is the member's own
// optional free text — shown only on their listing, clearable at any
// time. Listings publish only after review (reviewStatus PENDING →
// approved), exactly like mentor listings; a report sends a published
// listing back into the queue as pending with reported = 1.
export const peopleListings = sqliteTable("people_listings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  displayName: text("display_name").notNull().default(""),
  branch: text("branch").notNull().default(""),
  jobCode: text("job_code").notNull().default(""),
  jobTitle: text("job_title").notNull().default(""),
  component: text("component").notNull().default(""),
  serviceStatus: text("service_status").notNull().default(""),
  state: text("state").notNull().default(""),
  city: text("city").notNull().default(""),
  gender: text("gender", { enum: ["male", "female"] }).notNull(),
  connectWith: text("connect_with", { enum: ["men", "women", "any"] }).notNull(),
  upForJson: text("up_for_json").notNull().default("[]"),
  about: text("about").notNull().default(""),
  availability: text("availability", { enum: ["open", "paused"] })
    .notNull()
    .default("open"),
  reviewStatus: text("review_status", {
    enum: ["pending", "approved", "returned", "rejected"],
  })
    .notNull()
    .default("pending"),
  reviewNote: text("review_note").notNull().default(""),
  reported: integer("reported").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
  reviewedByCredentialId: integer("reviewed_by_credential_id"),
});

// Find Your People connection requests. Both sides are real profiles:
// requesterProfileId sent it, targetProfileId owns the listing it was
// sent to. On accept, squadId points at the private two-person
// connection squad created in the squads table; ending the connection
// (or a block, or a moderator removal) deletes exactly that squad and
// its two seats. A report flags the request for the review queue
// without changing its status.
export const peopleRequests = sqliteTable("people_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  listingId: integer("listing_id").notNull(),
  requesterProfileId: integer("requester_profile_id").notNull(),
  targetProfileId: integer("target_profile_id").notNull(),
  note: text("note").notNull().default(""),
  status: text("status", {
    enum: ["pending", "accepted", "declined", "ended"],
  })
    .notNull()
    .default("pending"),
  squadId: integer("squad_id"),
  reported: integer("reported").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
});

// Find Your People blocks. One row per block, blocker → blocked. The
// pair is hidden from each other across the directory (both
// directions are checked on every browse and request) and no future
// request can be sent between them while a block stands in either
// direction. Blocking also declines any pending request between the
// pair and ends any active connection between them.
export const peopleBlocks = sqliteTable("people_blocks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  blockerProfileId: integer("blocker_profile_id").notNull(),
  blockedProfileId: integer("blocked_profile_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Spouse Connect listings (the spouses-only mirror of Find Your
// People). A listing belongs to exactly one SPOUSE-track profile and
// snapshots the profile fields the card shows — display name, their
// service member's branch, family status, home state — at submit time.
// gender and connectWith are listing-only fields, shown on the card AND
// enforced server-side on every connection request, in both
// directions. lifeStagesJson / upForJson are JSON arrays of the
// section's fixed option lists. city is the spouse's own optional free
// text — shown only on their listing, clearable at any time. Listings
// publish only after review, exactly like Find Your People.
export const spouseListings = sqliteTable("spouse_listings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  displayName: text("display_name").notNull().default(""),
  branch: text("branch").notNull().default(""),
  familyStatus: text("family_status").notNull().default(""),
  state: text("state").notNull().default(""),
  city: text("city").notNull().default(""),
  gender: text("gender", { enum: ["male", "female"] }).notNull(),
  connectWith: text("connect_with", { enum: ["men", "women", "any"] }).notNull(),
  lifeStagesJson: text("life_stages_json").notNull().default("[]"),
  upForJson: text("up_for_json").notNull().default("[]"),
  about: text("about").notNull(),
  availability: text("availability", { enum: ["open", "paused"] })
    .notNull()
    .default("open"),
  reviewStatus: text("review_status", {
    enum: ["pending", "approved", "returned", "rejected"],
  })
    .notNull()
    .default("pending"),
  reviewNote: text("review_note").notNull().default(""),
  reported: integer("reported").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
  reviewedByCredentialId: integer("reviewed_by_credential_id"),
});

// Spouse Connect connection requests. Both sides are spouse-track
// profiles: requesterProfileId sent it, targetProfileId owns the
// listing it was sent to. On accept, squadId points at the private
// two-person connection squad created in the squads table (same engine
// as Find Your People); ending the connection (or a block, or a
// moderator removal) deletes exactly that squad and its two seats.
export const spouseRequests = sqliteTable("spouse_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  listingId: integer("listing_id").notNull(),
  requesterProfileId: integer("requester_profile_id").notNull(),
  targetProfileId: integer("target_profile_id").notNull(),
  note: text("note").notNull().default(""),
  status: text("status", {
    enum: ["pending", "accepted", "declined", "ended"],
  })
    .notNull()
    .default("pending"),
  squadId: integer("squad_id"),
  reported: integer("reported").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
});

// Spouse Connect blocks. One row per block, blocker → blocked, with
// the same semantics as Find Your People blocks: the pair is hidden
// from each other across the directory in both directions, no future
// request can be sent between them while a block stands, and blocking
// declines any pending request and ends any active connection.
export const spouseBlocks = sqliteTable("spouse_blocks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  blockerProfileId: integer("blocker_profile_id").notNull(),
  blockedProfileId: integer("blocked_profile_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Battle Buddy conversation history (the AI helper chat). One row per
// message, per profile: history is private to the profile that chatted
// and is never shared, reviewed, or shown to another profile. role is
// "user" (what the member typed) or "assistant" (Battle Buddy's reply).
// sourcesJson is a JSON array of the app sections the reply grounded on
// ({section, view, title, anchor, mosId}) so the reply's deep links
// render exactly like Global Search results. crisis is 1 when the
// server-side crisis screen fired on the user message the reply
// answers — the reply body itself leads with the crisis resources.
export const buddyMessages = sqliteTable("buddy_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  role: text("role", { enum: ["user", "assistant"] }).notNull(),
  body: text("body").notNull(),
  sourcesJson: text("sources_json").notNull().default("[]"),
  crisis: integer("crisis").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Field Tools + Fieldcraft cards state (one row per profile). The
// tools themselves are client-side and store nothing; only the three
// things the member explicitly sets or fills live here: their pace
// count (paces per 100 m), their 9-line MEDEVAC chart draft, and their
// saved range / kill sketch cards (JSON snapshots owned by the client
// module that defines their shape). Static tool content (phonetic
// alphabet, prowords) ships in the client bundle, never in tables.
export const fieldKit = sqliteTable("field_kit", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  pacePer100: integer("pace_per_100"),
  medevacJson: text("medevac_json").notNull().default(""),
  cardsJson: text("cards_json").notNull().default(""),
  // Load calculator (body weight + carried items), saved watchbills,
  // and the hydration log (goal + per-day totals) — each a JSON
  // snapshot owned by the client module that defines its shape.
  loadJson: text("load_json").notNull().default(""),
  watchbillsJson: text("watchbills_json").notNull().default(""),
  hydrationJson: text("hydration_json").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Field Notes: the member's own notebook inside Field Tools. A note
// belongs to exactly one profile and is visible only to that profile —
// no sharing, no review queue, no other action reads another profile's
// notes.
export const fieldNotes = sqliteTable("field_notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  title: text("title").notNull().default(""),
  body: text("body").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// My Emergency Card (private, per profile). Exactly one row per
// profile, created the first time the owner saves. Every field is
// self-entered by the owner and optional; contactsJson is a JSON array
// of up to three {name, relationship, phone} objects the client module
// owns the shape of. The card is owner-only BY CONSTRUCTION: the only
// actions that touch this table resolve the signed-in profile
// server-side and read/write that profile's row — no action accepts a
// profile id, so no other profile, squad member, or listing can ever
// read or edit someone else's card. bloodType is self-reported and is
// labeled as such wherever it renders.
export const emergencyCards = sqliteTable("emergency_cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  contactsJson: text("contacts_json").notNull().default("[]"),
  unitCommand: text("unit_command").notNull().default(""),
  bloodType: text("blood_type").notNull().default(""),
  allergies: text("allergies").notNull().default(""),
  medications: text("medications").notNull().default(""),
  note: text("note").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Kill Card (private, per profile). Exactly one row per profile,
// created the first time the owner saves. The kill card is a personal
// data card (Christian's definition, Nov 9, 2026): name and rank come
// from the profile itself and are never stored here; this row holds
// only what the member enters on the card — zap number, blood type,
// allergies, and the serialized gear list (gearJson, a JSON array of
// {item, serial} the client module owns the shape of). Owner-only BY
// CONSTRUCTION, exactly like My Emergency Card: the only actions that
// touch this table resolve the signed-in profile server-side and
// read/write that profile's row — no action accepts a profile id.
export const killCards = sqliteTable("kill_cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  zapNumber: text("zap_number").notNull().default(""),
  bloodType: text("blood_type").notNull().default(""),
  allergies: text("allergies").notNull().default(""),
  gearJson: text("gear_json").notNull().default("[]"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Per-profile checklist state (the Reenlistment & IRR "Before You
// Sign" checklist, following the Family Care Plan checklist pattern
// but persisted). One row per (profile, checklist): completedJson is
// a JSON array of the item keys the profile has checked off. The
// checklist definitions themselves are static client data; only the
// member's own check marks live here, and only the owner's actions
// ever read or write their row.
export const profileChecklists = sqliteTable("profile_checklists", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  checklistId: text("checklist_id").notNull(),
  completedJson: text("completed_json").notNull().default("[]"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Per-profile section scope preferences (the Personalization build,
// ux-reorg.md Part A). One row per (profile, section): scope is the
// member's stored SHOWING choice for that section — "mine" (My
// branch), "all" (All branches), or "mos" (My MOS, only in the
// sections with true MOS-level data). It is a VIEW preference only:
// it changes rendering, never what the server serves, never search,
// never a lock. Same trust model as profile_checklists: the owning
// profile is resolved server-side and no action accepts a profile id.
export const sectionScopes = sqliteTable("section_scopes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  sectionKey: text("section_key").notNull(),
  scope: text("scope").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Per-profile calculator inputs (the Calculators area: Retirement,
// VA Combined Ratings, PCS Entitlements, Debt Payoff). One row per
// (profile, calculator): payloadJson holds ONLY that profile's own
// entered inputs for that calculator. Same trust model as the VA
// Claim Tracker and Nutrition: the owning profile is resolved
// server-side, no action accepts a profile id, and calculator inputs
// never render on any squad/buddy/sharing surface. The formulas and
// tables themselves are static client data (calculators.ts).
export const calculatorStates = sqliteTable("calculator_states", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  calculatorId: text("calculator_id").notNull(),
  payloadJson: text("payload_json").notNull().default("{}"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Per-profile Practice Trainer stats (Rank Insignia / Knots / Signals
// trainers). One row per (profile, trainer, mode): the profile's own
// streaks and bests for that trainer in that mode. Same trust model as
// calculator_states: the owning profile is resolved server-side, no
// action accepts a profile id, and trainer stats never render on any
// squad/buddy/sharing surface. The drilled content itself (rank charts,
// knots, signals) is static client data — only the member's own drill
// results live here. score/total are SESSION counts of distinct items
// answered correctly on the first attempt out of the distinct items in
// that session; bestScore/bestTotal is the best such session by ratio
// (ties keep the higher raw score). currentStreak is the consecutive-
// correct run the profile ended its most recent session on (0 when the
// last answer was wrong); bestStreak is the longest run ever recorded
// for that trainer + mode.
export const trainerStates = sqliteTable("trainer_states", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  trainerId: text("trainer_id").notNull(),
  mode: text("mode").notNull(),
  currentStreak: integer("current_streak").notNull().default(0),
  bestStreak: integer("best_streak").notNull().default(0),
  lastScore: integer("last_score").notNull().default(0),
  lastTotal: integer("last_total").notNull().default(0),
  bestScore: integer("best_score").notNull().default(0),
  bestTotal: integer("best_total").notNull().default(0),
  sessions: integer("sessions").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const mentorRequests = sqliteTable("mentor_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  mentorId: integer("mentor_id").notNull(),
  topic: text("topic").notNull(),
  message: text("message").notNull(),
  status: text("status", {
    enum: ["pending", "accepted", "declined", "ended"],
  })
    .notNull()
    .default("pending"),
  squadMemberId: integer("squad_member_id"),
  reported: integer("reported").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
});

// Nutrition (Fitness → Nutrition): the member's private tracker state.
// Same trust model as the VA Claim Tracker: every row carries the
// owning profile's id, resolved server-side from the signed-in
// profile; no action accepts a profile id from the client, and
// nutrition data never renders on any squad/buddy/sharing surface.
// The food database itself is static reference data in the client
// bundle (USDA FoodData Central subset) — only the member's own
// settings, log entries, custom foods, and weight entries live here.
export const nutritionSettings = sqliteTable("nutrition_settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  // JSON: { sex, age, heightCm, weightKg, activity, goal,
  // rateLbPerWeek, vegetarian, allergens[], dislikes[],
  // mealsPerDay, snacks }
  payloadJson: text("payload_json").notNull().default("{}"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const nutritionLogEntries = sqliteTable("nutrition_log_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD (member's local day)
  meal: text("meal").notNull().default("snacks"),
  name: text("name").notNull(),
  foodId: text("food_id").notNull().default(""),
  servings: real("servings").notNull().default(1),
  kcal: real("kcal").notNull().default(0),
  protein: real("protein").notNull().default(0),
  carbs: real("carbs").notNull().default(0),
  fat: real("fat").notNull().default(0),
  fiber: real("fiber").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const nutritionCustomFoods = sqliteTable("nutrition_custom_foods", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  name: text("name").notNull(),
  serving: text("serving").notNull().default("1 serving"),
  kcal: real("kcal").notNull().default(0),
  protein: real("protein").notNull().default(0),
  carbs: real("carbs").notNull().default(0),
  fat: real("fat").notNull().default(0),
  fiber: real("fiber").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const nutritionWeights = sqliteTable("nutrition_weights", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  weightKg: real("weight_kg").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Per-profile What Changed seen-state (the What Changed build). One
// row per profile: lastSeenAt is the changelog timestamp (the
// client module's entry `at`, ms) the profile has seen through, and
// the row's EXISTENCE is the has-seen signal — a profile with no row
// has never opened What Changed and gets no badge (no wall of fake
// newness on a first visit). Same trust model as section_scopes: the
// owning profile is resolved server-side and no action accepts a
// profile id; there is no read path for another profile's row.
export const changelogSeen = sqliteTable("changelog_seen", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  lastSeenAt: integer("last_seen_at").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Per-profile Home pins (Pin to Home, Nov 10, 2026): one row per
// pinned card — the same (section, itemKey, title) identity a card's
// CardTools footer already carries for the Binder, but a SEPARATE
// store: a pin is a Home shortcut, not a Binder save. Same trust
// model as binder_items / section_scopes: the owning profile is
// resolved server-side, no action accepts a profile id, and there
// is no read path for another profile's pins anywhere. Rows render
// only on the owning profile's Home, filtered to the views that
// profile's shell can actually open.
export const homePins = sqliteTable("home_pins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  section: text("section").notNull(),
  itemKey: text("item_key").notNull(),
  title: text("title").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Run Tracker (Fitness → Run Tracker): the member's GPS runs and the
// tracker's per-profile game state. Same trust model as the Nutrition
// tracker: every row carries the owning profile's id, resolved
// server-side from the signed-in profile; no action accepts a profile
// id, and a run's route/times NEVER render on any squad, buddy, feed,
// or check-in surface. The single outward number is the squad mileage
// board: a squad total sums ONLY the lifetime miles of members whose
// own tracker state carries squadOptIn = true (default off), and the
// board returns the combined total and the contributor count — never
// a per-member row, a route, a time, or a location.
export const runs = sqliteTable("runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  // When the run started (the runner's own clock, from the device).
  startedAt: integer("started_at", { mode: "timestamp_ms" }).notNull(),
  durationSec: integer("duration_sec").notNull(),
  distanceM: real("distance_m").notNull(),
  // Server-computed from duration/distance; null for a zero-distance
  // run (a saved timer-only track with no accepted GPS points).
  avgPaceSecPerKm: real("avg_pace_sec_per_km"),
  // JSON array of { lat, lon } — the accepted GPS track, thinned by
  // the tracker's accuracy/jump filters before it is ever sent.
  routeJson: text("route_json").notNull().default("[]"),
  // JSON array of { n, seconds } — one entry per completed split
  // (per mile or per kilometer, per the profile's unit preference at
  // the time of the run).
  splitsJson: text("splits_json").notNull().default("[]"),
  // The virtual march this run's distance was credited to (the
  // profile's active march at save time), or null when no march was
  // active or it was already complete. Recorded so deleting the run
  // can hand the miles back — march progress always derives from the
  // runs that are actually saved.
  marchId: text("march_id"),
  // Runner Navigation (Dec 4, 2026): the planned pedestrian route the
  // runner followed, stored only when navigation was used. Same
  // privacy as routeJson — private to the owning profile, never
  // rendered on any squad/buddy/feed surface.
  plannedRouteJson: text("planned_route_json").notNull().default("[]"),
  destinationLabel: text("destination_label"),
  plannedDistanceM: real("planned_distance_m"),
  // Carry the Weight (Phase 2, Dec 6, 2026): pack weight in pounds
  // when this run was logged as a ruck, else null. Pound-miles for the
  // run = packWeightLbs × distance in miles; the Reckless Challenge
  // tiers and the Gauntlet both derive from this column + distance.
  packWeightLbs: real("pack_weight_lbs"),
  // The Trials (Dec 7, 2026): "carry" marks a Doss Carry loaded-carry
  // segment (50–200 m at a declared load ≥45 lbs) — its own currency,
  // never counted as run miles by the window trials or marches.
  kind: text("kind").notNull().default("run"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per profile: the Run Tracker's settings + game state as one
// JSON payload — { units, ghostMode, ghostSex, ghostAge,
// manualPaceSecPerKm, activeMarchId, squadOptIn } are the member's own
// settings (written by saveRunTrackerState), while marchProgressM and
// marchCompleted are advanced ONLY by the server when a run is saved
// (saveRunTrackerState preserves them verbatim, so a settings save can
// never rewind a march). March distances are fixed reference data in
// the client module; the server mirrors the four totals solely to
// judge completion.
export const runTrackerStates = sqliteTable("run_tracker_states", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  payloadJson: text("payload_json").notNull().default("{}"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Test Route Planner (Dec 6, 2026): routes a member generated for an
// official test distance (PFT 3-mile, ACFT 2-mile, …) and chose to
// keep, so the PFT route at their home station is reusable without
// re-planning. Same trust model as runs: private to the owning
// profile, resolved server-side, never rendered on any squad,
// buddy, feed, or check-in surface — a saved route is a location
// trace and gets the runs table's privacy, full stop.
export const savedTestRoutes = sqliteTable("saved_test_routes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  label: text("label").notNull(),
  eventLabel: text("event_label").notNull().default(""),
  // "out-and-back" | "one-way"
  mode: text("mode").notNull().default("out-and-back"),
  targetDistanceM: real("target_distance_m").notNull(),
  distanceM: real("distance_m").notNull(),
  startLat: real("start_lat").notNull(),
  startLon: real("start_lon").notNull(),
  // JSON PlannedRoute { points, distanceM, cues } — the full route
  // to follow, exactly as the routing engine returned it.
  routeJson: text("route_json").notNull().default("{}"),
  // JSON RouteSafety verdict from the road check at save time, or
  // "" when no check result was stored.
  safetyJson: text("safety_json").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The Trials (Dec 7, 2026; design: ~/workspace/battle-book/
// trials-series-design.md). All Trials state lives server-side in
// these tables — attempts, completions (the ribbons), the Stockdale
// journal, Hold the Hill's daily PT logs, knowledge-test sessions,
// and Tier 2 witness requests. Trial DEFINITIONS are static data
// (server/src/trialsLogic.ts, mirrored client-side); only member
// state is stored. Journal entries and PT logs are server-timestamped
// at write time and have NO update path — no backfilling, by design.
// Journal bodies are private to the owning profile, never unit- or
// leader-visible.
export const trialAttempts = sqliteTable("trial_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  trialId: text("trial_id").notNull(),
  divisionId: text("division_id").notNull(),
  // "active" | "completed" | "aborted" | "expired"
  status: text("status").notNull().default("active"),
  startedAt: integer("started_at", { mode: "timestamp_ms" }).notNull(),
  // Window close for windowed trials; null for open-ended attempts.
  windowEndsAt: integer("window_ends_at", { mode: "timestamp_ms" }),
  // Division-specific state (Crucible readiness checklist record).
  payloadJson: text("payload_json").notNull().default("{}"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const trialCompletions = sqliteTable("trial_completions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  trialId: text("trial_id").notNull(),
  divisionId: text("division_id").notNull(),
  // Display name of the ribbon as earned ("The Crucible — 54 Hours").
  ribbonName: text("ribbon_name").notNull().default(""),
  // legendary | epic | rare | uncommon | common (post step-down).
  rarity: text("rarity").notNull(),
  // tier1 | tier2 | tier3 | mixed (Murph: GPS + witness/honor).
  verificationTier: text("verification_tier").notNull(),
  // The exact proof label the ribbon displays.
  proofLabel: text("proof_label").notNull().default(""),
  // Flat Gauntlet bonus (Tier 2 rep trials only; 0 otherwise — the
  // design's table lives in trialsLogic.gauntletBonusFor).
  gauntletBonus: real("gauntlet_bonus").notNull().default(0),
  // 1 when earned at a team division (Doss team board / Chad partner).
  team: integer("team").notNull().default(0),
  // Honest-record details: resupply used, Norwegian device/year,
  // Murph run ids, pedometer corroboration, partial device, …
  detailJson: text("detail_json").notNull().default("{}"),
  completedAt: integer("completed_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const trialJournalEntries = sqliteTable("trial_journal_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  attemptId: integer("attempt_id").notNull(),
  // 1..30 — the fixed prompt sequence position.
  dayIndex: integer("day_index").notNull(),
  // The member's local day the entry belongs to (server-computed from
  // the server clock + the member's UTC offset at write time).
  localDay: text("local_day").notNull(),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const trialPtLogs = sqliteTable("trial_pt_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  // Member's local day (server-computed, as above).
  localDay: text("local_day").notNull(),
  minutes: integer("minutes").notNull(),
  // "workout" | "other" — what the member says the PT was.
  kind: text("kind").notNull().default("workout"),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const trialTestSessions = sqliteTable("trial_test_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  trialId: text("trial_id").notNull(),
  divisionId: text("division_id").notNull(),
  // Server-only: the draws + answer key + grades (trialsLogic
  // payloads). The client receives a redacted projection.
  payloadJson: text("payload_json").notNull().default("{}"),
  // "open" | "passed" | "failed"
  status: text("status").notNull().default("open"),
  startedAt: integer("started_at", { mode: "timestamp_ms" }).notNull(),
  submittedAt: integer("submitted_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const trialWitnessRequests = sqliteTable("trial_witness_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  // The member whose completion is being witnessed.
  profileId: integer("profile_id").notNull(),
  unitId: integer("unit_id").notNull(),
  trialId: text("trial_id").notNull(),
  divisionId: text("division_id").notNull(),
  // "pending" | "verified" | "declined" | "cancelled"
  status: text("status").notNull().default("pending"),
  // Session evidence: Murph run ids + division facts, Chad session
  // count + optional pedometer corroboration (labeled as such).
  detailJson: text("detail_json").notNull().default("{}"),
  // [{ profileId, name, role, atMs }] — a leader's single confirmation
  // verifies; two distinct peers verify.
  confirmationsJson: text("confirmations_json").notNull().default("[]"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
});

// The Outpost (the shop, spec ~/workspace/battle-book/shop-spec.md).
// Orders are FINANCIAL records (§7c): they live in these dedicated
// server-side tables — never in per-profile app state — keyed by the
// order's own OP- id, and they outlive the member's profile (an
// order's profileId is a record of who ordered, not a foreign key
// that deletes with the profile). The product catalog itself is
// static data (server/src/outpostLogic.ts mirrors the client's
// price table); only admin price/active OVERRIDES are stored, in
// shop_product_overrides. Money is integer cents everywhere (§8).
// Checkout is gated OFF at launch (outpostCheckoutEnabled): orders
// are placed as unpaid requests, paymentState stays "unpaid", and no
// card data exists anywhere in these tables — when Stripe is wired,
// stripeCheckoutId / stripePaymentId land on the order row.
export const shopOrders = sqliteTable("shop_orders", {
  // The order's public id, OP-XXXXXX, generated server-side from the
  // unambiguous alphabet (outpostLogic.generateOrderId).
  id: text("id").primaryKey(),
  profileId: integer("profile_id").notNull(),
  status: text("status", {
    enum: [
      "received",
      "proof-pending",
      "proof-approved",
      "proof-changes-requested",
      "in-production",
      "shipped",
      "delivered",
      "cancelled",
      "refunded",
    ],
  })
    .notNull()
    .default("received"),
  subtotalCents: integer("subtotal_cents").notNull().default(0),
  shippingCents: integer("shipping_cents").notNull().default(0),
  taxCents: integer("tax_cents").notNull().default(0),
  totalCents: integer("total_cents").notNull().default(0),
  // Charity give-back: the buyer's chosen charity id (outpostLogic
  // OUTPOST_CHARITIES) and the donation recorded at order time —
  // DONATION_PERCENT of the order total, computed server-side and
  // frozen on the row, so a later percent change never rewrites an
  // existing order. "" / 0 on orders placed before the give-back
  // existed. Selection + tracking only — no transfer happens here.
  charityId: text("charity_id").notNull().default(""),
  donationCents: integer("donation_cents").notNull().default(0),
  paymentState: text("payment_state", {
    enum: ["unpaid", "paid", "refunded-full", "refunded-partial", "payment_failed"],
  })
    .notNull()
    .default("unpaid"),
  stripeCheckoutId: text("stripe_checkout_id").notNull().default(""),
  stripePaymentId: text("stripe_payment_id").notNull().default(""),
  // Shipping address snapshot at order time (§8): { name, line1,
  // line2, city, state, zip }. Visible only to the ordering member
  // and to an admin fulfilling the order — no other read path exists.
  shippingAddressJson: text("shipping_address_json").notNull().default("{}"),
  // The member-visible state timeline (§5): a JSON array of
  // { state, at (ISO), by ("member" | "maker" | "system") }.
  eventsJson: text("events_json").notNull().default("[]"),
  // Admin-only notes; never returned to the ordering member.
  adminNotes: text("admin_notes").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const shopOrderItems = sqliteTable("shop_order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: text("order_id").notNull(),
  productId: text("product_id").notNull(),
  // Title/kind snapshots at order time, so the order reads correctly
  // even if the catalog copy changes later.
  productTitle: text("product_title").notNull().default(""),
  kind: text("kind").notNull().default("stock"),
  variantLabel: text("variant_label").notNull().default(""),
  qty: integer("qty").notNull().default(1),
  unitPriceCents: integer("unit_price_cents").notNull().default(0),
  // The member's chosen options, as data (§8 configuration).
  configurationJson: text("configuration_json").notNull().default("{}"),
  // The member's design, as data: { mode: "text" | "emblem" |
  // "upload", lines[], font, ink, arcTop, arcBottom, emblem,
  // borderColor, note, uploadRefs[] } — uploadRefs are the member's
  // own artwork files (data URLs), stored with the order, never
  // public (§2b).
  designJson: text("design_json").notNull().default("{}"),
  // The item's current proof (shop_proofs.id), null until the maker
  // uploads one.
  proofId: integer("proof_id"),
});

export const shopProofs = sqliteTable("shop_proofs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderItemId: integer("order_item_id").notNull(),
  // 1-based; a changes-requested proof is followed by version + 1.
  version: integer("version").notNull().default(1),
  // The maker's proof renders (data URLs), front/back where the
  // item has two faces.
  imageRefsJson: text("image_refs_json").notNull().default("[]"),
  state: text("state", { enum: ["pending", "approved", "changes-requested"] })
    .notNull()
    .default("pending"),
  // The member's note when requesting changes ("" otherwise).
  memberNote: text("member_note").notNull().default(""),
  // The admin/maker profile id that uploaded this proof.
  createdBy: integer("created_by").notNull().default(0),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const shopShipments = sqliteTable("shop_shipments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: text("order_id").notNull(),
  route: text("route").notNull().default("maker"),
  carrier: text("carrier").notNull(),
  // Required by the state machine: an order cannot enter "shipped"
  // without a shipment row carrying carrier + tracking (§5).
  trackingNumber: text("tracking_number").notNull(),
  providerOrderRef: text("provider_order_ref").notNull().default(""),
  shippedAt: integer("shipped_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  deliveredAt: integer("delivered_at", { mode: "timestamp_ms" }),
});

// Admin overrides on the static catalog: a price override (null =
// the catalog price stands) and an active flag (a product the maker
// can't hold the window for gets paused here, §3b — not quietly
// late). One row per overridden product; no row = catalog defaults.
export const shopProductOverrides = sqliteTable("shop_product_overrides", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productId: text("product_id").notNull(),
  priceCents: integer("price_cents"),
  active: integer("active").notNull().default(1),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* ------------------------------ Extras ------------------------------ */
// The paid "want, not need" layer (extrasLogic.ts carries the
// rules). Standing rule: nothing here may gate a helpful feature —
// these tables record only what a member OWNS (cosmetics, digital
// cards), what they have EQUIPPED (pure display state), and their
// supporter status. No read path anywhere consults them to decide
// access to study, course, portal, tracker, or library features.

// Cosmetic ownership: one row per (profile, cosmetic). Granted by
// createOutpostOrder when a cosmetic product line is ordered
// (source "order"); the unique index makes a repeat grant a no-op.
export const memberCosmetics = sqliteTable("member_cosmetics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  cosmeticId: text("cosmetic_id").notNull(),
  source: text("source").notNull().default("order"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per profile: equipped cosmetics ("" = nothing equipped in
// that slot; the theme slot's "" is the free default theme) and the
// supporter state. supporterUntil is epoch milliseconds (null =
// never a supporter); it lapses on its own — the badge and the
// Supporters wall read it against now, nothing needs to sweep it.
// earlyAccess is a stored flag for future early-access features to
// check; nothing consumes it yet.
export const memberExtrasState = sqliteTable("member_extras_state", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  equippedFrameId: text("equipped_frame_id").notNull().default(""),
  equippedBannerId: text("equipped_banner_id").notNull().default(""),
  equippedPlateId: text("equipped_plate_id").notNull().default(""),
  equippedThemeId: text("equipped_theme_id").notNull().default(""),
  supporterUntil: integer("supporter_until"),
  earlyAccess: integer("early_access").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Digital Legends cards owned by a member: one row per drawn card
// (duplicates are separate rows — the binder counts copies). Rows
// are written by createOutpostOrder when a digital pack line is
// ordered, from the same server draw the physical pack uses.
export const memberDigitalCards = sqliteTable("member_digital_cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  cardId: text("card_id").notNull(),
  orderId: text("order_id").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Sealed digital twin packs (dual-format rule, Dec 7, 2026): when a
// physical Legends pack is ordered in "both" or "digital" format,
// the same server draw is sealed into one of these rows per pack.
// The cards inside join member_digital_cards only when the buyer
// opens the pack in the Digital Binder (openSealedDigitalPack) —
// openedAt marks the reveal.
export const memberSealedPacks = sqliteTable("member_sealed_packs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  orderId: text("order_id").notNull().default(""),
  // Which pack product this sealed pack is (Dec 7, 2026): the
  // opening experience renders that product's own wrapper — tier
  // and branch packs carry their identity. Rows from before this
  // column default to "" and are mystery-pack twins.
  productId: text("product_id").notNull().default(""),
  cardIdsJson: text("card_ids_json").notNull().default("[]"),
  openedAt: integer("opened_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* ------------------- Phase 2: Card Check (Dec 6, 2026) ------------------ */
// The coin check, played with Legends cards. A challenger names a
// card and opens a check with a short join code (~10-minute window);
// members join, and ownership is resolved from member_digital_cards
// (plus an honor-system physical-card attestation). Resolution writes
// one card_check_debts row per debtor; a debt clears when the debtor
// completes the chosen task — GPS-verified run/ruck via saveRun, or
// self-attested burpees/pull-ups. Social only: no money, no gating.
export const cardChecks = sqliteTable("card_checks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull(),
  challengerProfileId: integer("challenger_profile_id").notNull(),
  challengerName: text("challenger_name").notNull().default(""),
  cardId: text("card_id").notNull(),
  cardName: text("card_name").notNull().default(""),
  status: text("status", { enum: ["open", "resolved"] }).notNull().default("open"),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const cardCheckPlayers = sqliteTable("card_check_players", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  checkId: integer("check_id").notNull(),
  profileId: integer("profile_id").notNull(),
  displayName: text("display_name").notNull().default(""),
  ownsDigital: integer("owns_digital").notNull().default(0),
  attestedPhysical: integer("attested_physical").notNull().default(0),
  joinedAt: integer("joined_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const cardCheckDebts = sqliteTable("card_check_debts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull(),
  checkId: integer("check_id").notNull(),
  cardId: text("card_id").notNull(),
  cardName: text("card_name").notNull().default(""),
  challengerName: text("challenger_name").notNull().default(""),
  status: text("status", { enum: ["owed", "paid"] }).notNull().default("owed"),
  // The task the debtor picked (challengeLogic CARD_CHECK_TASKS ids),
  // null until they pick one.
  taskId: text("task_id"),
  // How the debt was settled, written at payment ("50 burpees —
  // self-attested (honor system)", "1-mile run — GPS verified", …).
  paidHow: text("paid_how").notNull().default(""),
  paidAt: integer("paid_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* ------------------------- Creator Portal --------------------------- */
// The creator's private console (spec:
// ~/workspace/battle-book/creator-portal-spec.md). The portal is a
// surface over the app's existing records — orders stay shop_orders,
// contributions stay contributions, entry flags stay feedback rows.
// These tables are only what the portal itself adds: the owner
// credential and its sessions, generalized moderation reports, the
// feedback thread store, stored creator-to-member notices,
// announcements, portal settings, and the append-only audit log.
// NO table here ever stores a creator code, a session token, or any
// reversible form of either — hashes only.

// The single owner credential (Step 1). Binds to Christian's existing
// member profile — there is no second "creator member profile."
export const creatorCredentials = sqliteTable("creator_credentials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ownerProfileId: integer("owner_profile_id").notNull(),
  displayName: text("display_name").notNull().default(""),
  roleLabel: text("role_label").notNull().default("Creator"),
  avatarRef: text("avatar_ref").notNull().default(""),
  // Salted PBKDF2-HMAC-SHA256 hash of the creator passphrase,
  // self-describing ("pbkdf2$sha256$iterations$salt$hash"). Never
  // the code itself. (The column default below predates the KDF
  // switch and is never relied on — setup writes the algorithm
  // explicitly; the stored string is authoritative.)
  codeHash: text("code_hash").notNull(),
  hashAlgorithm: text("hash_algorithm").notNull().default("scrypt"),
  codeChangedAt: integer("code_changed_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  lastLoginAt: integer("last_login_at", { mode: "timestamp_ms" }),
  // Consecutive failed code attempts and the current lockout, per
  // spec §8: 5 failures → 15 minutes, 10 → 1 hour.
  failedAttemptCount: integer("failed_attempt_count").notNull().default(0),
  lockedUntil: integer("locked_until", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Creator sessions. Only the token's SHA-256 hash is stored; the raw
// token lives in the browser tab's sessionStorage (the runtime cannot
// set cookies from actions — spec §4d fallback). Idle expiry 30
// minutes (lastSeenAt), absolute expiry 12 hours (expiresAt).
export const creatorSessions = sqliteTable("creator_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  credentialId: integer("credential_id").notNull(),
  tokenHash: text("token_hash").notNull(),
  deviceLabel: text("device_label").notNull().default(""),
  userAgentHash: text("user_agent_hash").notNull().default(""),
  ipHash: text("ip_hash").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  lastSeenAt: integer("last_seen_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  revokedAt: integer("revoked_at", { mode: "timestamp_ms" }),
  revokeReason: text("revoke_reason").notNull().default(""),
});

// Append-only login attempt log. Never stores the submitted code.
export const creatorLoginAttempts = sqliteTable("creator_login_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  credentialId: integer("credential_id"),
  success: integer("success").notNull().default(0),
  ipHash: text("ip_hash").notNull().default(""),
  deviceHash: text("device_hash").notNull().default(""),
  lockoutUntil: integer("lockout_until", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Generalized moderation reports, for targets that do not already
// have a report store (profiles, published contributions, and any
// future target). Entry flags remain feedback rows; reported source
// rows remain in their source tables — the Flags queue is a union
// view over all three stores, not a migration.
export const moderationReports = sqliteTable("moderation_reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  targetType: text("target_type", {
    enum: [
      "reference_entry",
      "contribution",
      "war_story",
      "wall_tribute",
      "mentor_listing",
      "mentor_request",
      "people_listing",
      "people_request",
      "spouse_listing",
      "spouse_request",
      "profile",
      "order",
      "other",
    ],
  }).notNull(),
  targetId: text("target_id").notNull(),
  targetProfileId: integer("target_profile_id"),
  reporterProfileId: integer("reporter_profile_id").notNull(),
  reporterDisplayName: text("reporter_display_name").notNull().default(""),
  reason: text("reason", {
    enum: [
      "spam",
      "harassment",
      "unsafe_or_private_info",
      "wrong_information",
      "impersonation",
      "offensive_content",
      "other",
    ],
  }).notNull(),
  details: text("details").notNull().default(""),
  status: text("status", {
    enum: ["open", "dismissed", "removed", "warned", "escalated"],
  })
    .notNull()
    .default("open"),
  decisionReason: text("decision_reason").notNull().default(""),
  decisionNoteToReporter: text("decision_note_to_reporter"),
  decidedByCredentialId: integer("decided_by_credential_id"),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The complaint / suggestion / ordinary-feedback thread. Internal
// creator notes are rows with memberVisible = 0; member-facing reads
// filter them out on the server before serialization.
export const feedbackResponses = sqliteTable("feedback_responses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  feedbackId: integer("feedback_id").notNull(),
  authorType: text("author_type", { enum: ["creator", "member", "system"] }).notNull(),
  authorProfileId: integer("author_profile_id"),
  authorCredentialId: integer("author_credential_id"),
  body: text("body").notNull(),
  memberVisible: integer("member_visible").notNull().default(1),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Stored creator-to-member notices. Member alerts are computed live,
// so a creator-written message has to be stored to exist tomorrow;
// these surface through the member Alerts center and the relevant
// My Feedback / My Orders screens, read state on the row itself.
export const creatorMemberNotices = sqliteTable("creator_member_notices", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  recipientProfileId: integer("recipient_profile_id").notNull(),
  kind: text("kind", {
    enum: [
      "warning",
      "content_removed",
      "complaint_reply",
      "complaint_status",
      "suggestion_update",
      "flag_outcome",
      "announcement",
      "order_note",
    ],
  }).notNull(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  relatedType: text("related_type").notNull().default(""),
  relatedId: text("related_id").notNull().default(""),
  readAt: integer("read_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Creator announcements. One active announcement in Step 1; it
// renders as a dismissible member-app banner.
export const creatorAnnouncements = sqliteTable("creator_announcements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  tone: text("tone", { enum: ["info", "important", "urgent"] })
    .notNull()
    .default("info"),
  active: integer("active").notNull().default(0),
  startsAt: integer("starts_at", { mode: "timestamp_ms" }),
  endsAt: integer("ends_at", { mode: "timestamp_ms" }),
  createdByCredentialId: integer("created_by_credential_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Non-secret portal preferences only. Secrets and credential
// material never live here.
export const creatorSettings = sqliteTable("creator_settings", {
  key: text("key").primaryKey(),
  valueJson: text("value_json").notNull().default("{}"),
  updatedByCredentialId: integer("updated_by_credential_id"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Append-only creator audit log. Records actions and reasons — never
// codes, session tokens, full shipping addresses, or payment data.
// Rows are never edited or deleted from the portal UI.
export const creatorAuditLog = sqliteTable("creator_audit_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  credentialId: integer("credential_id"),
  actorProfileId: integer("actor_profile_id"),
  action: text("action").notNull(),
  targetType: text("target_type").notNull().default(""),
  targetId: text("target_id").notNull().default(""),
  beforeJson: text("before_json").notNull().default(""),
  afterJson: text("after_json").notNull().default(""),
  reason: text("reason").notNull().default(""),
  ipHash: text("ip_hash").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* ------------------------- Leadership Portal ------------------------ */
// The unit command hub (design note:
// ~/workspace/military-app/leadership-portal/concept.md; built Dec 6,
// 2026 with Christian's four locked decisions). Like the Outpost and
// Creator Portal, EVERYTHING here lives in dedicated durable server
// tables — never in per-profile app state — because a unit's roster,
// musters, and money records must outlive any one member's profile.
// Money itself stays OUTSIDE the app: lp_claims tracks claims,
// sent-marks, and confirmations only; no funds ever move here.

// A claimed unit. Identity is the hierarchy path (branch →
// battalion/regiment → company → platoon); platoon may be "" when a
// leader claims at company level. FIRST CLAIM WINS: the claim action
// refuses a second claim on the same path — a later leader joins as a
// co-leader via the leader invite code (leaderInviteCode), which the
// claiming leader hands out and which grants the "leaders" role.
export const lpUnits = sqliteTable("lp_units", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  branch: text("branch").notNull().default(""),
  battalion: text("battalion").notNull().default(""),
  company: text("company").notNull().default(""),
  platoon: text("platoon").notNull().default(""),
  // The member join code (rotatable by the leader) and the separate
  // leader invite code (co-leader path, first-claim-wins model).
  joinCode: text("join_code").notNull(),
  leaderInviteCode: text("leader_invite_code").notNull(),
  claimedByProfileId: integer("claimed_by_profile_id").notNull(),
  // The pinned unit board.
  boardDutyPhone: text("board_duty_phone").notNull().default(""),
  boardChainOfCommand: text("board_chain_of_command").notNull().default(""),
  boardFormationDefaults: text("board_formation_defaults").notNull().default(""),
  // JSON array of { label, url }.
  boardLinksJson: text("board_links_json").notNull().default("[]"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per member of a unit. role: "leader" (the claimer),
// "leaders" (promoted co-leaders), "member". platoon / squad /
// fireTeam are the roster placement that drives layered chat,
// broadcasts, and tasking chain visibility. sponsorProfileId is the
// assigned sponsor's profile id (null until the leader assigns one).
export const lpMembers = sqliteTable("lp_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id").notNull(),
  profileId: integer("profile_id").notNull(),
  displayName: text("display_name").notNull().default(""),
  rank: text("rank").notNull().default(""),
  role: text("role", { enum: ["leader", "leaders", "member"] })
    .notNull()
    .default("member"),
  platoon: text("platoon").notNull().default(""),
  squad: text("squad").notNull().default(""),
  fireTeam: text("fire_team").notNull().default(""),
  sponsorProfileId: integer("sponsor_profile_id"),
  joinedAt: integer("joined_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One-way broadcasts: audience "unit" (everyone), "platoon" (one
// platoon, named in platoon), or "leaders" (leader + leaders roles).
export const lpBroadcasts = sqliteTable("lp_broadcasts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id").notNull(),
  authorProfileId: integer("author_profile_id").notNull(),
  authorName: text("author_name").notNull().default(""),
  audience: text("audience", { enum: ["unit", "platoon", "leaders"] }).notNull(),
  platoon: text("platoon").notNull().default(""),
  title: text("title").notNull().default(""),
  body: text("body").notNull().default(""),
  ackRequired: integer("ack_required").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const lpBroadcastAcks = sqliteTable("lp_broadcast_acks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  broadcastId: integer("broadcast_id").notNull(),
  profileId: integer("profile_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Layered chat. In-unit rooms are derived from roster placement:
// roomKind fireteam / squad / platoon keyed by roomKey (the placement
// path), plus the in-unit leaders room (roomKey ""). Cross-unit
// leaders rooms are code-shared (locked decision 4): unitId is null
// and crossRoomId points at lp_cross_rooms.
export const lpChatMessages = sqliteTable("lp_chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id"),
  roomKind: text("room_kind", {
    enum: ["fireteam", "squad", "platoon", "leaders", "cross"],
  }).notNull(),
  roomKey: text("room_key").notNull().default(""),
  crossRoomId: integer("cross_room_id"),
  authorProfileId: integer("author_profile_id").notNull(),
  authorName: text("author_name").notNull().default(""),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const lpCrossRooms = sqliteTable("lp_cross_rooms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull(),
  name: text("name").notNull().default(""),
  createdByProfileId: integer("created_by_profile_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const lpCrossRoomMembers = sqliteTable("lp_cross_room_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id").notNull(),
  profileId: integer("profile_id").notNull(),
  joinedAt: integer("joined_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Unit events. RSVPs are HEADCOUNT ONLY (locked decision 3): a member
// count plus a family count for family events — no guest names.
export const lpEvents = sqliteTable("lp_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id").notNull(),
  createdByProfileId: integer("created_by_profile_id").notNull(),
  title: text("title").notNull(),
  dateText: text("date_text").notNull().default(""),
  timeText: text("time_text").notNull().default(""),
  location: text("location").notNull().default(""),
  uniform: text("uniform").notNull().default(""),
  bring: text("bring").notNull().default(""),
  costText: text("cost_text").notNull().default(""),
  familyEvent: integer("family_event").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const lpEventRsvps = sqliteTable("lp_event_rsvps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  eventId: integer("event_id").notNull(),
  profileId: integer("profile_id").notNull(),
  memberCount: integer("member_count").notNull().default(1),
  familyCount: integer("family_count").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Musters: the accountability history. Each muster saves with its
// date/time and label; marks carry the one-tap status, and UA +
// Unknown marks are the follow-up list (derived, never stored twice).
export const lpMusters = sqliteTable("lp_musters", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id").notNull(),
  label: text("label").notNull().default(""),
  scopeLabel: text("scope_label").notNull().default(""),
  takenByProfileId: integer("taken_by_profile_id").notNull(),
  takenByName: text("taken_by_name").notNull().default(""),
  sharedAt: integer("shared_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const lpMusterMarks = sqliteTable("lp_muster_marks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  musterId: integer("muster_id").notNull(),
  memberProfileId: integer("member_profile_id").notNull(),
  memberName: text("member_name").notNull().default(""),
  status: text("status", {
    enum: ["present", "accounted", "ua", "unknown", "other"],
  }).notNull(),
  note: text("note").notNull().default(""),
});

// Polls (optionsJson = the choices) and sign-ups (kind "signup": a
// response IS the sign-up, choiceIndex 0).
export const lpPolls = sqliteTable("lp_polls", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id").notNull(),
  authorProfileId: integer("author_profile_id").notNull(),
  authorName: text("author_name").notNull().default(""),
  kind: text("kind", { enum: ["poll", "signup"] }).notNull(),
  question: text("question").notNull(),
  optionsJson: text("options_json").notNull().default("[]"),
  closed: integer("closed").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const lpPollResponses = sqliteTable("lp_poll_responses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pollId: integer("poll_id").notNull(),
  profileId: integer("profile_id").notNull(),
  choiceIndex: integer("choice_index").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Taskings: where / who to report to / what / bring + when, sent to
// picked members; each target acknowledges with a tap (ackAt).
export const lpTaskings = sqliteTable("lp_taskings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id").notNull(),
  authorProfileId: integer("author_profile_id").notNull(),
  authorName: text("author_name").notNull().default(""),
  title: text("title").notNull(),
  whereText: text("where_text").notNull().default(""),
  reportTo: text("report_to").notNull().default(""),
  whatText: text("what_text").notNull().default(""),
  bringText: text("bring_text").notNull().default(""),
  whenText: text("when_text").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const lpTaskingTargets = sqliteTable("lp_tasking_targets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  taskingId: integer("tasking_id").notNull(),
  profileId: integer("profile_id").notNull(),
  ackAt: integer("ack_at", { mode: "timestamp_ms" }),
});

// Merch & money listings (unit store + Ball tickets / fees /
// fundraisers). The collector's handles ride on the listing; members
// pay the collector DIRECTLY, outside the app. priceCents is integer
// cents; optionsJson carries sizes/options (may be empty).
export const lpListings = sqliteTable("lp_listings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id").notNull(),
  authorProfileId: integer("author_profile_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  priceCents: integer("price_cents").notNull().default(0),
  optionsJson: text("options_json").notNull().default("[]"),
  deadlineText: text("deadline_text").notNull().default(""),
  collectorProfileId: integer("collector_profile_id").notNull(),
  collectorName: text("collector_name").notNull().default(""),
  cashAppHandle: text("cash_app_handle").notNull().default(""),
  paypalHandle: text("paypal_handle").notNull().default(""),
  venmoHandle: text("venmo_handle").notNull().default(""),
  closed: integer("closed").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A claim on a listing. Flow: claimed → (member pays the collector
// directly) → sent (member's mark, or "pay with cash" chosen) →
// confirmed (collector confirms; amountCents + confirmedAt are the
// receipt's core). Cash is first-class: payMethod "cash" skips the
// handle step and the collector confirms amount/date/who in the
// portal. Every confirmed claim IS a receipt — the payer's proof —
// and the full claim file stays on the listing after it closes.
export const lpClaims = sqliteTable("lp_claims", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  listingId: integer("listing_id").notNull(),
  profileId: integer("profile_id").notNull(),
  memberName: text("member_name").notNull().default(""),
  optionText: text("option_text").notNull().default(""),
  quantity: integer("quantity").notNull().default(1),
  payMethod: text("pay_method", {
    enum: ["cashapp", "paypal", "venmo", "cash", "undecided"],
  })
    .notNull()
    .default("undecided"),
  state: text("state", { enum: ["claimed", "sent", "confirmed"] })
    .notNull()
    .default("claimed"),
  amountCents: integer("amount_cents"),
  sentAt: integer("sent_at", { mode: "timestamp_ms" }),
  confirmedAt: integer("confirmed_at", { mode: "timestamp_ms" }),
  confirmedByProfileId: integer("confirmed_by_profile_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The passdown log: timestamped, author-stamped, leaders/duty only.
export const lpPassdown = sqliteTable("lp_passdown", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  unitId: integer("unit_id").notNull(),
  authorProfileId: integer("author_profile_id").notNull(),
  authorName: text("author_name").notNull().default(""),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
