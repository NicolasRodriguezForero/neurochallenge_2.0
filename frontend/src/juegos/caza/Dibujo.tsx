const Dibujo = () => (
  <>
    {[7, 1, 4, 3, 9, 2, 8, 5, 6].map((n, i) => (
      <text key={n} x={(i % 3) * 42 + 8} y={Math.floor(i / 3) * 42 + 30} fontSize="32" fontWeight="800" opacity={n < 4 ? 1 : 0.28}>
        {n}
      </text>
    ))}
  </>
);

export default Dibujo;
