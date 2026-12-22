import { getSessionUser } from "@/auth";
import { Providers } from "@/components/Providers";
import { Shell } from "@/components/Shell";

export const dynamic = "force-dynamic";

/**
 * No login wall: without a session the app runs as a guest (data stays on this device, no sync).
 * Signing in is optional and only adds cloud backup / multi-device sync; the API routes still
 * require a verified session, so guests can never read or write server data.
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <Providers userId={user?.id ?? "guest"}>
      <Shell user={user ? { name: user.name, email: user.email } : null}>{children}</Shell>
    </Providers>
  );
}
