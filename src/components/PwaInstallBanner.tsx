'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __roomandjobDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export const PwaInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Register Service Worker for PWA installability
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // 2. Skip if already running as installed standalone app
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const wasDismissed = localStorage.getItem('roomandjob_hide_install_banner') === 'true';
    setDismissed(wasDismissed);

    // 3. Detect iOS Safari (no beforeinstallprompt event on iOS)
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari) {
      setIsIosSafari(true);
    }

    // 4. Listen for native Chrome/Edge/Android install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__roomandjobDeferredInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleInstalled = () => {
      window.__roomandjobDeferredInstallPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    if (window.__roomandjobDeferredInstallPrompt) {
      setDeferredPrompt(window.__roomandjobDeferredInstallPrompt);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        window.__roomandjobDeferredInstallPrompt = null;
      }
      setDeferredPrompt(null);
      return;
    }
    if (isIosSafari) {
      setShowIosGuide((prev) => !prev);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    setShowIosGuide(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('roomandjob_hide_install_banner', 'true');
    }
  };

  if (isInstalled || dismissed || (!deferredPrompt && !isIosSafari)) {
    return null;
  }

  return (
    <div className="fixed bottom-[72px] md:bottom-4 right-3 left-3 sm:left-auto sm:right-5 sm:w-[360px] z-30 animate-in fade-in slide-in-from-bottom-3">
      <div className="bg-white border border-[#CFE0F5] rounded-2xl shadow-xl p-3 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/icon-192.png"
            alt="RoomAndJob App"
            className="w-10 h-10 rounded-xl border border-[#DDE3EA] shrink-0 object-contain bg-white"
          />
          <div className="min-w-0">
            <div className="text-xs font-black text-[#073B70] truncate">
              Install RoomAndJob App
            </div>
            <div className="text-[11px] text-gray-500 truncate">
              Add shortcut for faster 1-tap access
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3 py-1.5 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-black transition flex items-center gap-1 cursor-pointer"
          >
            {isIosSafari ? <Share className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isIosSafari ? 'Add' : 'Install'}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install prompt"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showIosGuide && isIosSafari && (
        <div className="mt-2 p-3 rounded-2xl bg-[#073B70] text-white text-[11px] shadow-lg flex items-start gap-2">
          <Smartphone className="w-4 h-4 text-[#FF8500] shrink-0 mt-0.5" />
          <span>
            Tap the <strong>Share</strong> button in Safari below, then select{' '}
            <strong>&quot;Add to Home Screen&quot;</strong> to create the app shortcut.
          </span>
        </div>
      )}
    </div>
  );
};
