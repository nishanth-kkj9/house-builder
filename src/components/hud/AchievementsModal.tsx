import React from 'react';
import { Award, CheckCircle2, Lock, X } from 'lucide-react';
import { ACHIEVEMENTS, type AchievementId } from '../../game/achievements';

interface AchievementsModalProps {
  open: boolean;
  unlockedIds: Set<AchievementId>;
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  open,
  unlockedIds,
  onClose,
}) => {
  if (!open) return null;

  const total = ACHIEVEMENTS.length;
  const count = unlockedIds.size;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievements-title"
      className="fixed inset-0 z-30 pointer-events-auto bg-[#0d1117]/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg max-h-[86vh] overflow-y-auto bg-[#161c24] border border-white/15 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d4a36a] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              Village Honors
            </div>
            <h2 id="achievements-title" className="font-display text-xl font-bold text-white mt-0.5">
              Achievements ({count} / {total})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close achievements"
            className="w-9 h-9 rounded-lg bg-[#1e2631] hover:bg-[#2a3545] text-[#cbd5e1] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedIds.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl p-3 border transition-colors ${
                  unlocked
                    ? 'bg-[#173326]/65 border-[#34d399]/40 text-white'
                    : 'bg-[#1c232d] border-white/8 text-[#9aa3ad]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg leading-none" aria-hidden="true">
                      {ach.badge}
                    </span>
                    <span className="text-sm font-semibold text-white">{ach.title}</span>
                  </div>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-[#34d399] shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#64748b] shrink-0" />
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#cbd5e1]/85">{ach.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] text-sm font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
