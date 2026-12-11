import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import type { SandboxPlacement } from '../../game/constructionRules';

export const ONBOARDED_STORAGE_KEY = 'tm_onboarded_v1';

export interface OnboardingStepInfo {
  index: number;
  total: number;
  title: string;
  hint: string;
  completed: boolean;
}

export function isOnboardedSaved(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(ONBOARDED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markOnboardedSaved(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ONBOARDED_STORAGE_KEY, '1');
    }
  } catch {
    // Ignore storage quota / private mode
  }
}

export function evaluateOnboardingStep(
  placements: readonly SandboxPlacement[],
  inspectedOnce: boolean,
): OnboardingStepInfo {
  const hasSlab = placements.some(
    (p) =>
      p.partType === 'foundation_slab' ||
      p.partType === 'porch_footing' ||
      p.partType === 'garage_slab',
  );
  const hasWall = placements.some(
    (p) =>
      p.partType === 'stud_wall' ||
      p.partType === 'window_frame' ||
      p.partType === 'door_frame' ||
      p.partType === 'interior_wall',
  );
  const hasOpening = placements.some(
    (p) =>
      p.partType === 'window_unit' ||
      p.partType === 'door_unit' ||
      p.partType === 'garage_door',
  );
  const hasFinish = placements.some(
    (p) =>
      p.partType === 'wall_cladding' ||
      p.partType === 'roof_shingles' ||
      p.partType === 'skylight_roof' ||
      (p.partType as string) === 'metal_roof',
  );
  const hasVillage = placements.some(
    (p) =>
      p.partType === 'cobble_street' ||
      p.partType === 'market_stall' ||
      p.partType === 'bakery_cafe' ||
      p.partType === 'plaza_fountain',
  );

  if (!hasSlab) {
    return {
      index: 1,
      total: 6,
      title: 'Pour Your First Foundation',
      hint: 'Click on the Center Home Pad with Foundation Slab selected to anchor your build.',
      completed: false,
    };
  }
  if (!hasWall) {
    return {
      index: 2,
      total: 6,
      title: 'Frame Exterior Walls',
      hint: 'Switch to Phase 2 (Framing) and place Stud Walls along the slab edges (press R to rotate).',
      completed: false,
    };
  }
  if (!hasOpening) {
    return {
      index: 3,
      total: 6,
      title: 'Fit Windows & Doors',
      hint: 'In Phase 3, click any Stud Wall to auto-cut a Door Unit or Window Unit right into place.',
      completed: false,
    };
  }
  if (!hasFinish) {
    return {
      index: 4,
      total: 6,
      title: 'Close In Cladding & Roof',
      hint: 'Add Wall Cladding or Roof Shingles in Phase 3 to seal an enclosed room for comfort income.',
      completed: false,
    };
  }
  if (!hasVillage) {
    return {
      index: 5,
      total: 6,
      title: 'Invite Villagers & Commerce',
      hint: 'Open Phase 9 (Village & Civic) and place a Cobble Street or Market Stall near homes.',
      completed: false,
    };
  }
  if (!inspectedOnce) {
    return {
      index: 6,
      total: 6,
      title: 'Inspect & Tour Your Village',
      hint: 'Click Inspect Build in the top bar for a structural grade, or toggle Walk Mode [V].',
      completed: false,
    };
  }
  return {
    index: 6,
    total: 6,
    title: 'Site Certified!',
    hint: 'You know the ropes — keep expanding toward the Grand Village Charter!',
    completed: true,
  };
}

interface OnboardingOverlayProps {
  visible: boolean;
  placements: readonly SandboxPlacement[];
  inspectedOnce: boolean;
}

export const OnboardingOverlay: React.FC<OnboardingOverlayProps> = ({
  visible,
  placements,
  inspectedOnce,
}) => {
  const [dismissed, setDismissed] = useState<boolean>(() => isOnboardedSaved());
  const step = evaluateOnboardingStep(placements, inspectedOnce);

  useEffect(() => {
    if (step.completed && !dismissed) {
      markOnboardedSaved();
      const timer = window.setTimeout(() => setDismissed(true), 4200);
      return () => window.clearTimeout(timer);
    }
  }, [step.completed, dismissed]);

  if (!visible || dismissed) return null;

  const handleDismiss = () => {
    markOnboardedSaved();
    setDismissed(true);
  };

  return (
    <aside
      aria-label="Builder guide"
      className="fixed top-20 right-4 z-20 pointer-events-auto w-72 bg-[#161c24]/95 border border-[#d4a36a]/55 rounded-xl p-3 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#d4a36a]">
          {step.completed ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-[#d4a36a]" />
          )}
          <span>
            Builder Guide · {step.index}/{step.total}
          </span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Skip tutorial"
          className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-[#9aa3ad] hover:text-white hover:bg-white/10 flex items-center gap-0.5 cursor-pointer"
        >
          <span>Skip</span>
          <X className="w-3 h-3" />
        </button>
      </div>
      <div className="text-xs font-bold text-white mt-1">{step.title}</div>
      <p className="text-[11px] text-[#cbd5e1] mt-1 leading-relaxed">{step.hint}</p>
      <div className="mt-2 h-1 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-[#d4a36a] transition-[width] duration-200"
          style={{ width: `${Math.round((step.index / step.total) * 100)}%` }}
        />
      </div>
    </aside>
  );
};
