// js/nav.js — Inject navbar into every page
// ============================================================
(function () {
  const navHTML = `
  <nav class="navbar">
    <div class="container nav-inner">
      <a href="index.html" class="nav-brand">
        <div class="nav-brand-icon">
          <svg viewBox="0 0 24 24"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg>
        </div>
        <div>
          <div class="nav-brand-name">CampusConnect</div>
          <div class="nav-brand-sub">College Clubs Portal</div>
        </div>
      </a>

      <div class="nav-links" id="nav-links">
        <a href="index.html">Home</a>
        <a href="clubs.html">Clubs</a>
        <a href="events.html">Events</a>
        <a href="circulars.html">Circulars</a>
      </div>

      <div id="nav-right"></div>

      <div class="nav-toggle" id="nav-toggle">
        <span></span><span></span><span></span>
      </div>
    </div>
  </nav>
  `;

  // Insert nav at the top of body
  const target = document.getElementById('navbar-placeholder');
  if (target) target.outerHTML = navHTML;
})();
