# Design

The apps look like a family: someone going from Formateur to Hypotheur recognises the style and
keeps their colour choice.

## Colour

- **All colours come from three variables** in `globals.css`: `--h` (hue), `--s`
  (saturation) and `--ah` (accent hue). Use the tokens (`bg-primary`, `text-muted-foreground`,
  `bg-card`, `border`…), never a fixed hex or Tailwind colour like `bg-emerald-600`.
  Exception: data with a meaning of its own (party colours, chart series), and then kept
  together in one file.
- **The theme is shared** through the `sdw-theme` cookie (see [../theme.md](../theme.md)). Every
  app has the same theme button with the same palettes, on the right of the navigation.
- Default palette: **emerald** (`smaragd`). Dark mode through the `dark` class on `<html>`; check
  every screen in both light and dark.
- Contrast at least WCAG AA (4.5:1 for text).

## Typography

- **Geist** for text, **Geist Mono** for code; numbers in tables and amounts use
  `tabular-nums`.
- Headings: `font-semibold tracking-tight`. One `h1` per page.
- Long text: `text-pretty`, headings `text-balance`, lines no wider than about 70 characters
  (`max-w-2xl`).

## Layout

- Navigation at the top: `border-b bg-card`, logo (`size-7`) with the name on the left, links
  next to it, theme button on the right. A menu button on mobile.
- **The navigation never moves.** The active link changes colour and background only, never
  font weight or size. `html` has `scrollbar-gutter: stable`, so short and long pages line up.
- Content in `mx-auto max-w-7xl px-4 sm:px-6`. Footer with `border-t bg-card`, sources in it.
- Mobile first: nothing may scroll horizontally at 375 px wide.

## Components

- **shadcn/ui (base-nova style) on Base UI**, icons from **lucide-react**. Check whether
  `components/ui/` already has it before building something new.
- Cards: `rounded-xl`, `bg-card`, a border or `ring-1 ring-foreground/10`, no heavy shadow.
- Buttons: one primary action per screen (`bg-primary`), the rest `outline` or `ghost`.
- Logo: a simple symbol in a rounded tile with `fill="var(--primary)"`, so it follows the
  theme colour.

## Motion

- Small and functional: sliding in, filling up, counting. At most about 0.7 s.
- Always off under `prefers-reduced-motion: reduce`.

## Accessibility

- Everything works with the keyboard, with visible focus.
- Icons without text get an `aria-label`; decorative images `alt=""`.
- Interactive targets at least 36 × 36 px on mobile.
