// The Leadership Portal — Battle Book's unit command hub (design
// note ~/workspace/military-app/leadership-portal/concept.md; built
// Dec 6, 2026 with Christian's four locked decisions):
//   1. Battle Buddy check-in rollup for leaders is COUNTS ONLY.
//   2. Duplicate unit claims: first claim wins; later leaders join as
//      co-leaders by the claimer's invite code.
//   3. Event RSVPs are HEADCOUNT ONLY (member + family counts).
//   4. Cross-unit leaders rooms are CODE-SHARED only — no directory.
// All state lives in the server's lp_* tables (never profile state).
// Money stays OUTSIDE the app: the store tracks claims, sent-marks,
// confirmations, and receipts — it never holds or moves funds.
// Guardrail (concept): unofficial comms only — this portal never
// replaces official channels, and no sensitive, operational, or
// classified content belongs here.

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import QRCode from "qrcode";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { SectionHead } from "./NewSections";
import { formatCents } from "./outpost";
import { useTrialsState } from "./TrialsView";
import { TRIAL_BY_ID } from "./trials";

type Profile = NonNullable<ApiResponse<typeof api, "getProfile">["profile"]>;
type LpState = ApiResponse<typeof api, "lpGetState">;
type LpUnit = NonNullable<LpState["unit"]>;
type LpMember = LpState["roster"][number];
type LpBroadcast = ApiResponse<typeof api, "lpListBroadcasts">["broadcasts"][number];
type LpRoom = ApiResponse<typeof api, "lpGetRooms">["rooms"][number];
type LpEvent = ApiResponse<typeof api, "lpListEvents">["events"][number];
type LpMuster = ApiResponse<typeof api, "lpListMusters">["musters"][number];
type LpPoll = ApiResponse<typeof api, "lpListPolls">["polls"][number];
type LpTasking = ApiResponse<typeof api, "lpListTaskings">["taskings"][number];
type LpListing = ApiResponse<typeof api, "lpListListings">["listings"][number];

const FIELDS = actionFields<typeof Actions>();

const inputCls =
  "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const labelCls = "mb-1 block text-sm font-semibold text-[var(--text)]";
const btnPrimary =
  "rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)] disabled:opacity-50";
const btnGhost =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)] disabled:opacity-50";
const btnSmall =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--text)] disabled:opacity-50";
const cardCls =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4";

function lpTodayKey(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function fmtEventDate(dateText: string): string {
  if (!dateText) return "Date TBD";
  const d = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateText;
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function groupCode(code: string): string {
  return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

function memberLabel(m: LpMember): string {
  return [m.rank, m.displayName].filter((p) => p.trim() !== "").join(" ") || "A member";
}

function placementLabel(m: LpMember): string {
  return [m.platoon, m.squad, m.fireTeam].filter((p) => p.trim() !== "").join(" · ");
}

function ErrNote({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="mt-2 text-sm font-semibold text-[var(--red)]">
      {error}
    </p>
  );
}

function useLpInvalidate() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: ["lp"] });
  };
}

/* ------------------------------ Entry ------------------------------ */

export function LeadershipPortalView({
  profile,
  go,
}: {
  profile: Profile;
  go: (v: string) => void;
}) {
  const stateQ = useQuery({ queryKey: ["lp", "state"], queryFn: () => api.lpGetState({}) });
  if (stateQ.isPending) {
    return (
      <div>
        <SectionHead title="Leadership Portal" sub="Loading your unit…" />
      </div>
    );
  }
  if (stateQ.isError || !stateQ.data) {
    return (
      <div>
        <SectionHead title="Leadership Portal" sub="Your unit's command hub." />
        <div className={cardCls}>
          <p className="text-base text-[var(--text)]">
            The portal couldn&apos;t load. Check your connection and try again.
          </p>
          <button type="button" className={`${btnGhost} mt-3`} onClick={() => void stateQ.refetch()}>
            Retry
          </button>
        </div>
      </div>
    );
  }
  const state = stateQ.data;
  if (!state.unit || !state.me) {
    return <ClaimJoin profile={profile} />;
  }
  return <PortalHome state={state} profile={profile} go={go} />;
}

function ClaimJoin({ profile }: { profile: Profile }) {
  const invalidate = useLpInvalidate();
  const [branch, setBranch] = useState(profile.branch || "");
  const [battalion, setBattalion] = useState("");
  const [company, setCompany] = useState("");
  const [platoon, setPlatoon] = useState("");
  const [claimError, setClaimError] = useState("");
  const [code, setCode] = useState("");
  const [joinError, setJoinError] = useState("");

  const claim = useMutation({
    mutationFn: async () =>
      await api.lpClaimUnit({ branch, battalion, company, platoon }),
    onSuccess: () => invalidate(),
    onError: (e) => setClaimError(e instanceof Error ? e.message : "The claim failed. Try again."),
  });
  const join = useMutation({
    mutationFn: async () => await api.lpJoinUnit({ code }),
    onSuccess: () => invalidate(),
    onError: (e) => setJoinError(e instanceof Error ? e.message : "That join didn't go through. Try again."),
  });

  return (
    <div>
      <SectionHead
        title="Leadership Portal"
        sub="Your unit's command hub: roster, broadcasts, muster, taskings, events, and the unit store — all in one place."
      />
      <p className="mb-4 rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-sm leading-snug text-[var(--text)]">
        Unofficial comms only — the portal never replaces official channels, and no sensitive,
        operational, or classified information belongs here. Leadership is a gated role: a leader
        claims the unit and the join code does the rest.
      </p>

      <section aria-label="Claim your unit" className={`${cardCls} mb-4`}>
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Lead a unit? Claim it</h3>
        <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
          Pick your unit from the hierarchy. First claim wins — if your unit is already claimed,
          join below with its code, or ask the claiming leader for a co-leader invite code.
        </p>
        <div className="mt-3 grid gap-3">
          <div>
            <label htmlFor="lp-branch" className={labelCls}>Branch</label>
            <input id="lp-branch" {...FIELDS.lpClaimUnit.branch} value={branch} onChange={(e) => setBranch(e.target.value)} className={inputCls} placeholder="Marine Corps" />
          </div>
          <div>
            <label htmlFor="lp-battalion" className={labelCls}>Battalion / Regiment</label>
            <input id="lp-battalion" {...FIELDS.lpClaimUnit.battalion} value={battalion} onChange={(e) => setBattalion(e.target.value)} className={inputCls} placeholder="4th CEB" />
          </div>
          <div>
            <label htmlFor="lp-company" className={labelCls}>Company</label>
            <input id="lp-company" {...FIELDS.lpClaimUnit.company} value={company} onChange={(e) => setCompany(e.target.value)} className={inputCls} placeholder="A Co" />
          </div>
          <div>
            <label htmlFor="lp-platoon" className={labelCls}>Platoon (optional — leave blank to claim at company level)</label>
            <input id="lp-platoon" {...FIELDS.lpClaimUnit.platoon} value={platoon} onChange={(e) => setPlatoon(e.target.value)} className={inputCls} placeholder="1st Platoon" />
          </div>
        </div>
        <ErrNote error={claimError} />
        <button
          type="button"
          className={`${btnPrimary} mt-4 w-full`}
          disabled={claim.isPending || !branch.trim() || !battalion.trim() || !company.trim()}
          onClick={() => {
            setClaimError("");
            claim.mutate();
          }}
        >
          Claim this unit
        </button>
      </section>

      <section aria-label="Join with a code" className={cardCls}>
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Joining a unit? Enter the code</h3>
        <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
          Your leader has the code — it&apos;s also on the QR poster at the duty desk. A co-leader
          invite code joins you straight into the leaders role.
        </p>
        <div className="mt-3">
          <label htmlFor="lp-code" className={labelCls}>Unit join code or co-leader invite code</label>
          <input
            id="lp-code"
            {...FIELDS.lpJoinUnit.code}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={inputCls}
            placeholder="XXXX-XXXX"
            autoCapitalize="characters"
            autoComplete="off"
          />
        </div>
        <ErrNote error={joinError} />
        <button
          type="button"
          className={`${btnPrimary} mt-4 w-full`}
          disabled={join.isPending || code.trim().length < 4}
          onClick={() => {
            setJoinError("");
            join.mutate();
          }}
        >
          Join the unit
        </button>
      </section>
    </div>
  );
}

/* ---------------------------- Portal shell ---------------------------- */

type PortalTab =
  | "board"
  | "roster"
  | "broadcasts"
  | "chat"
  | "events"
  | "muster"
  | "polls"
  | "taskings"
  | "gauntlet"
  | "store"
  | "passdown";

