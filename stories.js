// Work story cards on the homepage, shown below the demos.
//
// Add a card by appending an object to the stories array:
//
//   {
//     title: "My story",                // required
//     description: "One or two sentences.",
//     tag: "notes",                     // optional, short label
//     href: "stories/my-story/index.html\"         // optional, defaults to "#"
//   }
//
// To ship the page behind that card, add stories/my-story/index.html
// and set href to "stories/my-story/".

const stories = [
  {
    title: "GL_SELECT",
    description: "As an SGI intern in 1997, I rewrote OpenGL selection-mode clipping in software after a hardware change dropped support for it. An early-exit loop over the six frustum planes gave a 2x speedup, and a MIPS assembly glVertex added another 50%.",
    tag: "SGI · 1997",
    href: "stories/gl-select/index.html\",
  },
  {
    title: "Surface Simplification",
    description: "Notes from the error quadrics work: handling under-constrained vertices that sit on an edge or lack three independent planes, and storing the mesh as triangle lists with vertices referenced by index.",
    tag: "Error quadrics",
    href: "stories/surface-simplification/index.html\",
  },
  {
    title: "Geometry Compression",
    description: "I implemented the EdgeBreaker encoder and decoder for CAD models, the geometry compression behind the eDrawings format. Typical assemblies loaded in under ten seconds, decode included, on early-2000s Pentium-class machines.",
    tag: "EdgeBreaker · CAD",
    href: "stories/geometry-compression/index.html\",
  },
  {
    title: "Triangle List Optimization",
    description: "I reordered triangles with a greedy dismissal strategy so vertices were reused from the post-transform lighting cache, and confirmed a cache size of 12 was near-optimal. The result reached 95% of the frame rate of compiled display lists with about 10% of the load time.",
    tag: "CAD · vertex cache",
    href: "stories/triangle-list-optimization/index.html\",
  },
  {
    title: "Spriting",
    description: "Spriting in Hoops let users drag items interactively when the whole scene ran below 10 fps. I implemented it four different ways, from render to texture to copying the front buffer directly into a texture.",
    tag: "Hoops",
    href: "stories/spriting/index.html\",
  },
  {
    title: "Clash Detection",
    description: "Clash detection checked a part of tens of thousands of triangles against an environment of several hundred thousand, which would take minutes as a full NxM comparison. We wrapped the triangles in overlapping octrees, split at the median in X, Y, and Z.",
    tag: "Octrees",
    href: "stories/clash-detection/index.html\",
  },
  {
    title: "Depth Peeling / Shadow Mapping",
    description: "Shadow mapping needed tight bounding volumes and a tuned depth offset to avoid shadow acne and Peter Panning. Depth peeling rendered order-independent transparency in layers and tested 10x faster than z-sorting transparent triangles back to front.",
    tag: "OpenGL",
    href: "stories/depth-peeling-shadow-mapping/index.html\",
  },
  {
    title: "Texture Formats in Google Maps",
    description: "We stored map textures in GPU formats and recompressed them with Crunch, so clients skipped decompressing to RGB and recompressing. Google Maps became the first large-scale WebGL application, and Android, Chrome, and Maps later split a $750,000 contract for a new ETC2-ready format, HyperETC.",
    tag: "Google Maps · WebGL",
    href: "stories/google-maps-texture-formats/index.html\",
  },
  {
    title: "Tutorial Health",
    description: "As tech lead for the Google Cloud Console tutorial platform, I built detection for stale tutorials using mismatched cross-references (xrefs). A double-digit percentage of new Cloud sign-ups happened while following a tutorial flow.",
    tag: "Google Cloud",
    href: "stories/tutorial-health/index.html\",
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
