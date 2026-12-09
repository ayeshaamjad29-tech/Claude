/**
 * The ShaadiVerse mark: an eight-petal motia (jasmine) bloom, the flower
 * threaded into gajras and wedding garlands across South Asia.
 */
export function ShaadiVerseMark({
  className,
  title,
}: {
  className?: string;
  /** Provide a title when the mark stands alone; omit it next to the wordmark. */
  title?: string;
}) {
  return (
    <svg
      viewBox="-16 -16 32 32"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g fill="currentColor">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path
            key={angle}
            transform={`rotate(${angle})`}
            opacity={angle % 90 === 0 ? 1 : 0.72}
            d="M0 -3.4C2.9 -6.4 3.1 -11 0 -14.6C-3.1 -11 -2.9 -6.4 0 -3.4Z"
          />
        ))}
        <circle r="2.1" />
      </g>
    </svg>
  );
}
