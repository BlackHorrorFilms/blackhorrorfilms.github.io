(function () {
  "use strict";

  var SERIES = window.SERIES || {};
  var films = (window.FILMS || []).slice().sort(function (a, b) { return b.released.localeCompare(a.released); });
  var channel = window.CHANNEL || {};

  // Episodes inherit their series' details; the full title ("The Locust · Episode 1") is used by the player.
  films.forEach(function (f) {
    var s = f.series && SERIES[f.series];
    if (!s) { f.series = null; return; }
    s.key = f.series;
    f.seriesInfo = s;
    f.epName = f.title || "";
    f.title = s.title + " · Episode " + f.episode;
    f.kind = f.kind || s.kind;
    f.tagline = f.tagline || s.tagline;
    f.synopsis = f.synopsis || s.synopsis;
    f.tags = f.tags || s.tags;
    f.director = f.director || s.director;
    f.cast = f.cast || s.cast;
    f.imdb = f.imdb || s.imdb;
  });

  // Extras (trailers and behind-the-scenes videos) become playable entries of their own,
  // linked back to their film.
  var extras = [];
  films.forEach(function (f) {
    var name = f.series ? f.seriesInfo.title : f.title;
    if (f.trailer && f.trailer.id) {
      f.trailerFilm = {
        id: f.trailer.id, isTrailer: true, isExtra: true, parent: f, vertical: !!f.trailer.vertical,
        label: "Official Trailer", short: "Trailer", done: "Trailer complete",
        title: name + " · Trailer", kind: "Official Trailer", released: f.released,
        runtime: f.trailer.runtime || "", tagline: f.tagline, synopsis: f.synopsis, tags: f.tags, cast: f.cast
      };
      extras.push(f.trailerFilm);
    }
    if (f.bts && f.bts.file) {
      f.btsFilm = {
        id: f.id + "-bts", isBts: true, isExtra: true, parent: f, siteOnly: true,
        file: f.bts.file, poster: f.bts.poster,
        label: "Behind the Scenes", short: "Behind the Scenes", done: "Behind the scenes complete",
        title: name + " · Behind the Scenes", kind: "Behind the Scenes", released: f.released,
        runtime: f.bts.runtime || "", tagline: f.bts.tagline || f.tagline,
        synopsis: f.bts.synopsis || "Go behind the scenes of " + name + ".", tags: f.tags, cast: f.cast
      };
      extras.push(f.btsFilm);
    }
  });
  function episodesOf(key) {
    return films.filter(function (f) { return f.series === key; })
      .sort(function (a, b) { return a.episode - b.episode; });
  }
  function nextEpisode(f) {
    if (!f || !f.series) return null;
    var eps = episodesOf(f.series);
    for (var i = 0; i < eps.length; i++) if (eps[i].episode > f.episode) return eps[i];
    return null;
  }
  function epLabel(f) {
    var n = "Episode " + f.episode;
    return f.epName && !/^episode\b/i.test(f.epName) ? n + ": " + f.epName : n;
  }
  // Grid items: standalone films, plus one entry per series (dated by its newest episode).
  function gridItems() {
    var items = [], seen = {};
    films.forEach(function (f) {
      if (!f.series) { items.push({ film: f }); return; }
      if (seen[f.series]) return;
      seen[f.series] = true;
      items.push({ series: f.seriesInfo, episodes: episodesOf(f.series), released: f.released });
    });
    return items;
  }
  // Featured ("Now Showing") title: a random film or series on every visit,
  // never the same one twice in a row. A series is featured from episode 1.
  var featuredItem = (function () {
    var items = gridItems();
    if (!items.length) return null;
    var key = function (it) { return it.film ? it.film.id : "series:" + it.series.key; };
    var last = null;
    try { last = localStorage.getItem("bhf.lastFeatured"); } catch (e) { /* storage blocked */ }
    var pool = items.length > 1 ? items.filter(function (it) { return key(it) !== last; }) : items;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    try { localStorage.setItem("bhf.lastFeatured", key(pick)); } catch (e) { /* storage blocked */ }
    return pick;
  })();
  var featured = featuredItem && (featuredItem.film || featuredItem.episodes[0]);
  var current = null;
  var player = null;
  var pip = null; // { win, player }

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // A film's own poster (films.js `poster`) wins over its YouTube thumbnail
  var POSTERS = {};
  films.concat(extras).forEach(function (f) { if (f.poster) POSTERS[f.id] = f.poster; });
  function thumb(id, size) {
    return POSTERS[id] || "https://i.ytimg.com/vi/" + id + "/" + (size || "maxresdefault") + ".jpg";
  }
  function niceDate(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  }
  function ytUrl(id) { return "https://www.youtube.com/watch?v=" + id; }
  // Sneak peeks at upcoming projects: playable, but kept out of the film lists.
  // window.SNEAK_PEEK can be one project or a list of them.
  var peeks = [].concat(window.SNEAK_PEEK || []).filter(function (SP) { return SP && SP.id; }).map(function (SP) {
    return {
      id: SP.id, isPeek: true, project: SP.project,
      title: SP.project + " · Sneak Peek", kind: "Sneak Peek", label: SP.label || "Sneak Peek",
      status: SP.status || "Coming Soon", released: SP.released, runtime: SP.runtime || "",
      tagline: SP.tagline || "", synopsis: SP.synopsis || "", tags: SP.tags || [],
      imdb: SP.imdb, director: SP.director, cast: SP.cast,
      file: SP.file, poster: SP.poster, siteOnly: !!SP.siteOnly,
      youtubeOnly: !!SP.youtubeOnly
    };
  });
  peeks.forEach(function (p) { if (p.poster) POSTERS[p.id] = p.poster; });

  function findFilm(id) {
    var all = films.concat(extras, peeks);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function displayName(f) { return f.series ? f.seriesInfo.title : f.title; }
  var TRAILER_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h2l2 3h3L9 4h2l2 3h3l-2-3h2l2 3h3V5a1 1 0 0 0-1-1H4zM2 9v10a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V9H2zm8 2.5 5 3-5 3v-6z"/></svg>';
  var BTS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11a2 2 0 0 1 2 2v1.6l5-3.1v11l-5-3.1V16a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/></svg>';

  var YT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>';

  /* ---------- sneak peek section ---------- */
  peeks.forEach(function (peek) {
    var box = $("peekTpl").content.firstElementChild.cloneNode(true);
    var q = function (c) { return box.querySelector("." + c); };
    var img = q("peek-img");
    img.src = thumb(peek.id);
    img.onerror = function () { this.onerror = null; this.src = thumb(peek.id, "hqdefault"); };
    q("peek-runtime").textContent = peek.runtime;
    q("peek-status").textContent = peek.status;
    q("peek-title").textContent = peek.project;
    q("peek-title").setAttribute("data-text", peek.project);
    q("peek-label").textContent = peek.label;
    var dirs = [].concat(peek.director || []);
    if (dirs.length) { q("peek-director").querySelector("b").textContent = dirs.join(" & "); q("peek-director").hidden = false; }
    q("peek-tagline").textContent = peek.tagline;
    q("peek-synopsis").textContent = peek.synopsis;
    q("peek-media").setAttribute("aria-label", (peek.youtubeOnly ? "Watch on YouTube (opens in a new tab): " : "Play the sneak peek: ") + peek.project + ", " + peek.label);
    if (peek.youtubeOnly) {
      q("peek-watch").innerHTML = YT_SVG + " Watch on YouTube";
      q("peek-play").innerHTML = YT_SVG;
      q("peek-play").classList.add("is-yt");
    }
    if (peek.imdb) {
      q("peek-imdb").href = peek.imdb;
      q("peek-imdb").setAttribute("aria-label", "View " + peek.project + " on IMDb (opens in a new tab)");
      q("peek-imdb").hidden = false;
    }
    var playPeek = function () { selectFilm(peek, true); };
    q("peek-media").addEventListener("click", playPeek);
    q("peek-watch").addEventListener("click", playPeek);
    $("peek").appendChild(box);
  });
  $("peek").hidden = !peeks.length;

  /* ---------- static content ---------- */
  $("navYoutube").href = channel.url;
  $("subscribeBtn").href = channel.subscribeUrl || channel.url;

  if (featured) {
    $("heroBg").style.backgroundImage = 'url("' + thumb(featured.id) + '")';
    var heroName = displayName(featured);
    $("heroTitle").textContent = heroName;
    $("heroTitle").setAttribute("data-text", heroName);
    if (featured.series) {
      var eps = featuredItem.episodes;
      $("heroKind").textContent = featured.seriesInfo.kind;
      $("heroTagline").textContent = featured.seriesInfo.tagline;
      $("heroMeta").textContent = eps.length + (eps.length === 1 ? " Episode" : " Episodes") + "  ·  Starts with " + epLabel(featured);
      $("heroWatch").lastChild.textContent = " Watch Episode " + featured.episode;
    } else {
      $("heroKind").textContent = featured.kind;
      $("heroTagline").textContent = featured.tagline;
      $("heroMeta").textContent = niceDate(featured.released) + "  ·  " + featured.runtime +
        (featured.youtubeOnly ? "  ·  Age-restricted: plays on YouTube" : "");
    }
    if (featured.youtubeOnly) $("heroWatch").innerHTML = YT_SVG + " Watch on YouTube";
    $("heroWatch").addEventListener("click", function () { selectFilm(featured, true); });
    if (featured.imdb) { $("heroImdb").href = featured.imdb; $("heroImdb").hidden = false; }
    if (featured.trailerFilm) {
      var ht = $("heroTrailer");
      ht.hidden = false;
      ht.addEventListener("click", function () { selectFilm(featured.trailerFilm, true); });
    }
  }

  function renderGrid() {
    var grid = $("grid");
    grid.innerHTML = "";
    gridItems().forEach(function (item, i) {
      if (item.series) { grid.appendChild(seriesCard(item, i)); return; }
      var f = item.film;
      var isCur = current && (current.id === f.id || current.parent === f);
      var card = el("div", "card" + (isCur ? " is-current" : ""));
      card.style.setProperty("--i", i);
      var label = f.youtubeOnly ? "Watch " + f.title + " on YouTube (opens in a new tab)" : "Play " + f.title;
      if (f.youtubeOnly) card.classList.add("is-yt-only");
      var nowText = current && current.parent === f ? current.short + " Playing" : "Now Playing";
      var hasActions = f.trailerFilm || f.btsFilm || f.imdb;
      card.innerHTML =
        '<button type="button" class="card-img" aria-label="' + esc(label) + '">' +
          '<img loading="lazy" alt="" src="' + thumb(f.id) + '" onerror="this.onerror=null;this.src=\'' + thumb(f.id, "hqdefault") + '\'">' +
          (f.youtubeOnly ? '<span class="card-badge card-badge-yt">' + YT_SVG + 'Watch on YouTube</span>' : '') +
          '<span class="card-runtime">' + esc(f.runtime) + '</span>' +
          '<span class="card-play">' + (f.youtubeOnly ? YT_SVG : '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>') + '</span>' +
          '<span class="card-now">' + nowText + '</span>' +
        '</button>' +
        '<div class="card-body">' +
          '<h3>' + esc(f.title) + '</h3>' +
          '<p class="card-kind">' + esc(f.kind) + ' · ' + new Date(f.released + "T12:00:00").getFullYear() + '</p>' +
          '<p class="card-tag">' + esc(f.tagline) + '</p>' +
          (hasActions ? '<div class="card-actions">' : '') +
          (f.trailerFilm ? '<button type="button" class="card-trailer">' + TRAILER_SVG + 'Watch Trailer<span>' + esc(f.trailerFilm.runtime) + '</span></button>' : '') +
          (f.btsFilm ? '<button type="button" class="card-trailer card-bts">' + BTS_SVG + 'Behind the Scenes<span>' + esc(f.btsFilm.runtime) + '</span></button>' : '') +
          (f.imdb ? '<a class="card-imdb" href="' + esc(f.imdb) + '" target="_blank" rel="noopener" aria-label="View ' + esc(f.title) + ' on IMDb (opens in a new tab)"><span class="imdb-logo">IMDb</span></a>' : '') +
          (hasActions ? '</div>' : '') +
        '</div>';
      // Whole card plays the film, except the extras buttons
      card.addEventListener("click", function (e) {
        if (e.target.closest(".card-imdb")) return; // plain link to IMDb
        if (e.target.closest(".card-bts")) { selectFilm(f.btsFilm, true); return; }
        if (e.target.closest(".card-trailer")) { selectFilm(f.trailerFilm, true); return; }
        selectFilm(f, true);
      });
      grid.appendChild(card);
    });
  }

  var PLAY_SVG = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';

  function seriesCard(item, i) {
    var s = item.series, eps = item.episodes, first = eps[0];
    var watchingThis = current && current.series === s.key;
    var card = el("div", "card card-series" + (watchingThis ? " is-current" : ""));
    card.style.setProperty("--i", i);
    var count = eps.length + (eps.length === 1 ? " Episode" : " Episodes");
    var years = eps.map(function (e) { return new Date(e.released + "T12:00:00").getFullYear(); });
    var span = Math.min.apply(null, years) === Math.max.apply(null, years) ? years[0] : Math.min.apply(null, years) + "–" + Math.max.apply(null, years);
    card.innerHTML =
      '<button type="button" class="card-img card-series-open" aria-label="Play ' + esc(s.title) + ', episode ' + first.episode + '">' +
        '<img loading="lazy" alt="" src="' + thumb(first.id) + '" onerror="this.onerror=null;this.src=\'' + thumb(first.id, "hqdefault") + '\'">' +
        '<span class="card-badge">Series</span>' +
        '<span class="card-runtime">' + esc(count) + '</span>' +
        '<span class="card-play">' + PLAY_SVG + '</span>' +
        '<span class="card-now">Now Playing</span>' +
      '</button>' +
      '<div class="card-body">' +
        '<h3>' + esc(s.title) + '</h3>' +
        '<p class="card-kind">' + esc(s.kind) + ' · ' + span + '</p>' +
        '<p class="card-tag">' + esc(s.tagline) + '</p>' +
        '<ol class="ep-list"></ol>' +
        (s.imdb ? '<div class="card-actions"><a class="card-imdb" href="' + esc(s.imdb) + '" target="_blank" rel="noopener" aria-label="View ' + esc(s.title) + ' on IMDb (opens in a new tab)"><span class="imdb-logo">IMDb</span></a></div>' : '') +
      '</div>';
    card.querySelector(".card-series-open").addEventListener("click", function () {
      // Carry on from the episode being watched, otherwise start at episode 1
      selectFilm(watchingThis ? current : first, true);
    });
    var list = card.querySelector(".ep-list");
    eps.forEach(function (e) {
      var li = el("li");
      var b = el("button", "ep-row" + (current && current.id === e.id ? " is-on" : ""));
      b.type = "button";
      b.innerHTML = '<span class="ep-num">' + e.episode + '</span><span class="ep-name">' + esc(epLabel(e)) + '</span><span class="ep-time">' + esc(e.runtime) + '</span>';
      b.addEventListener("click", function () { selectFilm(e, true); });
      li.appendChild(b);
      list.appendChild(li);
    });
    return card;
  }

  function nextButton(f, extra) {
    var b = el("button", "next-item" + (extra ? " " + extra : ""));
    b.type = "button";
    var name = f.isExtra ? displayName(f.parent) : displayName(f);
    var sub = f.series ? epLabel(f) + " · " + f.runtime : f.kind + " · " + f.runtime;
    if (f.isExtra) sub = f.short + " · " + f.runtime;
    if (f.youtubeOnly) sub += " · On YouTube ↗";
    b.innerHTML = '<img alt="" src="' + thumb(f.id, "mqdefault") + '"><span><b>' + esc(name) + '</b><small>' + esc(sub) + '</small></span>';
    b.addEventListener("click", function () { selectFilm(f, true); });
    return b;
  }

  function renderUpNext() {
    var box = $("upNext");
    box.innerHTML = "";
    var heading = $("upNextHead");
    if (current && current.series) {
      heading.textContent = current.seriesInfo.title + " · Episodes";
      episodesOf(current.series).forEach(function (e) {
        var b = nextButton(e, e.id === current.id ? "is-on" : "");
        box.appendChild(b);
      });
      box.appendChild(el("h3", "up-next-sub", "More Films"));
    } else if (current && current.isExtra) {
      heading.textContent = "The Full Film";
      box.appendChild(nextButton(current.parent, "is-feature"));
      [current.parent.trailerFilm, current.parent.btsFilm].forEach(function (x) {
        if (x && x !== current) box.appendChild(nextButton(x));
      });
      box.appendChild(el("h3", "up-next-sub", "More Films"));
    } else {
      heading.textContent = "Up Next";
      if (current && current.trailerFilm) box.appendChild(nextButton(current.trailerFilm));
      if (current && current.btsFilm) box.appendChild(nextButton(current.btsFilm));
    }
    // Other titles: each standalone film, and each other series once (at its first episode)
    var shown = 0;
    gridItems().forEach(function (item) {
      if (item.film) {
        if (current && (item.film.id === current.id || item.film === current.parent)) return;
        box.appendChild(nextButton(item.film)); shown++;
      } else if (!current || current.series !== item.series.key) {
        box.appendChild(nextButton(item.episodes[0])); shown++;
      }
    });
    if (!shown) box.appendChild(el("p", "muted", "More films coming soon."));
  }

  function renderNow() {
    var f = current;
    var base = f.isExtra ? f.parent : f; // the film itself, also while one of its extras plays
    $("nowTitle").textContent = f.isPeek ? f.project : displayName(base);
    $("nowEpisode").textContent = f.isPeek ? "Sneak Peek: " + f.label : f.series ? epLabel(f) : f.isExtra ? f.label : "";
    $("nowEpisode").hidden = !f.series && !f.isExtra && !f.isPeek;
    $("nowMeta").textContent = f.isPeek
      ? "Upcoming project  ·  " + f.status + "  ·  " + f.runtime
      : f.isExtra
      ? f.short + "  ·  " + f.runtime + "  ·  Full film: " + f.parent.runtime
      : f.kind + "  ·  " + niceDate(f.released) + "  ·  " + f.runtime;
    $("nowImdb").hidden = !base.imdb;
    if (base.imdb) $("nowImdb").href = base.imdb;
    // Buttons to the film and its extras (whichever ones aren't playing now)
    var sw = $("nowSwitch");
    var target = f.isExtra ? f.parent : f.trailerFilm;
    sw.hidden = !target;
    if (target) {
      sw.innerHTML = f.isExtra
        ? (target.youtubeOnly ? YT_SVG + " Watch the Film on YouTube" : PLAY_SVG + " Watch the Full Film")
        : TRAILER_SVG + " Watch Trailer";
      sw.className = "btn " + (f.isExtra ? "btn-blood" : "btn-ghost") + " now-switch";
      sw.onclick = function () { selectFilm(target, true); };
    }
    var bt = $("nowBts"), bts = base.btsFilm;
    bt.hidden = !bts || f === bts;
    if (bts) bt.onclick = function () { selectFilm(bts, true); };
    $("nowTagline").textContent = f.tagline;
    $("nowSynopsis").textContent = f.synopsis;
    $("nowYoutube").href = ytUrl(f.id);
    $("nowYoutube").hidden = !!f.siteOnly; // films that aren't on YouTube have no YouTube page
    var tags = $("nowTags");
    tags.innerHTML = "";
    (f.tags || []).forEach(function (t) { tags.appendChild(el("span", "tag", esc(t))); });
    // Director(s), from the film's credits (also shown while its trailer or extras play)
    var dirs = [].concat(base.director || []), dirList = $("nowDirectorList");
    dirList.innerHTML = "";
    dirs.forEach(function (d) { dirList.appendChild(el("li", null, '<b>' + esc(d) + '</b>')); });
    $("nowDirector").hidden = !dirs.length;
    var cast = f.cast || [], castList = $("nowCastList");
    castList.innerHTML = "";
    cast.forEach(function (c) {
      castList.appendChild(el("li", null, '<b>' + esc(c.name) + '</b>' + (c.role ? '<span>' + esc(c.role) + '</span>' : '')));
    });
    $("nowCast").hidden = !cast.length;
    document.title = f.title + " — BlackHorrorFilms";
  }

  /* ---------- player ---------- */
  function selectFilm(f, autoplay, opts) {
    opts = opts || {};
    if (f.youtubeOnly) {
      // YouTube won't play this one on other sites, so open it there
      if (autoplay) window.open(ytUrl(f.id), "_blank", "noopener");
      return;
    }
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
        onEnded: onFilmEnded,
        keysActive: function () { return !pip; }
      });
    } else {
      player.load(f, { autoplay: autoplay });
      if (player.mini && !opts.keepMini) player.setMini(false);
    }
    $("nowEyebrow").textContent = "Now Playing";
    cancelNextEpisode();
    if (!opts.noScroll) scrollToTheater();
  }

  /* ---------- next episode countdown ---------- */
  var nextTimer = null;
  function cancelNextEpisode() {
    if (nextTimer) { clearInterval(nextTimer); nextTimer = null; }
    var o = player && player.root.querySelector(".next-ep");
    if (o) o.remove();
  }
  function onFilmEnded(f) {
    if (f.isExtra) { trailerEnded(f); return; }
    if (f.isPeek) { $("nowEyebrow").textContent = "Coming soon…"; return; }
    var nxt = nextEpisode(f);
    if (!nxt) { $("nowEyebrow").textContent = "The End…"; return; }
    $("nowEyebrow").textContent = "Episode complete";
    cancelNextEpisode();
    var secs = 8;
    var o = el("div", "next-ep");
    o.innerHTML =
      '<p class="next-ep-label">Next episode in <b>' + secs + '</b></p>' +
      '<div class="next-ep-card"><img alt="" src="' + thumb(nxt.id, "mqdefault") + '">' +
        '<span><b>' + esc(nxt.seriesInfo.title) + '</b><small>' + esc(epLabel(nxt)) + '</small></span></div>' +
      '<div class="next-ep-actions"><button type="button" class="btn btn-blood next-ep-go">Play now</button>' +
      '<button type="button" class="btn btn-ghost next-ep-cancel">Cancel</button></div>';
    player.root.appendChild(o);
    var go = function () { cancelNextEpisode(); selectFilm(nxt, true, { noScroll: true, keepMini: true }); };
    o.querySelector(".next-ep-go").addEventListener("click", go);
    o.querySelector(".next-ep-cancel").addEventListener("click", function () { cancelNextEpisode(); });
    nextTimer = setInterval(function () {
      secs--;
      var b = o.querySelector(".next-ep-label b");
      if (b) b.textContent = secs;
      if (secs <= 0) go();
    }, 1000);
  }

  // After a trailer or behind-the-scenes video: offer the full film (no countdown)
  function trailerEnded(t) {
    var film = t.parent;
    $("nowEyebrow").textContent = t.done;
    cancelNextEpisode();
    var o = el("div", "next-ep");
    o.innerHTML =
      '<p class="next-ep-label">' + (t.isBts ? "Now watch the finished film" : "Ready for the full film?") + '</p>' +
      '<div class="next-ep-card"><img alt="" src="' + thumb(film.id, "mqdefault") + '">' +
        '<span><b>' + esc(displayName(film)) + '</b><small>' + esc(film.kind) + ' · ' + esc(film.runtime) + '</small></span></div>' +
      '<div class="next-ep-actions"><button type="button" class="btn btn-blood next-ep-go">' +
        (film.youtubeOnly ? YT_SVG + " Watch on YouTube" : PLAY_SVG + " Watch Now") + '</button>' +
      '<button type="button" class="btn btn-ghost next-ep-cancel">Close</button></div>';
    player.root.appendChild(o);
    o.querySelector(".next-ep-go").addEventListener("click", function () {
      cancelNextEpisode(); selectFilm(film, true, { noScroll: true, keepMini: true });
    });
    o.querySelector(".next-ep-cancel").addEventListener("click", function () { cancelNextEpisode(); });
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
  var m = /film=([\w-]+)/.exec(location.hash);
  var start = m && findFilm(m[1]);
  if (!start || start.youtubeOnly) {
    if (m && history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    m = null;
    // Ready the featured film in the theater (its trailer if YouTube won't let it play here)
    start = featured && (!featured.youtubeOnly ? featured : featured.trailerFilm);
    if (!start) start = films.filter(function (f) { return !f.youtubeOnly; })[0];
  }
  if (start) selectFilm(start, false, { noScroll: !m, noHash: !m });
  if (m) setTimeout(scrollToTheater, 200);
})();
