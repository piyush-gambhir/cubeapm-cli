/** reckon's own mark, for links to it. */
export function ReckonMark({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="7" fill="#272a24" />
      <path
        d="M8.5 10.5 15 16l-6.5 5.5"
        fill="none"
        stroke="#45f27f"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="17.5" y="20" width="7" height="3" rx="1.5" fill="#45f27f" />
    </svg>
  );
}
