const Dibujo = () => (
  <>
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <rect key={i} x={(i % 3) * 42} y={Math.floor(i / 3) * 42} width="36" height="36" rx="8" opacity={i === 5 ? 0.55 : 1} className={i === 5 ? "d-titila" : ""} />
    ))}
  </>
);

export default Dibujo;
