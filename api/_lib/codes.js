import crypto from "node:crypto";
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const secret = () => process.env.LAZO_SECRET || "";
function sign(tier, id) {
  const h = crypto.createHmac("sha256", secret()).update(`LZ${tier}-${id}`).digest();
  let s = ""; for (let i = 0; i < 6; i++) s += ALPHA[h[i] % ALPHA.length];
  return s;
}
export function makeCode(tier) {
  let id = ""; const b = crypto.randomBytes(5);
  for (let i = 0; i < 5; i++) id += ALPHA[b[i] % ALPHA.length];
  return `LZ${tier}-${id}-${sign(tier, id)}`;
}
export function checkCode(code) {
  if (!secret()) return 0;
  const m = String(code || "").toUpperCase().replace(/\s/g, "").match(/^LZ([12])-([A-Z0-9]{5})-([A-Z0-9]{6})$/);
  if (!m) return 0;
  const a = Buffer.from(sign(m[1], m[2])), b = Buffer.from(m[3]);
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? +m[1] : 0;
}
