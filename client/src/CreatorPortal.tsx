// The Creator Portal — Battle Book's owner console (spec:
// ~/workspace/battle-book/creator-portal-spec.md, Step 1).
//
// A SEPARATE surface from the member app: it renders instead of the
// app when the URL carries /creator (or #/creator), behind its own
// code gate. The member sign-in is not a key to this door — every
// portal action verifies an opaque creator session token on the
// server, and the token lives in sessionStorage only (cleared when
// the tab closes; never localStorage, never a cookie, never in the
// URL). The code itself is never stored anywhere client-side: it is
// typed, sent once to the login action, and forgotten.
//
// The five queues are views over the app's existing records — the
// Outpost orders, the feedback store, contributions, and the
// reviewable source tables — surfaced here, never copied. Member
// data appears only where the work needs it (a complaint's text, an
// order's shipping address on its detail screen), and internal
// creator notes never leave this side of the gate.

import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { DONATION_PERCENT, ORDER_STATUS_LABEL, OUTPOST_PRODUCTS, formatCents } from "./outpost";

const inputCls =
  "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)]";
const labelCls = "mb-1 block text-sm font-semibold text-[var(--text)]";
const btnPrimary =
  "rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-text)] disabled:opacity-50";
const btnGhost =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)] disabled:opacity-50";
const btnSmall =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold text-[var(--text)] disabled:opacity-50";

function Chip({ children, tone }: { children: ReactNode; tone?: "official" | "amber" | "red" | "plain" }) {
  const cls =
    tone === "official"
      ? "bg-[var(--accent)] text-[var(--accent-text)]"
      : tone === "amber"
        ? "bg-[var(--amber-bg)] text-[var(--amber)]"
        : tone === "red"
          ? "bg-[var(--red-bg)] text-[var(--red)]"
          : "bg-[var(--surface2)] text-[var(--dim)]";
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold tracking-wide ${cls}`}>{children}</span>;
}

function fmtDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("That file isn't an image — proofs are image files."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("That file couldn't be read."));
    reader.readAsDataURL(file);
  });
}

function deviceKey(): string {
  try {
    let key = window.localStorage.getItem("bb-creator-device-key");
    if (!key) {
      key = `device-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
      window.localStorage.setItem("bb-creator-device-key", key);
    }
    return key;
  } catch {
    return "unknown-device";
  }
}

