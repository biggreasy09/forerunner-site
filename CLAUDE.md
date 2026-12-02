# Forerunner — Kenneth Vargas's portfolio site

Personal site for Kenneth Vargas (filmmaker, director, cinematographer, editor, Los Angeles). Brand name: **Forerunner**.
Static HTML/CSS/JS, no build step, no framework. Served by GitHub Pages from the root of `main`, so every push to `main` goes live within a minute or two.

## Files

| File | What it is |
|---|---|
| `index.html` | Home: hero (Kenny cutout + stacked name), film ticker, Films (reel + film accordion) |
| `photo.html` | Photography: page title, contact sheet of photo series |
| `digital.html` | Audio (RISE Roundtable podcast), Stories (reporting), Short form (Instagram reels) |
| `about.html` | Bio, playlists, disciplines, Specs (stat grid), résumé link |
| `assets/site.css` | All styles for every page |
| `assets/site.js` | All shared behaviour (see below) |
| `assets/*.jpg, *.webp, *.png` | Images. `kenny.webp` is the hero cutout; `symbol.png` is the Forerunner ring logo |
| `.nojekyll` | Tells GitHub Pages to serve files as-is. Keep it. |

**The header (`.slate`) and footer (`.book`) are copied into all four HTML files.** Any change to them must be made in all four. Each page marks its own nav link with `aria-current="page"`. Home's link is "Films" (`index.html#films`).

A new page = copy an inner page (e.g. `about.html`), keep the header/footer/modal and the script tags at the bottom, change the `page-hero` and content, and add it to the nav and footer menu in **every** page.

## Design rules (agreed with Kenneth/Teddy — keep these unless asked to change)

- **Dark everywhere.** Ground `#0b0b0c`, text `#f1efe8`, muted `#8d8a84`. One accent: **yellow `#ffd60a`** (cursor, timecode, active nav, rotating role word, hovers, ticker band, footer band). No other accent colours.
- **Fonts:** Big Shoulders Display (900, uppercase) for big titles; IBM Plex Mono (11px, uppercase, tracked) for slate-style labels; IBM Plex Sans for reading text.
- **Film-set language:** the header is a production slate ("Prod. Forerunner", "Scene 01 Films" … "Scene 05 Contact", running timecode). Section numbers read like rolls/takes ("Roll 01 · 6 shorts", "01A", "02A ▸ Portraits"). Keep new sections in that voice.
- **Hero:** Kenny is a **black-and-white cutout on the right**, name stacked on two lines on the left. The thin rule above the hero row runs **behind** him and fades out just before it touches his outline. On phones the hero stacks: name, smaller Kenny, then text, with nothing overlapping him.
- **Photos in the contact sheet are full colour**, no grayscale, no washed-out effects. Hover = slight zoom + yellow outline. Click = lightbox.
- **Videos play in the site's own pop-up player** (Vimeo embed in the modal). Don't link out to Vimeo for a film that has a video ID, and don't add "open on Vimeo" links inside the player.
- **Contact = email**, not a form. Every "Say hi"/Contact link opens a new email to Kenneth.
- Kenneth/Teddy found these distracting and asked for them removed — don't bring back: hero image changing colour on hover, a second logo in the hero, the contact-sheet "develop" blur/brightness effect, boxes painted over his sunglasses (the original lens reflections stay).

## How to edit common things

- **Kenneth's email:** `EMAIL` near the top of `assets/site.js` (drives every `[data-email]` link). The address is also written out as text in each page's footer ("Projects" column), so change it there too.
- **Films:** the `films` array in the inline script in `index.html`. Fields: `t` title, `k` genre, `d` logline, `c` credits `[[role, name], …]`, optional `vimeo:'123456789'` (the number from the Vimeo URL). With `vimeo` the Watch button plays it in the pop-up; without it the button links to his Vimeo profile and reads "Watch on Vimeo". Currently only *In Waves* (`982063746`) has its own video.
- **Reel:** `data-vimeo` on the `.reel` element in `index.html` (currently `982111174`, "Cinematography & Editing Reel 2024"). The reel banner image is a stand-in (`light-posts.jpg`); a still from the reel would be better.
- **Rotating role word in the hero:** the `roles` array in `assets/site.js`. The fixed word ("Filmmaker —") is in `index.html`.
- **Photos:** the `shots` array in `photo.html`: `[file, label, alt text, object-position]`. Put images in `assets/`, around 1400px wide, JPEG quality ~80.
- **Any element with `data-vimeo` (and optional `data-title`)** anywhere on any page opens the pop-up player when clicked; no extra code needed.

## Things that are easy to break

- `assets/site.js` runs on every page, so guard page-specific code (`if ($('.hero'))` etc.), as the existing code does. Each page's inline content script must stay **above** the library/`site.js` script tags.
- The hero rule fade reads the alpha channel of `kenny.webp` and mirrors the CSS `mask-image` on `.hero .cut`. If you change that mask in `site.css`, update `maskAt` in `site.js` to match. If you replace the hero photo, it must be a transparent cutout (WebP/PNG with alpha), cropped tight, in black and white.
- Animation libraries load from CDNs (GSAP 3.15.1 with ScrollTrigger, SplitText and ScrambleText; Lenis 1.3.27). The page must still read fine if they fail, so keep text visible at load and only *animate from* states.
- Test locally with a web server, not by opening the file: `python3 -m http.server` then `http://localhost:8000`. (The hero rule needs the image served over http to read its pixels.)
- Check every change at phone width (~390px) and laptop width, with no sideways scrolling.

## Open items

- The résumé PDF and two stories (`/pch-story`, `/active-shooter-protocol-story`) still link to the old Squarespace site (forerunnerstudios.com). Before that site is shut off, download them into the repo (e.g. `assets/resume.pdf`, a `stories/` page) and update the links in `about.html`, `digital.html` and every footer.
- Five films still need their own Vimeo IDs.
- Film stills for the film list, and a still from the reel for its banner, would improve the Films section.
- The Photo, Digital and About pages are intentionally thin and meant to be built out one at a time (e.g. a full gallery per photo series).
- To use forerunnerstudios.com as the address: add it under Settings → Pages → Custom domain and update DNS at the domain registrar.
