/** Formateur logo mark: a half-circle parliament with the majority filled in. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Formateur"
    >
      <rect width="64" height="64" rx="14" fill="var(--primary)" />
      <path
        d="M12 44a20 20 0 0 1 40 0"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeOpacity="0.35"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M12 44a20 20 0 0 1 26.8-18.8"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="32" cy="44" r="4" fill="var(--primary-foreground)" />
    </svg>
  );
}
