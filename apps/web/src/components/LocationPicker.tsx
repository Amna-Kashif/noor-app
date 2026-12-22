"use client";
import { useState } from "react";
import { updateSettings, useSettings } from "@/client/settings";
import { upsert, rowsOf } from "@/client/store";
import { Button, inputCls } from "./ui";

interface Geo { name: string; country?: string; admin1?: string; latitude: number; longitude: number; timezone: string }

/** Persist the chosen location: settings (instant) + a synced `locations` row (all devices). */
export function saveLocation(loc: { label: string; latitude: number; longitude: number; timezone: string }) {
  updateSettings({ location: loc });
  for (const r of rowsOf("locations")) if (r.isActive) upsert("locations", { isActive: false }, r.id);
  upsert("locations", { ...loc, isActive: true });
}

export function LocationPicker({ onDone }: { onDone?: () => void }) {
  const s = useSettings();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Geo[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim().length < 2) { setMsg("Type at least 2 letters of a city name."); return; }
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=6&language=en&format=json`);
      if (!r.ok) throw new Error();
      const j = (await r.json()) as { results?: Geo[] };
      setResults(j.results ?? []);
      if (!j.results?.length) setMsg("No matching places. Try a nearby larger city.");
    } catch { setMsg("City search needs an internet connection. You can still use your device location."); }
    setBusy(false);
  }

  function locate() {
    if (!("geolocation" in navigator)) { setMsg("This device can't provide a location. Search for your city instead."); return; }
    setBusy(true); setMsg("");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        saveLocation({ label: "My location", latitude: +p.coords.latitude.toFixed(4), longitude: +p.coords.longitude.toFixed(4), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
        setBusy(false); onDone?.();
      },
      (err) => {
        setBusy(false);
        setMsg(err.code === err.PERMISSION_DENIED ? "Location permission was denied. You can allow it in your browser's site settings, or search for your city below." : "Couldn't get your position. Search for your city instead.");
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 600_000 },
    );
  }

  return (
    <div className="space-y-3">
      {s.location && <p className="text-sm text-muted">Current: <span className="font-medium text-ink">{s.location.label}</span> ({s.location.latitude.toFixed(2)}, {s.location.longitude.toFixed(2)} · {s.location.timezone})</p>}
      <Button variant="soft" onClick={locate} disabled={busy} className="w-full sm:w-auto">Use my current location</Button>
      <form onSubmit={search} className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search for a city" placeholder="Search city, e.g. Karachi" className={inputCls} />
        <Button type="submit" variant="ghost" disabled={busy}>Search</Button>
      </form>
      {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
      {results && results.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {results.map((g) => (
            <li key={`${g.latitude},${g.longitude}`}>
              <button className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-surface-2"
                onClick={() => { saveLocation({ label: [g.name, g.country].filter(Boolean).join(", "), latitude: g.latitude, longitude: g.longitude, timezone: g.timezone }); setResults(null); setQ(""); onDone?.(); }}>
                <span><span className="font-medium">{g.name}</span><span className="text-muted">{g.admin1 ? `, ${g.admin1}` : ""}{g.country ? `, ${g.country}` : ""}</span></span>
                <span className="text-xs text-muted">{g.timezone}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
