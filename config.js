// Woodland Almanac settings.
window.ALMANAC_CONFIG = {
  // false shows the sample games, so you can try things out; your link below is kept.
  // Set it to true to show your own games from the sheet.
  useSheet: false,

  // Paste your Google Sheet's "Publish to web" CSV link for the Games tab between the quotes.
  // A sheet with a Player column works too: the app ignores it.
  csvUrl: "",

  // Which year the app opens on. "auto" opens on this year, or the latest year with games.
  // Use a year (2027) or "all" to fix it. Everyone can still switch with the picker.
  defaultYear: "auto",

  // Set to true if your sheet writes dates month first (03/14/2027).
  usDates: false,

  // Game setup page: the rules every game follows, and the maps and card decks the app picks
  // between for the next game. It suggests whichever has been used least this year.
  setupRules: [
    "Advanced setup",
    "Two landmarks",
    "No hirelings excluded",
    "No factions excluded",
    "The map and card deck the app picks below"
  ],
  setupMaps: ["Autumn", "Winter", "Lake", "Mountain"],
  setupDecks: ["Standard", "Exiles and Partisans"]
};
