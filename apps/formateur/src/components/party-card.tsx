import { useId } from "react";
import { type PartyId, parties } from "@/lib/elections";
import { economicLabel, profiles, socialLabel } from "@/lib/party-profiles";
import { cn } from "@/lib/utils";

const W = 380;
const PAD = 16;
const INNER = W - PAD * 2;

/** Rough text width in px for the site font; SVG text cannot measure itself before render. */
const textWidth = (s: string, size: number) => s.length * size * 0.56;

/** Greedy word wrap on an estimated width. */
function wrap(text: string, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Lays out pills left to right, starting a new row when one does not fit. */
function pillRows(labels: string[], size: number, pad: number, gap: number) {
  const pills: { label: string; x: number; row: number; w: number }[] = [];
  let x = 0;
  let row = 0;
  for (const label of labels) {
    const w = textWidth(label, size) + pad * 2;
    if (x > 0 && x + w > INNER) {
      x = 0;
      row++;
    }
    pills.push({ label, x, row, w });
    x += w + gap;
  }
  return { pills, rows: row + 1 };
}

function Fact({
  x,
  y,
  label,
  value,
}: {
  x: number;
  y: number;
  label: string;
  value: string;
}) {
  return (
    <>
      <text
        x={x}
        y={y}
        fontSize="9.5"
        letterSpacing="0.06em"
        className="fill-muted-foreground uppercase"
      >
        {label}
      </text>
      <text
        x={x}
        y={y + 16}
        fontSize="12.5"
        className="fill-foreground font-medium"
      >
        {value}
      </text>
    </>
  );
}

const AXIS_H = 64;
const AXIS_X0 = PAD + 6;
const AXIS_X1 = W - PAD - 6;

/** One left–right scale: a title and label on top, the bar with a marker, end words below. */
function Axis({
  y,
  title,
  label,
  value,
  ends,
  color,
}: {
  /** Top of this block. */
  y: number;
  title: string;
  label: string;
  /** 0 (left) to 100 (right). */
  value: number;
  ends: [string, string];
  color: string;
}) {
  const barY = y + 40;
  const markerX = AXIS_X0 + ((AXIS_X1 - AXIS_X0) * value) / 100;
  return (
    <>
      <text
        x={PAD}
        y={y + 22}
        fontSize="9.5"
        letterSpacing="0.06em"
        className="fill-muted-foreground uppercase"
      >
        {title}
      </text>
      <text
        x={W - PAD}
        y={y + 22}
        fontSize="13"
        textAnchor="end"
        className="fill-foreground font-semibold"
      >
        {label}
      </text>
      <line
        x1={AXIS_X0}
        x2={AXIS_X1}
        y1={barY}
        y2={barY}
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-foreground/12"
      />
      {[0, 25, 50, 75, 100].map((t) => {
        const x = AXIS_X0 + ((AXIS_X1 - AXIS_X0) * t) / 100;
        return (
          <line
            key={t}
            x1={x}
            x2={x}
            y1={barY - 5}
            y2={barY + 5}
            strokeWidth="1"
            className="stroke-foreground/25"
          />
        );
      })}
      {(
        [
          [AXIS_X0, "start", ends[0]],
          [(AXIS_X0 + AXIS_X1) / 2, "middle", "centrum"],
          [AXIS_X1, "end", ends[1]],
        ] as const
      ).map(([x, anchor, word]) => (
        <text
          key={word}
          x={x}
          y={barY + 20}
          fontSize="9.5"
          textAnchor={anchor}
          className="fill-muted-foreground"
        >
          {word}
        </text>
      ))}
      {/* Outline, so dark party colors stay visible on a dark card. */}
      <circle
        cx={markerX}
        cy={barY}
        r="10"
        fill="none"
        strokeWidth="1.25"
        className="stroke-foreground/40"
      />
      <circle
        cx={markerX}
        cy={barY}
        r="7.5"
        strokeWidth="2.5"
        className="stroke-card"
        style={{ fill: color }}
      />
    </>
  );
}

/**
 * A party's info card, drawn as one SVG: name and seats on the party color, its place on
 * the overall and economic left–right axes and progressive–conservative, a few facts, what it is known for and a line of context.
 */
export function PartyCard({
  id,
  seats,
  className,
}: {
  id: PartyId;
  /** Seats in the parliament on screen; left out when not given. */
  seats?: number;
  className?: string;
}) {
  const clip = useId();
  const party = parties[id];
  const p = profiles[id];

  const header = 66;
  const about = wrap(p.about, 12.5, INNER);
  const aboutY = header + 40;
  const axesY = aboutY + about.length * 18;
  const factsY = axesY + AXIS_H * 3 + 20;
  const themesY = factsY + 152;
  const { pills, rows } = pillRows(p.themes, 11, 9, 6);
  const pillH = 22;
  const blurbY = themesY + 14 + rows * (pillH + 6) + 14;
  const blurb = wrap(p.blurb, 12, INNER);
  const linkY = blurbY + blurb.length * 17 + 18;
  const H = linkY + 22;
  const host = new URL(p.website).hostname.replace(/^www\./, "");

  const showFull = party.fullName !== party.name;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("w-full", className)}
      role="img"
      aria-label={`${party.name}: ${p.position.toLowerCase()}, economisch ${economicLabel(p.economic).toLowerCase()}, maatschappelijk ${socialLabel(p.social).toLowerCase()}, ${p.family}. ${p.blurb}`}
    >
      <defs>
        <clipPath id={clip}>
          <rect width={W} height={H} rx="14" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width={W} height={H} className="fill-card" />
        <rect width={W} height={header} style={{ fill: party.color }} />

        {/* Header: name, full name and seats */}
        <g style={{ fill: party.ink }}>
          <text
            x={PAD}
            y={showFull ? 31 : 40}
            fontSize="20"
            className="font-semibold"
          >
            {party.name}
          </text>
          {showFull && (
            <text x={PAD} y={50} fontSize="10.5" opacity="0.85">
              {party.fullName}
            </text>
          )}
          {seats !== undefined && (
            <>
              <text
                x={W - PAD}
                y={showFull ? 31 : 36}
                fontSize="20"
                textAnchor="end"
                className="font-semibold tabular-nums"
              >
                {seats}
              </text>
              {!showFull && (
                <text
                  x={W - PAD}
                  y={51}
                  fontSize="10.5"
                  textAnchor="end"
                  opacity="0.85"
                >
                  {seats === 1 ? "zetel" : "zetels"}
                </text>
              )}
            </>
          )}
        </g>

        {/* What the party is */}
        <text
          x={PAD}
          y={header + 22}
          fontSize="9.5"
          letterSpacing="0.06em"
          className="fill-muted-foreground uppercase"
        >
          Over de partij
        </text>
        <text fontSize="12.5" className="fill-foreground">
          {about.map((line, i) => (
            <tspan key={line} x={PAD} y={aboutY + i * 18}>
              {line}
            </tspan>
          ))}
        </text>

        {/* Overall and economic left–right, progressive–conservative */}
        <Axis
          y={axesY}
          title="Algemeen"
          label={p.position}
          value={party.spectrum}
          ends={["links", "rechts"]}
          color={party.color}
        />
        <Axis
          y={axesY + AXIS_H}
          title="Economisch"
          label={economicLabel(p.economic)}
          value={p.economic}
          ends={["meer overheid", "vrije markt"]}
          color={party.color}
        />
        <Axis
          y={axesY + AXIS_H * 2}
          title="Maatschappelijk"
          label={socialLabel(p.social)}
          value={p.social}
          ends={["progressief", "conservatief"]}
          color={party.color}
        />

        {/* Facts */}
        <Fact
          x={PAD}
          y={factsY}
          label={p.chair.includes(" en ") ? "Voorzitters" : "Voorzitter"}
          value={p.chair}
        />
        <Fact x={PAD} y={factsY + 36} label="Stroming" value={p.family} />
        <Fact x={PAD} y={factsY + 72} label="Opgericht" value={p.founded} />
        <Fact
          x={PAD + INNER / 2 + 4}
          y={factsY + 72}
          label="Actief in"
          value={p.region}
        />
        <Fact x={PAD} y={factsY + 108} label="Europees" value={p.euGroup} />

        {/* Known for */}
        <text
          x={PAD}
          y={themesY}
          fontSize="9.5"
          letterSpacing="0.06em"
          className="fill-muted-foreground uppercase"
        >
          Bekend om
        </text>
        {pills.map((pill) => {
          const y = themesY + 10 + pill.row * (pillH + 6);
          return (
            <g key={pill.label}>
              <rect
                x={PAD + pill.x}
                y={y}
                width={pill.w}
                height={pillH}
                rx={pillH / 2}
                style={{ fill: party.color, stroke: party.color }}
                fillOpacity="0.14"
                strokeOpacity="0.45"
              />
              <text
                x={PAD + pill.x + pill.w / 2}
                y={y + 15}
                fontSize="11"
                textAnchor="middle"
                className="fill-foreground font-medium"
              >
                {pill.label}
              </text>
            </g>
          );
        })}

        {/* Context */}
        <text fontSize="12" className="fill-muted-foreground">
          {blurb.map((line, i) => (
            <tspan key={line} x={PAD} y={blurbY + i * 17}>
              {line}
            </tspan>
          ))}
        </text>
      </g>
      <rect
        x="0.5"
        y="0.5"
        width={W - 1}
        height={H - 1}
        rx="13.5"
        fill="none"
        className="stroke-border"
      />

      {/* Website, with a tall transparent hit area for touch */}
      <a
        href={p.website}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Website van ${party.name} (opent in een nieuw tabblad)`}
        className="group outline-none"
      >
        <rect
          x={PAD - 6}
          y={linkY - 23}
          width={textWidth(`${host} ↗`, 12.5) + 12}
          height={36}
          rx="6"
          fill="transparent"
          className="group-focus-visible:stroke-ring"
          strokeWidth="2"
        />
        <text
          x={PAD}
          y={linkY}
          fontSize="12.5"
          className="fill-primary font-medium group-hover:underline"
        >
          {host} ↗
        </text>
      </a>
    </svg>
  );
}
