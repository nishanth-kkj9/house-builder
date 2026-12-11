import React, { useEffect, useState } from 'react';
import { RotateCcw, Sliders, X } from 'lucide-react';
import {
  DEFAULT_KEYMAP,
  DEFAULT_SETTINGS,
  type GameSettings,
  type QualityPreset,
  type SeasonLockMode,
} from '../../state/settings';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onClose: () => void;
}

const KEY_ACTION_LABELS: Record<string, string> = {
  rotate: 'Rotate Part',
  move: 'Move Tool',
  demolish: 'Demolish Tool',
  undo: 'Undo Action',
  cutaway: 'Floor Cutaway',
  walk: 'Walkthrough Mode',
  lighting: 'Cycle Lighting',
  focus: 'Focus Camera',
  mute: 'Mute Audio',
  dock: 'Toggle Build Dock',
  pause: 'Pause Menu',
};

function formatKeyCode(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return code;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const [rebindingAction, setRebindingAction] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !rebindingAction) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setRebindingAction(null);
        return;
      }
      onUpdateSettings({
        keymap: {
          ...settings.keymap,
          [rebindingAction]: e.code,
        },
      });
      setRebindingAction(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, rebindingAction, settings.keymap, onUpdateSettings]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-40 pointer-events-auto bg-[#0d1117]/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#161c24] border border-white/15 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#d4a36a]" />
            <h2 id="settings-modal-title" className="font-display text-lg font-bold text-white">
              Game Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="px-2.5 py-1 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Done
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          {/* Audio */}
          <section className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#d4a36a]">
              Audio Mixer
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { key: 'master', label: 'Master Volume' },
                  { key: 'music', label: 'Music Loop' },
                  { key: 'sfx', label: 'Construction SFX' },
                  { key: 'ambience', label: 'Nature & Rain' },
                ] as const
              ).map(({ key, label }) => (
                <label
                  key={key}
                  className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between gap-3"
                >
                  <span className="text-[#e2ded5] font-medium">{label}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(settings[key] * 100)}
                      onChange={(e) => onUpdateSettings({ [key]: Number(e.target.value) / 100 })}
                      className="w-24 accent-[#d4a36a] cursor-pointer"
                    />
                    <span className="font-mono-num tabular-nums w-9 text-right text-[#cbd5e1]">
                      {Math.round(settings[key] * 100)}%
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Graphics */}
          <section className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#d4a36a]">
              Graphics &amp; Camera
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex flex-col gap-1">
                <span className="text-[#9aa3ad] text-[10.5px]">Quality Preset</span>
                <select
                  value={settings.quality}
                  onChange={(e) => onUpdateSettings({ quality: e.target.value as QualityPreset })}
                  className="bg-[#11161d] border border-white/12 rounded px-2 py-1 text-white"
                >
                  <option value="auto">Auto (Bloom + SMAA)</option>
                  <option value="high">High (Bloom + SMAA)</option>
                  <option value="low">Low (Direct Render)</option>
                </select>
              </label>
              <label className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex flex-col gap-1">
                <span className="text-[#9aa3ad] text-[10.5px]">Camera FOV ({settings.fov}°)</span>
                <input
                  type="range"
                  min={30}
                  max={85}
                  value={settings.fov}
                  onChange={(e) => onUpdateSettings({ fov: Number(e.target.value) })}
                  className="accent-[#d4a36a] cursor-pointer mt-1"
                />
              </label>
              <label className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-[#e2ded5] font-medium">Post-FX Shading</span>
                <input
                  type="checkbox"
                  checked={settings.ambientOcclusion}
                  onChange={(e) => onUpdateSettings({ ambientOcclusion: e.target.checked })}
                  className="accent-[#d4a36a] w-4 h-4"
                />
              </label>
            </div>
          </section>

          {/* Gameplay */}
          <section className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#d4a36a]">
              Gameplay &amp; Seasons
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between gap-2 cursor-pointer">
                <div>
                  <div className="text-[#e2ded5] font-medium">Sandbox Events &amp; Fires</div>
                  <div className="text-[10px] text-[#9aa3ad]">Allow dispatches &amp; storms in Sandbox</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.allowEventsInSandbox}
                  onChange={(e) => onUpdateSettings({ allowEventsInSandbox: e.target.checked })}
                  className="accent-[#d4a36a] w-4 h-4"
                />
              </label>
              <label className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-[#e2ded5] font-medium">Season Cycle</span>
                <select
                  value={settings.seasonLock}
                  onChange={(e) => onUpdateSettings({ seasonLock: e.target.value as SeasonLockMode })}
                  className="bg-[#11161d] border border-white/12 rounded px-2 py-1 text-white"
                >
                  <option value="cycle">12-Day Cycle</option>
                  <option value="spring">Spring Bloom</option>
                  <option value="summer">High Summer</option>
                  <option value="autumn">Golden Autumn</option>
                  <option value="winter">Crisp Winter</option>
                </select>
              </label>
            </div>
          </section>

          {/* Accessibility */}
          <section className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#d4a36a]">
              Accessibility
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-[#e2ded5] font-medium">Reduced Motion</span>
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) => onUpdateSettings({ reducedMotion: e.target.checked })}
                  className="accent-[#d4a36a] w-4 h-4"
                />
              </label>
              <label className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-[#e2ded5] font-medium">Colorblind Ghosts</span>
                <input
                  type="checkbox"
                  checked={settings.colorblindGhosts}
                  onChange={(e) => onUpdateSettings({ colorblindGhosts: e.target.checked })}
                  className="accent-[#38bdf8] w-4 h-4"
                />
              </label>
              <label className="bg-[#1b222c] border border-white/10 rounded-lg px-3 py-2 flex flex-col gap-1">
                <span className="text-[#9aa3ad] text-[10.5px]">
                  UI Scale ({Math.round(settings.uiScale * 100)}%)
                </span>
                <input
                  type="range"
                  min={85}
                  max={125}
                  step={5}
                  value={Math.round(settings.uiScale * 100)}
                  onChange={(e) => onUpdateSettings({ uiScale: Number(e.target.value) / 100 })}
                  className="accent-[#d4a36a] cursor-pointer"
                />
              </label>
            </div>
          </section>

          {/* Controls / Keymap */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#d4a36a]">
                Keyboard Controls
              </h3>
              <button
                type="button"
                onClick={() => onUpdateSettings({ keymap: { ...DEFAULT_KEYMAP } })}
                className="text-[10.5px] text-[#7dd3fc] hover:underline cursor-pointer"
              >
                Reset Keymap
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.keys(DEFAULT_KEYMAP).map((action) => {
                const isListening = rebindingAction === action;
                const code = settings.keymap[action] ?? DEFAULT_KEYMAP[action];
                return (
                  <button
                    key={action}
                    type="button"
                    onClick={() => setRebindingAction(isListening ? null : action)}
                    className={`px-2.5 py-2 rounded-lg border flex items-center justify-between text-left cursor-pointer ${
                      isListening
                        ? 'bg-[#2a2216] border-[#d4a36a] text-[#fde68a]'
                        : 'bg-[#1b222c] border-white/10 text-[#cbd5e1] hover:border-white/25'
                    }`}
                  >
                    <span className="truncate">{KEY_ACTION_LABELS[action] ?? action}</span>
                    <span className="font-mono-num font-bold px-1.5 py-0.5 rounded bg-[#11161d] text-white shrink-0">
                      {isListening ? 'Press Key…' : formatKeyCode(code)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="px-5 py-3 border-t border-white/10 bg-[#12171f] flex items-center justify-between">
          <button
            type="button"
            onClick={() => onUpdateSettings({ ...DEFAULT_SETTINGS, keymap: { ...DEFAULT_KEYMAP } })}
            className="px-3 py-1.5 rounded-lg bg-[#1d242e] hover:bg-[#27313f] text-xs font-semibold text-[#cbd5e1] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-xs font-bold text-[#14181f] cursor-pointer"
          >
            Apply &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
