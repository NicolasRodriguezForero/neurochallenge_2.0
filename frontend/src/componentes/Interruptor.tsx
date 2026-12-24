interface Props {
  activo: boolean;
  cambiar: (activo: boolean) => void;
  children: React.ReactNode;
}

export const Interruptor = ({ activo, cambiar, children }: Props) => (
  <button type="button" role="switch" aria-checked={activo} className="interruptor" onClick={() => cambiar(!activo)}>
    <span>{children}</span>
    <i />
  </button>
);
