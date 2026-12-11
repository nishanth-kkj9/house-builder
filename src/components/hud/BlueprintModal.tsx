import React, { useMemo, useState } from 'react';
import {
  BUILTIN_BLUEPRINTS,
  exportSelectionAsSchematic,
  parseSchematicBlueprint,
  type SchematicBlueprintV1,
} from '../../game/blueprint';
import type { SandboxPlacement } from '../../game/constructionRules';

interface BlueprintModalProps {
  open: boolean;
  placements: SandboxPlacement[];
  activeBlueprint: SchematicBlueprintV1 | null;
  onSelectBlueprint: (bp: SchematicBlueprintV1 | null) => void;
  onClose: () => void;
}

export const BlueprintModal: React.FC<BlueprintModalProps> = ({
  open,
  placements,
  activeBlueprint,
  onSelectBlueprint,
  onClose,
}) => {
  const [pasteText, setPasteText] = useState('');
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const exportedJson = useMemo(() => {
    const schematic = exportSelectionAsSchematic(placements, 'Neighborhood Export');
    return schematic ? JSON.stringify(schematic, null, 2) : '';
  }, [placements]);

  if (!open) return null;

  const handleImport = () => {
    const parsed = parseSchematicBlueprint(pasteText);
    if (!parsed) {
      setPasteError('Invalid schematic JSON — paste a valid v1 schematic.');
      return;
    }
    setPasteError(null);
    onSelectBlueprint(parsed);
    onClose();
  };

  const handleCopyExport = async () => {
    if (!exportedJson) return;
    try {
      await navigator.clipboard.writeText(exportedJson);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 1800);
    } catch {
      setPasteText(exportedJson);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="blueprint-modal-title"
      className="fixed inset-0 z-30 pointer-events-auto bg-[#0d1117]/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg max-h-[85vh] flex flex-col bg-[#161c24] border border-white/14 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold tracking-wider uppercase text-[#d4a36a]">
              Blueprints &amp; Schematics
            </div>
            <h2 id="blueprint-modal-title" className="font-display text-xl font-bold text-white">
              Stamp &amp; Share Build Templates
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-xs font-semibold text-white cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#e2ded5]">Starter Schematics</span>
              {activeBlueprint && (
                <button
                  type="button"
                  onClick={() => onSelectBlueprint(null)}
                  className="text-[11px] text-[#fca5a5] hover:underline cursor-pointer"
                >
                  Clear Active Stamp ({activeBlueprint.name})
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {BUILTIN_BLUEPRINTS.map((bp) => {
                const active = activeBlueprint?.name === bp.name;
                return (
                  <button
                    key={bp.name}
                    type="button"
                    onClick={() => {
                      onSelectBlueprint(bp);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#263140] border-[#d4a36a] text-white'
                        : 'bg-[#1b222c] border-white/10 hover:border-[#d4a36a]/60 text-[#e2ded5]'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-snug">{bp.name}</div>
                    <div className="text-[11px] font-mono-num text-[#9aa3ad] mt-1 tabular-nums">
                      {bp.parts.length} parts
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#e2ded5]">
                Export Current Build ({placements.length} parts)
              </span>
              <button
                type="button"
                disabled={!exportedJson}
                onClick={() => void handleCopyExport()}
                className="px-2.5 py-1 rounded bg-[#1f2937] hover:bg-[#2a3648] disabled:opacity-40 text-[11px] font-semibold text-[#bae6fd] cursor-pointer"
              >
                {copiedNotice ? 'Copied JSON!' : 'Copy Schematic JSON'}
              </button>
            </div>
            <p className="text-[11px] text-[#9aa3ad]">
              Tip: Hold <strong className="text-white">Shift + Drag</strong> on the grid to rectangle-fill tiles (or line-draw walls).
            </p>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2">
            <label htmlFor="schematic-import-json" className="block text-xs font-semibold text-[#e2ded5]">
              Import Schematic JSON
            </label>
            <textarea
              id="schematic-import-json"
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder='{"v":1,"name":"My Design","parts":[...]}'
              className="w-full p-2.5 rounded-lg bg-[#0f141a] border border-white/12 focus:border-[#d4a36a] focus:outline-none text-[11px] font-mono text-[#e2ded5]"
            />
            {pasteError && <p className="text-[11px] text-[#fca5a5]">{pasteError}</p>}
            <div className="flex justify-end">
              <button
                type="button"
                disabled={!pasteText.trim()}
                onClick={handleImport}
                className="px-3.5 py-1.5 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] disabled:opacity-40 text-[#14181f] text-xs font-semibold cursor-pointer"
              >
                Arm Schematic Stamp
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
