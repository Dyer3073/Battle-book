// Volunteer for Deployment — the view. Data lives in volunteer.ts
// (a PackSection, so Global Search indexes it through the standard
// PACK_SECTIONS loop and every card is Binder-savable through
// PackEntryCard). This view adds the one thing PackSectionView does
// not have: the brief's start-here readiness checklist, checkable
// and PROFILE-SAVED through the app's standard checklist store
// (profile_checklists via getChecklistState / setChecklistItem —
// the Reenlistment & IRR / First 30 Days pattern, offline-queueable
// by the api wrapper). Check state renders straight from the query,
// never a local copy, so a profile switch can never show another
// profile's checks.
//
// Branch scoping mirrors PackSectionView's filterable sections:
// the section is registered in FILTERABLE_VIEWS (scope.tsx), the
// Scope Toggle narrows the hub to universal tiles plus the member's
// branch tile, and other branches' tiles collapse into the held-back
// count. The Air Force & Space Force tile names two branches, so
// branchNamedIn returns null for it and it stays visible under every
// scope — it is the DAF tile, not one branch's tile.

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { CardTools } from "./binder";
import { HubBackButton, HubSearch, HubTileGrid } from "./HubTiles";
import { SectionHead } from "./NewSections";
import { PackEntryCard } from "./SevenSections";
import { anchorSlug } from "./paths";
import { ScopeToggle, ShowEverythingFooter, useSectionScope } from "./scope";
import { branchNamedIn } from "./branchTag";
import {
VOLUNTEER_CHECKLIST_ID,
VOLUNTEER_CHECKLIST_LABEL,
VOLUNTEER_READINESS,
VOLUNTEER_SECTION,
} from "./volunteer";
import type { PackEntry } from "./seven";

function entrySearchText(e: PackEntry): string {
  const parts: string[] = [e.name, e.summary, e.who, ...e.body, ...e.flags];
  for (const b of e.bullets ?? []) parts.push(b.title ?? "", b.text);
  for (const s of e.steps ?? []) parts.push(s);
  return parts.join(" ").toLowerCase();
}

