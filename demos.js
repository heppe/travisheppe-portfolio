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
    href: "https://travisheppe-hilbert.pages.dev",
  },
  {
    title: "Counter",
    description: "Adds one to a number and keeps it in local storage after refresh.",
    tag: "storage",
    href: "#",
  },
  {
    title: "Filter list",
    description: "Filters a short list as you type. A starting point for search.",
    tag: "ui",
    href: "#",
  },
  {
    title: "JSON view",
    description: "Fetches a small JSON file and shows a few fields. Point it at your own data later.",
    tag: "api",
    href: "#",
  },
  {
    title: "Theme switch",
    description: "Toggles two color sets on one page and remembers the last choice.",
    tag: "css",
    href: "#",
  },
  {
    title: "Short form",
    description: "Checks a few fields before submit. Nothing is sent anywhere.",
    tag: "form",
    href: "#",
  },
  {
    title: "Countdown",
    description: "A timer with start, pause, and reset. One screen.",
    tag: "timer",
    href: "#",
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
    if (/^https?:\/\//i.test(href)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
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
