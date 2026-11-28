import type { Metadata } from "next";

/** Shared site identity, used for metadata and link previews (Discord, WhatsApp, LinkedIn…). */
export const site = {
  name: "Verloneur",
  url: "https://verloneur.sennedewever.be",
  locale: "nl_BE",
  brandColor: "#0B6E57",
  title: "Verloneur – Wat levert je opslag op?",
  description:
    "Bereken wat een opslag je netto oplevert, vanaf je huidige loon in België: per maand, per jaar en waar de rest naartoe gaat. Met je loonstrook in gewone taal en de loonval bij lagere lonen. Gratis, zonder account.",
} as const;

/**
 * Open Graph + Twitter fields for a page. Next replaces `openGraph` as a whole when a page
 * sets it, so every page builds the full object here instead of only overriding the title.
 */
export function socialMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Pick<Metadata, "openGraph" | "twitter" | "alternates"> {
  return {
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: site.locale,
      url: path,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
