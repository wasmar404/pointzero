# POINTZERO — website + store + CMS

Built from `design_handoff_pointzero_website/`. Zero dependencies: Node's
standard library only, no build tool, no `npm install`.

```bash
ADMIN_PASSWORD=choose-something-long node server.js
#   site →  http://localhost:3000
#   CMS  →  http://localhost:3000/admin/
node test.js     # 21 end-to-end checks (runs in a temp dir; never touches data/)
node build.js    # regenerate dist/ without starting the server
```

Omit `ADMIN_PASSWORD` on first run and a password is generated and printed once.

## How it fits together

| Path | What it is |
|---|---|
| `data/content.json` | Every editable value on the site. The CMS reads and writes this file. |
| `pages/*.js` | One module per page: `(content) => html`. Template literals are the template engine. |
| `lib/shell.js` | `<head>`, Nav, Footer, the shared page hero, and the striped image placeholder. |
| `public/` | `site.css` (tokens, hovers, responsive) and `site.js` (countdown, filters, cart, forms). Copied into `dist/`. |
| `build.js` | Renders all 17 routes to `dist/` as static HTML, plus `sitemap.xml` and `robots.txt`. |
| `server.js` | Serves `dist/`, the CMS, and the API. Rebuilds `dist/` whenever the CMS saves. |
| `admin/` | The CMS. One reflective JSON editor covers every content module; Dashboard, Registration, Products, Orders and Media are purpose-built. |
| `data/*.json` | Runtime stores: registrations, orders, messages, subscribers, auth. |

The public site is plain static HTML — deploy `dist/` anywhere. The server is
only needed for the CMS and the form endpoints.

## Pages

Home · About · Race Information · Categories · Course · Schedule · Rules ·
Training & Community · Event Village · Sponsors · News · Gallery · Contact ·
FAQ · Register · Shop · Privacy

## CMS

Dashboard (live KPIs, division progress, activity feed) · Pages · News ·
Registration (open/close, pricing, capacity, announcement, deadlines, waiver) ·
Teams · Schedule · FAQ · Messages · Products · Orders · Inventory · Sponsors ·
Partner Gyms · Gallery · Media Library · Users · Settings.

Saving republishes the whole site. Sessions are PBKDF2 + HttpOnly cookie;
every data route checks them. Prices and totals are always read from
`content.json` server-side — a client can't set its own price.

## Deliberate shortcuts

Each is marked with a `ponytail:` comment at the relevant line.

- **Payments** — registrations and orders are recorded as `pending-payment` and
  appear in the CMS to be marked paid. Swap in Stripe Checkout at
  `server.js` `/api/register` and `/api/order`, and flip status on the webhook.
- **Sessions in memory** — restarting the server signs the organizer out. Move
  to a signed cookie or a table when more than one person logs in.
- **Single shared login** — Users panel changes the password. Add per-user
  accounts when an audit trail matters.
- **Inventory** — decrements on payment confirmation, not at checkout.
- **Legal copy** — the privacy page and waiver text are placeholders for the
  BMA's reviewed wording.

## Photography

Stills were cut from the client teaser (`video.mp4`) and wired into
`public/uploads/`: the hero, category cards, race-experience strips, community
and gallery tiles, training, news and the store hero.

An image field holds **either** a caption string — which renders the striped
placeholder describing the shot still to be commissioned — **or**
`{ "src": "/uploads/x.webp", "alt": "…" }`, which renders the photograph in the
same box. Both shapes edit cleanly in the CMS, so swapping a placeholder for a
real photo is a content change, not a code change: upload in
**CMS → Media Library**, then paste the `/uploads/…` path into the field's
`src` and write an `alt`.

Still on placeholders, because the teaser has no footage of them: the course
map, the event village zones (food, recovery, DJ, kids zone), the race kit, and
all merchandise product shots.

The teaser is 720×1280 portrait, so wide slots — the hero above all — are
upscaled from a vertical frame and are softer than commissioned wide stills
would be. Replace `hero-sled.webp` first when real photography arrives.

The brand mark from `brand_assets.jpg` is the favicon and touch icon. The nav
lockup is still set in Anton; request the vector logo for print and large sizes.

All event data is managed through the CMS.

