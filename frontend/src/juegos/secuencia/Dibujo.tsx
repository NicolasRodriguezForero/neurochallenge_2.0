const Dibujo = () => (
  <>
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <rect key={i} x={(i % 3) * 42} y={Math.floor(i / 3) * 42} width="36" height="36" rx="8" opacity={i === 1 || i === 5 ? 1 : 0.18} className={["", "d-luz", "", "", "d-luz d-4", "d-luz d-2", "d-luz d-3", "", ""][i]} />
    ))}
  </>
);

export default Dibujo;
