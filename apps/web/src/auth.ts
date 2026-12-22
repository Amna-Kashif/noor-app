import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { bearer } from "better-auth/plugins";
import { headers } from "next/headers";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { sendEmail } from "@/server/email";

/**
 * One auth system for web (cookie sessions) and mobile (the `bearer` plugin
 * returns a session token in the `set-auth-token` header, which the Flutter
 * app stores in secure storage and sends as `Authorization: Bearer …`).
 * Passwords are hashed with scrypt by Better Auth. Google sign-in is enabled
 * only when GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are set.
 */
async function create() {
  const db = await getDb();
  const requireVerification = process.env.REQUIRE_EMAIL_VERIFICATION === "true";
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    trustedOrigins: [
      ...(process.env.TRUSTED_ORIGINS?.split(",").map((s) => s.trim()).filter(Boolean) ?? []),
      ...(process.env.NODE_ENV !== "production" ? ["http://localhost:*", "http://127.0.0.1:*"] : []), // any dev port
    ],
    database: drizzleAdapter(db as never, { provider: "pg", schema }),
    user: {
      additionalFields: { role: { type: "string", defaultValue: "user", input: false } },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      requireEmailVerification: requireVerification,
      sendResetPassword: async ({ user, url }) => {
        await sendEmail(user.email, "Reset your Noor password", `Reset your password: ${url}\nIf you didn't ask for this, ignore this email.`);
      },
    },
    emailVerification: {
      sendOnSignUp: requireVerification,
      sendVerificationEmail: async ({ user, url }) => {
        await sendEmail(user.email, "Verify your Noor email", `Confirm your email: ${url}`);
      },
    },
    socialProviders:
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
        : {},
    rateLimit: { enabled: true, window: 60, max: 60, customRules: { "/sign-in/email": { window: 60, max: 8 }, "/sign-up/email": { window: 60, max: 5 } } },
    plugins: [bearer(), nextCookies()],
  });
}

const ga = globalThis as unknown as { __noorAuth?: ReturnType<typeof create> };
export const getAuth = () => (ga.__noorAuth ??= create());

/** Resolve the current user from cookie OR bearer token. Returns null if signed out. */
export async function getSessionUser(reqHeaders?: Headers) {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: reqHeaders ?? (await headers()) });
  return session?.user ?? null;
}

/**
 * Admin = role "admin" in the DB, OR an address listed in ADMIN_EMAILS **whose
 * email is verified** (so nobody can claim admin by registering an admin's
 * address first; Google sign-in returns verified emails).
 */
export function isAdminUser(u: { role?: string | null; email: string; emailVerified?: boolean } | null): boolean {
  if (!u) return false;
  if (u.role === "admin") return true;
  const list = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return !!u.emailVerified && list.includes(u.email.toLowerCase());
}
