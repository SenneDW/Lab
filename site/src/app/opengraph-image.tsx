import { ImageResponse } from "next/og";

export const alt =
  "Lab: kleine, gratis webapps die één vraag goed beantwoorden. Formateur, Hypotheur en meer.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const green = "#0B6E57";
const greenDark = "#07463A";
const mint = "#D7EFE6";

function Flask({ px, bg, fg }: { px: number; bg: string; fg: string }) {
  return (
    <svg width={px} height={px} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={bg} />
      <path
        d="M26 14h12M28 14v12L17 46a4 4 0 0 0 3.5 6h23a4 4 0 0 0 3.5-6L36 26V14"
        fill="none"
        stroke={fg}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.4 38h19.2l5.4 9.6a3 3 0 0 1-2.6 4.4H19.6a3 3 0 0 1-2.6-4.4z"
        fill={fg}
      />
    </svg>
  );
}

function HemicycleMark({ px }: { px: number }) {
  return (
    <svg width={px} height={px} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={green} />
      <path
        d="M12 44a20 20 0 0 1 40 0"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.35"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M12 44a20 20 0 0 1 26.8-18.8"
        fill="none"
        stroke="#fff"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="32" cy="44" r="4" fill="#fff" />
    </svg>
  );
}

function HouseMark({ px }: { px: number }) {
  return (
    <svg width={px} height={px} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={green} />
      <path
        d="M14 31 32 16l18 15"
        fill="none"
        stroke="#fff"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 28v18a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3V28"
        fill="none"
        stroke="#fff"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <rect x="24.5" y="38" width="4" height="7" rx="1.2" fill="#fff" />
      <rect x="30" y="34" width="4" height="11" rx="1.2" fill="#fff" />
      <rect x="35.5" y="30" width="4" height="15" rx="1.2" fill="#fff" />
    </svg>
  );
}

const apps = [
  {
    name: "Formateur",
    question: "Welke regering is er mogelijk?",
    mark: <HemicycleMark px={56} />,
  },
  {
    name: "Hypotheur",
    question: "Wat mag mijn eerste huis kosten?",
    mark: <HouseMark px={56} />,
  },
];

export default function Image() {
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
          <Flask px={64} bg="#fff" fg={green} />
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>
            Lab
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 60,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -1.5,
          }}
        >
          <span>Kleine webapps</span>
          <span>die één vraag goed</span>
          <span>beantwoorden.</span>
        </div>
        <div
          style={{ display: "flex", fontSize: 26, color: mint, maxWidth: 560 }}
        >
          Gratis, zonder account, je gegevens blijven in je browser.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 20,
          width: 450,
        }}
      >
        {apps.map((app) => (
          <div
            key={app.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              background: "#fff",
              color: "#16302A",
              borderRadius: 24,
              padding: "24px 28px",
              boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
            }}
          >
            {app.mark}
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 30,
                  fontWeight: 700,
                  color: green,
                }}
              >
                {app.name}
              </div>
              <div style={{ display: "flex", fontSize: 20, color: "#5B716B" }}>
                {app.question}
              </div>
            </div>
          </div>
        ))}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 4,
            fontSize: 22,
            color: mint,
          }}
        >
          … en wat er nog bij komt
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 72,
          bottom: 40,
          display: "flex",
          fontSize: 22,
          color: mint,
          opacity: 0.85,
        }}
      >
        lab.sennedewever.be
      </div>
    </div>,
    size,
  );
}
