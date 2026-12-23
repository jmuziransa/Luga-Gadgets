# Luga Gadgets

Online storefront for Luga Gadgets, a Kampala (Uganda) gadget shop selling
phones, PCs, audio and accessories. Customers browse the catalog, manage a bag
and wishlist, and send their order to the shop over WhatsApp. Store content
(policies, products, WhatsApp number) is edited from a built-in admin panel.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS 4 + Drizzle ORM**.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. No database setup needed: without a
`DATABASE_URL` the app runs on an embedded PostgreSQL (PGlite) that stores its
data in `.pgdata/`, so the whole thing works out of the box.

### Environment

Copy `.env.example` to `.env` and adjust:

| Variable         | Required | Purpose                                             |
| ---------------- | -------- | --------------------------------------------------- |
| `DATABASE_URL`   | no       | Connection string of a PostgreSQL server. If unset, the embedded zero-config database is used. |
| `ADMIN_PASSWORD` | yes*     | Password for the admin panel at `/admin`. The panel is disabled when unset. |
| `DATA_DIR`       | no       | Folder for the embedded database (defaults to `.pgdata/`). |

With `DATABASE_URL` set (e.g. Neon, Supabase or a local PostgreSQL), the app
talks to that server and the `store_settings` table is created automatically on
first use. `drizzle.config.json` is provided for `drizzle-kit` if you prefer
explicit schema pushes.

## Admin panel

Visit `/admin` and sign in with `ADMIN_PASSWORD` to edit the WhatsApp number,
all policies and the product catalog. Changes publish to the database and
appear on the storefront immediately.

## Scripts

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server                 |
| `npm run build`     | Production build (standalone output) |
| `npm start`         | Serve the production build           |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | TypeScript check                    |

## Deploying

`next.config.ts` uses `output: "standalone"`, so `npm run build` produces a
self-contained server in `.next/standalone`:

```bash
npm run build
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static
cd .next/standalone && node server.js
```

Set `ADMIN_PASSWORD` (and optionally `DATABASE_URL`) in the environment.
Without a `DATABASE_URL`, give the container a writable `DATA_DIR`.

## Store rules
- Ordering is by WhatsApp or email from the shopping bag. There is no checkout page; the button reads “Coming soon”.
- No compare, order tracking or customer account pages.
- Warranty: 6 months, phones only.
- Policy page titles and text are edited in Admin → Store → Policies.

## Production notes
- Set `ADMIN_PASSWORD` (long and random) and `DATABASE_URL`. Back up the database.
- Changing the admin password signs out all sessions.
- Rate limits are per server instance.
- The `backup` branch holds the code from before this hardening pass.

## Getting on Google
1. Set `SITE_URL` to your live https address.
2. Add the site in Google Search Console, put its HTML tag code in `GOOGLE_SITE_VERIFICATION`, redeploy and verify.
3. Submit `/sitemap.xml`, then request indexing for the home page.

## Tests
`npm test`, `npm run typecheck`, `npm run lint`.

## Temporary public link
Run `npm run preview`, then open the trycloudflare.com address it prints. Errors are saved to `site.log`.
