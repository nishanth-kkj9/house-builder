import React, { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'title' | 'menu' }> = ({
  variant = 'title',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const baseClass =
    variant === 'menu'
      ? 'w-full py-2.5 px-4 rounded-lg bg-[#1e2631] hover:bg-[#283342] text-[#7dd3fc] font-semibold text-sm border border-[#38bdf8]/30 transition-colors flex items-center justify-center gap-2 cursor-pointer'
      : 'px-4 py-3.5 rounded-lg bg-[#161c24]/92 hover:bg-[#1f2833] text-[#7dd3fc] font-display font-semibold text-sm tracking-tight shadow-lg border border-[#38bdf8]/30 transition-all whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer';

  if (isInstallable) {
    return (
      <button type="button" onClick={() => void install()} className={baseClass}>
        <Download className="w-4 h-4" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button type="button" onClick={() => setShowIOSGuide(true)} className={baseClass}>
          <Smartphone className="w-4 h-4" />
          Install on iOS
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-40 pointer-events-auto flex items-center justify-center bg-black/65 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#161c24] border border-white/15 p-6 shadow-2xl text-left">
              <h3 className="font-display text-lg font-bold text-white">Install Timber &amp; Mortar</h3>
              <p className="mt-2 text-sm text-[#cbd5e1] leading-relaxed">
                1. Tap the <strong>Share</strong> icon in the Safari toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full py-2 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] text-sm font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-3 z-40 pointer-events-none flex items-center gap-2 rounded-lg bg-[#92400e]/95 border border-[#fbbf24]/45 px-3 py-1.5 text-xs font-semibold text-[#fef3c7] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5" />
      Offline Mode — Local saves available
    </div>
  );
};
