import React, { useEffect } from 'react';
import { Camera, Download, Sparkles, X } from 'lucide-react';

interface PhotoModeOverlayProps {
  open: boolean;
  fov: number;
  dofEnabled: boolean;
  seasonLabel: string;
  onChangeFov: (fov: number) => void;
  onToggleDof: () => void;
  onCycleLighting: () => void;
  onCaptureSnapshot: () => void;
  onClose: () => void;
}

export const PhotoModeOverlay: React.FC<PhotoModeOverlayProps> = ({
  open,
  fov,
  dofEnabled,
  seasonLabel,
  onChangeFov,
  onToggleDof,
  onCycleLighting,
  onCaptureSnapshot,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="region"
      aria-label="Photo Mode Controls"
      className="fixed inset-x-0 bottom-5 z-30 pointer-events-none flex justify-center px-4"
    >
      <div className="pointer-events-auto bg-[#12171f]/95 border border-white/15 rounded-2xl px-4 py-3 shadow-2xl flex flex-wrap items-center gap-3 sm:gap-4 max-w-2xl">
        <div className="flex items-center gap-2 pr-2 border-r border-white/10">
          <Camera className="w-4 h-4 text-[#d4a36a]" />
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-white">
              Photo Mode
            </div>
            <div className="text-[10px] text-[#9aa3ad]">{seasonLabel}</div>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#cbd5e1]">
          <span>FOV</span>
          <input
            type="range"
            min={30}
            max={85}
            step={1}
            value={fov}
            onChange={(e) => onChangeFov(Number(e.target.value))}
            className="w-24 accent-[#d4a36a] cursor-pointer"
          />
          <span className="font-mono-num tabular-nums w-8 text-white">{fov}°</span>
        </label>

        <button
          type="button"
          onClick={onToggleDof}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
            dofEnabled
              ? 'bg-[#d4a36a] border-[#f6b172] text-[#14181f]'
              : 'bg-[#1b232e] border-white/12 text-[#cbd5e1] hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          DOF {dofEnabled ? 'On' : 'Off'}
        </button>

        <button
          type="button"
          onClick={onCycleLighting}
          className="px-3 py-1.5 rounded-lg bg-[#1b232e] hover:bg-[#253040] border border-white/12 text-xs font-semibold text-[#e2ded5] cursor-pointer"
        >
          Cycle Sky
        </button>

        <button
          type="button"
          onClick={onCaptureSnapshot}
          className="px-3.5 py-1.5 rounded-lg bg-[#34d399] hover:bg-[#4ade80] text-[#0d1f16] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Capture PNG
        </button>

        <button
          type="button"
          aria-label="Exit Photo Mode"
          onClick={onClose}
          className="px-2.5 py-1.5 rounded-lg bg-[#232b36] hover:bg-[#2f3947] text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          Exit
        </button>
      </div>
    </div>
  );
};