## Pre-launch states

Most of the event is still to be announced, so pages render a deliberate
"announced soon" state instead of inventing detail. Each one switches to the
full layout as soon as the CMS holds real data — no code change:

| Fill this in the CMS | And this page changes |
|---|---|
| `registration.open` → true (+ prices, caps) | `/register` swaps the notify-me form for the full entry flow with the sticky order summary |
| `products` → add items | `/shop` swaps the coming-soon panel for the product grid, cart and checkout |
| `sponsors.groups[].logos` | `/sponsors` and the home strip render the logo walls |
| `gyms` → add gyms | `/training` renders the partner-gym grid |
| `news.posts` / `news.featured` | `/news` renders the featured card and post grid |
| `schedule.days` | `/schedule` renders the timed agenda instead of the three "soon" cards |
| `rules.sections` | `/rules` renders the numbered accordion |
| `course.laps` | `/course` renders the lap-by-lap grid |

The countdown targets `event.raceStart`, currently **2026-10-04T00:00:00+03:00**
— midnight at the start of race day, since no start time has been announced.
Set the real gun time there when it is confirmed.

## Deploying

The app is a long-running Node process that writes to disk, so it needs a host
with a **persistent volume** — the CMS saves content, uploads and form
submissions as files in `data/`. There are no dependencies to install, so the
container is tiny and builds in seconds.

> **Vercel does not fit.** Its filesystem is read-only, so CMS saves and uploads
> silently vanish, and in-memory sessions do not survive between invocations.
> You *can* host the static output there (`node build.js`, publish `dist/`), but
> you lose the CMS, uploads and the live forms. Use one of the options below to
> keep the whole thing online.

### Fly.io — recommended for always-on

```bash
flyctl launch --no-deploy --copy-config
flyctl volumes create pointzero_data --size 1     # the volume IS the CMS
flyctl secrets set ADMIN_PASSWORD='pick-something-long'
flyctl deploy
```

`fly.toml` keeps one machine running so there are no cold starts, and health
checks hit `/robots.txt`. Roughly $2–4/month at this size.

### Any VPS with Docker

```bash
ADMIN_PASSWORD='pick-something-long' SITE_URL='https://pointzero.run' \
  docker compose up -d
```

Put Caddy in front for automatic TLS (`deploy/Caddyfile`), and schedule
`deploy/backup.sh` nightly.

### VPS without Docker

`deploy/pointzero.service` runs it under systemd. Edit `ADMIN_PASSWORD` and
`SITE_URL`, then:

```bash
rsync -a --exclude dist --exclude data ./ root@SERVER:/srv/pointzero/
scp deploy/pointzero.service root@SERVER:/etc/systemd/system/
ssh root@SERVER 'systemctl enable --now pointzero'
```

Exclude `data/` on later deploys — by then it holds live content and entries.

### How the volume works

`data/` holds everything the CMS owns: `content.json`, `uploads/`, and the
registration, order, message and subscriber records. The image ships seed
content in `/app/seed-data`; the entrypoint copies it in **only when the volume
is empty**, so redeploys never overwrite what the client has edited. Verified:
a container destroyed and rebuilt against the same volume keeps its edits.

`data/auth.json` and the submission files are excluded from the image
(`.dockerignore`) so no local password or test data is ever baked in — the
deployed instance creates its own from `ADMIN_PASSWORD` on first boot.

### Before going live

- [ ] Set a real `ADMIN_PASSWORD`, or change it in **CMS → Users** after first login.
- [ ] Set `SITE_URL` — it is what `sitemap.xml` and `robots.txt` advertise.
- [ ] Confirm TLS. The session cookie is only marked `Secure` when the proxy sends `X-Forwarded-Proto: https`. Set `FORCE_SECURE_COOKIES=1` if yours does not.
- [ ] Check `/robots.txt` disallows `/admin/`.
- [ ] Schedule `deploy/backup.sh` and restore one archive to prove it works.
- [ ] Run `node test.js` once on the server — it uses a temp directory and cannot touch live content.

Login is rate-limited to 8 failed attempts per IP per 15 minutes. Sessions live
in memory, so a restart or deploy signs the organizer out — expected, not a bug.