function PortalHome({
  state,
  profile,
  go,
}: {
  state: LpState;
  profile: Profile;
  go: (v: string) => void;
}) {
  const unit = state.unit as LpUnit;
  const me = state.me as LpMember;
  const isLeader = me.role === "leader" || me.role === "leaders";
  const [tab, setTab] = useState<PortalTab>("board");
  const [showPoster, setShowPoster] = useState(false);
  const invalidate = useLpInvalidate();
  const [leaveError, setLeaveError] = useState("");
  const leave = useMutation({
    mutationFn: async () => await api.lpLeaveUnit({}),
    onSuccess: () => invalidate(),
    onError: (e) => setLeaveError(e instanceof Error ? e.message : "Couldn't leave the unit. Try again."),
  });
  const [confirmLeave, setConfirmLeave] = useState(false);

  const tabs: { key: PortalTab; label: string }[] = [
    { key: "board", label: "Board" },
    { key: "roster", label: "Roster" },
    { key: "broadcasts", label: "Broadcasts" },
    { key: "chat", label: "Chat" },
    { key: "events", label: "Events" },
    ...(isLeader ? [{ key: "muster" as PortalTab, label: "Muster" }] : []),
    { key: "polls", label: "Polls" },
    { key: "taskings", label: "Taskings" },
    { key: "gauntlet", label: "Gauntlet" },
    { key: "store", label: "Store" },
    ...(isLeader ? [{ key: "passdown" as PortalTab, label: "Passdown" }] : []),
  ];

  if (showPoster) {
    return <JoinPoster unit={unit} onBack={() => setShowPoster(false)} />;
  }

  return (
    <div>
      <SectionHead
        title={unit.name}
        sub={`${unit.branch} · You are ${me.role === "leader" ? "the claiming leader" : me.role === "leaders" ? "a leader" : "a member"}${placementLabel(me) ? ` · ${placementLabel(me)}` : ""}`}
      />
      <GauntletTrophyChip unitId={unit.id} />
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Leadership Portal sections">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            aria-label={`Open ${t.label}`}
            onClick={() => setTab(t.key)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${
              tab === t.key
                ? "bg-[var(--accent)] text-[var(--accent-text)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "board" && (
        <BoardTab state={state} isLeader={isLeader} go={go} onShowPoster={() => setShowPoster(true)} />
      )}
      {tab === "roster" && <RosterTab state={state} />}
      {tab === "broadcasts" && <BroadcastsTab state={state} />}
      {tab === "chat" && <ChatTab state={state} />}
      {tab === "events" && <EventsTab state={state} />}
      {tab === "muster" && isLeader && <MusterTab state={state} />}
      {tab === "polls" && <PollsTab state={state} />}
      {tab === "taskings" && <TaskingsTab state={state} />}
      {tab === "gauntlet" && <GauntletTab state={state} />}
      {tab === "store" && <StoreTab state={state} profileId={profile.id} />}
      {tab === "passdown" && isLeader && <PassdownTab />}

      <div className="mt-8 border-t border-[var(--border)] pt-4">
        {confirmLeave ? (
          <div>
            <p className="text-sm font-semibold text-[var(--text)]">
              {me.role === "leader"
                ? "You claimed this unit. Leaving closes the unit and its portal records — that can't be undone."
                : "Leave this unit? You'll lose access to its board, chat, and store until you join again."}
            </p>
            <ErrNote error={leaveError} />
            <div className="mt-3 flex gap-2">
              <button type="button" className={btnPrimary} disabled={leave.isPending} onClick={() => leave.mutate()}>
                Yes, leave
              </button>
              <button type="button" className={btnGhost} onClick={() => setConfirmLeave(false)}>
                Stay
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={btnSmall} aria-label="Leave this unit" onClick={() => setConfirmLeave(true)}>
            Leave this unit
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------- Board ------------------------------- */

function BoardTab({
  state,
  isLeader,
  go,
  onShowPoster,
}: {
  state: LpState;
  isLeader: boolean;
  go: (v: string) => void;
  onShowPoster: () => void;
}) {
  const unit = state.unit as LpUnit;
  const me = state.me as LpMember;
  const invalidate = useLpInvalidate();
  const [editing, setEditing] = useState(false);
  const [dutyPhone, setDutyPhone] = useState(unit.boardDutyPhone);
  const [chain, setChain] = useState(unit.boardChainOfCommand);
  const [formation, setFormation] = useState(unit.boardFormationDefaults);
  const [linksText, setLinksText] = useState(
    unit.boardLinks.map((l) => `${l.label} | ${l.url}`).join("\n"),
  );
  const [saveError, setSaveError] = useState("");
  const [rotateError, setRotateError] = useState("");

  const rollupQ = useQuery({
    queryKey: ["lp", "rollup", lpTodayKey()],
    queryFn: () => api.lpCheckinRollup({ dayKey: lpTodayKey() }),
    enabled: isLeader,
  });

  const save = useMutation({
    mutationFn: async () => {
      const links = linksText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [label = "", url = ""] = line.split("|").map((s) => s.trim());
          return { label, url };
        })
        .filter((l) => l.label && l.url);
      return await api.lpUpdateBoard({
        dutyPhone,
        chainOfCommand: chain,
        formationDefaults: formation,
        links,
      });
    },
    onSuccess: () => {
      setEditing(false);
      invalidate();
    },
    onError: (e) => setSaveError(e instanceof Error ? e.message : "The board didn't save. Try again."),
  });
  const rotate = useMutation({
    mutationFn: async () => await api.lpRotateJoinCode({}),
    onSuccess: () => invalidate(),
    onError: (e) => setRotateError(e instanceof Error ? e.message : "Couldn't rotate the code. Try again."),
  });

  const sponsor = state.roster.find((r) => r.profileId === me.sponsorProfileId);

  return (
    <div className="grid gap-4">
      {/* Welcome packet: the board + First 30 Days, with sponsor. */}
      <section aria-label="Your welcome packet" className={cardCls}>
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Welcome packet</h3>
        <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
          {sponsor
            ? `Your sponsor is ${memberLabel(sponsor)} — they're your first call for questions.`
            : "No sponsor assigned yet — your leader will line one up."}
          {state.sponsoringNames.length > 0
            ? ` You're sponsoring: ${state.sponsoringNames.join(", ")}.`
            : ""}
        </p>
        <button type="button" className={`${btnGhost} mt-3`} onClick={() => go("first30")}>
          Open the First 30 Days path →
        </button>
      </section>

      {isLeader && rollupQ.data ? (
        <section aria-label="Battle Buddy check-in rollup" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Today&apos;s check-ins</h3>
          <p className="mt-1 text-base text-[var(--text)]">
            {rollupQ.data.checkedIn} of {rollupQ.data.totalMembers} checked in ·{" "}
            {rollupQ.data.notCheckedIn} not yet
          </p>
          <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
            Counts only, by design — who and how they&apos;re doing stays on the Battle Buddy
            ladder. Muster is the named-accountability tool.
          </p>
        </section>
      ) : null}

      <section aria-label="Unit board" className={cardCls}>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Unit board</h3>
          {isLeader && !editing ? (
            <button type="button" className={btnSmall} aria-label="Edit the unit board" onClick={() => setEditing(true)}>
              Edit board
            </button>
          ) : null}
        </div>
        {editing ? (
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="lp-duty" className={labelCls}>Duty phone</label>
              <input id="lp-duty" {...FIELDS.lpUpdateBoard.dutyPhone} value={dutyPhone} onChange={(e) => setDutyPhone(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="lp-chain" className={labelCls}>Chain of command</label>
              <textarea id="lp-chain" {...FIELDS.lpUpdateBoard.chainOfCommand} value={chain} onChange={(e) => setChain(e.target.value)} className={inputCls} rows={4} />
            </div>
            <div>
              <label htmlFor="lp-formation" className={labelCls}>Formation defaults</label>
              <textarea id="lp-formation" {...FIELDS.lpUpdateBoard.formationDefaults} value={formation} onChange={(e) => setFormation(e.target.value)} className={inputCls} rows={3} placeholder="Weekday formation 0630, motor pool, cammies" />
            </div>
            <div>
              <label htmlFor="lp-links" className={labelCls}>Links — one per line, as Label | https://…</label>
              <textarea id="lp-links" value={linksText} onChange={(e) => setLinksText(e.target.value)} className={inputCls} rows={3} />
            </div>
            <ErrNote error={saveError} />
            <div className="flex gap-2">
              <button type="button" className={btnPrimary} disabled={save.isPending} onClick={() => { setSaveError(""); save.mutate(); }}>
                Save board
              </button>
              <button type="button" className={btnGhost} onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <dl className="mt-2 grid gap-3 text-base text-[var(--text)]">
            <div>
              <dt className="text-sm font-semibold text-[var(--dim)]">Duty phone</dt>
              <dd>{unit.boardDutyPhone || "Not posted yet"}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-[var(--dim)]">Chain of command</dt>
              <dd className="whitespace-pre-wrap">{unit.boardChainOfCommand || "Not posted yet"}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-[var(--dim)]">Formation defaults</dt>
              <dd className="whitespace-pre-wrap">{unit.boardFormationDefaults || "Not posted yet"}</dd>
            </div>
            {unit.boardLinks.length > 0 ? (
              <div>
                <dt className="text-sm font-semibold text-[var(--dim)]">Links</dt>
                <dd>
                  <ul className="grid gap-1">
                    {unit.boardLinks.map((l, i) => (
                      <li key={i}>
                        <a href={l.url} target="_blank" rel="noreferrer" className="font-semibold text-[var(--accent-word)] underline">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ) : null}
          </dl>
        )}
      </section>

      {isLeader && unit.joinCode ? (
        <section aria-label="Join codes" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Grow the roster</h3>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Member join code:{" "}
            <span className="font-display text-base font-bold tracking-widest text-[var(--text)]">
              {groupCode(unit.joinCode)}
            </span>
          </p>
          {unit.leaderInviteCode ? (
            <p className="mt-1 text-sm text-[var(--dim)]">
              Co-leader invite code (grants the leaders role — hand it only to your NCOs/officers):{" "}
              <span className="font-display text-base font-bold tracking-widest text-[var(--text)]">
                {groupCode(unit.leaderInviteCode)}
              </span>
            </p>
          ) : null}
          <ErrNote error={rotateError} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btnGhost} onClick={onShowPoster}>
              QR join poster
            </button>
            {me.role === "leader" ? (
              <button
                type="button"
                className={btnGhost}
                disabled={rotate.isPending}
                onClick={() => { setRotateError(""); rotate.mutate(); }}
              >
                Rotate join code
              </button>
            ) : null}
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Rotating kills the old code (and the old poster) immediately — print a fresh poster after.
          </p>
        </section>
      ) : null}
    </div>
  );
}

/* ----------------------------- QR poster ----------------------------- */

function JoinPoster({ unit, onBack }: { unit: LpUnit; onBack: () => void }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toString(unit.joinCode, { type: "svg", margin: 1, width: 320 })
      .then((s) => {
        if (live) setSvg(s);
      })
      .catch(() => {
        if (live) setSvg("");
      });
    return () => {
      live = false;
    };
  }, [unit.joinCode]);
  return (
    <div>
      <button type="button" className={`${btnGhost} mb-4`} aria-label="Back to the unit board" onClick={onBack}>
        ← Back to board
      </button>
      <div className={`${cardCls} text-center`} aria-label="Printable QR join poster">
        <p className="font-display text-2xl font-bold text-[var(--text)]">Join {unit.name}</p>
        <p className="mt-1 text-base text-[var(--dim)]">on Battle Book</p>
        <div className="mx-auto my-5 w-64 max-w-full bg-white p-3" aria-hidden={svg ? undefined : true}>
          {svg ? (
            <div dangerouslySetInnerHTML={{ __html: svg }} />
          ) : (
            <p className="py-16 text-sm text-black">QR unavailable — use the code below.</p>
          )}
        </div>
        <p className="font-display text-3xl font-bold tracking-[0.2em] text-[var(--text)]">
          {groupCode(unit.joinCode)}
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-snug text-[var(--dim)]">
          Scan the code, or open Battle Book → More → Leadership Portal → “Joining a unit?” and type
          the code. Post this at the duty desk or barracks board.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------- Roster ------------------------------ */

function RosterTab({ state }: { state: LpState }) {
  const me = state.me as LpMember;
  const isLeader = me.role === "leader" || me.role === "leaders";
  const isClaimer = me.role === "leader";

  const groups = useMemo(() => {
    const map = new Map<string, LpMember[]>();
    for (const m of state.roster) {
      const key = m.platoon || "Unassigned platoon";
      const arr = map.get(key) ?? [];
      arr.push(m);
      map.set(key, arr);
    }
    return [...map.entries()];
  }, [state.roster]);

  return (
    <div className="grid gap-4">
      <p className="text-sm leading-snug text-[var(--dim)]">
        {state.roster.length} on the roster. Placement (platoon · squad · fire team) drives chat
        rooms, platoon broadcasts, and who sees taskings in the chain.
        {isLeader ? " New joins land unplaced — place them and assign a sponsor." : ""}
      </p>
      {groups.map(([platoon, members]) => (
        <section key={platoon} aria-label={`Roster — ${platoon}`} className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">{platoon}</h3>
          <ul className="mt-2 grid gap-3">
            {members.map((m) => (
              <RosterRow
                key={m.id}
                member={m}
                roster={state.roster}
                isLeader={isLeader}
                isClaimer={isClaimer}
                isMe={m.profileId === me.profileId}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function RosterRow({
  member,
  roster,
  isLeader,
  isClaimer,
  isMe,
}: {
  member: LpMember;
  roster: LpMember[];
  isLeader: boolean;
  isClaimer: boolean;
  isMe: boolean;
}) {
  const invalidate = useLpInvalidate();
  const [editing, setEditing] = useState(false);
  const [platoon, setPlatoon] = useState(member.platoon);
  const [squad, setSquad] = useState(member.squad);
  const [fireTeam, setFireTeam] = useState(member.fireTeam);
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);

  const onErr = (e: unknown) =>
    setError(e instanceof Error ? e.message : "That didn't save. Try again.");
  const placement = useMutation({
    mutationFn: async () =>
      await api.lpSetMemberPlacement({ memberId: member.id, platoon, squad, fireTeam }),
    onSuccess: () => {
      setEditing(false);
      invalidate();
    },
    onError: onErr,
  });
  const role = useMutation({
    mutationFn: async (next: "leaders" | "member") =>
      await api.lpSetMemberRole({ memberId: member.id, role: next }),
    onSuccess: () => invalidate(),
    onError: onErr,
  });
  const sponsor = useMutation({
    mutationFn: async (sponsorProfileId: number | null) =>
      await api.lpAssignSponsor({ memberId: member.id, sponsorProfileId }),
    onSuccess: () => invalidate(),
    onError: onErr,
  });
  const remove = useMutation({
    mutationFn: async () => await api.lpRemoveMember({ memberId: member.id }),
    onSuccess: () => invalidate(),
    onError: onErr,
  });

  const roleBadge =
    member.role === "leader" ? "LEADER" : member.role === "leaders" ? "LEADERS" : null;

  return (
    <li className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-display text-base font-bold text-[var(--text)]">
          {memberLabel(member)}
          {isMe ? " (you)" : ""}
        </span>
        {roleBadge ? (
          <span className="rounded bg-[var(--accent)] px-2 py-0.5 text-xs font-bold text-[var(--accent-text)]">
            {roleBadge}
          </span>
        ) : null}
      </div>
      <p className="mt-0.5 text-sm text-[var(--dim)]">
        {placementLabel(member) || "Not placed yet"}
        {member.sponsorName ? ` · Sponsor: ${member.sponsorName}` : " · No sponsor yet"}
      </p>
      <ErrNote error={error} />
      {isLeader ? (
        <div className="mt-2">
          {editing ? (
            <div className="grid gap-2">
              <div>
                <label htmlFor={`lp-pl-${member.id}`} className={labelCls}>Platoon</label>
                <input id={`lp-pl-${member.id}`} {...FIELDS.lpSetMemberPlacement.platoon} value={platoon} onChange={(e) => setPlatoon(e.target.value)} className={inputCls} placeholder="1st Platoon" />
              </div>
              <div>
                <label htmlFor={`lp-sq-${member.id}`} className={labelCls}>Squad</label>
                <input id={`lp-sq-${member.id}`} {...FIELDS.lpSetMemberPlacement.squad} value={squad} onChange={(e) => setSquad(e.target.value)} className={inputCls} placeholder="1st Squad" />
              </div>
              <div>
                <label htmlFor={`lp-ft-${member.id}`} className={labelCls}>Fire team</label>
                <input id={`lp-ft-${member.id}`} {...FIELDS.lpSetMemberPlacement.fireTeam} value={fireTeam} onChange={(e) => setFireTeam(e.target.value)} className={inputCls} placeholder="Team 1" />
              </div>
              <div className="flex gap-2">
                <button type="button" className={btnSmall} disabled={placement.isPending} onClick={() => { setError(""); placement.mutate(); }}>
                  Save placement
                </button>
                <button type="button" className={btnSmall} onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={btnSmall} aria-label={`Edit placement for ${memberLabel(member)}`} onClick={() => setEditing(true)}>
                Placement
              </button>
              <label className="sr-only" htmlFor={`lp-sponsor-${member.id}`}>
                Sponsor for {memberLabel(member)}
              </label>
              <select
                id={`lp-sponsor-${member.id}`}
                aria-label={`Sponsor for ${memberLabel(member)}`}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-sm text-[var(--text)]"
                value={member.sponsorProfileId ?? ""}
                onChange={(e) => {
                  setError("");
                  sponsor.mutate(e.target.value === "" ? null : Number(e.target.value));
                }}
              >
                <option value="">Sponsor: none</option>
                {roster
                  .filter((r) => r.profileId !== member.profileId)
                  .map((r) => (
                    <option key={r.id} value={r.profileId}>
                      Sponsor: {memberLabel(r)}
                    </option>
                  ))}
              </select>
              {isClaimer && member.role !== "leader" ? (
                <>
                  {member.role === "member" ? (
                    <button type="button" className={btnSmall} aria-label={`Promote ${memberLabel(member)} to leaders`} disabled={role.isPending} onClick={() => { setError(""); role.mutate("leaders"); }}>
                      Promote to leaders
                    </button>
                  ) : (
                    <button type="button" className={btnSmall} aria-label={`Return ${memberLabel(member)} to member`} disabled={role.isPending} onClick={() => { setError(""); role.mutate("member"); }}>
                      Back to member
                    </button>
                  )}
                  {!isMe ? (
                    confirmRemove ? (
                      <span className="flex gap-2">
                        <button type="button" className={btnSmall} aria-label={`Confirm removing ${memberLabel(member)}`} disabled={remove.isPending} onClick={() => { setError(""); remove.mutate(); }}>
                          Confirm remove
                        </button>
                        <button type="button" className={btnSmall} onClick={() => setConfirmRemove(false)}>
                          Keep
                        </button>
                      </span>
                    ) : (
                      <button type="button" className={btnSmall} aria-label={`Remove ${memberLabel(member)} from the unit`} onClick={() => setConfirmRemove(true)}>
                        Remove
                      </button>
                    )
                  ) : null}
                </>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </li>
  );
}

/* ----------------------------- Broadcasts ---------------------------- */

function BroadcastsTab({ state }: { state: LpState }) {
  const me = state.me as LpMember;
  const isLeader = me.role === "leader" || me.role === "leaders";
  const invalidate = useLpInvalidate();
  const listQ = useQuery({ queryKey: ["lp", "broadcasts"], queryFn: () => api.lpListBroadcasts({}) });
  const [audience, setAudience] = useState<"unit" | "platoon" | "leaders">("unit");
  const [platoon, setPlatoon] = useState(me.platoon);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [ackRequired, setAckRequired] = useState(true);
  const [error, setError] = useState("");

  const platoons = useMemo(
    () => [...new Set(state.roster.map((r) => r.platoon).filter((p) => p.trim() !== ""))],
    [state.roster],
  );

  const post = useMutation({
    mutationFn: async () =>
      await api.lpPostBroadcast({ audience, platoon, title, body, ackRequired }),
    onSuccess: () => {
      setTitle("");
      setBody("");
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "The broadcast didn't post. Try again."),
  });
  const ack = useMutation({
    mutationFn: async (broadcastId: number) => await api.lpAckBroadcast({ broadcastId }),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Couldn't acknowledge. Try again."),
  });

  return (
    <div className="grid gap-4">
      {isLeader ? (
        <section aria-label="Post a broadcast" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Put out the word</h3>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Broadcasts are one-way — the official word, not a thread. Chat is under the Chat tab.
          </p>
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="lp-bc-audience" className={labelCls}>Audience</label>
              <select
                id="lp-bc-audience"
                aria-label="Broadcast audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value as "unit" | "platoon" | "leaders")}
                className={inputCls}
              >
                <option value="unit">Whole unit</option>
                <option value="platoon">One platoon</option>
                <option value="leaders">Leaders channel</option>
              </select>
            </div>
            {audience === "platoon" ? (
              <div>
                <label htmlFor="lp-bc-platoon" className={labelCls}>Platoon</label>
                <select
                  id="lp-bc-platoon"
                  aria-label="Platoon for this broadcast"
                  value={platoon}
                  onChange={(e) => setPlatoon(e.target.value)}
                  className={inputCls}
                >
                  <option value="">Pick a platoon</option>
                  {platoons.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            ) : null}
            <div>
              <label htmlFor="lp-bc-title" className={labelCls}>Title</label>
              <input id="lp-bc-title" {...FIELDS.lpPostBroadcast.title} value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="Formation moved to 0600" />
            </div>
            <div>
              <label htmlFor="lp-bc-body" className={labelCls}>The word</label>
              <textarea id="lp-bc-body" {...FIELDS.lpPostBroadcast.body} value={body} onChange={(e) => setBody(e.target.value)} className={inputCls} rows={3} />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <input type="checkbox" checked={ackRequired} onChange={(e) => setAckRequired(e.target.checked)} className="h-5 w-5" />
              Ask for an acknowledge tap
            </label>
          </div>
          <ErrNote error={error} />
          <button
            type="button"
            className={`${btnPrimary} mt-3`}
            disabled={post.isPending || !title.trim() || !body.trim() || (audience === "platoon" && !platoon)}
            onClick={() => { setError(""); post.mutate(); }}
          >
            Post broadcast
          </button>
        </section>
      ) : null}

      <section aria-label="Broadcasts" className="grid gap-3">
        {listQ.isPending ? <p className="text-sm text-[var(--dim)]">Loading broadcasts…</p> : null}
        {(listQ.data?.broadcasts ?? []).length === 0 && !listQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">No broadcasts yet.</p>
        ) : null}
        {(listQ.data?.broadcasts ?? []).map((b: LpBroadcast) => (
          <article key={b.id} className={cardCls}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--dim)]">
                {b.audience === "unit" ? "WHOLE UNIT" : b.audience === "leaders" ? "LEADERS" : b.platoon.toUpperCase()}
              </span>
              <span className="text-xs text-[var(--dim)]">{fmtDateTime(b.createdAt)}</span>
            </div>
            <h4 className="font-display mt-1 text-base font-bold text-[var(--text)]">{b.title}</h4>
            <p className="mt-1 whitespace-pre-wrap text-base text-[var(--text)]">{b.body}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">— {b.authorName}</p>
            {b.ackRequired ? (
              <div className="mt-3">
                {b.ackedByMe ? (
                  <p className="text-sm font-semibold text-[var(--accent-word)]">
                    ✓ You acknowledged · {b.ackCount} total
                  </p>
                ) : (
                  <button
                    type="button"
                    className={btnPrimary}
                    aria-label={`Acknowledge: ${b.title}`}
                    disabled={ack.isPending}
                    onClick={() => { setError(""); ack.mutate(b.id); }}
                  >
                    Acknowledge
                  </button>
                )}
                {isLeader && b.ackNames.length > 0 ? (
                  <p className="mt-2 text-sm text-[var(--dim)]">
                    Seen by: {b.ackNames.join(", ")}
                  </p>
                ) : null}
              </div>
            ) : null}
          </article>
        ))}
      </section>
    </div>
  );
}

/* -------------------------------- Chat ------------------------------- */

const OPSEC_NOTE =
  "OPSEC: unofficial comms only. Nothing sensitive, operational, or classified — ever. If it would matter to an adversary, it doesn't go here; use official channels.";

function ChatTab({ state }: { state: LpState }) {
  const me = state.me as LpMember;
  const isLeader = me.role === "leader" || me.role === "leaders";
  const invalidate = useLpInvalidate();
  const roomsQ = useQuery({ queryKey: ["lp", "rooms"], queryFn: () => api.lpGetRooms({}) });
  const rooms = roomsQ.data?.rooms ?? [];
  const [selectedKey, setSelectedKey] = useState<string>("");
  const selected: LpRoom | undefined =
    rooms.find((r) => `${r.kind}:${r.key}:${r.crossRoomId ?? ""}` === selectedKey) ?? rooms[0];
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [roomName, setRoomName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [roomError, setRoomError] = useState("");

  const messagesQ = useQuery({
    queryKey: ["lp", "messages", selected?.kind ?? "", selected?.key ?? "", selected?.crossRoomId ?? 0],
    queryFn: () =>
      api.lpGetMessages({
        roomKind: (selected as LpRoom).kind,
        roomKey: (selected as LpRoom).key,
        crossRoomId: (selected as LpRoom).crossRoomId,
      }),
    enabled: Boolean(selected),
  });
  const post = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error("Pick a room first.");
      return await api.lpPostMessage({
        roomKind: selected.kind,
        roomKey: selected.key,
        crossRoomId: selected.crossRoomId,
        body: draft,
      });
    },
    onSuccess: () => {
      setDraft("");
      void messagesQ.refetch();
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "The message didn't send. Try again."),
  });
  const createRoom = useMutation({
    mutationFn: async () => await api.lpCreateCrossRoom({ name: roomName }),
    onSuccess: () => {
      setRoomName("");
      invalidate();
    },
    onError: (e) => setRoomError(e instanceof Error ? e.message : "Couldn't create the room. Try again."),
  });
  const joinRoom = useMutation({
    mutationFn: async () => await api.lpJoinCrossRoom({ code: roomCode }),
    onSuccess: () => {
      setRoomCode("");
      invalidate();
    },
    onError: (e) => setRoomError(e instanceof Error ? e.message : "Couldn't join that room. Try again."),
  });

  return (
    <div className="grid gap-4">
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Chat rooms">
        {rooms.map((r) => {
          const id = `${r.kind}:${r.key}:${r.crossRoomId ?? ""}`;
          const active = selected && `${selected.kind}:${selected.key}:${selected.crossRoomId ?? ""}` === id;
          return (
            <button
              key={id}
              type="button"
              aria-label={`Open chat room ${r.name}`}
              aria-pressed={Boolean(active)}
              onClick={() => setSelectedKey(id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${
                active
                  ? "bg-[var(--accent)] text-[var(--accent-text)]"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {r.name}
              {r.kind === "cross" ? " · cross-unit" : ""}
            </button>
          );
        })}
        {rooms.length === 0 && !roomsQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">
            No chat rooms yet — rooms follow your roster placement. Ask a leader to place you in a
            platoon, squad, or fire team.
          </p>
        ) : null}
      </div>

      {selected ? (
        <section aria-label={`Messages — ${selected.name}`} className={cardCls}>
          {selected.kind === "leaders" || selected.kind === "cross" ? (
            <p className="mb-3 rounded-[var(--radius)] bg-[var(--amber-bg)] p-3 text-sm font-semibold leading-snug text-[var(--text)]">
              📌 {OPSEC_NOTE}
            </p>
          ) : null}
          {selected.kind === "cross" ? (
            <p className="mb-3 text-sm text-[var(--dim)]">
              Room code (share it leader-to-leader — there is no directory):{" "}
              <span className="font-display font-bold tracking-widest text-[var(--text)]">
                {groupCode(selected.code)}
              </span>
            </p>
          ) : null}
          <ul className="grid max-h-96 gap-3 overflow-y-auto pr-1">
            {(messagesQ.data?.messages ?? []).map((m) => (
              <li key={m.id} className={m.mine ? "text-right" : ""}>
                <div
                  className={`inline-block max-w-[85%] rounded-[var(--radius)] p-3 text-left ${
                    m.mine ? "bg-[var(--accent)] text-[var(--accent-text)]" : "bg-[var(--surface2)] text-[var(--text)]"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-base">{m.body}</p>
                  <p className={`mt-1 text-xs ${m.mine ? "opacity-80" : "text-[var(--dim)]"}`}>
                    {m.authorName} · {fmtDateTime(m.createdAt)}
                  </p>
                </div>
              </li>
            ))}
            {(messagesQ.data?.messages ?? []).length === 0 && !messagesQ.isPending ? (
              <li className="text-sm text-[var(--dim)]">No messages yet — start the conversation.</li>
            ) : null}
          </ul>
          <div className="mt-3">
            <label htmlFor="lp-chat-draft" className={labelCls}>Message {selected.name}</label>
            <textarea
              id="lp-chat-draft"
              {...FIELDS.lpPostMessage.body}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className={inputCls}
              rows={2}
            />
            <ErrNote error={error} />
            <button
              type="button"
              className={`${btnPrimary} mt-2`}
              disabled={post.isPending || !draft.trim()}
              onClick={() => { setError(""); post.mutate(); }}
            >
              Send
            </button>
          </div>
        </section>
      ) : null}

      {isLeader ? (
        <section aria-label="Cross-unit leaders rooms" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Leaders in other units</h3>
          <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
            Cross-unit rooms exist only by shared code — there&apos;s no directory of leaders. Create
            a room and hand the code to the leaders you want in it, or join one with a code you were given.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="lp-room-name" className={labelCls}>New room name</label>
              <input id="lp-room-name" {...FIELDS.lpCreateCrossRoom.name} value={roomName} onChange={(e) => setRoomName(e.target.value)} className={inputCls} placeholder="4th CEB leaders" />
              <button type="button" className={`${btnGhost} mt-2`} disabled={createRoom.isPending || !roomName.trim()} onClick={() => { setRoomError(""); createRoom.mutate(); }}>
                Create room
              </button>
            </div>
            <div>
              <label htmlFor="lp-room-code" className={labelCls}>Join with a room code</label>
              <input id="lp-room-code" {...FIELDS.lpJoinCrossRoom.code} value={roomCode} onChange={(e) => setRoomCode(e.target.value)} className={inputCls} placeholder="XXXX-XXXX" autoCapitalize="characters" autoComplete="off" />
              <button type="button" className={`${btnGhost} mt-2`} disabled={joinRoom.isPending || roomCode.trim().length < 4} onClick={() => { setRoomError(""); joinRoom.mutate(); }}>
                Join room
              </button>
            </div>
          </div>
          <ErrNote error={roomError} />
        </section>
      ) : null}
    </div>
  );
}

/* ------------------------------- Events ------------------------------ */

function EventsTab({ state }: { state: LpState }) {
  const me = state.me as LpMember;
  const isLeader = me.role === "leader" || me.role === "leaders";
  const invalidate = useLpInvalidate();
  const listQ = useQuery({ queryKey: ["lp", "events"], queryFn: () => api.lpListEvents({}) });
  const [title, setTitle] = useState("");
  const [dateText, setDateText] = useState("");
  const [timeText, setTimeText] = useState("");
  const [location, setLocation] = useState("");
  const [uniform, setUniform] = useState("");
  const [bring, setBring] = useState("");
  const [costText, setCostText] = useState("");
  const [familyEvent, setFamilyEvent] = useState(false);
  const [error, setError] = useState("");

  const create = useMutation({
    mutationFn: async () =>
      await api.lpCreateEvent({ title, dateText, timeText, location, uniform, bring, costText, familyEvent }),
    onSuccess: () => {
      setTitle(""); setDateText(""); setTimeText(""); setLocation(""); setUniform(""); setBring(""); setCostText(""); setFamilyEvent(false);
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "The event didn't save. Try again."),
  });

  return (
    <div className="grid gap-4">
      {isLeader ? (
        <section aria-label="Post an event" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Post an event</h3>
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="lp-ev-title" className={labelCls}>Event</label>
              <input id="lp-ev-title" {...FIELDS.lpCreateEvent.title} value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="Unit family day" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="lp-ev-date" className={labelCls}>Date</label>
                <input id="lp-ev-date" type="date" value={dateText} onChange={(e) => setDateText(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="lp-ev-time" className={labelCls}>Time</label>
                <input id="lp-ev-time" {...FIELDS.lpCreateEvent.timeText} value={timeText} onChange={(e) => setTimeText(e.target.value)} className={inputCls} placeholder="1000" />
              </div>
            </div>
            <div>
              <label htmlFor="lp-ev-loc" className={labelCls}>Location</label>
              <input id="lp-ev-loc" {...FIELDS.lpCreateEvent.location} value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="lp-ev-uniform" className={labelCls}>Uniform</label>
              <input id="lp-ev-uniform" {...FIELDS.lpCreateEvent.uniform} value={uniform} onChange={(e) => setUniform(e.target.value)} className={inputCls} placeholder="Cammies / Dress Blues" />
            </div>
            <div>
              <label htmlFor="lp-ev-bring" className={labelCls}>What to bring</label>
              <input id="lp-ev-bring" {...FIELDS.lpCreateEvent.bring} value={bring} onChange={(e) => setBring(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="lp-ev-cost" className={labelCls}>Cost (if any)</label>
              <input id="lp-ev-cost" {...FIELDS.lpCreateEvent.costText} value={costText} onChange={(e) => setCostText(e.target.value)} className={inputCls} placeholder="$45 per ticket" />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <input type="checkbox" checked={familyEvent} onChange={(e) => setFamilyEvent(e.target.checked)} className="h-5 w-5" />
              Family event (RSVPs include a family headcount)
            </label>
          </div>
          <ErrNote error={error} />
          <button type="button" className={`${btnPrimary} mt-3`} disabled={create.isPending || !title.trim()} onClick={() => { setError(""); create.mutate(); }}>
            Post event
          </button>
        </section>
      ) : null}

      <section aria-label="Unit events" className="grid gap-3">
        {(listQ.data?.events ?? []).length === 0 && !listQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">No events posted yet.</p>
        ) : null}
        {(listQ.data?.events ?? []).map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
      </section>
    </div>
  );
}

function EventCard({ event }: { event: LpEvent }) {
  const invalidate = useLpInvalidate();
  const [memberCount, setMemberCount] = useState(event.myMemberCount ?? 1);
  const [familyCount, setFamilyCount] = useState(event.myFamilyCount ?? 0);
  const [error, setError] = useState("");
  const rsvp = useMutation({
    mutationFn: async (counts: { memberCount: number; familyCount: number }) =>
      await api.lpRsvpEvent({ eventId: event.id, ...counts }),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Your RSVP didn't save. Try again."),
  });
  const going = event.myMemberCount !== null;
  return (
    <article className={cardCls}>
      <h4 className="font-display text-base font-bold text-[var(--text)]">{event.title}</h4>
      <p className="mt-1 text-sm font-semibold text-[var(--accent-word)]">
        {fmtEventDate(event.dateText)}{event.timeText ? ` · ${event.timeText}` : ""}
      </p>
      <dl className="mt-2 grid gap-1 text-sm text-[var(--text)]">
        {event.location ? <div><dt className="inline font-semibold text-[var(--dim)]">Where: </dt><dd className="inline">{event.location}</dd></div> : null}
        {event.uniform ? <div><dt className="inline font-semibold text-[var(--dim)]">Uniform: </dt><dd className="inline">{event.uniform}</dd></div> : null}
        {event.bring ? <div><dt className="inline font-semibold text-[var(--dim)]">Bring: </dt><dd className="inline">{event.bring}</dd></div> : null}
        {event.costText ? <div><dt className="inline font-semibold text-[var(--dim)]">Cost: </dt><dd className="inline">{event.costText}</dd></div> : null}
      </dl>
      <p className="mt-2 text-sm text-[var(--dim)]">
        Going: {event.memberTotal} member{event.memberTotal === 1 ? "" : "s"}
        {event.familyEvent ? ` + ${event.familyTotal} family` : ""} (headcount only — no guest names)
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`lp-rsvp-m-${event.id}`} className={labelCls}>Members</label>
          <input id={`lp-rsvp-m-${event.id}`} type="number" {...FIELDS.lpRsvpEvent.memberCount} value={memberCount} onChange={(e) => setMemberCount(Number(e.target.value))} className="w-20 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)]" />
        </div>
        {event.familyEvent ? (
          <div>
            <label htmlFor={`lp-rsvp-f-${event.id}`} className={labelCls}>Family</label>
            <input id={`lp-rsvp-f-${event.id}`} type="number" {...FIELDS.lpRsvpEvent.familyCount} value={familyCount} onChange={(e) => setFamilyCount(Number(e.target.value))} className="w-20 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)]" />
          </div>
        ) : null}
        <button
          type="button"
          className={btnPrimary}
          aria-label={`Save RSVP for ${event.title}`}
          disabled={rsvp.isPending}
          onClick={() => { setError(""); rsvp.mutate({ memberCount, familyCount: event.familyEvent ? familyCount : 0 }); }}
        >
          {going ? "Update RSVP" : "RSVP"}
        </button>
        {going ? (
          <button
            type="button"
            className={btnGhost}
            aria-label={`Cancel RSVP for ${event.title}`}
            disabled={rsvp.isPending}
            onClick={() => { setError(""); rsvp.mutate({ memberCount: 0, familyCount: 0 }); }}
          >
            Can&apos;t make it
          </button>
        ) : null}
      </div>
      <ErrNote error={error} />
    </article>
  );
}

/* ------------------------------- Muster ------------------------------ */

type MusterStatus = "present" | "accounted" | "ua" | "unknown" | "other";
const MUSTER_STATUSES: { key: MusterStatus; label: string }[] = [
  { key: "present", label: "Present" },
  { key: "accounted", label: "Accounted for" },
  { key: "ua", label: "UA" },
  { key: "unknown", label: "Unknown" },
  { key: "other", label: "Other" },
];

function MusterTab({ state }: { state: LpState }) {
  const invalidate = useLpInvalidate();
  const historyQ = useQuery({ queryKey: ["lp", "musters"], queryFn: () => api.lpListMusters({}) });
  const [taking, setTaking] = useState(false);
  const [label, setLabel] = useState("");
  const [scope, setScope] = useState("");
  const [marks, setMarks] = useState<Record<number, { status: MusterStatus; note: string }>>({});
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  const platoons = useMemo(
    () => [...new Set(state.roster.map((r) => r.platoon).filter((p) => p.trim() !== ""))],
    [state.roster],
  );
  const scoped = scope ? state.roster.filter((r) => r.platoon === scope) : state.roster;

  const startMuster = () => {
    const init: Record<number, { status: MusterStatus; note: string }> = {};
    for (const m of scoped) init[m.profileId] = { status: "present", note: "" };
    setMarks(init);
    setTaking(true);
  };
  const counts = useMemo(() => {
    const c: Record<MusterStatus, number> = { present: 0, accounted: 0, ua: 0, unknown: 0, other: 0 };
    for (const m of scoped) {
      const mark = marks[m.profileId];
      if (mark) c[mark.status] += 1;
    }
    return c;
  }, [marks, scoped]);

  const save = useMutation({
    mutationFn: async () =>
      await api.lpSaveMuster({
        label,
        scopeLabel: scope || "Whole unit",
        marks: scoped.map((m) => ({
          profileId: m.profileId,
          status: marks[m.profileId]?.status ?? "present",
          note: marks[m.profileId]?.note ?? "",
        })),
      }),
    onSuccess: () => {
      setTaking(false);
      setLabel("");
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "The muster didn't save. Try again."),
  });

  return (
    <div className="grid gap-4">
      {!taking ? (
        <section aria-label="Start a muster" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Take a muster</h3>
          <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
            The roster loads pre-marked Present — call the names, fix the exceptions, save. UA and
            Unknown collect into a follow-up list automatically.
          </p>
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="lp-mu-label" className={labelCls}>Label</label>
              <input id="lp-mu-label" {...FIELDS.lpSaveMuster.label} value={label} onChange={(e) => setLabel(e.target.value)} className={inputCls} placeholder="Morning formation" />
            </div>
            <div>
              <label htmlFor="lp-mu-scope" className={labelCls}>Who</label>
              <select id="lp-mu-scope" aria-label="Muster scope" value={scope} onChange={(e) => setScope(e.target.value)} className={inputCls}>
                <option value="">Whole unit</option>
                {platoons.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="button" className={`${btnPrimary} mt-3`} onClick={startMuster}>
            Start muster ({scoped.length})
          </button>
        </section>
      ) : (
        <section aria-label="Muster in progress" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">
            {label || "Muster"} — {scope || "Whole unit"}
          </h3>
          <p className="mt-1 text-sm font-semibold text-[var(--text)]" role="status">
            Present {counts.present} · Accounted {counts.accounted} · UA {counts.ua} · Unknown{" "}
            {counts.unknown} · Other {counts.other} — of {scoped.length}
          </p>
          <button
            type="button"
            className={`${btnGhost} mt-2`}
            onClick={() => {
              const all: Record<number, { status: MusterStatus; note: string }> = {};
              for (const m of scoped) all[m.profileId] = { status: "present", note: marks[m.profileId]?.note ?? "" };
              setMarks(all);
            }}
          >
            Mark all present
          </button>
          <ul className="mt-3 grid gap-3">
            {scoped.map((m) => {
              const mark = marks[m.profileId] ?? { status: "present" as MusterStatus, note: "" };
              return (
                <li key={m.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface2)] p-3">
                  <p className="font-display text-base font-bold text-[var(--text)]">
                    {memberLabel(m)}
                    <span className="ml-2 text-sm font-semibold text-[var(--dim)]">{placementLabel(m)}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Status for ${memberLabel(m)}`}>
                    {MUSTER_STATUSES.map((s) => (
                      <button
                        key={s.key}
                        type="button"
                        aria-label={`Mark ${memberLabel(m)} as ${s.label}`}
                        aria-pressed={mark.status === s.key}
                        onClick={() => setMarks((prev) => ({ ...prev, [m.profileId]: { ...mark, status: s.key } }))}
                        className={`min-h-11 rounded-full px-3 py-2 text-sm font-bold ${
                          mark.status === s.key
                            ? s.key === "ua" || s.key === "unknown"
                              ? "bg-[var(--red)] text-white"
                              : "bg-[var(--accent)] text-[var(--accent-text)]"
                            : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  {mark.status === "other" ? (
                    <div className="mt-2">
                      <label htmlFor={`lp-mu-note-${m.id}`} className={labelCls}>Note (sick call, appointment, leave…)</label>
                      <input
                        id={`lp-mu-note-${m.id}`}
                        value={mark.note}
                        onChange={(e) => setMarks((prev) => ({ ...prev, [m.profileId]: { ...mark, note: e.target.value } }))}
                        className={inputCls}
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <ErrNote error={error} />
          <div className="mt-4 flex gap-2">
            <button type="button" className={btnPrimary} disabled={save.isPending} onClick={() => { setError(""); save.mutate(); }}>
              Save muster
            </button>
            <button type="button" className={btnGhost} onClick={() => setTaking(false)}>
              Discard
            </button>
          </div>
        </section>
      )}

      <section aria-label="Muster history" className="grid gap-3">
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Accountability history</h3>
        {(historyQ.data?.musters ?? []).length === 0 && !historyQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">No musters saved yet.</p>
        ) : null}
        {(historyQ.data?.musters ?? []).map((m) => (
          <MusterHistoryCard
            key={m.id}
            muster={m}
            open={openId === m.id}
            onToggle={() => setOpenId(openId === m.id ? null : m.id)}
          />
        ))}
      </section>
    </div>
  );
}

function MusterHistoryCard({
  muster,
  open,
  onToggle,
}: {
  muster: LpMuster;
  open: boolean;
  onToggle: () => void;
}) {
  const invalidate = useLpInvalidate();
  const [error, setError] = useState("");
  const detailQ = useQuery({
    queryKey: ["lp", "muster", muster.id],
    queryFn: () => api.lpGetMuster({ musterId: muster.id }),
    enabled: open,
  });
  const share = useMutation({
    mutationFn: async () => await api.lpShareMuster({ musterId: muster.id }),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Couldn't share it. Try again."),
  });
  return (
    <article className={cardCls}>
      <button type="button" className="w-full text-left" aria-label={`Muster details: ${muster.label || "Muster"} ${fmtDateTime(muster.createdAt)}`} aria-expanded={open} onClick={onToggle}>
        <p className="font-display text-base font-bold text-[var(--text)]">
          {muster.label || "Muster"} · {fmtDateTime(muster.createdAt)}
        </p>
        <p className="mt-0.5 text-sm text-[var(--dim)]">
          {muster.scopeLabel} · by {muster.takenByName} · Present {muster.present} · Accounted{" "}
          {muster.accounted} · UA {muster.ua} · Unknown {muster.unknown} · Other {muster.other} of{" "}
          {muster.total}
          {muster.followUpCount > 0 ? ` · ${muster.followUpCount} follow-up${muster.followUpCount === 1 ? "" : "s"}` : ""}
        </p>
      </button>
      {open ? (
        <div className="mt-3">
          {detailQ.data ? (
            <>
              {detailQ.data.followUps.length > 0 ? (
                <div className="rounded-[var(--radius)] bg-[var(--red-bg)] p-3">
                  <p className="text-sm font-bold text-[var(--text)]">Follow-ups</p>
                  <ul className="mt-1 grid gap-1 text-sm text-[var(--text)]">
                    {detailQ.data.followUps.map((f, i) => (
                      <li key={i}>
                        {f.memberName} — {f.status === "ua" ? "UA" : "Unknown"}
                        {f.note ? `: ${f.note}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-sm font-semibold text-[var(--accent-word)]">No follow-ups — everyone accounted for.</p>
              )}
              <ul className="mt-3 grid gap-1 text-sm text-[var(--text)]">
                {detailQ.data.marks.map((mk, i) => (
                  <li key={i}>
                    {mk.memberName}:{" "}
                    {mk.status === "present" ? "Present" : mk.status === "accounted" ? "Accounted for" : mk.status === "ua" ? "UA" : mk.status === "unknown" ? "Unknown" : "Other"}
                    {mk.note ? ` — ${mk.note}` : ""}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-[var(--dim)]">Loading…</p>
          )}
          <ErrNote error={error} />
          <button
            type="button"
            className={`${btnGhost} mt-3`}
            disabled={share.isPending || muster.shared}
            onClick={() => { setError(""); share.mutate(); }}
          >
            {muster.shared ? "Shared to leaders channel ✓" : "Share to leaders channel"}
          </button>
        </div>
      ) : null}
    </article>
  );
}

/* ------------------------------- Polls ------------------------------- */

function PollsTab({ state }: { state: LpState }) {
  const me = state.me as LpMember;
  const isLeader = me.role === "leader" || me.role === "leaders";
  const invalidate = useLpInvalidate();
  const listQ = useQuery({ queryKey: ["lp", "polls"], queryFn: () => api.lpListPolls({}) });
  const [kind, setKind] = useState<"poll" | "signup">("poll");
  const [question, setQuestion] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [error, setError] = useState("");

  const create = useMutation({
    mutationFn: async () =>
      await api.lpCreatePoll({
        kind,
        question,
        options: kind === "poll" ? optionsText.split("\n").map((s) => s.trim()).filter(Boolean) : [],
      }),
    onSuccess: () => {
      setQuestion("");
      setOptionsText("");
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "It didn't post. Try again."),
  });
  const respond = useMutation({
    mutationFn: async (args: { pollId: number; choiceIndex: number }) => await api.lpRespondPoll(args),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Your response didn't save. Try again."),
  });
  const close = useMutation({
    mutationFn: async (pollId: number) => await api.lpClosePoll({ pollId }),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Couldn't close it. Try again."),
  });

  return (
    <div className="grid gap-4">
      {isLeader ? (
        <section aria-label="Post a poll or sign-up" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Poll or sign-up</h3>
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="lp-poll-kind" className={labelCls}>Kind</label>
              <select id="lp-poll-kind" aria-label="Poll or sign-up" value={kind} onChange={(e) => setKind(e.target.value as "poll" | "signup")} className={inputCls}>
                <option value="poll">Poll (pick an option)</option>
                <option value="signup">Sign-up (put your name down)</option>
              </select>
            </div>
            <div>
              <label htmlFor="lp-poll-q" className={labelCls}>Question</label>
              <input id="lp-poll-q" {...FIELDS.lpCreatePoll.question} value={question} onChange={(e) => setQuestion(e.target.value)} className={inputCls} placeholder="Who can make Saturday range day?" />
            </div>
            {kind === "poll" ? (
              <div>
                <label htmlFor="lp-poll-opts" className={labelCls}>Options — one per line (2–6)</label>
                <textarea id="lp-poll-opts" value={optionsText} onChange={(e) => setOptionsText(e.target.value)} className={inputCls} rows={3} placeholder={"Can make it\nCan't make it"} />
              </div>
            ) : null}
          </div>
          <ErrNote error={error} />
          <button type="button" className={`${btnPrimary} mt-3`} disabled={create.isPending || !question.trim()} onClick={() => { setError(""); create.mutate(); }}>
            Post it
          </button>
        </section>
      ) : null}

      <section aria-label="Polls and sign-ups" className="grid gap-3">
        {(listQ.data?.polls ?? []).length === 0 && !listQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">No polls or sign-ups yet.</p>
        ) : null}
        {(listQ.data?.polls ?? []).map((p: LpPoll) => (
          <article key={p.id} className={cardCls}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--dim)]">
                {p.kind === "poll" ? "POLL" : "SIGN-UP"}
              </span>
              {p.closed ? (
                <span className="rounded bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--dim)]">CLOSED</span>
              ) : null}
              <span className="text-xs text-[var(--dim)]">{fmtDateTime(p.createdAt)} · {p.authorName}</span>
            </div>
            <h4 className="font-display mt-1 text-base font-bold text-[var(--text)]">{p.question}</h4>
            {p.kind === "poll" ? (
              <div className="mt-3 grid gap-2">
                {p.options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Vote ${opt} on: ${p.question}`}
                    aria-pressed={p.myChoice === i}
                    disabled={p.closed || respond.isPending}
                    onClick={() => { setError(""); respond.mutate({ pollId: p.id, choiceIndex: i }); }}
                    className={`flex min-h-11 items-center justify-between rounded-[var(--radius)] px-3 py-2 text-left text-base font-semibold ${
                      p.myChoice === i
                        ? "bg-[var(--accent)] text-[var(--accent-text)]"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                  >
                    <span>{opt}</span>
                    <span>{p.tallies[i] ?? 0}</span>
                  </button>
                ))}
                <p className="text-sm text-[var(--dim)]">{p.totalResponses} response{p.totalResponses === 1 ? "" : "s"}</p>
              </div>
            ) : (
              <div className="mt-3">
                {p.signupNames.length > 0 ? (
                  <p className="text-sm text-[var(--text)]">Signed up: {p.signupNames.join(", ")}</p>
                ) : (
                  <p className="text-sm text-[var(--dim)]">Nobody yet.</p>
                )}
                {!p.closed && p.myChoice === null ? (
                  <button type="button" className={`${btnPrimary} mt-2`} aria-label={`Sign up for: ${p.question}`} disabled={respond.isPending} onClick={() => { setError(""); respond.mutate({ pollId: p.id, choiceIndex: 0 }); }}>
                    Sign me up
                  </button>
                ) : p.myChoice !== null ? (
                  <p className="mt-2 text-sm font-semibold text-[var(--accent-word)]">✓ You&apos;re on the list</p>
                ) : null}
              </div>
            )}
            {(p.mine || isLeader) && !p.closed ? (
              <button type="button" className={`${btnSmall} mt-3`} aria-label={`Close: ${p.question}`} disabled={close.isPending} onClick={() => { setError(""); close.mutate(p.id); }}>
                Close it
              </button>
            ) : null}
          </article>
        ))}
      </section>
    </div>
  );
}

/* ------------------------------ Taskings ----------------------------- */

function TaskingsTab({ state }: { state: LpState }) {
  const me = state.me as LpMember;
  const isLeader = me.role === "leader" || me.role === "leaders";
  const invalidate = useLpInvalidate();
  const listQ = useQuery({ queryKey: ["lp", "taskings"], queryFn: () => api.lpListTaskings({}) });
  const [title, setTitle] = useState("");
  const [whereText, setWhereText] = useState("");
  const [reportTo, setReportTo] = useState("");
  const [whatText, setWhatText] = useState("");
  const [bringText, setBringText] = useState("");
  const [whenText, setWhenText] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [error, setError] = useState("");

  const create = useMutation({
    mutationFn: async () =>
      await api.lpCreateTasking({ title, whereText, reportTo, whatText, bringText, whenText, targetProfileIds: picked }),
    onSuccess: () => {
      setTitle(""); setWhereText(""); setReportTo(""); setWhatText(""); setBringText(""); setWhenText(""); setPicked([]);
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "The tasking didn't send. Try again."),
  });
  const ack = useMutation({
    mutationFn: async (taskingId: number) => await api.lpAckTasking({ taskingId }),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Couldn't acknowledge. Try again."),
  });

  return (
    <div className="grid gap-4">
      {isLeader ? (
        <section aria-label="Send a tasking" className={cardCls}>
          <h3 className="font-display text-lg font-bold text-[var(--text)]">Send a tasking</h3>
          <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
            Where, who to report to, what, and bring — the word, the details, and the proof of
            receipt in one record. Each member&apos;s fire team and squad leaders see it automatically.
          </p>
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="lp-tk-title" className={labelCls}>Tasking</label>
              <input id="lp-tk-title" {...FIELDS.lpCreateTasking.title} value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="Working party — battalion cleanup" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="lp-tk-where" className={labelCls}>Where to go</label>
                <input id="lp-tk-where" {...FIELDS.lpCreateTasking.whereText} value={whereText} onChange={(e) => setWhereText(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="lp-tk-when" className={labelCls}>When</label>
                <input id="lp-tk-when" {...FIELDS.lpCreateTasking.whenText} value={whenText} onChange={(e) => setWhenText(e.target.value)} className={inputCls} placeholder="Tomorrow 0700" />
              </div>
            </div>
            <div>
              <label htmlFor="lp-tk-report" className={labelCls}>Report to</label>
              <input id="lp-tk-report" {...FIELDS.lpCreateTasking.reportTo} value={reportTo} onChange={(e) => setReportTo(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="lp-tk-what" className={labelCls}>What to do</label>
              <textarea id="lp-tk-what" {...FIELDS.lpCreateTasking.whatText} value={whatText} onChange={(e) => setWhatText(e.target.value)} className={inputCls} rows={2} />
            </div>
            <div>
              <label htmlFor="lp-tk-bring" className={labelCls}>What to bring</label>
              <input id="lp-tk-bring" {...FIELDS.lpCreateTasking.bringText} value={bringText} onChange={(e) => setBringText(e.target.value)} className={inputCls} />
            </div>
            <fieldset>
              <legend className={labelCls}>Send to</legend>
              <div className="grid max-h-56 gap-1 overflow-y-auto">
                {state.roster.map((m) => (
                  <label key={m.id} className="flex min-h-11 items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] px-3 py-2 text-sm font-semibold text-[var(--text)]">
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={picked.includes(m.profileId)}
                      onChange={(e) =>
                        setPicked((prev) =>
                          e.target.checked ? [...prev, m.profileId] : prev.filter((p) => p !== m.profileId),
                        )
                      }
                    />
                    {memberLabel(m)}
                    <span className="font-normal text-[var(--dim)]">{placementLabel(m)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <ErrNote error={error} />
          <button
            type="button"
            className={`${btnPrimary} mt-3`}
            disabled={create.isPending || !title.trim() || picked.length === 0}
            onClick={() => { setError(""); create.mutate(); }}
          >
            Send tasking ({picked.length} picked)
          </button>
        </section>
      ) : null}

      <section aria-label="Taskings" className="grid gap-3">
        {(listQ.data?.taskings ?? []).length === 0 && !listQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">No taskings on your plate.</p>
        ) : null}
        {(listQ.data?.taskings ?? []).map((t: LpTasking) => {
          const unacked = t.targets.filter((x) => !x.acked);
          return (
            <article key={t.id} className={cardCls}>
              <h4 className="font-display text-base font-bold text-[var(--text)]">{t.title}</h4>
              <p className="mt-0.5 text-xs text-[var(--dim)]">
                From {t.authorName} · {fmtDateTime(t.createdAt)}
                {t.sentByMe ? " · sent by you" : t.targetedAtMe ? " · sent to you" : " · your chain"}
              </p>
              <dl className="mt-2 grid gap-1 text-sm text-[var(--text)]">
                {t.whenText ? <div><dt className="inline font-semibold text-[var(--dim)]">When: </dt><dd className="inline">{t.whenText}</dd></div> : null}
                {t.whereText ? <div><dt className="inline font-semibold text-[var(--dim)]">Where: </dt><dd className="inline">{t.whereText}</dd></div> : null}
                {t.reportTo ? <div><dt className="inline font-semibold text-[var(--dim)]">Report to: </dt><dd className="inline">{t.reportTo}</dd></div> : null}
                {t.whatText ? <div><dt className="inline font-semibold text-[var(--dim)]">What: </dt><dd className="inline">{t.whatText}</dd></div> : null}
                {t.bringText ? <div><dt className="inline font-semibold text-[var(--dim)]">Bring: </dt><dd className="inline">{t.bringText}</dd></div> : null}
              </dl>
              {t.targetedAtMe && !t.ackedByMe ? (
                <button
                  type="button"
                  className={`${btnPrimary} mt-3`}
                  aria-label={`Acknowledge tasking: ${t.title}`}
                  disabled={ack.isPending}
                  onClick={() => { setError(""); ack.mutate(t.id); }}
                >
                  Acknowledge — I&apos;ve got it
                </button>
              ) : t.targetedAtMe ? (
                <p className="mt-3 text-sm font-semibold text-[var(--accent-word)]">✓ You acknowledged</p>
              ) : null}
              <div className="mt-3">
                <p className="text-sm font-semibold text-[var(--text)]">
                  Confirmed {t.targets.length - unacked.length} of {t.targets.length}
                </p>
                <ul className="mt-1 grid gap-1 text-sm text-[var(--dim)]">
                  {t.targets.map((x) => (
                    <li key={x.profileId}>
                      {x.acked ? "✓" : "…"} {x.name}
                      {x.placement ? ` · ${x.placement}` : ""}
                      {x.acked ? "" : " — hasn't confirmed"}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

/* ------------------------------- Store ------------------------------- */

const PAY_METHOD_LABEL: Record<string, string> = {
  cashapp: "Cash App",
  paypal: "PayPal",
  venmo: "Venmo",
  cash: "Cash",
  undecided: "Not picked yet",
};

function StoreTab({ state, profileId }: { state: LpState; profileId: number }) {
  const me = state.me as LpMember;
  const isLeader = me.role === "leader" || me.role === "leaders";
  const invalidate = useLpInvalidate();
  const listQ = useQuery({ queryKey: ["lp", "listings"], queryFn: () => api.lpListListings({}) });
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [deadlineText, setDeadlineText] = useState("");
  const [collectorId, setCollectorId] = useState<number>(profileId);
  const [cashApp, setCashApp] = useState("");
  const [paypal, setPaypal] = useState("");
  const [venmo, setVenmo] = useState("");
  const [error, setError] = useState("");

  const create = useMutation({
    mutationFn: async () =>
      await api.lpCreateListing({
        title,
        description,
        priceCents: Math.round(Number(price || "0") * 100),
        options: optionsText.split("\n").map((s) => s.trim()).filter(Boolean),
        deadlineText,
        collectorProfileId: collectorId === profileId ? null : collectorId,
        cashAppHandle: cashApp,
        paypalHandle: paypal,
        venmoHandle: venmo,
      }),
    onSuccess: () => {
      setTitle(""); setDescription(""); setPrice(""); setOptionsText(""); setDeadlineText("");
      setCashApp(""); setPaypal(""); setVenmo("");
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "The listing didn't post. Try again."),
  });

  return (
    <div className="grid gap-4">
      <p className="rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-sm leading-snug text-[var(--text)]">
        Money stays outside the app: you pay the collector directly on their handle (or in cash),
        tap Sent, and the collector confirms — every confirmed payment becomes a receipt on file
        here. Battle Book never holds or moves funds.
      </p>

      <section aria-label="Post a listing" className={cardCls}>
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Post a listing</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Merch, Ball tickets, fees, fundraisers — anything the unit collects for.
        </p>
        <div className="mt-3 grid gap-3">
          <div>
            <label htmlFor="lp-li-title" className={labelCls}>Item</label>
            <input id="lp-li-title" {...FIELDS.lpCreateListing.title} value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="Company tee — 2026" />
          </div>
          <div>
            <label htmlFor="lp-li-desc" className={labelCls}>Details</label>
            <textarea id="lp-li-desc" {...FIELDS.lpCreateListing.description} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lp-li-price" className={labelCls}>Price ($)</label>
              <input id="lp-li-price" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} placeholder="25.00" />
            </div>
            <div>
              <label htmlFor="lp-li-deadline" className={labelCls}>Deadline</label>
              <input id="lp-li-deadline" {...FIELDS.lpCreateListing.deadlineText} value={deadlineText} onChange={(e) => setDeadlineText(e.target.value)} className={inputCls} placeholder="Dec 20" />
            </div>
          </div>
          <div>
            <label htmlFor="lp-li-options" className={labelCls}>Sizes / options — one per line (optional)</label>
            <textarea id="lp-li-options" value={optionsText} onChange={(e) => setOptionsText(e.target.value)} className={inputCls} rows={2} placeholder={"S\nM\nL\nXL"} />
          </div>
          <div>
            <label htmlFor="lp-li-collector" className={labelCls}>Collector (members pay this person)</label>
            <select id="lp-li-collector" aria-label="Listing collector" value={collectorId} onChange={(e) => setCollectorId(Number(e.target.value))} className={inputCls}>
              {state.roster.map((m) => (
                <option key={m.id} value={m.profileId}>
                  {memberLabel(m)}{m.profileId === profileId ? " (you)" : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="lp-li-ca" className={labelCls}>Cash App</label>
              <input id="lp-li-ca" {...FIELDS.lpCreateListing.cashAppHandle} value={cashApp} onChange={(e) => setCashApp(e.target.value)} className={inputCls} placeholder="$handle" />
            </div>
            <div>
              <label htmlFor="lp-li-pp" className={labelCls}>PayPal</label>
              <input id="lp-li-pp" {...FIELDS.lpCreateListing.paypalHandle} value={paypal} onChange={(e) => setPaypal(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="lp-li-vm" className={labelCls}>Venmo</label>
              <input id="lp-li-vm" {...FIELDS.lpCreateListing.venmoHandle} value={venmo} onChange={(e) => setVenmo(e.target.value)} className={inputCls} placeholder="@handle" />
            </div>
          </div>
        </div>
        <ErrNote error={error} />
        <button type="button" className={`${btnPrimary} mt-3`} disabled={create.isPending || !title.trim()} onClick={() => { setError(""); create.mutate(); }}>
          Post listing
        </button>
      </section>

      <section aria-label="Listings" className="grid gap-3">
        {(listQ.data?.listings ?? []).length === 0 && !listQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">No listings yet.</p>
        ) : null}
        {(listQ.data?.listings ?? []).map((l) => (
          <ListingCard key={l.id} listing={l} isLeader={isLeader} />
        ))}
      </section>
    </div>
  );
}

function ListingCard({ listing, isLeader }: { listing: LpListing; isLeader: boolean }) {
  const invalidate = useLpInvalidate();
  const [option, setOption] = useState(listing.options[0] ?? "");
  const [qty, setQty] = useState(1);
  const [payMethod, setPayMethod] = useState<"cashapp" | "paypal" | "venmo" | "cash" | "undecided">("undecided");
  const [error, setError] = useState("");
  const [receiptId, setReceiptId] = useState<number | null>(null);

  const claim = useMutation({
    mutationFn: async () =>
      await api.lpClaimItem({ listingId: listing.id, optionText: option, quantity: qty, payMethod }),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "The claim didn't save. Try again."),
  });
  const sent = useMutation({
    mutationFn: async (claimId: number) => await api.lpMarkClaimSent({ claimId, payMethod: null }),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Couldn't mark it sent. Try again."),
  });
  const confirm = useMutation({
    mutationFn: async (args: { claimId: number; amountCents: number }) => await api.lpConfirmClaim(args),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Couldn't confirm. Try again."),
  });
  const close = useMutation({
    mutationFn: async () => await api.lpCloseListing({ listingId: listing.id }),
    onSuccess: () => invalidate(),
    onError: (e) => setError(e instanceof Error ? e.message : "Couldn't close it. Try again."),
  });

  const byOption = listing.options.map((opt) => ({
    opt,
    count: listing.claims.filter((c) => c.optionText === opt).reduce((s, c) => s + c.quantity, 0),
  }));
  const myReceipts = listing.claims.filter((c) => c.mine && c.state === "confirmed");

  return (
    <article className={cardCls}>
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="font-display text-base font-bold text-[var(--text)]">{listing.title}</h4>
        {listing.closed ? (
          <span className="rounded bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--dim)]">CLOSED</span>
        ) : null}
      </div>
      {listing.description ? <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text)]">{listing.description}</p> : null}
      <p className="mt-1 text-sm text-[var(--dim)]">
        {formatCents(listing.priceCents)} · Collector: {listing.collectorName}
        {listing.deadlineText ? ` · Deadline: ${listing.deadlineText}` : ""}
      </p>
      <p className="mt-1 text-sm text-[var(--dim)]">
        {listing.claimCount} claim{listing.claimCount === 1 ? "" : "s"} · {listing.confirmedCount} paid &amp; confirmed
        {byOption.length > 0 && listing.canManage
          ? ` · ${byOption.map((o) => `${o.opt}: ${o.count}`).join(" · ")}`
          : ""}
      </p>
      {(listing.cashAppHandle || listing.paypalHandle || listing.venmoHandle) && !listing.closed ? (
        <p className="mt-1 text-sm text-[var(--text)]">
          Pay the collector directly:{" "}
          {[
            listing.cashAppHandle ? `Cash App ${listing.cashAppHandle}` : "",
            listing.paypalHandle ? `PayPal ${listing.paypalHandle}` : "",
            listing.venmoHandle ? `Venmo ${listing.venmoHandle}` : "",
          ]
            .filter(Boolean)
            .join(" · ")}{" "}
          — or cash in hand.
        </p>
      ) : null}

      {!listing.closed ? (
        <div className="mt-3 flex flex-wrap items-end gap-3">
          {listing.options.length > 0 ? (
            <div>
              <label htmlFor={`lp-cl-opt-${listing.id}`} className={labelCls}>Size / option</label>
              <select id={`lp-cl-opt-${listing.id}`} aria-label={`Option for ${listing.title}`} value={option} onChange={(e) => setOption(e.target.value)} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]">
                {listing.options.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
          ) : null}
          <div>
            <label htmlFor={`lp-cl-qty-${listing.id}`} className={labelCls}>Qty</label>
            <input id={`lp-cl-qty-${listing.id}`} type="number" {...FIELDS.lpClaimItem.quantity} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-20 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]" />
          </div>
          <div>
            <label htmlFor={`lp-cl-pay-${listing.id}`} className={labelCls}>I&apos;ll pay by</label>
            <select id={`lp-cl-pay-${listing.id}`} aria-label={`Pay method for ${listing.title}`} value={payMethod} onChange={(e) => setPayMethod(e.target.value as typeof payMethod)} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]">
              <option value="undecided">Decide later</option>
              <option value="cashapp">Cash App</option>
              <option value="paypal">PayPal</option>
              <option value="venmo">Venmo</option>
              <option value="cash">Cash</option>
            </select>
          </div>
          <button type="button" className={btnPrimary} aria-label={`Claim ${listing.title}`} disabled={claim.isPending} onClick={() => { setError(""); claim.mutate(); }}>
            Claim mine
          </button>
        </div>
      ) : null}

      {listing.claims.length > 0 ? (
        <ul className="mt-3 grid gap-2">
          {listing.claims.map((c) => (
            <li key={c.id} className="rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-sm text-[var(--text)]">
              <span className="font-semibold">{c.memberName}</span>
              {c.optionText ? ` · ${c.optionText}` : ""} · ×{c.quantity} · {PAY_METHOD_LABEL[c.payMethod]} ·{" "}
              {c.state === "confirmed" ? (
                <span className="font-bold text-[var(--accent-word)]">Confirmed {c.confirmedAt ? fmtDateTime(c.confirmedAt) : ""}</span>
              ) : c.state === "sent" ? (
                "Sent — awaiting confirmation"
              ) : (
                "Claimed — not yet paid"
              )}
              <span className="mt-1 flex flex-wrap gap-2">
                {c.mine && c.state === "claimed" && c.payMethod !== "cash" ? (
                  <button type="button" className={btnSmall} aria-label={`Mark my ${listing.title} payment sent`} disabled={sent.isPending} onClick={() => { setError(""); sent.mutate(c.id); }}>
                    I sent it
                  </button>
                ) : null}
                {c.mine && c.state === "claimed" && c.payMethod === "cash" ? (
                  <span className="text-[var(--dim)]">Paying cash — the collector confirms when it&apos;s in hand.</span>
                ) : null}
                {listing.canManage && c.state !== "confirmed" ? (
                  <button
                    type="button"
                    className={btnSmall}
                    aria-label={`Confirm payment from ${c.memberName} for ${listing.title}`}
                    disabled={confirm.isPending}
                    onClick={() => { setError(""); confirm.mutate({ claimId: c.id, amountCents: listing.priceCents * c.quantity }); }}
                  >
                    Confirm {formatCents(listing.priceCents * c.quantity)} received
                  </button>
                ) : null}
                {c.mine && c.state === "confirmed" ? (
                  <button type="button" className={btnSmall} aria-label={`View receipt for ${listing.title}`} onClick={() => setReceiptId(receiptId === c.id ? null : c.id)}>
                    {receiptId === c.id ? "Hide receipt" : "View receipt"}
                  </button>
                ) : null}
              </span>
              {receiptId === c.id && c.state === "confirmed" ? (
                <span className="mt-2 block rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
                  <span className="font-display block text-base font-bold">Receipt — {listing.title}</span>
                  <span className="mt-1 block">Paid by: {c.memberName}</span>
                  <span className="block">Amount: {formatCents(c.amountCents ?? listing.priceCents * c.quantity)}</span>
                  <span className="block">Method: {PAY_METHOD_LABEL[c.payMethod]}</span>
                  <span className="block">Collector: {listing.collectorName}</span>
                  <span className="block">Confirmed: {c.confirmedAt ? fmtDateTime(c.confirmedAt) : ""}</span>
                  {c.optionText ? <span className="block">Option: {c.optionText} · Qty {c.quantity}</span> : null}
                  <span className="mt-1 block text-[var(--dim)]">
                    Payment was made directly to the collector, outside Battle Book — this receipt is
                    the record both sides keep.
                  </span>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {myReceipts.length > 0 ? (
        <p className="mt-2 text-sm font-semibold text-[var(--accent-word)]">
          You have {myReceipts.length} receipt{myReceipts.length === 1 ? "" : "s"} on file for this listing.
        </p>
      ) : null}
      <ErrNote error={error} />
      {(listing.canManage || isLeader) && !listing.closed ? (
        <button type="button" className={`${btnSmall} mt-3`} aria-label={`Close listing ${listing.title}`} disabled={close.isPending} onClick={() => { setError(""); close.mutate(); }}>
          Close listing (records stay on file)
        </button>
      ) : null}
    </article>
  );
}

/* ------------------------------ Passdown ----------------------------- */

function PassdownTab() {
  const invalidate = useLpInvalidate();
  const listQ = useQuery({ queryKey: ["lp", "passdown"], queryFn: () => api.lpListPassdown({}) });
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const add = useMutation({
    mutationFn: async () => await api.lpAddPassdown({ body }),
    onSuccess: () => {
      setBody("");
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "The entry didn't save. Try again."),
  });
  return (
    <div className="grid gap-4">
      <section aria-label="Add a passdown entry" className={cardCls}>
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Passdown log</h3>
        <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
          The duty&apos;s running log — leaders and duty only, members never see it. Timestamped and
          stamped with your name, handed off between duty days.
        </p>
        <div className="mt-3">
          <label htmlFor="lp-pd-body" className={labelCls}>New entry</label>
          <textarea id="lp-pd-body" {...FIELDS.lpAddPassdown.body} value={body} onChange={(e) => setBody(e.target.value)} className={inputCls} rows={3} />
        </div>
        <ErrNote error={error} />
        <button type="button" className={`${btnPrimary} mt-3`} disabled={add.isPending || !body.trim()} onClick={() => { setError(""); add.mutate(); }}>
          Add to the log
        </button>
      </section>
      <section aria-label="Passdown entries" className="grid gap-3">
        {(listQ.data?.entries ?? []).length === 0 && !listQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">The log is empty — clean slate.</p>
        ) : null}
        {(listQ.data?.entries ?? []).map((e) => (
          <article key={e.id} className={cardCls}>
            <p className="whitespace-pre-wrap text-base text-[var(--text)]">{e.body}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {e.authorName} · {fmtDateTime(e.createdAt)}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}

/* ------------------------- Home surfacing ---------------------------- */
// Unit events + pending acknowledges on Home / Deadlines ("Dates That
// Matter"): renders nothing for members without a unit, so Home stays
// exactly as it was for everyone else.

export function UnitEventsHomeCard({ go }: { go: (v: string) => void }) {
  const stateQ = useQuery({ queryKey: ["lp", "state"], queryFn: () => api.lpGetState({}) });
  const unit = stateQ.data?.unit ?? null;
  const eventsQ = useQuery({
    queryKey: ["lp", "events"],
    queryFn: () => api.lpListEvents({}),
    enabled: Boolean(unit),
  });
  const taskingsQ = useQuery({
    queryKey: ["lp", "taskings"],
    queryFn: () => api.lpListTaskings({}),
    enabled: Boolean(unit),
  });
  const broadcastsQ = useQuery({
    queryKey: ["lp", "broadcasts"],
    queryFn: () => api.lpListBroadcasts({}),
    enabled: Boolean(unit),
  });
  if (!unit) return null;
  const today = lpTodayKey();
  const upcoming = (eventsQ.data?.events ?? [])
    .filter((e) => e.dateText && e.dateText >= today)
    .slice(0, 3);
  const pendingTaskings = (taskingsQ.data?.taskings ?? []).filter(
    (t) => t.targetedAtMe && !t.ackedByMe,
  ).length;
  const pendingBroadcasts = (broadcastsQ.data?.broadcasts ?? []).filter(
    (b) => b.ackRequired && !b.ackedByMe,
  ).length;
  return (
    <section aria-label="From your unit" className="mb-6">
      <button
        type="button"
        aria-label={`Open the Leadership Portal — ${unit.name}`}
        onClick={() => go("leadership")}
        className="block w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-left"
      >
        <span className="font-display block text-lg font-bold leading-tight text-[var(--text)]">
          From your unit — {unit.name}
        </span>
        {upcoming.length > 0 ? (
          <span className="mt-1 block text-sm leading-snug text-[var(--dim)]">
            {upcoming.map((e) => `${e.title} · ${fmtEventDate(e.dateText)}${e.timeText ? ` ${e.timeText}` : ""}`).join("  ·  ")}
          </span>
        ) : (
          <span className="mt-1 block text-sm leading-snug text-[var(--dim)]">No unit events coming up.</span>
        )}
        {pendingTaskings + pendingBroadcasts > 0 ? (
          <span className="mt-1 block text-sm font-bold text-[var(--amber)]">
            {pendingTaskings > 0 ? `${pendingTaskings} tasking${pendingTaskings === 1 ? "" : "s"} to acknowledge` : ""}
            {pendingTaskings > 0 && pendingBroadcasts > 0 ? " · " : ""}
            {pendingBroadcasts > 0 ? `${pendingBroadcasts} broadcast${pendingBroadcasts === 1 ? "" : "s"} to acknowledge` : ""}
          </span>
        ) : null}
        <span className="mt-1 block text-sm font-bold text-[var(--accent-word)]">Open the Leadership Portal →</span>
      </button>
    </section>
  );
}

/* ------------------------- The Gauntlet (Phase 2) ------------------------ */
// Unit vs. unit, monthly. Scores are computed server-side from stored
// GPS runs (lpGetGauntlet); the traveling trophy is last completed
// month's winner, derived on view — nothing is scheduled or moved by
// hand. This tab is display only.

type GauntletData = ApiResponse<typeof api, "lpGetGauntlet">;

function useGauntlet() {
  return useQuery({ queryKey: ["lp-gauntlet"], queryFn: async () => await api.lpGetGauntlet({}) });
}

function GauntletTrophyChip({ unitId }: { unitId: number }) {
  const q = useGauntlet();
  const holder = q.data?.trophyHolder;
  if (!holder || holder.unitId !== unitId) return null;
  return (
    <div className={`${cardCls} mb-4`} role="status">
      <p className="text-sm font-bold text-[var(--accent-word)]">
        GAUNTLET TROPHY — THIS UNIT HOLDS IT ({holder.monthKey}, {holder.points.toLocaleString()} pts). Won last month;
        it passes to next month's winner automatically.
      </p>
    </div>
  );
}

function GauntletTab({ state }: { state: LpState }) {
  const q = useGauntlet();
  const unit = state.unit as LpUnit;
  if (q.isPending) return <p className="text-base text-[var(--dim)]">Loading the Gauntlet…</p>;
  if (q.isError || !q.data) {
    return (
      <div>
        <p className="rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">
          The Gauntlet couldn't load. Pull to retry from the Board tab and back.
        </p>
      </div>
    );
  }
  const g: GauntletData = q.data;
  const monthLabel = new Date(`${g.monthKey}-02T00:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  return (
    <div>
      <div className={cardCls}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">THE GAUNTLET — {monthLabel.toUpperCase()}</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Unit vs. unit, every month. Your unit is{" "}
          <strong className="text-[var(--text)]">
            {g.myUnitRank ? `#${g.myUnitRank} of ${g.standings.length}` : "not on the board yet"}
          </strong>
          . Log runs and rucks in the Run Tracker — they score themselves.
        </p>
        <p className="mt-2 text-sm text-[var(--dim)]">{g.scoringNote}</p>
      </div>

      {g.trophyHolder ? (
        <div className={`${cardCls} mt-3`}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">TRAVELING TROPHY — CURRENT HOLDER</p>
          <p className="font-display mt-1 text-xl font-bold text-[var(--text)]">
            {g.trophyHolder.unitName}
            {g.trophyHolder.unitId === unit.id ? " (your unit)" : ""}
          </p>
          <p className="text-sm text-[var(--dim)]">
            Won {g.trophyHolder.monthKey} with {g.trophyHolder.points.toLocaleString()} points. The trophy passes to
            this month's winner when the month rolls over — it's decided by the stored scores, no one moves it by hand.
          </p>
        </div>
      ) : (
        <div className={`${cardCls} mt-3`}>
          <p className="text-sm text-[var(--dim)]">
            No trophy holder yet — the first month with scored runs crowns one.
          </p>
        </div>
      )}

      <div className={`${cardCls} mt-3`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">LEADERBOARD — {monthLabel.toUpperCase()}</p>
        {g.standings.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--dim)]">No units are claimed yet.</p>
        ) : (
          <ol className="mt-2 space-y-2">
            {g.standings.map((s, i) => (
              <li
                key={s.unitId}
                className={`flex items-center justify-between gap-3 rounded-[var(--radius)] px-3 py-2 ${s.isMine ? "bg-[var(--surface2)]" : ""}`}
              >
                <span className="text-base text-[var(--text)]">
                  <strong className="font-display">#{i + 1}</strong> {s.unitName}
                  {s.isMine ? <span className="text-[var(--accent-word)]"> — your unit</span> : null}
                  <span className="block text-sm text-[var(--dim)]">
                    {s.runMiles.toLocaleString()} run mi · {s.poundMiles.toLocaleString()} lb-mi · {s.contributors}{" "}
                    contributing
                    {s.trialBonusPoints > 0 ? ` · +${s.trialBonusPoints.toLocaleString()} Trial pts` : ""}
                  </span>
                </span>
                <span className="font-display text-lg font-bold whitespace-nowrap text-[var(--text)]">
                  {s.points.toLocaleString()} pts
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <TrialVerificationsCard />

      {g.pastHolders.length > 0 ? (
        <div className={`${cardCls} mt-3`}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">PAST TROPHY HOLDERS</p>
          <ul className="mt-2 space-y-1">
            {g.pastHolders.map((h) => (
              <li key={h.monthKey} className="flex justify-between text-base text-[var(--text)]">
                <span>
                  {h.monthKey} — {h.unitName}
                </span>
                <span className="font-semibold">{h.points.toLocaleString()} pts</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {g.unitDebts.length > 0 ? (
        <div className={`${cardCls} mt-3`}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">CARD CHECK DEBTS IN THIS UNIT</p>
          <ul className="mt-2 space-y-1">
            {g.unitDebts.map((d, i) => (
              <li key={i} className="text-base text-[var(--text)]">
                {d.memberName} owes a Card Check debt — lost a {d.cardName} check on{" "}
                {new Date(d.since).toLocaleDateString("en-US", { month: "short", day: "numeric" })}.
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/* --------------- Trial verifications (Tier 2, Dec 7, 2026) --------------- */
// Rep-based Trials (Murph, Chad) earn their Gauntlet bonus only when
// witnessed: a unit leader's single confirmation verifies a request,
// or two peers' confirmations together do. The subject never appears
// in their own unit's list (the server excludes them), and confirming
// is the confirmer's own attestation that they saw the work.

function TrialVerificationsCard() {
  const trialsQ = useTrialsState();
  const queryClient = useQueryClient();
  const requests = trialsQ.data?.unitWitnessRequests ?? [];
  const myUnit = trialsQ.data?.myUnit ?? null;
  const isLeader = myUnit?.role === "leader" || myUnit?.role === "leaders";
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["trials-state"] });
    void queryClient.invalidateQueries({ queryKey: ["lp-gauntlet"] });
  };
  const confirmMut = useMutation({
    mutationFn: async (requestId: number) => await api.confirmWitnessRequest({ requestId }),
    onSuccess: invalidate,
  });
  const declineMut = useMutation({
    mutationFn: async (requestId: number) => await api.declineWitnessRequest({ requestId }),
    onSuccess: invalidate,
  });
  if (!myUnit) return null;
  return (
    <div className={`${cardCls} mt-3`}>
      <p className="text-xs font-bold tracking-wide text-[var(--dim)]">TRIAL VERIFICATIONS — TIER 2 WITNESS</p>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Members' Murph and Chad finishes wait here for witnesses. A leader's confirmation verifies alone; otherwise two
        peers must confirm. Confirming means you saw the work done as submitted.
      </p>
      {requests.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--dim)]">No verification requests are waiting in {myUnit.unitName}.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {requests.map((r) => {
            const trial = TRIAL_BY_ID.get(r.trialId);
            const division = trial?.divisions.find((d) => d.id === r.divisionId);
            let detailLine = "";
            try {
              const detail = JSON.parse(r.detailJson) as Record<string, unknown>;
              const bits: string[] = [];
              if (typeof detail.vestLbs === "number") bits.push(`vest ${detail.vestLbs} lb`);
              if (detail.partitioned === true) bits.push("partitioned");
              if (detail.partitioned === false) bits.push("unpartitioned");
              if (typeof detail.loadLbs === "number") bits.push(`ruck ${detail.loadLbs} lb`);
              if (typeof detail.boxInches === "number") bits.push(`${detail.boxInches}-in box`);
              if (typeof detail.pedometerCount === "number") {
                bits.push(`phone steps ${detail.pedometerCount.toLocaleString()} (corroboration, not proof)`);
              }
              detailLine = bits.join(" · ");
            } catch {
              detailLine = "";
            }
            return (
              <li key={r.id} className="rounded-[var(--radius)] bg-[var(--surface2)] px-3 py-2">
                <p className="text-base text-[var(--text)]">
                  <strong className="font-display">{r.subjectName}</strong> — {trial?.name ?? r.trialId}
                  {division ? ` · ${division.name}` : ""}
                </p>
                {detailLine ? <p className="text-sm text-[var(--dim)]">{detailLine}</p> : null}
                <p className="text-sm text-[var(--dim)]">
                  {r.confirmations} of {r.needed} confirmations · requested{" "}
                  {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={btnSmall}
                    disabled={confirmMut.isPending || r.iConfirmed}
                    onClick={() => confirmMut.mutate(r.id)}
                    aria-label={`Confirm ${r.subjectName}'s ${trial?.name ?? "Trial"} verification`}
                  >
                    {r.iConfirmed ? "You confirmed" : isLeader ? "Confirm — verifies it" : "Confirm as witness"}
                  </button>
                  {isLeader ? (
                    <button
                      type="button"
                      className={btnSmall}
                      disabled={declineMut.isPending}
                      onClick={() => declineMut.mutate(r.id)}
                      aria-label={`Decline ${r.subjectName}'s ${trial?.name ?? "Trial"} verification`}
                    >
                      Decline
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {confirmMut.isError || declineMut.isError ? (
        <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
          That didn't save. Try again.
        </p>
      ) : null}
    </div>
  );
}
