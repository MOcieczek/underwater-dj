# Under the sea

A tap-to-play music toy for a one-year-old: a painted underwater scene where everyone is asleep until tapped.

- Tap a creature to wake it. It dances and plays its part; tap again and it goes back to sleep.
- Whoever wakes first decides the song.
- Hold a creature to scratch or play a fill. Hold the octopus or the crab, then let go, for a drop. Drops are rare: two at most per song, at least a minute apart.

Live at [underwater-dj.app](https://underwater-dj.app). Every push to `main` goes live there through Vercel.

## Running it

There is no build step. Serve the folder and open it:

    python3 -m http.server

## Credits

The turtle's voice is made from recordings in [VocalSet](https://doi.org/10.5281/zenodo.1442513) (Wilkins, Seetharaman, Wahl & Pardo, 2018), found in `voice/` and licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The notes are cut up and rearranged along a new melody.
