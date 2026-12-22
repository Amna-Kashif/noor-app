"use client";

/** Content of a shareable card. Everything shown must carry its source reference. */
export interface ShareCardData {
  /** Original Arabic, exactly as sourced — never altered */
  arabic?: string;
  title?: string;
  /** Translation / explanation lines shown under the Arabic */
  lines: string[];
  /** e.g. "Quran 2:255 · Saheeh International" — mandatory */
  reference: string;
  /** small label such as "Noor · Tafseer" */
  footer?: string;
  dark?: boolean;
}

const W = 1080;
const cssVar = (n: string, fb: string) => (typeof document !== "undefined" ? getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb : fb);

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean); const out: string[] = []; let line = "";
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line);
  return out;
}

/** Render a card to a PNG blob using the app's own fonts and palette. */
export async function renderCard(d: ShareCardData): Promise<Blob> {
  const arabicFam = cssVar("--font-arabic", "Amiri, serif");
  const displayFam = cssVar("--font-display", "Georgia, serif");
  const sansFam = cssVar("--font-body", "system-ui, sans-serif");
  await Promise.all([document.fonts.load(`56px ${arabicFam}`, d.arabic ?? "ا"), document.fonts.load(`40px ${displayFam}`), document.fonts.ready]).catch(() => undefined);

  const dark = d.dark ?? document.documentElement.dataset.theme === "dark";
  const bg = dark ? "#0a1424" : "#f9f4e7", panel = dark ? "#101d34" : "#fffdf6", ink = dark ? "#e8e4d6" : "#1c2a24", muted = dark ? "#9fb0c3" : "#5b6a63", gold = dark ? "#d3b068" : "#a98532", green = dark ? "#4cc29a" : "#0e5a46";
  const pad = 90, inner = W - pad * 2;

  // measure first so the card height fits the content
  const probe = document.createElement("canvas").getContext("2d")!;
  const layout: { kind: "ar" | "title" | "line" | "ref" | "gap"; text: string; size: number; lh: number }[] = [];
  if (d.title) { probe.font = `600 52px ${displayFam}`; wrap(probe, d.title, inner).forEach((t) => layout.push({ kind: "title", text: t, size: 52, lh: 66 })); layout.push({ kind: "gap", text: "", size: 0, lh: 26 }); }
  if (d.arabic) { probe.font = `60px ${arabicFam}`; probe.direction = "rtl"; wrap(probe, d.arabic, inner).forEach((t) => layout.push({ kind: "ar", text: t, size: 60, lh: 112 })); layout.push({ kind: "gap", text: "", size: 0, lh: 34 }); }
  probe.direction = "ltr";
  for (const l of d.lines) { probe.font = `36px ${sansFam}`; wrap(probe, l, inner).forEach((t) => layout.push({ kind: "line", text: t, size: 36, lh: 54 })); layout.push({ kind: "gap", text: "", size: 0, lh: 18 }); }
  layout.push({ kind: "gap", text: "", size: 0, lh: 20 });
  probe.font = `28px ${sansFam}`; wrap(probe, d.reference, inner).forEach((t) => layout.push({ kind: "ref", text: t, size: 28, lh: 40 }));

  const body = layout.reduce((n, l) => n + l.lh, 0);
  const H = Math.max(1080, Math.min(2400, pad * 2 + 150 + body + 90));
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = panel; ctx.strokeStyle = gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(36, 36, W - 72, H - 72, 44); ctx.fill(); ctx.stroke();
  // header ornament + wordmark
  ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(W / 2, pad + 20, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = panel; ctx.beginPath(); ctx.arc(W / 2 + 10, pad + 14, 19, 0, Math.PI * 2); ctx.fill();
  let y = pad + 110;
  ctx.textBaseline = "alphabetic";
  for (const l of layout) {
    y += l.lh;
    if (l.kind === "gap") continue;
    if (l.kind === "ar") { ctx.font = `${l.size}px ${arabicFam}`; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.fillStyle = ink; ctx.fillText(l.text, W / 2, y - 30); }
    else if (l.kind === "title") { ctx.font = `600 ${l.size}px ${displayFam}`; ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.fillStyle = green; ctx.fillText(l.text, W / 2, y - 14); }
    else if (l.kind === "line") { ctx.font = `${l.size}px ${sansFam}`; ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.fillStyle = ink; ctx.fillText(l.text, W / 2, y - 14); }
    else { ctx.font = `${l.size}px ${sansFam}`; ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.fillStyle = muted; ctx.fillText(l.text, W / 2, y - 10); }
  }
  ctx.font = `600 30px ${displayFam}`; ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.fillStyle = gold;
  ctx.fillText(d.footer ?? "Noor", W / 2, H - pad + 10);
  return await new Promise<Blob>((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("render failed"))), "image/png"));
}

/** Share through the system sheet when files are supported, otherwise download the PNG. */
export async function shareCard(d: ShareCardData, filename = "noor-card"): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await renderCard(d);
  const file = new File([blob], `${filename}.png`, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (x: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title: d.title ?? "Noor", text: d.reference }); return "shared"; }
    catch (e) { if ((e as DOMException).name === "AbortError") return "cancelled"; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${filename}.png`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return "downloaded";
}
