/* IFPQA – interactions (menu, galerie, formulaire WhatsApp) */
(function () {
  "use strict";

  var WA_NUMBER = "22607954040";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu mobile ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
    });
    window.matchMedia("(min-width: 960px)").addEventListener("change", function () { setMenu(false); });
  }

  /* ---------- Année ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Apparition au défilement ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Puces de navigation (page Formations) ---------- */
  var chips = document.querySelectorAll(".chips-nav a");
  if (chips.length && "IntersectionObserver" in window) {
    var byId = {};
    chips.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        chips.forEach(function (a) { a.classList.remove("is-active"); });
        var a = byId[en.target.id];
        if (a) {
          a.classList.add("is-active");
          a.parentNode.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: reduceMotion ? "auto" : "smooth" });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
  }

  /* ---------- Galerie : filtres + visionneuse ---------- */
  var gallery = document.querySelector(".gallery");
  if (gallery) {
    var items = Array.prototype.slice.call(gallery.querySelectorAll("button"));
    var filterBtns = document.querySelectorAll(".filters button");
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.dataset.filter;
        filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        items.forEach(function (it) { it.hidden = f !== "all" && it.dataset.cat !== f; });
      });
    });

    var lb = document.querySelector(".lightbox");
    var lbImg = lb.querySelector(".lb-stage img");
    var lbCap = lb.querySelector(".lb-caption");
    var lbCount = lb.querySelector(".lb-count");
    var current = 0;
    var lastFocus = null;
    function visible() { return items.filter(function (it) { return !it.hidden; }); }
    function show(i) {
      var list = visible();
      current = (i + list.length) % list.length;
      var it = list[current];
      var img = it.querySelector("img");
      lbImg.src = it.dataset.full;
      lbImg.alt = img.alt;
      lbCap.textContent = img.alt;
      lbCount.textContent = (current + 1) + " / " + list.length;
    }
    function open(it) {
      lastFocus = it;
      lb.hidden = false;
      document.body.classList.add("menu-open");
      show(visible().indexOf(it));
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      lb.hidden = true;
      document.body.classList.remove("menu-open");
      lbImg.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    }
    items.forEach(function (it) { it.addEventListener("click", function () { open(it); }); });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-stage")) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
    var startX = null;
    lb.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  /* ---------- Formulaire : message prérempli pour WhatsApp ---------- */
  var form = document.getElementById("form-wa");
  if (form) {
    var pre = new URLSearchParams(location.search).get("formation");
    if (pre) {
      Array.prototype.forEach.call(form.formation.options, function (o) {
        if (o.value === pre) form.formation.value = pre;
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      ["nom", "telephone", "formation"].forEach(function (name) {
        var field = form.elements[name];
        var err = form.querySelector('[data-err="' + name + '"]');
        var bad = !field.value.trim();
        field.setAttribute("aria-invalid", String(bad));
        err.textContent = bad ? "Ce champ est requis." : "";
        if (bad && !firstBad) firstBad = field;
      });
      if (firstBad) { firstBad.focus(); return; }
      var lines = [
        "Bonjour IFPQA,",
        "Je souhaite avoir des informations sur la formation : " + form.formation.value + ".",
        "Nom : " + form.nom.value.trim(),
        "Téléphone : " + form.telephone.value.trim()
      ];
      if (form.ville.value.trim()) lines.push("Ville : " + form.ville.value.trim());
      if (form.message.value.trim()) lines.push("", form.message.value.trim());
      window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
    });
  }

  /* Plan d'accès : la carte Google n'est chargée qu'à la demande (vie privée, poids de page) */
  var map = document.querySelector(".map[data-map-src]");
  if (map) {
    var mapBtn = map.querySelector("[data-map-load]");
    mapBtn.hidden = false;
    mapBtn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = map.dataset.mapSrc;
      f.title = "Carte : emplacement d’IFPQA à Ouagadougou";
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      f.allowFullscreen = true;
      map.appendChild(f);
      map.querySelector(".map-placeholder").remove();
      f.focus();
    });
  }
})();
