import React from 'react';
import { TitleEmblemSvg } from '../PartIcons';
import { PWAInstallButton } from './PwaPrompts';

interface TitleScreenProps {
  hasSavedBuild: boolean;
  cloudSignedIn: boolean;
  cloudProjectsCount: number;
  onStartCareer: () => void;
  onStartSandbox: () => void;
  onContinueSavedGame: () => void;
  onOpenCloudSaves: () => void;
  onOpenGallery?: () => void;
}

const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.blur();
};

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedBuild,
  cloudSignedIn,
  cloudProjectsCount,
  onStartCareer,
  onStartSandbox,
  onContinueSavedGame,
  onOpenCloudSaves,
  onOpenGallery,
}) => {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-6 sm:p-10">
      <div className="max-w-xl pt-2 sm:pt-6 pointer-events-auto">
        <TitleEmblemSvg />

        <p className="mt-3 text-sm sm:text-base font-medium text-[#f4f1ea] bg-[#161c24]/92 px-3.5 py-2.5 rounded-lg border border-white/12 inline-block shadow-lg">
          Grow a living 3D village across six districts. Complete Mayor Contracts, earn real-time rent &amp; market income, and build multi-story homes, town squares, shops, and gardens.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              blurAfterClick(e);
              onStartCareer();
            }}
            className="px-6 py-3.5 rounded-lg bg-[#d97724] hover:bg-[#e38433] active:scale-[0.98] text-white font-display font-semibold text-base tracking-tight shadow-lg border border-[#f6b172]/40 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play Career ($65K)
          </button>
          <button
            type="button"
            onClick={(e) => {
              blurAfterClick(e);
              onStartSandbox();
            }}
            className="px-5 py-3.5 rounded-lg bg-[#161c24]/92 hover:bg-[#1f2833] text-[#f8f6f0] font-display font-semibold text-base tracking-tight shadow-lg border border-white/15 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Free Sandbox ($5M)
          </button>
          {hasSavedBuild && (
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onContinueSavedGame();
              }}
              className="px-5 py-3.5 rounded-lg bg-[#161c24]/92 hover:bg-[#1f2833] text-[#86efac] font-display font-semibold text-base tracking-tight shadow-lg border border-[#34d399]/30 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue Saved
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              blurAfterClick(e);
              onOpenCloudSaves();
            }}
            className="px-5 py-3.5 rounded-lg bg-[#161c24]/92 hover:bg-[#1f2833] text-[#d4a36a] font-display font-semibold text-base tracking-tight shadow-lg border border-white/15 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {cloudSignedIn ? `Cloud Saves (${cloudProjectsCount})` : 'Cloud Saves'}
          </button>
          {onOpenGallery && (
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onOpenGallery();
              }}
              className="px-5 py-3.5 rounded-lg bg-[#161c24]/92 hover:bg-[#1f2833] text-[#fde68a] font-display font-semibold text-base tracking-tight shadow-lg border border-[#d4a36a]/30 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Gallery &amp; Codes
            </button>
          )}
          <PWAInstallButton variant="title" />
        </div>
      </div>

      <div className="w-full flex justify-center pb-1">
        <p className="text-xs sm:text-sm font-medium text-[#f8f6f0] hud-stroke-text tracking-wide text-center">
          Drag Orbit · Scroll Zoom · WASD Pan · R Rotate · G Move · C Cutaway · V Walk · L Sky · [ / ] Floors 1F–8F
        </p>
      </div>
    </div>
  );
};
