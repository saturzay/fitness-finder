// Search settings. Change these to suit you.
export const config = {
  origin: { name: 'Mountain View Caltrain', lat: 37.3946, lng: -122.0763 },
  // Max drive time per source, in minutes.
  maxDriveMinutes: { studio: 15, ymca: 20 },
  // Classes whose title or category match this are dropped.
  excludePattern: /\b(yoga|yogilates|vinyasa|hatha|yin yoga|ashtanga|bikram|kundalini|sculpt flow|power flow)\b/i,
  // Calendar items that are not adult classes.
  notAClassPattern: /\b(book a|tour|party|deposit|demo|meet-?up|lead check|after school|kids?|youth|teens?|ages \d|open bar|bring a friend|package|clinic)\b/i,
  // Class types for the type filter. A class can match more than one.
  typePatterns: {
    cycle: /\b(cycl\w*|rpm|spin\w*|sprint|ride)\b/i,
    dance: /\b(danc\w*|zumba|ballet|pointe|repertoire|pas de deux|bolly\w*|hip ?hop|u-?jam|bodyjam|vivasia|salsa|jazz|tap|contemporary)\b/i,
  },
  // GUESS: classes that match this are "Chill / restore". All others are "Exercise".
  chillPattern: /\b(bodybalance\w*|qigong|tai chi|feldenkrais|mindful\w*|stretch\w*|restor\w*|recover\w*|mobility|foam[- ]?roll\w*|meditat\w*|sound bath|breath\w*|gentle|slow|release|relax\w*|massage|recharge)\b/i,
};
