// Datos de pago: se configuran como variables de entorno en Vercel, sin tocar el código.
export default function handler(req, res) {
  const e = process.env;
  res.setHeader("cache-control", "public, max-age=300");
  res.status(200).json({
    yape: { numero: e.YAPE_NUMERO || "", titular: e.YAPE_TITULAR || "" },
    plin: { numero: e.PLIN_NUMERO || "", titular: e.PLIN_TITULAR || "" },
    whatsapp: e.WHATSAPP || "",
    linksTarjeta: { 1: e.LINK_TARJETA_1 || "", 2: e.LINK_TARJETA_2 || "" },
    mpPublicKey: e.MP_PUBLIC_KEY || ""
  });
}
