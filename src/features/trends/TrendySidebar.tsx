import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import type { ElectionRules, PartyId } from "../../data/types.ts";
import type { Party } from "../../data/types.ts";
import { ElectoralListBadge } from "../../components/ui/ElectoralListBadge.tsx";
import { isElectoralList } from "../../core/coalition/electoralLists.ts";
import { AddSumModal } from "./AddSumModal.tsx";
import { useStore } from "../../state/store.ts";
import { aggregatePollsByMonth } from "../../core/aggregation/index.ts";
import { sortPartiesByLatestAverage } from "./partyOrder.ts";
import type { PartySum } from "./trendyStorage.ts";
import { TrashIcon } from "../../icons/TrashIcon.tsx";
import {
  getSumColor,
  loadTrendyStorage,
  saveTrendyStorage,
} from "./trendyStorage.ts";

export interface TrendySidebarState {
  visiblePartyIds: Set<PartyId>;
  customSums: PartySum[];
  visibleSumIds: Set<string>;
}

/**
 * A newly added electoral list (e.g. PS + Demokrati) is shown when the saved settings
 * predate it and any of its member parties is visible; otherwise those lines would just
 * stop at the announcement and the joint list would stay hidden.
 */
function withNewElectoralLists(
  visible: Set<PartyId>,
  parties: Party[],
  knownPartyIds: string[] | undefined,
): Set<PartyId> {
  const known = new Set(knownPartyIds ?? []);
  const next = new Set(visible);
  for (const p of parties) {
    if (isElectoralList(p) && !known.has(p.id) && p.members!.some((m) => visible.has(m))) {
      next.add(p.id);
    }
  }
  return next;
}

export interface TrendySidebarProps {
  parties: Party[];
  rules: ElectionRules;
  electionId: string;
  onStateChange: (state: TrendySidebarState) => void;
}

