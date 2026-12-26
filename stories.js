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
    description: "When SGI's Octane 2 dropped hardware OpenGL selection, I recovered hardware-level speed in software via early-exit frustum clipping, MIPS assembly, and a 100k-vertex randomized test suite.",
    tag: "SGI · 1997",
    href: "stories/gl-select/index.html",
  },
  {
    title: "Surface Simplification",
    description: "In an error-quadrics mesh simplifier, I used indexed triangle lists for 3D connectivity and handled under-constrained edge vertices that lacked three independent planes.",
    tag: "Error quadrics",
    href: "stories/surface-simplification/index.html",
  },
  {
    title: "Geometry Compression",
    description: "I built an EdgeBreaker encoder and decoder with parallelogram prediction for CAD models, powering the eDrawings format with under-10-second assembly loads on early-2000s hardware.",
    tag: "EdgeBreaker · CAD",
    href: "stories/geometry-compression/index.html",
  },
  {
    title: "Triangle List Optimization",
    description: "I reordered CAD triangle lists with greedy dismissal tuned to a 12-entry vertex cache, hitting 95% of display-list frame rates in about 10% of the load time.",
    tag: "CAD · vertex cache",
    href: "stories/triangle-list-optimization/index.html",
  },
  {
    title: "Spriting",
    description: "To keep object dragging interactive in sub-10-fps Hoops scenes, I cached the static background across four implementations from render-to-texture to PBOs and front-buffer copies.",
    tag: "Hoops",
    href: "stories/spriting/index.html",
  },
  {
    title: "Clash Detection",
    description: "To avoid minute-long brute-force CAD collision checks, we wrapped part and environment triangles in overlapping, median-split, part-relative octrees with inline index buffers.",
    tag: "Octrees",
    href: "stories/clash-detection/index.html",
  },
  {
    title: "Depth Peeling / Shadow Mapping",
    description: "I tuned OpenGL shadow mapping to prevent acne and Peter Panning, then repurposed the SGIX_shadow hardware depth test for order-independent depth peeling 10x faster than CPU z-sorting.",
    tag: "OpenGL",
    href: "stories/depth-peeling-shadow-mapping/index.html",
  },
  {
    title: "Texture Formats in Google Maps",
    description: "I compiled Crunch via Emscripten to ship GPU-ready WebGL textures on Google Maps, then convinced Geo leadership to join Android and Chrome in co-funding the $750K HyperETC format for iPhone ETC2 hardware.",
    tag: "Google Maps · WebGL",
    href: "stories/google-maps-texture-formats/index.html",
  },
  {
    title: "Tutorial Health",
    description: "As tech lead for Google Cloud tutorials, I caught stale docs via mismatched xrefs and merged step drop-off analytics with Cloud sign-up metrics so tech writers could prioritize high-impact fixes.",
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
