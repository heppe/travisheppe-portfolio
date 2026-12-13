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
];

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
