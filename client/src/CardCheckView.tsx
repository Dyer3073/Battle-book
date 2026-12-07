// Card Check (Phase 2, Dec 6, 2026) — the coin check, played with
// the Legends trading cards. A challenger names a card and opens a
// check with a short code (10 minutes); members in the room join;
// ownership resolves from the digital binder, plus an honor-system
// attestation for holding the physical card. Whoever doesn't have
// the card owes a physical task; if everybody has it, the challenger
// owes. GPS tasks (1-mile run / ruck) clear themselves when the run
// is saved in the tracker; burpees and pull-ups are self-attested —
// the honor system, labeled as such. Social only: no money, no
// cosmetics, nothing gated, and the binder itself stays free.

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import QRCode from "qrcode";
import { api } from "./api";
import { LEGENDS_CARDS, LEGENDS_SECRET_CARD } from "./legendsCards";

const inputCls =
  "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const btnPrimary =
  "rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)] disabled:opacity-50";
const btnGhost =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)] disabled:opacity-50";
const cardCls = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4";

const ALL_CARDS = [...LEGENDS_CARDS, LEGENDS_SECRET_CARD];

const TASKS = [
  { id: "run-1mi", label: "Run 1 mile", note: "GPS-verified — log it in the Run Tracker and the debt clears itself." },
  { id: "ruck-1mi", label: "Ruck 1 mile", note: "GPS-verified — any pack weight, logged as a ruck in the Run Tracker." },
  { id: "burpees-50", label: "50 burpees", note: "Honor system — you tap when they're done." },
  { id: "pullups-25", label: "25 pull-ups", note: "Honor system — you tap when they're done." },
] as const;

