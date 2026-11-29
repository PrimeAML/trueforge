export function PrimeAmlSpinner({ size = 16 }: { size?: number }) {
  const radius = (size / 2) * 0.75;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg
      role="status"
      aria-label="Loading"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      className="primeaml-spinner"
    >
      <circle
        cx={center}
        cy={center}
        r={radius}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
      />
    </svg>
  );
}
