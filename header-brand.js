// Homepage header brand: stays hidden while the hero "Travis Heppe" heading is
// on screen, then rolls into the sticky header once that heading scrolls past it.
(function () {
  var root = document.documentElement;
  var heading = document.getElementById("intro-heading");
  var brand = document.querySelector(".site-header .brand");
  var header = document.querySelector(".site-header");

  function showAlways() {
    root.classList.remove("brand-reveal");
    if (brand) {
      brand.classList.remove("is-visible");
      brand.removeAttribute("aria-hidden");
      brand.removeAttribute("tabindex");
    }
  }

  if (!heading || !brand || !header || !("IntersectionObserver" in window)) {
    showAlways();
    return;
  }

  function setVisible(visible) {
    brand.classList.toggle("is-visible", visible);
    if (visible) {
      brand.removeAttribute("aria-hidden");
      brand.removeAttribute("tabindex");
    } else {
      brand.setAttribute("aria-hidden", "true");
      brand.setAttribute("tabindex", "-1");
    }
  }

  var observer = null;
  function watch() {
    if (observer) observer.disconnect();
    // Shrink the top of the viewport by the sticky header height, so the
    // heading counts as gone once it has slid fully behind the header.
    var headerHeight = Math.ceil(header.getBoundingClientRect().height);
    // Distance that puts the hidden brand fully below the header's bottom edge.
    root.style.setProperty("--brand-reveal-shift", headerHeight + "px");
    observer = new IntersectionObserver(
      function (entries) {
        var entry = entries[entries.length - 1];
        // Reveal only when the heading left through the top, not if it sits below the fold.
        var pastTop = entry.boundingClientRect.bottom <= headerHeight;
        setVisible(!entry.isIntersecting && pastTop);
      },
      { rootMargin: "-" + headerHeight + "px 0px 0px 0px", threshold: 0 }
    );
    observer.observe(heading);
  }

  setVisible(false);
  watch();

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(watch, 150);
  });
})();
