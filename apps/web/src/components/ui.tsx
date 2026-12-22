"use client";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) { return c.filter(Boolean).join(" "); }

export function Card({ className, children, ...p }: ComponentProps<"section">) {
  return <section {...p} className={cx("rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow)] transition-[box-shadow,border-color,transform] duration-300 ease-out hover:border-gold/40", className)}>{children}</section>;
}

export function Button({ variant = "primary", className, ...p }: ComponentProps<"button"> & { variant?: "primary" | "ghost" | "soft" | "danger" }) {
  const v = {
    primary: "bg-primary text-primary-ink hover:brightness-110",
    soft: "bg-primary-soft text-primary hover:brightness-95",
    ghost: "border border-line text-ink hover:bg-surface-2",
    danger: "bg-danger text-white hover:brightness-110",
  }[variant];
  return <button {...p} className={cx("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50", v, className)} />;
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}
export const inputCls = "min-h-11 w-full rounded-xl border border-line bg-bg px-3 text-ink placeholder:text-muted/70 focus:border-gold";

export function PageHeader({ title, subtitle, action, arabicTitle }: { title: string; subtitle?: string; action?: ReactNode; arabicTitle?: string }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {arabicTitle && <p lang="ar" className="arabic text-lg leading-none text-gold">{arabicTitle}</p>}
        <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 max-w-prose text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-line px-6 py-10 text-center">
      <Crescent className="h-10 w-10 text-gold" />
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="max-w-sm text-sm text-muted">{body}</p>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) { return <div aria-hidden className={cx("skeleton", className)} />; }

export function Crescent({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <path d="M33 6a19 19 0 1 0 9 31A16 16 0 0 1 33 6z" fill="currentColor" />
    </svg>
  );
}

export function Lantern({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg viewBox="0 0 40 72" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4"
      style={{ transformOrigin: "20px 0px" }}
      animate={reduce ? undefined : { rotate: [-2.5, 2.5, -2.5] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}>
      <path d="M20 0v10" /><path d="M14 10h12l3 6H11z" /><path d="M11 16c-3 8-3 18 0 26h18c3-8 3-18 0-26" />
      <path d="M20 16v26M15 16c-2 8-2 18 0 26M25 16c2 8 2 18 0 26" opacity=".5" /><path d="M13 42h14l-3 7h-8z" /><path d="M20 49v6" />
      <circle cx="20" cy="29" r="2.6" fill="currentColor" stroke="none" opacity=".85" />
    </motion.svg>
  );
}

/** Animated circular progress. `value` 0..1 */
export function Ring({ value, size = 88, stroke = 8, label, sub, tone = "primary" }: { value: number; size?: number; stroke?: number; label?: ReactNode; sub?: string; tone?: "primary" | "gold" }) {
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = tone === "gold" ? "var(--gold)" : "var(--primary)";
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${Math.round(v * 100)} percent${sub ? ` ${sub}` : ""}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v) }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-tight">
        <div><div className="font-display text-lg font-semibold tabular-nums">{label ?? `${Math.round(v * 100)}%`}</div>{sub && <div className="text-[10px] uppercase tracking-wide text-muted">{sub}</div>}</div>
      </div>
    </div>
  );
}

export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
export const rise = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } } };
