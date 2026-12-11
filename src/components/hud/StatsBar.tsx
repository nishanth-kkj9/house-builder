import React from 'react';
import { Camera, Settings } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  GameScreenState,
  InspectionReport,
  LightingPreset,
  StoryLevel,
} from '../../game/constructionRules';
import type {
  ActiveMayorBuff,
  GameMode,
  SimSpeed,
  VillageSimulationStats,
} from '../../game/villageGameplay';

interface StatsBarProps {
  screenState: GameScreenState;
  gameMode: GameMode;
  simSpeed: SimSpeed;
  dockCollapsed: boolean;
  villageDay: number;
  seasonLabel?: string;
  reducedMotion?: boolean;
  activeStory: StoryLevel;
  budget: number;
  houseCount: number;
  civicCount: number;
  totalParts: number;
  maxStories: number;
  villageStats: VillageSimulationStats;
  incomeProgress: number;
  lastIncomePopup: { amount: number; key: number } | null;
  activeBuff: ActiveMayorBuff | null;
  expressTruckReady: boolean;
  stormRemainingSec: number;
  fireHazardClicksLeft: number | null;
  charredCount: number;
  lightingPreset: LightingPreset;
  autoCycleSky: boolean;
  walkMode: boolean;
  cutawayAbove: boolean;
  muted: boolean;
  isTouringCompletedHouse: boolean;
  inspectionReport: InspectionReport | null;
  cloudSignedIn: boolean;
  onSelectSimSpeed: (speed: SimSpeed) => void;
  onInspectSandbox: () => void;
  onOpenInspection: () => void;
  onRepairCharred: () => void;
  onToggleCutaway: () => void;
  onToggleWalkMode: () => void;
  onToggleLighting: () => void;
  onFocusLot: () => void;
  onToggleMute: () => void;
  onOpenPhotoMode?: () => void;
  onOpenSettings?: () => void;
  onOpenCloudSaves: () => void;
  onPauseGame: () => void;
}

const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.blur();
};

