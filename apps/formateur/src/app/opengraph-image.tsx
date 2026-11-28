import { ImageResponse } from "next/og";

export const alt =
  "Formateur: bouw je eigen meerderheid met de Belgische verkiezingsuitslag van 2024.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const green = "#0B6E57";
const greenDark = "#07463A";
const mint = "#D7EFE6";

// The Chamber of 9 June 2024, left to right, with the Arizona coalition filled in.
// Kept here rather than imported, so the share image never changes by accident.
const chamber: { seats: number; color: string; inCoalition: boolean }[] = [
  { seats: 15, color: "#8E1B1B", inCoalition: false }, // PVDA-PTB
  { seats: 3, color: "#2E8B3E", inCoalition: false }, // Ecolo
  { seats: 6, color: "#7CB82F", inCoalition: false }, // Groen
  { seats: 16, color: "#D7182A", inCoalition: false }, // PS
  { seats: 13, color: "#FF4F4F", inCoalition: true }, // Vooruit
  { seats: 1, color: "#D6247F", inCoalition: false }, // DéFI
  { seats: 14, color: "#00B3A4", inCoalition: true }, // Les Engagés
  { seats: 11, color: "#F28C1C", inCoalition: true }, // CD&V
  { seats: 7, color: "#2FA6E8", inCoalition: false }, // Anders (Open VLD)
  { seats: 20, color: "#1E4FB4", inCoalition: true }, // MR
  { seats: 24, color: "#F5C400", inCoalition: true }, // N-VA
  { seats: 20, color: "#4A3B12", inCoalition: false }, // VB
];
const TOTAL = chamber.reduce((sum, p) => sum + p.seats, 0);
const COALITION = chamber
  .filter((p) => p.inCoalition)
  .reduce((sum, p) => sum + p.seats, 0);

/** Seat positions in a half circle, sorted left to right, filled with party colors. */
function hemicycle(width: number) {
  const rows = 6;
  const outer = width / 2 - 8;
  const inner = outer * 0.54;
  const radii = Array.from(
    { length: rows },
    (_, i) => inner + ((outer - inner) * i) / (rows - 1),
  );
  const sumR = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.round((TOTAL * r) / sumR));
  counts[rows - 1] += TOTAL - counts.reduce((a, b) => a + b, 0);

  const seats: { x: number; y: number; angle: number }[] = [];
  radii.forEach((r, row) => {
    const n = counts[row];
    for (let i = 0; i < n; i++) {
      const angle = Math.PI - (Math.PI * i) / (n - 1);
      seats.push({
        x: width / 2 + r * Math.cos(angle),
        y: outer + 8 - r * Math.sin(angle),
        angle,
      });
    }
  });
  seats.sort((a, b) => b.angle - a.angle);

  const colors = chamber.flatMap((p) =>
    Array.from({ length: p.seats }, () => ({
      color: p.color,
      on: p.inCoalition,
    })),
  );
  return seats.map((s, i) => ({ ...s, ...colors[i] }));
}

function LogoMark({ px }: { px: number }) {
  return (
    <svg width={px} height={px} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#fff" />
      <path
        d="M12 44a20 20 0 0 1 40 0"
        fill="none"
        stroke={green}
        strokeOpacity="0.35"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M12 44a20 20 0 0 1 26.8-18.8"
        fill="none"
        stroke={green}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="32" cy="44" r="4" fill={green} />
    </svg>
  );
}

const points = [
  "Kamer, Vlaams, Waals en Brussels Parlement",
  "Alle mogelijke meerderheden uitgerekend",
  "Officiële uitslag van 9 juni 2024",
];

export default function Image() {
  const W = 340;
  const seats = hemicycle(W);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: `linear-gradient(135deg, ${green} 0%, ${greenDark} 100%)`,
        color: "#fff",
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{ display: "flex", flexDirection: "column", flex: 1, gap: 28 }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <LogoMark px={64} />
          <div style={{ fontSize: 40, fontWeight: 700 }}>Formateur</div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -1.5,
          }}
        >
          <span>Bouw je eigen</span>
          <span>meerderheid.</span>
        </div>
        <div
          style={{ display: "flex", fontSize: 26, color: mint, maxWidth: 560 }}
        >
          Kies partijen en zie meteen of je coalitie de helft plus één haalt.
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {points.map((p) => (
            <div
              key={p}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 22,
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  background: mint,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5 6.5 12 13 4.5"
                    fill="none"
                    stroke={greenDark}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              {p}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: 400,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: "#fff",
            color: "#16302A",
            borderRadius: 24,
            padding: "28px 30px 26px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              color: "#5B716B",
              marginBottom: 14,
            }}
          >
            Voorbeeld: Arizona in de Kamer
          </div>
          <div style={{ display: "flex", position: "relative" }}>
            <svg
              width={W}
              height={W / 2 + 12}
              viewBox={`0 0 ${W} ${W / 2 + 12}`}
              aria-hidden="true"
            >
              {seats.map((s) => (
                <circle
                  key={`${s.x.toFixed(1)}-${s.y.toFixed(1)}`}
                  cx={s.x}
                  cy={s.y}
                  r={7}
                  fill={s.on ? s.color : "#DCE3E1"}
                />
              ))}
            </svg>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 44,
                  fontWeight: 800,
                  color: green,
                  letterSpacing: -1,
                  lineHeight: 1,
                }}
              >
                {COALITION}
              </div>
              <div style={{ display: "flex", fontSize: 18, color: "#5B716B" }}>
                {`van ${TOTAL} zetels`}
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 16,
              fontSize: 21,
              fontWeight: 700,
              color: green,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M3 8.5 6.5 12 13 4.5"
                fill="none"
                stroke={green}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Meerderheid
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 22,
            fontSize: 22,
            color: mint,
          }}
        >
          Gratis · zonder account
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 72,
          bottom: 40,
          fontSize: 22,
          color: mint,
          opacity: 0.85,
        }}
      >
        formateur.sennedewever.be
      </div>
    </div>,
    size,
  );
}