export function TrendySidebar({ parties, rules, electionId, onStateChange }: TrendySidebarProps) {
  const [visiblePartyIds, setVisiblePartyIds] = useState<Set<PartyId>>(new Set());
  const [customSums, setCustomSums] = useState<PartySum[]>([]);
  const [visibleSumIds, setVisibleSumIds] = useState<Set<string>>(new Set());
  const [addSumModalOpen, setAddSumModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const hasUserModifiedRef = useRef(false);

  useEffect(() => {
    if (!electionId) return;
    hasUserModifiedRef.current = false;
    const stored = loadTrendyStorage(electionId);
    if (stored) {
      setVisiblePartyIds(
        withNewElectoralLists(new Set(stored.visiblePartyIds), parties, stored.knownPartyIds),
      );
      const sumsWithColors = stored.customSums.map((s, i) => ({
        ...s,
        color: s.color ?? getSumColor(i),
      }));
      const hadMissingColors = stored.customSums.some((s) => !s.color);
      if (hadMissingColors) hasUserModifiedRef.current = true;
      setCustomSums(sumsWithColors);
      setVisibleSumIds(new Set(stored.visibleSumIds));
    } else {
      const defaultVisible = new Set(
        parties.filter((p) => p.visibleByDefault !== false).map((p) => p.id)
      );
      setVisiblePartyIds(defaultVisible);
      setCustomSums([]);
      setVisibleSumIds(new Set());
    }
  }, [electionId, parties]);

  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;
  useEffect(() => {
    onStateChangeRef.current({ visiblePartyIds, customSums, visibleSumIds });
  }, [visiblePartyIds, customSums, visibleSumIds]);

  useEffect(() => {
    if (!electionId || !hasUserModifiedRef.current) return;
    saveTrendyStorage(electionId, {
      visiblePartyIds: Array.from(visiblePartyIds),
      customSums,
      visibleSumIds: Array.from(visibleSumIds),
      knownPartyIds: parties.map((p) => p.id),
    });
  }, [electionId, parties, visiblePartyIds, customSums, visibleSumIds]);

  const toggleParty = useCallback((id: PartyId) => {
    hasUserModifiedRef.current = true;
    setVisiblePartyIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSum = useCallback((id: string) => {
    hasUserModifiedRef.current = true;
    setVisibleSumIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const removeSum = useCallback((id: string) => {
    hasUserModifiedRef.current = true;
    setCustomSums((prev) => prev.filter((s) => s.id !== id));
    setVisibleSumIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const addSum = useCallback((partyIds: PartyId[], name: string) => {
    hasUserModifiedRef.current = true;
    const id = `sum-${Date.now()}`;
    setCustomSums((prev) => {
      const color = getSumColor(prev.length);
      return [...prev, { id, name, partyIds, color }];
    });
    setVisibleSumIds((prev) => new Set(prev).add(id));
  }, []);

  // All polls in percent, not the toolbar's filtered set, so the order stays put while filtering.
  const polls = useStore((s) => s.polls);
  const sortedParties = useMemo(
    () => sortPartiesByLatestAverage(parties, aggregatePollsByMonth(polls, "results")),
    [parties, polls],
  );

  return (
    <>
      <aside className="trendy-sidebar" aria-label="Strany a súčty v grafe">
        <section className="trendy-sidebar-section">
          <h2 className="trendy-sidebar-title">Strany v grafe</h2>
          <ul className="trendy-party-list">
            {sortedParties.map((p) => (
              <li key={p.id}>
                <label className="trendy-party-toggle">
                  <input
                    type="checkbox"
                    checked={visiblePartyIds.has(p.id)}
                    onChange={() => toggleParty(p.id)}
                  />
                  <span
                    className="trendy-party-color"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="trendy-party-name">{p.shortName}</span>
                  <ElectoralListBadge party={p} rules={rules} compact />
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="trendy-sidebar-section">
          <div className="trendy-sidebar-section-header">
            <h2 className="trendy-sidebar-title">Súčty strán</h2>
            <button
              type="button"
              className="trendy-add-sum-btn"
              onClick={() => setAddSumModalOpen(true)}
              title="Pridať súčet"
              aria-label="Pridať súčet strán"
            >
              +
            </button>
          </div>
          {customSums.length === 0 ? (
            <p className="trendy-sums-empty">Žiadne súčty. Kliknite + na pridanie.</p>
          ) : (
            <ul className="trendy-sum-list">
              {customSums.map((s) => (
                <li key={s.id} className="trendy-sum-item">
                  <label className="trendy-party-toggle trendy-sum-toggle">
                    <input
                      type="checkbox"
                      checked={visibleSumIds.has(s.id)}
                      onChange={() => toggleSum(s.id)}
                    />
                    <span className="trendy-sum-name">{s.name}</span>
                  </label>
                  <button
                    type="button"
                    className="trendy-sum-remove"
                    onClick={() => setConfirmDeleteId(s.id)}
                    title="Odstrániť súčet"
                    aria-label={`Odstrániť ${s.name}`}
                  >
                    <TrashIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>

      {addSumModalOpen && (
        <AddSumModal
          parties={parties}
          onClose={() => setAddSumModalOpen(false)}
          onAdd={addSum}
        />
      )}

      {confirmDeleteId !== null && (() => {
        const sum = customSums.find((s) => s.id === confirmDeleteId);
        return (
          <div
            className="modal-backdrop"
            onClick={() => setConfirmDeleteId(null)}
            role="presentation"
          >
            <div
              className="modal-content modal-content--narrow"
              onClick={(e) => e.stopPropagation()}
              role="alertdialog"
              aria-labelledby="modal-confirm-title"
              aria-modal="true"
            >
              <h2 id="modal-confirm-title" className="modal-title">
                Odstrániť súčet?
              </h2>
              <p className="modal-hint">
                Naozaj chcete odstrániť súčet{" "}
                <strong>{sum?.name}</strong>?
              </p>
              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn modal-btn--secondary"
                  onClick={() => setConfirmDeleteId(null)}
                >
                  Zrušiť
                </button>
                <button
                  type="button"
                  className="modal-btn modal-btn--danger"
                  onClick={() => {
                    removeSum(confirmDeleteId);
                    setConfirmDeleteId(null);
                  }}
                >
                  Odstrániť
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}
