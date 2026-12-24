import { t } from "./idioma";

/** Abre el menú de compartir del equipo o copia el texto. Devuelve qué pasó, para contarlo. */
export async function compartir(datos: ShareData): Promise<string> {
  const tactil = matchMedia("(pointer: coarse)").matches;
  if (tactil && navigator.share && (!datos.files || navigator.canShare?.(datos)))
    try {
      await navigator.share(datos);
      return "";
    } catch (error) {
      if ((error as Error).name === "AbortError") return "";
    }
  try {
    await navigator.clipboard.writeText([datos.text, datos.url].filter(Boolean).join("\n"));
    return t("Copiado. Pégalo donde quieras.", "Copied. Paste it anywhere.");
  } catch {
    return t("No se pudo copiar. El enlace es", "Couldn't copy. The link is") + ` ${datos.url ?? ""}`;
  }
}
