"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useState } from "react";

export type GalleryShot = { src: string; caption: string };

const iconButton =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-md border text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ScreenshotGallery({ shots }: { shots: GalleryShot[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;
  const shot = open ? shots[index] : null;
  const many = shots.length > 1;

  const step = (delta: number) =>
    setIndex((i) =>
      i === null ? i : (i + delta + shots.length) % shots.length,
    );

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shots.map((s, i) => (
          <figure key={s.src} className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Vergroot: ${s.caption}`}
              className="cursor-zoom-in rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {/* biome-ignore lint/performance/noImgElement: static screenshots served as-is */}
              <img
                src={s.src}
                alt={s.caption}
                loading="lazy"
                className="aspect-[16/10] w-full rounded-lg border bg-muted object-cover object-top transition-shadow hover:shadow-md"
              />
            </button>
            <figcaption className="text-sm text-muted-foreground">
              {s.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) setIndex(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1);
              if (e.key === "ArrowLeft") step(-1);
            }}
            // One size for every screenshot: as wide as the screen allows, but
            // short enough that the 16:10 image, arrows and header fit.
            className="fixed top-1/2 left-1/2 z-50 flex w-[min(calc(100vw-2rem),76rem,calc((100dvh-14rem)*1.6+7rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-2xl outline-hidden transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
          >
            {shot && (
              <>
                <div className="flex items-center gap-3 border-b px-4 py-3">
                  <Dialog.Title className="min-w-0 flex-1 truncate text-sm font-medium">
                    {shot.caption}
                  </Dialog.Title>
                  {many && (
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {(index ?? 0) + 1} / {shots.length}
                    </span>
                  )}
                  <Dialog.Close aria-label="Sluiten" className={iconButton}>
                    <X className="size-4" />
                  </Dialog.Close>
                </div>

                <div className="flex items-center gap-2 p-3 sm:gap-3 sm:p-5">
                  {many && (
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Vorige afbeelding"
                      className={iconButton}
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                  )}
                  {/* Same frame for every screenshot: other shapes get bars. */}
                  <div className="relative aspect-[16/10] min-w-0 flex-1 overflow-hidden rounded-lg border bg-muted">
                    {/* biome-ignore lint/performance/noImgElement: static screenshots served as-is */}
                    <img
                      src={shot.src}
                      alt={shot.caption}
                      className="absolute inset-0 size-full object-contain"
                    />
                  </div>
                  {many && (
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Volgende afbeelding"
                      className={iconButton}
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  )}
                </div>
              </>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
