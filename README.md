# Forerunner — Kenneth Vargas

Portfolio site for Kenneth Vargas: filmmaker, director, cinematographer, editor.

Static site, no build step, served with GitHub Pages from the `main` branch root.

## Pages

| Page | File |
|---|---|
| Home: hero + films | `index.html` |
| Photography | `photo.html` |
| Digital: audio, stories, short form | `digital.html` |
| About | `about.html` |

Every page shares `assets/site.css` and `assets/site.js`, plus the same header (slate) and footer ("Work with Kenneth").
If you change the header or footer, change it in all four HTML files.

## Editing

- **Kenneth's email:** set `EMAIL` at the top of `assets/site.js`. Every "Say hi" / Contact link then opens a new email to him. While it's empty, those links go to his LinkedIn.
- **Films:** the `films` array in `index.html`. Add `vimeo:'123456789'` to a film to play it in the pop-up player.
- **Reel:** the `data-vimeo` ID on the `.reel` element in `index.html`.
- **Photos:** the `shots` array in `photo.html`, images in `assets/`.
