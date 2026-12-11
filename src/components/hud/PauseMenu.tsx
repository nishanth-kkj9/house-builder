import React from 'react';
import { motion } from 'motion/react';
import type { GameMode, VillageSimulationStats } from '../../game/villageGameplay';
import { PWAInstallButton } from './PwaPrompts';

interface PauseMenuProps {
  gameMode: GameMode;
  budget: number;
  villageStats: VillageSimulationStats;
  completedContractCount: number;
  totalContractsCount: number;
  unlockedAchievementsCount?: number;
  totalAchievementsCount?: number;
  reducedMotion?: boolean;
  onResumeGame: () => void;
  onOpenSettings?: () => void;
  onOpenAchievements?: () => void;
  onOpenGallery?: () => void;
  onOpenPhotoMode?: () => void;
  onSwitchToSandbox: () => void;
  onOpenCloudSaves: () => void;
  onRestartGame: () => void;
  onReturnToTitle: () => void;
}

const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.blur();
};

export const PauseMenu: React.FC<PauseMenuProps> = ({
  gameMode,
  budget,
  villageStats,
  completedContractCount,
  totalContractsCount,
  unlockedAchievementsCount = 0,
  totalAchievementsCount = 8,
  reducedMotion = false,
  onResumeGame,
  onOpenSettings,
  onOpenAchievements,
  onOpenGallery,
  onOpenPhotoMode,
  onSwitchToSandbox,
  onOpenCloudSaves,
  onRestartGame,
  onReturnToTitle,
}) => {
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.1.0';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.16 }}
      className="fixed inset-0 z-20 pointer-events-auto bg-[#0d1117]/65 flex items-center justify-center p-4"
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 28 }}
        className="w-full max-w-sm max-h-[90vh] overflow-y-auto bg-[#161c24] border border-white/14 rounded-2xl p-6 shadow-2xl text-center"
      >
        <div className="text-xs font-semibold tracking-wider uppercase text-[#d4a36a]">
          Site Paused
        </div>
        <h2 id="pause-title" className="font-display text-2xl font-bold text-white mt-1">
          Construction Hold
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-3 text-left bg-[#1d242e] p-3.5 rounded-xl border border-white/8">
          <div>
            <div className="text-[11px] text-[#9aa3ad] uppercase">Village Rank</div>
            <div className="font-mono-num text-sm font-semibold text-white tabular-nums">
              {villageStats.rank.title} · {completedContractCount}/{totalContractsCount} Quests
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#9aa3ad] uppercase">Budget Left</div>
            <div className="font-mono-num text-sm font-semibold text-[#86efac] tabular-nums">
              ${budget.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#9aa3ad] uppercase">Population</div>
            <div className="font-mono-num text-sm font-semibold text-white tabular-nums">
              {villageStats.population} Folk · {villageStats.happiness}% Happy
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#9aa3ad] uppercase">Village Income</div>
            <div className="font-mono-num text-sm font-semibold text-[#fde68a] tabular-nums">
              {gameMode === 'career'
                ? `+$${villageStats.incomePerCycle.toLocaleString()} / 8s`
                : 'Free Sandbox'}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              blurAfterClick(e);
              onResumeGame();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] font-semibold text-sm transition-colors cursor-pointer"
          >
            Resume Build
          </button>
          {onOpenSettings && (
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onOpenSettings();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1e2631] hover:bg-[#283342] text-[#f8f6f0] font-semibold text-sm border border-white/10 transition-colors cursor-pointer"
            >
              Settings &amp; Controls
            </button>
          )}
          {onOpenAchievements && (
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onOpenAchievements();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1e2631] hover:bg-[#283342] text-[#fde68a] font-semibold text-sm border border-[#d4a36a]/30 transition-colors cursor-pointer"
            >
              Achievements ({unlockedAchievementsCount}/{totalAchievementsCount})
            </button>
          )}
          {onOpenGallery && (
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onOpenGallery();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1e2631] hover:bg-[#283342] text-[#f8f6f0] font-semibold text-sm border border-white/10 transition-colors cursor-pointer"
            >
              Gallery &amp; Share Codes
            </button>
          )}
          {onOpenPhotoMode && (
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onOpenPhotoMode();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1e2631] hover:bg-[#283342] text-[#f8f6f0] font-semibold text-sm border border-white/10 transition-colors cursor-pointer"
            >
              Photo Mode &amp; Snapshot
            </button>
          )}
          <PWAInstallButton variant="menu" />
          {gameMode === 'career' && (
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onSwitchToSandbox();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1d2b38] hover:bg-[#273a4c] text-[#bae6fd] font-semibold text-sm border border-[#38bdf8]/35 transition-colors cursor-pointer"
            >
              Switch to Free Sandbox ($5M)
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              blurAfterClick(e);
              onOpenCloudSaves();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1e2631] hover:bg-[#283342] text-[#f8f6f0] font-semibold text-sm border border-white/10 transition-colors cursor-pointer"
          >
            Cloud Saves
          </button>
          <button
            type="button"
            onClick={(e) => {
              blurAfterClick(e);
              onRestartGame();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-white font-semibold text-sm border border-white/10 transition-colors cursor-pointer"
          >
            Clear &amp; Restart Lot
          </button>
          <button
            type="button"
            onClick={(e) => {
              blurAfterClick(e);
              onReturnToTitle();
            }}
            className="w-full py-2 px-4 rounded-lg text-[#b8b4aa] hover:text-white font-medium text-sm transition-colors cursor-pointer"
          >
            Title Screen
          </button>
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/8 text-[11px] font-mono-num text-[#64748b]">
          Timber &amp; Mortar v{appVersion}
        </div>
      </motion.div>
    </motion.div>
  );
};
