// Search settings. Change these to suit you.
export const config = {
  origin: { name: 'Mountain View Caltrain', lat: 37.3946, lng: -122.0763 },
  // Max drive time per source, in minutes.
  maxDriveMinutes: { studio: 15, ymca: 20 },
  // Classes whose title or category match this are dropped.
  excludePattern: /\b(yoga|vinyasa|hatha|yin yoga|ashtanga|bikram|kundalini|sculpt flow|power flow)\b/i,
  // GUESS: classes that match this are "Chill / restore". All others are "Exercise".
  chillPattern: /\b(stretch\w*|restor\w*|recover\w*|mobility|foam[- ]?roll\w*|meditat\w*|sound bath|breath\w*|gentle|slow|release|relax\w*|massage|recharge)\b/i,
};
