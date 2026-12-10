"use client";
import { useState, useSyncExternalStore } from "react";
import { AGE_CONFIRMED_NAME, MIN_AGE } from "@/lib/company";

function readConfirmed() {
  return document.cookie.split("; ").some((c) => c.startsWith(`${AGE_CONFIRMED_NAME}=`));
}

// document.cookie has no change event; the value only changes through this component.
const subscribe = () => () => {};

/**
 * Entry age check: blocks the whole site until the visitor confirms they are MIN_AGE or older.
 * Re-asked after 30 days. Declining keeps the site blocked.
 */
export function AgeGate() {
  // Server render and hydration assume confirmation, so the gate only appears on the client.
  const confirmedCookie = useSyncExternalStore(subscribe, readConfirmed, () => true);
  const [confirmed, setConfirmed] = useState(false);
  const [declined, setDeclined] = useState(false);

  if (confirmedCookie || confirmed) return null;

  function confirm() {
    const thirtyDays = 60 * 60 * 24 * 30;
    document.cookie = `${AGE_CONFIRMED_NAME}=1; Max-Age=${thirtyDays}; Path=/; SameSite=Lax`;
    setConfirmed(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md px-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-amber-500/30 bg-zinc-900 p-6 sm:p-8 text-center shadow-[0_0_60px_-15px_rgba(245,158,11,0.6)]">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-amber-500 text-2xl font-black text-amber-400">
          {MIN_AGE}+
        </div>
        <h2 id="age-gate-title" className="text-xl font-bold mb-2">Are you {MIN_AGE} or older?</h2>
        {declined ? (
          <p className="text-sm text-zinc-400">
            Sorry, IRONMAX is only available to people aged {MIN_AGE} and over. You cannot use this site.
          </p>
        ) : (
          <>
            <p className="text-sm text-zinc-400 mb-6">
              IRONMAX is a social casino for entertainment only. You must be at least {MIN_AGE} years old
              to enter. Points have no cash value and can never be exchanged for money.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={confirm} autoFocus
                className="rounded-full bg-gradient-to-b from-amber-400 to-amber-600 px-6 py-3 font-bold text-zinc-950 hover:brightness-110">
                Yes, I am {MIN_AGE} or older
              </button>
              <button onClick={() => setDeclined(true)}
                className="rounded-full border border-zinc-600 px-6 py-3 font-medium text-zinc-300 hover:border-zinc-400">
                No, I am under {MIN_AGE}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