function deviceLabel(): string {
  const ua = navigator.userAgent || "";
  const kind = /iphone|ipad/i.test(ua) ? "iPhone/iPad" : /android/i.test(ua) ? "Android" : /macintosh/i.test(ua) ? "Mac" : /windows/i.test(ua) ? "Windows" : "Device";
  return `${kind} · ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

const TOKEN_KEY = "bb-creator-token";

type PortalTab =
  | "dashboard"
  | "orders"
  | "flags"
  | "complaints"
  | "suggestions"
  | "approvals"
  | "feedback"
  | "controls"
  | "activity"
  | "security";

export function CreatorPortal() {
  const queryClient = useQueryClient();
  const [token, setTokenState] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem(TOKEN_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [tab, setTab] = useState<PortalTab>("dashboard");

  const setToken = (t: string) => {
    try {
      if (t) window.sessionStorage.setItem(TOKEN_KEY, t);
      else window.sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* sessionStorage unavailable — the session lasts this render only */
    }
    setTokenState(t);
  };

  const statusQ = useQuery({
    queryKey: ["creator", "setup-status"],
    queryFn: () => api.getCreatorSetupStatus({}),
  });
  const sessionQ = useQuery({
    queryKey: ["creator", "session", token],
    queryFn: () => api.getCreatorSession({ token }),
    enabled: token.length > 0,
    retry: false,
  });

  const logout = useMutation({
    mutationFn: () => api.creatorLogout({ token }),
    onSettled: () => {
      setToken("");
      void queryClient.invalidateQueries({ queryKey: ["creator"] });
    },
  });

  const backToApp = () => {
    window.location.hash = "";
    window.location.pathname = window.location.pathname.replace(/\/creator\/?$/, "/");
    window.location.reload();
  };

  if (statusQ.isPending) {
    return (
      <div className="min-h-screen bg-[var(--bg)] px-4 py-10">
        <p className="mx-auto max-w-md text-base text-[var(--dim)]">Opening the creator gate…</p>
      </div>
    );
  }

  // Signed out (or the stored session died): the gate.
  if (!token || sessionQ.isError) {
    return (
      <CreatorGate
        setupRequired={statusQ.data?.setupRequired ?? false}
        onSignedIn={(t) => {
          setToken(t);
          setTab("dashboard");
        }}
        onBackToApp={backToApp}
      />
    );
  }

  const session = sessionQ.data;
  const tabs: { key: PortalTab; label: string }[] = [
    { key: "dashboard", label: "Dashboard" },
    { key: "orders", label: "Orders" },
    { key: "flags", label: "Flags" },
    { key: "complaints", label: "Complaints" },
    { key: "suggestions", label: "Suggestions" },
    { key: "approvals", label: "Approvals" },
    { key: "feedback", label: "Feedback" },
    { key: "controls", label: "Controls" },
    { key: "activity", label: "Activity" },
    { key: "security", label: "Security" },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-6">
      <div className="mx-auto max-w-3xl">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-display text-2xl font-bold leading-tight text-[var(--text)]">Creator Portal</p>
            <p className="text-sm font-semibold text-[var(--dim)]">
              {session ? `${session.displayName} · ${session.roleLabel}` : "Signing in…"}
              {session ? ` · bound to ${session.ownerName}` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Back to Battle Book" onClick={backToApp} className={btnSmall}>
              Back to app
            </button>
            <button
              type="button"
              aria-label="Sign out of the Creator Portal"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
              className={btnSmall}
            >
              Sign out
            </button>
          </div>
        </header>

        <PortalSearch token={token} go={setTab} />

        <nav aria-label="Creator Portal sections" className="mb-6 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-label={`Open ${t.label}`}
              aria-pressed={tab === t.key}
              onClick={() => setTab(t.key)}
              className={
                tab === t.key
                  ? "rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] px-3 py-2 text-sm font-bold text-[var(--text)]"
                  : "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--text)]"
              }
            >
              {t.label}
            </button>
          ))}
        </nav>

        {sessionQ.isPending ? (
          <p className="text-base text-[var(--dim)]">Verifying your creator session…</p>
        ) : (
          <>
            {tab === "dashboard" ? <DashboardTab token={token} go={setTab} /> : null}
            {tab === "orders" ? <OrdersTab token={token} /> : null}
            {tab === "flags" ? <FlagsTab token={token} /> : null}
            {tab === "complaints" ? <ComplaintsTab token={token} /> : null}
            {tab === "suggestions" ? <SuggestionsTab token={token} /> : null}
            {tab === "approvals" ? <ApprovalsTab token={token} /> : null}
            {tab === "feedback" ? <FeedbackTab token={token} /> : null}
            {tab === "controls" ? <ControlsTab token={token} /> : null}
            {tab === "activity" ? <ActivityTab token={token} /> : null}
            {tab === "security" ? (
              <SecurityTab
                token={token}
                onTokenRotated={setToken}
                onSignedOut={() => setToken("")}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function PortalSearch({ token, go }: { token: string; go: (t: PortalTab) => void }) {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const searchQ = useQuery({
    queryKey: ["creator", "search", submitted],
    queryFn: () => api.searchCreatorWork({ token, query: submitted }),
    enabled: submitted.trim().length >= 2,
  });
  const queueToTab: Record<string, PortalTab> = {
    orders: "orders",
    flags: "flags",
    complaints: "complaints",
    suggestions: "suggestions",
    approvals: "approvals",
  };
  return (
    <div className="mb-4">
      <form
        aria-label="Search creator work"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(query.trim());
        }}
        className="flex gap-2"
      >
        <input
          aria-label="Search orders, flags, complaints, suggestions, approvals"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={inputCls}
          placeholder="Search the queues — an order ID, a name, a word…"
        />
        <button type="submit" aria-label="Search" className={btnGhost}>
          Search
        </button>
      </form>
      {submitted.length >= 2 ? (
        <div className="mt-2 space-y-2">
          {searchQ.isPending ? <p className="text-sm text-[var(--dim)]">Searching…</p> : null}
          {searchQ.data?.hits.length === 0 ? (
            <p className="text-sm text-[var(--dim)]">Nothing in the queues matches “{submitted}”.</p>
          ) : null}
          {(searchQ.data?.hits ?? []).map((h) => (
            <button
              key={h.key}
              type="button"
              aria-label={`Open ${h.title} in ${h.queue}`}
              onClick={() => go(queueToTab[h.queue] ?? "dashboard")}
              className="block w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-left"
            >
              <span className="font-display block text-base font-bold text-[var(--text)]">{h.title}</span>
              <span className="block text-sm text-[var(--dim)]">{h.detail}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* --------------------------------- Gate --------------------------------- */

function CreatorGate({
  setupRequired,
  onSignedIn,
  onBackToApp,
}: {
  setupRequired: boolean;
  onSignedIn: (token: string) => void;
  onBackToApp: () => void;
}) {
  const [code, setCode] = useState("");
  const [confirm, setConfirm] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [error, setError] = useState("");

  const login = useMutation({
    mutationFn: () => api.creatorLogin({ code, deviceKey: deviceKey() }),
    onSuccess: (res) => {
      if (res.ok && res.token) {
        setCode("");
        onSignedIn(res.token);
      } else {
        setError(res.message || "That code didn't work.");
      }
    },
    onError: () => setError("The gate couldn't be reached. Try again."),
  });

  const setup = useMutation({
    mutationFn: () => api.creatorSetup({ setupKey: setupKey.trim(), code, deviceLabel: deviceLabel() }),
    onSuccess: (res) => {
      setCode("");
      setConfirm("");
      setSetupKey("");
      onSignedIn(res.token);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Setup couldn't be completed."),
  });

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="font-display text-sm font-bold tracking-widest text-[var(--dim)]">BATTLE BOOK — CREATOR</p>
          <h1 className="font-display mt-2 text-3xl font-bold text-[var(--text)]">
            {setupRequired ? "Set up creator access" : "Creator sign-in"}
          </h1>
          {setupRequired ? (
            <>
              <p className="mt-3 text-base text-[var(--dim)]">
                This deployment has no creator yet. Setup happens once: it needs the setup key the operator
                placed in this deployment (there is no default), and the creator code you choose here — a
                passphrase of at least 12 characters. Only its salted hash is stored; the code itself is never
                written down anywhere in the app.
              </p>
              <div className="mt-4">
                <label htmlFor="cp-setup-key" className={labelCls}>Setup key (from the deployment)</label>
                <input
                  id="cp-setup-key"
                  aria-label="Setup key"
                  type="password"
                  autoComplete="off"
                  value={setupKey}
                  onChange={(e) => setSetupKey(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="mt-4">
                <label htmlFor="cp-new-code" className={labelCls}>Choose your creator code (12+ characters)</label>
                <input
                  id="cp-new-code"
                  aria-label="Choose your creator code"
                  type="password"
                  autoComplete="new-password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="mt-4">
                <label htmlFor="cp-confirm-code" className={labelCls}>Type it again</label>
                <input
                  id="cp-confirm-code"
                  aria-label="Confirm your creator code"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputCls}
                />
              </div>
              {code.length > 0 && code.length < 12 ? (
                <p className="mt-2 text-sm font-semibold text-[var(--amber)]" role="status">
                  {12 - code.length} more character{12 - code.length === 1 ? "" : "s"} to go.
                </p>
              ) : null}
              {confirm.length > 0 && confirm !== code ? (
                <p className="mt-2 text-sm font-semibold text-[var(--amber)]" role="status">The two copies don&apos;t match yet.</p>
              ) : null}
              <button
                type="button"
                aria-label="Complete creator setup"
                disabled={setup.isPending || setupKey.trim().length === 0 || code.length < 12 || confirm !== code}
                onClick={() => {
                  setError("");
                  setup.mutate();
                }}
                className={`${btnPrimary} mt-5 w-full`}
              >
                {setup.isPending ? "Setting up…" : "Complete setup & sign in"}
              </button>
            </>
          ) : (
            <>
              <p className="mt-3 text-base text-[var(--dim)]">
                The creator code is separate from every member sign-in. Picking your profile in the app never
                opens this door.
              </p>
              <div className="mt-4">
                <label htmlFor="cp-code" className={labelCls}>Creator code</label>
                <input
                  id="cp-code"
                  aria-label="Creator code"
                  type="password"
                  autoComplete="current-password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && code.length > 0 && !login.isPending) {
                      setError("");
                      login.mutate();
                    }
                  }}
                  className={inputCls}
                />
              </div>
              <button
                type="button"
                aria-label="Sign in to the Creator Portal"
                disabled={login.isPending || code.length === 0}
                onClick={() => {
                  setError("");
                  login.mutate();
                }}
                className={`${btnPrimary} mt-5 w-full`}
              >
                {login.isPending ? "Checking…" : "Sign in"}
              </button>
              <p className="mt-3 text-sm text-[var(--dim)]">
                Too many wrong tries locks the gate for a while — the lock is the protection working, not a
                malfunction. There is no “forgot code” link by design: recovery is a deployment-level reset by
                the operator.
              </p>
            </>
          )}
          {error ? (
            <p className="mt-3 text-sm font-semibold text-[var(--red)]" role="alert">{error}</p>
          ) : null}
          <p className="mt-5 rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-sm text-[var(--dim)]">
            Honest label: this code is an owner gate for Battle Book&apos;s prototype sign-in system. It is not
            ID.me, and it is not proof of legal identity — it exists so the app&apos;s own queues have exactly
            one accountable operator.
          </p>
          <button type="button" aria-label="Back to Battle Book" onClick={onBackToApp} className={`${btnGhost} mt-4 w-full`}>
            Back to Battle Book
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Dashboard ------------------------------ */

function DashboardTab({ token, go }: { token: string; go: (t: PortalTab) => void }) {
  const dashQ = useQuery({
    queryKey: ["creator", "dashboard", token],
    queryFn: () => api.getCreatorDashboard({ token }),
  });
  const d = dashQ.data;
  if (dashQ.isPending) return <p className="text-base text-[var(--dim)]">Loading the dashboard…</p>;
  if (dashQ.isError || !d) {
    return <p className="text-base text-[var(--red)]">The dashboard couldn&apos;t load — a queue that fails to load never reports as zero. Reopen the tab to try again.</p>;
  }
  const tiles: { label: string; big: string; sub: string; tab: PortalTab; hot?: boolean }[] = [
    {
      label: "Orders",
      big: String(d.orders.open),
      sub: `${d.orders.needsProof} need a proof · ${d.orders.needsShipping} ready to ship`,
      tab: "orders",
      hot: d.orders.needsProof > 0,
    },
    {
      label: "Flags",
      big: String(d.flags.open),
      sub: d.flags.safety > 0 ? `${d.flags.safety} safety/privacy — first` : "Nothing safety-flagged",
      tab: "flags",
      hot: d.flags.safety > 0,
    },
    {
      label: "Complaints",
      big: String(d.complaints.open),
      sub: `${d.complaints.fresh} new${d.complaints.oldestDays > 0 ? ` · oldest waiting ${d.complaints.oldestDays}d` : ""}`,
      tab: "complaints",
      hot: d.complaints.fresh > 0,
    },
    {
      label: "Suggestions",
      big: String(d.suggestions.fresh),
      sub: "New suggestions waiting",
      tab: "suggestions",
    },
    {
      label: "Approvals",
      big: String(d.approvals.pending),
      sub: d.approvals.oldestDays > 0 ? `Oldest waiting ${d.approvals.oldestDays}d` : "New information to review",
      tab: "approvals",
      hot: d.approvals.pending > 0,
    },
    {
      label: "Feedback",
      big: String(d.feedback.fresh),
      sub: "Unread ordinary feedback",
      tab: "feedback",
    },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <button
            key={t.label}
            type="button"
            aria-label={`Open ${t.label} — ${t.big}. ${t.sub}`}
            onClick={() => go(t.tab)}
            className={`rounded-[var(--radius)] border bg-[var(--surface)] p-4 text-left ${t.hot ? "border-2 border-[var(--amber)]" : "border-[var(--border)]"}`}
          >
            <span className="block text-sm font-bold tracking-wide text-[var(--dim)]">{t.label.toUpperCase()}</span>
            <span className="font-display block text-3xl font-bold text-[var(--text)]">{t.big}</span>
            <span className="mt-1 block text-sm text-[var(--dim)]">{t.sub}</span>
          </button>
        ))}
      </div>

      <section aria-label="Outpost snapshot" className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="font-display text-lg font-bold text-[var(--text)]">The Outpost today</h3>
        <p className="mt-1 text-base text-[var(--text)]">
          {formatCents(d.outpost.todayCents)} today · {formatCents(d.outpost.weekCents)} this week ·{" "}
          {formatCents(d.outpost.monthCents)} this month · {d.outpost.orderCount} orders
          {d.outpost.refundedCents > 0 ? ` · ${formatCents(d.outpost.refundedCents)} refunded` : ""}
          {d.outpost.pausedProducts > 0 ? ` · ${d.outpost.pausedProducts} product${d.outpost.pausedProducts === 1 ? "" : "s"} paused` : ""}
        </p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Checkout is still gated off — orders are unpaid requests until payments are wired (shop Step 2).
        </p>
      </section>

      <section aria-label="Quick actions" className="mt-6">
        <h3 className="font-display mb-2 text-lg font-bold text-[var(--text)]">Quick actions</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-label="Work the maker queue" onClick={() => go("orders")} className={btnGhost}>Work the maker queue</button>
          <button type="button" aria-label="Review the oldest approval" onClick={() => go("approvals")} className={btnGhost}>Review approvals</button>
          <button type="button" aria-label="Post or change the announcement" onClick={() => go("controls")} className={btnGhost}>Announcement</button>
          <button type="button" aria-label="Open security settings" onClick={() => go("security")} className={btnGhost}>Security</button>
        </div>
        {d.announcement ? (
          <p className="mt-3 text-sm text-[var(--dim)]">
            Announcement: “{d.announcement.title}” — {d.announcement.active ? "live in the app now" : "saved, not live"}.
          </p>
        ) : (
          <p className="mt-3 text-sm text-[var(--dim)]">No announcement set. Post one from Controls when there&apos;s something every member should see.</p>
        )}
      </section>

      <section aria-label="Recent activity" className="mt-6">
        <h3 className="font-display mb-2 text-lg font-bold text-[var(--text)]">Recent activity</h3>
        {d.recentActivity.length === 0 ? (
          <p className="text-sm text-[var(--dim)]">Nothing yet — creator actions land here as they happen.</p>
        ) : (
          <div className="space-y-2">
            {d.recentActivity.map((a) => (
              <p key={a.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]">
                <span className="font-bold">{a.action.replace(/_/g, " ")}</span>
                {a.targetType ? ` · ${a.targetType}${a.targetId ? ` ${a.targetId}` : ""}` : ""}
                {a.reason ? ` — ${a.reason}` : ""}
                <span className="block text-[var(--dim)]">{fmtDate(a.createdAt)}</span>
              </p>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* --------------------------------- Orders ------------------------------- */

const ORDER_FILTERS = [
  "all",
  "received",
  "proof-pending",
  "proof-approved",
  "proof-changes-requested",
  "in-production",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

function OrdersTab({ token }: { token: string }) {
  const [filter, setFilter] = useState<(typeof ORDER_FILTERS)[number]>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const ordersQ = useQuery({
    queryKey: ["creator", "orders", token, filter],
    queryFn: () => api.listCreatorOrders({ token, status: filter }),
  });
  const orders = ordersQ.data?.orders ?? [];
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Order status filter">
        {ORDER_FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-label={`Filter orders: ${f === "all" ? "All" : (ORDER_STATUS_LABEL[f] ?? f)}`}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={filter === f ? "rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] px-3 py-1.5 text-sm font-bold text-[var(--text)]" : "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold text-[var(--text)]"}
          >
            {f === "all" ? "All" : (ORDER_STATUS_LABEL[f] ?? f)}
          </button>
        ))}
      </div>
      {ordersQ.data && ordersQ.data.charityTotals.length > 0 ? (
        <div className="mb-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-display text-base font-bold text-[var(--text)]">
            Charity give-back — donations recorded by charity
          </p>
          <div className="mt-2 space-y-1">
            {ordersQ.data.charityTotals.map((ct) => (
              <p key={ct.charityId} className="text-sm text-[var(--text)]">
                {ct.charityName}: <strong>{formatCents(ct.donationCents)}</strong>{" "}
                <span className="text-[var(--dim)]">
                  across {ct.orderCount} {ct.orderCount === 1 ? "order" : "orders"}
                </span>
              </p>
            ))}
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Recorded at order time ({DONATION_PERCENT}% of each order total). Cancelled and refunded orders are
            excluded; nothing has been transferred — donations move when orders are paid.
          </p>
        </div>
      ) : null}
      {ordersQ.isPending ? <p className="text-base text-[var(--dim)]">Loading orders…</p> : null}
      {ordersQ.isError ? <p className="text-base text-[var(--red)]">Orders couldn&apos;t load. Try again.</p> : null}
      {!ordersQ.isPending && orders.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)]">No orders in this state.</p>
      ) : null}
      <div className="space-y-3">
        {orders.map((o) => (
          <article key={o.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-base font-bold text-[var(--text)]">Order {o.id}</span>
              <Chip tone={o.status === "delivered" ? "official" : o.status === "cancelled" || o.status === "refunded" ? "red" : "amber"}>
                {ORDER_STATUS_LABEL[o.status] ?? o.status}
              </Chip>
              <Chip>{o.paymentState}</Chip>
              <span className="text-sm text-[var(--dim)]">{o.memberName} · {fmtDate(o.createdAt)} · {formatCents(o.totalCents)}</span>
            </div>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {o.items.map((i) => `${i.qty}× ${i.productTitle}`).join(" · ")}
            </p>
            {o.charityId ? (
              <p className="mt-1 text-sm text-[var(--dim)]">
                Charity: {o.charityName} — {formatCents(o.donationCents)} give-back
              </p>
            ) : null}
            <button
              type="button"
              aria-label={`${openId === o.id ? "Close" : "Open"} order ${o.id}`}
              onClick={() => setOpenId(openId === o.id ? null : o.id)}
              className={`${btnSmall} mt-2`}
            >
              {openId === o.id ? "Close" : "Open order"}
            </button>
            {openId === o.id ? <OrderDetail token={token} orderId={o.id} /> : null}
          </article>
        ))}
      </div>
      <CatalogControls token={token} />
      <AdminControls token={token} />
    </div>
  );
}

function OrderDetail({ token, orderId }: { token: string; orderId: string }) {
  const queryClient = useQueryClient();
  const detailQ = useQuery({
    queryKey: ["creator", "order", token, orderId],
    queryFn: () => api.getCreatorOrder({ token, orderId }),
  });
  const [carrier, setCarrier] = useState("USPS");
  const [tracking, setTracking] = useState("");
  const [providerRef, setProviderRef] = useState("");
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["creator", "orders"] });
    void queryClient.invalidateQueries({ queryKey: ["creator", "order", token, orderId] });
    void queryClient.invalidateQueries({ queryKey: ["creator", "dashboard"] });
  };
  const advance = useMutation({
    mutationFn: (next: "in-production" | "delivered" | "refunded") =>
      api.advanceCreatorOrder({ token, orderId, next }),
    onSuccess: invalidate,
  });
  const ship = useMutation({
    mutationFn: () =>
      api.shipCreatorOrder({ token, orderId, carrier, trackingNumber: tracking.trim(), providerOrderRef: providerRef.trim() }),
    onSuccess: () => {
      setTracking("");
      setProviderRef("");
      invalidate();
    },
  });
  const proof = useMutation({
    mutationFn: async (args: { itemId: number; file: File }) => {
      const dataUrl = await readFileAsDataUrl(args.file);
      return api.uploadCreatorProof({ token, orderId, itemId: args.itemId, imageRefs: [dataUrl] });
    },
    onSuccess: invalidate,
  });

  const d = detailQ.data;
  if (detailQ.isPending) return <p className="mt-3 text-sm text-[var(--dim)]">Loading the order…</p>;
  if (detailQ.isError || !d) return <p className="mt-3 text-sm text-[var(--red)]">This order couldn&apos;t load.</p>;
  const o = d.order;
  const addr = o.shippingAddress ?? {};
  return (
    <div className="mt-3 border-t border-[var(--border)] pt-3">
      <div className="space-y-2">
        {o.items.map((item) => (
          <div key={item.id} className="rounded-[var(--radius)] bg-[var(--surface2)] p-3">
            <p className="text-base font-bold text-[var(--text)]">
              {item.qty}× {item.productTitle} — {formatCents(item.unitPriceCents * item.qty)}
            </p>
            {item.variantLabel ? <p className="mt-0.5 text-sm text-[var(--dim)]">{item.variantLabel}</p> : null}
            {Object.entries(item.configuration).length > 0 ? (
              <p className="mt-0.5 text-sm text-[var(--dim)]">
                {Object.entries(item.configuration).map(([k, v]) => `${k}: ${v}`).join(" · ")}
              </p>
            ) : null}
            {typeof item.design["note"] === "string" && item.design["note"] ? (
              <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text)]">Member note: {String(item.design["note"])}</p>
            ) : null}
            {item.proof ? (
              <div className="mt-2">
                <Chip tone={item.proof.state === "approved" ? "official" : "amber"}>
                  PROOF V{item.proof.version} — {item.proof.state.toUpperCase()}
                </Chip>
                {item.proof.memberNote ? <p className="mt-1 text-sm text-[var(--text)]">Member: {item.proof.memberNote}</p> : null}
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.proof.imageRefs.map((ref, idx) => (
                    <img key={idx} src={ref} alt={`Current proof for ${item.productTitle}`} className="h-24 w-24 rounded-[var(--radius)] border border-[var(--border)] object-cover" />
                  ))}
                </div>
              </div>
            ) : null}
            {item.kind === "custom-shirt" || item.kind === "custom-patch" ? (
              <div className="mt-2">
                <label htmlFor={`proof-file-${item.id}`} className={labelCls}>Upload a proof image for this item</label>
                <input
                  id={`proof-file-${item.id}`}
                  aria-label={`Upload proof for ${item.productTitle}`}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) proof.mutate({ itemId: item.id, file: f });
                    e.target.value = "";
                  }}
                  className="text-sm text-[var(--text)]"
                />
                {proof.isPending ? <p className="mt-1 text-sm text-[var(--dim)]">Uploading the proof…</p> : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {o.charityId ? (
        <p className="mt-3 text-sm text-[var(--text)]">
          Charity give-back: <strong>{formatCents(o.donationCents)}</strong> to {o.charityName}{" "}
          <span className="text-[var(--dim)]">(recorded on the order; moves when the order is paid)</span>
        </p>
      ) : null}

      <p className="mt-3 text-sm font-bold text-[var(--text)]">Ship to (fulfillment only)</p>
      <p className="text-sm text-[var(--dim)]">
        {[addr.name, addr.line1, addr.line2, [addr.city, addr.state, addr.zip].filter(Boolean).join(" ")].filter(Boolean).join(" · ") || "No address on file."}
      </p>
      {d.adminNotes ? (
        <p className="mt-2 rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-sm text-[var(--text)]">
          <span className="font-bold">Internal notes:</span> {d.adminNotes}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {o.status === "proof-approved" ? (
          <button type="button" aria-label="Start production" disabled={advance.isPending} onClick={() => advance.mutate("in-production")} className={btnPrimary}>
            Start production
          </button>
        ) : null}
        {o.status === "shipped" ? (
          <button type="button" aria-label="Mark delivered" disabled={advance.isPending} onClick={() => advance.mutate("delivered")} className={btnPrimary}>
            Mark delivered
          </button>
        ) : null}
        {o.status !== "delivered" && o.status !== "cancelled" && o.status !== "refunded" ? (
          <button type="button" aria-label="Refund this order" disabled={advance.isPending} onClick={() => advance.mutate("refunded")} className={btnGhost}>
            Refund order
          </button>
        ) : null}
      </div>
      {(advance.isError || ship.isError || proof.isError) ? (
        <p className="mt-2 text-sm text-[var(--red)]" role="alert">
          {((advance.error ?? ship.error ?? proof.error) as Error)?.message ?? "That action couldn't be completed."}
        </p>
      ) : null}

      {o.status === "in-production" ? (
        <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] p-3">
          <p className="font-display text-base font-bold text-[var(--text)]">Ship it</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <div>
              <label htmlFor={`ship-carrier-${o.id}`} className={labelCls}>Carrier</label>
              <input id={`ship-carrier-${o.id}`} aria-label="Carrier" value={carrier} onChange={(e) => setCarrier(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor={`ship-tracking-${o.id}`} className={labelCls}>Tracking number</label>
              <input id={`ship-tracking-${o.id}`} aria-label="Tracking number" value={tracking} onChange={(e) => setTracking(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor={`ship-ref-${o.id}`} className={labelCls}>Provider order ref (optional)</label>
              <input id={`ship-ref-${o.id}`} aria-label="Provider order reference" value={providerRef} onChange={(e) => setProviderRef(e.target.value)} className={inputCls} />
            </div>
          </div>
          <button
            type="button"
            aria-label="Mark shipped with tracking"
            disabled={ship.isPending || tracking.trim().length === 0}
            onClick={() => ship.mutate()}
            className={`${btnPrimary} mt-3`}
          >
            {ship.isPending ? "Saving…" : "Mark shipped"}
          </button>
          <p className="mt-1 text-sm text-[var(--dim)]">Shipping always requires a carrier and a tracking number — an order never shows “shipped” without one.</p>
        </div>
      ) : null}
      {o.shipment ? (
        <p className="mt-2 text-sm text-[var(--dim)]">
          Shipped via {o.shipment.carrier} · tracking {o.shipment.trackingNumber}
          {o.shipment.deliveredAt ? ` · delivered ${fmtDate(o.shipment.deliveredAt)}` : ""}
        </p>
      ) : null}

      {d.audit.length > 0 ? (
        <div className="mt-3">
          <p className="text-sm font-bold text-[var(--text)]">Order history (creator actions)</p>
          {d.audit.map((a) => (
            <p key={a.id} className="text-sm text-[var(--dim)]">
              {a.action.replace(/_/g, " ")}{a.reason ? ` — ${a.reason}` : ""} · {fmtDate(a.createdAt)}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CatalogControls({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const stateQ = useQuery({ queryKey: ["outpost-state"], queryFn: () => api.getOutpostState({}) });
  const [prices, setPrices] = useState<Record<string, string>>({});
  const save = useMutation({
    mutationFn: (args: { productId: string; priceCents: number | null; active: boolean; licenseRef: string }) =>
      api.setCreatorProductOverride({ token, ...args }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["outpost-state"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "dashboard"] });
    },
  });
  const overrides = new Map((stateQ.data?.overrides ?? []).map((ov) => [ov.productId, ov]));
  return (
    <section aria-label="Catalog controls" className="mt-8">
      <h3 className="font-display text-xl font-bold text-[var(--text)]">Catalog</h3>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Prices and availability for The Outpost. A design flagged as needing a license can&apos;t be switched on
        without its license reference — the trademark gate is enforced here, not by memory.
      </p>
      <div className="mt-3 space-y-2">
        {OUTPOST_PRODUCTS.map((p) => {
          const ov = overrides.get(p.id);
          const active = ov?.active ?? true;
          const priceDollars = prices[p.id] ?? String(((ov?.priceCents ?? p.basePriceCents) / 100).toFixed(2));
          return (
            <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <span className="min-w-40 flex-1 text-base font-bold text-[var(--text)]">{p.title}</span>
              <Chip tone={active ? "official" : "red"}>{active ? "ACTIVE" : "PAUSED"}</Chip>
              {p.rights === "licensed" ? <Chip tone="amber">LICENSE REQUIRED</Chip> : null}
              <label className="sr-only" htmlFor={`price-${p.id}`}>Price in dollars for {p.title}</label>
              <input
                id={`price-${p.id}`}
                aria-label={`Price in dollars for ${p.title}`}
                value={priceDollars}
                onChange={(e) => setPrices((prev) => ({ ...prev, [p.id]: e.target.value }))}
                className="w-24 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-sm text-[var(--text)]"
              />
              <button
                type="button"
                aria-label={`Save price for ${p.title}`}
                disabled={save.isPending}
                onClick={() =>
                  save.mutate({
                    productId: p.id,
                    priceCents: Math.round(Number(priceDollars) * 100) || null,
                    active,
                    licenseRef: "",
                  })
                }
                className={btnSmall}
              >
                Save price
              </button>
              <button
                type="button"
                aria-label={`${active ? "Pause" : "Activate"} ${p.title}`}
                disabled={save.isPending}
                onClick={() =>
                  save.mutate({
                    productId: p.id,
                    priceCents: ov?.priceCents ?? null,
                    active: !active,
                    licenseRef: "",
                  })
                }
                className={btnSmall}
              >
                {active ? "Pause" : "Activate"}
              </button>
            </div>
          );
        })}
      </div>
      {save.isError ? (
        <p className="mt-2 text-sm text-[var(--red)]" role="alert">{(save.error as Error)?.message ?? "That change couldn't be saved."}</p>
      ) : null}
    </section>
  );
}

function AdminControls({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const adminsQ = useQuery({
    queryKey: ["creator", "admins", token],
    queryFn: () => api.getCreatorAdmins({ token }),
  });
  const toggle = useMutation({
    mutationFn: (args: { profileId: number; admin: boolean }) => api.setCreatorOutpostAdmin({ token, ...args }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["creator", "admins"] }),
  });
  const data = adminsQ.data;
  if (!data) return null;
  return (
    <section aria-label="Maker management" className="mt-8">
      <h3 className="font-display text-xl font-bold text-[var(--text)]">Makers</h3>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Outpost admins work the in-app maker desk. The portal itself stays owner-only — a maker is never a
        second creator.
      </p>
      <div className="mt-3 space-y-2">
        {data.profiles.map((p) => {
          const isAdmin = data.adminIds.includes(p.id);
          return (
            <div key={p.id} className="flex items-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <span className="flex-1 text-base text-[var(--text)]">{p.name}</span>
              <Chip tone={isAdmin ? "official" : "plain"}>{isAdmin ? "MAKER" : "MEMBER"}</Chip>
              <button
                type="button"
                aria-label={`${isAdmin ? "Remove maker access from" : "Grant maker access to"} ${p.name}`}
                disabled={toggle.isPending}
                onClick={() => toggle.mutate({ profileId: p.id, admin: !isAdmin })}
                className={btnSmall}
              >
                {isAdmin ? "Remove" : "Make maker"}
              </button>
            </div>
          );
        })}
      </div>
      {toggle.isError ? (
        <p className="mt-2 text-sm text-[var(--red)]" role="alert">{(toggle.error as Error)?.message ?? "That change couldn't be saved."}</p>
      ) : null}
    </section>
  );
}

/* --------------------------------- Flags -------------------------------- */

type CreatorFlag = ApiResponse<typeof api, "listCreatorFlags">["flags"][number];

function FlagsTab({ token }: { token: string }) {
  const flagsQ = useQuery({
    queryKey: ["creator", "flags", token],
    queryFn: () => api.listCreatorFlags({ token }),
  });
  const flags = flagsQ.data?.flags ?? [];
  return (
    <div>
      <p className="mb-3 text-sm text-[var(--dim)]">
        One moderation queue for reported things: entry flags, member reports, and reported listings and
        requests. (Reported items still waiting in Approvals carry their badge there instead — nothing is
        counted twice.) Every flag ends in a decision: dismiss, remove, warn, or escalate.
      </p>
      {flagsQ.isPending ? <p className="text-base text-[var(--dim)]">Loading flags…</p> : null}
      {flagsQ.isError ? <p className="text-base text-[var(--red)]">Flags couldn&apos;t load. Try again.</p> : null}
      {!flagsQ.isPending && flags.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)]">No open flags. The floor is clean.</p>
      ) : null}
      <div className="space-y-3">
        {flags.map((f) => (
          <FlagCard key={f.key} token={token} flag={f} />
        ))}
      </div>
    </div>
  );
}

function FlagCard({ token, flag }: { token: string; flag: CreatorFlag }) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [warnText, setWarnText] = useState("");
  const decide = useMutation({
    mutationFn: (decision: "dismissed" | "removed" | "warned" | "escalated") =>
      api.decideCreatorFlag({
        token,
        source: flag.source as Parameters<typeof api.decideCreatorFlag>[0]["source"],
        id: flag.id,
        decision,
        reason: reason.trim(),
        noteToReporter: note.trim(),
        warnText: warnText.trim(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["creator", "flags"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "approvals"] });
    },
  });
  const canWarn = flag.source === "moderation_report" ? flag.authorProfileId !== null : flag.source === "people_listing" || flag.source === "spouse_listing";
  const canRemove = flag.source !== "entry_flag";
  return (
    <article className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone={flag.priority === "safety_or_privacy" || flag.priority === "high" ? "red" : "amber"}>
          {flag.priority === "safety_or_privacy" ? "SAFETY / PRIVACY" : flag.priority === "high" ? "ESCALATED" : "FLAG"}
        </Chip>
        <Chip>{flag.source.replace(/_/g, " ")}</Chip>
        <Chip>{flag.isPublic ? "PUBLIC" : "NOT PUBLIC"}</Chip>
        <span className="text-sm text-[var(--dim)]">Reported by {flag.reporterName} · {fmtDate(flag.createdAt)}</span>
      </div>
      <p className="font-display mt-2 text-base font-bold text-[var(--text)]">{flag.targetTitle}</p>
      {flag.targetBody ? <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text)]">{flag.targetBody}</p> : null}
      <p className="mt-1 text-sm text-[var(--dim)]">Reason: {flag.reason.replace(/_/g, " ")}{flag.details && flag.details !== flag.targetBody ? ` — ${flag.details}` : ""}</p>
      <div className="mt-3 grid gap-2">
        <div>
          <label htmlFor={`flag-reason-${flag.key}`} className={labelCls}>Decision reason (recorded; sent to the author on a removal)</label>
          <input id={`flag-reason-${flag.key}`} aria-label="Decision reason" value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor={`flag-note-${flag.key}`} className={labelCls}>Note to the reporter (optional)</label>
          <input id={`flag-note-${flag.key}`} aria-label="Note to the reporter" value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} />
        </div>
        {canWarn ? (
          <div>
            <label htmlFor={`flag-warn-${flag.key}`} className={labelCls}>Warning text (for Warn — the member reads exactly this)</label>
            <input id={`flag-warn-${flag.key}`} aria-label="Warning text" value={warnText} onChange={(e) => setWarnText(e.target.value)} className={inputCls} />
          </div>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-label={`Dismiss flag on ${flag.targetTitle}`} disabled={decide.isPending} onClick={() => decide.mutate("dismissed")} className={btnGhost}>Dismiss</button>
        {canRemove ? (
          <button type="button" aria-label={`Remove ${flag.targetTitle}`} disabled={decide.isPending} onClick={() => decide.mutate("removed")} className={btnGhost}>Remove content</button>
        ) : null}
        {canWarn ? (
          <button type="button" aria-label={`Warn the author of ${flag.targetTitle}`} disabled={decide.isPending || warnText.trim().length === 0} onClick={() => decide.mutate("warned")} className={btnGhost}>Warn author</button>
        ) : null}
        <button type="button" aria-label={`Escalate flag on ${flag.targetTitle}`} disabled={decide.isPending} onClick={() => decide.mutate("escalated")} className={btnGhost}>Escalate</button>
      </div>
      {decide.isError ? (
        <p className="mt-2 text-sm text-[var(--red)]" role="alert">{(decide.error as Error)?.message ?? "That decision couldn't be recorded."}</p>
      ) : null}
    </article>
  );
}

/* ------------------------------- Complaints ----------------------------- */

function ComplaintsTab({ token }: { token: string }) {
  const [stateFilter, setStateFilter] = useState<"all" | "new" | "in_review" | "waiting_on_member" | "resolved" | "closed_no_action">("all");
  const [openId, setOpenId] = useState<number | null>(null);
  const complaintsQ = useQuery({
    queryKey: ["creator", "complaints", token, stateFilter],
    queryFn: () => api.listCreatorComplaints({ token, state: stateFilter }),
  });
  const complaints = complaintsQ.data?.complaints ?? [];
  const filters: { key: typeof stateFilter; label: string }[] = [
    { key: "all", label: "Open" },
    { key: "new", label: "New" },
    { key: "in_review", label: "In review" },
    { key: "waiting_on_member", label: "Waiting on member" },
    { key: "resolved", label: "Resolved" },
    { key: "closed_no_action", label: "Closed" },
  ];
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Complaint state filter">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-label={`Filter complaints: ${f.label}`}
            aria-pressed={stateFilter === f.key}
            onClick={() => setStateFilter(f.key)}
            className={stateFilter === f.key ? "rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] px-3 py-1.5 text-sm font-bold text-[var(--text)]" : "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold text-[var(--text)]"}
          >
            {f.label}
          </button>
        ))}
      </div>
      {complaintsQ.isPending ? <p className="text-base text-[var(--dim)]">Loading complaints…</p> : null}
      {complaintsQ.isError ? <p className="text-base text-[var(--red)]">Complaints couldn&apos;t load. Try again.</p> : null}
      {!complaintsQ.isPending && complaints.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)]">No complaints in this state.</p>
      ) : null}
      <div className="space-y-3">
        {complaints.map((c) => (
          <article key={c.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone={c.priority === "safety_or_privacy" ? "red" : c.priority === "high" ? "amber" : "plain"}>
                {c.priority === "safety_or_privacy" ? "SAFETY / PRIVACY" : c.priority === "high" ? "HIGH" : c.category.replace(/_/g, " ").toUpperCase()}
              </Chip>
              <Chip>{c.state.replace(/_/g, " ").toUpperCase()}</Chip>
              <span className="text-sm text-[var(--dim)]">{c.submitter} · {fmtDate(c.createdAt)}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-base text-[var(--text)]">{c.body}</p>
            <button
              type="button"
              aria-label={`${openId === c.id ? "Close" : "Open"} complaint from ${c.submitter}`}
              onClick={() => setOpenId(openId === c.id ? null : c.id)}
              className={`${btnSmall} mt-2`}
            >
              {openId === c.id ? "Close" : "Open case"}
            </button>
            {openId === c.id ? <ComplaintDetail token={token} id={c.id} /> : null}
          </article>
        ))}
      </div>
    </div>
  );
}

function ComplaintDetail({ token, id }: { token: string; id: number }) {
  const queryClient = useQueryClient();
  const detailQ = useQuery({
    queryKey: ["creator", "complaint", token, id],
    queryFn: () => api.getCreatorComplaint({ token, id }),
  });
  const [replyText, setReplyText] = useState("");
  const [noteText, setNoteText] = useState("");
  const [outcome, setOutcome] = useState("");
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["creator", "complaint", token, id] });
    void queryClient.invalidateQueries({ queryKey: ["creator", "complaints"] });
    void queryClient.invalidateQueries({ queryKey: ["creator", "dashboard"] });
  };
  const reply = useMutation({
    mutationFn: () => api.replyCreatorComplaint({ token, id, body: replyText.trim() }),
    onSuccess: () => {
      setReplyText("");
      invalidate();
    },
  });
  const note = useMutation({
    mutationFn: () => api.noteCreatorComplaint({ token, id, body: noteText.trim() }),
    onSuccess: () => {
      setNoteText("");
      invalidate();
    },
  });
  const setState = useMutation({
    mutationFn: (state: "in_review" | "waiting_on_member" | "resolved" | "closed_no_action") =>
      api.setCreatorComplaintState({ token, id, state, resolutionNote: outcome.trim() }),
    onSuccess: invalidate,
  });
  const setPriority = useMutation({
    mutationFn: (priority: "normal" | "high" | "safety_or_privacy") =>
      api.setCreatorComplaintPriority({ token, id, priority }),
    onSuccess: invalidate,
  });
  const d = detailQ.data;
  if (detailQ.isPending) return <p className="mt-3 text-sm text-[var(--dim)]">Loading the case…</p>;
  if (detailQ.isError || !d) return <p className="mt-3 text-sm text-[var(--red)]">This case couldn&apos;t load.</p>;
  const c = d.complaint;
  const err = (reply.error ?? note.error ?? setState.error ?? setPriority.error) as Error | null;
  return (
    <div className="mt-3 border-t border-[var(--border)] pt-3">
      {c.relatedType ? (
        <p className="text-sm text-[var(--dim)]">About: {c.relatedType}{c.relatedId ? ` ${c.relatedId}` : ""}{c.section ? ` · ${c.section}` : ""}</p>
      ) : null}
      <div className="mt-2 space-y-2">
        {d.responses.map((r) => (
          <div
            key={r.id}
            className={`rounded-[var(--radius)] p-3 text-sm ${r.memberVisible ? "bg-[var(--surface2)]" : "border border-dashed border-[var(--amber)] bg-[var(--surface)]"}`}
          >
            <p className="font-bold text-[var(--text)]">
              {r.authorType === "creator" ? "You (creator)" : "Member"}
              {!r.memberVisible ? " · INTERNAL — the member never sees this" : ""}
              <span className="ml-2 font-normal text-[var(--dim)]">{fmtDate(r.createdAt)}</span>
            </p>
            <p className="mt-0.5 whitespace-pre-wrap text-[var(--text)]">{r.body}</p>
          </div>
        ))}
        {d.responses.length === 0 ? <p className="text-sm text-[var(--dim)]">No replies yet.</p> : null}
      </div>

      <div className="mt-3">
        <label htmlFor={`complaint-reply-${id}`} className={labelCls}>Reply to the member (they see this, and get a notice)</label>
        <textarea id={`complaint-reply-${id}`} aria-label="Reply to the member" value={replyText} onChange={(e) => setReplyText(e.target.value)} rows={3} className={inputCls} />
        <button type="button" aria-label="Send reply" disabled={reply.isPending || replyText.trim().length === 0} onClick={() => reply.mutate()} className={`${btnPrimary} mt-2`}>
          {reply.isPending ? "Sending…" : "Send reply"}
        </button>
      </div>
      <div className="mt-3">
        <label htmlFor={`complaint-note-${id}`} className={labelCls}>Internal note (creator-only, never sent)</label>
        <textarea id={`complaint-note-${id}`} aria-label="Internal note" value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={2} className={inputCls} />
        <button type="button" aria-label="Add internal note" disabled={note.isPending || noteText.trim().length === 0} onClick={() => note.mutate()} className={`${btnGhost} mt-2`}>
          {note.isPending ? "Saving…" : "Add note"}
        </button>
      </div>

      <div className="mt-4 border-t border-[var(--border)] pt-3">
        <label htmlFor={`complaint-outcome-${id}`} className={labelCls}>Outcome note (sent to the member when you resolve or close)</label>
        <input id={`complaint-outcome-${id}`} aria-label="Outcome note" value={outcome} onChange={(e) => setOutcome(e.target.value)} className={inputCls} />
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" aria-label="Mark in review" disabled={setState.isPending} onClick={() => setState.mutate("in_review")} className={btnSmall}>In review</button>
          <button type="button" aria-label="Resolve complaint" disabled={setState.isPending} onClick={() => setState.mutate("resolved")} className={btnPrimary}>Resolve</button>
          <button type="button" aria-label="Close with no action" disabled={setState.isPending} onClick={() => setState.mutate("closed_no_action")} className={btnGhost}>Close — no action</button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[var(--text)]">Priority:</span>
          {(["normal", "high", "safety_or_privacy"] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-label={`Set priority ${p}`}
              aria-pressed={c.priority === p}
              disabled={setPriority.isPending}
              onClick={() => setPriority.mutate(p)}
              className={c.priority === p ? "rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] px-2 py-1 text-sm font-bold text-[var(--text)]" : "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-sm font-semibold text-[var(--text)]"}
            >
              {p.replace(/_/g, " ")}
            </button>
          ))}
        </div>
        {err ? <p className="mt-2 text-sm text-[var(--red)]" role="alert">{err.message}</p> : null}
      </div>
    </div>
  );
}

/* ------------------------------ Suggestions ----------------------------- */

function SuggestionsTab({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const [stateFilter, setStateFilter] = useState("all");
  const [notes, setNotes] = useState<Record<number, string>>({});
  const listQ = useQuery({
    queryKey: ["creator", "suggestions", token, stateFilter],
    queryFn: () => api.listCreatorSuggestions({ token, kind: "suggestion", state: stateFilter }),
  });
  const move = useMutation({
    mutationFn: (args: { id: number; state: "new" | "planned" | "done" | "declined" }) =>
      api.setCreatorSuggestionState({ token, id: args.id, state: args.state, note: (notes[args.id] ?? "").trim() }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["creator", "suggestions"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "dashboard"] });
    },
  });
  const reclassify = useMutation({
    mutationFn: (args: { id: number; toType: "complaint" | "correction" }) =>
      api.reclassifyCreatorFeedback({ token, id: args.id, toType: args.toType }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["creator", "suggestions"] }),
  });
  const items = listQ.data?.items ?? [];
  const filters = [
    { key: "all", label: "All" },
    { key: "new", label: "New" },
    { key: "planned", label: "Planned" },
    { key: "done", label: "Done" },
    { key: "declined", label: "Declined" },
  ];
  return (
    <div>
      <p className="mb-3 text-sm text-[var(--dim)]">
        Every suggestion carries a public state. Moving one notifies the member automatically — a decline
        needs a reason, so it never reads as “ignored.”
      </p>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Suggestion state filter">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-label={`Filter suggestions: ${f.label}`}
            aria-pressed={stateFilter === f.key}
            onClick={() => setStateFilter(f.key)}
            className={stateFilter === f.key ? "rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] px-3 py-1.5 text-sm font-bold text-[var(--text)]" : "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold text-[var(--text)]"}
          >
            {f.label}
          </button>
        ))}
      </div>
      {listQ.isPending ? <p className="text-base text-[var(--dim)]">Loading suggestions…</p> : null}
      {listQ.isError ? <p className="text-base text-[var(--red)]">Suggestions couldn&apos;t load. Try again.</p> : null}
      {!listQ.isPending && items.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)]">No suggestions in this state.</p>
      ) : null}
      <div className="space-y-3">
        {items.map((s) => (
          <article key={s.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone={s.state === "done" ? "official" : s.state === "declined" ? "red" : s.state === "planned" ? "amber" : "plain"}>
                {s.state.replace(/_/g, " ").toUpperCase()}
              </Chip>
              {s.section ? <Chip>{s.section}</Chip> : null}
              <span className="text-sm text-[var(--dim)]">{s.submitter} · {fmtDate(s.createdAt)}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-base text-[var(--text)]">{s.body}</p>
            {s.resolutionNote ? <p className="mt-1 text-sm text-[var(--dim)]">Your note: {s.resolutionNote}</p> : null}
            <div className="mt-3">
              <label htmlFor={`sugg-note-${s.id}`} className={labelCls}>Note to the member (required to decline; sent with the state change)</label>
              <input
                id={`sugg-note-${s.id}`}
                aria-label="Note to the member"
                value={notes[s.id] ?? ""}
                onChange={(e) => setNotes((prev) => ({ ...prev, [s.id]: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" aria-label="Mark planned" disabled={move.isPending} onClick={() => move.mutate({ id: s.id, state: "planned" })} className={btnSmall}>Planned</button>
              <button type="button" aria-label="Mark done" disabled={move.isPending} onClick={() => move.mutate({ id: s.id, state: "done" })} className={btnSmall}>Done</button>
              <button type="button" aria-label="Decline suggestion" disabled={move.isPending} onClick={() => move.mutate({ id: s.id, state: "declined" })} className={btnSmall}>Decline</button>
              {s.state !== "new" ? (
                <button type="button" aria-label="Reopen suggestion" disabled={move.isPending} onClick={() => move.mutate({ id: s.id, state: "new" })} className={btnSmall}>Reopen</button>
              ) : null}
              <button type="button" aria-label="Reclassify as a complaint" disabled={reclassify.isPending} onClick={() => reclassify.mutate({ id: s.id, toType: "complaint" })} className={btnSmall}>→ Complaint</button>
              <button type="button" aria-label="Reclassify as a correction" disabled={reclassify.isPending} onClick={() => reclassify.mutate({ id: s.id, toType: "correction" })} className={btnSmall}>→ Correction</button>
            </div>
          </article>
        ))}
      </div>
      {(move.isError || reclassify.isError) ? (
        <p className="mt-2 text-sm text-[var(--red)]" role="alert">{((move.error ?? reclassify.error) as Error)?.message ?? "That change couldn't be saved."}</p>
      ) : null}
    </div>
  );
}

/* ------------------------------- Approvals ------------------------------ */

type ApprovalListItem = ApiResponse<typeof api, "listCreatorApprovals">["items"][number];

function ApprovalsTab({ token }: { token: string }) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const listQ = useQuery({
    queryKey: ["creator", "approvals", token],
    queryFn: () => api.listCreatorApprovals({ token, source: "all" }),
  });
  const items = listQ.data?.items ?? [];
  return (
    <div>
      <p className="mb-3 text-sm text-[var(--dim)]">
        New information waits here — contributions, stories, tributes, and directory listings, oldest first.
        Approving publishes through the same state the member app already reads; nothing here is a shadow copy.
      </p>
      {listQ.isPending ? <p className="text-base text-[var(--dim)]">Loading approvals…</p> : null}
      {listQ.isError ? <p className="text-base text-[var(--red)]">Approvals couldn&apos;t load. Try again.</p> : null}
      {!listQ.isPending && items.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)]">The inbox is empty — nothing is waiting on you.</p>
      ) : null}
      <div className="space-y-3">
        {items.map((it) => (
          <article key={it.key} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="amber">PENDING</Chip>
              {it.reported ? <Chip tone="red">REPORTED</Chip> : null}
              <Chip>{it.source.replace(/_/g, " ")}</Chip>
              <span className="text-sm text-[var(--dim)]">→ {it.destination} · {it.submitter} · {fmtDate(it.createdAt)}</span>
            </div>
            <p className="font-display mt-2 text-base font-bold text-[var(--text)]">{it.title}</p>
            <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-[var(--text)]">{it.body}</p>
            <button
              type="button"
              aria-label={`${openKey === it.key ? "Close" : "Review"} ${it.title}`}
              onClick={() => setOpenKey(openKey === it.key ? null : it.key)}
              className={`${btnSmall} mt-2`}
            >
              {openKey === it.key ? "Close" : "Review"}
            </button>
            {openKey === it.key ? <ApprovalDetail token={token} item={it} /> : null}
          </article>
        ))}
      </div>
    </div>
  );
}

function ApprovalDetail({ token, item }: { token: string; item: ApprovalListItem }) {
  const queryClient = useQueryClient();
  const detailQ = useQuery({
    queryKey: ["creator", "approval", token, item.key],
    queryFn: () =>
      api.getCreatorApproval({
        token,
        source: item.source as Parameters<typeof api.getCreatorApproval>[0]["source"],
        id: item.id,
      }),
  });
  const [reason, setReason] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editSource, setEditSource] = useState("");
  const [editing, setEditing] = useState(false);
  const decide = useMutation({
    mutationFn: (decision: "approve" | "edit_approve" | "return" | "reject") =>
      api.decideCreatorApproval({
        token,
        source: item.source as Parameters<typeof api.decideCreatorApproval>[0]["source"],
        id: item.id,
        decision,
        reason: reason.trim(),
        editedTitle: editTitle,
        editedBody: editBody,
        editedSourceUrl: editSource,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["creator", "approvals"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["contributions"] });
    },
  });
  const d = detailQ.data?.item;
  if (detailQ.isPending) return <p className="mt-3 text-sm text-[var(--dim)]">Loading the submission…</p>;
  if (detailQ.isError || !d) return <p className="mt-3 text-sm text-[var(--red)]">This submission couldn&apos;t load.</p>;
  const hasOriginal = d.originalBody !== "" && (d.originalBody !== d.body || d.originalTitle !== d.title);
  const storyLike = d.source === "war_story" || d.source === "wall_tribute";
  return (
    <div className="mt-3 border-t border-[var(--border)] pt-3">
      <p className="whitespace-pre-wrap text-base text-[var(--text)]">{d.body}</p>
      {d.sourceUrl ? (
        <a href={d.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-semibold text-[var(--accent-word)] underline">
          Submitted source
        </a>
      ) : null}
      {hasOriginal ? (
        <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] p-3">
          <p className="text-sm font-bold text-[var(--text)]">As originally submitted (before any creator edit)</p>
          <p className="font-display mt-1 text-base font-bold text-[var(--text)]">{d.originalTitle}</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text)]">{d.originalBody}</p>
        </div>
      ) : null}
      {storyLike ? (
        <p className="mt-2 text-sm text-[var(--dim)]">
          Stories and tributes are a member&apos;s own words — they can be approved or returned for edit, never
          rewritten here.
        </p>
      ) : null}
      {!storyLike ? (
        <div className="mt-3">
          <button type="button" aria-label="Toggle edit before approving" onClick={() => {
            setEditing(!editing);
            setEditTitle(d.title);
            setEditBody(d.body);
            setEditSource(d.sourceUrl);
          }} className={btnSmall}>
            {editing ? "Hide edit fields" : "Edit before approving"}
          </button>
          {editing ? (
            <div className="mt-2 grid gap-2">
              <div>
                <label htmlFor={`appr-title-${d.id}`} className={labelCls}>Title</label>
                <input id={`appr-title-${d.id}`} aria-label="Edited title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor={`appr-body-${d.id}`} className={labelCls}>Text</label>
                <textarea id={`appr-body-${d.id}`} aria-label="Edited text" value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={5} className={inputCls} />
              </div>
              {d.source === "contribution" ? (
                <div>
                  <label htmlFor={`appr-source-${d.id}`} className={labelCls}>Source URL</label>
                  <input id={`appr-source-${d.id}`} aria-label="Edited source URL" value={editSource} onChange={(e) => setEditSource(e.target.value)} className={inputCls} />
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="mt-3">
        <label htmlFor={`appr-reason-${d.id}`} className={labelCls}>Reason (required to return or reject; the member reads it)</label>
        <input id={`appr-reason-${d.id}`} aria-label="Decision reason" value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {editing && !storyLike ? (
          <button type="button" aria-label="Approve with edits" disabled={decide.isPending} onClick={() => decide.mutate("edit_approve")} className={btnPrimary}>
            Approve with edits
          </button>
        ) : (
          <button type="button" aria-label="Approve and publish" disabled={decide.isPending} onClick={() => decide.mutate("approve")} className={btnPrimary}>
            Approve — publish
          </button>
        )}
        <button type="button" aria-label="Return for edit" disabled={decide.isPending} onClick={() => decide.mutate("return")} className={btnGhost}>Return for edit</button>
        <button type="button" aria-label="Reject submission" disabled={decide.isPending} onClick={() => decide.mutate("reject")} className={btnGhost}>Reject</button>
      </div>
      {decide.isError ? (
        <p className="mt-2 text-sm text-[var(--red)]" role="alert">{(decide.error as Error)?.message ?? "That decision couldn't be recorded."}</p>
      ) : null}
    </div>
  );
}

/* -------------------------------- Feedback ------------------------------ */

function FeedbackTab({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const listQ = useQuery({
    queryKey: ["creator", "feedback-ordinary", token],
    queryFn: () => api.listCreatorSuggestions({ token, kind: "ordinary", state: "all" }),
  });
  const triage = useMutation({
    mutationFn: (args: { id: number; state: "new" | "read" | "closed" }) =>
      api.setCreatorFeedbackState({ token, ...args }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["creator", "feedback-ordinary"] }),
  });
  const reclassify = useMutation({
    mutationFn: (args: { id: number; toType: "suggestion" | "complaint" | "correction" | "missing" | "broken" | "working" }) =>
      api.reclassifyCreatorFeedback({ token, ...args }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["creator", "feedback-ordinary"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "suggestions"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "complaints"] });
    },
  });
  const items = listQ.data?.items ?? [];
  return (
    <div>
      <p className="mb-3 text-sm text-[var(--dim)]">
        Ordinary feedback — working, broken, missing, correction. Not a sixth queue: triage it here, mark it
        read or closed, or reclassify a misfiling into the queue it belongs to.
      </p>
      {listQ.isPending ? <p className="text-base text-[var(--dim)]">Loading feedback…</p> : null}
      {listQ.isError ? <p className="text-base text-[var(--red)]">Feedback couldn&apos;t load. Try again.</p> : null}
      {!listQ.isPending && items.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)]">No ordinary feedback yet.</p>
      ) : null}
      <div className="space-y-3">
        {items.map((f) => (
          <article key={f.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone={f.type === "broken" ? "red" : "amber"}>{f.type.toUpperCase()}</Chip>
              <Chip>{f.state.replace(/_/g, " ").toUpperCase()}</Chip>
              {f.section ? <Chip>{f.section}</Chip> : null}
              <span className="text-sm text-[var(--dim)]">{f.submitter} · {fmtDate(f.createdAt)}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-base text-[var(--text)]">{f.body}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {f.state === "new" ? (
                <button type="button" aria-label="Mark read" disabled={triage.isPending} onClick={() => triage.mutate({ id: f.id, state: "read" })} className={btnSmall}>Mark read</button>
              ) : null}
              {f.state !== "closed" ? (
                <button type="button" aria-label="Close feedback" disabled={triage.isPending} onClick={() => triage.mutate({ id: f.id, state: "closed" })} className={btnSmall}>Close</button>
              ) : (
                <button type="button" aria-label="Reopen feedback" disabled={triage.isPending} onClick={() => triage.mutate({ id: f.id, state: "new" })} className={btnSmall}>Reopen</button>
              )}
              <button type="button" aria-label="Reclassify as a suggestion" disabled={reclassify.isPending} onClick={() => reclassify.mutate({ id: f.id, toType: "suggestion" })} className={btnSmall}>→ Suggestion</button>
              <button type="button" aria-label="Reclassify as a complaint" disabled={reclassify.isPending} onClick={() => reclassify.mutate({ id: f.id, toType: "complaint" })} className={btnSmall}>→ Complaint</button>
            </div>
          </article>
        ))}
      </div>
      {(triage.isError || reclassify.isError) ? (
        <p className="mt-2 text-sm text-[var(--red)]" role="alert">{((triage.error ?? reclassify.error) as Error)?.message ?? "That change couldn't be saved."}</p>
      ) : null}
    </div>
  );
}

/* ------------------------- Controls / Activity -------------------------- */

function ControlsTab({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const controlsQ = useQuery({
    queryKey: ["creator", "controls", token],
    queryFn: () => api.getCreatorControls({ token }),
  });
  const [displayName, setDisplayName] = useState("");
  const [roleLabel, setRoleLabel] = useState("");
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annTone, setAnnTone] = useState<"info" | "important" | "urgent">("info");
  const [annActive, setAnnActive] = useState(false);
  const [seeded, setSeeded] = useState(false);
  const d = controlsQ.data;
  if (d && !seeded) {
    setSeeded(true);
    setDisplayName(d.displayName);
    setRoleLabel(d.roleLabel);
    if (d.announcement) {
      setAnnTitle(d.announcement.title);
      setAnnBody(d.announcement.body);
      setAnnTone((d.announcement.tone as "info" | "important" | "urgent") || "info");
      setAnnActive(d.announcement.active);
    }
  }
  const saveProfile = useMutation({
    mutationFn: () => api.updateCreatorProfile({ token, displayName: displayName.trim(), roleLabel: roleLabel.trim() }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["creator", "session"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "controls"] });
    },
  });
  const saveAnnouncement = useMutation({
    mutationFn: () =>
      api.setCreatorAnnouncement({ token, title: annTitle.trim(), body: annBody.trim(), tone: annTone, active: annActive }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["creator", "controls"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["active-announcement"] });
    },
  });
  if (controlsQ.isPending) return <p className="text-base text-[var(--dim)]">Loading controls…</p>;
  if (controlsQ.isError) return <p className="text-base text-[var(--red)]">Controls couldn&apos;t load. Try again.</p>;
  return (
    <div className="space-y-8">
      <section aria-label="Creator profile">
        <h3 className="font-display text-xl font-bold text-[var(--text)]">Creator profile</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="cp-display-name" className={labelCls}>Display name</label>
            <input id="cp-display-name" aria-label="Creator display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="cp-role-label" className={labelCls}>Role label</label>
            <input id="cp-role-label" aria-label="Creator role label" value={roleLabel} onChange={(e) => setRoleLabel(e.target.value)} className={inputCls} />
          </div>
        </div>
        <button type="button" aria-label="Save creator profile" disabled={saveProfile.isPending || displayName.trim().length === 0 || roleLabel.trim().length === 0} onClick={() => saveProfile.mutate()} className={`${btnPrimary} mt-3`}>
          {saveProfile.isPending ? "Saving…" : "Save profile"}
        </button>
        {saveProfile.isError ? <p className="mt-2 text-sm text-[var(--red)]" role="alert">The profile couldn&apos;t be saved.</p> : null}
      </section>

      <section aria-label="Announcement">
        <h3 className="font-display text-xl font-bold text-[var(--text)]">Announcement</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          One announcement at a time. When it&apos;s live, it shows as a dismissible banner on every member&apos;s
          Home — the single sanctioned broadcast channel.
        </p>
        <div className="mt-3 grid gap-3">
          <div>
            <label htmlFor="cp-ann-title" className={labelCls}>Title</label>
            <input id="cp-ann-title" aria-label="Announcement title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="cp-ann-body" className={labelCls}>Body (optional)</label>
            <textarea id="cp-ann-body" aria-label="Announcement body" value={annBody} onChange={(e) => setAnnBody(e.target.value)} rows={3} className={inputCls} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[var(--text)]">Tone:</span>
            {(["info", "important", "urgent"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-label={`Announcement tone ${t}`}
                aria-pressed={annTone === t}
                onClick={() => setAnnTone(t)}
                className={annTone === t ? "rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface2)] px-2 py-1 text-sm font-bold text-[var(--text)]" : "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-sm font-semibold text-[var(--text)]"}
              >
                {t}
              </button>
            ))}
            <label className="ml-2 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <input type="checkbox" aria-label="Announcement is live" checked={annActive} onChange={(e) => setAnnActive(e.target.checked)} />
              Live in the app
            </label>
          </div>
        </div>
        <button type="button" aria-label="Save announcement" disabled={saveAnnouncement.isPending || annTitle.trim().length === 0} onClick={() => saveAnnouncement.mutate()} className={`${btnPrimary} mt-3`}>
          {saveAnnouncement.isPending ? "Saving…" : "Save announcement"}
        </button>
        {saveAnnouncement.isError ? <p className="mt-2 text-sm text-[var(--red)]" role="alert">The announcement couldn&apos;t be saved.</p> : null}
      </section>
    </div>
  );
}

function ActivityTab({ token }: { token: string }) {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const activityQ = useQuery({
    queryKey: ["creator", "activity", token, submitted],
    queryFn: () => api.listCreatorActivity({ token, query: submitted, limit: 80 }),
  });
  const events = activityQ.data?.events ?? [];
  return (
    <div>
      <p className="mb-3 text-sm text-[var(--dim)]">
        The audit log: every creator action, append-only. Rows are never edited or deleted from here — this is
        the record that answers “who did this, and when.”
      </p>
      <form
        aria-label="Filter activity"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(query.trim());
        }}
        className="mb-3 flex gap-2"
      >
        <input aria-label="Filter activity" value={query} onChange={(e) => setQuery(e.target.value)} className={inputCls} placeholder="Filter — e.g. order, complaint, lockout…" />
        <button type="submit" aria-label="Filter" className={btnGhost}>Filter</button>
      </form>
      {activityQ.isPending ? <p className="text-base text-[var(--dim)]">Loading activity…</p> : null}
      {activityQ.isError ? <p className="text-base text-[var(--red)]">Activity couldn&apos;t load. Try again.</p> : null}
      {!activityQ.isPending && events.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)]">No events match.</p>
      ) : null}
      <div className="space-y-2">
        {events.map((e) => (
          <article key={e.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="text-base text-[var(--text)]">
              <span className="font-bold">{e.action.replace(/_/g, " ")}</span>
              {e.targetType ? <span className="text-[var(--dim)]"> · {e.targetType}{e.targetId ? ` ${e.targetId}` : ""}</span> : null}
            </p>
            {e.reason ? <p className="mt-0.5 text-sm text-[var(--text)]">{e.reason}</p> : null}
            {(e.beforeJson !== "{}" || e.afterJson !== "{}") ? (
              <p className="mt-0.5 break-words text-xs text-[var(--dim)]">
                {e.beforeJson !== "{}" ? `before: ${e.beforeJson} ` : ""}
                {e.afterJson !== "{}" ? `after: ${e.afterJson}` : ""}
              </p>
            ) : null}
            <p className="mt-0.5 text-sm text-[var(--dim)]">{new Date(e.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- Security ------------------------------ */

function SecurityTab({
  token,
  onTokenRotated,
  onSignedOut,
}: {
  token: string;
  onTokenRotated: (t: string) => void;
  onSignedOut: () => void;
}) {
  const queryClient = useQueryClient();
  const securityQ = useQuery({
    queryKey: ["creator", "security", token],
    queryFn: () => api.getCreatorSecurity({ token }),
  });
  const sessionsQ = useQuery({
    queryKey: ["creator", "sessions", token],
    queryFn: () => api.listCreatorSessions({ token }),
  });
  const [currentCode, setCurrentCode] = useState("");
  const [newCode, setNewCode] = useState("");
  const [confirmCode, setConfirmCode] = useState("");
  const [changeError, setChangeError] = useState("");
  const [changed, setChanged] = useState(false);

  const revoke = useMutation({
    mutationFn: (sessionId: number) => api.revokeCreatorSession({ token, sessionId }),
    onSuccess: (_data, sessionId) => {
      const wasCurrent = sessionsQ.data?.sessions.find((s) => s.id === sessionId)?.current;
      if (wasCurrent) onSignedOut();
      void queryClient.invalidateQueries({ queryKey: ["creator", "sessions"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "security"] });
    },
  });
  const logoutAll = useMutation({
    mutationFn: () => api.logoutCreatorEverywhere({ token }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["creator", "sessions"] });
      void queryClient.invalidateQueries({ queryKey: ["creator", "security"] });
    },
  });
  const change = useMutation({
    mutationFn: () => api.changeCreatorCode({ token, currentCode, newCode }),
    onSuccess: (res) => {
      setCurrentCode("");
      setNewCode("");
      setConfirmCode("");
      setChanged(true);
      onTokenRotated(res.token);
      void queryClient.invalidateQueries({ queryKey: ["creator"] });
    },
    onError: (e) => setChangeError(e instanceof Error ? e.message : "The code couldn't be changed."),
  });

  const sec = securityQ.data;
  return (
    <div className="space-y-8">
      <section aria-label="Code status">
        <h3 className="font-display text-xl font-bold text-[var(--text)]">Your creator code</h3>
        {sec ? (
          <p className="mt-1 text-sm text-[var(--dim)]">
            Set {fmtDate(sec.codeChangedAt)}
            {sec.lastLoginAt ? ` · last sign-in ${fmtDate(sec.lastLoginAt)}` : ""}
            {` · ${sec.activeSessions} active session${sec.activeSessions === 1 ? "" : "s"}`}
            {sec.failedAttemptCount > 0 ? ` · ${sec.failedAttemptCount} consecutive failed tries on record` : ""}
            {sec.lockedUntil ? ` · gate locked until ${new Date(sec.lockedUntil).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : ""}
          </p>
        ) : (
          <p className="mt-1 text-sm text-[var(--dim)]">Loading…</p>
        )}
        <p className="mt-2 rounded-[var(--radius)] bg-[var(--surface2)] p-3 text-sm text-[var(--dim)]">
          Honest label: this code is an owner gate for Battle Book&apos;s prototype sign-in system. It is not
          ID.me, and it is not proof of legal identity.
        </p>
        <div className="mt-3 grid gap-3">
          <div>
            <label htmlFor="cp-current-code" className={labelCls}>Current code</label>
            <input id="cp-current-code" aria-label="Current code" type="password" autoComplete="current-password" value={currentCode} onChange={(e) => setCurrentCode(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="cp-new-code-2" className={labelCls}>New code (12+ characters)</label>
            <input id="cp-new-code-2" aria-label="New code" type="password" autoComplete="new-password" value={newCode} onChange={(e) => setNewCode(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="cp-confirm-code-2" className={labelCls}>New code again</label>
            <input id="cp-confirm-code-2" aria-label="Confirm new code" type="password" autoComplete="new-password" value={confirmCode} onChange={(e) => setConfirmCode(e.target.value)} className={inputCls} />
          </div>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          Changing the code replaces the old one immediately and signs out every other device.
        </p>
        <button
          type="button"
          aria-label="Change creator code"
          disabled={change.isPending || currentCode.length === 0 || newCode.length < 12 || confirmCode !== newCode}
          onClick={() => {
            setChangeError("");
            setChanged(false);
            change.mutate();
          }}
          className={`${btnPrimary} mt-3`}
        >
          {change.isPending ? "Changing…" : "Change code"}
        </button>
        {changed ? <p className="mt-2 text-sm font-semibold text-[var(--accent-word)]" role="status">Code changed. Every other session was signed out.</p> : null}
        {changeError ? <p className="mt-2 text-sm text-[var(--red)]" role="alert">{changeError}</p> : null}
      </section>

      <section aria-label="Sessions">
        <h3 className="font-display text-xl font-bold text-[var(--text)]">Sessions</h3>
        <div className="mt-3 space-y-2">
          {(sessionsQ.data?.sessions ?? []).map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <span className="flex-1 text-base text-[var(--text)]">
                {s.deviceLabel}
                {s.current ? " (this device)" : ""}
                <span className="block text-sm text-[var(--dim)]">
                  Signed in {fmtDate(s.createdAt)} · last active {fmtDate(s.lastSeenAt)} · expires {fmtDate(s.expiresAt)}
                </span>
              </span>
              {s.revoked ? <Chip>REVOKED</Chip> : <Chip tone="official">ACTIVE</Chip>}
              {!s.revoked ? (
                <button type="button" aria-label={`Revoke session ${s.deviceLabel}`} disabled={revoke.isPending} onClick={() => revoke.mutate(s.id)} className={btnSmall}>
                  Revoke
                </button>
              ) : null}
            </div>
          ))}
          {sessionsQ.isPending ? <p className="text-sm text-[var(--dim)]">Loading sessions…</p> : null}
        </div>
        <button type="button" aria-label="Sign out everywhere else" disabled={logoutAll.isPending} onClick={() => logoutAll.mutate()} className={`${btnGhost} mt-3`}>
          {logoutAll.isPending ? "Signing out…" : "Sign out everywhere else"}
        </button>
        {(revoke.isError || logoutAll.isError) ? (
          <p className="mt-2 text-sm text-[var(--red)]" role="alert">That session action couldn&apos;t be completed.</p>
        ) : null}
      </section>
    </div>
  );
}
