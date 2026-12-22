# STILLWORLD page review

[Hosted edition 10](work/hosted-10/README.md) removes the trailer and the listening control by request. The [desktop](work/hosted-10/qa/public-page/chromium-story.jpg) and [mobile](work/hosted-10/qa/public-page/webkit-story.jpg) captures and [interaction checks](work/hosted-10/qa/public-page/report.json) reflect this change. The comparison below records release 09.

The [approved concept](outputs/STILLWORLD-Connected-Page-Concept.png) is a 725 × 2170 pixel full desktop page. I compared it next to the [725 × 2189 browser capture](work/connected-page/qa/render/725.jpg) at 1× with a 725 × 900 viewport. Both show the unplayed Glass Ray view, Pip selected, sound off and the trailer closed. The page runs 19 pixels longer with the real controls. A [1450 × 4370 capture](work/connected-page/qa/render/1450.jpg) shows the full desktop composition at 1× in a 1450 × 980 viewport. At half size it matches the design width. The gold active marker follows Glass Ray, correcting the original concept’s Open sea marker.

## Iterations

- The first [desktop draft](work/connected-page/qa/draft.jpg) clipped the wire quotation at the right edge. The end of the headline and the trailer link crossed bright masonry. I reduced the quote to fit the original three lines, feathered the left of the artwork and shifted the closing punctuation away from the kitchen window. The [new desktop image](work/connected-page/qa/render/1450.jpg) shows all three lines and the complete actions.
- The first widescreen layout placed part of the Play control below the fold. I tightened the spacing at wide aspect ratios. Both controls are visible in the [1280 × 720 opening](work/connected-page/qa/render/1280-top.jpg). The [390 × 844 opening](work/connected-page/qa/render/390-top.jpg) keeps the logo, town, heart, premise and trailer together. The [phone page](work/connected-page/qa/render/390.jpg) keeps all eight travelers in the frame and places the interaction below.
- The production illustrations were rebuilt from the selected image. Individual brushwork differs, especially on the sky, airship and the dinner scene. The title uses the game's gold logo. The three gameplay panels use the [recorded game](work/connected-page/record/report.json). The [desktop deck fight](work/connected-page/qa/render/chromium-ray.jpg) and [mobile deck fight](work/connected-page/qa/render/webkit-ray.jpg) show the actual commands and portraits.

## Interaction checks

[Local results](work/connected-page/qa/render/report.json) cover 320, 390, 701, 725, 768, 1280, 1440 and 1450 CSS pixels. Chromium and WebKit exercised score and trailer handoff, the reply, chapter playback, pause, resume, individual stage playback, all eight quotes, the door, the motion preference and desktop or mobile link behavior. No page errors or failed resources were observed. An isolated WebKit test approximates iPhone behavior. The phone layout was not tested on physical iPhone hardware.

The homepage link was compared in the [press](work/connected-page/home/qa/preview-press-1440.png), [workbench](work/connected-page/home/qa/preview-workbench-390.png) and [midnight](work/connected-page/home/qa/preview-midnight-390.png) themes. The [change](work/connected-page/home/qa/home.diff) retains the header type, project links and theme switcher and includes a fallback for disabled JavaScript.

final result: passed
