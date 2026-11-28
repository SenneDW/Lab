import { NotFound } from "@lab/shared/not-found";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pagina niet gevonden – Netto" };

export default function NotFoundPage() {
  return <NotFound current="netto" />;
}
