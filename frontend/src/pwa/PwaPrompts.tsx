import { CircleCheck, MonitorDown, RefreshCw, X } from "lucide-react";
import { Button } from "../components/ui/button";

type PwaPromptsProps = {
  /** True when the browser has offered an install prompt we can trigger. */
  canInstall: boolean;
  onInstall: () => void;
  onDismissInstall: () => void;
  /** True when a new service worker is waiting to take over. */
  needRefresh: boolean;
  onRefresh: () => void;
  onDismissRefresh: () => void;
  /** True right after the first install of the service worker finishes precaching. */
  offlineReady: boolean;
  onDismissOfflineReady: () => void;
};

function DismissButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="-mr-1 -mt-1 rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
    >
      <X size={16} />
    </button>
  );
}

/**
 * The install / update / offline-ready notices, bottom-right and out of the way of the
 * charts. Presentational only so it can be rendered in tests without a service worker.
 */
export function PwaPrompts({
  canInstall,
  onInstall,
  onDismissInstall,
  needRefresh,
  onRefresh,
  onDismissRefresh,
  offlineReady,
  onDismissOfflineReady,
}: PwaPromptsProps) {
  if (!canInstall && !needRefresh && !offlineReady) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-end gap-2 p-4 sm:inset-x-auto sm:right-0">
      {needRefresh ? (
        <section
          role="status"
          aria-label="Update available"
          className="pointer-events-auto w-full max-w-sm rounded-lg border border-slate-200 bg-white p-4 shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <RefreshCw className="mt-0.5 shrink-0 text-teal-700" size={18} />
              <div>
                <p className="text-sm font-semibold text-slate-950">Update available</p>
                <p className="mt-1 text-sm text-slate-500">
                  Reloading swaps in the new version. Save any recording you are still holding in
                  memory first.
                </p>
              </div>
            </div>
            <DismissButton label="Dismiss update notice" onClick={onDismissRefresh} />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={onDismissRefresh}>
              Later
            </Button>
            <Button size="sm" variant="primary" onClick={onRefresh}>
              Reload
            </Button>
          </div>
        </section>
      ) : null}

      {offlineReady ? (
        <section
          role="status"
          aria-label="Ready to work offline"
          className="pointer-events-auto flex w-full max-w-sm items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-lg"
        >
          <div className="flex items-start gap-3">
            <CircleCheck className="mt-0.5 shrink-0 text-teal-700" size={18} />
            <p className="text-sm text-slate-700">
              Ready to work offline — NIRSer runs without a network connection.
            </p>
          </div>
          <DismissButton label="Dismiss offline notice" onClick={onDismissOfflineReady} />
        </section>
      ) : null}

      {canInstall ? (
        <section
          role="status"
          aria-label="Install NIRSer Web"
          className="pointer-events-auto flex items-center gap-1 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2 shadow-lg"
        >
          <Button size="sm" variant="ghost" className="rounded-full" onClick={onInstall}>
            <MonitorDown size={16} /> Install app
          </Button>
          <DismissButton label="Dismiss install prompt" onClick={onDismissInstall} />
        </section>
      ) : null}
    </div>
  );
}
