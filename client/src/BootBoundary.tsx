// Boot boundary — the app's last-resort safety net (Dec 4, 2026).
//
// Until now the tree had NO error boundary anywhere: any throw
// during the first render unmounted the whole app and left the
// shell's dark background — to the member, "the loading went away
// and it's a black screen," with no way back short of force-closing
// the app. This boundary wraps the whole tree (inside main.tsx) and
// turns any render/effect crash into a calm recovery screen on the
// app's own theme, with two working ways out:
//
//  - "Reload Battle Book" — a plain reload; a transient failure
//    (a half-delivered bundle, a momentary glitch) clears here.
//  - "Reset on-device data & reload" — clears the offline layer's
//    localStorage (per-profile snapshots, the last-profile pointer,
//    and the queued-write outbox) before reloading. Saved data from
//    an older build is the one thing a fresh browser in an audit
//    never has and a member's phone always does; if a stale entry
//    is what the new build chokes on, this is the one-tap cure. The
//    member's server-side data (profile, binder, check-ins) is NOT
//    touched — only this device's cached copies, which re-sync on
//    the next load.

import { Component, type ReactNode } from "react";

const STORAGE_PREFIXES = ["bb-snap-v1:", "bb-offline:"];
const STORAGE_KEYS = ["bb-outbox-v1"];

function clearOnDeviceData(): void {
  try {
    const doomed: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && (STORAGE_KEYS.includes(k) || STORAGE_PREFIXES.some((p) => k.startsWith(p)))) {
        doomed.push(k);
      }
    }
    for (const k of doomed) window.localStorage.removeItem(k);
  } catch {
    /* storage unavailable — the reload still happens */
  }
}

export class BootBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state: { failed: boolean } = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(): void {
    // No telemetry channel exists in this app; the recovery screen
    // is the report. Nothing is swallowed silently in the console —
    // React still logs the original error there.
  }

  private reload = (): void => {
    window.location.reload();
  };

  private resetAndReload = (): void => {
    clearOnDeviceData();
    window.location.reload();
  };

  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen bg-[var(--bg)] px-4 py-16 text-center">
        <p className="font-display text-xl font-bold text-[var(--text)]">Battle Book hit a snag loading</p>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-[var(--dim)]">
          Something on this device stopped the book from opening. Your saved information is stored safely — try
          reloading first. If it keeps happening, reset the on-device saved copies (they re-sync from your profile
          on the next load) and reload.
        </p>
        <div className="mx-auto mt-6 flex max-w-md flex-col gap-3">
          <button
            type="button"
            onClick={this.reload}
            className="rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-semibold text-[var(--accent-text)]"
          >
            Reload Battle Book
          </button>
          <button
            type="button"
            onClick={this.resetAndReload}
            className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold text-[var(--text)]"
          >
            Reset on-device data &amp; reload
          </button>
        </div>
      </div>
    );
  }
}
