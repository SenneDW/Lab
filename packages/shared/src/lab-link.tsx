import { labUrl } from "./lab-urls";

/**
 * Link back to the Lab, for the nav bar of every project (`@lab/shared/lab-link`).
 *
 * The flask is drawn in currentColor, so it takes each project's own text colours
 * instead of fighting its brand colour.
 */
export function LabLink() {
  return (
    <a
      href={labUrl("lab")}
      title="Meer gratis webapps in het Lab"
      className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <svg
        viewBox="0 0 64 64"
        className="size-5"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M26 10h12M28 10v15L15 47a5 5 0 0 0 4.3 7.5h25.4A5 5 0 0 0 49 47L36 25V10"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.5 38h21l5.2 9.4a3 3 0 0 1-2.6 4.6H18.9a3 3 0 0 1-2.6-4.6z"
          fill="currentColor"
        />
      </svg>
      <span>Lab</span>
    </a>
  );
}
