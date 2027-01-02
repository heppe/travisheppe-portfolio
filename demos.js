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
    title: "CUDA–Vulkan Fluid",
    description: "A real-time 2D fluid simulation computed in CUDA and drawn with Vulkan, with shapes you can drag through the flow. Shows CUDA–Vulkan interop over shared GPU memory, a multigrid pressure solver, and tracking down reflections at the outflow edge.",
    tag: "Windows · CUDA / Vulkan",
    href: "https://docs.google.com/document/d/1ilniuZMIAhWYbWXxjYaflYjZJ8lIba1S1K96gK4SzIU/edit?tab=t.0",
    sourceLink: "https://github.com/heppe/vulkan-fluid-2d",
    image: {
      src: "assets/demos/cuda-vulkan-fluid.gif",
      alt: "Fluid flowing around a circle, square, and triangle as they are dragged",
      width: 560,
      height: 400,
    },
  },
  {
    title: "Chess",
    description: "An in-browser chess app built on js-chess-engine. Shows React state management, running the engine in a Web Worker so the board stays responsive during post-game analysis, and efficient encoding of URL parameters.",
    tag: "React · chess",
    href: "demos/chess/",
    sourceLink: "https://github.com/heppe/travisheppe-portfolio/tree/main/demos/chess",
    image: {
      src: "assets/demos/chess.webp",
      alt: "Chess board in the starting position",
      width: 560,
      height: 400,
    },
  },
  {
    title: "HOOPS Web Platform",
    description: "A browser-based 3D model viewer built with Angular and HOOPS Web Platform. Shows extending a brownfield codebase: Tech Soft 3D's existing sample viewer, with custom 3D navigation, part selection with dimensions, a draggable side panel, model tree search, and a reactive, adjustable layout that works in portrait or landscape.",
    tag: "Angular · HOOPS Web Platform",
    href: "https://travisheppe.com/hwp/",
    sourceLink: "https://github.com/heppe/hwp-demo-angular/tree/navigation",
    image: {
      src: "assets/demos/hoops-web-platform.webp",
      alt: "3D model of a small engine rendered with HOOPS Web Platform",
      width: 560,
      height: 400,
    },
  },
  {
    title: "HOOPS Whiteboard",
    description: "Native macOS system-design whiteboard rendered with HOOPS Visualize. Shows building a native macOS app in C++ and Objective-C++ on a 3D graphics SDK, with keyboard-driven diagramming, inline text editing, nodes that resize to fit their measured text, and connectors that follow nodes as you drag them.",
    tag: "macOS · C++ / HOOPS",
    source: "https://github.com/heppe/HOOPS_Whiteboard",
  },
  {
    title: "Hilbert Curve",
    description: "A rotating 3D order-2 Hilbert volume curve (4×4×4 cells, 63 segments) rendered on a full-window Three.js canvas. Shows generating a space-filling curve procedurally and rendering it in Three.js with TypeScript and Vite, with color along the path, fog, and lighting.",
    tag: "three.js",
    href: "https://travisheppe.com/hilbert",
    sourceLink: "https://github.com/heppe/hilbert",
    image: {
      src: "assets/demos/hilbert.webp",
      alt: "Rotating 3D Hilbert curve in multiple colors",
      width: 560,
      height: 400,
    },
  },
  {
    title: "Auth0 OAuth PoC",
    description: "A login demo using Auth0 with authorization code + PKCE. Shows the login flow running on a Cloudflare Worker: the PKCE (Proof Key for Code Exchange) redirect and callback, silent token requests, and calls to scoped APIs.",
    tag: "Auth0 · Authentication",
    href: "https://travisheppe.com/auth0",
    sourceLink: "https://github.com/heppe/auth0",
    image: {
      src: "assets/demos/auth0.webp",
      alt: "Signed-out Auth0 OAuth demo page",
      width: 560,
      height: 400,
    },
  },
  {
    title: "Site visits",
    description: "Daily visits and page views for this site, from Cloudflare Web Analytics. Shows wiring a live chart to a real analytics API through a small serverless endpoint, with the API token kept server-side, short-lived caching, automatic retries, and unit tests.",
    tag: "analytics",
    href: "demos/visits/",
    sourceLink: "https://github.com/heppe/travisheppe-portfolio/tree/main/demos/visits",
    image: {
      src: "assets/demos/visits.webp",
      alt: "Chart of daily visits and page views for this site",
      width: 560,
      height: 392,
    },
  },
];

// Screen recording of the native macOS window, including its own title bar.
var whiteboardPreview =
  '<div class="media-frame">' +
  '<img src="assets/demos/hoops-whiteboard.gif" alt="HOOPS Whiteboard macOS app recording" width="400" height="280">' +
  '</div>';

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

  function appendFooter(article) {
    var parts = Array.prototype.filter.call(article.children, function (child) {
      return child.classList.contains("card-actions") || child.classList.contains("media-frame");
    });
    if (parts.length === 0) {
      return article;
    }
    var footer = document.createElement("div");
    footer.className = "card-footer";
    parts.forEach(function (part) {
      if (part.classList.contains("card-actions")) {
        footer.insertBefore(part, footer.firstChild);
      } else {
        footer.appendChild(part);
      }
    });
    article.appendChild(footer);
    return article;
  }

  function renderAppCard(demo, title, tag, description) {
    var article = document.createElement("article");
    article.className = "card card-app";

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

    var preview = document.createElement("div");
    preview.innerHTML = whiteboardPreview;
    while (preview.firstChild) {
      article.appendChild(preview.firstChild);
    }

    return appendFooter(article);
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

    if (demo.image) {
      article.classList.add("card-image");
      var frame = document.createElement("div");
      frame.className = "media-frame";
      var image = document.createElement("img");
      image.src = demo.image.src;
      image.alt = demo.image.alt;
      image.width = demo.image.width;
      image.height = demo.image.height;
      image.loading = "lazy";
      frame.appendChild(image);
      article.appendChild(frame);
    }

    if (typeof demo.sourceLink === "string" && demo.sourceLink.trim() !== "") {
      var sourceActions = document.createElement("div");
      sourceActions.className = "card-actions card-source-link";
      var sourceLink = document.createElement("a");
      sourceLink.className = "btn-source";
      sourceLink.href = demo.sourceLink.trim();
      sourceLink.target = "_blank";
      sourceLink.rel = "noopener noreferrer";
      sourceLink.textContent = "View Source →";
      var sourceNote = document.createElement("span");
      sourceNote.className = "sr-only";
      sourceNote.textContent = " (opens in a new tab)";
      sourceLink.appendChild(sourceNote);
      sourceActions.appendChild(sourceLink);
      article.appendChild(sourceActions);
    }

    fragment.appendChild(appendFooter(article));
  });

  grid.replaceChildren(fragment);
})();
