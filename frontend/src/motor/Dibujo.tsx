const dibujos = import.meta.glob<React.ComponentType>("../juegos/*/Dibujo.tsx", {
  eager: true,
  import: "default",
});

/** El estímulo de cada juego, dibujado con el color del texto. */
export function Dibujo({ slug }: { slug: string }) {
  const Trazos = dibujos[`../juegos/${slug}/Dibujo.tsx`];
  return (
    <svg className="dibujo" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true">
      {Trazos && <Trazos />}
    </svg>
  );
}
