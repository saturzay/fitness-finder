# Fitness Finder

A small web app that merges YMCA of Silicon Valley and ClassPass class schedules
near Mountain View, CA. It drops yoga classes and venues more than 20 minutes away.

## Run

    npm start        # builds public/classes.json, then serves http://localhost:5173
    npm test

Needs Node 20 or later. No dependencies.

## How it works

1. `src/sources/*.js` load classes from each source into one shape (`src/normalize.js`).
2. `src/filters.js` merges them, drops duplicates, yoga, and far venues, and sorts by time.
3. `src/build.js` writes `public/classes.json`. The page in `public/` shows it.

Settings (origin, max drive time, excluded class words) are in `src/config.js`.

## Schedule readers

Each reader is in `src/sources/` and is listed in `src/sources/index.js`.
A reader that fails is logged and skipped. The daily GitHub Action shows which readers worked.

| Studio | Reader | Data feed |
|---|---|---|
| Movement Mountain View, Movement Sunnyvale | `movement.js` | movementgyms.com calendar feed |
| Siena Physio | `arketa.js` | Arketa public schedule widget |
| FLO Pilates | `mariana.js` | Mariana Tek public class list |
| HaoExpression | `pike13.js` | Pike13 public schedule |
| El Camino, Palo Alto, Northwest, East Palo Alto YMCA | `ymca.js` | ymcasv.org schedule widget feed |

All other studios: add classes by hand to `data/manual/classes.csv`.
ClassPass ratings are typed by hand into `data/studio-candidates.csv`. ClassPass is not read automatically.
Drive times in `data/studio-candidates.csv` are hand estimates from Mountain View Caltrain.
