/*!
 * NavigationBar.js
 * Self-loading, accessible site navigation.
 *
 * On a page with <div id="navbar-container"></div>, this fetches
 * NavigationBar.html + NavigationBar.css, reserves the right amount of
 * space immediately (so the rest of the page never jumps), waits for
 * the stylesheet before revealing the markup (no flash of unstyled
 * nav), then wires up the mobile menu.
 *
 * Opened directly (NavigationBar.html standalone — no #navbar-container
 * on the page, the markup is already sitting in <body>), it just wires
 * up the mobile menu against what's already there — nothing to fetch.
 *
 * USAGE on a real page:
 *   <div id="navbar-container"></div>
 *   <script src="/LibPhyMT_mu/Main/Navigation-bar/NavigationBar.js"></script>
 * Nothing else is needed — see the note at the bottom of this file
 * about the other scripts that used to duplicate this logic.
 */
(function () {
  "use strict";

  var BASE = "/LibPhyMT_mu/Main/Navigation-bar/";
  var HTML_URL = BASE + "NavigationBar.html";
  var CSS_URL = BASE + "NavigationBar.css";
  var CSS_ID = "navbar-stylesheet";

  var DESKTOP_HEIGHT = 90; // px — keep in sync with .navbar in NavigationBar.css
  var MOBILE_HEIGHT = 70; // px — keep in sync with the max-width:900px rule
  var MOBILE_QUERY = "(max-width: 900px)";

  var booted = false;

  // Reserve space the instant we run, before any network request — this
  // is what actually stops the page jumping once the real markup lands.
  function reserveSpace(container) {
    var isMobile = window.matchMedia && window.matchMedia(MOBILE_QUERY).matches;
    container.style.minHeight = (isMobile ? MOBILE_HEIGHT : DESKTOP_HEIGHT) + "px";
  }

  function loadStylesheet() {
    return new Promise(function (resolve) {
      var existing = document.getElementById(CSS_ID);
      if (existing) {
        if (existing.sheet) {
          resolve();
        } else {
          existing.addEventListener("load", resolve, { once: true });
          existing.addEventListener("error", resolve, { once: true });
        }
        return;
      }
      var link = document.createElement("link");
      link.id = CSS_ID;
      link.rel = "stylesheet";
      link.href = CSS_URL;
      link.addEventListener("load", resolve, { once: true });
      link.addEventListener("error", resolve, { once: true }); // fail open, never hang
      document.head.appendChild(link);
    });
  }

  function fetchHTML() {
    return fetch(HTML_URL).then(function (response) {
      if (!response.ok) throw new Error("NavigationBar.html " + response.status);
      return response.text();
    });
  }

  // Highlights whichever nav link points at the current page.
  function markActiveLink(root) {
    var path = decodeURIComponent(window.location.pathname);
    var links = root.querySelectorAll(".nav-links a[href]");
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var match = link.getAttribute("data-match") || link.getAttribute("href");
      if (path === match) {
        link.setAttribute("aria-current", "page");
        link.classList.add("is-active");
      }
    }
  }

  // If the background video's source ever fails to load, hide the video
  // layer instead of leaving a broken element — the navbar's own
  // background color (see NavigationBar.css) still shows underneath.
  function guardVideoFallback(root) {
    var video = root.querySelector(".VideoBackground video");
    if (!video) return;
    video.addEventListener(
      "error",
      function () {
        var wrap = root.querySelector(".VideoBackground");
        if (wrap) wrap.style.display = "none";
      },
      true
    );
  }

  function initInteractivity(root) {
    var menuIcon = root.querySelector(".menu-icon");
    var mobileMenu = document.getElementById("mobileMenu");
    var menuBackdrop = document.getElementById("menuBackdrop");
    if (!menuIcon || !mobileMenu) return;

    var lastFocused = null;

    function onKeydown(event) {
      if (event.key === "Escape") {
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;
      // Simple focus trap while the mobile menu is open.
      var focusables = mobileMenu.querySelectorAll("a");
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function openMenu() {
      lastFocused = document.activeElement;
      menuIcon.classList.add("open");
      menuIcon.setAttribute("aria-expanded", "true");
      menuIcon.setAttribute("aria-label", "Close navigation menu");
      mobileMenu.classList.add("open");
      mobileMenu.removeAttribute("aria-hidden");
      if (menuBackdrop) menuBackdrop.classList.add("open");
      document.addEventListener("keydown", onKeydown);
      var firstLink = mobileMenu.querySelector("a");
      if (firstLink) firstLink.focus();
    }

    function closeMenu() {
      menuIcon.classList.remove("open");
      menuIcon.setAttribute("aria-expanded", "false");
      menuIcon.setAttribute("aria-label", "Open navigation menu");
      mobileMenu.classList.remove("open");
      mobileMenu.setAttribute("aria-hidden", "true");
      if (menuBackdrop) menuBackdrop.classList.remove("open");
      document.removeEventListener("keydown", onKeydown);
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    menuIcon.addEventListener("click", function () {
      (mobileMenu.classList.contains("open") ? closeMenu : openMenu)();
    });

    if (menuBackdrop) menuBackdrop.addEventListener("click", closeMenu);

    Array.prototype.forEach.call(mobileMenu.querySelectorAll("a"), function (link) {
      link.addEventListener("click", closeMenu);
    });

    // If someone resizes past the breakpoint with the menu open, don't
    // leave an invisible-but-focus-trapping menu "open" underneath.
    if (window.matchMedia) {
      var mql = window.matchMedia(MOBILE_QUERY);
      var onChange = function (event) {
        if (!event.matches) closeMenu();
      };
      if (mql.addEventListener) mql.addEventListener("change", onChange);
      else if (mql.addListener) mql.addListener(onChange); // older Safari
    }
  }

  // Shown only if the fetch itself fails (offline, 404, etc.) — keeps a
  // working way home instead of leaving the page with no nav at all.
  function renderFallback(container) {
    container.innerHTML =
      '<nav class="navbar" aria-label="Primary">' +
      '<div class="nav-col nav-center">' +
      '<a class="Logo" href="/LibPhyMT_mu/index.html">Home</a>' +
      "</div>" +
      "</nav>";
  }

  function boot() {
    var container = document.getElementById("navbar-container");

    if (container) {
      if (booted) return;
      booted = true;

      reserveSpace(container);

      Promise.all([fetchHTML(), loadStylesheet()])
        .then(function (results) {
          container.innerHTML = results[0];
          container.style.minHeight = ""; // real content now sizes itself
          container.classList.add("navbar-container--ready");
          markActiveLink(container);
          guardVideoFallback(container);
          initInteractivity(container);
        })
        .catch(function (error) {
          console.error("Error loading navigation:", error);
          renderFallback(container);
          container.style.minHeight = "";
          container.classList.add("navbar-container--ready");
        });
      return;
    }

    // Standalone case: NavigationBar.html opened directly in a browser.
    // The markup is already on the page — nothing to fetch or inject,
    // just wire up the interactivity against what's already there.
    if (document.querySelector(".navbar") && !booted) {
      booted = true;
      initInteractivity(document);
    }
  }

  // Exposed in case a page injects #navbar-container itself later and
  // needs to (re)trigger loading manually.
  window.NavigationBar = { init: boot };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

/*
 * NOTE: this used to be duplicated, with small variations, across
 * several loader scripts:
 *   - Main/Chapters/Nav_Load/Nav.js (shared by the homepage + chapters)
 *   - each chapter's own LIST_CONTENT/index.js (via a relative path)
 *   - each Research & Simulations topic's Content_list/index.js
 *   - The_Structure/index.js (used on individual R&S content pages)
 * Those all raced to fetch + inject into the same #navbar-container, so
 * whichever one finished last silently won, and interactivity set up by
 * the one that "lost" was thrown away with it. All of that logic now
 * lives above. Each of those files should be reduced to just loading
 * this script once; see the updated Nav.js and the two example
 * per-page scripts shipped alongside this file.
 */
