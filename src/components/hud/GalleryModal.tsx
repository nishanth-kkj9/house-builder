import React, { useMemo, useState } from 'react';
import { Check, Compass, Copy, Share2, Upload, X } from 'lucide-react';
import type { ConstructionGameState, SandboxPlacement } from '../../game/constructionRules';
import {
  CURATED_GALLERY_BUILDS,
  buildGalleryItemState,
  decodeShareCode,
  encodeShareCode,
  type CuratedGalleryItem,
} from '../../game/shareCode';

interface GalleryModalProps {
  open: boolean;
  currentPlacements: SandboxPlacement[];
  simSeed: number;
  onLoadBuild: (state: ConstructionGameState, label: string) => void;
  onShareExported?: () => void;
  onShareImported?: () => void;
  onClose: () => void;
}

export const GalleryModal: React.FC<GalleryModalProps> = ({
  open,
  currentPlacements,
  simSeed,
  onLoadBuild,
  onShareExported,
  onShareImported,
  onClose,
}) => {
  const [importInput, setImportInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const currentShareCode = useMemo(
    () => (currentPlacements.length > 0 ? encodeShareCode(currentPlacements, simSeed) : ''),
    [currentPlacements, simSeed],
  );

  if (!open) return null;

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onShareExported?.();
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Fallback: ignore clipboard denial in sandboxed contexts
    }
  };

  const handleLoadCurated = (item: CuratedGalleryItem) => {
    const built = buildGalleryItemState(item);
    onLoadBuild(built.state, `Loaded showcase: ${item.title}`);
    onClose();
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = decodeShareCode(importInput);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    setImportError(null);
    setImportInput('');
    onShareImported?.();
    onLoadBuild(res.state, `Imported shared village (${res.placementCount} parts)!`);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
      className="fixed inset-0 z-30 pointer-events-auto bg-[#0d1117]/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#161c24] border border-white/15 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d4a36a] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              Village Showcase &amp; Share Codes
            </div>
            <h2 id="gallery-title" className="font-display text-xl font-bold text-white mt-0.5">
              Community Gallery &amp; Build Exchange
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="w-9 h-9 rounded-lg bg-[#1e2631] hover:bg-[#2a3545] text-[#cbd5e1] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Share Current Village Code */}
        <div className="mt-4 rounded-xl bg-[#1c232d] border border-white/10 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-[#38bdf8]" />
              Share Your Current Build ({currentPlacements.length} parts)
            </div>
            <button
              type="button"
              disabled={!currentShareCode}
              onClick={() => void copyText(currentShareCode, 'current')}
              className="px-3 py-1.5 rounded-lg bg-[#1e2631] hover:bg-[#283342] disabled:opacity-45 text-xs font-semibold text-[#7dd3fc] border border-[#38bdf8]/30 flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === 'current' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'current' ? 'Copied TM1 Code!' : 'Copy Share Code'}
            </button>
          </div>
          {currentShareCode ? (
            <div className="mt-2 font-mono-num text-[11px] text-[#9aa3ad] bg-[#11161d] rounded px-2.5 py-1.5 truncate border border-white/5">
              {currentShareCode}
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-[#9aa3ad]">
              Place at least one part in the world to generate a shareable TM1 code.
            </p>
          )}
        </div>

        {/* Import Share Code */}
        <form onSubmit={handleImportSubmit} className="mt-3 rounded-xl bg-[#1c232d] border border-white/10 p-3.5">
          <label htmlFor="share-code-input" className="text-xs font-semibold text-white flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5 text-[#34d399]" />
            Import Share Code (TM1:...)
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="share-code-input"
              type="text"
              value={importInput}
              onChange={(e) => {
                setImportInput(e.target.value);
                setImportError(null);
              }}
              placeholder="Paste TM1:... village code here"
              className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#11161d] border border-white/15 text-xs text-white placeholder-[#64748b] focus:outline-none focus:border-[#34d399]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#34d399] hover:bg-[#4ade80] text-[#0d1f16] text-xs font-bold cursor-pointer shrink-0"
            >
              Load Code
            </button>
          </div>
          {importError && <p className="mt-1.5 text-xs text-[#fca5a5]">{importError}</p>}
        </form>

        {/* Curated Showcase Builds */}
        <div className="mt-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#9aa3ad] mb-2">
            Curated Architectural Showcase
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CURATED_GALLERY_BUILDS.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#1c232d] border border-white/10 p-3.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{item.title}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded bg-[#d4a36a]/20 text-[#fde68a]">
                      {item.badge}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#9aa3ad] mt-0.5">{item.district}</div>
                  <p className="mt-1.5 text-xs text-[#cbd5e1]/85 leading-snug">{item.summary}</p>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadCurated(item)}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] text-xs font-semibold cursor-pointer"
                  >
                    Tour &amp; Build
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyText(buildGalleryItemState(item).shareCode, item.id)}
                    className="py-1.5 px-2.5 rounded-lg bg-[#242d3a] hover:bg-[#313e50] text-xs text-[#cbd5e1] cursor-pointer"
                    title="Copy TM1 Share Code"
                  >
                    {copiedId === item.id ? 'Copied' : 'Code'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
