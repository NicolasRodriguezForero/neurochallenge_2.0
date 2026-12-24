const Dibujo = () => (
  <>
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <rect key={i} x={(i % 3) * 42} y={Math.floor(i / 3) * 42} width="36" height="36" rx="8" opacity={[1, 3, 4, 5, 7].includes(i) ? 1 : 0.18} className={[1, 3, 4, 5, 7].includes(i) ? "d-titila" : ""} />
    ))}
  </>
);

export default Dibujo;
