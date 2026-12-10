import { useEffect, useMemo, useState } from 'react';
import { allocateSeats } from '../../core/allocation/index.ts';
import { buildCoalition } from '../../core/coalition/coalitionBuilder.ts';
import { computeCoalitionTrend } from '../../core/coalition/coalitionTrend.ts';
import { makeThresholdFn } from '../../core/coalition/electoralLists.ts';
import type { CoalitionResult } from '../../core/coalition/types.ts';
import type { PartyId } from '../../data/types.ts';
import { useStore } from '../../state/store.ts';
import { CoalitionBuilder } from './CoalitionBuilder.tsx';
import { CoalitionChart } from './CoalitionChart.tsx';
import { CoalitionPollSelector } from './CoalitionPollSelector.tsx';
import { PollEditor } from './PollEditor.tsx';
import {
  DEFAULT_COALITIONS,
  loadCoalitionStorage,
  resolveInitialPollId,
  saveCoalitionStorage,
} from './coalitionStorage.ts';
import type { SavedCoalition } from './coalitionStorage.ts';

export function CoalitionPage() {
  const { polls, config, electionId } = useStore();

  const [selectedPollId, setSelectedPollId] = useState<string | null>(null);
  const [savedCoalitions, setSavedCoalitions] = useState<SavedCoalition[]>(DEFAULT_COALITIONS);
  const [showEditor, setShowEditor] = useState(false);
  const [overrideVoteShare, setOverrideVoteShare] = useState<Record<PartyId, number> | null>(null);

  // Initialize from localStorage once polls are available (only when selectedPollId is still null)
  useEffect(() => {
    if (polls.length === 0 || selectedPollId !== null) return;

    const newestPollId = polls.reduce((a, b) =>
      a.fieldworkEnd >= b.fieldworkEnd ? a : b,
    ).id;

    const stored = loadCoalitionStorage(electionId);
    const resolvedId = resolveInitialPollId(stored, newestPollId);
    const exists = polls.some((p) => p.id === resolvedId);

    setSelectedPollId(exists ? resolvedId : newestPollId);
    setSavedCoalitions(stored?.coalitions ?? DEFAULT_COALITIONS);
  }, [electionId, polls, selectedPollId]);

  // Persist state to localStorage whenever it changes (after first init)
  useEffect(() => {
    if (!selectedPollId || polls.length === 0) return;

    const newestPollId = polls.reduce((a, b) =>
      a.fieldworkEnd >= b.fieldworkEnd ? a : b,
    ).id;

    saveCoalitionStorage(electionId, {
      pollId: selectedPollId,
      latestPollIdAtSave: newestPollId,
      coalitions: savedCoalitions,
    });
  }, [electionId, selectedPollId, savedCoalitions, polls]);

  // Trend over every poll of the election, independent of the selected poll and of edits.
  const coalitionTrends = useMemo(() => {
    if (!config) return [];
    const threshold = makeThresholdFn(config.parties, config.rules);
    return savedCoalitions.map((c) =>
      computeCoalitionTrend(polls, c.partyIds, config.rules.totalSeats, threshold, config.parties),
    );
  }, [polls, savedCoalitions, config]);

  if (!config) return null;

  const selectedPoll = polls.find((p) => p.id === selectedPollId) ?? null;
  const effectiveVoteShare = overrideVoteShare ?? selectedPoll?.results ?? {};

  const threshold = makeThresholdFn(config.parties, config.rules);

  const coalitionResults: Array<CoalitionResult | null> = savedCoalitions.map((coalition) => {
    if (!selectedPoll || coalition.partyIds.length === 0) return null;
    return buildCoalition({
      voteShare: effectiveVoteShare,
      partyIds: coalition.partyIds,
      totalSeats: config.rules.totalSeats,
      thresholdPercent: threshold,
      parties: config.parties,
    });
  });

  const perPartySeatAllocation = selectedPoll
    ? allocateSeats(effectiveVoteShare, config.rules.totalSeats, threshold)
    : {};

  const handleSelectPoll = (pollId: string) => {
    setSelectedPollId(pollId);
    setOverrideVoteShare(null);
  };

  const handleToggleEditor = () => {
    if (!showEditor) {
      setOverrideVoteShare(selectedPoll ? { ...selectedPoll.results } : null);
    }
    setShowEditor((prev) => !prev);
  };

  const handleEditorClose = () => {
    setShowEditor(false);
    setOverrideVoteShare(null);
  };

  const handleEditorChange = (partyId: PartyId, value: number) => {
    setOverrideVoteShare((prev) => ({ ...(prev ?? selectedPoll?.results ?? {}), [partyId]: value }));
  };

  const handleEditorReset = () => {
    setOverrideVoteShare(selectedPoll ? { ...selectedPoll.results } : null);
  };

  return (
    <div className="coalition-page">
      <CoalitionPollSelector
        polls={polls}
        selectedPollId={selectedPollId}
        onSelectPoll={handleSelectPoll}
        isEditing={showEditor}
        onToggleEdit={handleToggleEditor}
      />
      {showEditor && selectedPoll && (
        <PollEditor
          voteShare={effectiveVoteShare}
          originalVoteShare={selectedPoll.results}
          seatAllocation={perPartySeatAllocation}
          parties={config.parties}
          onChange={handleEditorChange}
          onClose={handleEditorClose}
          onReset={handleEditorReset}
        />
      )}
      <CoalitionChart
        coalitions={savedCoalitions}
        coalitionResults={coalitionResults}
        parties={config.parties}
      />
      <CoalitionBuilder
        coalitions={savedCoalitions}
        coalitionResults={coalitionResults}
        coalitionTrends={coalitionTrends}
        parties={config.parties}
        rules={config.rules}
        onAdd={(coalition) => setSavedCoalitions((prev) => [...prev, coalition])}
        onRemove={(id) => setSavedCoalitions((prev) => prev.filter((c) => c.id !== id))}
        onAddParties={(id, partyIds) =>
          setSavedCoalitions((prev) =>
            prev.map((c) =>
              c.id === id
                ? { ...c, partyIds: [...c.partyIds, ...partyIds.filter((p) => !c.partyIds.includes(p))] }
                : c,
            ),
          )
        }
        onReorder={(from, to) =>
          setSavedCoalitions((prev) => {
            const next = [...prev];
            const [moved] = next.splice(from, 1);
            next.splice(to, 0, moved);
            return next;
          })
        }
      />
    </div>
  );
}
