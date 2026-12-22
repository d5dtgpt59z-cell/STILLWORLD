# STILLWORLD · Combat verification

**Build 01 · 16 December 2026**  
These are scripted runs. First-time player difficulty, understanding of the first relay and the combined opening’s pacing still need a human playthrough.

## Offline build

[Keyboard results](input.json) record the standalone file’s hash, browser versions and checks. Playwright sent key events with a controlled display clock in Chromium, WebKit and Firefox. Firefox also exercised reduced motion. Each run covered both field detours, alert and retreat, contact, both victories, returned fields, retry, defeat, pause, cancel, Active timing, Tab, mute and reset. The tests rejected network requests and checked that clicks and arrow keys did not move Venn.

[Bridge approach](alert.png) · [First command](opening.png) · [Pause guide](guide.png) · [Last Toll](last-toll.png) · [Phase II](phase.png) · [Defeat](loss.png) · [Bridge victory](bridge-win.png) · [Targeting](aim.png) · [Lift victory](mine-win.png)

## Balance

The [416 simulations](balance.json) compare fixed strategies at 30, 60, 120 and 144 frames per second. Wait tests added 0, 1 or 3 seconds of thinking per command. Active tests added 0 to 2 seconds in half-second steps. Across frame rates the same strategies and delays gave the same win or loss. Six Active groups had other differences, such as remaining health, when a decision landed on either side of an attack deadline.

These samples use Wait, a one-second decision delay and 60 frames per second. Times include decisions, animation and impact pauses from the first menu until the result.

| Encounter and tactic | Result | Commands | Time | HP left, Venn / Sable / Pip | Tonics used |
| --- | --- | ---: | ---: | --- | ---: |
| Keeper, repeat Attack | Lost | 17 | 78 s | 0 / 0 / 0 | 0 |
| Keeper, favor skills | Won | 17 | 84 s | 118 / 0 / 0 | 0 |
| Keeper, read warnings and Guard | Won | 16 | 72 s | 230 / 125 / 130 | 0 |
| Lift, attack Slagback first | Won | 14 | 61 s | 14 / 109 / 119 | 0 |
| Lift, favor skills against Slagback | Won | 9 | 39 s | 158 / 175 / 152 | 0 |
| Lift, stop the bat and Guard | Won | 11 | 44 s | 158 / 175 / 152 | 0 |

The bridge tests reward protecting the whole party. At the lift, attacking the bat first prevents Shift Change, while taking advantage of the faster charge with a relay can win sooner. These are two viable answers to the same encounter.

The engine tests also cover revival, repeated commands, invalid targets, damage rounding, changes in speed, both orders of enemy defeat, a pending Shift Change losing its target and an unanswered Active battle.

## Visual and audio review

A second reviewer played both encounters and inspected the battle states. The review caught a phase effect extending below the interface, a lingering Guard icon after victory, confusing Survey wording and an ambiguous block message during Last Toll. Each was fixed and checked again. The final party forecast gives the maximum per hero. In the captured Last Toll, Venn blocks, Sable takes 38 and Pip guards for 10.

[Bridge sequence](bridge.png) · [Lift sequence](mine.png) · [Frame, audio and asset report](capture.json)

The [gameplay clip](../../STILLWORLD-Battle-System.mp4) shows the opening exchanges of both fights using timed keyboard input and a fixed capture clock. It switches encounters from the guide. The clip contains 2,034 frames at 960 × 540 and 60 fps, with matching 33.9-second video and stereo audio streams. A separate short headless Chromium check measured field movement at about 60 fps. Hardware performance across a full game session remains untested.
