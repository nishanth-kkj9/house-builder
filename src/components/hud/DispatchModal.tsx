import React from 'react';
import { motion } from 'motion/react';
import type { GameMode, MayorDispatchEvent } from '../../game/villageGameplay';

interface DispatchModalProps {
  pendingDispatch: MayorDispatchEvent;
  dockCollapsed: boolean;
  gameMode: GameMode;
  budget: number;
  reducedMotion?: boolean;
  onResolveDispatch: (choice: 'A' | 'B' | 'dismiss') => void;
}

const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.blur();
};

export const DispatchModal: React.FC<DispatchModalProps> = ({
  pendingDispatch,
  dockCollapsed,
  gameMode,
  budget,
  reducedMotion = false,
  onResolveDispatch,
}) => {
  return (
    <div
      className={`fixed bottom-14 z-20 pointer-events-none flex justify-center ${
        dockCollapsed ? 'inset-x-4' : 'left-4 md:left-[312px] right-4 sm:right-[300px]'
      }`}
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 28 }}
        className="pointer-events-auto w-full max-w-md bg-[#161c24]/96 border border-[#d4a36a]/55 rounded-xl p-3 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[10px] font-semibold tracking-wider uppercase text-[#d4a36a]">
              Mayor Dispatch Choice
            </div>
            <div className="text-xs font-bold text-white mt-0.5">{pendingDispatch.title}</div>
          </div>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Dismiss Mayor dispatch"
            onClick={(e) => {
              blurAfterClick(e);
              onResolveDispatch('dismiss');
            }}
            className="px-1.5 py-0.5 rounded text-xs text-[#9aa3ad] hover:text-white hover:bg-white/10 cursor-pointer"
          >
            ×
          </button>
        </div>
        <p className="text-[11px] text-[#cbd5e1] mt-1">{pendingDispatch.description}</p>
        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {(
            [
              { key: 'A' as const, opt: pendingDispatch.optionA },
              { key: 'B' as const, opt: pendingDispatch.optionB },
            ] as const
          ).map(({ key, opt }) => {
            const cantAfford =
              opt.cashDelta < 0 && gameMode === 'career' && budget + opt.cashDelta < 0;
            return (
              <button
                key={key}
                type="button"
                tabIndex={-1}
                disabled={cantAfford}
                onClick={(e) => {
                  blurAfterClick(e);
                  onResolveDispatch(key);
                }}
                className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  opt.buff
                    ? 'bg-[#252016] hover:bg-[#332b1c] border-[#d4a36a]/50 text-[#fde68a]'
                    : 'bg-[#172820] hover:bg-[#1e352a] border-[#34d399]/45 text-[#bbf7d0]'
                }`}
              >
                <div className="text-[11px] font-semibold">{opt.label}</div>
                <div className="text-[10px] text-[#cbd5e1] mt-0.5">{opt.effectText}</div>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
