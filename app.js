(function () {
  "use strict";

  var films = (window.FILMS || []).slice().sort(function (a, b) { return b.released.localeCompare(a.released); });
  var channel = window.CHANNEL || {};
  var featured = films[0];
  var current = null;
  var player = null;
  var pip = null; // { win, player }

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function thumb(id, size) { return "https://i.ytimg.com/vi/" + id + "/" + (size || "maxresdefault") + ".jpg"; }
  function niceDate(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  }
  function ytUrl(id) { return "https://www.youtube.com/watch?v=" + id; }
  function findFilm(id) { for (var i = 0; i < films.length; i++) if (films[i].id === id) return films[i]; return null; }

  /* ---------- static content ---------- */
  $("navYoutube").href = channel.url;
  $("subscribeBtn").href = channel.subscribeUrl || channel.url;

  if (featured) {
    $("heroBg").style.backgroundImage = 'url("' + thumb(featured.id) + '")';
    $("heroTitle").textContent = featured.title;
    $("heroTitle").setAttribute("data-text", featured.title);
    $("heroKind").textContent = featured.kind;
    $("heroTagline").textContent = featured.tagline;
    $("heroMeta").textContent = niceDate(featured.released) + "  ·  " + featured.runtime;
    $("heroWatch").addEventListener("click", function () { selectFilm(featured, true); });
  }

  function renderGrid() {
    var grid = $("grid");
    grid.innerHTML = "";
    films.forEach(function (f, i) {
      var card = el("button", "card" + (current && current.id === f.id ? " is-current" : ""));
      card.type = "button";
      card.style.setProperty("--i", i);
      card.setAttribute("aria-label", "Play " + f.title);
      card.innerHTML =
        '<div class="card-img">' +
          '<img loading="lazy" alt="" src="' + thumb(f.id) + '" onerror="this.onerror=null;this.src=\'' + thumb(f.id, "hqdefault") + '\'">' +
          '<span class="card-runtime">' + esc(f.runtime) + '</span>' +
          '<span class="card-play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg></span>' +
          '<span class="card-now">Now Playing</span>' +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + esc(f.title) + '</h3>' +
          '<p class="card-kind">' + esc(f.kind) + ' · ' + new Date(f.released + "T12:00:00").getFullYear() + '</p>' +
          '<p class="card-tag">' + esc(f.tagline) + '</p>' +
        '</div>';
      card.addEventListener("click", function () { selectFilm(f, true); });
      grid.appendChild(card);
    });
  }

  function renderUpNext() {
    var box = $("upNext");
    box.innerHTML = "";
    var others = films.filter(function (f) { return !current || f.id !== current.id; });
    if (!others.length) { box.appendChild(el("p", "muted", "More films coming soon.")); return; }
    others.forEach(function (f) {
      var b = el("button", "next-item");
      b.type = "button";
      b.innerHTML = '<img alt="" src="' + thumb(f.id, "mqdefault") + '"><span><b>' + esc(f.title) + '</b><small>' + esc(f.kind) + ' · ' + esc(f.runtime) + '</small></span>';
      b.addEventListener("click", function () { selectFilm(f, true); });
      box.appendChild(b);
    });
  }

  function renderNow() {
    var f = current;
    $("nowTitle").textContent = f.title;
    $("nowMeta").textContent = f.kind + "  ·  " + niceDate(f.released) + "  ·  " + f.runtime;
    $("nowTagline").textContent = f.tagline;
    $("nowSynopsis").textContent = f.synopsis;
    $("nowYoutube").href = ytUrl(f.id);
    var tags = $("nowTags");
    tags.innerHTML = "";
    (f.tags || []).forEach(function (t) { tags.appendChild(el("span", "tag", esc(t))); });
    document.title = f.title + " — BlackHorrorFilms";
  }

  /* ---------- player ---------- */
  function selectFilm(f, autoplay, opts) {
    opts = opts || {};
    if (pip) closePip(true);
    current = f;
    renderNow(); renderUpNext(); renderGrid();
    if (!opts.noHash && history.replaceState) history.replaceState(null, "", "#film=" + f.id);
    if (!player) {
      player = new HorrorPlayer($("player"), {
        film: f, autoplay: autoplay,
        onPopout: popout,
        onReturn: function () { closePip(); },
        onMiniExpand: function () { scrollToTheater(); },
        onMiniChange: function (on) { document.body.classList.toggle("has-mini", on); },
        onEnded: function () { $("nowEyebrow").textContent = "The End…"; },
        keysActive: function () { return !pip; }
      });
    } else {
      player.load(f, { autoplay: autoplay });
      if (player.mini && !opts.keepMini) player.setMini(false);
    }
    $("nowEyebrow").textContent = "Now Playing";
    if (!opts.noScroll) scrollToTheater();
  }

  function scrollToTheater() {
    var t = $("theater");
    var y = t.getBoundingClientRect().top + window.pageYOffset - 70;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }

  /* ---------- pop-out ---------- */
  // Real pop-out window (stays on top of other apps) where the browser supports it,
  // otherwise a draggable mini player in the corner of the page.
  function popout(p) {
    if ("documentPictureInPicture" in window && window.isSecureContext) {
      openPip(p).catch(function (err) {
        console.warn("Pop-out window unavailable, using mini player instead.", err);
        p.setMini(true);
      });
    } else {
      p.setMini(true);
    }
  }

  function openPip(p) {
    var t = p.getTime(), wasPlaying = p.isPlaying();
    return window.documentPictureInPicture.requestWindow({ width: 640, height: 360 }).then(function (win) {
      // Bring the page's styles into the pop-out window
      Array.prototype.forEach.call(document.querySelectorAll('link[rel="stylesheet"]'), function (link) {
        var l = win.document.createElement("link");
        l.rel = "stylesheet";
        l.href = link.href;
        win.document.head.appendChild(l);
      });
      win.document.title = current.title + " — BlackHorrorFilms";
      win.document.body.className = "pip-body";
      var host = win.document.createElement("div");
      host.className = "pip-host";
      win.document.body.appendChild(host);

      p.pause();
      p.setPoppedOut(true);
      var pp = new HorrorPlayer(host, {
        win: win, film: current, start: t, autoplay: wasPlaying, inPip: true,
        onReturn: function () { win.close(); }
      });
      pip = { win: win, player: pp, film: current };

      win.addEventListener("pagehide", function () {
        if (!pip || pip.win !== win) return;
        var t2 = pp.getTime(), playing = pp.isPlaying(), film = pip.film, quiet = pip.quiet;
        pp.destroy();
        pip = null;
        p.setPoppedOut(false);
        if (!quiet && current && film.id === current.id) {
          if (t2 > 0) p.seek(t2);
          if (playing) p.play();
        }
      });
    });
  }

  function closePip(quiet) {
    if (!pip) return;
    pip.quiet = !!quiet;
    pip.win.close();
  }

  // Auto mini-player: if a film is playing and you scroll away from the theater, it follows you.
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      var e = entries[0];
      if (!player || pip || player.root.classList.contains("is-fs")) return;
      if (!e.isIntersecting && player.isPlaying() && !player.mini)player.setMini(true);
      else if (e.isIntersecting && player.mini && e.intersectionRatio > 0.6) player.setMini(false);
    }, { threshold: [0, 0.6] });
    io.observe($("screen"));
  }

  /* ---------- start ---------- */
  renderGrid();
  var m = /film=([\w-]{11})/.exec(location.hash);
  var start = (m && findFilm(m[1])) || featured;
  if (start) selectFilm(start, false, { noScroll: !m, noHash: !m });
  if (m) setTimeout(scrollToTheater, 200);
})();
