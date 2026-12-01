/* ============================================================
   LE 22 — 2LPA
   Interactions : navigation, révélations, compteurs, formulaire
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Header + progression ---------- */
  var header = document.querySelector("[data-header]");
  var progress = document.querySelector("[data-progress]");
  var lastY = window.scrollY;

  function onScroll() {
    var y = window.scrollY;

    if (header) {
      header.classList.toggle("is-scrolled", y > 16);
    }

    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.width = (ratio * 100).toFixed(2) + "%";
    }

    lastY = y;
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector("[data-menu-toggle]");
  var mobileMenu = document.querySelector("[data-mobile-menu]");
  var menuLinks = mobileMenu
    ? Array.prototype.slice.call(
        mobileMenu.querySelectorAll(".mobile-menu__nav a")
      )
    : [];
  var pageRegions = Array.prototype.slice.call(
    document.querySelectorAll("main, .site-footer")
  );

  function setMenu(open) {
    if (!toggle || !mobileMenu) return;

    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    mobileMenu.setAttribute("aria-hidden", open ? "false" : "true");

    pageRegions.forEach(function (region) {
      if (open) region.setAttribute("inert", "");
      else region.removeAttribute("inert");
    });

    if (header) {
      header.classList.toggle("menu-open", open);
    }

    if (open) {
      window.setTimeout(function () {
        if (menuLinks[0]) menuLinks[0].focus();
      }, 220);
    }
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"));
    });
  }

  menuLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setMenu(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
      setMenu(false);
      if (toggle) toggle.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 980) setMenu(false);
  });

  /* ---------- Spotlight du hero ---------- */
  var hero = document.querySelector("[data-hero]");
  var spot = document.querySelector("[data-spot]");

  if (hero && spot && window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
    var spotFrame = null;
    var spotX = 72;
    var spotY = 34;

    hero.addEventListener("pointermove", function (event) {
      var rect = hero.getBoundingClientRect();
      spotX = ((event.clientX - rect.left) / rect.width) * 100;
      spotY = ((event.clientY - rect.top) / rect.height) * 100;

      if (spotFrame) return;
      spotFrame = window.requestAnimationFrame(function () {
        spot.style.setProperty("--x", spotX.toFixed(2) + "%");
        spot.style.setProperty("--y", spotY.toFixed(2) + "%");
        spotFrame = null;
      });
    });
  }

  /* ---------- Révélations au défilement ---------- */
  var revealItems = Array.prototype.slice.call(
    document.querySelectorAll(".reveal")
  );

  if (!("IntersectionObserver" in window) || reduceMotion) {
    document.documentElement.classList.add("reveal-ready");
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    document.documentElement.classList.add("reveal-ready");
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* ---------- Navigation active ---------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav a[href^="#"]')
  );
  var sectionToLink = new Map();

  navLinks.forEach(function (link) {
    var id = link.getAttribute("href");
    if (!id || id === "#") return;
    var section = document.querySelector(id);
    if (section) sectionToLink.set(section, link);
  });

  if ("IntersectionObserver" in window && sectionToLink.size) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.remove("is-active");
          });
          var active = sectionToLink.get(entry.target);
          if (active) active.classList.add("is-active");
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );

    sectionToLink.forEach(function (link, section) {
      navObserver.observe(section);
    });
  }

  /* ---------- Compteurs ---------- */
  var counters = Array.prototype.slice.call(
    document.querySelectorAll("[data-count]")
  );

  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (!Number.isFinite(target) || target === 0) {
      el.textContent = "0";
      return;
    }

    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }

    var duration = 1500;
    var started = null;

    function frame(now) {
      if (started === null) started = now;
      var progress = Math.min(1, (now - started) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(frame);
      else el.textContent = String(target);
    }

    window.requestAnimationFrame(frame);
  }

  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(runCounter);
    } else {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.5 }
      );

      counters.forEach(function (counter) {
        counterObserver.observe(counter);
      });
    }
  }

  /* ---------- Formulaire de contact (mailto) ---------- */
  var contactForm = document.querySelector("[data-contact-form]");

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!contactForm.reportValidity()) return;

      var name = contactForm.elements.name.value.trim();
      var email = contactForm.elements.email.value.trim();
      var message = contactForm.elements.message.value.trim();

      var subject = "Contact site Le 22 — " + name;
      var body =
        "Nom : " +
        name +
        "\nE-mail : " +
        email +
        "\n\n" +
        message;

      var note = document.querySelector("[data-form-note]");
      if (note) {
        note.textContent =
          "Votre logiciel de messagerie va s'ouvrir avec votre message. Merci !";
        note.classList.add("is-success");
        note.setAttribute("role", "status");
      }

      window.location.href =
        "mailto:contact@2lpa.fr?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
    });
  }

  /* ---------- Sommaire du dossier ---------- */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll('.toc__list a[href^="#"]')
  );

  if (tocLinks.length) {
    var tocSections = [];

    tocLinks.forEach(function (link) {
      var id = link.getAttribute("href");
      var section = id && id !== "#" ? document.querySelector(id) : null;
      if (section) tocSections.push({ section: section, link: link });
    });

    function updateToc() {
      var current = tocSections[0];

      tocSections.forEach(function (item) {
        var rect = item.section.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.32) current = item;
      });

      tocLinks.forEach(function (link) {
        link.classList.remove("is-active");
      });
      if (current) current.link.classList.add("is-active");
    }

    window.addEventListener("scroll", updateToc, { passive: true });
    updateToc();

    var printButton = document.querySelector("[data-print]");
    if (printButton) {
      printButton.addEventListener("click", function () {
        window.print();
      });
    }
  }

  /* ---------- Année dans le pied de page ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
