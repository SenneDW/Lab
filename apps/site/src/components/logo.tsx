/** Lab logo mark: a flask with a filled-in level. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Lab">
      <rect width="64" height="64" rx="14" fill="var(--primary)" />
      <path
        d="M26 14h12M28 14v12L17 46a4 4 0 0 0 3.5 6h23a4 4 0 0 0 3.5-6L36 26V14"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.4 38h19.2l5.4 9.6a3 3 0 0 1-2.6 4.4H19.6a3 3 0 0 1-2.6-4.4z"
        fill="var(--primary-foreground)"
      />
    </svg>
  );
}