function fmtCode(code: string): string {
  return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

function CheckPanel({ code, isMine }: { code: string; isMine: boolean }) {
  const queryClient = useQueryClient();
  const [qr, setQr] = useState("");
  const checkQ = useQuery({
    queryKey: ["card-check", code],
    queryFn: async () => await api.getCardCheck({ code }),
    refetchInterval: (q) => (q.state.data?.check?.status === "open" ? 4000 : false),
  });
  useEffect(() => {
    let live = true;
    QRCode.toString(code, { type: "svg", margin: 1, width: 260 })
      .then((s) => {
        if (live) setQr(s);
      })
      .catch(() => {
        if (live) setQr("");
      });
    return () => {
      live = false;
    };
  }, [code]);
  const resolve = useMutation({
    mutationFn: async (checkId: number) => await api.resolveCardCheck({ checkId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["card-check", code] });
      void queryClient.invalidateQueries({ queryKey: ["card-check-state"] });
    },
  });
  const check = checkQ.data?.check;
  if (checkQ.isPending) return <p className="text-base text-[var(--dim)]">Loading the check…</p>;
  if (!check) {
    return (
      <p className="rounded-[var(--radius)] bg-[var(--red-bg)] p-3 text-sm font-bold text-[var(--red)]" role="alert">
        That check couldn't be found.
      </p>
    );
  }
  const expires = new Date(check.expiresAt);
  const open = check.status === "open";
  return (
    <div>
      <p className="text-sm text-[var(--dim)]">
        {check.challengerName} called it: <strong className="text-[var(--text)]">{check.cardName}</strong>
      </p>
      <p className="font-display mt-2 text-4xl font-bold tracking-widest text-[var(--text)]">{fmtCode(check.code)}</p>
      {qr ? (
        <div
          className="mt-3 w-40 [&>svg]:h-auto [&>svg]:w-full"
          role="img"
          aria-label={`QR code for Card Check code ${fmtCode(check.code)}`}
          dangerouslySetInnerHTML={{ __html: qr }}
        />
      ) : null}
      <p className="mt-2 text-sm text-[var(--dim)]">
        {open
          ? `Open until ${expires.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} — members in the room join with the code.`
          : "Settled."}
      </p>
      <div className="mt-3">
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">IN THE ROOM ({check.players.length})</p>
        {check.players.length === 0 ? (
          <p className="mt-1 text-sm text-[var(--dim)]">Nobody has joined yet.</p>
        ) : (
          <ul className="mt-1 space-y-1">
            {check.players.map((p, i) => (
              <li key={i} className="text-base text-[var(--text)]">
                {p.name} —{" "}
                {check.status === "resolved"
                  ? p.hasCard
                    ? "had the card"
                    : "didn't have it"
                  : p.hasCard
                    ? "has the card"
                    : "doesn't have it"}
                {p.attestedPhysical ? " (physical card, attested)" : ""}
              </li>
            ))}
          </ul>
        )}
      </div>
      {check.status === "resolved" ? (
        <p className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-sm font-bold text-[var(--text)]" role="status">
          {check.debtorNames.length > 0
            ? `Owes the punishment: ${check.debtorNames.join(", ")}. The debt is on their Card Check page until it's paid.`
            : "Nobody owes — the room was never really checked."}
        </p>
      ) : isMine ? (
        <div className="mt-3">
          <button
            type="button"
            className={btnPrimary}
            disabled={resolve.isPending || check.players.length === 0}
            onClick={() => resolve.mutate(check.id)}
            aria-label="Call in the check and settle who owes"
          >
            {resolve.isPending ? "Calling it…" : "Call it in — settle who owes"}
          </button>
          {check.players.length === 0 ? (
            <p className="mt-1 text-sm text-[var(--dim)]">At least one member has to join before you can call it in.</p>
          ) : null}
          {resolve.isError ? (
            <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
              {resolve.error instanceof Error ? resolve.error.message : "Couldn't settle the check."}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-sm text-[var(--dim)]">You're in. The challenger calls it in — or it settles itself when the window closes.</p>
      )}
    </div>
  );
}

export function CardCheckView() {
  const queryClient = useQueryClient();
  const stateQ = useQuery({
    queryKey: ["card-check-state"],
    queryFn: async () => await api.getCardCheckState({}),
  });
  const [pickCardId, setPickCardId] = useState(ALL_CARDS[0]!.id);
  const [watchCode, setWatchCode] = useState<string | null>(null);
  const [watchMine, setWatchMine] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [physical, setPhysical] = useState(false);
  const [joinNote, setJoinNote] = useState("");
  const [taskPick, setTaskPick] = useState<Record<number, string>>({});

  const openCheck = stateQ.data?.openCheck ?? null;
  const activeCode = watchCode ?? openCheck?.code ?? null;
  const activeMine = watchCode ? watchMine : !!openCheck;

  const create = useMutation({
    mutationFn: async () => await api.createCardCheck({ cardId: pickCardId }),
    onSuccess: (r) => {
      setWatchCode(r.code);
      setWatchMine(true);
      void queryClient.invalidateQueries({ queryKey: ["card-check-state"] });
    },
  });
  const join = useMutation({
    mutationFn: async () => await api.joinCardCheck({ code: joinCode.trim(), attestedPhysical: physical }),
    onSuccess: (r) => {
      setWatchCode(joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, ""));
      setWatchMine(false);
      setJoinNote(
        r.hasCard
          ? "You're in — and you have the card. You're safe unless everyone has it."
          : "You're in — and you don't have the card. If it settles like this, you owe.",
      );
      void queryClient.invalidateQueries({ queryKey: ["card-check-state"] });
    },
  });
  const chooseTask = useMutation({
    mutationFn: async (args: { debtId: number; taskId: string }) => await api.chooseCardCheckTask(args),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["card-check-state"] }),
  });
  const completeDebt = useMutation({
    mutationFn: async (debtId: number) => await api.completeCardCheckDebt({ debtId }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["card-check-state"] }),
  });

  const debts = stateQ.data?.debts ?? [];
  const history = stateQ.data?.history ?? [];
  const cardOptions = useMemo(() => ALL_CARDS, []);

  return (
    <div>
      <p className="text-base text-[var(--dim)]">
        The coin check, played with Legends cards. Call a check on a card you hold, everyone in the room joins, and
        whoever doesn't have the card owes a physical task. If <em>everybody</em> has it, the challenger owes — them's
        the rules. No money, no stakes but sweat.
      </p>

      {/* Call a check */}
      <div className={`${cardCls} mt-4`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">CALL A CHECK</p>
        {activeCode ? (
          <div className="mt-2">
            <CheckPanel code={activeCode} isMine={activeMine} />
            <button
              type="button"
              className={`${btnGhost} mt-3`}
              onClick={() => {
                setWatchCode(null);
                setWatchMine(false);
              }}
              aria-label="Close the check panel"
            >
              Close
            </button>
          </div>
        ) : (
          <div className="mt-2">
            <label htmlFor="cc-card" className="mb-1 block text-sm font-semibold text-[var(--text)]">
              Name your card — you should be holding it
            </label>
            <select id="cc-card" className={inputCls} value={pickCardId} onChange={(e) => setPickCardId(e.target.value)}>
              {cardOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.number ? `${c.number} ` : ""}{c.name}{c.id === LEGENDS_SECRET_CARD.id ? " (the secret card)" : ""}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={`${btnPrimary} mt-3`}
              disabled={create.isPending}
              onClick={() => create.mutate()}
              aria-label="Open the Card Check"
            >
              {create.isPending ? "Opening…" : "Open the check — 10 minutes"}
            </button>
            {create.isError ? (
              <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
                {create.error instanceof Error ? create.error.message : "Couldn't open the check."}
              </p>
            ) : null}
          </div>
        )}
      </div>

      {/* Join a check */}
      <div className={`${cardCls} mt-4`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">JOIN A CHECK</p>
        <label htmlFor="cc-code" className="mb-1 mt-2 block text-sm font-semibold text-[var(--text)]">
          Check code
        </label>
        <input
          id="cc-code"
          className={inputCls}
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          placeholder="XXXX-XXXX"
          autoCapitalize="characters"
        />
        <label className="mt-3 flex items-start gap-2 text-base text-[var(--text)]">
          <input
            type="checkbox"
            checked={physical}
            onChange={(e) => setPhysical(e.target.checked)}
            className="mt-1 h-5 w-5 accent-[var(--accent)]"
            aria-label="I have the physical card with me"
          />
          <span>
            I have the <strong>physical card</strong> with me (honor system — the digital binder is checked
            automatically; this covers the real card in your pocket).
          </span>
        </label>
        <button
          type="button"
          className={`${btnPrimary} mt-3`}
          disabled={join.isPending || joinCode.trim().length < 4}
          onClick={() => join.mutate()}
          aria-label="Join the Card Check"
        >
          {join.isPending ? "Joining…" : "Join the check"}
        </button>
        {joinNote ? (
          <p className="mt-2 text-sm font-bold text-[var(--accent-word)]" role="status">{joinNote}</p>
        ) : null}
        {join.isError ? (
          <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
            {join.error instanceof Error ? join.error.message : "Couldn't join that check."}
          </p>
        ) : null}
      </div>

      {/* Debts */}
      <div className={`${cardCls} mt-4`}>
        <p className="text-xs font-bold tracking-wide text-[var(--dim)]">YOUR CARD CHECK DEBTS</p>
        {stateQ.isPending ? (
          <p className="mt-2 text-sm text-[var(--dim)]">Loading…</p>
        ) : debts.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--dim)]">Clean slate — you don't owe anybody a thing.</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {debts.map((d) => {
              const picked = taskPick[d.id] ?? d.taskId ?? "";
              const pickedTask = TASKS.find((t) => t.id === picked);
              return (
                <li key={d.id} className="rounded-[var(--radius)] bg-[var(--surface2)] p-3">
                  <p className="text-base font-bold text-[var(--text)]">
                    You lost a {d.cardName} check
                    {d.challengerName ? ` called by ${d.challengerName}` : ""}.
                  </p>
                  <div className="mt-2 space-y-1" role="radiogroup" aria-label={`Pick how to pay the ${d.cardName} debt`}>
                    {TASKS.map((t) => (
                      <label key={t.id} className="flex items-start gap-2 text-base text-[var(--text)]">
                        <input
                          type="radio"
                          name={`cc-task-${d.id}`}
                          checked={picked === t.id}
                          onChange={() => setTaskPick((prev) => ({ ...prev, [d.id]: t.id }))}
                          className="mt-1 h-5 w-5 accent-[var(--accent)]"
                          aria-label={t.label}
                        />
                        <span>
                          {t.label} <span className="block text-sm text-[var(--dim)]">{t.note}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={btnGhost}
                      disabled={!picked || chooseTask.isPending || picked === d.taskId}
                      onClick={() => chooseTask.mutate({ debtId: d.id, taskId: picked })}
                      aria-label="Save the chosen task"
                    >
                      {picked === d.taskId ? "Task set" : "Set this task"}
                    </button>
                    {pickedTask && (pickedTask.id === "burpees-50" || pickedTask.id === "pullups-25") && d.taskId === pickedTask.id ? (
                      <button
                        type="button"
                        className={btnPrimary}
                        disabled={completeDebt.isPending}
                        onClick={() => completeDebt.mutate(d.id)}
                        aria-label="Mark the task done — honor system"
                      >
                        I did it — mark it paid (honor system)
                      </button>
                    ) : null}
                  </div>
                  {d.taskId === "run-1mi" || d.taskId === "ruck-1mi" ? (
                    <p className="mt-2 text-sm text-[var(--dim)]">
                      Log the {d.taskId === "run-1mi" ? "run" : "ruck"} in the Run Tracker — this debt clears itself
                      when the GPS run saves.
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {chooseTask.isError || completeDebt.isError ? (
          <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
            {(chooseTask.error ?? completeDebt.error) instanceof Error
              ? ((chooseTask.error ?? completeDebt.error) as Error).message
              : "That didn't save. Try again."}
          </p>
        ) : null}
      </div>

      {/* History */}
      {history.length > 0 ? (
        <div className={`${cardCls} mt-4`}>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">PAID UP — YOUR HISTORY</p>
          <ul className="mt-2 space-y-1">
            {history.map((h) => (
              <li key={h.id} className="text-base text-[var(--text)]">
                {h.summary}
                {h.paidAt ? (
                  <span className="text-sm text-[var(--dim)]">
                    {" "}
                    · {new Date(h.paidAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
