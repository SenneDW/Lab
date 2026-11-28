import type { Metadata } from "next";

/** Shared site identity, used for metadata and link previews (Discord, WhatsApp, LinkedIn…). */
export const site = {
  name: "Formateur",
  url: "https://formateur.sennedewever.be",
  locale: "nl_BE",
  brandColor: "#0B6E57",
  title: "Formateur – Bouw je eigen meerderheid",
  description:
    "Speel zelf formateur met de verkiezingsuitslag van 9 juni 2024. Kies partijen in de Kamer, het Vlaams, Waals of Brussels Parlement en zie meteen of je coalitie een meerderheid haalt. Gratis, zonder account.",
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
