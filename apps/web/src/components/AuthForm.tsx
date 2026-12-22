"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { authClient } from "@/auth-client";
import { Button, Crescent, Field, Lantern, cx, inputCls } from "./ui";

type Mode = "sign-in" | "sign-up" | "forgot" | "reset";

const COPY: Record<Mode, { title: string; sub: string; cta: string }> = {
  "sign-in": { title: "Welcome back", sub: "Sign in to continue your journey.", cta: "Sign in" },
  "sign-up": { title: "Create your account", sub: "Your worship data stays private and syncs across your devices.", cta: "Create account" },
  forgot: { title: "Reset your password", sub: "We'll email you a link to choose a new one.", cta: "Send reset link" },
  reset: { title: "Choose a new password", sub: "Use at least 8 characters.", cta: "Update password" },
};

/** Password field with a show/hide eye button. */
function PasswordInput({ name, autoComplete }: { name: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input name={name} type={show ? "text" : "password"} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} className={cx(inputCls, "pe-12")} />
      <button type="button" onClick={(e) => { e.preventDefault(); setShow((v) => !v); }} aria-pressed={show} aria-label={show ? "Hide password" : "Show password"} title={show ? "Hide password" : "Show password"}
        className="absolute end-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-ink">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {show ? <><path d="M3 3l18 18" /><path d="M10.6 6.1A10.6 10.6 0 0 1 12 6c5.5 0 9.5 6 9.5 6a17 17 0 0 1-3.2 3.8M6.5 7.6A16.6 16.6 0 0 0 2.5 12s4 6 9.5 6a9.7 9.7 0 0 0 3.5-.7" /><path d="M9.9 10a3 3 0 0 0 4.1 4.1" /></> : <><path d="M2.5 12S6.5 6 12 6s9.5 6 9.5 6-4 6-9.5 6-9.5-6-9.5-6z" /><circle cx="12" cy="12" r="3" /></>}
        </svg>
      </button>
    </span>
  );
}

export function AuthForm({ mode, googleEnabled }: { mode: Mode; googleEnabled: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const copy = COPY[mode];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    const errors: Record<string, string> = {};
    if (mode === "sign-up" && name.length < 2) errors.name = "Please enter your name.";
    if (mode !== "reset" && !/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email address.";
    if ((mode === "sign-up" || mode === "reset") && password.length < 8) errors.password = "Use at least 8 characters.";
    if (mode === "sign-in" && !password) errors.password = "Enter your password.";
    setErr(errors); setMsg("");
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      if (mode === "sign-in") {
        const r = await authClient.signIn.email({ email, password });
        if (r.error) throw new Error(r.error.message || "Incorrect email or password.");
        router.replace(params.get("next") || "/dashboard"); router.refresh();
      } else if (mode === "sign-up") {
        const r = await authClient.signUp.email({ email, password, name });
        if (r.error) throw new Error(r.error.message || "Could not create the account.");
        router.replace("/dashboard"); router.refresh();
      } else if (mode === "forgot") {
        const r = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
        if (r.error) throw new Error(r.error.message || "Could not send the email.");
        setMsg("If an account exists for that email, a reset link is on its way.");
      } else {
        const token = params.get("token");
        if (!token) throw new Error("This reset link is missing or expired. Request a new one.");
        const r = await authClient.resetPassword({ newPassword: password, token });
        if (r.error) throw new Error(r.error.message || "This reset link is invalid or expired.");
        router.replace("/sign-in?reset=1");
      }
    } catch (x) {
      setErr({ form: x instanceof Error ? x.message : "Something went wrong. Please try again." });
    } finally { setBusy(false); }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      <div className="pattern pointer-events-none absolute inset-0" aria-hidden />
      <Lantern className="absolute left-[8%] top-0 hidden h-36 text-gold/70 sm:block" />
      <Lantern className="absolute right-[10%] top-0 hidden h-24 text-gold/50 sm:block" />
      <motion.main initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md rounded-3xl border border-line bg-surface/95 p-7 shadow-[var(--shadow)] backdrop-blur">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-[#f0cf7a]"><Crescent className="h-6 w-6" /></span>
          <div><p className="font-display text-xl font-semibold leading-none">Noor</p><p lang="ar" className="arabic text-sm leading-tight text-gold">نور</p></div>
        </div>
        <h1 className="font-display text-2xl font-semibold">{copy.title}</h1>
        <p className="mb-5 mt-1 text-sm text-muted">{copy.sub}</p>
        {params.get("reset") && mode === "sign-in" && <p role="status" className="mb-4 rounded-xl bg-primary-soft px-3 py-2 text-sm text-primary">Password updated. Please sign in.</p>}
        <form onSubmit={submit} noValidate className="space-y-4">
          {mode === "sign-up" && <Field label="Name" error={err.name}><input name="name" autoComplete="name" className={inputCls} /></Field>}
          {mode !== "reset" && <Field label="Email" error={err.email}><input name="email" type="email" autoComplete="email" className={inputCls} /></Field>}
          {mode !== "forgot" && (
            <Field label={mode === "reset" ? "New password" : "Password"} error={err.password}>
              <PasswordInput name="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} />
            </Field>
          )}
          {err.form && <p role="alert" className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{err.form}</p>}
          {msg && <p role="status" className="rounded-xl bg-primary-soft px-3 py-2 text-sm text-primary">{msg}</p>}
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Please wait…" : copy.cta}</Button>
        </form>
        {googleEnabled && (mode === "sign-in" || mode === "sign-up") && (
          <Button variant="ghost" className="mt-3 w-full" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}>Continue with Google</Button>
        )}
        <nav className="mt-6 flex flex-wrap justify-between gap-2 text-sm text-muted">
          {mode === "sign-in" && (<><Link className="hover:text-ink" href="/forgot-password">Forgot password?</Link><Link className="font-medium text-primary" href="/sign-up">Create an account</Link></>)}
          {mode === "sign-up" && <Link className="font-medium text-primary" href="/sign-in">Already have an account? Sign in</Link>}
          {(mode === "forgot" || mode === "reset") && <Link className="font-medium text-primary" href="/sign-in">Back to sign in</Link>}
        </nav>
      </motion.main>
    </div>
  );
}
