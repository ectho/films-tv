(function () {
  'use strict';

  if (window.__filmsTvLoaded || window.__filmsTvStarting) return;

  // TizenBrew caches this module before evaluating it. Open the catalogue
  // only once that has happened, even on a cold start with a slow CDN.
  if (window.top === window && location.origin === 'http://127.0.0.1:8081' &&
      /^\/module\/gh%2fectho%2ffilms-tv(?:%40|@)tizen4\/start\.html$/i.test(location.pathname)) {
    window.__filmsTvStarting = true;
    location.replace('https://ivdid.com/2alhobzy6/c/ivdid/29/0');
    return;
  }

  var path;
  var base;
  var featuredUrl;
  var homeUrl;
  var batch = 20;
  var storageKey = 'films-tv-retour-t4';
  var playbackExitKey = 'films-tv-sortie-lecteur-t4';
  var playbackMessage = 'films-tv-playback';
  var catalogueOrigin = /^https:\/\/(www\.)?ivdid\.com$/i;
  var genres = [
    { id: 1, title: 'Action', color: '#62333b' },
    { id: 2, title: 'Animation', color: '#494079' },
    { id: 4, title: 'Aventure', color: '#315448' },
    { id: 6, title: 'Comédie', color: '#695036' },
    { id: 26, title: 'Documentaire', color: '#464f37' },
    { id: 7, title: 'Drame', color: '#544050' },
    { id: 8, title: 'Fantastique', color: '#47385d' },
    { id: 9, title: 'Horreur', color: '#4e2537' },
    { id: 10, title: 'Policier', color: '#384b5c' },
    { id: 11, title: 'Science-fiction', color: '#313f67' },
    { id: 3, title: 'Spectacle', color: '#5d3760' },
    { id: 12, title: 'Thriller', color: '#285358' }
  ];


  var progressKey = 'films-tv-progression-t4';
  var colors = ['#753632','#31586a','#595186','#7d542a','#226057','#455174'];
  var controlsCss = `
.lecteur.films-tv__theatre video,html.films-tv-embed body>video,html.films-tv-embed .jwplayer:not(#player){position:fixed!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;object-fit:contain!important}
.ftv-hud[hidden]{display:none!important}
.ftv-hud{position:fixed!important;left:13%;right:13%;bottom:6vh;z-index:2147483646!important;padding:1.55vw 2vw;border-radius:1vw;background:rgba(9,12,19,.94);color:#fff;font:700 1.65vw/1.35 Arial,sans-serif;pointer-events:none}
.ftv-legend{display:flex;align-items:center;justify-content:space-between}
.ftv-elapsed{font-variant-numeric:tabular-nums;color:#f6f7fb}
.ftv-line{height:.42vw;border-radius:1vw;overflow:hidden;background:#4f5361;margin-top:.85vw}
.ftv-fill{height:100%;background:#ffcf74}
`;
  var css = controlsCss + `
.ftv,.ftv-detail,.ftv-return{color:#f6f7fa;font:400 1.48vw/1.3 Arial,Helvetica,sans-serif;letter-spacing:normal;text-align:left;background:#0b0e15;position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483601;overflow:hidden}
.ftv *,.ftv-detail *,.ftv-return *{box-sizing:border-box;font-family:inherit;letter-spacing:normal;text-transform:none}
.ftv[hidden],.ftv [hidden],.ftv-detail[hidden],.ftv-detail [hidden],.ftv-return[hidden]{display:none!important}
.ftv button,.ftv input,.ftv-detail button,.ftv-return button{appearance:none;-webkit-appearance:none;font:600 1.45vw/1.2 Arial,sans-serif;position:relative;display:block;cursor:pointer;background:#242a37;border:0;border-radius:.64vw;color:#f8f8fc;box-shadow:none;padding:.88vw 1.45vw;margin:0;outline:0;white-space:nowrap;min-width:0}
.ftv .films-tv__selected,.ftv-detail .films-tv__selected,.ftv-return button:focus{background:#ffcf74;color:#171514;outline:none}
.ftv-header{height:10.8vh;padding:0 4.5vw;display:flex;align-items:center;position:relative;z-index:2;background:#0b0e15}
.ftv-brand{display:flex;align-items:center;font-size:2.25vw;font-weight:800;color:#fff}
.ftv-word{letter-spacing:-.13vw}
.ftv-tv{color:#ffcb6e;letter-spacing:-.07vw;margin-left:.28vw}
.ftv-symbol{position:relative;width:2.18vw;height:2.2vw;margin-right:.72vw;display:inline-block}
.ftv-symbol:before,.ftv-symbol:after{content:"";position:absolute;top:0;left:.12vw;border-top:1.1vw solid transparent;border-bottom:1.1vw solid transparent;border-left:1.68vw solid #f89250}
.ftv-symbol:after{left:.79vw;border-left-color:#ffcf74}
.ftv-nav{display:flex;align-items:center;margin-left:5.4vw}
.ftv .ftv-nav button{background:transparent;color:#bec2cc;margin-right:.5vw;font-size:1.4vw;padding:.78vw 1.42vw}
.ftv .ftv-nav [aria-current=page]{color:#fff}
.ftv .ftv-nav [aria-current=page]:after{content:"";width:2.4vw;position:absolute;bottom:.18vw;left:50%;margin-left:-1.2vw;height:.2vw;background:#ffcf74}
.ftv .ftv-nav .films-tv__selected{color:#15151a;background:#ffcf74}
.ftv .ftv-nav .ftv-find{padding-left:3.1vw}
.ftv-find:before{content:"";position:absolute;left:1.12vw;top:.82vw;border:.16vw solid currentColor;width:.83vw;height:.83vw;border-radius:50%}
.ftv-find:after{content:"";position:absolute;left:2.02vw;top:1.92vw;background:currentColor;width:.57vw;height:.15vw;transform:rotate(45deg)}
.ftv .ftv-nav .ftv-find[aria-current=page]:after{width:.57vw;margin:0;left:2.02vw;height:.15vw;background:currentColor}
.ftv-version{margin-left:auto;font-size:1.1vw;color:#acb3c2;letter-spacing:.08vw;border:1px solid #444a55;padding:.2vw .55vw;border-radius:.38vw}
.ftv-hero{position:relative;height:31vh;display:flex;align-items:center;background:#0b0e15}
.ftv-intro{position:relative;width:58%;padding-left:4.5vw;padding-bottom:1vh}
.ftv-kicker,.ftv-detail-kicker{display:flex;align-items:center;color:#ffce7b;font-size:1.17vw;line-height:1.35;letter-spacing:.14vw;font-weight:bold;text-transform:uppercase;white-space:nowrap;overflow:hidden}
.ftv-kicker:before,.ftv-detail-kicker:before{content:"";width:2.3vw;height:.18vw;background:#ffce7b;margin-right:.9vw}
.ftv .ftv-main-title,.ftv-detail .ftv-film-title{color:#fff;font-size:4.2vw;font-weight:700;letter-spacing:-.17vw;line-height:1.05;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:left;margin:.6vw 0 .85vw;padding:0}
.ftv .ftv-main-title.ftv-long{font-size:3.05vw;letter-spacing:-.09vw}
.ftv .ftv-summary,.ftv-detail .ftv-synopsis{color:#d2d5dd;font:400 1.45vw/1.4 Arial,sans-serif;width:93%;max-height:4.1vw;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;margin:0;padding:0;text-align:left}
.ftv-art{background:linear-gradient(112deg,#0b0e15 22%,#252334 68%,#4a2d32);position:absolute;right:0;top:-2vh;width:55%;bottom:-6vh;overflow:hidden}
.ftv-art img,.ftv-backdrop img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 29%;margin:0;opacity:.94}
.ftv-art:after{position:absolute;content:"";left:0;right:0;top:0;bottom:0;background:linear-gradient(90deg,#0b0e15 0%,rgba(11,14,21,.82) 16%,transparent 59%),linear-gradient(0deg,#0b0e15 0%,transparent 46%,rgba(11,14,21,.08) 67%,#0b0e15 100%)}
.ftv-shelves{position:relative;height:58.2vh;overflow:hidden}
.ftv-shelf{min-height:48.6vh}.ftv-shelf:last-child{min-height:58.2vh}
.ftv-rowhead{display:flex;align-items:center;justify-content:space-between;margin:0 4.5vw;height:6.7vh}
.ftv .ftv-heading,.ftv-detail .ftv-heading{margin:0;padding:0;line-height:1.2;font-size:1.95vw;letter-spacing:-.04vw;font-weight:700;color:#fafafc;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ftv-count,.ftv-status{white-space:nowrap;color:#c0c6d3;font-size:1.3vw;margin-left:1vw}
.ftv-track{position:relative;overflow:hidden;white-space:nowrap;padding:1vh 4.5vw 1.5vh;display:flex}
.ftv a.ftv-card,.ftv button.ftv-seeall{position:relative;display:block;min-width:0;text-decoration:none;padding:0;margin:0;color:#ebedf1;background:transparent;outline:0;border:0;box-shadow:none}
.ftv-track>a.ftv-card,.ftv-track>button.ftv-seeall{flex:0 0 14vw;margin-right:1.4vw}
.ftv-track:after{content:"";flex:0 0 3.1vw}
.ftv-track:before{content:"";position:fixed;top:48.6vh;left:0;bottom:0;width:4vw;background:linear-gradient(90deg,#0b0e15,transparent);z-index:2;pointer-events:none}
.ftv-poster{position:relative;overflow:hidden;display:block;background:linear-gradient(148deg,var(--tone,#343950),#121824);border-radius:.7vw;height:0;padding-top:146%}
.ftv-orbit{position:absolute;top:14%;width:120%;height:81%;right:12%;border:1px solid rgba(255,255,255,.16);border-radius:50%;box-shadow:0 0 0 1.3vw rgba(255,255,255,.03),0 0 0 2.8vw rgba(255,255,255,.03)}
.ftv-monogram{position:absolute;left:8%;right:8%;top:50%;transform:translateY(-50%);white-space:normal;word-wrap:break-word;overflow:hidden;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;text-align:center;font-size:1.64vw;font-weight:700;line-height:1.13;color:#fff;letter-spacing:-.04vw}
.ftv-poster img{position:absolute;top:0;left:0;width:100%;height:100%;display:block;object-fit:cover;opacity:0;margin:0}
.ftv-poster img.ftv-loaded{opacity:1}
.ftv a.ftv-card.films-tv__selected .ftv-poster,.ftv button.ftv-seeall.films-tv__selected,.ftv button.ftv-tile.films-tv__selected{box-shadow:0 0 0 .16vw #0b0e15,0 0 0 .46vw #ffcf74}
.ftv .ftv-caption{display:flex;align-items:baseline;justify-content:space-between;padding-top:.78vw;line-height:1.2}
.ftv-name{font-size:1.22vw;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ftv a.ftv-card.films-tv__selected .ftv-name{color:#ffcf74}
.ftv-year{color:#a7afc0;font-size:1.06vw;margin-left:.48vw;white-space:nowrap}
.ftv-tag{background:rgba(11,14,21,.88);padding:.26vw .6vw;border-radius:.35vw;position:absolute;top:.68vw;left:.68vw;color:#fff;font-size:1.06vw;font-weight:700}
.ftv-baseline{position:absolute;left:6%;right:6%;bottom:4%;height:.38vw;background:rgba(55,56,60,.85);border-radius:.28vw;overflow:hidden}
.ftv-meter{height:100%;background:#ffce76}
.ftv-track>button.ftv-seeall{background:#212634;height:20.44vw;align-self:flex-start}
.ftv-library{height:89.2vh;display:flex;flex-direction:column}
.ftv-library>.ftv-rowhead{height:8.8vh;flex:none}
.ftv-library .ftv-heading,.ftv-picker .ftv-heading{font-size:2.34vw}
.ftv-scroll{flex:auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:1vw 4.5vw 3vw;position:relative;scroll-behavior:auto}
.ftv-scroll::-webkit-scrollbar,.ftv-detail ::-webkit-scrollbar{display:none}
.ftv-grid,.ftv-genres{display:flex;flex-flow:row wrap;align-items:flex-start;width:100%}
.ftv .ftv-grid>a.ftv-card{flex:none;width:14.75%;max-width:14.75%;margin:0 2.25% 1.3vw 0}
.ftv .ftv-grid>a.ftv-card:nth-child(6n){margin-right:0}
.ftv-grid .ftv-poster{height:33.5vh;max-height:20vw;padding-top:0}
.ftv-grid .ftv-caption{padding-top:.6vw}
.ftv-grid .ftv-name{min-width:0;font-size:1.28vw}
.ftv-grid .ftv-year{font-size:1.1vw}
.ftv-pages{display:flex;justify-content:center;margin-top:2vw}
.ftv-picker{padding:3vh 4.5vw}
.ftv-genres{margin-top:4.4vh}
.ftv .ftv-genres>button.ftv-tile{flex:none;width:23.5%;max-width:23.5%;margin:0 1.9% 1.7vw 0}
.ftv .ftv-genres>button.ftv-tile:nth-child(4n){margin-right:0}
.ftv button.ftv-tile{overflow:hidden;height:19.2vh;background:linear-gradient(146deg,var(--tone),#1a1f2c);color:#fff;text-align:left;font-size:1.82vw;padding:4.8vw 1.6vw 1.2vw}
.ftv-tile:before{content:"";position:absolute;right:-2.7vw;top:-4vw;width:11vw;height:11vw;border-radius:50%;border:1px solid rgba(255,255,255,.21);box-shadow:0 0 0 1.2vw rgba(255,255,255,.04),0 0 0 2.6vw rgba(255,255,255,.03)}
.ftv-tile-no{position:absolute;top:1vw;left:1.6vw;color:#fff;opacity:.7;font-size:1.15vw}
.ftv-form{margin:2vh 4.5vw 1vh;padding:0;display:flex;flex:none}
.ftv input{background:#222736;color:white;width:44vw;margin-right:1.4vw;font-weight:400}
.ftv input.films-tv__selected{box-shadow:0 0 0 .25vw #ffcf74;background:#222736;color:white}
.ftv input::placeholder{color:#b6bcc8}
.ftv-return{left:auto;top:auto;bottom:3vh;right:3vw;padding:.3vw;border-radius:.9vw}
@media(min-aspect-ratio:19/10){.ftv-hero{height:24vh}.ftv-shelves,.ftv-shelf{height:65vh;min-height:65vh}.ftv .ftv-summary{display:none}.ftv-poster{padding-top:120%}}

.ftv-selection-title{margin:0 auto 0 1.65vw;font-size:1.55vw;color:#ffcf74;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ftv-selection-title:not(:empty){border-left:1px solid #474b54;padding-left:1.6vw}
.ftv-library .ftv-heading{max-width:49%;flex-shrink:0}
.ftv-version,.ftv-header,.ftv-hero,.ftv-shelves,.ftv-picker,.ftv-library{box-sizing:border-box}
.ftv-detail{display:flex;align-items:center;padding:0 6vw}
.ftv-detail .ftv-brand{position:absolute;top:4.7vh;left:6vw}
.ftv-detail-content{width:63vw;position:relative}
.ftv-backdrop{position:absolute;top:0;bottom:0;right:0;width:79%;background:linear-gradient(125deg,#13202c,#5e3b39)}
.ftv-backdrop:after{content:"";position:absolute;top:0;left:0;right:0;bottom:0;background:linear-gradient(90deg,#0b0e15,rgba(11,14,21,.82) 23%,transparent 90%),linear-gradient(0deg,#0b0e15 0%,rgba(11,14,21,.28) 49%,rgba(11,14,21,.08))}
.ftv-backdrop img{object-position:center}
.ftv-detail .ftv-film-title{font-size:4.85vw;margin:1.35vw 0}
.ftv-detail .ftv-film-title.ftv-long{font-size:3.85vw;-webkit-line-clamp:3}
.ftv-detail .ftv-synopsis{display:block;max-height:10.15vw;overflow:auto;-webkit-line-clamp:initial;width:54vw;margin:1.3vw 0 2.45vw;font-size:1.48vw;line-height:1.37}
.ftv-cast{font-size:1.33vw;font-weight:600;color:#f6f7fa}
.ftv-controls,.ftv-episode-head{display:flex;align-items:center}
.ftv-controls button{margin-right:1vw;padding:1.13vw 1.65vw;font-size:1.48vw}
.ftv-detail button.films-tv__selected{background:#ffcf74;color:#171514;box-shadow:0 0 0 .14vw #0b0e15,0 0 0 .32vw #ffcf74}
.ftv-detail .ftv-play:before{content:"";border-top:.55vw solid transparent;border-bottom:.55vw solid transparent;border-left:.9vw solid currentColor;display:inline-block;margin-right:.8vw}
.ftv-help{position:absolute;left:6vw;bottom:5vh;font-size:1.29vw;color:#bcc2cc;white-space:pre}
.ftv-episode-menu{width:55vw;position:relative;padding:2vw;background:#10141e;border:1px solid #353945;border-radius:1vw}
.ftv-episode-head{justify-content:space-between;margin:0 .7vw 1vw}
.ftv-episodes{max-height:51vh;overflow-y:auto;padding:.65vw}
.ftv-detail .ftv-episode{display:flex;align-items:center;justify-content:space-between;width:100%;margin-bottom:1vw;text-align:left;white-space:normal;padding:1.45vw}
.ftv-duration{font-size:1.22vw;font-weight:400;padding-left:1.45vw;white-space:nowrap}
.ftv-notice{margin:1vw 0;color:#ffcf74;font-size:1.45vw}
body.ftv-playing{background:#000!important;overflow:hidden!important}
body.ftv-playing>*:not(.fh):not(.lecteur):not(.ftv-wait):not(.ftv-detail){visibility:hidden!important}
body.ftv-playing .lecteur.films-tv__theatre{visibility:visible!important}
.ftv-wait[hidden]{display:none!important}
.ftv-wait{position:fixed;z-index:2147483640;bottom:11vh;left:50%;transform:translateX(-50%);background:rgba(14,17,26,.93);color:#fff;padding:1vw 2vw;border-radius:.7vw;font:600 1.45vw/1.35 Arial,sans-serif}
.lecteur.films-tv__theatre{position:fixed!important;z-index:2147483599!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;padding:0!important;margin:0!important;max-width:none!important;max-height:none!important;border-radius:0!important;background:#000!important}
.lecteur.films-tv__theatre:focus{outline:none!important}
.lecteur.films-tv__theatre .lecteur__film{position:absolute!important;display:block!important;box-sizing:border-box!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;top:0!important;left:0!important;margin:0!important;border:0!important}
.lecteur.films-tv__theatre .lecteur__dessus,.lecteur.films-tv__theatre .lecteur__image,.lecteur.films-tv__theatre .lecteur__jouer,.lecteur.films-tv__theatre .lecteur__attente,.lecteur.films-tv__theatre:after,.lecteur.films-tv__theatre:before{display:none!important}
`;
  var playerCss = controlsCss + `
html.films-tv-embed,html.films-tv-embed body{width:100%!important;height:100%!important;min-width:0!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#000!important}
html.films-tv-embed #player{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;transform:none!important;aspect-ratio:auto!important;background:#000!important}
html.films-tv-embed #player .jw-wrapper,html.films-tv-embed #player .jw-media{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important}
html.films-tv-embed #player video{position:absolute!important;top:0!important;left:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;transform:none!important;object-fit:contain!important}
`;

  function element(tag, attributes, label) {
    var node = document.createElement(tag);
    Object.keys(attributes || {}).forEach(function (name) {
      node.setAttribute(name, attributes[name]);
    });
    if (label) node.textContent = label;
    return node;
  }

  function button(label, action, attrs) {
    var node = element('button', attrs, label);
    node.type = 'button';
    if (action) node.addEventListener('click', action);
    return node;
  }

  function append(parent, children) {
    children.forEach(function (child) { parent.appendChild(child); });
    return parent;
  }

  function text(node) {
    return node ? node.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function focus(node) {
    if (!node || node.disabled) return;
    try { node.focus({preventScroll:true}); } catch (ignore) { node.focus(); }
    if (node.closest('.ftv')) return;
    try { node.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    catch (ignore) { node.scrollIntoView(false); }
  }

  function searchKey(value) {
    return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function movieAddress(value) {
    if (!value) return '';
    try {
      var url = new URL(value, location.href);
      if (url.origin === location.origin && /^\/[a-z0-9]+\/b\/ivdid\/\d+\/?$/i.test(url.pathname)) {
        return url.origin + url.pathname;
      }
    } catch (ignore) { /* An incomplete source link cannot open a film. */ }
    return '';
  }

  function box(cls, label, tag) { return element(tag || 'div', { class: cls }, label); }
  function all(root, selector) { return Array.prototype.slice.call(root.querySelectorAll(selector)); }
  function attr(node, name) { return node && node.getAttribute(name) || ''; }
  function numberId(value) { return /^\d{1,20}$/.test(String(value)) ? String(value) : ''; }
  function movieId(url) { return numberId(String(url).replace(/\/$/, '').split('/').pop()); }
  function clock(time) {
    var seconds = Math.max(0, Math.floor(time) || 0);
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return (seconds >= 3600 ? Math.floor(seconds / 3600) + ':' : '') + pad(Math.floor(seconds / 60) % 60) + ':' + pad(seconds % 60);
  }

  // Never send a page or a playback URL to an image proxy.
  function posterAddress(value, tmdbPath) {
    if (typeof value !== 'string') return '';
    value = value.trim().replace(/&amp;/g, '&');
    if (!value || value.length > 1500) return '';
    var file = /^(?:[a-z0-9_-]+)\.(?:jpe?g|png|webp)$/i;
    if (tmdbPath && value[0] === '/' && file.test(value.slice(1))) return 'https://image.tmdb.org/t/p/w342' + value;
    if (tmdbPath && /^[a-z0-9_-]{20,35}\.(?:jpe?g|png|webp)$/i.test(value)) return 'https://image.tmdb.org/t/p/w342/' + value;
    try {
      var url = new URL(value, location.href);
      if (url.username || url.password || !/^https?:$/.test(url.protocol) || url.port) return '';
      var tmdb = url.pathname.match(/^\/t\/p\/(?:original|[a-z0-9_-]+)\/([^/]+)$/i);
      if (tmdb && file.test(tmdb[1])) return 'https://image.tmdb.org/t/p/w342/' + tmdb[1];
      if (/^(?:(?:www|i)\.)?imgur\.com$/.test(url.hostname) && /^\/[a-z0-9]{5,10}(?:\.jpe?g|\.png)?$/i.test(url.pathname)) {
        url.hostname = 'i.imgur.com';
        if (url.pathname.indexOf('.') < 0) url.pathname += '.jpg';
      }
      if (/^(?:i\.imgur\.com|image\.tmdb\.org|i\.ibb\.co)$/.test(url.hostname)) url.protocol = 'https:';
      else if (url.origin !== location.origin) return '';
      if (url.protocol === 'https:' && /\.(?:jpe?g|png|webp|gif)$/i.test(url.pathname)) return url.href;
    } catch (ignore) {}
    return '';
  }

  function safeMovie(item) {
    item = item || {};
    return {
      title: String(item.title || '').trim().slice(0, 180),
      href: movieAddress(item.href),
      poster: posterAddress(item.poster, true),
      year: /^\d{4}$/.test(item.year) ? String(item.year) : '',
      id: numberId(item.id),
      genre: String(item.genre || '').trim().slice(0, 45),
      series: !!item.series
    };
  }

  function fromCards(root) {
    return all(root, 'a.c__titre[href]').map(function (title) {
      var card = title.closest('.c,.tp') || title.parentNode;
      var image = card.querySelector('.aff img');
      var facts = card.querySelectorAll('.note>span');
      return safeMovie({
        title: text(title), href: attr(title, 'href'), id: attr(card.querySelector('[data-film]'), 'data-film'),
        poster: attr(image, 'data-src') || attr(image, 'data-original') || attr(image, 'src'),
        year: text(facts[0]), genre: text(facts[1]), series: card.classList.contains('c--ep')
      });
    }).filter(function (m) { return m.title && m.href; });
  }

  function fromApi(movie) {
    var title = String(movie.title || '').trim();
    var year = title.match(/\s*\((\d{4})\)\s*$/);
    return safeMovie({
      title: year ? title.slice(0, year.index) : title, href: movie.link, id: movie.id,
      poster: movie.poster || movie.poster_path || movie.image, year: year ? year[1] : movie.year,
      genre: movie.cat, series: movie.episodes
    });
  }

  // Use only inert markup. Scripts, iframes and handlers never enter the live page.
  function fragment(html) {
    var t = document.createElement('template');
    t.innerHTML = html;
    return t.content;
  }

  function getMetadata(url, done) {
    var req = new XMLHttpRequest();
    req.open('GET', url, true);
    req.timeout = 7500;
    req.onload = function () { done(req.status === 200 ? req.responseText : ''); };
    req.onerror = req.ontimeout = function () { done(''); };
    req.send();
    return req;
  }

  // One entry per movie and episode. Persist no stream URLs or player credentials.
  function readProgress() {
    try {
      var saved = localStorage.getItem(progressKey);
      // Seed T4 from the local history until it has its own first save.
      var list = JSON.parse(saved === null ? localStorage.getItem('films-tv-progression-v2') : saved);
      return Array.isArray(list) ? list.slice(0,60).map(function (p) {
        var movie = safeMovie(p);
        if (!movie.href || !movie.title || !p || !validTimes(p.position, p.duration) || p.position < 5) return null;
        return Object.assign(movie, { episode: numberId(p.episode), position: p.position, duration: p.duration });
      }).filter(Boolean) : [];
    } catch (ignore) { return []; }
  }

  function validTimes(t, d) {
    return typeof t === 'number' && typeof d === 'number' && isFinite(t) && isFinite(d) && d > 0 && d < 86400 && t >= 0 && t <= d + 1;
  }

  function findProgress(list, movie, episode) {
    var id = movieId(movie.href);
    return list.find(function (p) { return id && movieId(p.href) === id && (episode == null || p.episode === episode); });
  }

  function recordProgress(movie, episode, position, duration, ended) {
    if (!movie.href || !movie.title || !validTimes(position, duration)) return;
    var list = readProgress();
    var current = findProgress(list, movie, episode);
    var complete = ended || duration - position < Math.min(30, duration * 0.02);
    if (!complete && position < 5) return;
    if (current) list.splice(list.indexOf(current), 1);
    if (!complete) list.unshift(Object.assign(safeMovie(movie), {
      episode: episode, position: Math.floor(position), duration: duration
    }));
    try { localStorage.setItem(progressKey, JSON.stringify(list.slice(0,60))); } catch (ignore) {}
  }

  function brand() {
    return append(box('ftv-brand'), [box('ftv-symbol', '', 'i'), box('ftv-word', 'Films', 'span'), box('ftv-tv', 'TV', 'span')]);
  }

  function eat(event) { event.preventDefault(); event.stopImmediatePropagation(); }
  function stopKey(event) { return event.keyCode === 413 || event.key === 'MediaStop'; }

  function queryString(params) {
    return Object.keys(params).map(function (name) {
      return encodeURIComponent(name) + '=' + encodeURIComponent(params[name]);
    }).join('&');
  }

  function filmApi(name, params) {
    params.folder = path[1];
    params.pr = 'ivdid';
    return base + '/' + name + '?' + queryString(params);
  }

  function mountStyles() {
    var style = element('style', { id: 'films-tv-styles' });
    style.textContent = css;
    document.head.appendChild(style);
  }

  function arrowName(event) {
    var byCode = { 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown' };
    var match = /^(?:Arrow)?(Left|Right|Up|Down)$/.exec(event.key) ||
      /^(?:Arrow)?(Left|Right|Up|Down)$/.exec(event.code) ||
      /^(?:Arrow)?(Left|Right|Up|Down)$/.exec(event.keyIdentifier);
    return byCode[event.keyCode || event.which] || (match ? 'Arrow' + match[1] : '');
  }

  function selectKey(event) {
    return (event.keyCode || event.which) === 13 || /^(Enter|Return|OK|Select)$/.test(event.key) ||
      /^(Enter|NumpadEnter)$/.test(event.code);
  }

  function redKey(event) { return event.keyCode === 403 || event.key === 'ColorF0Red'; }
  function greenKey(event) { return event.keyCode === 404 || event.key === 'ColorF1Green'; }
  function backKey(event) { return (event.keyCode || event.which) === 10009 || /^(Escape|GoBack|Back|BrowserBack)$/.test(event.key); }

  function transportAction(event) {
    var code = event.keyCode || event.which;
    var key = event.key;
    var direction = arrowName(event);
    if (direction === 'ArrowUp' || direction === 'ArrowDown') return 'info';
    if (code === 412 || key === 'MediaRewind' || direction === 'ArrowLeft') return 'rewind';
    if (code === 417 || key === 'MediaFastForward' || direction === 'ArrowRight') return 'forward';
    if (code === 415 || key === 'MediaPlay') return 'play';
    if (code === 19 || key === 'MediaPause') return 'pause';
    if (code === 10252 || key === 'MediaPlayPause' || selectKey(event)) return 'toggle';
    return '';
  }

  function nextControl(nodes, current, direction) {
    if (nodes.indexOf(current) < 0) return nodes[0];
    var horizontal = direction === 'ArrowLeft' || direction === 'ArrowRight';
    var forward = direction === 'ArrowRight' || direction === 'ArrowDown';
    var rect = current.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var closest = null;
    var best = Infinity;
    nodes.forEach(function (node) {
      if (node === current) return;
      var next = node.getBoundingClientRect();
      var dx = next.left + next.width / 2 - x;
      var dy = next.top + next.height / 2 - y;
      var advance = (horizontal ? dx : dy) * (forward ? 1 : -1);
      var lateral = Math.abs(horizontal ? dy : dx);
      var score = advance + lateral * 4;
      if (advance > 5 && score < best) { best = score; closest = node; }
    });
    return closest || current;
  }

  function remoteControls(container, firstControl, move, changed) {
    var selector = 'a[href],button:not(:disabled),input';
    var selected = null;

    function available(node) {
      return node && container.contains(node) && node.matches(selector) && node.getClientRects().length > 0;
    }

    function mark(node) {
      if (!available(node) || node === selected) return;
      if (selected) selected.classList.remove('films-tv__selected');
      selected = node;
      selected.classList.add('films-tv__selected');
      if (changed) changed(node);
    }

    function current() { return available(selected) ? selected : firstControl(); }

    function select(node) {
      if (!available(node)) return;
      mark(node);
      focus(node);
    }

    container.addEventListener('focusin', function (event) { mark(event.target); });

    function handle(event) {
      var control = current();
      if (!available(control) || event.isComposing) return;
      var direction = arrowName(event);
      if (direction) {
        if (document.activeElement === control && control.tagName === 'INPUT' &&
            (direction === 'ArrowLeft' || direction === 'ArrowRight')) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (move) { select(move(control, direction)); return; }
        var candidates = Array.prototype.filter.call(container.querySelectorAll(selector), available);
        select(nextControl(candidates, control, direction));
      } else if (selectKey(event) && control.tagName !== 'INPUT') {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!event.repeat) control.click();
      } else if (selectKey(event) && document.activeElement !== control) {
        event.preventDefault();
        event.stopImmediatePropagation();
        select(control);
      }
    }

    return { select: select, current: current, handle: handle };
  }

  // TV web engines sometimes stop delivering intersections after a long scroll.
  // Derive a small working set directly from the selected row and viewport.
  function posterWindow(panel, collect, recoverPage) {
    var mounted = [], frame = 0, selected = null, repairTimer = 0, repair = null;
    function detach(node) {
      clearTimeout(node._timeout);
      var image = node.querySelector('img');
      if (image) {
        image.onerror = image.onload = null;
        image.removeAttribute('src');
        image.remove();
      }
    }

    function recover(node) {
      recoverPage(node);
      if (node !== selected || node._triedPage || repairTimer || repair) return;
      repairTimer = setTimeout(function () {
        repairTimer = 0;
        if (node.querySelector('img') || selected !== node || !node._movie || !node._movie.href || mounted.indexOf(node) < 0) return;
        // A single, focused card only. No page requests for neighbours or fast scrolling.
        node._triedPage = true;
        repair = getMetadata(node._movie.href, function (html) {
          repair = null;
          if (!html || node.querySelector('img') || selected !== node || mounted.indexOf(node) < 0) return;
          var root = fragment(html);
          var url = posterAddress(attr(root.querySelector('.grande-affiche'), 'href') ||
            attr(root.querySelector('.grande-affiche img'), 'src') || attr(root.querySelector('meta[property="og:image"]'), 'content'), true);
          if (!url || url === node._movie.poster) return;
          node._movie.poster = url;
          node._failed = 0;
          mount(node);
        });
      }, 950);
    }

    function mount(node) {
      if (node.querySelector('img')) return;
      var src = node._movie.poster;
      if (!src || Date.now() - (node._failed || 0) < 15000) { recover(node); return; }
      var queue = [src];
      if (src.indexOf('https://image.tmdb.org/t/p/w342/') === 0) {
        queue.push(src.replace('/w342/', '/w185/'), src.replace('/w342/', '/w500/'));
      } else if (/^https:\/\/i\.imgur\.com\/[a-z0-9]+\.(?:jpg|jpeg|png)$/i.test(src)) {
        queue.push(src.replace(/(\.[^.]+)$/, 'm$1'));
      }
      function next() {
        detach(node);
        if (mounted.indexOf(node) < 0) return;
        if (!queue.length) {
          node._failed = Date.now();
          node._timeout = setTimeout(function () {
            if (node._retried || mounted.indexOf(node) < 0) return;
            node._retried = true;
            node._failed = 0;
            mount(node);
          }, 16000);
          recover(node);
          return;
        }
        var image = element('img', { alt: '', referrerpolicy: 'no-referrer' });
        image.onload = function () {
          if (!image.naturalWidth) { next(); return; }
          clearTimeout(node._timeout);
          image.className = 'ftv-loaded';
          node._failed = 0;
          node._retried = false;
        };
        image.onerror = next;
        node.appendChild(image);
        node._timeout = setTimeout(next, 8000);
        image.src = queue.shift();
      }
      next();
    }

    function paint() {
      frame = 0;
      var visible = panel.hidden ? [] : collect();
      var next = visible[0] || null;
      if (selected !== next) {
        clearTimeout(repairTimer);
        repairTimer = 0;
        if (repair) { repair.abort(); repair = null; }
        selected = next;
      }
      mounted.forEach(function (node) { if (visible.indexOf(node) < 0) detach(node); });
      mounted = visible;
      mounted.forEach(mount);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function retry() {
      mounted.forEach(function (node) { node._failed = 0; node._triedPage = false; });
      schedule();
    }

    window.addEventListener('resize', schedule);
    window.addEventListener('online', retry);
    panel.addEventListener('scroll', schedule, true);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) retry(); });
    return schedule;
  }

  function posterFor(movie) {
    var p = box('ftv-poster');
    p.setAttribute('aria-hidden', 'true');
    p._movie = movie;
    p.style.setProperty('--tone', colors[(Number(movieId(movie.href).slice(0,6)) + movie.title.length) % colors.length]);
    append(p, [box('ftv-orbit'), box('ftv-monogram', movie.title, 'span')]);
    return p;
  }

  function mountCatalogue(nativeGrid) {
    var initial = nativeGrid ? fromCards(nativeGrid) : [];
    var total = Number(attr(nativeGrid, 'data-total')) || 0;
    var state = { mode: '', requestId: 0 };
    var history = readProgress();
    var oldOverflow = document.body.style.overflow;
    var panel = element('div', { class: 'ftv', 'aria-label': 'Films TV' });
    var header = box('ftv-header');
    var nav = box('ftv-nav');
    var home = button('Accueil', function () { showHome(); });
    var featured = button('À l’affiche', function () { browse(); });
    var genresButton = button('Genres', showGenres);
    var find = button('Recherche', startSearch, { class: 'ftv-find' });
    var site = button('Site', function () {
      panel.hidden = true;
      switcher.hidden = false;
      document.body.style.overflow = oldOverflow;
      focus(reopen);
      schedule();
    }, { 'aria-label': 'Site d’origine', class: 'ftv-site' });
    var tabs = [home, featured, genresButton, find, site];
    var reopen = button('Revenir à Films TV', function () {
      switcher.hidden = true;
      panel.hidden = false;
      document.body.style.overflow = 'hidden';
      remote.select(remote.current());
      schedule();
    });
    var switcher = append(box('ftv-return'), [reopen]);
    switcher.hidden = true;
    append(header, [brand(), append(nav, tabs), box('ftv-version', 'T4 · 2.0.3')]);

    var eyebrow = box('ftv-kicker');
    var title = box('ftv-main-title', '', 'h1');
    var summary = box('ftv-summary', '', 'p');
    var art = box('ftv-art');
    var hero = append(box('ftv-hero'), [art, append(box('ftv-intro'), [eyebrow, title, summary])]);
    var shelves = box('ftv-shelves');
    var landing = append(box('ftv-home'), [hero, shelves]);
    var search = element('input', { type:'search', placeholder:'Titre du film', 'aria-label':'Titre du film', maxlength:'120', autocomplete:'off', enterkeyhint:'search' });
    var searchButton = button('Rechercher', null, { class:'ftv-primary' });
    searchButton.type = 'submit';
    var form = append(element('form', { class:'ftv-form', role:'search' }), [search, searchButton]);
    var heading = box('ftv-heading', '', 'h2');
    var selectionTitle = box('ftv-selection-title');
    var status = element('div', { class:'ftv-status', role:'status' });
    var grid = box('ftv-grid');
    var moreButton = button('Afficher plus', function () { loadMore(true); });
    var retryButton = button('Réessayer', function () { loadMore(true); });
    var pagination = append(box('ftv-pages'), [moreButton, retryButton]);
    var scroller = append(box('ftv-scroll'), [grid, pagination]);
    var library = append(box('ftv-library'), [form, append(box('ftv-rowhead'), [heading, selectionTitle, status]), scroller]);
    var genreGrid = box('ftv-genres');
    var genreScreen = append(box('ftv-picker'), [box('ftv-heading', 'Explorer par genre', 'h2'), genreGrid]);
    var tiles = genres.map(function (g, i) {
      var tile = button(g.title, function () { browse(g); }, { class:'ftv-tile' });
      tile.style.setProperty('--tone', g.color);
      tile.appendChild(box('ftv-tile-no', ('0' + (i + 1)).slice(-2), 'span'));
      genreGrid.appendChild(tile);
      return tile;
    });
    append(panel, [header, landing, library, genreScreen]);
    append(document.body, [panel, switcher]);
    document.body.style.overflow = 'hidden';

    var rows = [], shelfData = null, loadingHome = false, remembered = null;
    var activeTab, lastBody, lastGenre = 0, pendingIndex = -1;
    var descriptionTimer, descriptionRequest, currentMovie, synopsis = Object.create(null);
    var remote = remoteControls(panel, function () { return first() || activeTab; }, move, highlight);
    var schedule = posterWindow(panel, collectPosters, repairPage);

    function first() {
      if (state.mode === 'home') return rows[0] && rows[0].track.firstElementChild;
      if (state.mode === 'genres') return tiles[lastGenre];
      return grid.firstElementChild || (state.failed ? retryButton : state.mode === 'search' ? search : null);
    }

    function begin(mode, term, genre) {
      state.requestId++;
      if (state.xhr) state.xhr.abort();
      if (state.pageRequest) state.pageRequest.abort();
      clearTimeout(state.repairTimer);
      selectionTitle.textContent = '';
      pendingIndex = -1;
      lastBody = null;
      state = { mode:mode, term:term || '', genre:genre || null, requestId:state.requestId,
        checked:Object.create(null), films:[], total:0, offset:0, more:true, failed:false, busy:false, xhr:null };
      activeTab = mode === 'home' ? home : mode === 'search' ? find : (genre || mode === 'genres') ? genresButton : featured;
      tabs.forEach(function (b) { b.setAttribute('aria-current', b === activeTab ? 'page' : 'false'); });
      landing.hidden = mode !== 'home';
      library.hidden = mode === 'home' || mode === 'genres';
      form.hidden = mode !== 'search';
      genreScreen.hidden = mode !== 'genres';
      clearTimeout(descriptionTimer);
      if (descriptionRequest) descriptionRequest.abort();
      currentMovie = null;
      grid.textContent = '';
      scroller.scrollTop = 0;
      if (mode !== 'home') {
        shelves.textContent = '';
        rows = [];
        art.textContent = '';
      }
      schedule();
    }

    function spotlight(movie) {
      if (!movie || movie === currentMovie) return;
      clearTimeout(descriptionTimer);
      if (descriptionRequest) descriptionRequest.abort();
      currentMovie = movie;
      var p = findProgress(history, movie);
      eyebrow.textContent = [movie.series || (p && p.episode) ? 'Série' : 'Film', movie.year, movie.genre,
        p && (p.episode ? 'Ép. ' + p.episode + '  ·  ' : '') + clock(p.position)].filter(Boolean).join('   /   ');
      title.textContent = movie.title;
      title.classList.toggle('ftv-long', movie.title.length > 29);
      summary.textContent = synopsis[movie.id] || '';
      art.textContent = '';
      var image = element('img', { alt:'', referrerpolicy:'no-referrer' });
      var source = movie.poster;
      if (source) {
        image.onerror = function () { image.remove(); };
        image.src = source;
        art.appendChild(image);
      }
      descriptionTimer = setTimeout(function () {
        if (source && source.indexOf('https://image.tmdb.org/t/p/w342/') === 0) {
          var hd = element('img', { alt:'', referrerpolicy:'no-referrer' });
          hd.onload = function () { if (movie === currentMovie && image.parentNode) art.replaceChild(hd, image); };
          hd.src = source.replace('/w342/', '/w780/');
        }
        if (!movie.id || synopsis[movie.id] !== undefined) return;
        descriptionRequest = getMetadata(filmApi('api_synopsis.php', { id:movie.id }), function (body) {
          try { synopsis[movie.id] = String(JSON.parse(body).text || '').trim().slice(0,600); }
          catch (ignore) { return; }
          if (currentMovie === movie) summary.textContent = synopsis[movie.id];
        });
      }, 380);
    }

    function openMovie(movie, row) {
      try {
        sessionStorage.setItem(storageKey, JSON.stringify({
          mode:state.mode, term:state.term, genre:state.genre && state.genre.id, films:state.films,
          offset:state.offset, total:state.total, more:state.more, href:movie.href, time:Date.now(),
          row:row && row.name, movie:movie, home:state.mode === 'home' ? shelfData : null
        }));
      } catch (ignore) {}
      location.assign(movie.href);
    }

    function createCard(movie, row, index) {
      var card = element('a', { class:'ftv-card', href:movie.href, tabindex:'0', 'aria-label':movie.title });
      card._row = row;
      card._index = index;
      card._movie = movie;
      var poster = card._poster = posterFor(movie);
      var p = findProgress(history, movie);
      var sub = p ? (p.episode ? 'Ép. ' + p.episode + '  ·  ' : '') + clock(p.position) : movie.year;
      if (p) {
        var meter = box('ftv-meter');
        meter.style.width = Math.min(100, 100 * p.position / p.duration) + '%';
        poster.appendChild(append(box('ftv-baseline'), [meter]));
      }
      if (movie.series) poster.appendChild(box('ftv-tag', 'Série', 'span'));
      append(card, [poster, append(box('ftv-caption'), [box('ftv-name', movie.title, 'span'), box('ftv-year', sub, 'span')])]);
      card.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        eat(e); openMovie(movie, row);
      });
      return card;
    }

    function addRow(name, list, withMore) {
      if (!list.length) return;
      var count = box('ftv-count', '1 / ' + list.length);
      var head = append(box('ftv-rowhead'), [box('ftv-heading', name, 'h2'), count]);
      var track = box('ftv-track');
      var section = append(box('ftv-shelf'), [head, track]);
      var row = { name:name, number:rows.length, track:track, section:section, count:count, at:0, size:list.length };
      list.forEach(function (m, i) { track.appendChild(createCard(m, row, i)); });
      if (withMore) {
        var seeAll = button('Tout voir  ›', function () { browse(); }, { class:'ftv-seeall' });
        seeAll._row = row;
        seeAll._index = list.length;
        track.appendChild(seeAll);
      }
      rows.push(row);
      shelves.appendChild(section);
    }

    function extraRows() {
      if (state.mode !== 'home') return;
      (shelfData || []).forEach(function (row) { addRow(row.name, row.films); });
      schedule();
    }

    function showHome(saved) {
      begin('home');
      rows = [];
      shelves.textContent = '';
      shelves.scrollTop = 0;
      var recent = history.filter(function (p) { return findProgress(history, p) === p; }).slice(0, 15);
      addRow('Reprendre la lecture', recent);
      addRow('À l’affiche', initial, true);
      if (saved && Array.isArray(saved.home)) {
        shelfData = saved.home.slice(0, 4).filter(function (r) { return r && Array.isArray(r.films); }).map(function (r) {
          return { name:String(r.name).slice(0,60), films:r.films.slice(0,25).map(safeMovie).filter(function (m) { return m.href && m.title; }) };
        });
      }
      if (shelfData) extraRows();
      if (!rows.length) { browse(null, true); return; }
      var target = saved || remembered;
      var row = target && rows.find(function (r) { return r.name === target.row; });
      var restoreCard = row && all(row.track, 'a').find(function (a) { return a.href === target.href; });
      remote.select(restoreCard || first());
      if (!shelfData && !loadingHome) {
        loadingHome = true;
        getMetadata(homeUrl, function (html) {
          loadingHome = false;
          if (!html) return;
          var result = [];
          all(fragment(html), '.rg').forEach(function (section) {
            var name = text(section.querySelector('.rg__titre'));
            if (!/^(derniers ajouts|films en tendance|animation|docs & spectacles)$/i.test(name)) return;
            var films = fromCards(section).slice(0,25);
            if (films.length) result.push({ name:name, films:films });
          });
          if (result.length) { shelfData = result; extraRows(); }
        });
      }
    }

    function columns(host) {
      var items = host.children;
      if (items.length < 2) return 1;
      var n = 1, top = items[0].offsetTop;
      while (n < Math.min(items.length, 10) && items[n].offsetTop === top) n++;
      return n;
    }

    function move(control, direction) {
      var horizontal = direction === 'ArrowLeft' || direction === 'ArrowRight';
      var step = direction === 'ArrowLeft' || direction === 'ArrowUp' ? -1 : 1;
      var i = tabs.indexOf(control);
      if (i !== -1) {
        if (horizontal) return tabs[i + step] || control;
        return step < 0 ? control : lastBody && panel.contains(lastBody) ? lastBody : first() || control;
      }
      var row = control._row;
      if (row) {
        if (horizontal) return row.track.children[control._index + step] || control;
        var other = rows[row.number + step];
        return other ? other.track.children[other.at] : step < 0 ? home : control;
      }
      if (state.mode === 'genres') {
        var n = columns(genreGrid);
        i = tiles.indexOf(control);
        if (horizontal && (i % n + step < 0 || i % n + step >= n)) return control;
        return tiles[i + step * (horizontal ? 1 : n)] || (step < 0 ? genresButton : control);
      }
      if (control === search || control === searchButton) {
        if (horizontal) return step > 0 ? searchButton : search;
        return step < 0 ? find : grid.firstElementChild || (state.failed ? retryButton : searchButton);
      }
      if (control === moreButton || control === retryButton) {
        return !horizontal && step < 0 ? grid.lastElementChild || (form.hidden ? activeTab : searchButton) : control;
      }
      var cols = columns(grid);
      i = control._index;
      var col = i % cols;
      if (horizontal && (col + step < 0 || col + step >= cols)) return control;
      if (!horizontal && step < 0) return grid.children[i - cols] || (form.hidden ? activeTab : searchButton);
      var target = i + (horizontal ? step : cols);
      if (grid.children[target]) return grid.children[target];
      if (state.failed) return retryButton;
      if (state.more) {
        // A 20-title page ends mid-row. Preserve the exact destination
        // when Down or Right outruns the next network request.
        pendingIndex = target;
        if (!state.busy) loadMore();
      } else if (!horizontal && i - col + cols < grid.children.length) return grid.lastElementChild;
      return control;
    }

    function reveal(node) {
      var row = node._row;
      if (row) {
        var track = row.track;
        shelves.scrollTop += Math.round(row.section.getBoundingClientRect().top - shelves.getBoundingClientRect().top);
        var rect = node.getBoundingClientRect(), area = track.getBoundingClientRect();
        var margin = window.innerWidth * 0.045;
        if (rect.left < area.left + margin - 2) track.scrollLeft += rect.left - area.left - margin;
        else if (rect.right > area.right - margin + 2) track.scrollLeft += rect.right - area.right + margin;
      } else if (scroller.contains(node)) {
        var bounds = scroller.getBoundingClientRect(), target = node.getBoundingClientRect();
        if (node._movie && node._index < columns(grid)) scroller.scrollTop = 0;
        else if (target.top < bounds.top + 10) scroller.scrollTop += target.top - bounds.top - 12;
        else if (target.bottom > bounds.bottom - 12) scroller.scrollTop += target.bottom - bounds.bottom + 14;
      }
      schedule();
    }

    function highlight(node) {
      pendingIndex = -1;
      if (tabs.indexOf(node) >= 0) return;
      lastBody = node;
      if (node._row) {
        var r = node._row;
        r.at = node._index;
        r.count.textContent = node._movie ? (r.at + 1) + ' / ' + r.size : 'Tout voir';
        if (node._movie) {
          remembered = { row:r.name, href:node.href };
          spotlight(node._movie);
        }
      } else if (state.mode === 'genres') lastGenre = tiles.indexOf(node);
      else if (node._movie) selectionTitle.textContent = node._movie.title;
      reveal(node);
      if (grid.contains(node) && state.more && !state.failed && !state.busy && node._index >= state.films.length - columns(grid) * 2) loadMore();
    }

    function collectPosters() {
      var visible = [];
      function add(card) {
        if (card && card._poster && visible.indexOf(card._poster) === -1 && visible.length < 24) visible.push(card._poster);
      }
      add(lastBody);
      if (state.mode === 'home') {
        var view = shelves.getBoundingClientRect();
        rows.forEach(function (r) {
          var section = r.section.getBoundingClientRect();
          if (section.bottom < view.top - 2 || section.top > view.bottom + 72) return;
          var nodes = r.track.children;
          for (var i = 0; i < nodes.length; i++) {
            var rect = nodes[i].getBoundingClientRect();
            if (rect.right >= -rect.width && rect.left < window.innerWidth + rect.width) add(nodes[i]);
          }
        });
      } else if (!library.hidden && grid.children.length) {
        var cells = grid.children, cols = columns(grid);
        var stride = cells[cols] ? cells[cols].offsetTop - cells[0].offsetTop : cells[0].offsetHeight;
        if (stride <= 0) return visible;
        var start = Math.max(0, Math.floor((scroller.scrollTop - 12) / stride));
        var end = Math.ceil((scroller.scrollTop + scroller.clientHeight) / stride);
        var j;
        for (j = start * cols; j < Math.min(cells.length, (end + 1) * cols); j++) add(cells[j]);
        for (j = Math.max(0,start - 1) * cols; j < start * cols; j++) add(cells[j]);
      }
      return visible;
    }
    // When multiple addresses are absent, consult the site's corresponding
    // catalogue page once. Match by link, never by a position that may have moved.
    function repairPage(poster) {
      if (!grid.contains(poster) || state.mode === 'search' || state.pageRequest || state.repairTimer) return;
      var page = Math.floor(poster.parentNode._index / batch);
      if (state.checked[page]) return;
      state.repairTimer = setTimeout(function () {
        state.repairTimer = 0;
        var start = page * batch;
        var cards = Array.prototype.slice.call(grid.children, start, start + batch);
        var missing = cards.filter(function (c) { return !c._movie.poster || c._poster._failed; });
        if (missing.length < 2 || !missing.some(function (c) {
          var bounds = c.getBoundingClientRect();
          return bounds.bottom > 0 && bounds.top < window.innerHeight;
        })) return;
        state.checked[page] = true;
        var id = state.genre ? state.genre.id : 29;
        state.pageRequest = getMetadata(base + '/c/ivdid/' + id + '/' + page, function (html) {
          state.pageRequest = null;
          if (!html) return;
          var native = fragment(html).querySelector('.gr[data-suite="genre"][data-genre="' + id + '"]');
          if (!native) return;
          var alternatives = fromCards(native);
          missing.forEach(function (c) {
            var match = alternatives.find(function (m) { return m.href === c.href; });
            if (match && match.poster && match.poster !== c._movie.poster && !c._poster.querySelector('img')) {
              c._movie.poster = match.poster;
              c._poster._failed = 0;
            }
          });
          schedule();
        });
      }, 500);
    }

    function request(method, url, body, requestId, onResult, onError) {
      var xhr = new XMLHttpRequest();
      state.xhr = xhr;
      xhr.open(method, url, true);
      xhr.timeout = 12000;
      if (body) xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
      function current() { return requestId === state.requestId; }
      xhr.onload = function () {
        if (!current()) return;
        if (xhr.status >= 200 && xhr.status < 300) onResult(xhr.responseText);
        else onError();
      };
      xhr.onerror = xhr.ontimeout = function () { if (current()) onError(); };
      xhr.send(body || null);
    }

    function loadMore(focusAfterLoad) {
      if (state.busy || !state.more) return;
      var requestId = ++state.requestId;
      var before = state.films.length;
      var searching = state.mode === 'search';
      var activated = remote.current();
      var oldSelection = panel.querySelector('.films-tv__selected');
      var params = { offset: state.offset, limit: batch };
      if (searching) params.searchword = state.term;
      else params.catid = state.genre ? state.genre.id : 29;
      state.busy = true;
      state.failed = false;
      updateStatus();

      function finish(items, advanced, more, expected) {
        state.busy = false;
        state.xhr = null;
        state.offset += advanced;
        state.more = more;
        if (expected > 0) state.total = expected;
        addMovies(items);
        if (advanced > 0 && state.films.length === before) state.more = false;
        if (state.openHome && state.films.length) {
          initial = state.films.slice();
          total = state.total;
          showHome();
          return;
        }
        updateStatus();
        var wanted = pendingIndex;
        pendingIndex = -1;
        if (wanted >= 0 && state.films.length > before) {
          remote.select(grid.children[Math.min(wanted, state.films.length - 1)]);
        } else if (focusAfterLoad && (remote.current() === activated || panel.querySelector('.films-tv__selected') === oldSelection)) {
          remote.select(grid.children[before] || grid.lastElementChild || (searching ? search : activeTab));
        }
      }

      function fail() {
        state.busy = false;
        state.failed = true;
        state.xhr = null;
        updateStatus();
        if ((focusAfterLoad && panel.querySelector('.films-tv__selected') === oldSelection) || pendingIndex >= 0) remote.select(retryButton);
        pendingIndex = -1;
      }

      function useNativeResults() {
        if (!searching || state.offset) { fail(); return; }
        request('POST', homeUrl, queryString({ searchword: state.term }), requestId, function (markup) {
          var template = fragment(markup);
          var result = template.querySelector('.pg__nom');
          if (!result || searchKey(text(result)).indexOf('resultat') < 0) { fail(); return; }
          var cards = fromCards(template);
          var totalGrid = template.querySelector('.gr[data-suite="recherche"]');
          var expected = Number(totalGrid && totalGrid.getAttribute('data-total')) || 0;
          if (!totalGrid) {
            var matches = cards.filter(function (movie) { return searchKey(movie.title).indexOf(searchKey(state.term)) >= 0; });
            cards = matches;
          }
          var offset = Number(totalGrid && totalGrid.getAttribute('data-depuis')) || cards.length;
          finish(cards, offset, expected > offset, expected);
        }, fail);
      }

      request('GET', filmApi(searching ? 'api_search.php' : 'api_category.php', params), '', requestId, function (body) {
        var payload;
        try { payload = JSON.parse(body); } catch (ignore) { useNativeResults(); return; }
        if (!payload || !Array.isArray(payload.films)) { useNativeResults(); return; }
        var films = payload.films;
        if (searching && state.offset === 0 && films.length === 0) { useNativeResults(); return; }
        var expected = typeof payload.total === 'number' ? payload.total : state.total;
        var more = typeof payload.hasMore === 'boolean' ? payload.hasMore : (expected ? state.offset + films.length < expected : films.length === batch);
        finish(films.filter(Boolean).map(fromApi), films.length, more && films.length > 0, expected);
      }, useNativeResults);
    }

    function addMovies(items) {
      var index = Object.create(null);
      var cards = document.createDocumentFragment();
      state.films.forEach(function (movie) { index[movie.href] = true; });
      items.forEach(function (movie) {
        if (!movie.title || !movie.href || index[movie.href]) return;
        index[movie.href] = true;
        cards.appendChild(createCard(movie, null, state.films.length));
        state.films.push(movie);
      });
      grid.appendChild(cards);
      schedule();
    }

    function updateStatus() {
      var count = state.films.length;
      var label = count + (state.total > count ? ' / ' + state.total : '') + (count === 1 ? ' titre' : ' titres');
      if (!count) label = 'Aucun résultat';
      if (state.busy) label = 'Chargement…';
      if (state.failed) label = 'Chargement impossible';
      status.textContent = label;
      moreButton.hidden = !state.more || state.busy || state.failed;
      retryButton.hidden = !state.failed;
      pagination.hidden = moreButton.hidden && retryButton.hidden;
    }

    function browse(genre, openHome) {
      begin(genre ? 'genre' : 'featured', '', genre);
      state.openHome = openHome;
      heading.textContent = genre ? genre.title : 'À l’affiche';
      if (!genre) {
        addMovies(initial);
        state.total = total;
        state.offset = Number(attr(nativeGrid, 'data-depuis')) || initial.length;
        state.more = !total || state.offset < total;
      }
      if (!state.films.length) { remote.select(activeTab); state.offset = 0; state.more = true; loadMore(true); }
      else { updateStatus(); remote.select(first()); }
    }

    function showGenres() {
      begin('genres');
      remote.select(tiles[lastGenre]);
    }

    function startSearch() {
      begin('search');
      heading.textContent = 'Rechercher un titre';
      status.textContent = '';
      pagination.hidden = true;
      remote.select(search);
    }

    function submitSearch() {
      var term = search.value.trim().slice(0,120);
      if (!term) { startSearch(); return; }
      search.blur();
      begin('search', term);
      heading.textContent = 'Résultats pour « ' + term + ' »';
      remote.select(searchButton);
      loadMore(true);
    }

    function restore() {
      try {
        var saved = JSON.parse(sessionStorage.getItem(storageKey));
        sessionStorage.removeItem(storageKey);
        if (!saved || Date.now() - saved.time > 7200000 || !Array.isArray(saved.films)) return false;
        if (saved.mode === 'home') { showHome(saved); return true; }
        var g = saved.mode === 'genre' && genres.find(function (genre) { return genre.id === saved.genre; });
        if (g) lastGenre = genres.indexOf(g);
        var term = saved.mode === 'search' ? String(saved.term || '').slice(0,120) : '';
        begin(g ? 'genre' : term ? 'search' : 'featured', term, g);
        search.value = term;
        heading.textContent = g ? g.title : term ? 'Résultats pour « ' + term + ' »' : 'À l’affiche';
        state.total = Math.max(0, Number(saved.total) || 0);
        state.offset = Math.max(0, Number(saved.offset) || 0);
        state.more = saved.more === true;
        addMovies(saved.films.map(safeMovie));
        if (!state.films.length) return false;
        updateStatus();
        remote.select(all(grid, 'a').find(function (card) { return card.href === saved.href; }) || first());
        return true;
      } catch (ignore) { return false; }
    }

    form.addEventListener('submit', function (e) { eat(e); submitSearch(); });
    window.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (redKey(e) || (panel.hidden && document.activeElement === reopen && selectKey(e))) {
        eat(e);
        if (e.repeat) return;
        if (panel.hidden) reopen.click();
        else { remembered = null; showHome(); }
        return;
      }
      if (panel.hidden) return;
      if (document.activeElement === search) {
        if (selectKey(e) && !search.value.trim()) return;
        if (selectKey(e) || e.keyCode === 65376) { eat(e); if (!e.repeat) submitSearch(); return; }
        if (backKey(e) || e.keyCode === 65385) { eat(e); remote.select(searchButton); return; }
      }
      if (backKey(e)) {
        if (state.mode === 'home' && remote.current() === home) return;
        eat(e);
        if (e.repeat) return;
        if (state.mode === 'genre') showGenres();
        else if (state.mode !== 'home') showHome();
        else remote.select(home);
        return;
      }
      remote.handle(e);
    }, true);

    function refocus() {
      if (panel.hidden) return;
      var node = remote.current();
      if (node) { remote.select(node); reveal(node); }
    }
    window.addEventListener('resize', refocus);
    window.addEventListener('pageshow', refocus);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refocus(); });
    if (!restore()) showHome();
    requestAnimationFrame(refocus);

    // Some first loads replace the contents of the body after the initial
    // render. Keep the same controls, listeners and selected title.
    var style = document.getElementById('films-tv-styles');
    if (window.MutationObserver) {
      var guard = new MutationObserver(function () {
        if (!document.body || !document.head) return;
        if (!document.head.contains(style)) document.head.appendChild(style);
        if (!document.body.contains(panel) || !document.body.contains(switcher)) {
          append(document.body, [panel, switcher]);
          if (!panel.hidden) document.body.style.overflow = 'hidden';
          guard.observe(document.body, { childList:true });
          refocus();
        }
      });
      guard.observe(document.documentElement, { childList:true });
      guard.observe(document.head, { childList:true });
      guard.observe(document.body, { childList:true });
      setTimeout(function () { guard.disconnect(); }, 12000);
    }
  }

  function postPlayback(target, origin, action, channel, data) {
    target.postMessage({ type:playbackMessage, action:action, channel:channel, data:data }, origin);
  }

  // This adapter only controls the player already on the page. It never reads a media URL.
  function mediaSession(container, resume, save, refreshPlayer) {
    var hud = element('div', { class:'ftv-hud', role:'status', hidden:'' });
    var caption = box('ftv-command'), time = box('ftv-elapsed'), fill = box('ftv-fill');
    append(hud, [append(box('ftv-legend'), [caption, time]), append(box('ftv-line'), [fill])]);
    container.appendChild(hud);
    var hideTimer, timer, closed = false, started = false, lastSaved = -1, lastState = '';
    var target = resume && validTimes(resume.position, resume.duration) ? resume.position : 0;
    var attempts = 0, lastTry = 0, lastSeek = 0;

    var opening = Date.now(), lastStart = 0, startCount = 0, playId = 0;
    var pausedByUser = false, needsInput = false, hintShown = false, waiting = false;
    var refreshed = !!(resume && resume.refreshed);
    var refreshAfter = 0, observed = null, playerCode = '';

    // Keep only the numeric player code. Error messages may contain private URLs.
    function onPlayerError(event) {
      if (closed || started || !event) return;
      var code = String(event.code || '');
      if (/^[0-9]{1,6}$/.test(code)) playerCode = code;
      if (hintShown && !pausedByUser) showProblem(snapshot());
    }

    function observeErrors(api) {
      if (observed || typeof api.on !== 'function' || typeof api.off !== 'function') return;
      observed = api;
      try {
        api.on('error', onPlayerError);
        api.on('setupError', onPlayerError);
      } catch (ignore) {}
    }

    function snapshot() {
      // JW owns its internal <video>, which can still be empty while idle.
      // Its play() command must work even before the timeline is available.
      if (typeof window.jwplayer === 'function') {
        try {
          var jw = window.jwplayer('player');
          if (jw) observeErrors(jw);
          var state = jw.getState();
          if (state && typeof jw.play === 'function') {
            var d = NaN, t = NaN;
            try { d = jw.getDuration(); } catch (ignore) {}
            try { t = jw.getPosition(); } catch (ignore) {}
            return { api:jw, jw:true, state:state, position:t, duration:d,
              seek:typeof jw.seek === 'function' ? function (n) { jw.seek(n); } : null };
          }
        } catch (ignore) {}
      }
      var v = container.querySelector('#player video') || container.querySelector('video');
      if (!v || (!v.error && !v.readyState && !v.hasAttribute('src') && !v.querySelector('source') && !v.srcObject)) return null;
      if (!v.readyState && v.closest('.jwplayer,.jw-media')) return null;
      return {
        api:v, state:v.error ? 'error' : v.ended ? 'complete' : v.paused ? 'paused' : v.readyState < 2 ? 'buffering' : 'playing',
        position:v.currentTime, duration:v.duration, seeking:v.seeking,
        seek:function (n) { v.currentTime = n; }
      };
    }

    function draw(s) {
      var ok = s && validTimes(s.position, s.duration);
      time.textContent = ok ? clock(s.position) + '  /  ' + clock(s.duration) : '';
      fill.style.width = (ok ? Math.min(100, 100 * s.position / s.duration) : 0) + '%';
    }

    function show(message, delay) {
      if (closed) return;
      clearTimeout(hideTimer);
      waiting = false;
      caption.textContent = message;
      draw(snapshot());
      hud.hidden = false;
      hideTimer = setTimeout(function () { hud.hidden = true; }, delay || 2450);
    }

    function showWaiting(message) {
      show(message, 6000);
      waiting = true;
    }

    function showProblem(s) {
      var video = container.querySelector('#player video') || container.querySelector('video');
      var code = video && video.error && video.error.code;
      var reason = ['','Lecture interrompue (1)','Erreur réseau (2)','Décodage impossible (3)','Source ou format non pris en charge (4)'][code];
      if (playerCode) reason = 'Erreur du lecteur JW ' + playerCode;
      if (!reason) reason = !s ? 'Lecteur non prêt' : s.state === 'error' ? 'Erreur du lecteur' :
        refreshed ? 'Lecture toujours bloquée' : 'Chargement en attente';
      showWaiting(reason + ' · OK pour réessayer · Retour pour quitter');
      clearTimeout(hideTimer);
    }

    function play(s, manual) {
      var id = ++playId;
      pausedByUser = needsInput = false;
      startCount++;
      lastStart = Date.now();
      function rejected(error) {
        if (closed || id !== playId || pausedByUser) return;
        if (playerCode || (error && error.name === 'NotSupportedError') || (!s.jw && s.api.error)) {
          hintShown = true;
          showProblem(snapshot());
          return;
        }
        needsInput = true;
        showWaiting('Appuie sur OK pour lancer la lecture');
      }
      try {
        // A fresh player is a last resort after an explicit OK on a stalled start.
        if (manual && !started && lastStart - opening >= 8000) {
          hintShown = false;
          opening = lastStart;
          playerCode = '';
          if (!refreshed && refreshPlayer && !refreshAfter) refreshAfter = lastStart + 6500;
          try {
            if (s.jw && s.state === 'buffering' && typeof s.api.stop === 'function') s.api.stop();
            if (!s.jw && (s.state === 'error' || s.state === 'buffering')) s.api.load();
          } catch (ignore) {}
        }
        var result = s.api.play();
        if (result && typeof result.then === 'function') result.then(function () {}, rejected);
        if (manual) showWaiting('Démarrage…');
      } catch (error) { rejected(error); }
    }

    function checkStart(s) {
      if (s && s.state === 'playing') {
        started = true;
        refreshAfter = 0;
        if (waiting) {
          clearTimeout(hideTimer);
          hud.hidden = true;
          waiting = false;
        }
        return;
      }
      if (started || pausedByUser) return;
      if (refreshAfter && Date.now() >= refreshAfter) {
        refreshAfter = 0;
        if (!needsInput && !document.hidden && (!s || !(s.position > 0))) {
          refreshed = true;
          showWaiting('Réouverture du lecteur…');
          refreshPlayer();
          return;
        }
      }
      var elapsed = Date.now() - opening;
      var idle = s && (s.state === 'paused' || s.state === 'idle');
      if (idle && !needsInput && startCount < 2 && Date.now() - lastStart >= 1800) play(s, false);
      if (!hintShown && elapsed >= 8000) {
        hintShown = true;
        showProblem(s);
      }
    }

    function flush(force) {
      if (closed) return;
      var s = snapshot();
      if (!started || !s || (s.seeking && !force) || !validTimes(s.position, s.duration) || target) return;
      if (force || Math.abs(s.position - lastSaved) >= 5 || s.state !== lastState) {
        save({ position:s.position, duration:s.duration, ended:s.state === 'complete' });
        lastSaved = s.position;
        lastState = s.state;
      }
    }

    function tick() {
      var s = snapshot();
      if (closed) return;
      checkStart(s);
      if (!s) return;
      if (!hud.hidden) draw(s);
      // A seek during initial buffering can leave the TV on a black screen.
      if (!started || s.state !== 'playing') { flush(false); return; }
      if (target && s.position <= 0) return;
      if (resume && resume.restart && validTimes(s.position, s.duration) && !s.seeking) {
        try {
          if (s.position > 2 && s.seek) s.seek(0);
          resume.restart = false;
        } catch (ignore) {}
      }
      if (target && s.seek && validTimes(s.position, s.duration) && !s.seeking) {
        if (Math.abs(s.duration - resume.duration) > Math.max(5, resume.duration * 0.02) || target >= s.duration) {
          // A trailer or a different cut must not consume the saved timestamp.
          return;
        }
        if (Math.abs(s.position - target) < 3) {
          show('Reprise à ' + clock(target));
          target = 0;
        } else if (Date.now() - lastTry > 1400) {
          if (attempts >= 3) {
            if (attempts === 3) { attempts++; show('Reprise indisponible sur ce lecteur'); }
            return;
          }
          lastTry = Date.now();
          attempts++;
          try { s.seek(target); } catch (ignore) {}
          return;
        }
      }
      flush(false);
    }

    function command(action, repeated) {
      var s = snapshot();
      if (closed) return false;
      if (action === 'info' && !started && !pausedByUser && Date.now() - opening >= 8000) {
        showProblem(s);
        return true;
      }
      if (!s) {
        if (!refreshed && refreshPlayer && hintShown && (action === 'toggle' || action === 'play')) {
          refreshed = true;
          refreshPlayer();
          return true;
        }
        return false;
      }
      var playing = s.state === 'playing';
      if (playing) started = true;
      try {
        if (action === 'info') {
          show(playing ? 'Lecture' : s.state === 'paused' ? 'Pause' : 'Chargement…');
        } else if (action === 'rewind' || action === 'forward') {
          if (!started || !s.seek || !validTimes(s.position, s.duration)) { show('Lecture en préparation'); return true; }
          if (repeated && Date.now() - lastSeek < 190) return true;
          lastSeek = Date.now();
          target = 0;
          var seconds = (action === 'forward' ? 1 : -1) * (repeated ? 30 : 10);
          s.seek(Math.max(0, Math.min(s.duration - 0.2, s.position + seconds)));
          show((seconds < 0 ? '−' : '+') + Math.abs(seconds) + ' s');
        } else {
          var pause = action === 'pause' || (action === 'toggle' && playing);
          if (pause) {
            playId++;
            refreshAfter = 0;
            pausedByUser = true;
            s.api.pause();
            show('Pause');
          } else play(s, true);
        }
        flush(true);
        return true;
      } catch (ignore) { show('Commande indisponible'); return false; }
    }

    function onHide() { if (document.hidden) { refreshAfter = 0; flush(true); } }
    function onExit() { flush(true); }
    function close() {
      if (closed) return;
      clearInterval(timer);
      clearTimeout(hideTimer);
      if (observed) {
        try {
          observed.off('error', onPlayerError);
          observed.off('setupError', onPlayerError);
        } catch (ignore) {}
      }
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onExit);
      var s = snapshot();
      try { if (s) s.api.pause(); } catch (ignore) {}
      flush(true);
      closed = true;
      hud.remove();
    }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onExit);
    timer = setInterval(tick, 500);
    tick();
    return { command:command, close:close };
  }

  function exitNativeFullscreen() {
    var full = document.fullscreenElement || document.webkitFullscreenElement || document.webkitCurrentFullScreenElement;
    var exit = document.exitFullscreen || document.webkitExitFullscreen || document.webkitCancelFullScreen;
    if (!full || !exit) return;
    try { return exit.call(document); } catch (ignore) { /* Legacy fullscreen can already have exited. */ }
  }

  // TizenBrew loads the module in each frame's own document.
  function mountEmbeddedPlayer() {
    var root = document.documentElement;
    if (!root) {
      var waitForRoot = new MutationObserver(function () {
        if (!document.documentElement) return;
        waitForRoot.disconnect();
        mountEmbeddedPlayer();
      });
      waitForRoot.observe(document, { childList: true });
      return;
    }
    var parentOrigin = location.ancestorOrigins && location.ancestorOrigins[0];
    if ((parentOrigin && !catalogueOrigin.test(parentOrigin)) || root.hasAttribute('data-films-tv-embedded')) return;
    root.setAttribute('data-films-tv-embedded', '');

    var open = false;
    var channel = 0;
    var waitingForPlayer;
    var backPendingRelease = false;
    var media, resume;

    function syncDisplay() {
      if (!document.head || !document.body || !document.documentElement) return;
      if (open && !document.getElementById('films-tv-embed-styles')) {
        var style = element('style', { id:'films-tv-embed-styles' });
        style.textContent = playerCss;
        document.head.appendChild(style);
      }
      document.documentElement.classList.toggle('films-tv-embed', open);
    }

    function playAction(action, repeated) {
      return media && media.command(action, repeated);
    }

    function stopWaitingForPlayer() {
      if (!waitingForPlayer) return;
      waitingForPlayer.disconnect();
      waitingForPlayer = null;
    }

    function notifyOpened() {
      if (!open || !document.body || !document.querySelector('#player, .jwplayer, video')) return false;
      stopWaitingForPlayer();
      syncDisplay();
      if (!media) media = mediaSession(document.body, resume, function (progress) {
        postPlayback(window.parent, parentOrigin, 'progress', channel, progress);
      }, function () {
        if (open) postPlayback(window.parent, parentOrigin, 'refresh', channel);
      });
      postPlayback(window.parent, parentOrigin, 'opened', channel);
      return true;
    }

    window.addEventListener('message', function (event) {
      var message = event.data;
      if (event.source !== window.parent || !catalogueOrigin.test(event.origin) || !message || message.type !== playbackMessage) return;
      if (message.action === 'connect') {
        if (!Number.isSafeInteger(message.channel) || message.channel < 1) return;
        parentOrigin = event.origin;
        channel = message.channel;
        postPlayback(window.parent, parentOrigin, 'ready', channel);
        return;
      }
      if (!channel || event.origin !== parentOrigin || message.channel !== channel) return;

      if (message.action === 'open') {
        resume = message.data;
        open = true;
        syncDisplay();
        if (!notifyOpened() && !waitingForPlayer) {
          waitingForPlayer = new MutationObserver(notifyOpened);
          waitingForPlayer.observe(root, { childList: true, subtree: true });
        }
      } else if (message.action === 'close') {
        open = false;
        stopWaitingForPlayer();
        if (media) media.close();
        media = null;
        syncDisplay();
        var result = exitNativeFullscreen();
        var closed = function () { postPlayback(window.parent, event.origin, 'closed', message.channel); };
        if (result && result.then) result.then(closed, closed);
        else requestAnimationFrame(closed);
      } else if (open && /^(toggle|pause|play|rewind|forward|info)$/.test(message.action)) {
        playAction(message.action, message.data === true);
      }
    });

    window.addEventListener('keydown', function (event) {
      if (event.isComposing || !parentOrigin) return;
      var back = backKey(event) || stopKey(event);
      if (!open && !(back && backPendingRelease)) return;
      if (back) {
        if (open && !event.repeat) postPlayback(window.parent, parentOrigin, 'back', channel);
        backPendingRelease = true;
      } else if (redKey(event) || greenKey(event)) {
        if (!event.repeat) postPlayback(window.parent, parentOrigin, redKey(event) ? 'catalogue' : 'back', channel);
      } else {
        var action = transportAction(event);
        if (!action) return;
        var repeatToggle = event.repeat && action !== 'rewind' && action !== 'forward';
        if (!repeatToggle && !playAction(action, event.repeat)) return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);

    window.addEventListener('keyup', function (event) {
      if (!backKey(event) || (!open && !backPendingRelease)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      backPendingRelease = false;
    }, true);

    document.addEventListener('DOMContentLoaded', syncDisplay);
    if (parentOrigin) postPlayback(window.parent, parentOrigin, 'available', 0);
  }

  function mountPlayerControls() {
    var toolbar = element('div', { class:'ftv-detail', 'aria-label':'Fiche du film' });
    var status = element('p', { class:'ftv-notice', role:'status', hidden:'' });
    var episodeSelector = '[data-serie] button[data-episode]:not(:disabled)';
    var episodeMenu, episodeList, episodeStatus;
    var viewing = null, playbackChannel = 0, backBlockedUntil = 0;
    var saved = null;
    try {
      backBlockedUntil = Number(sessionStorage.getItem(playbackExitKey)) || 0;
      sessionStorage.removeItem(playbackExitKey);
      saved = JSON.parse(sessionStorage.getItem(storageKey));
    } catch (ignore) {}
    var movie = safeMovie(saved && saved.href === movieAddress(location.href) ? saved.movie : null);
    movie.href = movieAddress(location.href);
    var history = readProgress();
    var preferred = null;
    var catalogue = button('Catalogue', goToCatalogue);
    var play = button('Lecture', function () { launch(false); }, { class:'ftv-play' });
    var restart = button('Du début', function () { launch(true); });
    var episodes = button('Épisodes', showEpisodes, { 'aria-haspopup':'dialog', 'aria-expanded':'false' });
    var bar = append(box('ftv-controls'), [play, restart, episodes, catalogue]);
    var image = box('ftv-backdrop');
    var facts = box('ftv-detail-kicker');
    var mainTitle = box('ftv-film-title', '', 'h1');
    var cast = box('ftv-cast');
    var synopsis = box('ftv-synopsis', '', 'p');
    var tip = box('ftv-help');
    var loading = box('ftv-wait', 'Ouverture du lecteur…');
    loading.hidden = true;
    var content = append(box('ftv-detail-content'), [facts, mainTitle, cast, synopsis, bar, status]);
    append(toolbar, [image, brand(), content, tip]);
    append(document.body, [toolbar, loading]);
    document.body.style.overflow = 'hidden';
    var remote = remoteControls(toolbar, function () { return !episodes.hidden && !preferred ? episodes : play; });

    function selectedEpisode() {
      return document.querySelector(episodeSelector + '[aria-current="true"]') || document.querySelector(episodeSelector);
    }
    function episodeId(source) { return numberId(attr(source,'data-episode')); }
    function updateDetails() {
      if (viewing || episodesOpen()) return;
      var root = document.querySelector('.fh__identite') || document;
      movie.title = text(root.querySelector('h1')) || movie.title || document.title;
      movie.year = text(root.querySelector('.faits span')) || movie.year;
      movie.poster = posterAddress(attr(root.querySelector('.grande-affiche'), 'href'), true) || movie.poster;
      var primary = text(root.querySelector('.genre'));
      if (/^à l.affiche$/i.test(primary)) primary = '';
      movie.genre = [primary, text(root.querySelector('.genres__autres'))].filter(Boolean).join(', ') || movie.genre;
      movie.series = !!document.querySelector(episodeSelector);
      var source = posterAddress(attr(document.querySelector('.lecteur__image:not(.lecteur__image--flou)'), 'src'), false) || movie.poster;
      if (source && !image.firstChild) {
        var art = element('img', { alt:'', referrerpolicy:'no-referrer' });
        var large = source.replace('/w342/', '/w780/');
        art.onerror = function () {
          art.onerror = function () { art.remove(); };
          art.src = movie.poster || source;
        };
        art.src = large;
        image.appendChild(art);
      }
      facts.textContent = [movie.year, movie.genre, text(root.querySelector('.faits span:nth-child(2)'))].filter(Boolean).join('   /   ');
      mainTitle.textContent = movie.title;
      mainTitle.classList.toggle('ftv-long', movie.title.length > 33);
      cast.textContent = all(root,'.noms a').slice(0,3).map(text).join('   ·   ');
      var summary = root.querySelector('.resume__texte');
      if (summary) {
        var paragraphs = summary.cloneNode(true);
        all(paragraphs,'br').forEach(function (line) { line.parentNode.replaceChild(document.createTextNode(' '), line); });
        synopsis.textContent = text(paragraphs);
      }
      tip.textContent = (synopsis.scrollHeight > synopsis.clientHeight + 1 ? '↑ ↓   Résumé      •      ' : '') +
        'Pendant la lecture      OK   Pause      •      ← →   10 s      •      Retour   Fiche';
      episodes.hidden = !movie.series;
      preferred = findProgress(history, movie, movie.series ? null : '');
      if (movie.series && preferred && !all(document,episodeSelector).some(function (s) { return episodeId(s) === preferred.episode; })) preferred = null;
      var ep = preferred ? preferred.episode : episodeId(selectedEpisode());
      play.textContent = (preferred ? 'Reprendre' : 'Lecture') + (ep ? ' · Ép. ' + ep : '') + (preferred ? ' à ' + clock(preferred.position) : '');
      restart.hidden = !preferred;
      remote.select(!episodes.hidden && !preferred ? episodes : play);
    }
    updateDetails();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateDetails);

    function goToCatalogue() {
      if (viewing) { viewing.toHome = true; leavePlayer(); }
      else location.replace(featuredUrl);
    }

    function launch(restartFromZero) {
      if (viewing) return;
      if (preferred && preferred.episode) {
        var native = all(document,episodeSelector).find(function (s) { return episodeId(s) === preferred.episode; });
        if (!native) { showEpisodes(); return; }
        if (native !== selectedEpisode()) native.click();
        if (native !== selectedEpisode()) { showStatus('Sélectionne un épisode dans la liste.'); return; }
      }
      togglePlayer(restartFromZero);
    }

    function episodesOpen() { return episodeMenu && !episodeMenu.hidden; }

    function hideEpisodes() {
      episodeMenu.hidden = true;
      episodes.setAttribute('aria-expanded', 'false');
      content.hidden = false;
      tip.hidden = false;
      remote.select(episodes);
    }

    function showEpisodes() {
      var available = all(document, episodeSelector);
      if (!available.length || viewing) return;
      if (!episodeMenu) {
        var title = box('ftv-heading', 'Épisodes', 'h2');
        var back = button('Retour à la fiche', hideEpisodes);
        var header = append(box('ftv-episode-head'), [title, back]);
        episodeStatus = element('p', { class:'ftv-notice', role:'status', hidden:'' });
        episodeList = box('ftv-episodes');
        episodeMenu = append(element('div', { class:'ftv-episode-menu', role:'dialog', 'aria-label':'Épisodes' }), [header, episodeStatus, episodeList]);
        toolbar.appendChild(episodeMenu);
      }
      var current = null;
      episodeList.textContent = '';
      available.forEach(function (source) {
        var label = text(source.querySelector('b')) || 'Épisode ' + episodeId(source);
        var progress = findProgress(history, movie, episodeId(source));
        var duration = progress ? 'Reprendre à ' + clock(progress.position) : text(source.querySelector('span'));
        var item = button('', function () {
          source.click();
          if (selectedEpisode() !== source) {
            episodeStatus.textContent = 'Cet épisode est indisponible pour le moment.';
            episodeStatus.hidden = false;
            return;
          }
          togglePlayer(false);
        }, { class:'ftv-episode' });
        item.appendChild(box('ftv-episode-name', label, 'span'));
        if (duration) item.appendChild(box('ftv-duration', duration, 'span'));
        if (preferred ? preferred.episode === episodeId(source) : selectedEpisode() === source) current = item;
        episodeList.appendChild(item);
      });
      status.hidden = true;
      episodeStatus.hidden = true;
      content.hidden = true;
      tip.hidden = true;
      episodes.setAttribute('aria-expanded', 'true');
      episodeMenu.hidden = false;
      remote.select(current || episodeList.firstElementChild);
    }

    function saveProgress(data) {
      if (!viewing || !data || !validTimes(data.position, data.duration)) return;
      recordProgress(movie, viewing.episode, data.position, data.duration, data.ended === true);
    }

    function showStatus(message) {
      status.textContent = message;
      status.hidden = false;
    }

    function clearLoading() {
      clearTimeout(viewing.waitTimer);
      clearTimeout(viewing.hintTimer);
      clearInterval(viewing.probe);
      loading.hidden = true;
    }

    function connect() {
      if (!viewing || viewing.closing || !viewing.frame || !viewing.frame.contentWindow) return;
      // Only the active player frame receives this probe. Commands use its exact response origin.
      postPlayback(viewing.frame.contentWindow, '*', 'connect', viewing.channel);
    }

    function onPlayerLoad() {
      if (!viewing || viewing.closing) return;
      viewing.origin = '';
      viewing.opened = false;
      viewing.player.focus();
      connect();
    }

    function watchPlayer() {
      viewing.frame.addEventListener('load', onPlayerLoad);
      loading.textContent = viewing.refreshed ? 'Réouverture du lecteur…' : 'Ouverture du lecteur…';
      viewing.waitTimer = setTimeout(function () { loading.hidden = false; }, viewing.refreshed ? 0 : 1650);
      viewing.hintTimer = setTimeout(function () {
        clearInterval(viewing.probe);
        loading.textContent = 'Le lecteur ne répond pas. Appuie sur Retour pour revenir à la fiche.';
      }, 15000);
      viewing.probe = setInterval(connect, 1100);
      connect();
    }

    function refreshFrame() {
      var current = viewing.frame;
      if (viewing.closing || viewing.refreshed || !viewing.opened || !current.parentNode) return;
      // Re-create only the site's current frame, preserving its attributes and
      // selected episode. Ignore any late events or messages from the old frame.
      var next = current.cloneNode(false);
      clearLoading();
      current.removeEventListener('load', onPlayerLoad);
      viewing.refreshed = true;
      viewing.opened = false;
      viewing.origin = '';
      viewing.channel = ++playbackChannel;
      viewing.resume = Object.assign({}, viewing.resume, {refreshed:true});
      viewing.frame = next;
      viewing.player.focus();
      current.parentNode.replaceChild(next, current);
      watchPlayer();
    }

    function sendAction(action, data) {
      var target = viewing.frame && viewing.frame.contentWindow;
      if (!target || !viewing.origin) return false;
      postPlayback(target, viewing.origin, action, viewing.channel, data);
      return true;
    }

    function finishLeaving(session) {
      if (viewing !== session) return;
      clearTimeout(session.closeTimer);
      clearLoading();
      if (session.frame) session.frame.removeEventListener('load', onPlayerLoad);
      viewing = null;
      if (session.toHome) { location.replace(featuredUrl); return; }
      backBlockedUntil = Date.now() + 550;
      try { sessionStorage.setItem(playbackExitKey, String(backBlockedUntil)); }
      catch (ignore) { /* The film page can still be reloaded. */ }
      // Re-create the film page so the TV releases the embedded video surface and its focus.
      location.reload();
    }

    function leavePlayer() {
      var session = viewing;
      if (!session || session.closing) return;
      session.closing = true;
      if (!session.frame) {
        if (session.media) session.media.close();
        exitNativeFullscreen();
        finishLeaving(session);
        return;
      }
      if (!sendAction('close')) { finishLeaving(session); return; }
      session.closeTimer = setTimeout(function () {
        finishLeaving(session);
      }, 650);
    }

    function togglePlayer(restartFromZero) {
      if (viewing) { leavePlayer(); return; }
      if (episodesOpen()) hideEpisodes();
      var player = document.querySelector('.lecteur');
      if (!player) { showStatus('Le lecteur est introuvable sur cette fiche.'); return; }
      var frame = player.querySelector('iframe.lecteur__film');
      viewing = { player: player, frame: frame, origin: '', channel: ++playbackChannel, opened: false, closing: false, closeTimer: 0 };
      viewing.episode = episodeId(selectedEpisode());
      var previous = findProgress(history, movie, viewing.episode);
      if (previous && !restartFromZero) viewing.resume = { position:previous.position, duration:previous.duration };
      if (restartFromZero) viewing.resume = { restart:true };
      status.hidden = true;
      document.body.classList.add('ftv-playing');
      document.body.style.overflow = 'hidden';
      player.classList.add('films-tv__theatre');
      toolbar.hidden = true;
      player.setAttribute('tabindex', '-1');
      player.focus();
      if (frame) {
        watchPlayer();
      } else {
        var trigger = player.querySelector('button.lecteur__jouer, a.lecteur__jouer[href]');
        if (trigger && !player.classList.contains('joue')) trigger.click();
        viewing.media = mediaSession(player, viewing.resume, saveProgress);
      }
    }

    window.addEventListener('message', function (event) {
      if (!viewing || !viewing.frame || event.source !== viewing.frame.contentWindow || event.origin.indexOf('https://') !== 0) return;
      var message = event.data;
      if (!message || message.type !== playbackMessage) return;
      if (message.action === 'available') { connect(); return; }
      if (message.channel !== viewing.channel) return;
      if (message.action === 'ready') {
        if (viewing.closing) return;
        viewing.origin = event.origin;
        sendAction('open', viewing.resume);
      } else if (viewing.origin === event.origin) {
        if (message.action === 'opened' && !viewing.closing) {
          viewing.opened = true;
          clearLoading();
          viewing.frame.focus();
        } else if (message.action === 'refresh') {
          refreshFrame();
        } else if (message.action === 'progress') {
          saveProgress(message.data);
        } else if (message.action === 'closed' && viewing.closing) {
          finishLeaving(viewing);
        } else if (message.action === 'back') {
          leavePlayer();
        } else if (message.action === 'catalogue') {
          goToCatalogue();
        }
      }
    });

    window.addEventListener('blur', function () {
      setTimeout(function () {
        var active = document.activeElement;
        if (!viewing && active && active.matches('.lecteur iframe.lecteur__film')) {
          remote.select(remote.current());
        }
      }, 0);
    });

    window.addEventListener('keyup', function (event) {
      if (!backKey(event)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);

    window.addEventListener('keydown', function (event) {
      if (event.isComposing) return;
      var active = document.activeElement;
      if (!viewing && active && (active.isContentEditable || active.matches('input,textarea,select'))) return;

      if (backKey(event) || (viewing && stopKey(event))) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.repeat || (!viewing && Date.now() < backBlockedUntil)) return;
        if (viewing) leavePlayer();
        else if (episodesOpen()) hideEpisodes();
        else goToCatalogue();
        return;
      }

      var green = greenKey(event);
      if (green || redKey(event)) {
        event.preventDefault();
        event.stopPropagation();
        if (event.repeat) return;
        if (green && viewing) leavePlayer();
        else if (green && episodesOpen()) remote.current().click();
        else if (green) launch(false);
        else goToCatalogue();
        return;
      }
      if (viewing) {
        var action = transportAction(event);
        if (!action) return;
        event.preventDefault();
        event.stopPropagation();
        if (viewing.closing || (event.repeat && action !== 'rewind' && action !== 'forward')) return;
        if (viewing.frame) {
          if (viewing.opened) sendAction(action, event.repeat);
        } else if (viewing.media) viewing.media.command(action, event.repeat);
        return;
      }

      var direction = arrowName(event);
      if (!episodesOpen() && (direction === 'ArrowUp' || direction === 'ArrowDown')) {
        event.preventDefault();
        event.stopPropagation();
        synopsis.scrollTop += Math.round(synopsis.clientHeight * (direction === 'ArrowDown' ? 0.8 : -0.8));
        return;
      }
      if (transportAction(event) === 'play' || event.keyCode === 10252 || event.key === 'MediaPlayPause') {
        eat(event);
        if (!event.repeat) {
          if (episodesOpen()) remote.current().click();
          else launch(false);
        }
        return;
      }
      remote.handle(event);
    }, true);
  }

  // The host may inject before <head>, after DOMContentLoaded or while
  // the site is still building its first page. Wait for actual usable data.
  function start() {
    var detail = path[2] === 'b';
    var selector = '.gr[data-suite="genre"][data-genre="29"]';
    var started = Date.now(), done = false;
    var watcher, timer, pending, splash, fallback, triedFallback = false;
    window.__filmsTvStarting = true;

    function usable(grid) {
      if (!grid) return false;
      var links = grid.querySelectorAll('a.c__titre[href]');
      var expected = Math.max(1, Number(attr(grid, 'data-depuis')) || 1);
      if (links.length < Math.min(expected, batch)) return false;
      var first = links[0], last = links[links.length - 1];
      return !!(text(first) && text(last) && movieAddress(attr(first, 'href')) && movieAddress(attr(last, 'href')));
    }

    function hideSplash() {
      if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
    }

    function finish() {
      done = true;
      if (watcher) watcher.disconnect();
      if (fallback) fallback.abort();
      clearTimeout(pending);
      clearInterval(timer);
      document.removeEventListener('DOMContentLoaded', check);
      window.removeEventListener('load', check);
      window.removeEventListener('pageshow', check);
      hideSplash();
      window.__filmsTvStarting = false;
    }

    function open(grid) {
      if (done || !document.body || !document.head) return;
      finish();
      if (window.__filmsTvLoaded || document.getElementById('films-tv-styles')) return;
      window.__filmsTvLoaded = true;
      mountStyles();
      if (detail) mountPlayerControls();
      else mountCatalogue(grid);
    }

    function check() {
      if (done) return;
      var elapsed = Date.now() - started;
      if (elapsed >= 20000) { finish(); return; }
      if (!document.body || !document.head) return;
      if (detail) {
        if (document.querySelector('.lecteur') &&
            (document.readyState !== 'loading' || document.querySelector('.fh__identite .resume__texte'))) open();
        return;
      }

      var grid = document.querySelector(selector);
      if (usable(grid)) { open(grid); return; }
      if (elapsed >= 5000) hideSplash();
      else if (!splash) {
        splash = box('', 'Films TV · Chargement du catalogue…');
        splash.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483600;background:#0b0e15;color:#ffcf74;font:600 1.8vw/100vh Arial,sans-serif;text-align:center;pointer-events:none';
        document.body.appendChild(splash);
      }

      // A landing page can have a header but no featured grid. Read just
      // the catalogue markup once, never execute a second copy of the site.
      if (elapsed < 1500 || triedFallback || document.readyState === 'loading' ||
          !document.querySelector('.mp, .pg, .gr, .accueil__rangees')) return;
      triedFallback = true;
      fallback = getMetadata(featuredUrl, function (html) {
        fallback = null;
        if (done) return;
        var found = document.querySelector(selector);
        if (!usable(found) && html) found = fragment(html).querySelector(selector);
        // On a recognized catalogue page with an empty grid, use the same
        // first-page request and retry controls as the featured tab.
        open(usable(found) ? found : null);
      });
    }

    function scheduleCheck() {
      if (pending || done) return;
      pending = setTimeout(function () { pending = null; check(); }, 32);
    }

    if (window.MutationObserver) {
      watcher = new MutationObserver(scheduleCheck);
      watcher.observe(document, { childList:true, subtree:true, characterData:true });
    }
    document.addEventListener('DOMContentLoaded', check);
    window.addEventListener('load', check);
    window.addEventListener('pageshow', check);
    timer = setInterval(check, 250);
    check();
  }

  if (window.parent !== window && location.protocol === 'https:' && !catalogueOrigin.test(location.origin)) {
    mountEmbeddedPlayer();
    return;
  }
  path = location.pathname.match(/^\/([a-z0-9]+)\/(b|c|home)\/ivdid(?:\/|$)/i);
  if (window.parent !== window || !catalogueOrigin.test(location.origin) || !path) return;
  base = '/' + path[1];
  featuredUrl = base + '/c/ivdid/29/0';
  homeUrl = base + '/home/ivdid';
  start();
}());
