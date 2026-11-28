import { parties } from "@/lib/elections";
import {
  type Member,
  ministerInfo,
  portfolioTerm,
  roleTerm,
} from "@/lib/governments";
import { cn } from "@/lib/utils";
import { Term } from "./term";

const initials = (name: string) =>
  name
    .split(/[\s-]+/)
    .filter((w) => /^[A-ZÀ-Ý]/.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

/** Round portrait from Wikimedia Commons, or initials on the party color. */
export function MinisterPhoto({
  member,
  className,
}: {
  member: Member;
  className?: string;
}) {
  const party = parties[member.party];
  const info = ministerInfo[member.name];
  const photo = info?.photo;
  const focus = info?.focus;
  const at = focus ? `${focus.x}% ${focus.y}%` : undefined;
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold ring-2",
        className,
      )}
      style={{
        background: party.color,
        color: party.ink,
        // Ring in the party color, so the party shows even on the photo.
        ["--tw-ring-color" as string]: party.color,
      }}
    >
      {photo ? (
        // biome-ignore lint/performance/noImgElement: small external thumbnail, already sized by Wikimedia
        <img
          src={photo}
          alt=""
          loading="lazy"
          className="size-full object-cover object-top"
          style={
            focus && {
              objectPosition: at,
              transformOrigin: at,
              transform: `scale(${focus.zoom})`,
            }
          }
        />
      ) : (
        initials(member.name)
      )}
    </span>
  );
}

/** One portfolio pill; a glossary hovercard when the name needs explaining. */
export function Portfolio({ name }: { name: string }) {
  const term = portfolioTerm[name];
  return (
    <li className="rounded bg-muted px-1.5 py-0.5 text-xs">
      {term ? <Term id={term}>{name}</Term> : name}
    </li>
  );
}

export function RoleLabel({ member }: { member: Member }) {
  const term = roleTerm[member.role];
  return term ? <Term id={term} cap /> : member.role;
}

/** Info card for one government member: photo, role, party, a short bio and portfolios. */
export function MinisterCard({
  member,
  government,
}: {
  member: Member;
  government: string;
}) {
  const party = parties[member.party];
  const info = ministerInfo[member.name];
  return (
    <div className="grid gap-3 overflow-hidden rounded-xl border bg-card text-card-foreground">
      <div
        className="flex items-center gap-3 p-4"
        style={{ background: party.color, color: party.ink }}
      >
        <MinisterPhoto
          member={member}
          className="size-16 text-lg ring-white/70"
        />
        <div className="grid min-w-0 gap-0.5">
          <span className="text-lg font-semibold leading-tight">
            {member.name}
          </span>
          <span className="text-sm opacity-90">
            <RoleLabel member={member} /> · {party.name}
          </span>
          <span className="text-xs opacity-75">{government}</span>
        </div>
      </div>
      <div className="grid gap-3 px-4 pb-4">
        {info?.bio && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {info.bio}
          </p>
        )}
        {member.portfolios.length > 0 && (
          <div className="grid gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Bevoegd voor
            </span>
            <ul className="flex flex-wrap gap-1">
              {member.portfolios.map((p) => (
                <Portfolio key={p} name={p} />
              ))}
            </ul>
          </div>
        )}
        {info?.url && (
          <a
            href={info.url}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-muted-foreground underline-offset-2 hover:text-primary hover:underline"
          >
            Meer op Wikipedia →
            {info.photo && (
              <span className="ml-1 opacity-75">
                (tekst en foto: Wikipedia/Wikimedia Commons)
              </span>
            )}
          </a>
        )}
      </div>
    </div>
  );
}
