// Work story cards on the homepage, shown below the demos.
//
// Add a card by appending an object to the stories array:
//
//   {
//     title: "My story",                // required
//     description: "One or two sentences.",
//     tag: "notes",                     // optional, short label
//     href: "stories/my-story/index.html"         // optional, defaults to "#"
//   }
//
// To ship the page behind that card, add stories/my-story/index.html
// and set href to "stories/my-story/".

const stories = [
  {
    title: "GL_SELECT",
    description: "Rewrote OpenGL selection-mode clipping in software and MIPS assembly at SGI, matching the prior hardware's speed.",
    tag: "SGI · 1997",
    href: "stories/gl-select/index.html",
  },
  {
    title: "Surface Simplification",
    description: "Notes on handling under-constrained vertices and index-based triangle lists in error-quadrics mesh simplification.",
    tag: "Error quadrics",
    href: "stories/surface-simplification/index.html",
  },
  {
    title: "Geometry Compression",
    description: "Implemented the EdgeBreaker encoder and decoder for CAD models, forming the compression behind eDrawings.",
    tag: "EdgeBreaker · CAD",
    href: "stories/geometry-compression/index.html",
  },
  {
    title: "Triangle List Optimization",
    description: "Reordered CAD triangle lists for post-transform vertex cache reuse, reaching 95% of display-list speed at 10% of the load time.",
    tag: "CAD · vertex cache",
    href: "stories/triangle-list-optimization/index.html",
  },
  {
    title: "Spriting",
    description: "Implemented Hoops spriting four ways so users could drag objects smoothly in scenes running under 10 fps.",
    tag: "Hoops",
    href: "stories/spriting/index.html",
  },
  {
    title: "Clash Detection",
    description: "Wrapped CAD triangles in overlapping median-split octrees to avoid brute-force collision checks that took minutes.",
    tag: "Octrees",
    href: "stories/clash-detection/index.html",
  },
  {
    title: "Depth Peeling / Shadow Mapping",
    description: "Tuned OpenGL shadow mapping against acne and Peter Panning, and built depth peeling 10x faster than triangle z-sorting.",
    tag: "OpenGL",
    href: "stories/depth-peeling-shadow-mapping/index.html",
  },
  {
    title: "Texture Formats in Google Maps",
    description: "Brought GPU-recompressible textures to WebGL Google Maps and co-funded the $750K HyperETC format across Android, Chrome, and Maps.",
    tag: "Google Maps · WebGL",
    href: "stories/google-maps-texture-formats/index.html",
  },
  {
    title: "Tutorial Health",
    description: "Built automated staleness detection for Google Cloud Console tutorials using mismatched cross-references.",
    tag: "Google Cloud",
    href: "stories/tutorial-health/index.html",
  }
];

(function renderStories() {
  "use strict";

  var grid = document.getElementById("story-grid");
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

  if (!Array.isArray(stories)) {
    showNote("stories.js should set a stories array.");
    return;
  }

  var cards = stories.filter(function (story) {
    return story && typeof story.title === "string" && story.title.trim() !== "";
  });

  if (cards.length === 0) {
    showNote("No work stories yet. Add one to the stories array in stories.js.");
    return;
  }

  var fragment = document.createDocumentFragment();

  cards.forEach(function (story) {
    var title = story.title.trim();
    var href = typeof story.href === "string" && story.href.trim() !== "" ? story.href.trim() : "#";
    var tag = typeof story.tag === "string" ? story.tag.trim() : "";
    var description = typeof story.description === "string" ? story.description.trim() : "";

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
