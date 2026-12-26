// Demo cards on the homepage.
//
// Add a card by appending an object to the demos array:
//
//   {
//     title: "My demo",                 // required
//     description: "One or two sentences.",
//     tag: "notes",                     // optional, short label
//     href: "demos/my-demo/"            // optional, defaults to "#"
//   }
//
// To ship the page behind that card, add demos/my-demo/index.html
// and set href to "demos/my-demo/".
//
// A card with source set is a native app card: preview on top, then the
// tag, title, description, and a source button. It is an <article>, not a
// link, so the button is not nested inside another link.

const demos = [
  {
    title: "Hilbert Curve",
    description: "A rotating 3D order-2 Hilbert volume curve (4×4×4 cells, 63 segments) rendered on a full-window Three.js canvas.",
    tag: "three.js",
    href: "https://travisheppe.com/hilbert",
  },
  {
    title: "Auth0 OAuth PoC",
    description: "A login demo using Auth0 with authorization code + PKCE: sign in, then call a public, a protected, and a scope-checked API endpoint.",
    tag: "Auth0 · Worker",
    href: "https://travisheppe.com/auth0",
  },
  {
    title: "HOOPS Whiteboard",
    description: "Native macOS system-design whiteboard rendered with HOOPS Visualize and Metal.",
    tag: "macOS · C++ / Metal",
    source: "https://github.com/heppe/HOOPS_Whiteboard",
    meta: "Apple Silicon",
  },
];

// Starter diagram from HOOPS Whiteboard:
// Web Client → API Gateway → Auth Service / App Service → User DB,
// App Service → Event Queue → Worker.
//
// To use a screen recording instead, replace this SVG in the preview with:
//   <video src="assets/demos/hoops-whiteboard.mp4" autoplay loop muted playsinline></video>
// or
//   <img src="assets/demos/hoops-whiteboard.gif" alt="HOOPS Whiteboard screen recording">
var whiteboardPreview = [
  '<div class="media-frame" aria-hidden="true">',
  '  <div class="win-bar">',
  '    <div class="dots"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span></div>',
  '    <span class="win-title">HOOPS Whiteboard</span>',
  '    <span class="loop-pill">LOOP</span>',
  '  </div>',
  '  <div class="win-canvas">',
  '    <svg viewBox="0 0 320 175" xmlns="http://www.w3.org/2000/svg" focusable="false">',
  '      <defs>',
  '        <marker id="wb-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">',
  '          <path d="M0,1 L7,4 L0,7 z" fill="#7c8ea3"/>',
  '        </marker>',
  '      </defs>',
  '      <line class="wb-link" x1="66" y1="88" x2="90" y2="88" stroke="#7c8ea3" stroke-width="1.4" marker-end="url(#wb-arr)"/>',
  '      <line class="wb-link wb-link-b" x1="154" y1="78" x2="176" y2="48" stroke="#7c8ea3" stroke-width="1.4" marker-end="url(#wb-arr)"/>',
  '      <line class="wb-link wb-link-c" x1="154" y1="98" x2="176" y2="120" stroke="#7c8ea3" stroke-width="1.4" marker-end="url(#wb-arr)"/>',
  '      <line class="wb-link wb-link-b" x1="242" y1="44" x2="262" y2="44" stroke="#7c8ea3" stroke-width="1.4" marker-end="url(#wb-arr)"/>',
  '      <line class="wb-link wb-link-c" x1="242" y1="118" x2="262" y2="96" stroke="#7c8ea3" stroke-width="1.4" marker-end="url(#wb-arr)"/>',
  '      <line class="wb-link" x1="242" y1="128" x2="262" y2="144" stroke="#7c8ea3" stroke-width="1.4" marker-end="url(#wb-arr)"/>',
  '      <rect x="8" y="72" width="58" height="32" rx="4" fill="#2a313c" stroke="#6c7b8f" stroke-width="1.3"/>',
  '      <text x="37" y="91" fill="#d9e2ec" font-size="8.5" font-family="system-ui" text-anchor="middle">Web Client</text>',
  '      <rect x="92" y="70" width="62" height="36" rx="7" fill="#1b3554" stroke="#4f93e6" stroke-width="1.4"/>',
  '      <text x="123" y="91" fill="#e7edf3" font-size="8.5" font-family="system-ui" text-anchor="middle">API Gateway</text>',
  '      <rect x="178" y="26" width="64" height="34" rx="7" fill="#1b3554" stroke="#4f93e6" stroke-width="1.4"/>',
  '      <text x="210" y="46" fill="#e7edf3" font-size="8.5" font-family="system-ui" text-anchor="middle">Auth Service</text>',
  '      <g class="wb-drag">',
  '        <rect x="178" y="106" width="64" height="34" rx="7" fill="#1f4169" stroke="#e4a85c" stroke-width="1.6"/>',
  '        <text x="210" y="126" fill="#e7edf3" font-size="8.5" font-family="system-ui" text-anchor="middle">App Service</text>',
  '      </g>',
  '      <path d="M264,33 C264,28 310,28 310,33 L310,56 C310,61 264,61 264,56 Z" fill="#193b2d" stroke="#4cc38a" stroke-width="1.3"/>',
  '      <ellipse cx="287" cy="33" rx="23" ry="4.5" fill="#1f4a38" stroke="#4cc38a" stroke-width="1.3"/>',
  '      <text x="287" y="49" fill="#d7f5e5" font-size="8" font-family="system-ui" text-anchor="middle">User DB</text>',
  '      <rect x="262" y="80" width="52" height="26" rx="13" fill="#472d14" stroke="#e4a85c" stroke-width="1.3"/>',
  '      <text x="288" y="96" fill="#fde6c4" font-size="8" font-family="system-ui" text-anchor="middle">Event Q</text>',
  '      <rect x="264" y="132" width="48" height="28" rx="6" fill="#1b3554" stroke="#4f93e6" stroke-width="1.3"/>',
  '      <text x="288" y="149" fill="#e7edf3" font-size="8" font-family="system-ui" text-anchor="middle">Worker</text>',
  '    </svg>',
  '  </div>',
  '</div>',
].join("");

