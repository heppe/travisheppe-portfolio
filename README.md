# Travis Heppe

Personal site. Static HTML, CSS, and one script. No build step. Cloudflare Pages can publish this repository root as-is.

## Files

- `index.html`: page structure
- `styles.css`: theme and layout
- `demos.js`: demo card data. The homepage renders one card per entry.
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

## Deploy on Cloudflare Pages

Connect the repo and use:

- Framework preset: None
- Build command: empty
- Build output directory: `/`

Pages only needs the static files already in the root.
