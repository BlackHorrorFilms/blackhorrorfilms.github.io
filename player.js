/*
  HorrorPlayer — a custom skin over the YouTube IFrame API.
  Controls: play/pause, -10 / +10, timeline scrubbing, volume, playback speed,
  resolution, fullscreen and pop-out.
  Works in the main page and inside a Document Picture-in-Picture window.
*/
(function () {
  "use strict";

  var QUALITY_LABELS = {
    highres: "4K+", hd2160: "2160p 4K", hd1440: "1440p", hd1080: "1080p HD",
    hd720: "720p HD", large: "480p", medium: "360p", small: "240p", tiny: "144p",
    auto: "Auto", "default": "Auto", unknown: "Auto"
  };
  var QUALITY_SHORT = {
    highres: "4K", hd2160: "4K", hd1440: "1440", hd1080: "1080", hd720: "720",
    large: "480", medium: "360", small: "240", tiny: "144"
  };
  var DEFAULT_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  // Same numbers YouTube uses for its player states
  var S = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };

  var ICONS = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    replay: '<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/></svg>',
    back10: '<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/><text x="12" y="16.2" text-anchor="middle" font-size="6.6" font-weight="700" font-family="Arial,sans-serif">10</text></svg>',
    fwd10: '<svg viewBox="0 0 24 24"><path d="M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z"/><text x="12" y="16.2" text-anchor="middle" font-size="6.6" font-weight="700" font-family="Arial,sans-serif">10</text></svg>',
    volHigh: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
    volLow: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/></svg>',
    volMute: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zm12.3-.7-1.4 1.4L17.2 12l-2.3 2.3 1.4 1.4 2.3-2.3 2.3 2.3 1.4-1.4-2.3-2.3 2.3-2.3-1.4-1.4-2.3 2.3-2.3-2.3z"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.7a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.4L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.7h4l.4-2.7a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.4L19.4 13zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>',
    popout: '<svg viewBox="0 0 24 24"><path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6h-2V5H5v14h6v2H5a2 2 0 0 1-2-2V5z"/><rect x="13" y="13" width="9" height="7" rx="1.2"/></svg>',
    popin: '<svg viewBox="0 0 24 24"><path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5zm2 0v14h14V5H5z"/><path d="M8 8h6v2h-2.6l4.3 4.3-1.4 1.4L10 11.4V14H8V8z"/></svg>',
    fsEnter: '<svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm14 0h2v6h-6v-2h4v-4z"/></svg>',
    fsExit: '<svg viewBox="0 0 24 24"><path d="M8 4h2v6H4V8h4V4zm6 0h2v4h4v2h-6V4zM4 14h6v6H8v-4H4v-2zm10 0h6v2h-4v4h-2v-6z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z"/></svg>',
    expand: '<svg viewBox="0 0 24 24"><path d="M14 3h7v7h-2V6.4l-5.3 5.3-1.4-1.4L17.6 5H14V3zM3 14h2v3.6l5.3-5.3 1.4 1.4L6.4 19H10v2H3v-7z"/></svg>'
  };

  var TEMPLATE =
    '<div class="hp-stage"><div class="hp-frame"></div></div>' +
    '<div class="hp-poster"><div class="hp-poster-shade"></div>' +
      '<button class="hp-bigplay" type="button" aria-label="Play">' + ICONS.play + '</button>' +
      '<div class="hp-poster-title"></div></div>' +
    '<div class="hp-click" aria-hidden="true"></div>' +
    '<div class="hp-flash hp-flash-left"><span>' + ICONS.back10 + '</span><b>10 seconds</b></div>' +
    '<div class="hp-flash hp-flash-right"><span>' + ICONS.fwd10 + '</span><b>10 seconds</b></div>' +
    '<div class="hp-toast"></div>' +
    '<div class="hp-spinner"><i></i></div>' +
    '<div class="hp-error" hidden></div>' +
    '<div class="hp-warn" hidden><div class="hp-warn-box">' +
      '<p class="hp-warn-h">Content Warning</p><p class="hp-warn-text"></p>' +
      '<div class="hp-warn-actions"><button type="button" class="hp-warn-go">' + ICONS.play + 'I understand, play</button></div>' +
    '</div></div>' +
    '<div class="hp-popnote" hidden><p>Playing in the pop-out window</p>' +
      '<button type="button" class="hp-popnote-btn">Bring it back here</button></div>' +
    '<div class="hp-minibar"><span class="hp-minititle"></span>' +
      '<button type="button" class="hp-btn hp-mini-expand" title="Back to the theater">' + ICONS.expand + '</button>' +
      '<button type="button" class="hp-btn hp-mini-close" title="Close mini player">' + ICONS.close + '</button></div>' +
    '<div class="hp-controls">' +
      '<div class="hp-timeline" role="slider" aria-label="Timeline" tabindex="0">' +
        '<div class="hp-track"><div class="hp-buffer"></div><div class="hp-progress"></div><div class="hp-hover"></div></div>' +
        '<div class="hp-knob"></div><div class="hp-tip">0:00</div></div>' +
      '<div class="hp-row">' +
        '<div class="hp-left">' +
          '<button type="button" class="hp-btn hp-play" title="Play (k)">' + ICONS.play + '</button>' +
          '<button type="button" class="hp-btn hp-back" title="Back 10 seconds (j / ←)">' + ICONS.back10 + '</button>' +
          '<button type="button" class="hp-btn hp-fwd" title="Forward 10 seconds (l / →)">' + ICONS.fwd10 + '</button>' +
          '<div class="hp-vol">' +
            '<button type="button" class="hp-btn hp-mute" title="Mute (m)">' + ICONS.volHigh + '</button>' +
            '<input class="hp-volrange" type="range" min="0" max="100" step="1" value="100" aria-label="Volume">' +
          '</div>' +
          '<div class="hp-time"><span class="hp-cur">0:00</span><span class="hp-sep">/</span><span class="hp-dur">0:00</span></div>' +
        '</div>' +
        '<div class="hp-right">' +
          '<button type="button" class="hp-btn hp-txtbtn hp-cc" title="Captions (c)" aria-pressed="false" hidden>CC</button>' +
          '<div class="hp-menuwrap">' +
            '<button type="button" class="hp-btn hp-txtbtn hp-speedbtn" title="Playback speed">1×</button>' +
            '<div class="hp-menu hp-speedmenu" hidden><div class="hp-menu-h">Playback speed</div><div class="hp-menu-list"></div></div>' +
          '</div>' +
          '<div class="hp-menuwrap">' +
            '<button type="button" class="hp-btn hp-txtbtn hp-qualbtn" title="Resolution">' + ICONS.gear + '<span>Auto</span></button>' +
            '<div class="hp-menu hp-qualmenu" hidden><div class="hp-menu-h">Resolution</div><div class="hp-menu-list"></div>' +
              '<div class="hp-menu-note"></div></div>' +
          '</div>' +
          '<button type="button" class="hp-btn hp-pop" title="Pop out (p)">' + ICONS.popout + '</button>' +
          '<button type="button" class="hp-btn hp-fs" title="Fullscreen (f)">' + ICONS.fsEnter + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    var ss = (sec < 10 ? "0" : "") + sec;
    if (h) return h + ":" + (m < 10 ? "0" : "") + m + ":" + ss;
    return m + ":" + ss;
  }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function store(key, val) {
    try {
      if (val === undefined) return window.localStorage.getItem("bhf." + key);
      window.localStorage.setItem("bhf." + key, String(val));
    } catch (e) { return null; }
  }
  function thumb(id) { return "https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg"; }

  // Load the YouTube IFrame API into a given window (main page or pop-out window).
  function loadYouTubeAPI(win) {
    win = win || window;
    if (win.YT && win.YT.Player) return Promise.resolve(win.YT);
    if (win.__bhfYT) return win.__bhfYT;
    win.__bhfYT = new Promise(function (resolve, reject) {
      var prev = win.onYouTubeIframeAPIReady;
      win.onYouTubeIframeAPIReady = function () {
        if (typeof prev === "function") prev();
        resolve(win.YT);
      };
      var s = win.document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = function () { reject(new Error("Could not load the YouTube player.")); };
      win.document.head.appendChild(s);
    });
    return win.__bhfYT;
  }

  // hls.js plays streaming playlists in browsers that can't on their own (Chrome, Edge, Firefox)
  var HLS_JS = "https://cdn.jsdelivr.net/npm/hls.js@1.7.4/dist/hls.min.js";
  function loadHlsJs(win) {
    if (win.Hls) return Promise.resolve(win.Hls);
    if (win.__bhfHls) return win.__bhfHls;
    win.__bhfHls = new Promise(function (resolve, reject) {
      var s = win.document.createElement("script");
      s.src = HLS_JS;
      s.onload = function () { win.Hls ? resolve(win.Hls) : reject(new Error("hls.js missing")); };
      s.onerror = function () { win.__bhfHls = null; reject(new Error("Could not load the video helper.")); };
      win.document.head.appendChild(s);
    });
    return win.__bhfHls;
  }

  // Films with a content warning the viewer has already clicked through (until the tab closes)
  var WARNED = {};
  function warnedOk(film) {
    if (!film || !film.warning) return true;
    if (WARNED[film.id]) return true;
    try { return window.sessionStorage.getItem("bhf.warned." + film.id) === "1"; } catch (e) { return false; }
  }
  function setWarnedOk(film) {
    WARNED[film.id] = true;
    try { window.sessionStorage.setItem("bhf.warned." + film.id, "1"); } catch (e) { /* ignore */ }
  }

  // Full address of a film's own video file (so it also works inside the pop-out window)
  function fileUrl(film) { return new URL(film.file, window.location.href).href; }

  /* A video file hosted on the site, played in a plain <video> element.
     It answers the same calls as the YouTube player, so every control works the same. */
  function FilePlayer(container, src, o) {
    var doc = container.ownerDocument, v = doc.createElement("video"), self = this, readySent = false;
    this.v = v;
    this.state = S.UNSTARTED;
    v.preload = "auto";
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.disableRemotePlayback = true;
    container.appendChild(v);
    function set(st) { self.state = st; if (o.onState) o.onState(st); }
    v.addEventListener("playing", function () { set(S.PLAYING); });
    v.addEventListener("pause", function () { if (!v.ended) set(S.PAUSED); });
    v.addEventListener("waiting", function () { if (!v.paused) set(S.BUFFERING); });
    v.addEventListener("ended", function () { set(S.ENDED); });
    v.addEventListener("ratechange", function () { if (o.onRate) o.onRate(); });
    v.addEventListener("loadedmetadata", function () {
      if (self._start) { try { v.currentTime = self._start; } catch (e) { /* ignore */ } self._start = 0; }
      if (o.onMeta) o.onMeta();
      if (!readySent) { readySent = true; if (o.onReady) o.onReady(); }
      if (self._auto) { self._auto = false; self.playVideo(); }
    });
    this._onFail = function () { if (o.onError) o.onError(); };
    v.addEventListener("error", function () { if (v.getAttribute("src") && o.onError) o.onError(); });
    this.loadFile(src, o.start || 0, !!o.autoplay);
  }
  FilePlayer.prototype.loadFile = function (src, start, autoplay) {
    var self = this, v = this.v;
    this._start = start || 0;
    this._auto = !!autoplay;
    this.state = S.UNSTARTED;
    if (this.hls) { this.hls.destroy(); this.hls = null; }
    // A long film is stored as a streaming playlist (.m3u8) of small pieces.
    // Safari plays those itself; other browsers use the hls.js helper.
    if (/\.m3u8(\?|$)/i.test(src) && !v.canPlayType("application/vnd.apple.mpegurl")) {
      var win = v.ownerDocument.defaultView;
      this._srcToken = src;
      loadHlsJs(win).then(function (Hls) {
        if (self._srcToken !== src || !self.v) return;
        if (!Hls.isSupported()) { if (self._onFail) self._onFail(); return; }
        self.hls = new Hls({ startPosition: self._start || -1 });
        self.hls.on(Hls.Events.ERROR, function (ev, data) { if (data.fatal && self._onFail) self._onFail(); });
        self.hls.loadSource(src);
        self.hls.attachMedia(v);
      }, function () { if (self._onFail) self._onFail(); });
      return;
    }
    this._srcToken = src;
    v.src = src;
    v.load();
  };
  FilePlayer.prototype.playVideo = function () {
    var self = this, p = this.v.play();
    // Browsers may block sound-on autoplay until the viewer clicks: just wait for that click.
    if (p && p.catch) p.catch(function () { if (self.v.paused) { self.state = S.PAUSED; self.v.dispatchEvent(new Event("pause")); } });
  };
  FilePlayer.prototype.pauseVideo = function () { this.v.pause(); };
  FilePlayer.prototype.seekTo = function (t) { try { this.v.currentTime = t; } catch (e) { /* not loaded yet */ } };
  FilePlayer.prototype.getCurrentTime = function () { return this.v.currentTime || 0; };
  FilePlayer.prototype.getDuration = function () { var d = this.v.duration; return isFinite(d) ? d : 0; };
  FilePlayer.prototype.getPlayerState = function () { return this.state; };
  FilePlayer.prototype.setVolume = function (n) { this.v.volume = clamp(n, 0, 100) / 100; };
  FilePlayer.prototype.mute = function () { this.v.muted = true; };
  FilePlayer.prototype.unMute = function () { this.v.muted = false; };
  FilePlayer.prototype.setPlaybackRate = function (r) { this.v.playbackRate = r; };
  FilePlayer.prototype.getPlaybackRate = function () { return this.v.playbackRate; };
  FilePlayer.prototype.getAvailablePlaybackRates = function () { return DEFAULT_RATES; };
  FilePlayer.prototype.getVideoLoadedFraction = function () {
    var b = this.v.buffered, d = this.getDuration();
    return b && b.length && d ? b.end(b.length - 1) / d : 0;
  };
  FilePlayer.prototype.videoHeight = function () { return this.v.videoHeight || 0; };
  FilePlayer.prototype.destroy = function () {
    this._srcToken = null;
    if (this.hls) { try { this.hls.destroy(); } catch (e) { /* ignore */ } this.hls = null; }
    try { this.v.pause(); this.v.removeAttribute("src"); this.v.load(); } catch (e) { /* ignore */ }
    if (this.v.parentNode) this.v.parentNode.removeChild(this.v);
  };

  function HorrorPlayer(root, opts) {
    this.root = root;
    this.opts = opts || {};
    this.win = this.opts.win || window;
    this.doc = root.ownerDocument;
    this.film = this.opts.film;
    this.ready = false;
    this.started = false;
    this.mini = false;
    this.poppedOut = false;
    this.qualityPref = store("quality") || "auto";
    this.volume = parseInt(store("volume"), 10);
    if (isNaN(this.volume)) this.volume = 100;
    this.muted = store("muted") === "1";
    this.scrubbing = false;
    this._timers = {};

    root.classList.add("hp");
    if (this.opts.inPip) root.classList.add("hp-inpip");
    root.setAttribute("tabindex", "0");
    root.innerHTML = TEMPLATE;
    this._q = function (sel) { return root.querySelector(sel); };

    this._bind();
    this._setPoster(this.film);
    this._renderVolume();
    this._renderWarn(this.film);
    this._startBackend(this.film, { start: this.opts.start, autoplay: this.opts.autoplay && warnedOk(this.film) });
  }

  // Show the film's content warning (if it has one the viewer hasn't accepted yet)
  HorrorPlayer.prototype._renderWarn = function (film) {
    var show = !warnedOk(film);
    this._q(".hp-warn").hidden = !show;
    this.root.classList.toggle("is-warned", show);
    if (show) this._q(".hp-warn-text").textContent = film.warning;
    return show;
  };
  HorrorPlayer.prototype._acceptWarn = function () {
    setWarnedOk(this.film);
    this._renderWarn(this.film);
    this.play();
  };

  /* Films are played either by YouTube or, when a film has its own `file`, by a plain
     video element. This sets up the right one (and tears down the other). */
  HorrorPlayer.prototype._startBackend = function (film, o) {
    var self = this, token = {};
    this._backendToken = token;
    this.win.clearInterval(this._timers.tick);
    try { if (this.yt && this.yt.destroy) this.yt.destroy(); } catch (e) { /* ignore */ }
    this.yt = null;
    this.ready = false;
    this._pending = null;
    this._startOpts = o || {};
    this._isFile = !!film.file;
    this.root.classList.toggle("is-file", this._isFile);
    this.root.classList.add("is-loading");
    this._q(".hp-stage").innerHTML = '<div class="hp-frame"></div>';
    if (this._isFile) { this._createFile(film, this._startOpts); return; }
    loadYouTubeAPI(this.win).then(function (YT) {
      if (self._backendToken === token) self._create(YT, film, self._startOpts);
    }, function (err) { self._showError(err.message); });
  };

  HorrorPlayer.prototype._createFile = function (film, o) {
    var self = this;
    this.yt = new FilePlayer(this._q(".hp-frame"), fileUrl(film), {
      start: o.start, autoplay: o.autoplay,
      onReady: function () { self._onReady(); },
      onState: function (s) { self._onState(s); },
      onRate: function () { self._renderSpeed(); },
      onMeta: function () { self._renderQuality(); },
      onError: function () {
        self._showError("This film couldn't be loaded right now." + (self.film.id && !self.film.siteOnly
          ? ' <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + self.film.id + '">Watch it on YouTube</a>' : ""));
      }
    });
  };

  HorrorPlayer.prototype._create = function (YT, film, o) {
    var self = this;
    this.YT = YT;
    var start = Math.floor(o.start || 0);
    this.yt = new YT.Player(this._q(".hp-frame"), {
      width: "100%",
      height: "100%",
      videoId: film.id,
      playerVars: {
        controls: 0, disablekb: 1, fs: 0, rel: 0, modestbranding: 1, playsinline: 1,
        iv_load_policy: 3, cc_load_policy: 0, start: start,
        autoplay: o.autoplay ? 1 : 0,
        origin: window.location.origin
      },
      events: {
        onReady: function () { self._onReady(); },
        onStateChange: function (e) { self._onState(e.data); },
        onPlaybackRateChange: function () { self._renderSpeed(); },
        onPlaybackQualityChange: function () { self._renderQuality(); },
        onApiChange: function () { self._checkCaptions(); },
        onError: function (e) { self._onError(e.data); }
      }
    });
  };

  HorrorPlayer.prototype._onReady = function () {
    var self = this;
    this.ready = true;
    this.root.classList.remove("is-loading");
    this.yt.setVolume(this.volume);
    if (this.muted) this.yt.mute(); else this.yt.unMute();
    if (this._startOpts && this._startOpts.autoplay) this.started = true;
    this._applyQuality();
    this._renderSpeed();
    this._renderQuality();
    this._tick();
    this.win.clearInterval(this._timers.tick);
    this._timers.tick = this.win.setInterval(function () { self._tick(); }, 200);
    if (this._pending) { var p = this._pending; this._pending = null; this.load(p.film, p.opts); }
    if (this._playWhenReady) { this._playWhenReady = false; this.play(); }
  };

  HorrorPlayer.prototype._onState = function (s) {
    var r = this.root.classList;
    r.toggle("is-playing", s === S.PLAYING);
    r.toggle("is-buffering", s === S.BUFFERING);
    r.toggle("is-ended", s === S.ENDED);
    if (s === S.PLAYING || s === S.BUFFERING) {
      this.started = true;
      r.add("has-started");
      this._renderQuality();
      this._poke();
      if (s === S.PLAYING) this._probeCaptions();
    }
    if (s === S.PAUSED || s === S.ENDED) this._showControls();
    this._q(".hp-play").innerHTML = s === S.PLAYING ? ICONS.pause : s === S.ENDED ? ICONS.replay : ICONS.play;
    this._q(".hp-play").title = s === S.PLAYING ? "Pause (k)" : "Play (k)";
    this._q(".hp-bigplay").innerHTML = s === S.ENDED ? ICONS.replay : ICONS.play;
    if (s === S.ENDED && this.opts.onEnded) this.opts.onEnded(this.film);
    this._tick();
  };

  HorrorPlayer.prototype._onError = function (code) {
    var msg = "This film can't be played here right now.";
    if (code === 101 || code === 150 || code === 153) msg = "YouTube only lets this film play on YouTube (it may be age-restricted).";
    if (code === 100) msg = "This video was removed or made private.";
    this._showError(msg + ' <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' +
      this.film.id + '">Watch it on YouTube</a>');
  };

  HorrorPlayer.prototype._showError = function (html) {
    var el = this._q(".hp-error");
    el.innerHTML = html;
    el.hidden = false;
    this.root.classList.remove("is-loading");
  };

  /* ---------- captions ----------
     YouTube loads captions as a player "module". We load it once per video to see
     which caption tracks exist; the CC button only shows when there is at least one.
     Embedded players leave YouTube's auto-generated captions out of that list, so if
     it stays empty we ask for the English auto-captions directly and see if YouTube
     accepts them. */
  HorrorPlayer.prototype._captionTracks = function () {
    try { return this.yt.getOption("captions", "tracklist") || []; } catch (e) { return []; }
  };
  HorrorPlayer.prototype._askAutoCaptions = function () {
    try { this.yt.setOption("captions", "track", { languageCode: "en", kind: "asr" }); } catch (e) { /* ignore */ }
  };
  HorrorPlayer.prototype._autoCaptionTrack = function () {
    try {
      var t = this.yt.getOption("captions", "track");
      return t && t.kind === "asr" && t.languageCode ? [t] : [];
    } catch (e) { return []; }
  };
  HorrorPlayer.prototype._resetCaptions = function () {
    this.ccTracks = null;
    this._ccProbed = false;
    this.win.clearInterval(this._timers.ccPoll);
    this.win.clearInterval(this._timers.ccSet);
    this._renderCC();
  };
  HorrorPlayer.prototype._probeCaptions = function () {
    if (this._ccProbed || !this.yt || !this.yt.loadModule) return;
    this._ccProbed = true;
    var self = this, tries = 0;
    try { this.yt.loadModule("captions"); } catch (e) { return; }
    this.win.clearInterval(this._timers.ccPoll);
    this._timers.ccPoll = this.win.setInterval(function () {
      tries++;
      if (tries === 8) self._askAutoCaptions(); // listed tracks usually show up well before this
      self._checkCaptions(tries > 8);
      if (self.ccTracks || tries > 20) {
        self.win.clearInterval(self._timers.ccPoll);
        if (!self.ccTracks) self._captionsOff(); // none found: make sure nothing shows
      }
    }, 250);
  };
  HorrorPlayer.prototype._checkCaptions = function (tryAuto) {
    if (this.ccTracks || !this._ccProbed) return;
    var tracks = this._captionTracks();
    if (!tracks.length && tryAuto) tracks = this._autoCaptionTrack();
    if (!tracks.length) return;
    this.ccTracks = tracks;
    this.ccOn = store("cc") === "1";
    if (this.ccOn) this._captionsOn(); else this._captionsOff();
    this._renderCC();
  };
  HorrorPlayer.prototype._pickTrack = function () {
    var t = this.ccTracks || [];
    var human = t.filter(function (x) { return x.kind !== "asr"; });
    var pool = human.length ? human : t;
    var en = pool.filter(function (x) { return /^en/i.test(x.languageCode); });
    return en[0] || pool[0] || null;
  };
  HorrorPlayer.prototype._captionsOn = function () {
    var track = this._pickTrack();
    if (!track) return;
    var self = this, tries = 0;
    try { this.yt.loadModule("captions"); } catch (e) { return; }
    // The module loads asynchronously: keep setting the track until it sticks.
    this.win.clearInterval(this._timers.ccSet);
    function apply() {
      tries++;
      try {
        self.yt.setOption("captions", "track", track);
        var cur = self.yt.getOption("captions", "track");
        if ((cur && cur.languageCode) || tries > 20 || !self.ccOn) self.win.clearInterval(self._timers.ccSet);
      } catch (e) { self.win.clearInterval(self._timers.ccSet); }
    }
    apply();
    this._timers.ccSet = this.win.setInterval(apply, 200);
  };
  HorrorPlayer.prototype._captionsOff = function () {
    this.win.clearInterval(this._timers.ccSet);
    // Clearing the track hides captions. (Unloading the module would also work,
    // but it makes YouTube rebuffer and jump back a few seconds.)
    try { this.yt.setOption("captions", "track", {}); } catch (e) { /* ignore */ }
  };
  HorrorPlayer.prototype.toggleCaptions = function () {
    if (!this.ccTracks) return;
    this.ccOn = !this.ccOn;
    store("cc", this.ccOn ? 1 : 0);
    if (this.ccOn) this._captionsOn(); else this._captionsOff();
    var tr = this._pickTrack();
    this._toast(this.ccOn ? "Captions on" + (tr && tr.kind === "asr" ? " (auto-generated)" : "") : "Captions off");
    this._renderCC();
  };
  HorrorPlayer.prototype._renderCC = function () {
    var b = this._q(".hp-cc");
    b.hidden = !this.ccTracks;
    b.classList.toggle("is-on", !!(this.ccTracks && this.ccOn));
    b.setAttribute("aria-pressed", this.ccTracks && this.ccOn ? "true" : "false");
    b.title = this.ccOn ? "Turn captions off (c)" : "Turn captions on (c)";
  };

  /* ---------- public API ---------- */
  HorrorPlayer.prototype.load = function (film, opts) {
    opts = opts || {};
    if (this._renderWarn(film) && opts.autoplay) {
      opts = { start: opts.start, autoplay: false }; // wait for the viewer to accept the warning
    }
    if (!!film.file !== this._isFile) {
      // Switching between a YouTube film and a film hosted on the site
      this.film = film;
      this.started = !!opts.autoplay;
      this._q(".hp-error").hidden = true;
      this.root.classList.remove("is-ended", "has-started", "is-playing");
      this._setPoster(film);
      this._resetCaptions();
      this._startBackend(film, opts);
      if (opts.autoplay) this.root.classList.add("has-started");
      return;
    }
    if (!this.ready) { this.film = film; this._pending = { film: film, opts: opts }; this._setPoster(film); return; }
    this.film = film;
    this.started = !!opts.autoplay;
    this._q(".hp-error").hidden = true;
    this.root.classList.remove("is-ended", "has-started", "is-playing");
    this._setPoster(film);
    this._resetCaptions();
    if (this._isFile) {
      this.yt.loadFile(fileUrl(film), opts.start || 0, !!opts.autoplay);
      if (opts.autoplay) this.root.classList.add("has-started");
    } else {
      var args = { videoId: film.id, startSeconds: opts.start || 0 };
      if (opts.autoplay) { this.yt.loadVideoById(args); this.root.classList.add("has-started"); }
      else this.yt.cueVideoById(args);
    }
    this._applyQuality();
    this._tick();
  };
  HorrorPlayer.prototype.play = function () {
    if (this._renderWarn(this.film)) return;
    if (!this.ready) { this._playWhenReady = true; return; }
    if (this.root.classList.contains("is-ended")) this.yt.seekTo(0, true);
    this.started = true;
    this.root.classList.add("has-started");
    this.yt.playVideo();
  };
  HorrorPlayer.prototype.pause = function () { if (this.ready) this.yt.pauseVideo(); };
  HorrorPlayer.prototype.isPlaying = function () {
    return this.ready && this.yt.getPlayerState && this.yt.getPlayerState() === S.PLAYING;
  };
  HorrorPlayer.prototype.toggle = function () { if (this.isPlaying()) this.pause(); else this.play(); };
  HorrorPlayer.prototype.getTime = function () { return this.ready && this.yt.getCurrentTime ? this.yt.getCurrentTime() || 0 : 0; };
  HorrorPlayer.prototype.getDuration = function () { return this.ready && this.yt.getDuration ? this.yt.getDuration() || 0 : 0; };
  HorrorPlayer.prototype.seek = function (t, final) {
    if (!this.ready) return;
    var d = this.getDuration();
    t = clamp(t, 0, d ? d - 0.25 : t);
    this.yt.seekTo(t, final !== false);
    this._lastSeek = { t: t, at: Date.now() };
    if (this.root.classList.contains("is-ended")) this.root.classList.remove("is-ended");
    this._tick();
  };
  HorrorPlayer.prototype.skip = function (delta) {
    if (!this.ready) return;
    var base = this._lastSeek && Date.now() - this._lastSeek.at < 600 ? this._lastSeek.t : this.getTime();
    this.seek(base + delta);
    this._flash(delta < 0 ? "left" : "right");
  };
  HorrorPlayer.prototype.setVolume = function (v) {
    this.volume = clamp(Math.round(v), 0, 100);
    this.muted = this.volume === 0;
    if (this.ready) { this.yt.setVolume(this.volume); if (this.muted) this.yt.mute(); else this.yt.unMute(); }
    store("volume", this.volume); store("muted", this.muted ? 1 : 0);
    this._renderVolume();
  };
  HorrorPlayer.prototype.toggleMute = function () {
    if (this.muted || this.volume === 0) {
      this.muted = false;
      if (this.volume === 0) this.volume = 60;
    } else this.muted = true;
    if (this.ready) { this.yt.setVolume(this.volume); if (this.muted) this.yt.mute(); else this.yt.unMute(); }
    store("volume", this.volume); store("muted", this.muted ? 1 : 0);
    this._renderVolume();
    this._toast(this.muted ? "Muted" : "Volume " + this.volume + "%");
  };
  HorrorPlayer.prototype.setRate = function (r) {
    if (!this.ready) return;
    this.yt.setPlaybackRate(r);
    this._toast(r + "× speed");
    var self = this;
    this.win.setTimeout(function () { self._renderSpeed(); }, 60);
  };
  HorrorPlayer.prototype.stepRate = function (dir) {
    if (!this.ready) return;
    var rates = this._rates(), cur = this.yt.getPlaybackRate(), i = rates.indexOf(cur);
    if (i < 0) i = rates.indexOf(1);
    var n = rates[clamp(i + dir, 0, rates.length - 1)];
    if (n !== cur) this.setRate(n);
  };
  HorrorPlayer.prototype.setQuality = function (q) {
    this.qualityPref = q;
    store("quality", q);
    this._applyQuality();
    this._toast("Resolution: " + (QUALITY_LABELS[q] || q));
    this._renderQuality();
  };
  HorrorPlayer.prototype._nativeFsEl = function () {
    return this.doc.fullscreenElement || this.doc.webkitFullscreenElement || null;
  };
  // Window-filling fallback, used when the browser can't or won't go fullscreen
  // (iPhone Safari, some embedded browsers, pop-out windows).
  HorrorPlayer.prototype._setPseudoFs = function (on) {
    this.root.classList.toggle("hp-pseudo-fs", on);
    this.doc.documentElement.classList.toggle("hp-fs-lock", on);
    this._renderFs();
  };
  HorrorPlayer.prototype.toggleFullscreen = function () {
    var self = this, d = this.doc, el = this.root;
    this.win.clearTimeout(this._timers.fsWait);
    if (this.root.classList.contains("hp-pseudo-fs")) { this._setPseudoFs(false); return; }
    if (this._nativeFsEl()) {
      var exit = d.exitFullscreen || d.webkitExitFullscreen;
      if (exit) { var r = exit.call(d); if (r && r.catch) r.catch(function () {}); }
      return;
    }
    if (this.mini) this.setMini(false);
    var req = (d.fullscreenEnabled !== false || d.webkitFullscreenEnabled) && (el.requestFullscreen || el.webkitRequestFullscreen);
    if (!req || this.opts.inPip) { this._setPseudoFs(true); return; }
    var fallback = function () {
      self.win.clearTimeout(self._timers.fsWait);
      if (!self._nativeFsEl()) self._setPseudoFs(true);
    };
    try {
      var p = req.call(el, { navigationUI: "hide" });
      if (p && p.then) p.then(function () { self._lockLandscape(); }, fallback);
    } catch (e) { fallback(); return; }
    // Some browsers never answer the request; don't leave the viewer waiting.
    this._timers.fsWait = this.win.setTimeout(fallback, 1500);
  };
  // On phones, turn to landscape while fullscreen (where the browser allows it)
  HorrorPlayer.prototype._lockLandscape = function () {
    try {
      var o = this.win.screen && this.win.screen.orientation;
      if (o && o.lock && this.win.matchMedia("(pointer: coarse)").matches) o.lock("landscape").catch(function () {});
    } catch (e) { /* not supported */ }
  };
  HorrorPlayer.prototype._unlockOrientation = function () {
    try { var o = this.win.screen && this.win.screen.orientation; if (o && o.unlock) o.unlock(); } catch (e) { /* not supported */ }
  };
  HorrorPlayer.prototype.setMini = function (on) {
    this.mini = !!on;
    this.root.classList.toggle("hp-mini", this.mini);
    this.root.style.left = this.root.style.top = this.root.style.right = this.root.style.bottom = "";
    this._q(".hp-minititle").textContent = this.film ? this.film.title : "";
    this._renderPop();
    if (this.opts.onMiniChange) this.opts.onMiniChange(this.mini);
  };
  HorrorPlayer.prototype.setPoppedOut = function (on) {
    this.poppedOut = !!on;
    this.root.classList.toggle("is-popped", this.poppedOut);
    this._q(".hp-popnote").hidden = !this.poppedOut;
    this._renderPop();
  };
  HorrorPlayer.prototype.destroy = function () {
    for (var k in this._timers) { this.win.clearInterval(this._timers[k]); this.win.clearTimeout(this._timers[k]); }
    if (this._unbind) this._unbind();
    this.doc.documentElement.classList.remove("hp-fs-lock");
    try { if (this.yt && this.yt.destroy) this.yt.destroy(); } catch (e) { /* window already gone */ }
  };

  /* ---------- rendering ---------- */
  HorrorPlayer.prototype._setPoster = function (film) {
    if (!film) return;
    var p = this._q(".hp-poster");
    p.style.backgroundImage = film.poster
      ? 'url("' + new URL(film.poster, window.location.href).href + '")'
      : 'url("' + thumb(film.id) + '"), url("https://i.ytimg.com/vi/' + film.id + '/hqdefault.jpg")';
    this._q(".hp-poster-title").textContent = film.title;
    this._q(".hp-minititle").textContent = film.title;
  };
  HorrorPlayer.prototype._tick = function () {
    if (!this.ready) return;
    var d = this.getDuration(), t = this.scrubbing ? this._scrubT : this.getTime();
    if (!this.scrubbing && this._lastSeek && Date.now() - this._lastSeek.at < 600) t = this._lastSeek.t;
    var frac = d ? clamp(t / d, 0, 1) : 0;
    this._q(".hp-progress").style.width = frac * 100 + "%";
    this._q(".hp-knob").style.left = frac * 100 + "%";
    var buf = this.yt.getVideoLoadedFraction ? this.yt.getVideoLoadedFraction() || 0 : 0;
    this._q(".hp-buffer").style.width = clamp(buf, 0, 1) * 100 + "%";
    this._q(".hp-cur").textContent = fmt(t);
    this._q(".hp-dur").textContent = fmt(d);
    var tl = this._q(".hp-timeline");
    tl.setAttribute("aria-valuemin", "0");
    tl.setAttribute("aria-valuemax", String(Math.floor(d)));
    tl.setAttribute("aria-valuenow", String(Math.floor(t)));
    tl.setAttribute("aria-valuetext", fmt(t) + " of " + fmt(d));
  };
  HorrorPlayer.prototype._renderVolume = function () {
    var v = this.muted ? 0 : this.volume;
    var range = this._q(".hp-volrange");
    range.value = v;
    range.style.setProperty("--fill", v + "%");
    this._q(".hp-mute").innerHTML = v === 0 ? ICONS.volMute : v < 50 ? ICONS.volLow : ICONS.volHigh;
    this._q(".hp-mute").title = v === 0 ? "Unmute (m)" : "Mute (m)";
  };
  HorrorPlayer.prototype._rates = function () {
    var r = this.ready && this.yt.getAvailablePlaybackRates ? this.yt.getAvailablePlaybackRates() : null;
    return r && r.length ? r : DEFAULT_RATES;
  };
  HorrorPlayer.prototype._renderSpeed = function () {
    var self = this, cur = this.ready ? this.yt.getPlaybackRate() : 1;
    this._q(".hp-speedbtn").textContent = cur + "×";
    var list = this._q(".hp-speedmenu .hp-menu-list");
    list.innerHTML = "";
    this._rates().forEach(function (r) {
      var b = self.doc.createElement("button");
      b.type = "button";
      b.className = "hp-item" + (r === cur ? " is-on" : "");
      b.textContent = r === 1 ? "Normal" : r + "×";
      b.addEventListener("click", function () { self.setRate(r); self._closeMenus(); });
      list.appendChild(b);
    });
  };
  HorrorPlayer.prototype._applyQuality = function () {
    if (!this.ready || !this.yt.setPlaybackQuality) return;
    try { this.yt.setPlaybackQuality(this.qualityPref === "auto" ? "default" : this.qualityPref); } catch (e) { /* ignored by some builds */ }
  };
  HorrorPlayer.prototype._renderQuality = function () {
    var self = this;
    if (this._isFile) {
      // A film hosted on the site has one resolution: the original file.
      var h = this.yt && this.yt.videoHeight ? this.yt.videoHeight() : 0;
      this._q(".hp-qualbtn span").textContent = h ? String(h) : "HD";
      this.root.classList.toggle("is-hd", h >= 720);
      var fl = this._q(".hp-qualmenu .hp-menu-list");
      fl.innerHTML = "";
      var only = this.doc.createElement("button");
      only.type = "button";
      only.className = "hp-item is-on";
      only.textContent = (h ? h + "p" : "Original") + " (original)";
      only.addEventListener("click", function () { self._closeMenus(); });
      fl.appendChild(only);
      this._q(".hp-qualmenu .hp-menu-note").textContent = "This film plays straight from the site, always at its original quality.";
      return;
    }
    var actual = this.ready && this.yt.getPlaybackQuality ? this.yt.getPlaybackQuality() : "unknown";
    var levels = this.ready && this.yt.getAvailableQualityLevels ? this.yt.getAvailableQualityLevels() : [];
    levels = (levels || []).filter(function (l) { return l !== "auto"; });
    var btnLabel = this.qualityPref === "auto"
      ? (QUALITY_SHORT[actual] ? "Auto · " + QUALITY_SHORT[actual] : "Auto")
      : (QUALITY_SHORT[this.qualityPref] || "Auto");
    this._q(".hp-qualbtn span").textContent = btnLabel;
    this.root.classList.toggle("is-hd", /^hd|highres/.test(actual));

    var list = this._q(".hp-qualmenu .hp-menu-list");
    list.innerHTML = "";
    var opts = levels.concat(["auto"]);
    opts.forEach(function (q) {
      var b = self.doc.createElement("button");
      b.type = "button";
      b.className = "hp-item" + (q === self.qualityPref ? " is-on" : "");
      var label = QUALITY_LABELS[q] || q;
      if (q === "auto" && QUALITY_LABELS[actual] && actual !== "auto" && actual !== "unknown") label += " (" + QUALITY_LABELS[actual].replace(" HD", "") + ")";
      b.textContent = label;
      b.addEventListener("click", function () { self.setQuality(q); self._closeMenus(); });
      list.appendChild(b);
    });
    this._q(".hp-qualmenu .hp-menu-note").textContent = levels.length
      ? "YouTube may still adjust this to fit your connection."
      : "Start the film to see every resolution.";
  };
  HorrorPlayer.prototype._renderFs = function () {
    var d = this.doc;
    var on = !!(d.fullscreenElement || d.webkitFullscreenElement) || this.root.classList.contains("hp-pseudo-fs");
    this.root.classList.toggle("is-fs", on);
    this._q(".hp-fs").innerHTML = on ? ICONS.fsExit : ICONS.fsEnter;
    this._q(".hp-fs").title = on ? "Exit fullscreen (f)" : "Fullscreen (f)";
  };
  HorrorPlayer.prototype._renderPop = function () {
    var back = this.opts.inPip || this.mini || this.poppedOut;
    this._q(".hp-pop").innerHTML = back ? ICONS.popin : ICONS.popout;
    this._q(".hp-pop").title = back ? "Back to the theater (p)" : "Pop out (p)";
  };
  HorrorPlayer.prototype._flash = function (side) {
    var el = this._q(".hp-flash-" + side);
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
  };
  HorrorPlayer.prototype._toast = function (text) {
    var el = this._q(".hp-toast"), self = this;
    el.textContent = text;
    el.classList.add("on");
    this.win.clearTimeout(this._timers.toast);
    this._timers.toast = this.win.setTimeout(function () { el.classList.remove("on"); }, 900);
  };
  HorrorPlayer.prototype._showControls = function () {
    this.root.classList.remove("controls-hidden");
    this.win.clearTimeout(this._timers.hide);
  };
  HorrorPlayer.prototype._poke = function () {
    var self = this;
    this._showControls();
    this._timers.hide = this.win.setTimeout(function () {
      if (self.isPlaying() && !self.scrubbing && !self._menuOpen() && !self._hoverControls) self.root.classList.add("controls-hidden");
    }, 2600);
  };
  HorrorPlayer.prototype._menuOpen = function () { return !!this.root.querySelector(".hp-menu:not([hidden])"); };
  HorrorPlayer.prototype._closeMenus = function () {
    Array.prototype.forEach.call(this.root.querySelectorAll(".hp-menu"), function (m) { m.hidden = true; });
    this._poke();
  };

  /* ---------- events ---------- */
  HorrorPlayer.prototype._bind = function () {
    var self = this, q = this._q, root = this.root, doc = this.doc;

    function on(el, ev, fn, o) { el.addEventListener(ev, fn, o); }

    on(q(".hp-play"), "click", function () { self.toggle(); });
    on(q(".hp-bigplay"), "click", function (e) { e.stopPropagation(); self.play(); });
    on(q(".hp-poster"), "click", function () { self.play(); });
    on(q(".hp-back"), "click", function () { self.skip(-10); });
    on(q(".hp-fwd"), "click", function () { self.skip(10); });
    on(q(".hp-mute"), "click", function () { self.toggleMute(); });
    on(q(".hp-cc"), "click", function () { self.toggleCaptions(); });
    on(q(".hp-warn-go"), "click", function (e) { e.stopPropagation(); self._acceptWarn(); });
    on(q(".hp-volrange"), "input", function (e) { self.setVolume(+e.target.value); });
    on(q(".hp-fs"), "click", function () { self.toggleFullscreen(); });
    on(q(".hp-pop"), "click", function () { self._popClick(); });
    on(q(".hp-popnote-btn"), "click", function () { if (self.opts.onReturn) self.opts.onReturn(); });
    on(q(".hp-mini-close"), "click", function (e) { e.stopPropagation(); self.pause(); self.setMini(false); if (self.opts.onMiniClose) self.opts.onMiniClose(); });
    on(q(".hp-mini-expand"), "click", function (e) { e.stopPropagation(); self.setMini(false); if (self.opts.onMiniExpand) self.opts.onMiniExpand(); });

    // Menus
    function menuToggle(btnSel, menuSel, render) {
      on(q(btnSel), "click", function (e) {
        e.stopPropagation();
        var m = q(menuSel), was = !m.hidden;
        self._closeMenus();
        if (!was) { render.call(self); m.hidden = false; self._showControls(); }
      });
    }
    menuToggle(".hp-speedbtn", ".hp-speedmenu", this._renderSpeed);
    menuToggle(".hp-qualbtn", ".hp-qualmenu", this._renderQuality);
    on(doc, "click", function (e) { if (!e.target.closest || !e.target.closest(".hp-menuwrap")) { if (self._menuOpen()) self._closeMenus(); } });

    // Click / double-click on the picture
    var clickTimer = null;
    on(q(".hp-click"), "click", function (e) {
      if (self._menuOpen()) { self._closeMenus(); return; }
      if (self.mini) { self.toggle(); return; }
      if (clickTimer) { self.win.clearTimeout(clickTimer); clickTimer = null; self._dbl(e); return; }
      clickTimer = self.win.setTimeout(function () { clickTimer = null; self.toggle(); }, 230);
    });

    // Timeline scrubbing
    var tl = q(".hp-timeline"), tip = q(".hp-tip"), hover = q(".hp-hover");
    function fracAt(x) { var r = tl.getBoundingClientRect(); return clamp((x - r.left) / r.width, 0, 1); }
    on(tl, "pointermove", function (e) {
      var f = fracAt(e.clientX), d = self.getDuration();
      tip.textContent = fmt(f * d);
      tip.style.left = clamp(f * 100, 3, 97) + "%";
      hover.style.width = f * 100 + "%";
      if (self.scrubbing) { self._scrubT = f * d; self.seek(self._scrubT, false); }
    });
    on(tl, "pointerdown", function (e) {
      if (!self.ready) return;
      tl.setPointerCapture(e.pointerId);
      self.scrubbing = true;
      root.classList.add("is-scrubbing");
      self._scrubT = fracAt(e.clientX) * self.getDuration();
      self.seek(self._scrubT, false);
    });
    function endScrub(e) {
      if (!self.scrubbing) return;
      self.scrubbing = false;
      root.classList.remove("is-scrubbing");
      self.seek(fracAt(e.clientX) * self.getDuration(), true);
      self._poke();
    }
    on(tl, "pointerup", endScrub);
    on(tl, "pointercancel", endScrub);
    on(tl, "keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); self.skip(-5); }
      if (e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); self.skip(5); }
    });

    // Auto-hide controls
    on(root, "pointermove", function () { self._poke(); });
    on(root, "pointerleave", function () { if (self.isPlaying()) self.root.classList.add("controls-hidden"); });
    on(q(".hp-controls"), "pointerenter", function () { self._hoverControls = true; });
    on(q(".hp-controls"), "pointerleave", function () { self._hoverControls = false; });

    // Fullscreen changes
    var fsHandler = function () {
      var native = self._nativeFsEl() === self.root;
      if (native) {
        // A late "yes" from the browser: switch from the fallback to real fullscreen
        self.win.clearTimeout(self._timers.fsWait);
        if (self.root.classList.contains("hp-pseudo-fs")) self._setPseudoFs(false);
      } else self._unlockOrientation();
      self._renderFs();
    };
    on(doc, "fullscreenchange", fsHandler);
    on(doc, "webkitfullscreenchange", fsHandler);

    // Drag the mini player around
    var mb = q(".hp-minibar"), drag = null;
    on(mb, "pointerdown", function (e) {
      if (!self.mini || e.target.closest(".hp-btn")) return;
      var r = root.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      mb.setPointerCapture(e.pointerId);
    });
    on(mb, "pointermove", function (e) {
      if (!drag) return;
      var w = root.offsetWidth, h = root.offsetHeight, vw = self.win.innerWidth, vh = self.win.innerHeight;
      root.style.left = clamp(e.clientX - drag.dx, 8, vw - w - 8) + "px";
      root.style.top = clamp(e.clientY - drag.dy, 8, vh - h - 8) + "px";
      root.style.right = root.style.bottom = "auto";
    });
    on(mb, "pointerup", function () { drag = null; });

    // Keyboard shortcuts
    var keyHandler = function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === "INPUT" && t.type !== "range") return;
      if (tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      if (self.opts.keysActive && !self.opts.keysActive()) return;
      var k = e.key, handled = true;
      if (k === " " || k === "k" || k === "K") { if (tag === "BUTTON" && k === " ") return; self.toggle(); }
      else if (k === "ArrowLeft" || k === "j" || k === "J") self.skip(-10);
      else if (k === "ArrowRight" || k === "l" || k === "L") self.skip(10);
      else if (k === "ArrowUp" && root.contains(t)) self.setVolume((self.muted ? 0 : self.volume) + 5), self._toast("Volume " + self.volume + "%");
      else if (k === "ArrowDown" && root.contains(t)) self.setVolume((self.muted ? 0 : self.volume) - 5), self._toast(self.volume ? "Volume " + self.volume + "%" : "Muted");
      else if (k === "m" || k === "M") self.toggleMute();
      else if ((k === "c" || k === "C") && !self._q(".hp-cc").hidden) self.toggleCaptions();
      else if (k === "f" || k === "F") self.toggleFullscreen();
      else if (k === "p" || k === "P") self._popClick();
      else if (k === ">" ) self.stepRate(1);
      else if (k === "<") self.stepRate(-1);
      else if (k === "Escape" && root.classList.contains("hp-pseudo-fs")) self.toggleFullscreen();
      else if (/^[0-9]$/.test(k)) self.seek(self.getDuration() * (+k / 10));
      else handled = false;
      if (handled) { e.preventDefault(); self._poke(); }
    };
    on(doc, "keydown", keyHandler);
    this._unbind = function () {
      doc.removeEventListener("keydown", keyHandler);
      doc.removeEventListener("fullscreenchange", fsHandler);
      doc.removeEventListener("webkitfullscreenchange", fsHandler);
    };
  };

  HorrorPlayer.prototype._dbl = function (e) {
    var r = this.root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (x < 0.33) this.skip(-10);
    else if (x > 0.67) this.skip(10);
    else this.toggleFullscreen();
  };

  HorrorPlayer.prototype._popClick = function () {
    if (this.opts.inPip || this.poppedOut) { if (this.opts.onReturn) this.opts.onReturn(); return; }
    if (this.mini) { this.setMini(false); if (this.opts.onMiniExpand) this.opts.onMiniExpand(); return; }
    if (this.opts.onPopout) this.opts.onPopout(this);
  };

  window.HorrorPlayer = HorrorPlayer;
  window.HorrorPlayer.fmt = fmt;
})();
