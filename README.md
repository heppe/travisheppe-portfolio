# Travis Heppe

Personal site. Static HTML, CSS, and one script. No build step. Cloudflare Pages can publish this repository root as-is.

## Files

- `index.html`: page structure
- `styles.css`: theme and layout
- `demos.js`: demo card data. The homepage renders one card per entry.
- `demos/visits/`: daily visits chart
- `functions/api/visits.js`: Pages Function for `/api/visits`
- `_routes.json`: send only `/api/visits` through Functions
- `assets/travis-and-dog.jpg`: hero photo
- `assets/favicon.svg`: tab icon

If `demos.js` fails to load, the Demos section keeps a short note instead of a blank grid.

## Add a demo card

Open `demos.js` and append an object to the `demos` array:

```js
{
  title: "My demo",
  description: "What the page does, in a sentence or two.",
  tag: "notes",
  href: "demos/my-demo/"
}
```

`title` is required. `description` and `tag` can be omitted. If you leave out `href`, the card links to `#`.

## Add a subpage

1. Create a folder and page, for example `demos/my-demo/index.html`.
2. Link the shared stylesheet from that page if you want the same look:

```html
<link rel="stylesheet" href="../../styles.css">
```

3. Set the card's `href` to `demos/my-demo/`.
4. Push. Pages serves the new folder from the repo root, so the relative link resolves.

## Preview locally

From the repo root:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080.

The visits chart calls `/api/visits`. That route is a Pages Function, so a plain static server will show the unavailable state. To run the Function locally, use Wrangler with the `CLOUDFLARE_API_TOKEN` secret.

## Site visits demo

`demos/visits/` graphs daily visits and page views. The browser talks only to `/api/visits`. The Function runs a fixed GraphQL query for this site and returns daily totals.

Set this encrypted secret on the Pages project `travisheppe-portfolio`:

- `CLOUDFLARE_API_TOKEN`: API token with Account Analytics Read

No other variables are required. Account ID, site tag, and hosts are fixed in the Function. If the secret is missing or Cloudflare fails, the page shows that visit data is unavailable.

## Deploy on Cloudflare Pages

Connect the repo and use:

- Framework preset: None
- Build command: empty
- Build output directory: `/`

Pages publishes the static files in the root and compiles the Function in `functions/`. `_routes.json` keeps other routes on static serving.
