// Cobro automático con Yape mediante Mercado Pago (Checkout API).
// El cliente escribe su celular y el código de aprobación de su app Yape; si el pago se aprueba,
// el servidor entrega al instante el código de activación del plan.
import crypto from "node:crypto";
import { makeCode } from "./_lib/codes.js";

const PRICES = { 1: Number(process.env.PRECIO_1 || 14.9), 2: Number(process.env.PRECIO_2 || 24.9) };
const NAMES = { 1: "Amor", 2: "Para siempre" };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  if (!process.env.MP_ACCESS_TOKEN || !process.env.LAZO_SECRET) return res.status(500).json({ error: "Pagos con Yape aún no configurados." });
  let b = req.body || {};
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const tier = b.tier === 2 || b.tier === "2" ? 2 : 1;
  const token = String(b.token || "");
  const email = String(b.email || "").trim().slice(0, 120);
  if (!token) return res.status(400).json({ error: "Falta el token de Yape." });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: "Escribe un correo válido." });

  try {
    const r = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + process.env.MP_ACCESS_TOKEN,
        "x-idempotency-key": crypto.createHash("sha256").update(token).digest("hex")
      },
      body: JSON.stringify({
        token, transaction_amount: PRICES[tier], installments: 1, payment_method_id: "yape",
        description: "Lazo IA - Plan " + NAMES[tier], payer: { email },
        metadata: { plan: tier }
      })
    });
    const j = await r.json().catch(() => ({}));
    if (j.status === "approved") return res.status(200).json({ ok: true, code: makeCode(tier), tier, paymentId: j.id });
    console.error("MP", r.status, j.status, j.status_detail, j.message);
    const why = {
      cc_rejected_insufficient_amount: "Saldo insuficiente en Yape.",
      cc_rejected_max_attempts: "Demasiados intentos. Genera un código nuevo en Yape.",
      cc_rejected_call_for_authorize: "Yape no autorizó el pago. Revisa tu límite diario.",
      cc_rejected_card_type_not_allowed: "Este Yape no permite pagos en línea.",
      cc_rejected_bad_filled_security_code: "El código de aprobación no es correcto o ya venció."
    }[j.status_detail];
    res.status(402).json({ error: why || "El pago no se aprobó. Revisa tu celular y genera un código nuevo en Yape." });
  } catch (e) {
    console.error(e); res.status(502).json({ error: "No pudimos conectar con el procesador de pagos. Intenta otra vez." });
  }
}
