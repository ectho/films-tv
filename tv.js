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

  var css = `
.films-tv[hidden],.films-tv-player[hidden],.films-tv [hidden],.films-tv-player [hidden]{display:none!important}
.films-tv,.films-tv-player{font:400 18px/1.35 Arial,sans-serif;color:#f7f5f0;text-align:left;letter-spacing:normal;color-scheme:dark}
.films-tv *,.films-tv-player *{box-sizing:border-box}
.films-tv{position:fixed;inset:0;top:0;right:0;bottom:0;left:0;z-index:2147483600;background:#111720;overflow:auto;overscroll-behavior:contain}
.films-tv__inner{max-width:1800px;margin:auto;padding:28px 4vw 32px}
.films-tv__bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
.films-tv__brand{color:#fff3dd;font-size:27px;font-weight:700;letter-spacing:-.03em}
.films-tv__actions,.films-tv__form,.films-tv__pagination,.films-tv-player__actions{display:flex;align-items:center}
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
.films-tv-player{position:fixed;z-index:2147483605;bottom:20px;right:24px;padding:8px;border:1px solid #485565;border-radius:12px;background:#111720}
.films-tv-player.films-tv-player--theatre{top:20px;bottom:auto}
.films-tv-player__status{margin:0 5px 8px;font-size:16px;max-width:430px;color:#f7f5f0}
.lecteur.films-tv__theatre{position:fixed!important;z-index:2147483599!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;padding:0!important;margin:0!important;max-width:none!important;max-height:none!important;border-radius:0!important;background:#000!important}
.lecteur.films-tv__theatre .lecteur__film,.lecteur:-webkit-full-screen .lecteur__film{width:100%!important;height:100%!important;top:0!important;left:0!important}
.lecteur:fullscreen .lecteur__film{width:100%!important;height:100%!important;top:0!important;left:0!important}
@media(max-width:850px){.films-tv__grid{grid-template-columns:repeat(4,minmax(0,1fr))}.films-tv__heading{font-size:27px}}
@media(max-width:560px){.films-tv__grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-gap:14px}.films-tv__bar,.films-tv__results{align-items:flex-start;flex-direction:column}.films-tv__brand{margin-bottom:14px}.films-tv__status{margin:5px 0 0;text-align:left}.films-tv-player{bottom:12px;right:12px}.films-tv button,.films-tv-player button{font-size:15px}}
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
      if (url.protocol === 'https:' && (url.origin === location.origin || url.hostname === 'image.tmdb.org') &&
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
  function backKey(event) { return event.keyCode === 10009 || event.key === 'Escape' || event.key === 'GoBack'; }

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
    var state = { mode: 'featured', term: '', films: [], offset: 0, total: total, more: true, busy: false, xhr: null, requestId: 0, failed: false };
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
    var originalButton = button('Ouvrir le site', showOriginal);
    var reopen = button('Revenir à Films TV', showPanel, { class: 'films-tv__primary' });
    var switcher = append(element('div', { class: 'films-tv-player', hidden: '' }), [reopen]);
    var searchForm = append(element('form', { class: 'films-tv__form', role: 'search' }), [search, searchButton]);
    var actions = append(element('div', { class: 'films-tv__actions' }), [featuredButton, originalButton]);
    var bar = append(element('div', { class: 'films-tv__bar' }), [element('span', { class: 'films-tv__brand' }, 'Films TV'), actions]);
    var results = append(element('div', { class: 'films-tv__results' }), [heading, status]);
    var pagination = append(element('div', { class: 'films-tv__pagination' }), [moreButton, retryButton]);
    append(content, [bar, searchForm, results, grid, pagination]);
    panel.appendChild(content);
    append(document.body, [panel, switcher]);
    var remote = remoteControls(panel, function () { return grid.querySelector('a') || search; });

    function showOriginal() {
      panel.hidden = true;
      document.body.style.overflow = previousOverflow;
      switcher.hidden = false;
      focus(reopen);
    }

    function showPanel() {
      switcher.hidden = true;
      panel.hidden = false;
      document.body.style.overflow = 'hidden';
      remote.select(grid.querySelector('a') || search);
    }

    function createCard(movie) {
      var card = element('a', { class: 'films-tv__card', href: movie.href, tabindex: '0' });
      var poster = append(element('div', { class: 'films-tv__poster', 'aria-hidden': 'true' }), [element('span', {}, '▶︎')]);
      if (movie.poster) {
        var image = element('img', { alt: '', loading: 'lazy', decoding: 'async' });
        image.addEventListener('error', function () { image.remove(); });
        image.src = movie.poster;
        poster.appendChild(image);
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
            mode: state.mode, term: state.term, films: state.films, offset: state.offset,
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

    function begin(mode, term) {
      abortCurrent();
      state.mode = mode;
      state.term = term;
      state.films = [];
      state.offset = 0;
      state.total = 0;
      state.more = true;
      state.failed = false;
      grid.textContent = '';
      heading.textContent = mode === 'search' ? 'Résultats pour « ' + term + ' »' : 'À l’affiche';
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
        (searching && before === 0 && activated === searchButton);
      var params = { offset: state.offset, limit: batch };
      if (searching) params.searchword = state.term;
      else params.catid = 29;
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
        if (focusAfterLoad) remote.select(grid.children[before] || grid.lastElementChild || search);
      }

      function fail() {
        state.busy = false;
        state.failed = true;
        state.xhr = null;
        updateStatus();
        if (focusAfterLoad) remote.select(retryButton);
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

    function restore() {
      try {
        var saved = JSON.parse(sessionStorage.getItem(storageKey));
        if (!saved || Date.now() - saved.time > 7200000 || !Array.isArray(saved.films)) return null;
        sessionStorage.removeItem(storageKey);
        var savedTerm = String(saved.term || '').slice(0, 120);
        begin(saved.mode === 'search' && savedTerm ? 'search' : 'featured', savedTerm);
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
      if (redKey(event)) { event.preventDefault(); event.stopPropagation(); showPanel(); return; }
      if (panel.hidden && document.activeElement === reopen && selectKey(event)) {
        event.preventDefault(); event.stopPropagation(); showPanel(); return;
      }
      if (panel.hidden) return;
      if (backKey(event)) {
        if (document.activeElement === search || state.mode !== 'search') return;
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

  function mountPlayerControls() {
    var toolbar = element('div', { class: 'films-tv-player', 'aria-label': 'Commandes du film' });
    var status = element('p', { class: 'films-tv-player__status', role: 'status', hidden: '' });
    var viewing = null;
    function goToCatalogue() { location.replace(featuredUrl); }
    var catalogue = button('Retour au catalogue', goToCatalogue);
    var play = button('Lecture en plein écran', togglePlayer, { class: 'films-tv__primary' });
    var bar = append(element('div', { class: 'films-tv-player__actions' }), [catalogue, play]);
    append(toolbar, [status, bar]);
    document.body.appendChild(toolbar);
    var remote = remoteControls(toolbar, function () { return play; });
    remote.select(play);

    function fullscreenElement() {
      return document.fullscreenElement || document.webkitFullscreenElement || document.webkitCurrentFullScreenElement;
    }

    function focusPlayer(player) {
      var frame = player.querySelector('iframe.lecteur__film');
      if (frame) frame.focus();
    }

    function leaveTheatre() {
      if (viewing.overflow === null) return;
      viewing.player.classList.remove('films-tv__theatre');
      toolbar.classList.remove('films-tv-player--theatre');
      catalogue.hidden = false;
      document.body.style.overflow = viewing.overflow;
      viewing.overflow = null;
    }

    function showCommands() {
      leaveTheatre();
      viewing = null;
      play.textContent = 'Lecture en plein écran';
      remote.select(play);
    }

    function onFullscreenChange() {
      if (!viewing) return;
      if (fullscreenElement()) {
        leaveTheatre();
        focusPlayer(viewing.player);
      } else if (viewing.overflow === null) {
        showCommands();
      }
    }

    function togglePlayer() {
      if (fullscreenElement()) {
        var exit = document.exitFullscreen || document.webkitExitFullscreen || document.webkitCancelFullScreen;
        if (exit) exit.call(document);
        return;
      }
      if (viewing) { showCommands(); return; }
      var player = document.querySelector('.lecteur');
      if (!player) {
        status.hidden = false;
        status.textContent = 'Le lecteur est introuvable sur cette fiche.';
        return;
      }
      status.hidden = true;
      var session = { player: player, overflow: null };
      viewing = session;
      play.textContent = 'Quitter le plein écran';
      var trigger = player.querySelector('button.lecteur__jouer, a.lecteur__jouer[href]');
      if (trigger && !player.classList.contains('joue')) trigger.click();

      function expandVisually() {
        if (viewing !== session || fullscreenElement()) return;
        session.overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        player.classList.add('films-tv__theatre');
        toolbar.classList.add('films-tv-player--theatre');
        catalogue.hidden = true;
        focusPlayer(player);
      }

      var enter = player.requestFullscreen || player.webkitRequestFullscreen || player.webkitRequestFullScreen;
      if (!enter) { expandVisually(); return; }
      try {
        var result = enter.call(player);
        if (result && result.then) result.then(expandVisually, expandVisually);
        else setTimeout(expandVisually, 600);
      } catch (ignore) {
        expandVisually();
      }
    }

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    window.addEventListener('blur', function () {
      setTimeout(function () {
        var active = document.activeElement;
        if (!viewing && !fullscreenElement() && active && active.matches('.lecteur iframe.lecteur__film')) {
          remote.select(remote.current());
        }
      }, 0);
    });

    window.addEventListener('keydown', function (event) {
      if (event.isComposing) return;
      var active = document.activeElement;
      if (active && (active.isContentEditable || active.matches('input,textarea,select'))) return;

      var back = backKey(event);
      var green = greenKey(event);
      if (back || green || redKey(event)) {
        event.preventDefault();
        event.stopPropagation();
        if (event.repeat) return;
        if (green || (back && (viewing || fullscreenElement()))) togglePlayer();
        else goToCatalogue();
        return;
      }
      if (viewing || fullscreenElement()) {
        if (viewing && viewing.overflow !== null && toolbar.contains(active)) remote.handle(event);
        return;
      }

      var direction = arrowName(event);
      if (direction === 'ArrowUp' || direction === 'ArrowDown') {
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
    if (window.__filmsTvLoaded) return;
    window.__filmsTvLoaded = true;
    base = '/' + path[1];
    featuredUrl = base + '/c/ivdid/29/0';
    homeUrl = base + '/home/ivdid';
    mountStyles();
    if (path[2] === 'b') mountPlayerControls();
    else mountCatalogue();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
    startupObserver = new MutationObserver(start);
    startupObserver.observe(document, { childList: true, subtree: true });
  }
  start();
}());
