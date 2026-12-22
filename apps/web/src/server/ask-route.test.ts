import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/ask/route";
import { resetLimiter } from "./ask-limit";

const req = (body: unknown, ip = "1.1.1.1") => new Request("http://x/api/ask", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) });
const q = (content: string) => ({ lang: "en", messages: [{ role: "user", content }] });

beforeEach(() => { resetLimiter(); delete process.env.ANTHROPIC_API_KEY; });
afterEach(() => { vi.unstubAllGlobals(); delete process.env.ANTHROPIC_API_KEY; });

describe("POST /api/ask", () => {
  it("without an API key it still returns verified sources and says AI is not configured", async () => {
    const res = await POST(req(q("dua for travel")));
    const j = await res.json();
    expect(res.status).toBe(200);
    expect(j.configured).toBe(false);
    expect(j.answer).toBeNull();
    expect(j.sources.length).toBeGreaterThan(0);
  });
  it("rejects malformed bodies, oversized questions and a trailing assistant message", async () => {
    expect((await POST(req({ nope: 1 }))).status).toBe(400);
    expect((await POST(req(q("x".repeat(1300))))).status).toBe(400);
    expect((await POST(req({ lang: "en", messages: [{ role: "assistant", content: "hi" }] }))).status).toBe(400);
    expect((await POST(req({ lang: "fr", messages: [{ role: "user", content: "hi" }] }))).status).toBe(400);
  });
  it("calls the model with the app context, and removes any Arabic from the reply", async () => {
    process.env.ANTHROPIC_API_KEY = "test-key";
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ content: [{ type: "text", text: "Use the card below. رَبَّنَا Also see 2:201." }] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(req(q("dua for travel")));
    const j = await res.json();
    expect(j.answer).toContain("2:201");
    expect(j.answer).not.toMatch(/[\u0600-\u06FF]/);
    expect(j.arabicRemoved).toBe(true);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.anthropic.com/v1/messages");
    const sent = JSON.parse(init.body);
    expect(sent.system).toContain("Never write Arabic script");
    expect(init.headers["x-api-key"]).toBe("test-key");
  });
  it("hides upstream failures behind a friendly error but still returns sources", async () => {
    process.env.ANTHROPIC_API_KEY = "test-key";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("boom", { status: 500 })));
    const res = await POST(req(q("dua for sleep")));
    const j = await res.json();
    expect(res.status).toBe(502);
    expect(j.answer).toBeNull();
    expect(j.error).not.toContain("boom");
    expect(j.sources.length).toBeGreaterThan(0);
  });
  it("rate limits per IP", async () => {
    for (let i = 0; i < 20; i++) expect((await POST(req(q("dua for sleep"), "9.9.9.9"))).status).toBe(200);
    expect((await POST(req(q("dua for sleep"), "9.9.9.9"))).status).toBe(429);
    expect((await POST(req(q("dua for sleep"), "8.8.8.8"))).status).toBe(200);
  });
});
