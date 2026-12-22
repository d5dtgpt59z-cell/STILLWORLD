# The Tide Room · independent visual review

I reviewed rendered pixels from the local keyboard build. References in this folder are FFmpeg frame samples from the MP4, resized with nearest-neighbor when enlarged. The source stills, logs, and clips are in the adjacent movie1 and movie2 folders. Browser probes ran the standalone game in Chromium with a deterministic animation clock.

## Resolved during review

- **Bell swing, 21.33–21.93s** — The first cut swung a short duplicate rope with the rim. A smaller stationary brass fleck was visible during the interim repair. The second MP4 cleanly separates the rope, rim and clapper. Venn’s hand meets the loop, draws it down, then releases it. Compare movie1-bell.png, revisedbell.png, movie2-bell.png and movie2-pull.png.
- **Talk to Sable from directly below** — The initial stopping point at (676,377) hid Sable almost completely. The new point at (676,401) keeps her face, collar and chart visible. The gap behind her no longer allows the player to walk into her sprite. Compare one-close-talk.png with two-close-talk.png.
- **Profile contrast** — Additional warm highlights on Sable’s crown and cooler blue fabric separate her from the drawers. Her map and hair agree with the portraits.
- **Input** — On the floor, by the book, and while in conversation, clicking did not cause movement, activate the book or advance a line. Arrow keys had no effect. W, A, S and D worked. The H panel describes the keyboard controls.

## Second MP4

- **1.50–2.62s, 18.18–19.67s and 38.92–41.39s** — Stride, silhouette, cape and direction read clearly. The pass in front of Sable at 18.8s leaves her readable. See movie2-near.png and movie2-pass.png.
- **3.50–15.52s and 25.93–38.47s** — Dialogue fits, names read cleanly and the gaze direction works. Portrait blinks at 4.55s and 35.14s keep brows and scars stable.
- **15.53–17.39s** — The clock shifts seven minutes. The moving ocean, clock hands and scrolling coastline have clear separation.
- **42.25–42.55s** — Sable’s portrait arrives before Venn clears the lower right. His brief reach falls short of the pool. Consider an observation prompt, a neutral pose, and a short delay before Sable appears. See movie2-well-reach.png.
- **43.93–49.60s** — The lamp reads against the teal pool, both text lines fit, and framing settles back into exploration.

The local 49.6-second recording has 2,976 frames at 960×540 and 60 fps. Audio lasts 49.6 seconds. The 60 Hz recording is deterministic. Its separate live Chromium measurement was 60 fps over 120 frames, with a largest interval of 18.7 ms. This does not establish performance on other machines.
