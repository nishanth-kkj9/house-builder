import React, { useState } from 'react';
import {
  EXTERIOR_STYLE_OPTIONS,
  MAX_STORY,
  MIN_STORY,
  PLOT_CONFIGS,
  type ExteriorStyleId,
  type PlotFocusId,
  type SandboxPresetId,
  type StoryLevel,
} from '../../game/constructionRules';
import {
  getPlotRequiredRankTitle,
  isPlotUnlockedForMode,
  type GameMode,
} from '../../game/villageGameplay';

const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.blur();
};

export const SiteFloorSection: React.FC<{
  activePlotFocus: PlotFocusId;
  activeStory: StoryLevel;
  rankLevel: number;
  gameMode: GameMode;
  onSelectPlotFocus: (plot: PlotFocusId) => void;
  onSelectStory: (story: StoryLevel) => void;
}> = ({
  activePlotFocus,
  activeStory,
  rankLevel,
  gameMode,
  onSelectPlotFocus,
  onSelectStory,
}) => {
  const [siteSectionOpen, setSiteSectionOpen] = useState(true);
  const plotSummary =
    activePlotFocus === 'all' ? 'All Village' : PLOT_CONFIGS[activePlotFocus].shortLabel;

  return (
    <div className="border-b border-white/10 shrink-0">
      <button
        type="button"
        tabIndex={-1}
        aria-expanded={siteSectionOpen}
        onClick={(e) => {
          blurAfterClick(e);
          setSiteSectionOpen((prev) => !prev);
        }}
        className="w-full px-3.5 py-1.5 bg-[#12171f]/80 hover:bg-[#19202b] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
      >
        <span className="text-[11px] font-semibold tracking-wider uppercase text-[#cbd5e1]">
          Site &amp; Floor
        </span>
        <span className="flex items-center gap-1.5 text-[11px] font-mono-num text-[#9aa3ad] tabular-nums">
          <span>
            {plotSummary} · {activeStory}F
          </span>
          <svg
            viewBox="0 0 20 20"
            className={`w-3.5 h-3.5 transition-transform ${siteSectionOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M5 7.5l5 5 5-5" />
          </svg>
        </span>
      </button>

      {siteSectionOpen && (
        <div className="px-3 pt-1 pb-1.5 space-y-1">
          <div className="flex items-start gap-1.5">
            <span className="w-8 shrink-0 pt-1 text-[10.5px] font-medium text-[#9aa3ad]">Zone</span>
            <div
              aria-label="Village districts"
              className="flex-1 space-y-0.5 bg-[#0f141a] p-0.5 rounded-lg border border-white/8"
            >
              <div className="grid grid-cols-4 gap-0.5">
                {(
                  [
                    { id: 'west', label: 'West' },
                    { id: 'center', label: 'Center' },
                    { id: 'east', label: 'East' },
                    { id: 'all', label: 'All' },
                  ] as const
                ).map((plot) => {
                  const active = activePlotFocus === plot.id;
                  const unlocked =
                    plot.id === 'all' || isPlotUnlockedForMode(plot.id, rankLevel, gameMode);
                  const reqTitle = plot.id === 'all' ? '' : getPlotRequiredRankTitle(plot.id);
                  return (
                    <button
                      key={plot.id}
                      type="button"
                      tabIndex={-1}
                      title={unlocked ? undefined : `Locked — Reach ${reqTitle} rank to build here`}
                      onClick={(e) => {
                        blurAfterClick(e);
                        onSelectPlotFocus(plot.id);
                      }}
                      className={`py-1 px-0.5 rounded text-[10.5px] font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-0.5 cursor-pointer ${
                        active
                          ? 'bg-[#d4a36a] text-[#14181f]'
                          : unlocked
                            ? 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                            : 'text-[#64748b] hover:bg-white/5 hover:text-[#9aa3ad]'
                      }`}
                    >
                      {!unlocked && (
                        <svg viewBox="0 0 16 16" className="w-2.5 h-2.5 shrink-0" fill="currentColor" aria-hidden="true">
                          <path d="M11 7V5a3 3 0 00-6 0v2H4v7h8V7h-1zm-4.5-2a1.5 1.5 0 013 0v2h-3V5z" />
                        </svg>
                      )}
                      <span>{plot.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-3 gap-0.5">
                {(
                  [
                    { id: 'north_west', label: 'Manor NW' },
                    { id: 'town_square', label: 'Town Sq' },
                    { id: 'market_row', label: 'Market' },
                  ] as const
                ).map((plot) => {
                  const active = activePlotFocus === plot.id;
                  const unlocked = isPlotUnlockedForMode(plot.id, rankLevel, gameMode);
                  const reqTitle = getPlotRequiredRankTitle(plot.id);
                  return (
                    <button
                      key={plot.id}
                      type="button"
                      tabIndex={-1}
                      title={unlocked ? undefined : `Locked — Reach ${reqTitle} rank to build here`}
                      onClick={(e) => {
                        blurAfterClick(e);
                        onSelectPlotFocus(plot.id);
                      }}
                      className={`py-1 px-0.5 rounded text-[10.5px] font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-0.5 cursor-pointer ${
                        active
                          ? 'bg-[#d4a36a] text-[#14181f]'
                          : unlocked
                            ? 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                            : 'text-[#64748b] hover:bg-white/5 hover:text-[#9aa3ad]'
                      }`}
                    >
                      {!unlocked && (
                        <svg viewBox="0 0 16 16" className="w-2.5 h-2.5 shrink-0" fill="currentColor" aria-hidden="true">
                          <path d="M11 7V5a3 3 0 00-6 0v2H4v7h8V7h-1zm-4.5-2a1.5 1.5 0 013 0v2h-3V5z" />
                        </svg>
                      )}
                      <span>{plot.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className="w-8 shrink-0 text-[10.5px] font-medium text-[#9aa3ad]"
              title={`Floor ${activeStory}F of ${MAX_STORY}F`}
            >
              Floor
            </span>
            <div className="flex-1 grid grid-cols-6 gap-0.5 bg-[#0f141a] p-0.5 rounded-lg border border-white/8">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Floor down"
                title="Floor Down [[]"
                disabled={activeStory <= MIN_STORY}
                onClick={(e) => {
                  blurAfterClick(e);
                  onSelectStory(activeStory - 1);
                }}
                className="py-1 rounded text-xs font-bold text-[#9aa3ad] hover:text-white hover:bg-white/8 disabled:opacity-35 cursor-pointer"
              >
                −
              </button>
              {[1, 2, 3, activeStory > 4 ? activeStory : 4].map((st) => (
                <button
                  key={st}
                  type="button"
                  tabIndex={-1}
                  title={`Build on ${st}F level ([ / ])`}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onSelectStory(st);
                  }}
                  className={`py-1 rounded text-[11px] font-semibold font-mono-num tabular-nums transition-colors cursor-pointer ${
                    activeStory === st
                      ? 'bg-[#d4a36a] text-[#14181f]'
                      : 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                  }`}
                >
                  {st}F
                </button>
              ))}
              <button
                type="button"
                tabIndex={-1}
                aria-label="Add floor"
                title="Floor Up []]"
                disabled={activeStory >= MAX_STORY}
                onClick={(e) => {
                  blurAfterClick(e);
                  onSelectStory(activeStory + 1);
                }}
                className="py-1 rounded text-xs font-bold text-[#9aa3ad] hover:text-white hover:bg-white/8 disabled:opacity-35 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const PresetsStyleSection: React.FC<{
  selectedStyle: ExteriorStyleId;
  onApplySandboxPreset: (preset: SandboxPresetId) => void;
  onSelectStyle: (style: ExteriorStyleId) => void;
}> = ({ selectedStyle, onApplySandboxPreset, onSelectStyle }) => {
  const [templateSectionOpen, setTemplateSectionOpen] = useState(true);
  const activeStyleOption =
    EXTERIOR_STYLE_OPTIONS.find((opt) => opt.id === selectedStyle) ?? EXTERIOR_STYLE_OPTIONS[0];

  return (
    <div className="border-b border-white/10 shrink-0">
      <button
        type="button"
        tabIndex={-1}
        aria-expanded={templateSectionOpen}
        onClick={(e) => {
          blurAfterClick(e);
          setTemplateSectionOpen((prev) => !prev);
        }}
        className="w-full px-3.5 py-1.5 bg-[#12171f]/80 hover:bg-[#19202b] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
      >
        <span className="text-[11px] font-semibold tracking-wider uppercase text-[#cbd5e1]">
          Starters &amp; Finish
        </span>
        <span className="flex items-center gap-1.5 text-[11px] text-[#9aa3ad]">
          <span
            className="w-2 h-2 rounded-sm border border-black/30"
            style={{ backgroundColor: activeStyleOption.sidingSwatch }}
            aria-hidden="true"
          />
          <span>{activeStyleOption.label}</span>
          <svg
            viewBox="0 0 20 20"
            className={`w-3.5 h-3.5 transition-transform ${templateSectionOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M5 7.5l5 5 5-5" />
          </svg>
        </span>
      </button>

      {templateSectionOpen && (
        <div className="px-3 pt-1 pb-1.5 space-y-1">
          <div className="flex items-start gap-1.5">
            <span className="w-8 shrink-0 pt-1 text-[10.5px] font-medium text-[#9aa3ad]">Preset</span>
            <div className="flex-1 space-y-1">
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('hamlet');
                  }}
                  className="px-1 py-1 rounded bg-[#2a241b] hover:bg-[#3a3022] border border-[#d4a36a]/45 text-[#fde68a] text-[10.5px] font-semibold whitespace-nowrap cursor-pointer"
                >
                  Village
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('market_plaza');
                  }}
                  className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  Plaza
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('empty');
                  }}
                  className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#3f2023] border border-white/8 text-[#fca5a5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('cottage');
                  }}
                  className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  Cottage
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('l_villa');
                  }}
                  className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  2F Villa
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('townhouse');
                  }}
                  className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  3F Town
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('manor');
                  }}
                  className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  Manor
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('farmstead');
                  }}
                  className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  Farm
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  title="Load ~1,000 parts across all 6 districts"
                  onClick={(e) => {
                    blurAfterClick(e);
                    onApplySandboxPreset('stress1000');
                  }}
                  className="px-1 py-1 rounded bg-[#1d2b38] hover:bg-[#273a4c] border border-[#38bdf8]/30 text-[#bae6fd] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                >
                  1K City
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-8 shrink-0 text-[10.5px] font-medium text-[#9aa3ad]">Style</span>
            <div className="flex-1 grid grid-cols-4 gap-1">
              {EXTERIOR_STYLE_OPTIONS.map((opt) => {
                const active = selectedStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      blurAfterClick(e);
                      onSelectStyle(opt.id);
                    }}
                    className={`px-0.5 py-1 rounded border text-[10.5px] font-medium flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#263140] border-[#d4a36a] text-white'
                        : 'bg-[#1b222c] border-white/8 text-[#cbd5e1] hover:border-white/25'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-sm border border-black/30 shrink-0"
                      style={{ backgroundColor: opt.sidingSwatch }}
                      aria-hidden="true"
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
