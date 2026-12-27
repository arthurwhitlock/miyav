# Miyav

Cat avatars from a line of text. The same text always gives the same cat. **[Make one](https://miyav-cats.vercel.app)**

![A sheet of random cats](docs/cats.png)

They all started with the face of one real calico cat, Lila. Type `lila` as the seed and you get her.

- **No dependencies:** the generator is plain JavaScript and runs in browsers and Node 20 or newer.
- **Nothing stored:** a cat is worked out from its seed every time.
- **SVG:** about 18 kB, 5 kB compressed, clear from 32 px up.

## Draw a cat

```js
import { cat } from "./src/index.js";

document.body.innerHTML = cat("mochi", { version: 1 });
cat("mochi", { version: 1, ears: "folded", radius: 50, size: 96 });
```

`OPTIONS` lists every part and its values, `traits(seed)` tells what a cat looks like, and `src/index.d.ts` has the types.

Pin `version`. A published drawing never changes: `test/cats.test.js` compares 300 cats with a fixed fingerprint. A new look goes into `src/v2` beside `src/v1`.

## Picture address

`GET /api/cat?seed=mochi&v=1`

| Setting | Values |
|---|---|
| `seed` | any text up to 100 characters; without it every call is a new cat |
| `v` | `1`; pinned pictures are cached for a year |
| `format` | `svg` (default) or `png` |
| `size` | 16 to 1200 |
| `radius` | 0 (square) to 50 (circle) |
| `shape` | `square`, or `card` for a 1200 x 630 link preview |
| any part | for example `ears=folded` or `background=none` |

**The seed is in the address, and servers keep logs of addresses.** Use a random value saved with the profile. Don't use an email, a name or a user id, and not a plain hash of one either, since those can be guessed.

For an app with many users, draw the cats yourself with the generator instead of loading them from somebody's free site.

## Run it

```sh
npm install     # only @resvg/resvg-js, for PNG on the server
npm run dev     # http://localhost:3000
npm test
```

On Vercel it needs no settings: `vercel.json` has the build, the shared links under `/c/<name>` and the headers.

## How it is built

| File | What it does |
|---|---|
| `src/random.js` | turns text into numbers; each part of the cat has its own stream, so forcing the ears leaves the rest alone |
| `src/geometry.js` | curves, tufts and locks of hair |
| `src/v1/traits.js` | which parts exist and how often they turn up |
| `src/v1/parts.js` | head, ears, eyes, nose, mouth, whiskers, chest |
| `src/v1/fur.js` | the eight fur patterns |
| `src/v1/lila.js` | Lila's own markings, drawn by hand |
| `site/` | the page; `site/words.js` has the English and Turkish texts |
| `api/` | the picture address and the shared links |

## Licence

- **Code:** [MIT](LICENSE).
- **Drawings:** the cats, Lila included, are under [Creative Commons Attribution 4.0](LICENSE-DRAWINGS). One line on an about page is enough: *Cats by Arthur Whitlock, from [Miyav](https://github.com/arthurwhitlock/miyav), CC BY 4.0.*
- **Typefaces** in `site/fonts`: Grandstander and Nunito, under the SIL Open Font License beside them.
