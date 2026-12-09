import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Smartphone, X, Share, PlusSquare, Download } from 'lucide-react';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 font-medium text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuideModal(true)}
        className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-800 bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
      >
        <Smartphone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span>{isIOS ? 'Install on iOS' : 'Install App'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#111827] border border-slate-800 p-6 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <h3 id="pwa-install-title" className="text-base font-semibold text-white">
                  {isIOS ? 'Install on iPhone or iPad' : 'Install MemeForge Studio'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install guide"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                  <Share className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                  <p>
                    <span className="font-semibold text-white">Step 1:</span> Tap the Share button in Safari&apos;s toolbar.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                  <PlusSquare className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <p>
                    <span className="font-semibold text-white">Step 2:</span> Scroll down and tap Add to Home Screen.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
                <p>
                  Open your browser menu (⋮ or install icon in the address bar) and select{' '}
                  <strong className="text-white">Install App</strong> or{' '}
                  <strong className="text-white">Add to Home Screen</strong>.
                </p>
                <p className="text-slate-400">
                  Once installed, MemeForge runs in standalone mode with offline asset caching.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full min-h-[40px] py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};
