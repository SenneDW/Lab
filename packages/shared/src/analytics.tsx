import { type LabSite, labSites } from "./lab-urls";
import { PresencePing } from "./presence-ping";

/**
 * Anonymous visitor counting for every Lab site (`@lab/shared/analytics`). Put it at the end
 * of `<body>` in the root layout.
 *
 * - Umami (cloud.umami.is) counts visits and pages, without cookies. It only counts on the
 *   live address (`data-domains`), not on localhost or Vercel previews. Without a website id
 *   (the app's `NEXT_PUBLIC_UMAMI_WEBSITE_ID`) it is left out.
 * - {@link PresencePing} feeds the "Nu … in het Lab" counter on the Lab site.
 */
export function LabAnalytics({
  site,
  umamiWebsiteId,
}: {
  site: LabSite;
  umamiWebsiteId?: string;
}) {
  return (
    <>
      {umamiWebsiteId ? (
        <script
          async
          src="https://cloud.umami.is/script.js"
          data-website-id={umamiWebsiteId}
          data-domains={labSites[site].host}
        />
      ) : null}
      <PresencePing site={site} />
    </>
  );
}
