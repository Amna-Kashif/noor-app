"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useSettings } from "@/client/settings";
import { LocationPicker } from "./LocationPicker";
import { Crescent } from "./ui";

export const OPEN_LOCATION_EVENT = "noor:set-location";
export const openLocationPicker = () => window.dispatchEvent(new Event(OPEN_LOCATION_EVENT));

let promptedThisVisit = false;

/** Asks for the user's city when the app opens (once per visit, only if none is saved), and can be reopened from "More". */
export function LocationPrompt() {
  const s = useSettings();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener(OPEN_LOCATION_EVENT, h);
    return () => window.removeEventListener(OPEN_LOCATION_EVENT, h);
  }, []);

  // wait for onboarding to finish and the saved settings to arrive before deciding the user has no location
  useEffect(() => {
    if (promptedThisVisit || s.location || !s.onboarded) return;
    const id = setTimeout(() => { promptedThisVisit = true; setOpen(true); }, 1500);
    return () => clearTimeout(id);
  }, [s.location, s.onboarded]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[55] grid place-items-end bg-black/50 sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="loc-title"
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-7"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", stiffness: 340, damping: 34 }}>
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-[#f0cf7a]"><Crescent className="h-6 w-6" /></span>
              <div><h2 id="loc-title" className="font-display text-xl font-semibold">Set your location</h2>
                <p className="text-sm text-muted">{s.location ? `Now: ${s.location.label}` : "For accurate prayer, Suhoor and Iftar times and the Qibla."}</p></div>
            </div>
            <LocationPicker onDone={() => setOpen(false)} />
            <button type="button" onClick={() => setOpen(false)} className="mt-3 min-h-11 w-full rounded-xl border border-line text-sm font-medium text-muted hover:bg-surface-2">{s.location ? "Close" : "Not now"}</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
