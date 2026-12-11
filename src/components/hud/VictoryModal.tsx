import React from 'react';
import type { GameScreenState, InspectionReport } from '../../game/constructionRules';
import type { VillageSimulationStats } from '../../game/villageGameplay';

interface VictoryModalProps {
  screenState: GameScreenState;
  inspectionReport: InspectionReport | null;
  charterVictoryOpen: boolean;
  villageStats: VillageSimulationStats;
  onTourHouse: () => void;
  onStartCareer: () => void;
  onContinueEndless: () => void;
  onDismissCharterVictory: () => void;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.blur();
};

export const VictoryModal: React.FC<VictoryModalProps> = ({
  screenState,
  inspectionReport,
  charterVictoryOpen,
  villageStats,
  onTourHouse,
  onStartCareer,
  onContinueEndless,
  onDismissCharterVictory,
}) => {
  return (
    <>
      {screenState === 'gameover' && inspectionReport && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-title"
          className="fixed inset-0 z-20 pointer-events-auto bg-[#0d1117]/68 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-[#161c24] border border-[#d4a36a]/45 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold tracking-wider uppercase text-[#86efac]">
                  Custom Architecture Inspection
                </div>
                <h2 id="victory-title" className="font-display text-2xl font-bold text-white mt-1">
                  Certificate of Occupancy
                </h2>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#d4a36a] text-[#14181f] font-display font-bold text-xl flex items-center justify-center shrink-0">
                {inspectionReport.grade}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 bg-[#1d242e] px-4 py-3.5 rounded-xl border border-white/8">
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Houses · Civic</div>
                <div className="font-mono-num text-base font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  {inspectionReport.houseCount} · {inspectionReport.civicCount}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Floor Area</div>
                <div className="font-mono-num text-base font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  {inspectionReport.footprintSqFt.toLocaleString()} sq ft
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Parts · Height</div>
                <div className="font-mono-num text-base font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  {inspectionReport.partsBuilt} · {inspectionReport.stories}F
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Time</div>
                <div className="font-mono-num text-base font-semibold text-[#86efac] mt-0.5 tabular-nums whitespace-nowrap">
                  {formatDuration(inspectionReport.elapsedSeconds)}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs text-[#cbd5e1]">
              <div className="flex justify-between">
                <span>Structural Foundation &amp; Framing</span>
                <span className="font-mono-num text-white tabular-nums">{inspectionReport.structuralScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Weatherproofing &amp; Roof Envelope</span>
                <span className="font-mono-num text-white tabular-nums">{inspectionReport.weatherproofScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Village Life, Yards &amp; Pets ({inspectionReport.decorCount})</span>
                <span className="font-mono-num text-white tabular-nums">{inspectionReport.livabilityScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Craftsmanship &amp; Build Efficiency</span>
                <span className="font-mono-num text-white tabular-nums">{inspectionReport.craftsmanshipScore}%</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onTourHouse();
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-white font-semibold text-sm border border-white/12 transition-colors cursor-pointer whitespace-nowrap"
              >
                Walk Village
              </button>
              <button
                type="button"
                data-start="true"
                onClick={(e) => {
                  blurAfterClick(e);
                  onStartCareer();
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#d97724] hover:bg-[#e38433] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                New Village
              </button>
            </div>
          </div>
        </div>
      )}

      {screenState === 'playing' && charterVictoryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="charter-victory-title"
          className="fixed inset-0 z-30 pointer-events-auto bg-[#0d1117]/72 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-[#161c24] border border-[#d4a36a]/60 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold tracking-wider uppercase text-[#86efac]">
                  All 8 Mayor Contracts Complete
                </div>
                <h2 id="charter-victory-title" className="font-display text-2xl font-bold text-white mt-1">
                  Grand Village Charter Awarded
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close Charter Celebration"
                onClick={(e) => {
                  blurAfterClick(e);
                  onDismissCharterVictory();
                }}
                className="px-2.5 py-1 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-xs font-semibold text-[#cbd5e1] cursor-pointer"
              >
                ×
              </button>
            </div>

            <p className="mt-2 text-xs text-[#cbd5e1]">
              Your settlement has grown into a thriving multi-district town across Timber &amp; Mortar.
            </p>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-[#1d242e] p-3.5 rounded-xl border border-white/8">
              <div>
                <div className="text-[10.5px] text-[#9aa3ad] uppercase">Rank</div>
                <div className="font-mono-num text-sm font-semibold text-[#fde68a] mt-0.5">
                  {villageStats.rank.title}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-[#9aa3ad] uppercase">Population</div>
                <div className="font-mono-num text-sm font-semibold text-white mt-0.5 tabular-nums">
                  {villageStats.population} Folk
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-[#9aa3ad] uppercase">Happiness</div>
                <div className="font-mono-num text-sm font-semibold text-[#86efac] mt-0.5 tabular-nums">
                  {villageStats.happiness}%
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-[#9aa3ad] uppercase">Net Income</div>
                <div className="font-mono-num text-sm font-semibold text-[#a3e635] mt-0.5 tabular-nums">
                  +${villageStats.incomePerCycle.toLocaleString()}/8s
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onContinueEndless();
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#d97724] hover:bg-[#e38433] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Continue Endless Mode
              </button>
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onDismissCharterVictory();
                  onTourHouse();
                }}
                className="py-2.5 px-4 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-white font-semibold text-sm border border-white/12 transition-colors cursor-pointer whitespace-nowrap"
              >
                Walk Village
              </button>
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onStartCareer();
                }}
                className="py-2.5 px-4 rounded-lg bg-[#181f29] hover:bg-[#232c3a] text-[#cbd5e1] font-semibold text-sm border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                New Career
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
