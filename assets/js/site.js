/* The ONE — shared behaviour for sub pages (menu, year, motion). */
(function () {
  var menuButton = document.querySelector(".menu-toggle");
  var menu = document.getElementById("main-nav");
  if (menuButton && menu) {
    function setOpen(open) { menu.classList.toggle("is-open", open); menuButton.setAttribute("aria-expanded", String(open)); menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
    menuButton.addEventListener("click", function () { setOpen(menuButton.getAttribute("aria-expanded") !== "true"); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") { setOpen(false); menuButton.focus(); } });
  }
  var year = document.getElementById("year"); if (year) year.textContent = String(new Date().getFullYear());
})();
    /* Motion layer: progressive enhancement only. Nothing here is required to read or use the page. */
    (function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      var body = document.body;
      var progress = document.querySelector(".scroll-progress");
      var header = document.querySelector(".site-header");
      var heroImg = document.querySelector(".hero-media img");
      var navLinks = document.querySelectorAll(".nav-links a[href^='#']");
      var timeline = document.querySelector("[data-timeline]");
      var timelineFill = timeline ? timeline.querySelector("i") : null;
      var menuButton = document.querySelector(".menu-toggle");
      var sections = Array.prototype.slice.call(document.querySelectorAll("main > section[id]"));

      /* Reveal on scroll */
      var targets = [];
      function mark(selector, stagger) {
        Array.prototype.forEach.call(document.querySelectorAll(selector), function (el, i) {
          if (el.closest(".hero") || el.hasAttribute("data-reveal")) return;
          el.setAttribute("data-reveal", "");
          if (stagger) el.style.setProperty("--d", ((i % stagger) * 80) + "ms");
          targets.push(el);
        });
      }
      mark(".section-head, .visit-heading, .slim-grid > div:first-child, .manifesto, .pull-quote, .clinic-copy, .fine-print, .process-note, .prose, .quote-block, .person, .credential, .form, .aside-note");
      mark(".trust span", 4);
      mark(".feel-card, .pillar", 3);
      mark(".treatment, .card", 3);
      mark(".services-foot, .slim-panel, .visit-card, .faq-list, .choose-label, .pillars-foot, .subnav, .treatment-block");
      mark(".why-item", 4);
      mark(".member", 3);
      mark(".gallery figure", 3);
      mark(".plan", 2);
      mark(".process .step", 5);
      mark(".review-card", 3);

      var canAnimate = !reduce.matches && "IntersectionObserver" in window;
      if (canAnimate) {
        body.classList.add("motion");
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
        targets.forEach(function (el) { observer.observe(el); });
      }
      var pending = targets.slice();
      function catchUp(vh) {
        if (!canAnimate || !pending.length) return;
        pending = pending.filter(function (el) {
          if (el.classList.contains("in")) return false;
          if (el.getBoundingClientRect().bottom < vh * 0.5) { el.classList.add("in"); return false; }
          return true;
        });
      }

      /* Scroll-linked effects */
      var ticking = false;
      function frame() {
        ticking = false;
        var vh = window.innerHeight;
        var y = window.scrollY || window.pageYOffset || 0;
        var max = Math.max(1, document.documentElement.scrollHeight - vh);
        if (progress) progress.style.transform = "scaleX(" + Math.min(1, y / max) + ")";
        if (header) header.classList.toggle("is-scrolled", y > 8);
        catchUp(vh);

        if (heroImg && canAnimate && y < vh * 1.2) {
          heroImg.style.translate = "0 " + Math.min(y * 0.08, 60).toFixed(1) + "px";
        }

        if (timeline && timelineFill) {
          var t = timeline.getBoundingClientRect();
          var p = (vh * 0.8 - t.top) / (vh * 0.5);
          timelineFill.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
        }

        var activeId = "";
        sections.forEach(function (section) {
          if (!section.hidden && section.getBoundingClientRect().top < vh * 0.4) activeId = section.id;
        });
        navLinks.forEach(function (link) {
          var on = activeId && link.getAttribute("href") === "#" + activeId;
          link.classList.toggle("is-active", !!on);
          if (on) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
        });
      }
      function request() {
        if (!ticking) { ticking = true; window.requestAnimationFrame(frame); }
      }
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", request, { passive: true });
      window.addEventListener("load", request);
      request();

      /* Lock page scroll while the mobile menu is open */
      if (menuButton && "MutationObserver" in window) {
        new MutationObserver(function () {
          body.style.overflow = menuButton.getAttribute("aria-expanded") === "true" ? "hidden" : "";
        }).observe(menuButton, { attributes: true, attributeFilter: ["aria-expanded"] });
      }
    })();
