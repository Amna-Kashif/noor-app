/**
 * Transactional email (verification + password reset) via Resend's REST API.
 * Set RESEND_API_KEY and EMAIL_FROM to send real mail. Without them (local
 * development only) the link is printed to the server console so the flow can
 * still be completed; in production a missing key makes sending fail loudly.
 */
export async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not configured");
    console.log(`\n[dev email] to=${to}\n  subject: ${subject}\n  ${text}\n`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "Noor <onboarding@resend.dev>", to, subject, text }),
  });
  if (!res.ok) throw new Error(`Email provider error ${res.status}`);
}
