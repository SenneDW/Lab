import { heroSrc, type Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/**
 * A project's hero banner in a frame. The hero SVGs have rounded corners of their own (rx 28,
 * for the READMEs on GitHub), so the image is zoomed in by 4%: its corners fall outside the
 * frame and only the frame decides which corners are round. On a card that is just the card's
 * top corners, and the image meets the card body with a straight edge.
 */
export function ProjectHero({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden bg-muted", className)}>
      {/* biome-ignore lint/performance/noImgElement: animated SVG banner, next/image would freeze it */}
      <img
        src={heroSrc(project)}
        alt=""
        width={1200}
        height={420}
        className="aspect-[1200/420] w-full scale-104"
      />
    </div>
  );
}
