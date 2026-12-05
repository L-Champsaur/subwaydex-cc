# Subwaydex

A mobile-first web app to collect the 321 stations of the Paris Métro.
Mark the stations you pass through, unlock their history, watch the map
fill in line by line, and earn explorer titles along the way.

The interface is in French.

## Features

- **Stations**: browse all 321 stations, with search (case- and
  accent-insensitive), filters by line, and sorting by name, collection
  number or line (stations in the order the trains serve them, terminus to
  terminus, with branches and loops listed separately). Swipe a station card left to mark it as visited.
- **Station page**: district, opening date, lines, history and anecdotes.
  The history is locked until you visit the station: press and hold the
  button to stamp it.
- **Collection**: your visited stations, as a list or as a binder with
  empty slots for the ones still missing; both can be sorted by name, line
  or collection number.
- **Map**: a schematic map drawn by the app, with the Seine, the
  boulevard périphérique, districts, parks and streets. Lines start grey
  and take on their colour as you visit neighbouring stations.
- **Progress**: overall and per-line progress, plus 11 explorer titles
  with medals from bronze to diamond.
- **Light and dark mode**, following the phone's setting.
- **Installable and offline**: add it to your home screen and it keeps
  working without a network, which is handy underground.

Visits are saved in a Supabase database, tied to an anonymous account
created on each device (no email, no tracking). A local copy in
`localStorage` makes the app open instantly and keep working offline;
visits stamped without a network are sent when it comes back.

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev       # development server
npm run build     # production build in dist/
npm run preview   # serve the production build
```

To set up Supabase: run `supabase/schema.sql` in your project's SQL Editor,
enable "Anonymous sign-ins" under Authentication → Sign In / Providers, then copy
`.env.example` to `.env.local` and fill in your project URL and publishable key.
For email sign-in (magic link), enable "Allow manual linking" on the same page, and under
Authentication → URL Configuration set the Site URL to the production address and add
`http://localhost:5173/**` and `https://subwaydex-cc.vercel.app/**` to the Redirect URLs.

The service worker (offline mode) is only registered in the production
build.

## Project structure

```
src/
  screens/      one file per screen (Explorer, Collection, Carte, Progression, Station)
  components/   shared UI: station list, bottom sheets, medal, stamp, icons…
  lib/          search, grouping, collection numbers, progress, titles, projection
  data/         stations, lines, histories, anecdotes, map shapes
scripts/
  build-map.mjs         downloads and simplifies the map data into src/data/map.js
  line-adjacency.json   neighbouring stations on each line
public/         favicon, app icons, web manifest, service worker
```

To rebuild the map data (requires network access):

```bash
node scripts/build-map.mjs
```

Downloads are cached in `scripts/.map-cache/`, which is git-ignored.

## Data sources and licences

| Data | Source | Licence |
|---|---|---|
| Stations, coordinates, line tracks and colours | Île-de-France Mobilités | ODbL |
| District boundaries | Ville de Paris | ODbL |
| Seine, boulevard périphérique, streets, parks | © OpenStreetMap contributors | ODbL |
| Opening dates, histories, anecdotes | Written from French Wikipedia articles | CC BY-SA |
| Instrument Sans and Instrument Serif fonts | Fontsource | SIL Open Font License |

`src/data/map.js` is a database derived from ODbL sources and is
distributed under the [ODbL](https://opendatacommons.org/licenses/odbl/).
The app credits every source on its "À propos" screen.

## Licence

No licence has been chosen for the code yet.