export const StatsBar: React.FC<StatsBarProps> = ({
  screenState,
  gameMode,
  simSpeed,
  dockCollapsed,
  villageDay,
  seasonLabel,
  reducedMotion = false,
  activeStory,
  budget,
  houseCount,
  civicCount,
  totalParts,
  maxStories,
  villageStats,
  incomeProgress,
  lastIncomePopup,
  activeBuff,
  expressTruckReady,
  stormRemainingSec,
  fireHazardClicksLeft,
  charredCount,
  lightingPreset,
  autoCycleSky,
  walkMode,
  cutawayAbove,
  muted,
  isTouringCompletedHouse,
  inspectionReport,
  cloudSignedIn,
  onSelectSimSpeed,
  onInspectSandbox,
  onOpenInspection,
  onRepairCharred,
  onToggleCutaway,
  onToggleWalkMode,
  onToggleLighting,
  onFocusLot,
  onToggleMute,
  onOpenPhotoMode,
  onOpenSettings,
  onOpenCloudSaves,
  onPauseGame,
}) => {
  const houseLabel = houseCount === 1 ? 'House' : 'Houses';
  const [breakdownOpen, setBreakdownOpen] = React.useState(false);
  const [displayBudget, setDisplayBudget] = React.useState(budget);
  const displayBudgetRef = React.useRef(budget);
  const bd = villageStats.incomeBreakdown;

  React.useEffect(() => {
    if (reducedMotion) {
      displayBudgetRef.current = budget;
      setDisplayBudget(budget);
      return;
    }
    const from = displayBudgetRef.current;
    const to = budget;
    if (from === to) return;
    let rafId = 0;
    const start = performance.now();
    const duration = 180;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(from + (to - from) * eased);
      displayBudgetRef.current = val;
      setDisplayBudget(val);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        displayBudgetRef.current = to;
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [budget, reducedMotion]);

  return (
    <div
      className={`fixed top-3 sm:top-4 right-3 sm:right-4 z-10 pointer-events-none flex flex-wrap lg:flex-nowrap items-start justify-between gap-2 ${
        dockCollapsed || screenState !== 'playing'
          ? 'left-3 sm:left-40'
          : 'left-3 md:left-[312px]'
      }`}
    >
      {/* Project Readout */}
      <div className="hidden sm:flex pointer-events-auto min-w-0 max-w-full bg-[#161c24]/92 border border-white/12 rounded-xl px-3 py-1.5 shadow-lg items-center gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-[#d4a36a] uppercase whitespace-nowrap min-w-0">
            <span className="truncate">
              {villageStats.rank.title} · {gameMode === 'career' ? 'Career' : 'Sandbox'} · Day{' '}
              {villageDay}
              {seasonLabel ? ` · ${seasonLabel}` : ''} · {activeStory}F
            </span>
            {activeBuff && (
              <span className="px-1.5 py-0.2 rounded bg-[#2a2216] border border-[#f59e0b]/45 text-[#fde68a] font-mono-num normal-case tabular-nums">
                {activeBuff.label} · {Math.ceil(activeBuff.remainingSeconds)}s
              </span>
            )}
            {stormRemainingSec > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-[#182636] border border-[#38bdf8]/45 text-[#bae6fd] font-mono-num normal-case tabular-nums">
                Rain Squall · {Math.ceil(stormRemainingSec)}s
              </span>
            )}
            {fireHazardClicksLeft !== null && (
              <span className="px-1.5 py-0.2 rounded bg-[#3b1919] border border-[#f87171]/60 text-[#fecaca] font-mono-num normal-case tabular-nums animate-pulse">
                Fire! Click Flames ({fireHazardClicksLeft}x)
              </span>
            )}
            {charredCount > 0 && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  blurAfterClick(e);
                  onRepairCharred();
                }}
                className="px-1.5 py-0.2 rounded bg-[#382316] border border-[#fb923c]/60 text-[#fed7aa] hover:bg-[#4b2d1b] normal-case cursor-pointer"
              >
                Repair {charredCount} Charred
              </button>
            )}
            {gameMode === 'career' && expressTruckReady && (
              <span className="px-1.5 py-0.2 rounded bg-[#18291e] border border-[#34d399]/45 text-[#86efac] normal-case">
                Express Crate on High St
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2 mt-0.5 min-w-0">
            <span className="font-display font-bold text-sm lg:text-base leading-none text-[#f8f6f0] tabular-nums whitespace-nowrap truncate">
              {houseCount} {houseLabel} · {civicCount} Civic · {villageStats.population} Pop ·{' '}
              {villageStats.happiness}% Happy
            </span>
            <span className="hidden 2xl:inline text-xs text-[#b8b4aa] tabular-nums whitespace-nowrap shrink-0">
              {totalParts} Parts · Max {maxStories}F
            </span>
          </div>
        </div>

        <div className="h-7 w-px bg-white/12" aria-hidden="true" />

        <div
          className="relative shrink-0"
          onMouseEnter={() => setBreakdownOpen(true)}
          onMouseLeave={() => setBreakdownOpen(false)}
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wider text-[#9aa3ad] uppercase whitespace-nowrap">
            <span>Budget</span>
            {gameMode === 'career' && villageStats.incomePerCycle > 0 && (
              <button
                type="button"
                tabIndex={-1}
                aria-label="Inspect income breakdown"
                onClick={() => setBreakdownOpen((v) => !v)}
                className="text-[#a3e635] hover:text-[#bef264] font-mono-num normal-case tabular-nums whitespace-nowrap cursor-pointer underline decoration-dotted underline-offset-2"
              >
                +${villageStats.incomePerCycle.toLocaleString()} net
              </button>
            )}
          </div>
          <div className="flex items-baseline gap-1.5 mt-0.5 whitespace-nowrap">
            <span className="font-mono-num font-semibold text-base leading-tight text-[#86efac] tabular-nums whitespace-nowrap">
              ${displayBudget.toLocaleString()}
            </span>
            {gameMode === 'career' && villageStats.upkeepPerCycle > 0 && (
              <span className="text-[10px] font-mono-num text-[#9aa3ad] tabular-nums whitespace-nowrap">
                (−${villageStats.upkeepPerCycle}/8s)
              </span>
            )}
            {lastIncomePopup && gameMode === 'career' && (
              <span
                key={lastIncomePopup.key}
                className="text-[10.5px] font-mono-num font-semibold text-[#fde68a] whitespace-nowrap"
              >
                +${lastIncomePopup.amount.toLocaleString()}
              </span>
            )}
          </div>
          {gameMode === 'career' && villageStats.incomePerCycle > 0 && (
            <div className="mt-1 h-1 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#34d399] transition-[width] duration-200"
                style={{ width: `${Math.round(incomeProgress * 100)}%` }}
              />
            </div>
          )}

          <AnimatePresence>
            {breakdownOpen && gameMode === 'career' && totalParts > 0 && (
              <motion.div
                role="region"
                aria-label="Income breakdown"
                initial={reducedMotion ? false : { opacity: 0, y: -4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -4, scale: 0.97 }}
                transition={{ duration: reducedMotion ? 0 : 0.14 }}
                className="absolute top-full right-0 mt-2 w-60 rounded-xl bg-[#131922] border border-white/15 p-3 shadow-2xl z-30 text-[11px] space-y-1"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#d4a36a] mb-1">
                  Cycle Revenue Breakdown (8s)
                </div>
                <div className="flex justify-between text-[#cbd5e1] tabular-nums">
                  <span>Residential Rent</span>
                  <span className="font-mono-num text-[#86efac]">+${bd.residentialRent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#cbd5e1] tabular-nums">
                  <span>Commercial Trade</span>
                  <span className="font-mono-num text-[#86efac]">+${bd.commercialTrade.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#cbd5e1] tabular-nums">
                  <span>Citizen Tax</span>
                  <span className="font-mono-num text-[#86efac]">+${bd.citizenTax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#cbd5e1] tabular-nums">
                  <span>Synergy Links</span>
                  <span className="font-mono-num text-[#86efac]">+${bd.synergyBonus.toLocaleString()}</span>
                </div>
                {bd.roadSupplyModifier !== 0 && (
                  <div className="flex justify-between text-[#cbd5e1] tabular-nums">
                    <span>Road Supply</span>
                    <span
                      className={`font-mono-num ${
                        bd.roadSupplyModifier > 0 ? 'text-[#86efac]' : 'text-[#fca5a5]'
                      }`}
                    >
                      {bd.roadSupplyModifier > 0 ? '+' : ''}${bd.roadSupplyModifier.toLocaleString()}
                    </span>
                  </div>
                )}
                {bd.weatherModifier !== 0 && (
                  <div className="flex justify-between text-[#cbd5e1] tabular-nums">
                    <span>Weather Impact</span>
                    <span className="font-mono-num text-[#fca5a5]">
                      ${bd.weatherModifier.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#cbd5e1] tabular-nums">
                  <span>Civic Upkeep</span>
                  <span className="font-mono-num text-[#fca5a5]">-${bd.upkeep.toLocaleString()}</span>
                </div>
                <div className="pt-1 border-t border-white/10 flex justify-between font-semibold text-white tabular-nums">
                  <span>Net Cycle</span>
                  <span className="font-mono-num text-[#a3e635]">
                    +${villageStats.incomePerCycle.toLocaleString()}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {totalParts > 0 && !isTouringCompletedHouse && (
          <>
            <div className="h-7 w-px bg-white/12" aria-hidden="true" />
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                blurAfterClick(e);
                onInspectSandbox();
              }}
              className="px-3 py-1.5 rounded-lg bg-[#d4a36a] text-[#14181f] text-xs font-semibold hover:bg-[#e2b680] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inspect Build
            </button>
          </>
        )}

        {isTouringCompletedHouse && inspectionReport && (
          <>
            <div className="h-7 w-px bg-white/12" aria-hidden="true" />
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onOpenInspection();
              }}
              className="px-3 py-1.5 rounded-lg bg-[#d4a36a] text-[#14181f] text-xs font-semibold hover:bg-[#e2b680] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inspection Report
            </button>
          </>
        )}
      </div>

      {/* Top-Right Compact Utility Buttons + Simulation Speed */}
      <div
        className="pointer-events-auto flex flex-wrap justify-end items-center gap-1 sm:gap-1.5 ml-auto min-w-0 max-w-full"
      >
        <div
          role="group"
          aria-label="Simulation speed"
          className="h-8 sm:h-9 px-1 rounded-lg bg-[#161c24]/92 border border-white/12 flex items-center gap-0.5"
        >
          {([1, 2, 3] as SimSpeed[]).map((spd) => (
            <button
              key={spd}
              type="button"
              tabIndex={-1}
              aria-label={`Set simulation speed ${spd}x`}
              aria-pressed={simSpeed === spd}
              onClick={(e) => {
                blurAfterClick(e);
                onSelectSimSpeed(spd);
              }}
              className={`px-1.5 py-1 rounded text-[11px] font-mono-num font-bold tabular-nums transition-colors cursor-pointer ${
                simSpeed === spd
                  ? 'bg-[#d4a36a] text-[#14181f]'
                  : 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>

        <button
          type="button"
          tabIndex={-1}
          aria-label={cutawayAbove ? 'Show all floors' : 'Hide floors above active level'}
          title="Floor Cutaway [C]"
          onClick={(e) => {
            blurAfterClick(e);
            onToggleCutaway();
          }}
          className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            cutawayAbove
              ? 'bg-[#d4a36a] border-[#f6b172] text-[#14181f]'
              : 'bg-[#161c24]/92 border-white/12 text-[#f4f1ea] hover:border-[#d4a36a]'
          }`}
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 3L3 8l9 5 9-5-9-5z" strokeDasharray={cutawayAbove ? '2.5 2.5' : undefined} />
            <path d="M3 13l9 5 9-5M3 17.5l9 4.5 9-4.5" />
          </svg>
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label={walkMode ? 'Switch to Orbit camera' : 'Switch to Walkthrough view'}
          title="Walkthrough Camera [V]"
          onClick={(e) => {
            blurAfterClick(e);
            onToggleWalkMode();
          }}
          className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            walkMode
              ? 'bg-[#d4a36a] border-[#f6b172] text-[#14181f]'
              : 'bg-[#161c24]/92 border-white/12 text-[#f4f1ea] hover:border-[#d4a36a]'
          }`}
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="5" r="2" />
            <path d="M10 21l2-6 3 2v4M8 14l4-4 4 3M12 10V7" />
          </svg>
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label={`Switch lighting (${
            autoCycleSky
              ? 'Auto Day/Night'
              : lightingPreset === 'morning'
                ? 'Daylight'
                : lightingPreset === 'golden'
                  ? 'Golden Hour'
                  : 'Evening'
          })`}
          title={autoCycleSky ? 'Sky: Auto Day/Night Cycle [L]' : 'Cycle Sky Lighting [L]'}
          onClick={(e) => {
            blurAfterClick(e);
            onToggleLighting();
          }}
          className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            autoCycleSky
              ? 'bg-[#1b312d] border-[#34d399] text-[#86efac]'
              : lightingPreset === 'evening'
                ? 'bg-[#273449] border-[#7dd3fc] text-[#bae6fd]'
                : lightingPreset === 'golden'
                  ? 'bg-[#36281c] border-[#d4a36a] text-[#fde68a]'
                  : 'bg-[#161c24]/92 border-white/12 text-[#f4f1ea] hover:border-[#d4a36a]'
          }`}
        >
          {lightingPreset === 'evening' ? (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          )}
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label="Center camera on lot"
          title="Focus Lot [F]"
          onClick={(e) => {
            blurAfterClick(e);
            onFocusLot();
          }}
          className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#161c24]/92 border border-white/12 text-[#f4f1ea] hover:border-[#d4a36a] flex items-center justify-center transition-colors cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 9V5a2 2 0 012-2h4M15 3h4a2 2 0 012 2v4M21 15v4a2 2 0 01-2 2h-4M9 21H5a2 2 0 01-2-2v-4" />
            <circle cx="12" cy="12" r="2.5" />
          </svg>
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title="Mute Audio [M]"
          onClick={(e) => {
            blurAfterClick(e);
            onToggleMute();
          }}
          className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#161c24]/92 border border-white/12 text-[#f4f1ea] hover:border-[#d4a36a] flex items-center justify-center transition-colors cursor-pointer"
        >
          {muted ? (
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#f87171]" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M22 9l-6 6M16 9l6 6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />
            </svg>
          )}
        </button>

        {onOpenPhotoMode && screenState === 'playing' && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Open Photo Mode"
            title="Photo Mode (Free Camera Snapshot)"
            onClick={(e) => {
              blurAfterClick(e);
              onOpenPhotoMode();
            }}
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#161c24]/92 border border-white/12 text-[#f4f1ea] hover:border-[#d4a36a] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
        )}

        {onOpenSettings && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Open Settings"
            title="Game Settings"
            onClick={(e) => {
              blurAfterClick(e);
              onOpenSettings();
            }}
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#161c24]/92 border border-white/12 text-[#f4f1ea] hover:border-[#d4a36a] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          aria-label="Cloud saves"
          title="Cloud Saves"
          onClick={(e) => {
            blurAfterClick(e);
            onOpenCloudSaves();
          }}
          className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            cloudSignedIn
              ? 'bg-[#161c24]/92 border-[#34d399]/45 text-[#86efac] hover:border-[#d4a36a]'
              : 'bg-[#161c24]/92 border-white/12 text-[#f4f1ea] hover:border-[#d4a36a]'
          }`}
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M17.5 19H7a4.5 4.5 0 01-.5-8.97A5.5 5.5 0 0117.3 8.6a4 4 0 01.2 10.4z" />
          </svg>
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label="Pause game"
          title="Pause [P / Esc]"
          onClick={(e) => {
            blurAfterClick(e);
            onPauseGame();
          }}
          className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#161c24]/92 border border-white/12 text-[#f4f1ea] hover:border-[#d4a36a] flex items-center justify-center transition-colors cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 5v14M15 5v14" />
          </svg>
        </button>
      </div>
    </div>
  );
};
