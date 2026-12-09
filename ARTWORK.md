# Artwork and motion

## Scientific imagery

| Asset | Where it appears |
| --- | --- |
| [cells.jpg](site/assets/cells.jpg) | Fluorescence microscopy in the About page introduction |
| [networking-dinner.png](site/assets/networking-dinner.png) | User-supplied networking dinner photograph in the homepage About section, displayed in its original square composition |
| [neuron.jpg](site/assets/neuron.jpg), [scanner.jpg](site/assets/scanner.jpg), [heart.jpg](site/assets/heart.jpg) | Scientific artwork for the Hackathons, Excursions and After Hours cards, respectively |
| [next-up-art.png](site/assets/next-up-art.png) | User-supplied red and blue artwork in the homepage Next Up card |
| [scan.jpg](site/assets/scan.jpg) | Cyan axial head scan with red vessels shown beside its event on the Events page, including in the archive |
| [get-involved-lab.jpg](site/assets/get-involved-lab.jpg) | User-supplied lab image behind the homepage’s Get involved section |

The homepage uses existing scientific images as replaceable artwork. [home.css](site/home.css) controls responsive crops, shifts the neuron and scanner tones toward the hero palette and darkens the lab image with a uniform overlay for text legibility. The dinner photograph, microscopy, Next Up artwork and scan images have descriptive `alt` text. The homepage About section uses small decorative red and blue SVG line icons alongside the discipline names, with a softly glowing white cross for Medicine and a deep-green dollar sign for Business. The event card art and lab backdrop are decorative. The About board portraits are illustrative preview assets.

Careers cards use decorative, schematic street patterns for [Helsinki](site/assets/careers-helsinki.svg), [Espoo](site/assets/careers-espoo.svg) and [Oulu](site/assets/careers-oulu.svg). The artwork fades into the top of each card, with the actual location shown as text beside the employer.

[careers.html](site/careers.html) reuses one static branching circuit drawing around the job board. Thin blue paths and small red and blue terminal rings sit behind the opaque panel. At 800px and below, the upper-right trace is the only one shown.

## Navbar motion

Each navbar link, including the wordmark, scrambles its letters into a mix of letters and symbols once on mouse hover for up to 375 ms. The original label holds its space and keeps its accessible name. Reduced motion displays the original label throughout.

## Homepage neural artwork

[index.html](site/index.html) places the Canvas 2D artwork behind the hero and keeps its interactive labels in the DOM. [neural-hero.js](site/neural-hero.js) builds two interwoven red and blue fibres from authored 3D spline points and seeded offshoots. Cached path lengths control growth and delay each offshoot until its parent reaches the junction. Depth, taper and pointer-responsive projection give the network volume.

Desktop mouse movement adds depth parallax and shifts nearby fibres away from the cursor by up to about two pixels. The shift tapers gradually with distance and eases back as the cursor moves away. Labels and travelling signals follow the same projection as the fibres.

Six projected labels identify Biomedical imaging, Medical AI, Digital health, Wearables, Biosensors and Clinical research. Pointer hover or touch highlights the nearest branch, and keyboard focus highlights the corresponding label. Once growth completes, timed pulses travel along branch paths. A responsive inset in [style.css](site/style.css) sets the fibre inlet height.

The first glitch starts 450–850 ms after the first label appears, followed by random pauses of 2–4 seconds between bursts. All but one letter in a single visible label cycle through symbols for about 210 ms. Spaces stay in place. The original text holds the label in place and its accessible name stays stable. Hover or keyboard focus keeps the corresponding label readable.

The Students × Healthtech headline fades in over 700 ms on page load. The × keeps its original shape and placement, with a left-to-right gradient from electric blue to pinkish red. Reduced motion displays the headline immediately.

`ResizeObserver` refits the desktop canvas and labels to the layout, with device pixel ratio capped at 2. The layout measures the headline to keep the artwork clear of the text. `IntersectionObserver` and page visibility gate the animation loop and label scrambling. Reduced motion displays the finished network and preserves branch highlighting. Growth, idle pulses, parallax, cursor repulsion and scrambling are disabled.

The mobile hero uses its own inline SVG. Red and blue fibres enter near the upper-right corner, fork diagonally toward the center and end well above the bottom edge. The pattern softens near the copy. The mobile paths use the same occasional travelling signals and visibility controls as the decorative gutter and footer fibres. Reduced motion shows the static branches.

The homepage About section ends with a stationary pixel-style SVG heart with a pink outline. Its interior fades from transparent to solid pink and back over four seconds. The shared reduced-motion styles give it a steady pink fill.

## Vascular extensions

Four decorative inline SVGs in [index.html](site/index.html) extend the hero palette into the About, sponsor and event gutters and the opposing corners of Get involved. Thin red and blue paths with smaller branches remain inside the gutters as they narrow. The corner art sits over the lab backdrop and crosses above the section and into the footer padding below.

The shared footer repeats a pair of fibres with fine offshoots. They flow horizontally from the left edge beneath the wordmark and mission, and curve out through the bottom just left of center. The glow softens behind the copy, and the artwork sits in a shallower band at the bottom of the stacked footer on narrow screens.

One short glowing signal at a time travels along a visible main path, including the mobile hero paths. Travel takes at least 11 seconds, with longer passes on larger SVGs. Each pass is followed by a random pause of 10–18 seconds. [app.js](site/app.js) coordinates the homepage and footer signals and stops them offscreen, in hidden tabs and when reduced motion is enabled.

## Next Up event referral

The user-supplied artwork sits in a border without a caption, beside the referral fields when space allows and below them in narrower layouts. A hand-drawn white SVG signature signs the lower-right corner of the flat near-black card.

## Sponsor logos

Five white SVG placeholders between About and Events have transparent canvases. The outer logos align their artwork to the event grid edges. The `sponsor-*.svg` files in [assets](site/assets) can be replaced with confirmed sponsor marks.

## Get involved

The monospace headline stays on one line. It has visible text by default. When it first enters view with motion enabled, a red underscore cursor follows the characters as they appear, then blinks three times and disappears.

A single red ECG trace with a centered heartbeat and horizontal baseline stays visible over the lab image, with a faint red halo concentrated behind the heartbeat. A brighter stroke follows the same SVG path from left to right every three seconds, illuminating the trace as it passes. Reduced motion displays the steady trace alone.
