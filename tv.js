(function () {
  'use strict';

  if (window.__filmsTvLoaded) return;

  var path;
  var base;
  var featuredUrl;
  var homeUrl;
  var startupObserver;
  var batch = 20;
  var storageKey = 'films-tv-retour-v1';
  var playbackExitKey = 'films-tv-sortie-lecteur';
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

  var css = `
.films-tv[hidden],.films-tv-player[hidden],.films-tv [hidden],.films-tv-player [hidden]{display:none!important}
.films-tv,.films-tv-player{font:400 18px/1.35 Arial,sans-serif;color:#f7f5f0;text-align:left;letter-spacing:normal;color-scheme:dark}
.films-tv *,.films-tv-player *{box-sizing:border-box}
.films-tv{position:fixed;inset:0;top:0;right:0;bottom:0;left:0;z-index:2147483600;background:#111720;overflow:auto;overscroll-behavior:contain}
.films-tv__inner{max-width:1800px;margin:auto;padding:28px 4vw 32px}
.films-tv__bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
.films-tv__brand{color:#fff3dd;font-size:27px;font-weight:700;letter-spacing:-.03em}
.films-tv__actions,.films-tv__form,.films-tv__pagination,.films-tv-player__actions{display:flex;align-items:center}
.films-tv__actions{flex-wrap:wrap}
.films-tv__actions>*,.films-tv__form>*,.films-tv__pagination>*,.films-tv-player__actions>*{margin-left:12px}
.films-tv__actions>:first-child,.films-tv__form>:first-child,.films-tv__pagination>:first-child,.films-tv-player__actions>:first-child{margin-left:0}
.films-tv button,.films-tv input,.films-tv-player button{font:inherit;text-transform:none;min-height:48px;margin-top:0;margin-bottom:0;border:1px solid #46515f;border-radius:8px;line-height:1.2;color:#fff4e2;background:#222c39;padding:10px 15px;box-shadow:none}
.films-tv button,.films-tv-player button{cursor:pointer;white-space:nowrap;font-weight:700}
.films-tv button:disabled{opacity:.55;cursor:default}
.films-tv input{width:100%;min-width:100px;background:#1a222e;color:#fff;font-size:20px}
.films-tv input::placeholder{color:#b4bdcb;opacity:1}
.films-tv button.films-tv__primary,.films-tv-player button.films-tv__primary{background:#ffcf79;border-color:#ffcf79;color:#221c13}
.films-tv__form{max-width:760px;margin:0 0 25px}
.films-tv__results{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px}
.films-tv__heading{margin:0;color:#f7f5f0;font:700 33px/1.15 Arial,sans-serif;letter-spacing:-.03em}
.films-tv__status{margin:0 0 0 15px;text-align:right;font-size:16px;color:#c3cbd6}
.films-tv__grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-gap:18px 16px;margin:0;padding:0}
.films-tv a.films-tv__card{display:block;min-width:0;overflow:hidden;text-decoration:none;color:#f7f5f0;border:1px solid #364253;border-radius:11px;background:#1a2431;outline-offset:3px;box-shadow:none}
.films-tv__poster{height:0;padding-top:146%;position:relative;background:linear-gradient(145deg,#293b50,#17202d);overflow:hidden}
.films-tv__poster img{display:block;width:100%;height:100%;position:absolute;top:0;left:0;object-fit:cover;margin:0}
.films-tv__poster span{position:absolute;top:50%;left:0;width:100%;text-align:center;transform:translateY(-50%);color:#e4bb78;font-size:36px}
.films-tv__card-body{display:block;padding:10px 11px 11px;min-height:75px}
.films-tv__title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:17px;font-weight:700;line-height:1.25;color:#faf7f0}
.films-tv__year{display:block;margin-top:5px;font-size:13px;color:#b8c2d0}
.films-tv :focus,.films-tv-player :focus,.films-tv .films-tv__selected,.films-tv-player .films-tv__selected{outline:3px solid #ffcf79!important;outline-offset:3px!important}
.films-tv a.films-tv__card:focus,.films-tv a.films-tv__card.films-tv__selected{border-color:#ffcf79;background:#314055}
.films-tv__pagination{margin:20px 0 8px}
.films-tv.films-tv--genres{z-index:2147483601;display:flex;background:radial-gradient(ellipse at 12% 0%,#302630 0,transparent 52%),radial-gradient(ellipse at 93% 100%,#1a2c39 0,transparent 48%),#111720}
.films-tv-genres__inner{width:100%;max-width:1240px;margin:auto;padding:40px 5vw}
.films-tv-genres__header{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px}
.films-tv-genres__title{margin:0;color:#fff4e2;font:700 46px/1.05 Arial,sans-serif;letter-spacing:-.04em}
.films-tv-genres__grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-gap:16px}
.films-tv button.films-tv-genres__tile{position:relative;display:flex;align-items:flex-end;min-height:110px;padding:18px;border:1px solid rgba(255,255,255,.18);border-radius:14px;background:linear-gradient(145deg,var(--genre-color,#414754),#171e29 94%);box-shadow:0 10px 24px rgba(0,0,0,.2);color:#fff9ef;font-size:22px;white-space:normal;text-align:left;overflow:hidden}
.films-tv-genres__tile::before{content:'';position:absolute;top:-37%;right:-6%;width:112px;height:112px;border:1px solid rgba(255,255,255,.22);border-radius:22px;transform:rotate(27deg);pointer-events:none}
.films-tv button.films-tv-genres__tile[aria-current="true"]{border-color:#ffcf79}
.films-tv-player{position:fixed;z-index:2147483605;bottom:20px;right:24px;padding:8px;border:1px solid #485565;border-radius:12px;background:#111720}
.films-tv-player__status{margin:0 5px 8px;font-size:16px;max-width:430px;color:#f7f5f0}
.films-tv-player.films-tv-player--episodes{top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;padding:5vh 4vw;border:0;border-radius:0;background:rgba(10,15,23,.82)}
.films-tv-episodes{display:flex;flex-direction:column;width:100%;max-width:640px;max-height:90vh;padding:18px;border:1px solid #485565;border-radius:14px;background:#111720}
.films-tv-episodes__header{display:flex;align-items:center;justify-content:space-between;margin:0 5px 14px}
.films-tv-episodes__title{margin:0;color:#f7f5f0;font:700 29px/1.2 Arial,sans-serif}
.films-tv-episodes__list{min-height:0;overflow:auto;padding:5px}
.films-tv-player button.films-tv-episodes__item{display:flex;align-items:center;justify-content:space-between;width:100%;margin:0 0 8px;white-space:normal;text-align:left}
.films-tv-player button.films-tv-episodes__item:last-child{margin-bottom:0}
.films-tv-player button.films-tv-episodes__item[aria-current="true"]{border-color:#ffcf79}
.films-tv-episodes__duration{margin-left:14px;color:#c3cbd6;font-size:15px;white-space:nowrap}
.lecteur.films-tv__theatre{position:fixed!important;z-index:2147483599!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;padding:0!important;margin:0!important;max-width:none!important;max-height:none!important;border-radius:0!important;background:#000!important}
.lecteur.films-tv__theatre:focus{outline:none!important}
.lecteur.films-tv__theatre .lecteur__film{position:absolute!important;display:block!important;box-sizing:border-box!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;top:0!important;left:0!important;margin:0!important;border:0!important}
@media(min-width:1500px){.films-tv-genres__inner{max-width:1410px}.films-tv-genres__title{font-size:52px}.films-tv button.films-tv-genres__tile{min-height:135px;font-size:26px}}
@media(max-width:850px){.films-tv__grid{grid-template-columns:repeat(4,minmax(0,1fr))}.films-tv__heading{font-size:27px}.films-tv-genres__grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:560px){.films-tv__grid,.films-tv-genres__grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-gap:14px}.films-tv__bar,.films-tv__results{align-items:flex-start;flex-direction:column}.films-tv__brand{margin-bottom:14px}.films-tv__status{margin:5px 0 0;text-align:left}.films-tv-player{bottom:12px;right:12px}.films-tv button,.films-tv-player button{font-size:15px}.films-tv button.films-tv-genres__tile{min-height:82px;padding:12px;font-size:18px}.films-tv-genres__title{font-size:34px}}
`;

  var playerCss = `
html.films-tv-embed,html.films-tv-embed body{width:100%!important;height:100%!important;min-width:0!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#000!important}
html.films-tv-embed #player{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;transform:none!important;aspect-ratio:auto!important;background:#000!important}
html.films-tv-embed #player .jw-wrapper,html.films-tv-embed #player .jw-media{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important}
html.films-tv-embed #player video{position:absolute!important;top:0!important;left:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;transform:none!important;object-fit:contain!important}
.films-tv-transport-status[hidden]{display:none!important}
.films-tv-transport-status{position:fixed;left:50%;bottom:36px;z-index:2147483605;transform:translateX(-50%);padding:10px 18px;border-radius:8px;background:rgba(15,21,30,.94);color:#fff4e2;font:600 19px/1.3 Arial,sans-serif;pointer-events:none}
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
    node.focus();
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

  function posterAddress(value, tmdbPath) {
    if (!value) return '';
    if (tmdbPath && /^\/[a-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(value)) {
      return 'https://image.tmdb.org/t/p/w342' + value;
    }
    try {
      var url = new URL(value, location.href);
      var posterHost = url.hostname === 'image.tmdb.org' || url.hostname === 'i.imgur.com';
      if (posterHost && url.protocol === 'http:') url.protocol = 'https:';
      if (url.protocol === 'https:' && (url.origin === location.origin || posterHost) &&
          /\.(?:jpg|jpeg|png|webp)$/i.test(url.pathname)) {
        if (url.hostname === 'image.tmdb.org') url.pathname = url.pathname.replace(/^\/t\/p\/(?:original|w\d+)\//, '/t/p/w342/');
        return url.href;
      }
    } catch (ignore) { /* The placeholder remains visible. */ }
    return '';
  }

  function fromCards(root) {
    return Array.prototype.map.call(root.querySelectorAll('a.c__titre[href]'), function (title) {
      var card = title.closest('.c');
      var image = card && card.querySelector('.aff img');
      var year = text(card && card.querySelector('.note span'));
      return {
        title: text(title),
        href: movieAddress(title.getAttribute('href')),
        poster: posterAddress(image && (image.getAttribute('data-src') || image.getAttribute('src')), false),
        year: /^\d{4}$/.test(year) ? year : ''
      };
    });
  }

  function fromApi(movie) {
    var title = String(movie.title || '').trim();
    var year = title.match(/\s*\((\d{4})\)\s*$/);
    return {
      title: year ? title.slice(0, year.index).trim() : title,
      href: movieAddress(movie.link),
      poster: posterAddress(movie.poster, true),
      year: year ? year[1] : ''
    };
  }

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

  function remoteControls(container, firstControl) {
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
        event.stopPropagation();
        var candidates = Array.prototype.filter.call(container.querySelectorAll(selector), available);
        select(nextControl(candidates, control, direction));
      } else if (selectKey(event) && control.tagName !== 'INPUT') {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) control.click();
      } else if (selectKey(event) && document.activeElement !== control) {
        event.preventDefault();
        event.stopPropagation();
        select(control);
      }
    }

    return { select: select, current: current, handle: handle };
  }

  function mountCatalogue() {
    var nativeGrid = document.querySelector('.gr[data-suite="genre"][data-genre="29"]');
    var initial = nativeGrid ? fromCards(nativeGrid) : [];
    var total = nativeGrid ? Number(nativeGrid.getAttribute('data-total')) : 0;
    var state = { mode: 'featured', term: '', genre: null, films: [], offset: 0, total: total, more: true, busy: false, xhr: null, requestId: 0, failed: false };
    var previousOverflow = document.body.style.overflow;
    var panel = element('div', { class: 'films-tv', 'aria-label': 'Films TV' });
    var content = element('div', { class: 'films-tv__inner' });
    var heading = element('h1', { class: 'films-tv__heading' }, 'À l’affiche');
    var status = element('p', { class: 'films-tv__status', role: 'status', 'aria-live': 'polite' });
    var grid = element('div', { class: 'films-tv__grid', 'aria-label': 'Films' });
    var search = element('input', { type: 'search', placeholder: 'Titre du film', 'aria-label': 'Titre du film', maxlength: '120', autocomplete: 'off', enterkeyhint: 'search' });
    var searchButton = button('Rechercher', null, { class: 'films-tv__primary' });
    searchButton.type = 'submit';
    var moreButton = button('Afficher plus', loadMore);
    var retryButton = button('Réessayer', loadMore, { hidden: '' });
    var featuredButton = button('À l’affiche', showFeatured);
    var genreButton = button('Genres', openGenres, { 'aria-haspopup': 'dialog', 'aria-expanded': 'false' });
    var originalButton = button('Ouvrir le site', showOriginal);
    var reopen = button('Revenir à Films TV', showPanel, { class: 'films-tv__primary' });
    var switcher = append(element('div', { class: 'films-tv-player', hidden: '' }), [reopen]);
    var searchForm = append(element('form', { class: 'films-tv__form', role: 'search' }), [search, searchButton]);
    var actions = append(element('div', { class: 'films-tv__actions' }), [featuredButton, genreButton, originalButton]);
    var bar = append(element('div', { class: 'films-tv__bar' }), [element('span', { class: 'films-tv__brand' }, 'Films TV'), actions]);
    var results = append(element('div', { class: 'films-tv__results' }), [heading, status]);
    var pagination = append(element('div', { class: 'films-tv__pagination' }), [moreButton, retryButton]);
    var genreTitle = element('h1', { id: 'films-tv-genres-title', class: 'films-tv-genres__title' }, 'Genres');
    var genreClose = button('Fermer', closeGenres);
    var genreHeader = append(element('div', { class: 'films-tv-genres__header' }), [genreTitle, genreClose]);
    var genreGrid = element('div', { class: 'films-tv-genres__grid' });
    var genreScreen = append(element('div', {
      class: 'films-tv films-tv--genres', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': genreTitle.id, hidden: ''
    }), [append(element('div', { class: 'films-tv-genres__inner' }), [genreHeader, genreGrid])]);
    var genreTiles = genres.map(function (genre) {
      var tile = button(genre.title, function () { showGenre(genre); }, { class: 'films-tv-genres__tile' });
      tile.style.setProperty('--genre-color', genre.color);
      genreGrid.appendChild(tile);
      return tile;
    });
    append(content, [bar, searchForm, results, grid, pagination]);
    panel.appendChild(content);
    append(document.body, [panel, genreScreen, switcher]);
    var remote = remoteControls(panel, function () { return grid.querySelector('a') || search; });
    var genreRemote = remoteControls(genreScreen, function () { return genreTiles[0]; });
    var posterMargin = 450;
    var posterFrame = 0;
    var posterObserver = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (grid.contains(entry.target)) setPosterVisible(entry.target, entry.isIntersecting || entry.intersectionRatio > 0);
      });
    }, { root: panel, rootMargin: posterMargin + 'px 0px' }) : null;
    if (!posterObserver) {
      panel.addEventListener('scroll', schedulePosters);
      window.addEventListener('resize', schedulePosters);
    }

    function openGenres() {
      var active = genreTiles[0];
      genreTiles.forEach(function (tile, index) {
        if (state.genre === genres[index]) {
          tile.setAttribute('aria-current', 'true');
          active = tile;
        } else tile.removeAttribute('aria-current');
      });
      genreScreen.hidden = false;
      genreScreen.scrollTop = 0;
      genreButton.setAttribute('aria-expanded', 'true');
      genreRemote.select(active);
      panel.setAttribute('aria-hidden', 'true');
    }

    function closeGenres() {
      genreScreen.hidden = true;
      genreButton.setAttribute('aria-expanded', 'false');
      panel.removeAttribute('aria-hidden');
      remote.select(genreButton);
    }

    function setPosterVisible(poster, visible) {
      var image = poster.querySelector('img');
      if (!visible) {
        if (image) image.remove();
        return;
      }
      var address = poster.getAttribute('data-poster');
      if (image || !address) return;
      var fallback = /^https:\/\/image\.tmdb\.org\/t\/p\/w342\//.test(address) ? address.replace('/w342/', '/w185/') : '';
      image = element('img', { alt: '', decoding: 'async' });
      image.addEventListener('error', function () {
        if (image.parentNode !== poster) return;
        if (fallback) {
          image.src = fallback;
          fallback = '';
        } else image.remove();
      });
      poster.appendChild(image);
      image.src = address;
    }

    function schedulePosters() {
      if (posterObserver || posterFrame) return;
      posterFrame = requestAnimationFrame(function () {
        posterFrame = 0;
        var viewport = panel.getBoundingClientRect();
        Array.prototype.forEach.call(grid.querySelectorAll('[data-poster]'), function (poster) {
          var rect = poster.getBoundingClientRect();
          setPosterVisible(poster, !panel.hidden && rect.bottom >= viewport.top - posterMargin && rect.top <= viewport.bottom + posterMargin);
        });
      });
    }

    function showOriginal() {
      panel.hidden = true;
      document.body.style.overflow = previousOverflow;
      switcher.hidden = false;
      focus(reopen);
      schedulePosters();
    }

    function showPanel() {
      switcher.hidden = true;
      panel.hidden = false;
      document.body.style.overflow = 'hidden';
      remote.select(grid.querySelector('a') || search);
      schedulePosters();
    }

    function createCard(movie) {
      var card = element('a', { class: 'films-tv__card', href: movie.href, tabindex: '0' });
      var poster = append(element('div', { class: 'films-tv__poster', 'aria-hidden': 'true' }), [element('span', {}, '▶︎')]);
      if (movie.poster) {
        poster.setAttribute('data-poster', movie.poster);
        if (posterObserver) posterObserver.observe(poster);
      }
      var body = append(element('div', { class: 'films-tv__card-body' }), [element('span', { class: 'films-tv__title' }, movie.title)]);
      if (movie.year) body.appendChild(element('span', { class: 'films-tv__year' }, movie.year));
      append(card, [poster, body]);
      card.addEventListener('click', function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        try {
          sessionStorage.setItem(storageKey, JSON.stringify({
            mode: state.mode, term: state.term, genre: state.genre && state.genre.id, films: state.films, offset: state.offset,
            total: state.total, more: state.more, href: movie.href, time: Date.now()
          }));
        } catch (ignore) { /* Browsing works when storage is disabled. */ }
        location.assign(movie.href);
      });
      return card;
    }

    function addMovies(movies) {
      var seen = Object.create(null);
      var newCards = document.createDocumentFragment();
      state.films.forEach(function (movie) { seen[movie.href] = true; });
      movies.forEach(function (movie) {
        if (!movie.href || !movie.title || seen[movie.href]) return;
        seen[movie.href] = true;
        state.films.push(movie);
        newCards.appendChild(createCard(movie));
      });
      grid.appendChild(newCards);
      schedulePosters();
    }

    function updateStatus() {
      var count = state.films.length;
      var label = count + (count === 1 ? ' film' : ' films');
      if (state.total > count) label += ' sur ' + state.total;
      if (!count && !state.busy && !state.failed) label = 'Aucun film trouvé.';
      if (state.busy) label = count ? label + ' · Chargement…' : 'Chargement…';
      if (state.failed) label = 'Le catalogue est indisponible pour le moment.';
      status.textContent = label;
      grid.setAttribute('aria-busy', String(state.busy));
      moreButton.hidden = !state.more || state.failed;
      moreButton.disabled = state.busy;
      retryButton.hidden = !state.failed;
    }

    function abortCurrent() {
      state.requestId += 1;
      if (state.xhr) state.xhr.abort();
      state.xhr = null;
      state.busy = false;
    }

    function begin(mode, term, genre) {
      abortCurrent();
      state.mode = mode;
      state.term = term;
      state.genre = genre || null;
      state.films = [];
      state.offset = 0;
      state.total = 0;
      state.more = true;
      state.failed = false;
      if (posterObserver) posterObserver.disconnect();
      grid.textContent = '';
      heading.textContent = mode === 'search' ? 'Résultats pour « ' + term + ' »' : (genre ? genre.title : 'À l’affiche');
      panel.scrollTop = 0;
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

    function loadMore() {
      if (state.busy || !state.more) return;
      var requestId = ++state.requestId;
      var before = state.films.length;
      var searching = state.mode === 'search';
      var activated = remote.current();
      var focusAfterLoad = activated === moreButton || activated === retryButton ||
        (before === 0 && ((searching && activated === searchButton) || (state.genre && activated === genreButton)));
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
        updateStatus();
        if (focusAfterLoad && genreScreen.hidden) remote.select(grid.children[before] || grid.lastElementChild || search);
      }

      function fail() {
        state.busy = false;
        state.failed = true;
        state.xhr = null;
        updateStatus();
        if (focusAfterLoad && genreScreen.hidden) remote.select(retryButton);
      }

      function useNativeResults() {
        if (!searching || state.offset) { fail(); return; }
        request('POST', homeUrl, queryString({ searchword: state.term }), requestId, function (markup) {
          var template = document.createElement('template');
          template.innerHTML = markup;
          var result = template.content.querySelector('.pg__nom');
          if (!result || searchKey(text(result)).indexOf('resultat') < 0) { fail(); return; }
          var cards = fromCards(template.content);
          var totalGrid = template.content.querySelector('.gr[data-suite="recherche"]');
          var expected = Number(totalGrid && totalGrid.getAttribute('data-total')) || 0;
          if (!totalGrid) {
            var matches = cards.filter(function (movie) { return searchKey(movie.title).indexOf(searchKey(state.term)) >= 0; });
            if (matches.length) cards = matches;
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

    function showFeatured() {
      begin('featured', '');
      search.value = '';
      addMovies(initial);
      state.total = total;
      state.offset = nativeGrid ? Number(nativeGrid.getAttribute('data-depuis')) || initial.length : 0;
      state.more = !total || state.offset < total;
      if (!state.films.length) { state.offset = 0; state.more = true; loadMore(); }
      else updateStatus();
    }

    function showGenre(genre) {
      closeGenres();
      begin('genre', '', genre);
      search.value = '';
      loadMore();
    }

    function restore() {
      try {
        var saved = JSON.parse(sessionStorage.getItem(storageKey));
        if (!saved || Date.now() - saved.time > 7200000 || !Array.isArray(saved.films)) return null;
        sessionStorage.removeItem(storageKey);
        var savedTerm = String(saved.term || '').slice(0, 120);
        var savedGenre = saved.mode === 'genre' && genres.find(function (genre) { return genre.id === saved.genre; });
        if (saved.mode === 'genre' && !savedGenre) return null;
        begin(savedGenre ? 'genre' : (saved.mode === 'search' && savedTerm ? 'search' : 'featured'), savedTerm, savedGenre);
        search.value = state.term;
        state.offset = Math.max(0, Number(saved.offset) || 0);
        state.total = Math.max(0, Number(saved.total) || 0);
        state.more = saved.more === true;
        addMovies(saved.films.filter(Boolean).map(function (movie) {
          return { title: String(movie.title || '').slice(0, 160), href: movieAddress(movie.href), poster: posterAddress(movie.poster, false), year: /^\d{4}$/.test(movie.year) ? movie.year : '' };
        }));
        if (!state.films.length) return null;
        updateStatus();
        return Array.prototype.find.call(grid.children, function (card) { return card.href === movieAddress(saved.href); }) || grid.firstElementChild;
      } catch (ignore) { return null; }
    }

    searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var term = search.value.trim().slice(0, 120);
      if (!term) { showFeatured(); remote.select(search); return; }
      search.blur();
      begin('search', term);
      remote.select(searchButton);
      loadMore();
    });

    window.addEventListener('keydown', function (event) {
      if (redKey(event)) {
        event.preventDefault(); event.stopPropagation();
        if (!genreScreen.hidden) closeGenres();
        showPanel();
        return;
      }
      if (panel.hidden && document.activeElement === reopen && selectKey(event)) {
        event.preventDefault(); event.stopPropagation(); showPanel(); return;
      }
      if (panel.hidden) return;
      if (!genreScreen.hidden) {
        if (backKey(event)) {
          event.preventDefault(); event.stopImmediatePropagation();
          if (!event.repeat) closeGenres();
        } else genreRemote.handle(event);
        return;
      }
      if (backKey(event)) {
        if (document.activeElement === search || state.mode === 'featured') return;
        event.preventDefault(); event.stopPropagation();
        showFeatured(); remote.select(featuredButton);
        return;
      }
      remote.handle(event);
    }, true);

    var previous = restore();
    if (!previous) showFeatured();
    showPanel();
    if (previous) remote.select(previous);
  }

  function controlMedia(action, player, video, report) {
    if (!player && !video) return false;
    try {
      if (action === 'rewind' || action === 'forward') {
        var duration = player ? player.getDuration() : video.duration;
        var time = player ? player.getPosition() : video.currentTime;
        if (!isFinite(duration) || duration <= 0 || !isFinite(time)) return false;

        var delta = action === 'rewind' ? -10 : 10;
        var position = Math.max(0, Math.min(duration, time + delta));
        if (player) player.seek(position);
        else video.currentTime = position;

        var seconds = Math.floor(position % 60);
        report((delta < 0 ? '−10 s' : '+10 s') + ' · ' + Math.floor(position / 60) + ':' + (seconds < 10 ? '0' : '') + seconds);
        return true;
      }

      var state = player ? player.getState() : video.paused ? 'paused' : 'playing';
      if (!state) return false;
      var pause = action === 'pause' || (action === 'toggle' && (state === 'playing' || state === 'buffering'));
      var target = player || video;
      var result = pause ? target.pause() : target.play();
      if (result && result.then) {
        result.then(function () { report('Lecture'); }, function () { report('Appuie sur OK dans le lecteur.'); });
      } else report(pause ? 'Pause' : 'Lecture');
      return true;
    } catch (ignore) {
      return false;
    }
  }

  function postPlayback(target, origin, action, channel) {
    target.postMessage({ type: playbackMessage, action: action, channel: channel }, origin);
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
    var label;
    var hideTimer;

    function syncDisplay() {
      if (!document.head || !document.body || !document.documentElement) return;
      if (open && !label) {
        var style = element('style', { id: 'films-tv-embed-styles' });
        style.textContent = playerCss;
        document.head.appendChild(style);
        label = element('div', { class: 'films-tv-transport-status', role: 'status', hidden: '' });
        document.body.appendChild(label);
      }
      document.documentElement.classList.toggle('films-tv-embed', open);
      if (!open && label) {
        clearTimeout(hideTimer);
        label.hidden = true;
      }
    }

    function showStatus(message) {
      if (!open || !label) return;
      clearTimeout(hideTimer);
      label.textContent = message;
      label.hidden = false;
      hideTimer = setTimeout(function () { label.hidden = true; }, 2000);
    }

    function playAction(action) {
      var player;
      if (typeof window.jwplayer === 'function') {
        try { player = window.jwplayer('player'); } catch (ignore) { /* The player can still be loading. */ }
      }
      var video = document.querySelector('#player video') || document.querySelector('video');
      if (player && typeof player.getState === 'function' && controlMedia(action, player, null, showStatus)) return true;
      return controlMedia(action, null, video, showStatus);
    }

    function stopWaitingForPlayer() {
      if (!waitingForPlayer) return;
      waitingForPlayer.disconnect();
      waitingForPlayer = null;
    }

    function notifyOpened() {
      if (!open || !document.querySelector('#player, .jwplayer, video')) return false;
      stopWaitingForPlayer();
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
        open = true;
        syncDisplay();
        if (!notifyOpened() && !waitingForPlayer) {
          waitingForPlayer = new MutationObserver(notifyOpened);
          waitingForPlayer.observe(root, { childList: true, subtree: true });
        }
      } else if (message.action === 'close') {
        open = false;
        stopWaitingForPlayer();
        playAction('pause');
        syncDisplay();
        var result = exitNativeFullscreen();
        var closed = function () { postPlayback(window.parent, event.origin, 'closed', message.channel); };
        if (result && result.then) result.then(closed, closed);
        else requestAnimationFrame(closed);
      } else if (open && /^(toggle|pause|play|rewind|forward)$/.test(message.action)) {
        playAction(message.action);
      }
    });

    window.addEventListener('keydown', function (event) {
      if (event.isComposing || !parentOrigin) return;
      var back = backKey(event);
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
        if (!repeatToggle && !playAction(action)) return;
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
    var toolbar = element('div', { class: 'films-tv-player', 'aria-label': 'Commandes du film' });
    var status = element('p', { class: 'films-tv-player__status', role: 'status', hidden: '' });
    var episodeSelector = '[data-serie] button[data-episode]:not(:disabled)';
    var episodeMenu;
    var episodeList;
    var episodeStatus;
    var viewing = null;
    var playbackChannel = 0;
    var backBlockedUntil = 0;
    try {
      backBlockedUntil = Number(sessionStorage.getItem(playbackExitKey)) || 0;
      sessionStorage.removeItem(playbackExitKey);
    } catch (ignore) { /* Returning still works when storage is disabled. */ }
    function goToCatalogue() { location.replace(featuredUrl); }
    var catalogue = button('Retour au catalogue', goToCatalogue);
    var play = button('Lecture en plein écran', togglePlayer, { class: 'films-tv__primary' });
    var episodes = button('Épisodes', showEpisodes, { 'aria-haspopup': 'dialog', 'aria-expanded': 'false' });
    episodes.hidden = !document.querySelector(episodeSelector);
    var bar = append(element('div', { class: 'films-tv-player__actions' }), [catalogue, episodes, play]);
    append(toolbar, [status, bar]);
    document.body.appendChild(toolbar);
    var remote = remoteControls(toolbar, function () { return episodes.hidden ? play : episodes; });
    remote.select(remote.current());

    if (episodes.hidden && document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        if (viewing || !document.querySelector(episodeSelector)) return;
        var selectEpisodes = remote.current() === play;
        episodes.hidden = false;
        if (selectEpisodes) remote.select(episodes);
      });
    }

    function episodesOpen() { return episodeMenu && !episodeMenu.hidden; }

    function hideEpisodes() {
      episodeMenu.hidden = true;
      episodes.setAttribute('aria-expanded', 'false');
      toolbar.classList.remove('films-tv-player--episodes');
      bar.hidden = false;
      remote.select(episodes);
    }

    function showEpisodes() {
      var available = document.querySelectorAll(episodeSelector);
      if (!available.length || viewing) return;
      if (!episodeMenu) {
        var title = element('h2', { id: 'films-tv-episodes-title', class: 'films-tv-episodes__title' }, 'Épisodes');
        var back = button('Retour à la fiche', hideEpisodes);
        var header = append(element('div', { class: 'films-tv-episodes__header' }), [title, back]);
        episodeStatus = element('p', { class: 'films-tv-player__status', role: 'status', hidden: '' });
        episodeList = element('div', { class: 'films-tv-episodes__list' });
        episodeMenu = append(element('div', {
          class: 'films-tv-episodes', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': title.id
        }), [header, episodeStatus, episodeList]);
        toolbar.appendChild(episodeMenu);
      }

      var current = null;
      episodeList.textContent = '';
      Array.prototype.forEach.call(available, function (source) {
        var label = text(source.querySelector('b')) || 'Épisode ' + source.getAttribute('data-episode');
        var duration = text(source.querySelector('span'));
        var item = button('', function () {
          source.click();
          if (source.getAttribute('aria-current') !== 'true') {
            episodeStatus.textContent = 'Cet épisode est encore indisponible. Réessaie dans un instant.';
            episodeStatus.hidden = false;
            return;
          }
          togglePlayer();
        }, { class: 'films-tv-episodes__item' });
        item.appendChild(element('span', {}, label));
        if (duration) item.appendChild(element('span', { class: 'films-tv-episodes__duration' }, duration));
        if (source.getAttribute('aria-current') === 'true') {
          item.setAttribute('aria-current', 'true');
          current = item;
        }
        episodeList.appendChild(item);
      });

      status.hidden = true;
      episodeStatus.hidden = true;
      bar.hidden = true;
      episodes.setAttribute('aria-expanded', 'true');
      toolbar.classList.add('films-tv-player--episodes');
      episodeMenu.hidden = false;
      remote.select(current || episodeList.firstElementChild);
    }

    function showStatus(message) {
      status.textContent = message;
      status.hidden = false;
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

    function sendAction(action) {
      var target = viewing.frame && viewing.frame.contentWindow;
      if (!target || !viewing.origin) return false;
      postPlayback(target, viewing.origin, action, viewing.channel);
      return true;
    }

    function finishLeaving(session) {
      if (viewing !== session) return;
      clearTimeout(session.closeTimer);
      viewing = null;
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
        controlMedia('pause', null, session.player.querySelector('video'), function () {});
        finishLeaving(session);
        return;
      }
      if (!sendAction('close')) { finishLeaving(session); return; }
      session.closeTimer = setTimeout(function () {
        finishLeaving(session);
      }, 650);
    }

    function togglePlayer() {
      if (viewing) { leavePlayer(); return; }
      if (episodesOpen()) hideEpisodes();
      var player = document.querySelector('.lecteur');
      if (!player) { showStatus('Le lecteur est introuvable sur cette fiche.'); return; }
      var frame = player.querySelector('iframe.lecteur__film');
      viewing = { player: player, frame: frame, origin: '', channel: ++playbackChannel, opened: false, closing: false, closeTimer: 0 };
      status.hidden = true;
      document.body.style.overflow = 'hidden';
      player.classList.add('films-tv__theatre');
      toolbar.hidden = true;
      player.setAttribute('tabindex', '-1');
      player.focus();
      if (frame) {
        frame.addEventListener('load', onPlayerLoad);
        connect();
      } else {
        var trigger = player.querySelector('button.lecteur__jouer, a.lecteur__jouer[href]');
        if (trigger && !player.classList.contains('joue')) trigger.click();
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
        sendAction('open');
      } else if (viewing.origin === event.origin) {
        if (message.action === 'opened' && !viewing.closing) {
          viewing.opened = true;
          viewing.frame.focus();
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

      if (backKey(event)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.repeat || Date.now() < backBlockedUntil) return;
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
        if (green) togglePlayer();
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
          if (viewing.opened) sendAction(action);
        } else controlMedia(action, null, viewing.player.querySelector('video'), showStatus);
        return;
      }

      var direction = arrowName(event);
      if (!episodesOpen() && (direction === 'ArrowUp' || direction === 'ArrowDown')) {
        event.preventDefault();
        event.stopPropagation();
        window.scrollBy(0, Math.round(window.innerHeight * (direction === 'ArrowDown' ? 0.55 : -0.55)));
        return;
      }
      remote.handle(event);
    }, true);
  }

  function start() {
    if (!document.body || !document.head) return;
    path = location.pathname.match(/^\/([a-z0-9]+)\/(b|c|home)\/ivdid(?:\/|$)/i);
    if (!/^(www\.)?ivdid\.com$/i.test(location.hostname) || !path) return;

    if (document.readyState === 'loading') {
      var featuredGrid = document.querySelector('.gr[data-suite="genre"][data-genre="29"]');
      var visibleCount = featuredGrid && Number(featuredGrid.getAttribute('data-depuis'));
      var catalogueReady = featuredGrid && visibleCount > 0 && featuredGrid.querySelectorAll('a.c__titre').length >= visibleCount;
      var playerReady = path[2] === 'b' && document.querySelector('.lecteur__jouer');
      if (!catalogueReady && !playerReady) return;
    }

    if (startupObserver) startupObserver.disconnect();
    document.removeEventListener('DOMContentLoaded', start);
    if (window.__filmsTvLoaded || document.getElementById('films-tv-styles')) return;
    window.__filmsTvLoaded = true;
    base = '/' + path[1];
    featuredUrl = base + '/c/ivdid/29/0';
    homeUrl = base + '/home/ivdid';
    mountStyles();
    if (path[2] === 'b') mountPlayerControls();
    else mountCatalogue();
  }

  if (window.parent !== window && location.protocol === 'https:' && !catalogueOrigin.test(location.origin)) {
    mountEmbeddedPlayer();
    return;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
    startupObserver = new MutationObserver(start);
    startupObserver.observe(document, { childList: true, subtree: true });
  }
  start();
}());
