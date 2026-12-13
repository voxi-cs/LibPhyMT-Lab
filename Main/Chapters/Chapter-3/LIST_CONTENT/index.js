/*
 * This is Main/Chapters/Chapter-4/LIST_CONTENT/index.js — and almost
 * certainly the same template every other chapter's LIST_CONTENT/
 * index.js was copied from, so the same fix applies to all of them.
 *
 * The block that used to be here — fetching NavigationBar.html via a
 * relative path and injecting it — has been removed. This page also
 * includes Nav.js (Main/Chapters/Nav_Load/Nav.js), which was doing the
 * exact same thing via an absolute path. Both were racing to write into
 * #navbar-container: whichever one finished last silently won, and if
 * Nav.js's copy "won" first before this one overwrote it, the hamburger
 * menu's click handler — attached by Nav.js's init, to elements this
 * script had already thrown away — stopped working entirely. Now that
 * Nav.js just loads NavigationBar.js (which handles everything), this
 * file only needs to do what's actually specific to this page.
 */

// Make lesson-box clickable
document.querySelectorAll(".lesson-box").forEach((box) => {
  box.addEventListener("click", function () {
    const link = this.getAttribute("data-link");
    window.location.href = link;
  });
});
