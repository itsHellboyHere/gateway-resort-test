# Gateway Camp & Resort

Next.js 16 (App Router), JavaScript, CSS Modules. 3D with three.js, motion with GSAP ScrollTrigger.

## Run
```
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # the real speed, always test this one
```

## Put it on Vercel
Fastest: run `npx vercel --prod` in this folder and accept the defaults.
Or push the folder to a GitHub repo, then Vercel > Add New > Project > import it. No settings needed.

While the client is reviewing, the site tells Google not to index it. On launch day add the two variables from `.env.example` in Vercel and redeploy: that turns on indexing and the sitemap, and removes the "Design concept" line.

## Where things are
| To change | File |
|---|---|
| Every word, price, phone number and photo choice | `content/site.js` |
| Photo files | `assets/photos/` (replace with the same name, 2000px or wider; Next.js makes the small sizes) |
| Colours, fonts, corner radius | `app/globals.css` |
| Title, description, sharing picture | `content/site.js`, `app/opengraph-image.jpg` |
| Google business data | `components/SchemaOrg.js` |
| One section | `components/<Name>/` has its own `.js` and `.module.css` |
| Calendar | `components/Booking/` |
| Scroll speed of the 3D story | `HOLD`, `MOVE` in `components/Story/timeline.js`, height of `.story` in `Story.module.css` |
| Light and colour of each time of day | `KEYS`, `NUMS` in `lib/valley/atmosphere.js` |
| Camera stops | `eye`, `look` in `lib/valley/world.js` |
| Old website addresses | `redirects` in `next.config.mjs` |

## How it stays fast
- The first screen is plain HTML with a still of the first 3D frame. The live 3D loads afterwards and fades in over it.
- The scene is built in 7 ms slices, drawing stops when it is off screen, and resolution drops if a device struggles.
- No graphics chip, data saver on, or still too slow: the same story runs with the real photographs.
