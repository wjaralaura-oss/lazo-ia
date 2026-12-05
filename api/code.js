import { checkCode } from "./_lib/codes.js";
export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  res.status(200).json({ tier: checkCode(body.code) });
}
