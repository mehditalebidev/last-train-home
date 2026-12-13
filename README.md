# The Last Train Home

A static, interactive night-train journey. HTML, CSS, Canvas 2D, and Web Audio; no runtime dependencies or build step.

## Run

```sh
npm run dev
```

Open http://localhost:4173. Six stations advance every 50 seconds while the page is visible. Pause or skip ahead, switch between three passenger stories, adjust the rain, and draw in the condensation. Sound is opt-in. Seat and rain preferences are stored locally. Reduced-motion preferences are respected.

## Check

```sh
npm install
npm test
```

The browser smoke test uses `/usr/bin/chromium`; set `CHROMIUM_PATH` to override. It checks automatic stops, pause, story changes and endings, rain, canvas drawing, sound, dialog, persistence, and mobile overflow. Screenshots are saved in `/tmp/opencode/`.

## Deploy

```sh
npm run deploy
```

Uses the existing Wrangler Cloudflare login to deploy `public/` as static assets on the `last-train-home` Worker. No server, database, API key, or build step is needed.

City image: https://images.unsplash.com/photo-1444723121867-7a241cacace9 (served locally). Fonts: DM Sans and Playfair Display via Google Fonts, with system fallbacks. All stories are fictional and all ambience is generated in-browser.

## License

The code is MIT, see `LICENSE`. The city image comes from Unsplash under the Unsplash License.
