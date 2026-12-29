# Zoomies Simulator

A free browser game by GrayRose Creations. You play a dog with the zoomies: run fast, don't crash, don't get caught. It is one plain page, `index.html`. There is nothing to install or build.

- **Put it online:** Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
- **Change the feel:** the `TUNE` block near the top of the script holds speed, turning, grip and point values.
- **Change the dogs:** the `SIZES` block sets the Easy (small), Normal (medium) and Hard (big) dogs.
- **Change levels:** `LEVELS` lists each level's rooms, start tile, seconds, clutter and number of owners. Rooms, doors and furniture are in `ROOMS`, `DOORS` and `FURN`.
- **Saved progress:** best scores and unlocked levels are kept in each player's own browser, separately for each difficulty.
- **Music:** `CHASE` plays during a level and `STROLL` plays in the menus. Both are written as note names, one line per bar. The sound engine above them is the same one the other games use, and so is each player's volume choice.
