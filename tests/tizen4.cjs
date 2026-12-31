// Offline launch and remote-control checks, including a delayed first injection.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const config = require('../package.json');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const source = read(config.main);
const start = new URL(config.websiteURL);
const url = 'https://ivdid.com/2alhobzy6/c/ivdid/29/0';
const films = Array.from({length:48}, (_, i) => ({
  link:'/2alhobzy6/b/ivdid/' + (5000 + i), title:'Titre ' + i, id:i+1
}));
const cards = films.slice(0,20).map(m => '<a class="c__titre" href="' + m.link + '">' + m.title + '</a>');
const grid = '<div class="gr" data-suite="genre" data-genre="29" data-total="48" data-depuis="20">';
const complete = grid + cards.join('') + '</div>';
const legacy = `
  // Older TVs ignore preventScroll and cannot lay out CSS Grid.
  var originalFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function () { originalFocus.call(this); };
  var support = CSS.supports.bind(CSS);
  CSS.supports = function (prop, val) {
    return prop === 'display' && val === 'grid' ? false : support(prop, val);
  };
`;
assert.doesNotMatch(source, /display\s*:\s*(inline-)?grid\b/);
assert.equal(decodeURIComponent(start.pathname), '/module/gh/ectho/films-tv@tizen4/start.html');
assert.equal(start.origin, 'http://127.0.0.1:8081');
assert.equal(config.packageType, 'mods');

