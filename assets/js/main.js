/* Rythu Bidda Foundation — vanilla JS, no dependencies */
(function () {
  "use strict";
  var doc = document;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- sticky header shadow ---- */
  var header = doc.querySelector(".site-header");
  function onScroll() { header && header.classList.toggle("is-scrolled", window.scrollY > 8); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- mobile menu ---- */
  var toggle = doc.querySelector(".menu-toggle");
  function setMenu(open) {
    doc.body.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
  }
  if (toggle) {
    toggle.addEventListener("click", function () { setMenu(!doc.body.classList.contains("nav-open")); });
    doc.querySelectorAll("#site-nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) setMenu(false); });
  }

  /* ---- reveal on scroll ---- */
  var revealEls = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- animated counters ---- */
  var counters = doc.querySelectorAll("[data-count]");
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count")), suffix = el.textContent.replace(/[0-9.,\s]/g, "");
    if (reduce || isNaN(target)) { return; }
    var start = performance.now(), dur = 1400;
    function tick(now) {
      var t = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-IN") + suffix;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* ---- lightbox ---- */
  var lb = doc.getElementById("lightbox");
  if (lb) {
    var img = doc.getElementById("lb-img"), cap = doc.getElementById("lb-cap");
    var tiles = [], cur = 0, lastFocus = null;
    function collect() { tiles = Array.prototype.slice.call(doc.querySelectorAll(".tile")); }
    function show(i) {
      cur = (i + tiles.length) % tiles.length;
      var t = tiles[cur];
      img.src = t.getAttribute("data-full");
      img.alt = t.querySelector("img").alt;
      cap.textContent = t.getAttribute("data-cap") || "";
    }
    function open(i) {
      collect(); lastFocus = doc.activeElement; show(i);
      lb.hidden = false; lb.classList.add("open"); doc.body.style.overflow = "hidden";
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      lb.classList.remove("open"); lb.hidden = true; doc.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    doc.addEventListener("click", function (e) {
      var t = e.target.closest(".tile");
      if (t) { collect(); open(tiles.indexOf(t)); }
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(cur - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    doc.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(cur - 1);
      else if (e.key === "ArrowRight") show(cur + 1);
      else if (e.key === "Tab") { // keep focus inside dialog
        var f = lb.querySelectorAll("button"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---- copy buttons (donate page) ---- */
  doc.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-copy");
      var done = function () { var o = b.textContent; b.textContent = "Copied"; setTimeout(function () { b.textContent = o; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, done); else done();
    });
  });

  /* ---- contact form: opens email / WhatsApp with the message pre-filled ---- */
  var form = doc.getElementById("contact-form");
  if (form) {
    var q = new URLSearchParams(location.search).get("topic");
    if (q && form.topic) form.topic.value = q;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = doc.getElementById("form-msg");
      if (!form.name.value.trim() || !form.message.value.trim()) { msg.style.color = "#b8392f"; msg.textContent = "Please enter your name and a message."; return; }
      var topic = form.topic.options[form.topic.selectedIndex].text;
      var text = "Hello Rythu Bidda Foundation,\n\n" + form.message.value.trim() + "\n\nTopic: " + topic + "\nName: " + form.name.value.trim() + (form.phone.value.trim() ? "\nPhone: " + form.phone.value.trim() : "");
      var email = form.getAttribute("data-email"), wa = form.getAttribute("data-wa");
      msg.style.color = "";
      msg.textContent = "Opening your " + (wa ? "WhatsApp" : "email") + " app to send your message…";
      location.href = wa
        ? "https://wa.me/" + wa + "?text=" + encodeURIComponent(text)
        : "mailto:" + email + "?subject=" + encodeURIComponent(topic + " — website enquiry") + "&body=" + encodeURIComponent(text);
    });
  }
})();
