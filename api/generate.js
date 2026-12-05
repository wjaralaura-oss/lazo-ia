import { buildPrompt } from "./_lib/prompt.js";
import { checkCode } from "./_lib/codes.js";

const FREE_PER_DAY = 3;          // usos gratis por persona (IP) al día
const hits = new Map();          // límite aproximado: se reinicia cuando Vercel reinicia la función
const MODEL = process.env.LAZO_MODEL || "claude-sonnet-5-5";

function overLimit(ip) {
  const day = new Date().toISOString().slice(0, 10), k = ip + "|" + day;
  const n = (hits.get(k) || 0) + 1; hits.set(k, n);
  if (hits.size > 5000) hits.clear();
  return n > FREE_PER_DAY;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ code: "method" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ code: "no_key" });
  let body = req.body || {};
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const text = String(body.text || "").trim().slice(0, 3000);
  if (!text) return res.status(400).json({ code: "empty" });
  const made = !!body.made, story = String(body.story || "").slice(0, 1500);
  const draft = body.draft && typeof body.draft === "object" ? body.draft : {};
  if (JSON.stringify(draft).length > 40000) return res.status(413).json({ code: "prompt_too_large" });

  const paid = checkCode(body.code) > 0;
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  if (!paid && overLimit(ip)) return res.status(402).json({ code: "free_used" });

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: 8000, messages: [{ role: "user", content: buildPrompt(text, made, story, draft) }] })
    });
    if (r.status === 429) return res.status(429).json({ code: "rate_limited" });
    if (!r.ok) { console.error("Anthropic", r.status, await r.text()); return res.status(502).json({ code: "upstream" }); }
    const j = await r.json();
    const out = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("").trim();
    if (!out) return res.status(502).json({ code: "empty_completion" });
    const a = out.indexOf("{"), b = out.lastIndexOf("}");
    let data; try { data = JSON.parse(out.slice(a, b + 1)); } catch (e) { return res.status(502).json({ code: "invalid_json" }); }
    res.status(200).json({ result: data });
  } catch (e) {
    console.error(e); res.status(502).json({ code: "upstream" });
  }
}
export const config = { maxDuration: 60 };
