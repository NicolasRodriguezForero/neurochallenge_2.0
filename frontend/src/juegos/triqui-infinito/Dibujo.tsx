const Dibujo = () => (
  <>
    <path d="M42 4v112M80 4v112M4 42h112M4 80h112" stroke="currentColor" strokeWidth="3" opacity="0.4" />
    <g fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round">
      <path className="d-titila" d="M12 12l18 18M30 12L12 30" />
      <path d="M52 52l18 18M70 52L52 70" />
      <circle cx="99" cy="23" r="11" /><circle cx="23" cy="99" r="11" />
    </g>
  </>
);

export default Dibujo;
