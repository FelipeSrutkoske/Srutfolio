export default function SignalLoop() {
  return (
    <svg
      className="signal-loop"
      aria-hidden
      viewBox="-180 -180 360 360"
      fill="none"
      stroke="currentColor"
    >
      {Array.from({ length: 48 }, (_, index) => (
        <ellipse
          key={index}
          cx="99"
          rx="44"
          ry="122"
          transform={`rotate(${index * 7.5}) rotate(25 99 0)`}
        />
      ))}
    </svg>
  );
}
