import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getRequestProgress, type DailyRequest } from '../../game/dailyRequests';
import type {
  MayorContractStatus,
  VillageSimulationStats,
} from '../../game/villageGameplay';

interface ContractCardProps {
  dockCollapsed: boolean;
  villageDay: number;
  villageStats: VillageSimulationStats;
  contracts: MayorContractStatus[];
  activeContract: MayorContractStatus | null;
  completedContractCount: number;
  dailyRequests: DailyRequest[];
  reducedMotion?: boolean;
}

const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.blur();
};

export const ContractCard: React.FC<ContractCardProps> = ({
  dockCollapsed,
  villageDay,
  villageStats,
  contracts,
  activeContract,
  completedContractCount,
  dailyRequests,
  reducedMotion = false,
}) => {
  const [contractCardCollapsed, setContractCardCollapsed] = useState(false);
  const [contractsModalOpen, setContractsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'contracts' | 'requests'>('contracts');

  return (
    <>
      <div className="fixed bottom-4 right-4 z-10 pointer-events-none flex flex-col items-end">
        {contractCardCollapsed ? (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              blurAfterClick(e);
              setContractCardCollapsed(false);
            }}
            className="pointer-events-auto px-3 py-1.5 rounded-lg bg-[#161c24]/94 border border-[#d4a36a]/45 text-xs font-semibold text-[#f8f6f0] hover:border-[#d4a36a] shadow-lg whitespace-nowrap cursor-pointer"
          >
            Contracts ({completedContractCount}/{contracts.length})
            {dailyRequests.length > 0 ? ` · ${dailyRequests.length} Req` : ''}
          </button>
        ) : (
          <>
            {dockCollapsed && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  blurAfterClick(e);
                  setContractsModalOpen(true);
                }}
                className="sm:hidden pointer-events-auto px-3 py-1.5 rounded-lg bg-[#161c24]/94 border border-[#d4a36a]/45 text-xs font-semibold text-[#f8f6f0] hover:border-[#d4a36a] shadow-lg whitespace-nowrap cursor-pointer"
              >
                Contracts ({completedContractCount}/{contracts.length})
              </button>
            )}
            <div className="hidden sm:block pointer-events-auto w-[276px] bg-[#161c24]/94 border border-white/12 rounded-xl p-3 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 bg-[#11161d] p-0.5 rounded-lg border border-white/8">
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      blurAfterClick(e);
                      setActiveTab('contracts');
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider cursor-pointer ${
                      activeTab === 'contracts'
                        ? 'bg-[#d4a36a] text-[#14181f]'
                        : 'text-[#9aa3ad] hover:text-white'
                    }`}
                  >
                    {activeContract
                      ? `Contract ${activeContract.order}/${contracts.length}`
                      : 'Contracts'}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      blurAfterClick(e);
                      setActiveTab('requests');
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider cursor-pointer ${
                      activeTab === 'requests'
                        ? 'bg-[#38bdf8] text-[#14181f]'
                        : 'text-[#9aa3ad] hover:text-white'
                    }`}
                  >
                    Requests ({dailyRequests.length})
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      blurAfterClick(e);
                      setContractsModalOpen(true);
                    }}
                    className="px-1.5 py-0.5 rounded bg-[#1f2732] hover:bg-[#2a3544] text-[10px] font-medium text-[#cbd5e1] whitespace-nowrap cursor-pointer"
                  >
                    Ledger
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Minimize contracts panel"
                    onClick={(e) => {
                      blurAfterClick(e);
                      setContractCardCollapsed(true);
                    }}
                    className="px-1.5 py-0.5 rounded text-[11px] text-[#9aa3ad] hover:text-white hover:bg-white/8 cursor-pointer"
                  >
                    −
                  </button>
                </div>
              </div>

              {activeTab === 'requests' ? (
                <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                  {dailyRequests.length === 0 ? (
                    <div className="text-[11px] text-[#9aa3ad] py-1">
                      Grow your village to Day 2+ — residents post optional daily requests here!
                    </div>
                  ) : (
                    dailyRequests.map((req) => {
                      const prog = getRequestProgress(req, villageStats);
                      const daysLeft = Math.max(0, req.expiresDay - villageDay + 1);
                      return (
                        <div
                          key={req.id}
                          className="p-2 rounded-lg bg-[#1b232e] border border-white/10"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[11.5px] font-semibold text-white truncate">
                              {req.title}
                            </span>
                            <span className="text-[10.5px] font-mono-num text-[#86efac] shrink-0">
                              +${req.rewardCash.toLocaleString()}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#b8b4aa] mt-0.5">
                            {req.description}
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[10px] font-mono-num text-[#7dd3fc]">
                            <span>
                              {prog.current}/{prog.target}
                            </span>
                            <span>{daysLeft}d left</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : activeContract ? (
                <div className="mt-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {activeContract.title}
                    </span>
                    <span className="text-[11px] font-mono-num font-semibold text-[#86efac] shrink-0 tabular-nums">
                      +${activeContract.reward.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {activeContract.requirements.map((req) => (
                      <div
                        key={req.label}
                        className="flex items-center justify-between text-[11px] text-[#b8b4aa]"
                      >
                        <span className={req.met ? 'text-[#86efac] line-through' : ''}>
                          {req.label}
                        </span>
                        <span
                          className={`font-mono-num tabular-nums ${
                            req.met ? 'text-[#86efac]' : 'text-[#e2ded5]'
                          }`}
                        >
                          {req.current}/{req.target}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#d4a36a] transition-[width] duration-200"
                      style={{ width: `${Math.round(activeContract.progressRatio * 100)}%` }}
                    />
                  </div>
                  {villageStats.topDemand && (
                    <div className="mt-1.5 text-[10.5px] text-[#cbd5e1] truncate">
                      <span className="text-[#fde68a] font-semibold">Tip:</span>{' '}
                      {villageStats.topDemand}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-1.5 text-xs text-[#bbf7d0]">
                  Grand Village Charter complete. Keep expanding your town or tour at street level!
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {contractsModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contracts-ledger-title"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.16 }}
            className="fixed inset-0 z-30 pointer-events-auto bg-[#0d1117]/70 flex items-center justify-center p-4"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              className="w-full max-w-xl max-h-[85vh] flex flex-col bg-[#161c24] border border-white/14 rounded-2xl shadow-2xl overflow-hidden"
            >
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold tracking-wider uppercase text-[#d4a36a]">
                  Mayor Ledger · {villageStats.rank.title}
                </div>
                <h2 id="contracts-ledger-title" className="font-display text-xl font-bold text-white">
                  Village Contracts ({completedContractCount}/{contracts.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setContractsModalOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-xs font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="px-5 py-3 bg-[#12171f] border-b border-white/10 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[#cbd5e1] tabular-nums">
                  Day <strong className="text-white">{villageDay}</strong> · Score:{' '}
                  <strong className="text-white">{villageStats.rank.score}</strong>
                  {villageStats.rank.nextTitle
                    ? ` · Next: ${villageStats.rank.nextTitle} (${villageStats.rank.nextThreshold})`
                    : ' · Max Rank'}
                </span>
                <span className="text-[#86efac] font-mono-num tabular-nums">
                  {villageStats.population} Pop · {villageStats.happiness}% Happy · +$
                  {villageStats.incomePerCycle.toLocaleString()}/8s
                  {villageStats.synergyIncomeBonus > 0
                    ? ` (+$${villageStats.synergyIncomeBonus} Synergy)`
                    : ''}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { label: 'Shelter', value: villageStats.needs.shelter },
                    { label: 'Trade & Food', value: villageStats.needs.commerce },
                    { label: 'Parks & Green', value: villageStats.needs.nature },
                    { label: 'Civic & Light', value: villageStats.needs.civic },
                  ] as const
                ).map((need) => (
                  <div key={need.label} className="bg-[#181f29] border border-white/8 rounded-lg px-2.5 py-1.5">
                    <div className="flex items-center justify-between text-[10.5px] text-[#cbd5e1]">
                      <span>{need.label}</span>
                      <span className="font-mono-num font-semibold text-white tabular-nums">
                        {need.value}%
                      </span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-[width] duration-200 ${
                          need.value >= 75
                            ? 'bg-[#34d399]'
                            : need.value >= 45
                              ? 'bg-[#d4a36a]'
                              : 'bg-[#f87171]'
                        }`}
                        style={{ width: `${need.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {contracts.map((c) => (
                <div
                  key={c.id}
                  className={`p-3.5 rounded-xl border ${
                    c.completed
                      ? 'bg-[#13261d] border-[#34d399]/35'
                      : 'bg-[#1b222c] border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-white">
                        {c.order}. {c.title}
                      </div>
                      <p className="text-[11px] text-[#9aa3ad] mt-0.5">{c.summary}</p>
                    </div>
                    <span
                      className={`text-xs font-mono-num font-semibold shrink-0 tabular-nums ${
                        c.completed ? 'text-[#86efac]' : 'text-[#fde68a]'
                      }`}
                    >
                      {c.completed ? 'Completed' : `+$${c.reward.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                    {c.requirements.map((r) => (
                      <span
                        key={r.label}
                        className={`font-mono-num tabular-nums ${
                          r.met ? 'text-[#86efac]' : 'text-[#cbd5e1]'
                        }`}
                      >
                        {r.label}: {r.current}/{r.target}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
