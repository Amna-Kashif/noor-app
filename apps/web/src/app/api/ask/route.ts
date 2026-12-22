import { NextResponse } from "next/server";
import { z } from "zod";
import { contextFor, retrieve, stripArabic } from "@/content/ask-retrieve";
import { limited } from "@/server/ask-limit";
import { systemPrompt } from "@/server/ask-prompt";

export const dynamic = "force-dynamic";

const Body = z.object({
  lang: z.enum(["en", "ur-Latn"]).default("en"),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(1200) })).min(1).max(12),
});

export async function POST(req: Request) {
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  if (body.messages[body.messages.length - 1].role !== "user") return NextResponse.json({ error: "Last message must be from the user" }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (limited(ip)) return NextResponse.json({ error: "Too many questions. Please wait a few minutes." }, { status: 429 });

  const question = body.messages[body.messages.length - 1].content;
  const sources = retrieve(question);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ configured: false, answer: null, sources });

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
        max_tokens: 600,
        system: systemPrompt(body.lang, contextFor(sources)),
        messages: body.messages.map((m) => ({ role: m.role, content: m.content })),
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) return NextResponse.json({ configured: true, answer: null, sources, error: "The assistant is unavailable right now." }, { status: 502 });
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const raw = (data.content ?? []).filter((c) => c.type === "text").map((c) => c.text ?? "").join("\n").trim();
    if (!raw) return NextResponse.json({ configured: true, answer: null, sources, error: "The assistant returned no answer." }, { status: 502 });
    const { text, removed } = stripArabic(raw);
    return NextResponse.json({ configured: true, answer: text, arabicRemoved: removed, sources });
  } catch {
    return NextResponse.json({ configured: true, answer: null, sources, error: "The assistant is unavailable right now." }, { status: 502 });
  }
}
