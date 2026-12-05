# Lazo IA

Web para crear apps de regalo para parejas, con IA (Claude API) que escribe cartas, quiz, sobres y cápsulas.

## Variables de entorno en Vercel (Settings → Environment Variables)

| Variable | Para qué sirve |
|---|---|
| `ANTHROPIC_API_KEY` | Tu clave de la Claude API (console.anthropic.com). **Obligatoria** para que funcione la IA. |
| `LAZO_SECRET` | Texto secreto largo para firmar los códigos de activación. No lo compartas. |
| `ADMIN_KEY` | Tu clave para generar códigos de activación. |
| `YAPE_NUMERO`, `YAPE_TITULAR` | Datos de Yape que ve el cliente al pagar. |
| `PLIN_NUMERO`, `PLIN_TITULAR` | Datos de Plin. |
| `WHATSAPP` | Tu número con código de país, ej. `51987654321`. |
| `LINK_TARJETA_1`, `LINK_TARJETA_2` | Links de pago con tarjeta (Culqi, Mercado Pago, Stripe) para cada plan. |
| `LAZO_MODEL` | Opcional. Modelo de Claude; por defecto `claude-sonnet-5-5`. |

Después de cambiar variables, haz **Redeploy** en Vercel.

## Crear un código de activación para un cliente que pagó

Abre en tu navegador:

```
https://TU-WEB.vercel.app/api/nuevo-codigo?clave=TU_ADMIN_KEY&plan=1
```

`plan=1` es el plan Amor, `plan=2` es Para siempre. Copia el código y envíaselo por WhatsApp.

## Límites de la IA

- Sin código: 3 usos gratis al día por persona (aproximado).
- Con código válido: sin límite.
- Recomendado: pon un límite de gasto mensual en console.anthropic.com → Settings → Limits.

## Archivos

- `index.html` — la web completa.
- `api/generate.js` — llama a la Claude API (la clave nunca llega al navegador).
- `api/code.js` — verifica códigos de activación.
- `api/nuevo-codigo.js` — genera códigos (solo con tu `ADMIN_KEY`).
- `api/config.js` — entrega los datos de pago desde las variables de entorno.
