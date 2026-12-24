import logging

import httpx

from app.config.environment import CORREO_REMITENTE, EN_PRODUCCION, RESEND_API_KEY

registro = logging.getLogger("uvicorn.error")


def enviar(para: str, asunto: str, texto: str) -> None:
    """Envía un correo de texto. Un fallo se registra, pero no se le cuenta a quien lo pidió."""
    if not (RESEND_API_KEY and CORREO_REMITENTE):
        if EN_PRODUCCION:
            registro.error("Correo sin configurar: no se envió '%s'", asunto)
        else:
            registro.info("Correo de desarrollo para %s: %s\n%s", para, asunto, texto)
        return
    try:
        httpx.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {RESEND_API_KEY}"},
            json={"from": CORREO_REMITENTE, "to": [para], "subject": asunto, "text": texto},
            timeout=10,
        ).raise_for_status()
    except httpx.HTTPError as error:
        registro.error("No se pudo enviar '%s': %s", asunto, type(error).__name__)
