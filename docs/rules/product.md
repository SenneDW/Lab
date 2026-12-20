# Product

Every app in the Lab answers one concrete question ordinary people in Belgium have
("Which government is possible?", "What can I afford to buy?") and does it better than what
already exists.

## Promises

- **Free, no account, no email address.** No login, no newsletter pop-up.
- **Data stays in the browser.** No backend of our own for user data; what the app remembers
  lives in localStorage or in the URL.
- **Visits are counted anonymously, without cookies.** `<LabAnalytics />` (from
  `@lab/shared/analytics`) loads Umami, which counts visits and pages, and pings the Lab
  site's `/api/presence` for the live "Nu … in het Lab" counter: only the site and a random
  id per tab, gone after a minute or so. Nothing else about the visitor is stored, and the
  footer says visits are counted.
- **Share with one link.** Whatever someone sets up is in the URL, so a shared link shows
  exactly the same thing.
- **Honest about sources.** Every data source is in the footer or next to the number, with a
  link. What is an estimate is called one.
- **A calculator, not advice.** The app says what it doesn't do (no prediction, no credit
  advice) right where someone could misread it.

## Every app has

- A live address at `<name>.sennedewever.be`.
- A link back to the Lab (lab.sennedewever.be): `<LabLink />` (from `@lab/shared/lab-link`) in
  the nav bar next to the theme toggle, plus a line in the footer. And the shared theme
  (see [design.md](design.md)).
- `<LabAnalytics site="…" umamiWebsiteId={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID} />` at the
  end of `<body>` in the root layout, with its own Umami website id set in that Vercel project.
  A new app also gets an entry in `labSites` (`@lab/shared/lab-urls`), or its pings are refused.
- A README that is a Dutch product page: `docs/hero.svg` at the top (1200 × 420), a
  "Ken je dat?" section, three steps, screenshots in `docs/screenshots/` (WebP, at most 1600 px
  wide, quality about 80), a *Meer uit het Lab* section linking the other projects, and
  technical info at the bottom in a `<details>`. The Lab site uses those files directly.
- An Open Graph image and metadata for link previews.
- Works as well on mobile as on desktop.