(function renderDemos() {
  "use strict";

  var grid = document.getElementById("demo-grid");
  if (!grid) {
    return;
  }

  function showNote(message) {
    grid.replaceChildren();
    var note = document.createElement("p");
    note.className = "demo-note";
    note.textContent = message;
    grid.appendChild(note);
  }

  function appendText(article, tagName, className, text) {
    var el = document.createElement(tagName);
    if (className) {
      el.className = className;
    }
    el.textContent = text;
    article.appendChild(el);
    return el;
  }

  function renderAppCard(demo, title, tag, description) {
    var article = document.createElement("article");
    article.className = "card card-app";

    var preview = document.createElement("div");
    preview.innerHTML = whiteboardPreview;
    while (preview.firstChild) {
      article.appendChild(preview.firstChild);
    }

    if (tag !== "") {
      appendText(article, "p", "tag", tag);
    }

    appendText(article, "h3", "", title);

    if (description !== "") {
      appendText(article, "p", "card-copy", description);
    }

    var actions = document.createElement("div");
    actions.className = "card-actions";

    var source = document.createElement("a");
    source.className = "btn-source";
    source.href = demo.source.trim();
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent = "View Source →";
    var note = document.createElement("span");
    note.className = "sr-only";
    note.textContent = " (opens in a new tab)";
    source.appendChild(note);
    actions.appendChild(source);

    if (typeof demo.meta === "string" && demo.meta.trim() !== "") {
      appendText(actions, "span", "meta-note", demo.meta.trim());
    }

    article.appendChild(actions);
    return article;
  }

  if (!Array.isArray(demos)) {
    showNote("demos.js should set a demos array.");
    return;
  }

  var cards = demos.filter(function (demo) {
    return demo && typeof demo.title === "string" && demo.title.trim() !== "";
  });

  if (cards.length === 0) {
    showNote("No demos yet. Add one to the demos array in demos.js.");
    return;
  }

  var fragment = document.createDocumentFragment();

  cards.forEach(function (demo) {
    var title = demo.title.trim();
    var href = typeof demo.href === "string" && demo.href.trim() !== "" ? demo.href.trim() : "#";
    var tag = typeof demo.tag === "string" ? demo.tag.trim() : "";
    var description = typeof demo.description === "string" ? demo.description.trim() : "";

    if (typeof demo.source === "string" && demo.source.trim() !== "") {
      fragment.appendChild(renderAppCard(demo, title, tag, description));
      return;
    }

    var article = document.createElement("article");
    article.className = "card";

    var heading = document.createElement("h3");
    var link = document.createElement("a");
    link.href = href;
    link.textContent = title;
    heading.appendChild(link);
    article.appendChild(heading);

    if (tag !== "") {
      var tagEl = document.createElement("p");
      tagEl.className = "tag";
      tagEl.textContent = tag;
      article.appendChild(tagEl);
    }

    if (description !== "") {
      var body = document.createElement("p");
      body.className = "card-copy";
      body.textContent = description;
      article.appendChild(body);
    }

    fragment.appendChild(article);
  });

  grid.replaceChildren(fragment);
})();