async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  const errors = [];
  const newPage = async () => {
    const page = await browser.newPage({viewport:{width:1280,height:720}});
    page.setDefaultTimeout(5000);
    page.on('pageerror', e => errors.push(e.message));
    return page;
  };
  const html = (r, body) => r.fulfill({ contentType:'text/html; charset=utf-8', body });
  try {
    const page = await newPage();
    let starts = 0, visits = 0;
    const nav = async (...keys) => { for (const key of keys) await page.keyboard.press(key); };
    const selected = index => page.waitForFunction(
      i => document.querySelector('.films-tv__selected')?._index === i, index);
    const sizes = [{width:1280,height:720},{width:1920,height:1080}];
    const layout = async (selector, cols, rows) => {
      const boxes = await page.locator(selector).evaluateAll(els => els.map(el => {
        const {top, left, right, bottom, width} = el.getBoundingClientRect();
        return {top, left, right, bottom, width};
      }));
      assert.ok(boxes.length >= cols*rows);
      const screen = page.viewportSize();
      for (let i=0; i<cols*rows; i++) {
        const b = boxes[i];
        assert.ok(b.left > 0 && b.right < screen.width && b.top > 0 && b.bottom <= screen.height);
        assert.ok(b.width < screen.width/cols);
        if (i%cols) {
          assert.equal(b.top, boxes[i-1].top);
          assert.ok(b.left > boxes[i-1].right);
        }
        if (i>=cols) {
          assert.ok(b.top > boxes[i-cols].bottom);
          assert.equal(b.left, boxes[i-cols].left);
        }
      }
    };
    await page.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.origin === start.origin) {
        starts++;
        return html(r, read('start.html'));
      }
      if (u.href === url) {
        visits++;
        return html(r, '<!doctype html><body><main></main></body>');
      }
      if (u.pathname.endsWith('/api_category.php')) {
        const from = Number(u.searchParams.get('offset'));
        const slice = films.slice(from, from+20);
        return new Promise(resolve => setTimeout(resolve, 200)).then(() => r.fulfill({
          json:{ films:slice, hasMore:from+slice.length<films.length, total:films.length }
        }));
      }
      return html(r, '');
    });
    // The local page appears first. No remote site before TizenBrew caches the script.
    await page.addInitScript({content:legacy + 'if (location.origin === "https://ivdid.com") {\n' + source + '\n}'});
    await page.goto(start.href);
    assert.equal(visits, 0);
    await page.waitForSelector('#status');
    await page.evaluate(source).catch(e => { if (!/context was destroyed/i.test(e.message)) throw e; });
    await page.waitForURL(url);
    await page.evaluate(source); // repeated injection must not register the keys twice
    await page.evaluate(first => { document.querySelector('main').innerHTML = first; }, grid+cards[0]+'</div>');
    await page.waitForTimeout(100);
    assert.equal(await page.locator('.ftv').count(),0);
    await page.evaluate(rest => document.querySelector('.gr').insertAdjacentHTML('beforeend', rest), cards.slice(1).join(''));
    await selected(0);
    assert.equal(await page.locator('.ftv-track a').count(),20);
    assert.equal(starts,1);
    assert.equal(visits,1);
    await page.evaluate(() => { document.body.innerHTML = '<header>Site</header>'; });
    await selected(0);
    assert.equal(await page.locator('.ftv').count(),1);
    assert.ok((await page.locator('.ftv-version').textContent()).includes(config.version));
    console.log('OK · premier lancement, titres tardifs, un seul menu après remplacement de la page');

    await nav('ArrowUp','ArrowRight','Enter');
    await selected(0);
    for (const size of sizes) {
      await page.setViewportSize(size);
      await layout('.ftv-grid a',6,2);
    }
    await nav('ArrowRight','ArrowRight','ArrowRight','ArrowRight','ArrowRight','ArrowRight');
    await selected(5);
    await nav('ArrowDown','ArrowDown','ArrowDown');
    await selected(23); // initially only 20 titles, preserve the 6th column
    await nav('ArrowUp','ArrowUp','ArrowUp','ArrowUp','ArrowRight','Enter');
    for (const size of sizes) {
      await page.setViewportSize(size);
      await layout('.ftv-tile',4,3);
    }
    const ids = [1,2,4,6,26,7,8,9,10,11,3,12];
    for (let i=0; i<12; i++) {
      const row = Math.floor(i/4), col = row%2 ? 3-i%4 : i%4;
      if (i) await nav(i%4 ? (row%2?'ArrowLeft':'ArrowRight') : 'ArrowDown');
      const index = row*4+col;
      const tile = page.locator('.ftv-tile').nth(index);
      await page.waitForFunction(j => document.querySelectorAll('.ftv-tile')[j].classList.contains('films-tv__selected'),index);
      const label = await tile.evaluate(el=>el.firstChild.textContent);
      const request = page.waitForRequest(r => r.url().includes('api_category.php'));
      await nav('Enter');
      assert.equal(Number(new URL((await request).url()).searchParams.get('catid')),ids[index]);
      await selected(0);
      assert.equal(await page.locator('.ftv-library h2').textContent(),label);
      await layout('.ftv-grid a',6,2);
      await nav('Escape');
      assert.ok(await tile.evaluate(el=>el.classList.contains('films-tv__selected')));
    }
    await page.close();
    console.log('OK · 6 × 2 affiches, 4 × 3 genres, 720p et 1080p, 12 filtres et retour, pagination lente');

    const late = await newPage();
    let requests = 0;
    await late.route('**/*', r => {
      if (r.request().url() === url) {
        requests++;
        return html(r, '<!doctype html><body>' + (requests===1 ? '<div class="mp"></div>' : complete));
      }
      return html(r,'');
    });
    await late.goto(url);
    await late.evaluate('window.MutationObserver=undefined;\n' + source);
    await late.waitForSelector('.ftv-track a.films-tv__selected');
    assert.equal(requests,2);
    await late.close();
    console.log('OK · injection après chargement, grille initiale absente et récupération sans observateur');

    const empty = await newPage();
    let firstRequest = true;
    await empty.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.href === url) return html(r,'<!doctype html><body><div class="mp"></div>');
      if (u.pathname.endsWith('/api_category.php')) {
        if (firstRequest) { firstRequest = false; return r.fulfill({status:503, body:''}); }
        return r.fulfill({json:{films:films.slice(0,20),total:48,hasMore:true}});
      }
      return html(r,'');
    });
    await empty.addInitScript({content:source});
    await empty.goto(url);
    await empty.waitForSelector('.ftv-pages .films-tv__selected');
    await empty.keyboard.press('Enter');
    await empty.waitForSelector('.ftv-shelf a.films-tv__selected');
    assert.equal(await empty.locator('.ftv-track a').count(),20);
    await empty.close();
    console.log('OK · catalogue vide, échec réseau, OK et retour à l’accueil');

    const missed = await newPage();
    let attempts = 0;
    await missed.route('**/*', r => {
      if (r.request().url().startsWith(start.href)) {
        attempts++;
        return html(r,read('start.html'));
      }
      return r.abort();
    });
    await missed.clock.install();
    await missed.goto(start.href);
    await missed.clock.fastForward(6100);
    await missed.waitForURL(start.href+'?retry=1');
    await missed.clock.fastForward(20000);
    assert.equal(attempts,2);
    assert.ok(await missed.locator('#retry').isVisible());
    await missed.keyboard.press('Enter');
    await missed.waitForURL(start.href);
    assert.equal(attempts,3);
    assert.deepEqual(errors,[]);
    console.log('OK · une seule relance automatique puis possibilité de réessayer avec OK');
  } finally { await browser.close(); }
}

run().catch(e=>{console.error(e);process.exitCode=1;});
