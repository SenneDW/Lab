/**
 * On narrow screens the details panel sits below the map, out of sight. After a tap on the map,
 * scroll just far enough to show it. On wide screens it is already beside the map.
 */
export function revealBelowMap(el: HTMLElement | null) {
  if (!el || window.matchMedia("(min-width: 1024px)").matches) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  requestAnimationFrame(() =>
    el.scrollIntoView({
      block: "nearest",
      behavior: reduce ? "auto" : "smooth",
    }),
  );
}
