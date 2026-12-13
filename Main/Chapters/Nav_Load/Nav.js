/*
 * Nav.js (Main/Chapters/Nav_Load/Nav.js)
 * Included on the homepage and every chapter/lesson page.
 *
 * The navbar-loading logic that used to live in this file — fetch
 * NavigationBar.html, inject it, append NavigationBar.css, call
 * initNavigation() — has moved into NavigationBar.js itself, which now
 * loads and wires itself up on its own. This file just pulls that
 * script in once. Everything below is unchanged: your lesson-page
 * video lazy-loading still works exactly as it did before.
 */

(function loadNavigationBar() {
  var script = document.createElement("script");
  script.src = "/LibPhyMT-Lab/Main/Navigation-bar/NavigationBar.js";
  document.head.appendChild(script);
})();

/*
 * Lazy-load videos when they get close to the viewport.
 * The video will NOT autoplay.
 */
document.addEventListener("DOMContentLoaded", function () {
  var lazyVideos = document.querySelectorAll("video[data-src]");

  if (!("IntersectionObserver" in window)) {
    // Fallback for older browsers:
    lazyVideos.forEach(function (video) {
      loadVideo(video);
    });
    return;
  }

  var videoObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          loadVideo(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: "300px 0px",
      threshold: 0,
    }
  );

  lazyVideos.forEach(function (video) {
    videoObserver.observe(video);
  });

  function loadVideo(video) {
    var source = document.createElement("source");
    source.src = video.dataset.src;
    source.type = "video/mp4";
    video.appendChild(source);
    video.load();
    video.removeAttribute("data-src");
  }
});