function ReadinessChecklist() {
  const queryClient = useQueryClient();
  const stateQ = useQuery({
    queryKey: ["checklist", VOLUNTEER_CHECKLIST_ID],
    queryFn: () => api.getChecklistState({ checklistId: VOLUNTEER_CHECKLIST_ID }),
  });
  const checked: ReadonlySet<string> = new Set(stateQ.data?.completed ?? []);
  const toggleM = useMutation({
    mutationFn: (args: { itemKey: string; checked: boolean }) =>
      api.setChecklistItem({
        checklistId: VOLUNTEER_CHECKLIST_ID,
        itemKey: args.itemKey,
        checked: args.checked,
      }),
    onMutate: (args) => {
      queryClient.setQueryData<{ completed: string[] }>(["checklist", VOLUNTEER_CHECKLIST_ID], (old) => {
        const next = new Set(old?.completed ?? []);
        if (args.checked) next.add(args.itemKey);
        else next.delete(args.itemKey);
        return { completed: [...next] };
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["checklist", VOLUNTEER_CHECKLIST_ID], data);
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: ["checklist", VOLUNTEER_CHECKLIST_ID] });
    },
  });
  const toggle = (n: number) => {
    const key = String(n);
    toggleM.mutate({ itemKey: key, checked: !checked.has(key) });
  };
  return (
    <section aria-label={VOLUNTEER_CHECKLIST_LABEL} className="mb-5">
      <article className="rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4">
        <h3 className="font-display text-lg font-bold text-[var(--text)]">{VOLUNTEER_CHECKLIST_LABEL}</h3>
        <p className="mt-1 text-sm text-[var(--text)]">
          Readiness gates everything — sourcing cells screen it first. Work this list before you watch the
          boards; checks save to your profile, so the list is here, as you left it, next visit.
        </p>
        <p className="mt-2 text-sm font-bold text-[var(--text)]" role="status">
          {checked.size} of {VOLUNTEER_READINESS.length} green
        </p>
        <ol className="mt-3 space-y-4">
          {VOLUNTEER_READINESS.map((item) => {
            const key = String(item.n);
            const on = checked.has(key);
            return (
              <li key={item.n} className="flex items-start gap-3">
                <input
                  id={`volunteer-check-${item.n}`}
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(item.n)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
                />
                <span>
                  <label
                    htmlFor={`volunteer-check-${item.n}`}
                    className={`block text-base font-semibold text-[var(--text)] ${on ? "line-through" : ""}`}
                  >
                    {item.n}. {item.title}
                  </label>
                  <span className="mt-0.5 block text-sm text-[var(--text)]">{item.text}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <CardTools
          cardRef={{
            section: "volunteer",
            itemKey: "readiness-checklist",
            title: VOLUNTEER_CHECKLIST_LABEL,
            summary: VOLUNTEER_READINESS.map((i) => i.title).join(" · "),
            source: "Service readiness standards, via the branch cards in this section",
          }}
        />
      </article>
    </section>
  );
}

export function VolunteerView({
  focusAnchor,
  focusCard,
}: {
  focusAnchor?: string | null;
  focusCard?: string | null;
  track?: "member" | "spouse";
}) {
  const section = VOLUNTEER_SECTION;
  const scopeState = useSectionScope(section.view);
  const myBranch = scopeState.profile?.branch ?? "";
  const scoped = scopeState.applicable && scopeState.scope !== "all";
  const visibleTiles = scoped
    ? section.tiles.filter((t) => {
        const b = branchNamedIn(t.label);
        return b === null || b === myBranch;
      })
    : section.tiles;
  const heldBack = scoped
    ? section.tiles
        .filter((t) => {
          const b = branchNamedIn(t.label);
          return b !== null && b !== myBranch;
        })
        .reduce((n, t) => n + t.entries.length, 0)
    : 0;

  const [tile, setTile] = useState<string | null>(() => {
    if (focusAnchor) {
      const slug = anchorSlug(focusAnchor);
      if (slug === anchorSlug(VOLUNTEER_CHECKLIST_LABEL)) return null;
      const t = section.tiles.find((x) => anchorSlug(x.label) === slug);
      if (t) return t.key;
    }
    if (focusCard) {
      const t = section.tiles.find((x) => x.entries.some((e) => e.name === focusCard));
      if (t) return t.key;
    }
    return null;
  });
  const [query, setQuery] = useState("");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tile]);

  const q = query.trim().toLowerCase();
  const activeTile = section.tiles.find((t) => t.key === tile) ?? null;
  const visibleEntries = activeTile
    ? activeTile.entries.filter((e) => q === "" || entrySearchText(e).includes(q))
    : [];

  return (
    <div>
      <SectionHead title={section.title} sub={section.headSub} />
      <div className="mb-4 rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4">
        <p className="text-base text-[var(--text)]">{section.intro}</p>
        {section.standing ? (
          <p className="mt-2 text-sm font-semibold text-[var(--text)]">{section.standing}</p>
        ) : null}
      </div>

      <ScopeToggle sectionKey={section.view} itemNoun="entries" heldBack={heldBack} />

      <ReadinessChecklist />

      {tile === null ? (
        <>
          <HubTileGrid
            label={`${section.title} areas`}
            onOpen={(key) => {
              setQuery("");
              setTile(key);
            }}
            tiles={visibleTiles.map((t) => ({ key: t.key, label: t.label, sub: t.tileSub }))}
          />
          <ShowEverythingFooter sectionKey={section.view} heldBack={heldBack} />
        </>
      ) : activeTile ? (
        <>
          <HubBackButton
            ariaLabel={`Back to all areas in ${section.title}`}
            text="All areas"
            onBack={() => setTile(null)}
          />
          <section aria-label={activeTile.label}>
            <h3 className="font-display mb-2 text-xl font-bold text-[var(--text)]">{activeTile.label}</h3>
            <HubSearch
              id={`${section.view}-search-${activeTile.key}`}
              label={`Search ${activeTile.label}`}
              ariaLabel={`Search entries in ${activeTile.label}`}
              value={query}
              onChange={setQuery}
              placeholder="Search these entries…"
            />
            <div className="mb-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-sm text-[var(--text)]">{activeTile.intro}</p>
            </div>
            {visibleEntries.length === 0 ? (
              <p className="text-base text-[var(--dim)]">
                No entries in {activeTile.label} match “{query}” — clear the search to see all{" "}
                {activeTile.entries.length}.
              </p>
            ) : (
              <div className="space-y-3">
                {visibleEntries.map((e) => (
                  <PackEntryCard key={e.id} entry={e} tileLabel={activeTile.label} sectionKey={section.view} />
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
