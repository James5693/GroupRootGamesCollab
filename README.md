# Woodland Almanac

How the factions do in our Root games: win rates, scores, maps and card decks, with no players, seasons or league. It's a faction-only version of Crown of the Woods.

Games are logged in a Google Sheet that only you can edit. The app reads the sheet each time it opens, so everyone's phone shows the latest games. It works offline with the last games it loaded.

## Set it up (about 10 minutes, once)

### 1. Make the Google Sheet

You can skip this and use your Crown of the Woods sheet: the app ignores the Player column, and doesn't need the Seasons tab.

1. Upload `sheet-template/Woodland Almanac sheet.xlsx` to Google Drive.
2. Open it, then choose **File > Save as Google Sheets**. Use the new Google Sheets copy from now on.
3. Keep it shared with no one, or view-only. Anyone who can edit it can change the games.

### 2. Publish the Games tab

1. In the Google Sheet, choose **File > Share > Publish to web**.
2. On the **Link** tab, change "Entire document" to **Games**, and "Web page" to **Comma-separated values (.csv)**.
3. Select **Publish** and copy the link. It ends in `output=csv`.

The published link is read-only. Anyone who has it can see the games, but nothing else in your Drive. Your Crown of the Woods sheet's Games link works as it is.

### 3. Add the link to the app

Open `config.js`, paste the link between the quotes on the `csvUrl` line, and set `useSheet` to `true`:

```js
useSheet: true,
csvUrl: "https://docs.google.com/spreadsheets/d/e/....../pub?gid=0&single=true&output=csv",
```

`useSheet: false` shows the sample games instead, without losing your link.

### 4. Put it on GitHub Pages

1. Create a new public repository, for example `woodland-almanac`.
2. Upload everything in this folder, keeping the `icons` and `fonts` folders as they are. The `sheet-template` folder is optional.
3. In the repository, go to **Settings > Pages**, set the source to **Deploy from a branch**, choose `main` and `/ (root)`, and save.
4. After a minute or two the app is at `https://YOUR-USERNAME.github.io/woodland-almanac/`.

### 5. Add it to the home screen

On an iPhone, open the link in Safari, tap **Share**, then **Add to Home Screen**. On Android, open it in Chrome and choose **Add to Home screen** from the menu. It shows as **Almanac**.

## Logging a game

Add one row per faction to the **Games** tab:

| Game | Started | Finished | Faction | Result | Score | Map | Deck | Notes |
|---|---|---|---|---|---|---|---|---|
| 12 | 2027-03-01 | 2027-03-09 | Eyrie Dynasties | Won (points) | 30 | Winter | Standard | |
| 12 | | | Marquise de Cat | | 24 | | | |
| 12 | | | Vagabond (Tinker) | | 19 | | | |
| 12 | | | Lizard Cult | | 17 | | | |

- Every faction in the same game shares a game number.
- The start and finish dates, map and deck only need to go on the first row of the game.
- Only winners get a result. In a coalition, both factions get **Won (coalition)**. You can also type a place, like `3rd`, if there's no score.
- Put in the winning score for a points win, and both scores for a coalition. Leave it blank for a dominance winner.
- For the Vagabond, pick the one with its character, like `Vagabond (Tinker)`, so the app can show how each character does. Two Vagabonds in a game is fine.
- **Deck** is Standard or Exiles and Partisans ("E&P" works too).
- Leave **Finished** blank while a game is still being played. It joins the stats once it has a winner.
- Short names work for factions and maps: Cats, Birds, Moles, Rats, Frogs and so on.
- **Notes** are for you; the app doesn't show them.

## What it shows

- **Almanac (home):** games played, how many of the 13 factions have been played, the average winning margin, how long a game takes, the top factions and the next game's setup.
- **Factions:** every faction by win rate, games played or average score, and which factions haven't been played yet.
- **A faction's page:** win rate, fair share, average score and finish, its last 10 finishes, how it wins, each Vagabond character, how it does on each map, with each deck, in each game size and against each other faction, and its best score.
- **Stats:** maps, a factions-by-map grid, decks, game sizes, scores by finishing place, how close games are, common line-ups, game length, Vagabond characters and games over time.
- **Game setup:** the rules every game follows, and the map and deck to play next.

The picker at the top switches between years and All time.

It's all group stats: there are no player names, and no page for a single game. Games still being played are left out until they have a winner.

**Fair share** is the win rate a faction would have if every faction in its games were equally likely to win: 25% in a four-faction game, 33% in a three-faction game. A faction above its fair share is doing better than its luck. The line on each win-rate bar marks it.

**Winning margin** is the winner's score minus the best score that didn't win, in games won on points. **How close** on Stats shows how those margins spread out.

## Game setup

The Game setup page (from the Next game card on Home) lists the rules every game follows and picks the next map and card deck. It picks whichever has been used least this year, counting games still being played, so the maps and decks even out. The rules and the maps and decks it picks between are in `config.js` (`setupRules`, `setupMaps`, `setupDecks`).

## Updating the app

Upload the changed files over the old ones on GitHub. Phones pick up the new version the next time the app opens with a connection.

## Files

- `index.html`, `app.js`: the app.
- `config.js`: your sheet link and settings.
- `demo-data.js`: the sample games.
- `sw.js`, `manifest.webmanifest`, `icons/`, `fonts/`: home-screen install and offline use. The heading font is Alegreya, under the SIL Open Font Licence (`fonts/OFL.txt`).
- `sheet-template/`: the Google Sheet template.
