/** Una N trazada como un impulso: sale del coral (espera) y llega al verde (ya). El mismo trazo está en public/icono.svg. */
export const Logo = () => (
  <svg className="marca-logo" viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="15" fill="#050a0f" />
    <path className="impulso" pathLength={100} d="M15 48V25C15 11 26 11 32 32S49 53 49 39V16" fill="none" stroke="#eaf1f7" strokeWidth="8" strokeLinecap="round" />
    <circle cx="15" cy="48" r="7.5" fill="#ff6b5e" />
    <circle cx="49" cy="16" r="7.5" fill="#00ff87" />
  </svg>
);
