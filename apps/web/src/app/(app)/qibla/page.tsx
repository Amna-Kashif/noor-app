"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { useMounted } from "@/client/hooks";
import { useSettings } from "@/client/settings";
import { Button, Card, PageHeader, Skeleton } from "@/components/ui";
import { LocationPicker } from "@/components/LocationPicker";
import { distanceToKaabaKm, qiblaBearing } from "@/lib/prayer";

type Sensor = "idle" | "active" | "needs-permission" | "denied" | "unavailable";
interface OrientationEv extends DeviceOrientationEvent { webkitCompassHeading?: number }

export default function QiblaPage() {
  const mounted = useMounted();
  const s = useSettings();
  const [heading, setHeading] = useState<number | null>(null);
  const [sensor, setSensor] = useState<Sensor>("idle");
  const smooth = useRef<number | null>(null);

  const qibla = useMemo(() => (s.location ? qiblaBearing(s.location.latitude, s.location.longitude) : null), [s.location]);
  const km = useMemo(() => (s.location ? distanceToKaabaKm(s.location.latitude, s.location.longitude) : null), [s.location]);

  function onOrient(e: Event) {
    const ev = e as OrientationEv;
    let h: number | null = null;
    if (typeof ev.webkitCompassHeading === "number") h = ev.webkitCompassHeading;       // iOS: already clockwise from north
    else if (ev.absolute && ev.alpha != null) h = (360 - ev.alpha) % 360;               // Android absolute
    if (h == null) return;
    // low-pass filter on the circle to remove jitter
    const prev = smooth.current;
    const next = prev == null ? h : prev + ((((h - prev + 540) % 360) - 180) * 0.2);
    smooth.current = (next + 360) % 360; setHeading(smooth.current); setSensor("active");
  }
  function listen() {
    window.addEventListener("deviceorientationabsolute", onOrient as EventListener, true);
    window.addEventListener("deviceorientation", onOrient as EventListener, true);
    setTimeout(() => setSensor((cur) => (cur === "idle" ? "unavailable" : cur)), 2500); // no events → no compass hardware
  }
  async function enable() {
    const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<"granted" | "denied"> } | undefined;
    if (!D) return setSensor("unavailable");
    if (typeof D.requestPermission === "function") {
      try { const r = await D.requestPermission(); if (r !== "granted") return setSensor("denied"); } catch { return setSensor("denied"); }
    }
    listen();
  }
  useEffect(() => {
    if (!mounted) return;
    const D = window.DeviceOrientationEvent as unknown as { requestPermission?: unknown } | undefined;
    if (!D) setSensor("unavailable");
    else if (typeof D.requestPermission === "function") setSensor("needs-permission");
    else listen();
    return () => { window.removeEventListener("deviceorientationabsolute", onOrient as EventListener, true); window.removeEventListener("deviceorientation", onOrient as EventListener, true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  if (!mounted) return <Skeleton className="h-96" />;
  if (!s.location || qibla == null) return (<><PageHeader title="Qibla" subtitle="We need your location to find the direction of the Kaaba." /><Card><LocationPicker /></Card></>);

  const rotate = heading == null ? qibla : qibla - heading; // needle relative to the device
  const facing = heading != null && Math.abs(((qibla - heading + 540) % 360) - 180) < 4;
  const { latitude: lat, longitude: lng } = s.location;
  const bbox = `${lng - 0.02},${lat - 0.012},${lng + 0.02},${lat + 0.012}`;
  const cardinal = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(qibla / 45) % 8];

  return (
    <>
      <PageHeader title="Qibla" arabicTitle="القبلة" subtitle={`From ${s.location.label}`} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="flex flex-col items-center gap-4">
          <div className="relative grid h-72 w-72 place-items-center" role="img" aria-label={`Qibla is ${qibla.toFixed(0)} degrees from north`}>
            <motion.div className="absolute inset-0 rounded-full border-2 border-line bg-surface-2" animate={{ rotate: heading == null ? 0 : -heading }} transition={{ type: "spring", stiffness: 90, damping: 18 }}>
              {["N", "E", "S", "W"].map((c, i) => <span key={c} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-muted" style={{ transform: `translate(-50%,-50%) rotate(${i * 90}deg) translateY(-122px) rotate(${-i * 90}deg)` }}>{c}</span>)}
              {Array.from({ length: 36 }, (_, i) => <span key={i} className="absolute left-1/2 top-1/2 h-1.5 w-px bg-line" style={{ transform: `translate(-50%,-50%) rotate(${i * 10}deg) translateY(-134px)` }} />)}
            </motion.div>
            <motion.div className="absolute inset-0" animate={{ rotate }} transition={{ type: "spring", stiffness: 90, damping: 18 }}>
              <svg viewBox="0 0 288 288" className="h-full w-full"><path d="M144 26l16 70h-32z" fill="var(--gold)" /><rect x="142" y="96" width="4" height="90" rx="2" fill="var(--gold)" opacity=".5" />
                <g transform="translate(144 22)"><rect x="-9" y="-16" width="18" height="18" rx="2" fill="var(--ink)" /><rect x="-9" y="-10" width="18" height="2.5" fill="var(--gold)" /></g></svg>
            </motion.div>
            <span className={`absolute h-3 w-3 rounded-full ${facing ? "bg-ok" : "bg-primary"}`} />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums">{qibla.toFixed(1)}° <span className="text-lg font-normal text-muted">{cardinal}</span></p>
          <p aria-live="polite" className="h-5 text-sm font-medium text-ok">{facing ? "You're facing the Qibla ✓" : ""}</p>
          <p className="text-sm text-muted">Distance to the Kaaba: <span className="font-semibold text-ink">{Math.round(km!).toLocaleString()} km</span></p>

          {sensor === "needs-permission" && <Button onClick={enable}>Enable compass</Button>}
          {sensor === "denied" && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">Motion & orientation access was denied. Enable it in your browser/site settings and reload. Until then, use the bearing above with the map.</p>}
          {sensor === "unavailable" && <p role="status" className="rounded-xl bg-surface-2 p-3 text-sm text-muted">No compass sensor was detected on this device. Use the north-up dial: face north, then turn {qibla.toFixed(0)}° clockwise — or follow the map below.</p>}
          {sensor === "idle" && <p className="text-sm text-muted">Looking for a compass sensor…</p>}
          <details className="w-full rounded-xl border border-line p-3 text-sm"><summary className="cursor-pointer font-medium">Calibration tips</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted"><li>Move your phone in a slow figure-8 a few times.</li><li>Stay away from magnets, metal desks, speakers and car dashboards.</li><li>Hold the phone flat (screen facing up).</li><li>Compare against the printed bearing — sensors can be off by a few degrees.</li></ul></details>
        </Card>

        <div className="space-y-5">
          <Card>
            <h2 className="font-display mb-2 text-lg font-semibold">Map</h2>
            <iframe title={`Map around ${s.location.label}`} loading="lazy" className="h-64 w-full rounded-xl border border-line"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`} />
            <p className="mt-2 text-xs text-muted">Map data © OpenStreetMap contributors. Align with the {qibla.toFixed(0)}° bearing ({cardinal}) from the marker. Needs an internet connection.</p>
          </Card>
          <Card><h2 className="font-display mb-2 text-lg font-semibold">Change location</h2><LocationPicker /></Card>
        </div>
      </div>
    </>
  );
}
