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

## Open items (guesses are marked GUESS in the code)

- **YMCA data:** the schedule at https://www.ymcasv.org/group-exercise-schedule loads in the browser.
  Its data endpoint is not known yet. Until then, `data/manual/ymca.csv` is used.
- **ClassPass data:** ClassPass has no API for members. For now, add classes to
  `data/manual/classpass.csv` by hand.
- **Drive times** in `src/venues.js` are estimates, not measured.
- All rows in `data/manual/*.csv` with `sample=yes` are fake sample data.
