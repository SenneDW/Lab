import { RaiseCalculator } from "@/components/raise-calculator";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8">
      <header className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Wat levert je opslag op?
        </h1>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Vul je huidige loon en je opslag in. Je ziet meteen wat er netto
          bijkomt, per maand en per jaar, en waar de rest naartoe gaat.
        </p>
      </header>
      <RaiseCalculator />
    </main>
  );
}
