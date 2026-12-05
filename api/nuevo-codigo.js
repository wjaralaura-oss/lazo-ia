import { makeCode } from "./_lib/codes.js";
// Uso (solo tú): https://TU-WEB.vercel.app/api/nuevo-codigo?clave=TU_CLAVE_ADMIN&plan=1
export default function handler(req, res) {
  const clave = String(req.query.clave || ""), admin = process.env.ADMIN_KEY || "";
  if (!admin || clave !== admin) return res.status(401).send("Clave incorrecta");
  if (!process.env.LAZO_SECRET) return res.status(500).send("Falta LAZO_SECRET en Vercel");
  const plan = req.query.plan === "2" ? 2 : 1;
  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.status(200).send(makeCode(plan));
}
