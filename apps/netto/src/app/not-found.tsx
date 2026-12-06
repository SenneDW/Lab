import { NotFound } from "@lab/shared/not-found";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pagina niet gevonden – Netto" };

export default function NotFoundPage() {
  // Netto is parked and no longer in the shared list, so there is no own link to hide.
  return <NotFound />;
}
