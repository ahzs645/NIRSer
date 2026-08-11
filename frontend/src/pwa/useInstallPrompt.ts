import { useCallback, useEffect, useState } from "react";

/**
 * The Chromium-only event fired when the app meets the installability criteria. It is not
 * in lib.dom, so it is typed here.
 */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

/** Remembers a dismissal so the install pill does not reappear on every visit. */
export const INSTALL_DISMISSED_KEY = "nirser.installPromptDismissed";

function wasDismissed() {
  try {
    return window.localStorage.getItem(INSTALL_DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
}

/**
 * Surfaces the browser's install prompt through our own UI. `canInstall` stays false on
 * browsers that never fire `beforeinstallprompt` (Firefox, Safari) and once the app is
 * already installed, so the caller simply renders nothing there.
 */
export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(() => wasDismissed());

  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      // Suppress Chromium's own mini-infobar; we show the pill instead.
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    }
    function onInstalled() {
      setDeferredPrompt(null);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    // A deferred prompt can only be used once; Chromium fires a fresh event if the user
    // declines and later becomes eligible again.
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      window.localStorage.setItem(INSTALL_DISMISSED_KEY, "true");
    } catch {
      // Private-mode storage failures just mean the pill can come back next visit.
    }
  }, []);

  return { canInstall: deferredPrompt !== null && !dismissed, install, dismiss };
}
