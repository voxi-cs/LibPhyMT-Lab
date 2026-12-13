/*
 * This is (most likely) Main/Research & Simulations/N-Body Problem/
 * Content_list/index.js — check the path before you overwrite anything,
 * since several of your uploaded files shared the generic name
 * "index.js" and I'm matching this one to its content, not a path I
 * fetched directly.
 *
 * Two things were removed:
 *
 * 1. The navbar fetch/inject block. This page also loads
 *    The_Structure/index.js, which (going by the same pattern as
 *    Nav.js) is almost certainly doing the identical fetch — meaning
 *    this had the same race-condition problem described in the
 *    chapter-list fix: whichever finished last would win, silently
 *    discarding the other's work.
 *
 * 2. initMenu(). It toggled an "active" class on `.nav-links` — but
 *    `.nav-links` is the desktop link list, and NavigationBar.css has
 *    no rule at all for `.nav-links.active`. The actual mobile dropdown
 *    is a separate element, #mobileMenu, which this function never
 *    touched. So on this page, clicking the hamburger was doing nothing
 *    visible, independent of the race condition above. Navigation
 *    interactivity is now handled by NavigationBar.js itself, which
 *    does target #mobileMenu correctly.
 *
 * initCopyButtons() was also being called here but isn't defined
 * anywhere in this file. If it isn't defined in The_Structure/
 * Structure.js either (loaded alongside this on your individual P1/P2/P3
 * pages), it's been throwing a ReferenceError that gets silently
 * swallowed by the .catch() that used to wrap all of this — after
 * initMenu had already run. Worth checking whether the "Copy" buttons
 * on your code blocks actually work.
 */

document.querySelectorAll(".lesson-box").forEach((box) => {
  box.addEventListener("click", function () {
    const link = this.getAttribute("data-link");
    window.location.href = link;
  });
});
