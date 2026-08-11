import { useEffect } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { PwaPrompts } from "./PwaPrompts";
import { useInstallPrompt } from "./useInstallPrompt";

/** How long the one-off "ready to work offline" confirmation stays up. */
const OFFLINE_READY_TIMEOUT_MS = 6000;

/**
 * Registers the service worker and renders the install / update notices. Mounted next to
 * <App /> rather than inside it so the app tree stays free of PWA plumbing.
 */
export function PwaStatus() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  const { canInstall, install, dismiss } = useInstallPrompt();

  useEffect(() => {
    if (!offlineReady) return;
    const timer = window.setTimeout(() => setOfflineReady(false), OFFLINE_READY_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [offlineReady, setOfflineReady]);

  return (
    <PwaPrompts
      canInstall={canInstall}
      onInstall={() => void install()}
      onDismissInstall={dismiss}
      needRefresh={needRefresh}
      // `true` tells the waiting worker to activate and reloads the page onto it.
      onRefresh={() => void updateServiceWorker(true)}
      onDismissRefresh={() => setNeedRefresh(false)}
      offlineReady={offlineReady}
      onDismissOfflineReady={() => setOfflineReady(false)}
    />
  );
}
