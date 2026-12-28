"use client";

import { WifiOff } from "lucide-react";
import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** Shows when the phone or computer loses internet. Common on highways. */
export function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  if (online) return null;
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 bg-slate-800 px-4 py-2 text-sm font-medium text-white print:hidden"
    >
      <WifiOff className="size-4" aria-hidden /> No internet. You can keep reading; changes will be
      sent when you are back online.
    </div>
  );
}
