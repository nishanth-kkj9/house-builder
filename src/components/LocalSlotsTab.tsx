import React, { useState } from 'react';
import { PROJECT_NAME_MAX_LENGTH } from '../game/cloudPersistence';
import {
  LOCAL_SLOT_IDS,
  getDefaultSlotLabel,
  type LocalSaveSlotRecord,
  type LocalSlotId,
} from '../game/localSaveStorage';

interface LocalSlotsTabProps {
  localSlots: LocalSaveSlotRecord[];
  loadingLocalSlots: boolean;
  savingProject: boolean;
  currentPartsCount: number;
  onRefreshLocal: () => Promise<void>;
  onSaveLocalSlot: (slotId: LocalSlotId, name?: string) => Promise<void>;
  onLoadLocalSlot: (slotId: LocalSlotId) => Promise<void>;
  onDeleteLocalSlot: (slotId: LocalSlotId) => Promise<void>;
}

function formatSavedTime(ms: number): string {
  if (!ms) return 'Just now';
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'Saved';
  }
}

export const LocalSlotsTab: React.FC<LocalSlotsTabProps> = ({
  localSlots,
  loadingLocalSlots,
  savingProject,
  currentPartsCount,
  onRefreshLocal,
  onSaveLocalSlot,
  onLoadLocalSlot,
  onDeleteLocalSlot,
}) => {
  const [localSlotName, setLocalSlotName] = useState('');
  const localById = new Map<LocalSlotId, LocalSaveSlotRecord>();
  for (const item of localSlots) {
    localById.set(item.id, item);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-[#9aa3ad]">
          IndexedDB Browser Slots ({currentPartsCount} active parts)
        </span>
        <button
          type="button"
          disabled={loadingLocalSlots}
          onClick={() => void onRefreshLocal()}
          className="px-2.5 py-1 rounded-lg bg-[#242e3b] hover:bg-[#2f3c4c] text-[11px] font-semibold text-[#e2ded5] cursor-pointer disabled:opacity-50"
        >
          {loadingLocalSlots ? 'Syncing...' : 'Refresh'}
        </button>
      </div>

      <div className="space-y-1">
        <label htmlFor="local-slot-custom-name" className="block text-[11px] text-[#9aa3ad]">
          Optional label when saving to Slots 1–3
        </label>
        <input
          id="local-slot-custom-name"
          type="text"
          maxLength={PROJECT_NAME_MAX_LENGTH}
          value={localSlotName}
          onChange={(e) => setLocalSlotName(e.target.value)}
          placeholder="e.g. Riverfront District"
          className="w-full px-3 py-1.5 rounded-lg bg-[#0f141a] border border-white/12 focus:border-[#d4a36a] focus:outline-none text-xs text-white placeholder:text-[#64748b]"
        />
      </div>

      <div className="space-y-2">
        {LOCAL_SLOT_IDS.map((slotId) => {
          const rec = localById.get(slotId);
          const isAuto = slotId === 'slot:auto';
          const defaultLabel = getDefaultSlotLabel(slotId);
          return (
            <div
              key={slotId}
              data-testid={`local-save-${slotId.replace(':', '-')}`}
              className="p-3 rounded-xl bg-[#1b222c] border border-white/10 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white truncate">
                      {rec ? rec.name : defaultLabel}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#263140] text-[#d4a36a] text-[10px] font-semibold uppercase tracking-wide shrink-0">
                      {isAuto ? 'Auto' : slotId.replace('slot:', 'Slot ')}
                    </span>
                  </div>
                  {rec ? (
                    <div className="text-[11px] text-[#9aa3ad] mt-0.5 font-mono-num tabular-nums">
                      {rec.houseCount} {rec.houseCount === 1 ? 'House' : 'Houses'} · {rec.partsCount}{' '}
                      Parts · {rec.footprintSqFt.toLocaleString()} sq ft · {rec.maxStory}F ·{' '}
                      {formatSavedTime(rec.updatedAtMs)}
                    </div>
                  ) : (
                    <div className="text-[11px] text-[#64748b] mt-0.5">Empty local save slot</div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {rec && (
                  <button
                    type="button"
                    disabled={savingProject}
                    onClick={() => void onLoadLocalSlot(slotId)}
                    className="px-3 py-1.5 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Load Build
                  </button>
                )}
                {!isAuto && (
                  <button
                    type="button"
                    disabled={currentPartsCount === 0 || savingProject}
                    onClick={async () => {
                      await onSaveLocalSlot(
                        slotId,
                        localSlotName.trim() || rec?.name || defaultLabel,
                      );
                      setLocalSlotName('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#242e3b] hover:bg-[#2f3c4c] disabled:opacity-45 disabled:cursor-not-allowed text-[#e2ded5] text-[11px] font-medium cursor-pointer"
                  >
                    {rec ? 'Overwrite Slot' : 'Save Current'}
                  </button>
                )}
                {rec && (
                  <button
                    type="button"
                    disabled={savingProject}
                    onClick={() => void onDeleteLocalSlot(slotId)}
                    className="ml-auto px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-[#f87171]/60 text-[#fca5a5] text-[11px] font-medium cursor-pointer disabled:opacity-50"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
