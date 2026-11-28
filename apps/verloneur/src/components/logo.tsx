/** Verloneur logo mark: a tall gross bar next to the shorter net bar you keep. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Verloneur"
    >
      <rect width="64" height="64" rx="14" fill="var(--primary)" />
      <rect
        x="16"
        y="14"
        width="13"
        height="36"
        rx="3"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="4"
        opacity="0.55"
      />
      <rect
        x="35"
        y="27"
        width="13"
        height="23"
        rx="3"
        fill="var(--primary-foreground)"
      />
    </svg>
  );
}
