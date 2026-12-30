# Zoomies Simulator

A free browser game by GrayRose Creations. You play a dog with the zoomies: run fast, don't crash, don't get caught. It is a plain page: `index.html` holds the game, `js/models.js` the art and `js/scene.js` the drawing. There is nothing to install or build.

- **Put it online:** Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
- **Change the feel:** the `TUNE` block near the top of the script holds speed, turning, grip and point values.
- **Boost and jump:** in `TUNE`, `boostTop`, `boostTime` and `boostWait` set the burst and its recharge, and `jump` and `fall` set the jump. `perch` lists the furniture a dog can land on (sofas and beds).
- **Change the dogs:** the `SIZES` block sets the Easy (small), Normal (medium) and Hard (big) dogs.
- **Change levels:** `LEVELS` lists each level's rooms, start tile, seconds, clutter and number of owners. Rooms, doors and furniture are in `ROOMS`, `DOORS` and `FURN`.
- **Saved progress:** best scores and unlocked levels are kept in each player's own browser, separately for each difficulty.
- **Music:** `CHASE` plays during a level and `STROLL` plays in the menus. Both are written as note names, one line per bar. The sound engine above them is the same one the other games use, and so is each player's volume choice.
- **Graphics:** everything is a little 3D model that gets lit and turned into a sprite. Dogs (`pup`), people (`PEOPLE`), furniture and clutter are in `js/models.js`, which also runs as a background worker so sprites are painted without stopping the game. Floors, walls, light and weather are in `js/scene.js`. On a phone that can't keep up, the picture gets less sharp by itself.
- **House colours:** the four looks in `DECOR` (`js/models.js`) take turns, changing every three levels.
- **Dog breeds and collars:** both lists are in `js/dogs.js`, with notes on every setting. Add new ones at the end, because saves remember a dog or collar by its place in the list. Trails are drawn by `emit` and `bits` in `js/scene.js`.
- **Unlocking collars:** a collar's `get` says what to count and how many. The game counts things with `bump`.
- **Testing on a computer:** open the folder through a small web server (for example `python3 -m http.server`). Opened straight from a file it still works, but levels load more slowly.
- **After changing a file in `js`:** raise the `?v=` number on the three script lines in `index.html`, so players' browsers fetch the new files instead of mixing old and new.
- **Counting:** `count` in `index.html` lists what is sent to the owner's sheet after each run. The sender itself is `track.js` in the `game-hub` repo.
