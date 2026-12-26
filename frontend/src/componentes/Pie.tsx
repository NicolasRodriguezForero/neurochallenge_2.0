import { Link } from "@tanstack/react-router";
import { Globe } from "lucide-react";
import { useState } from "react";
import { AUTOR } from "@/autor";
import { cambiarIdioma, t, useIdioma } from "@/motor/idioma";
import { Dedicatoria } from "./Dedicatoria";

const IDIOMAS = [["es", "Español"], ["en", "English"]] as const;

export function Pie() {
  const idioma = useIdioma();
  const [abierto, setAbierto] = useState(false);
  return (
    <footer className="pie-de-pagina">
      <div className="marco">
        <Dedicatoria />
        <div className="firma">
          <p className="frase">{t("Desafíos mentales para mantener tu mente activa.", "Mental challenges to keep your mind active.")}</p>
          <p>{t("Creado por", "Created by")} <strong>{AUTOR.nombre}</strong>, {t(AUTOR.oficio)}</p>
          <p><strong>{AUTOR.empresa}</strong> · {t(AUTOR.lema)}</p>
        </div>
        <div className="pie-derecha">
          <Link to="/privacidad">{t("Privacidad", "Privacy")}</Link>
          <div
            className="idiomas"
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAbierto(false)}
            onKeyDown={(e) => e.key === "Escape" && setAbierto(false)}
          >
            <button className="boton sec" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
              <Globe size={20} aria-hidden="true" />{t("Cambiar idioma", "Change language")}
            </button>
            {abierto && (
              <ul>
                {IDIOMAS.map(([clave, nombre]) => (
                  <li key={clave}>
                    <button lang={clave} aria-current={clave === idioma} onClick={() => { setAbierto(false); cambiarIdioma(clave); }}>
                      {nombre}{clave === idioma && <span aria-hidden="true">✓</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
