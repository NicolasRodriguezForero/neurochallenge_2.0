import { t } from "./idioma";

export const Vidas = ({ quedan, total }: { quedan: number; total: number }) => (
  <div className="vidas" role="img" aria-label={t(`${quedan} vidas`, `${quedan} lives`)}>
    {Array.from({ length: total }, (_, i) => (
      <i key={i} className={i < quedan ? "" : "no"} />
    ))}
  </div>
);
