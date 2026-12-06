/* IFPQA – interactions (menu, galerie, formulaire WhatsApp) */
(function () {
  "use strict";

  var WA_NUMBER = "22607954040";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Rend inerte (clavier, lecteur d'écran) tout ce qui est hors de l'élément ouvert */
  function inertExcept(keep, on) {
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el !== keep && el.tagName !== "SCRIPT" && !el.contains(keep)) el.inert = on;
    });
  }

  /* ---------- Menu mobile ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    inertExcept(menuBtn.closest("header"), open);
    if (open) { var first = nav.querySelector("a"); if (first) first.focus(); }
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

  /* ---------- Carrousel mobile : indicateur de position ---------- */
  document.querySelectorAll(".cards.carousel").forEach(function (track) {
    var n = track.children.length;
    var dots = document.createElement("div");
    dots.className = "carousel-dots";
    dots.setAttribute("aria-hidden", "true");
    for (var i = 0; i < n; i++) dots.appendChild(document.createElement("span"));
    track.after(dots);
    var raf = 0;
    function update() {
      raf = 0;
      var step = track.children[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
      var maxScroll = track.scrollWidth - track.clientWidth;
      var idx = track.scrollLeft >= maxScroll - 4 ? n - 1 : Math.round(track.scrollLeft / step);
      Array.prototype.forEach.call(dots.children, function (d, j) { d.classList.toggle("is-active", j === idx); });
    }
    track.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    update();
  });

  /* ---------- Apparition au défilement ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    /* Une fois entré, l'élément perd .reveal : sa transition d'entrée n'écrase plus celles du survol */
    function settle(el) {
      el.classList.remove("reveal", "is-visible");
      el.style.removeProperty("--stagger");
    }
    var STAGGER = [0, 60, 100, 130, 150];
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        /* Décalage entre éléments entrant ensemble, écarts dégressifs (60, 40, 30, 20 ms), plafonné (D-10) */
        el.style.setProperty("--stagger", STAGGER[Math.min(n++, STAGGER.length - 1)] + "ms");
        el.classList.add("is-visible");
        io.unobserve(el);
        setTimeout(function () { settle(el); }, 400 + 200 + 50);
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
    document.body.appendChild(lb); /* hors de <main>, pour pouvoir rendre la page inerte derrière */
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
    var closeTimer = 0;
    function open(it) {
      lastFocus = it;
      clearTimeout(closeTimer);
      lb.hidden = false;
      lb.offsetWidth; /* point de départ de la transition */
      lb.classList.add("is-open");
      document.body.classList.add("menu-open");
      inertExcept(lb, true);
      show(visible().indexOf(it));
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      if (!lb.classList.contains("is-open")) return;
      lb.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      inertExcept(lb, false);
      if (lastFocus) lastFocus.focus();
      closeTimer = setTimeout(function () { lb.hidden = true; lbImg.removeAttribute("src"); }, 150);
    }
    items.forEach(function (it) { it.addEventListener("click", function () { open(it); }); });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) {
      if (suppressClick) { suppressClick = false; return; } /* fin d'un balayage, pas un tap */
      if (e.target === lb || e.target.classList.contains("lb-stage")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
    /* Balayage : l'image suit le doigt (1:1), puis change sur distance OU vitesse, sinon revient en place */
    var stage = lb.querySelector(".lb-stage");
    var drag = null, suppressClick = false;
    function currentX() {
      var t = getComputedStyle(lbImg).transform;
      return t && t !== "none" ? new DOMMatrixReadOnly(t).m41 : 0;
    }
    function settleTo(x, ms, done) {
      lbImg.style.transition = "transform " + ms + "ms cubic-bezier(0.23, 1, 0.32, 1)";
      lbImg.style.transform = "translateX(" + x + "px)";
      clearTimeout(lbImg._t);
      lbImg._t = setTimeout(function () { lbImg.style.transition = ""; if (done) done(); }, ms);
    }
    stage.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return; /* souris : flèches et clavier */
      clearTimeout(lbImg._t);
      var x0 = currentX(); /* reprise en vol : on repart de la position actuelle */
      lbImg.style.transition = "none";
      lbImg.style.transform = "translateX(" + x0 + "px)";
      drag = { id: e.pointerId, startX: e.clientX - x0, lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false };
    });
    stage.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(e.clientX - drag.lastX) > 3) { drag.moved = true; stage.setPointerCapture(e.pointerId); }
      var dt = e.timeStamp - drag.lastT;
      if (dt > 0) drag.v = 0.8 * ((e.clientX - drag.lastX) / dt) + 0.2 * drag.v;
      drag.lastX = e.clientX; drag.lastT = e.timeStamp;
      lbImg.style.transform = "translateX(" + dx + "px)";
    });
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.startX, v = drag.v, w = stage.clientWidth;
      suppressClick = drag.moved;
      drag = null;
      var go = (Math.abs(dx) > w * 0.25 || Math.abs(v) > 0.5) && e.type !== "pointercancel";
      if (!go || (dx === 0)) { settleTo(0, 200); return; }
      var dir = dx < 0 ? 1 : -1;
      if (reduceMotion) { lbImg.style.transform = ""; show(current + dir); return; }
      settleTo(-dir * w, 160, function () {
        show(current + dir);
        lbImg.style.transition = "none";
        lbImg.style.transform = "translateX(" + dir * w * 0.3 + "px)";
        lbImg.offsetWidth;
        settleTo(0, 220, function () { lbImg.style.transform = ""; });
      });
    }
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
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

    var MSG = {
      nom: "Indiquez votre nom et prénom.",
      telephone: "Indiquez un numéro de téléphone (8 chiffres au moins).",
      formation: "Choisissez une formation dans la liste."
    };
    function check(name) {
      var field = form.elements[name];
      var err = form.querySelector('[data-err="' + name + '"]');
      var v = field.value.trim();
      var bad = name === "telephone" ? v.replace(/\D/g, "").length < 8 : !v;
      field.setAttribute("aria-invalid", String(bad));
      err.id = err.id || "err-" + name;
      if (bad) field.setAttribute("aria-describedby", err.id); else field.removeAttribute("aria-describedby");
      err.textContent = bad ? MSG[name] : "";
      return !bad;
    }
    /* Validation à la sortie du champ, puis en direct une fois l'erreur affichée */
    Object.keys(MSG).forEach(function (name) {
      var field = form.elements[name];
      field.addEventListener("blur", function () { if (field.value.trim() || field.getAttribute("aria-invalid")) check(name); });
      field.addEventListener(field.tagName === "SELECT" ? "change" : "input", function () {
        if (field.getAttribute("aria-invalid") === "true") check(name);
      });
    });

    var submitBtn = form.querySelector('[type="submit"]');
    var submitHTML = submitBtn.innerHTML;
    var status = document.createElement("p");
    status.className = "form-status";
    status.setAttribute("role", "status");
    form.appendChild(status);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(MSG).forEach(function (name) {
        if (!check(name) && !firstBad) firstBad = form.elements[name];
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
      var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      submitBtn.disabled = true;
      submitBtn.textContent = "Ouverture de WhatsApp…";
      window.open(url, "_blank", "noopener");
      setTimeout(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = submitHTML;
        status.innerHTML = "";
        var t = document.createElement("strong");
        t.textContent = "Message prêt dans WhatsApp. ";
        var span = document.createElement("span");
        span.textContent = "Il ne reste qu’à appuyer sur Envoyer. WhatsApp ne s’est pas ouvert ? ";
        var a = document.createElement("a");
        a.href = url; a.target = "_blank"; a.rel = "noopener";
        a.textContent = "Ouvrir le message";
        status.append(t, span, a);
        status.classList.add("is-visible");
      }, 600);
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
