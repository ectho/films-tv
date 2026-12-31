// Run with Node and Playwright. All pages, posters and player interactions are local fixtures.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const mod = fs.readFileSync(path.join(__dirname, '..', 'tv.js'), 'utf8');
const config = require('../package.json');
const launcher = fs.readFileSync(path.join(__dirname, '..', 'start.html'), 'utf8');
const url = 'https://ivdid.com/2alhobzy6/c/ivdid/29/0';
const base = url.split('/c/')[0];
const entries = Array.from({length:221}, (_, i) => ({
  title:'Titre ' + i + ' (2026)', id:1000 + i, poster:'/affiche' + i + '.jpg',
  link:base + '/b/ivdid/' + (600000 + i)
}));
const poster = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="90"><rect width="60" height="90" fill="#429"/></svg>';
const card = m => '<div class="c"><a class="aff"><img src="' + m.poster + '"></a>' +
  '<a class="c__titre" href="' + m.link + '">' + m.title + '</a></div>';
const home = '<div class="gr" data-suite="genre" data-genre="29" data-total="221" data-depuis="20">' +
  entries.slice(0,20).map(card).join('') + '</div>';
const detail = '<div class="fh"><div class="lecteur"><iframe class="lecteur__film" src="https://video.test/1"></iframe></div>' +
  '<div data-serie="1"><button data-episode="1" aria-current="true">1</button><button data-episode="2">2</button></div>' +
  '<div class="fh__identite"><h1>Série</h1></div></div>' +
  '<script>document.querySelectorAll("[data-episode]").forEach(b=>b.onclick=()=>{' +
  'document.querySelector("[data-episode][aria-current]").removeAttribute("aria-current");b.setAttribute("aria-current","true");' +
  'const old=document.querySelector("iframe"),n=old.cloneNode(false);n.src="https://video.test/"+b.dataset.episode;old.replaceWith(n)});</script>';
// The video element is present before JW has loaded any metadata.
// Only a play request to the controller can start the virtual clock.
const embedded = `<div id="player"><video></video></div><script>
  window.t=0;
  window.mode="idle";
  window.rawPlays=0;
  window.earlySeek=false;
  window.plays=0;
  document.querySelector("video").play=()=>{ rawPlays++; };
  window.jwplayer=()=>({
    getDuration:()=>mode==="idle" ? 0 : 3600,
    getPosition:()=>t,
    getState:()=>mode,
    play:()=>{
      plays++;
      mode="playing";
      setTimeout(()=>{if(mode==="playing" && t===0) t=0.1;}, 350);
    },
    pause:()=>mode="paused",
    seek:n=>{ if(n===20 && t===0) earlySeek=true; t=n; }
  });
</script>`;

async function test() {
  const browser = await chromium.launch({
    executablePath:process.env.CHROMIUM || undefined,
    args:['--disable-site-isolation-trials']
  });
  try {
    const page = await browser.newPage({ viewport:{width:1280,height:720} });
    page.setDefaultTimeout(7500);
    const errors = [];
    let fallback = false, waiting = false, fail = false;
    page.on('pageerror', err => errors.push(err.message));
    await page.route('**/*', async route => {
      const u = new URL(route.request().url());
      const html = body => route.fulfill({ contentType:'text/html; charset=utf-8', body:'<!doctype html>' + body });
      if (u.href === config.websiteURL) return route.fulfill({ contentType:'text/html; charset=utf-8', body:launcher });
      if (u.hostname === 'video.test') return html(waiting ? '<p>Chargement</p>' : embedded);
      if (u.hostname === 'image.tmdb.org') {
        if (u.pathname.endsWith('/w342/affiche160.jpg')) return route.fulfill({status:404,body:''});
        if (u.pathname.endsWith('/w185/affiche160.jpg')) fallback = true;
        return route.fulfill({ contentType:'image/svg+xml', body:poster });
      }
      if (u.origin !== new URL(url).origin) return route.abort();
      if (u.href === url) return html(home);
      if (u.pathname.includes('/b/ivdid/')) return html(detail);
      if (u.pathname.endsWith('/api_category.php')) {
        const i = Number(u.searchParams.get('offset'));
        if (fail) { fail = false; return route.fulfill({status:503,body:''}); }
        return route.fulfill({json:{total:221,hasMore:i+20<221,films:entries.slice(i,i+20)}});
      }
      if (u.pathname.endsWith('/api_search.php')) return route.fulfill({json:{films:[entries[20]],total:1,hasMore:false}});
      return html('');
    });
    // Model a TV that exposes IntersectionObserver but no longer fires callbacks.
    await page.addInitScript({content:
      'window.IntersectionObserver=class {observe(){} unobserve(){} disconnect(){}};' + mod});
    const key = async (...keys) => { for (const k of keys) await page.keyboard.press(k); };
    const samsung = (code, where=page) => where.evaluate(keyCode => {
      window.dispatchEvent(new KeyboardEvent('keydown',{keyCode,bubbles:true,cancelable:true}));
    }, code);
    const focused = i => page.waitForFunction(index =>
      document.querySelector('.films-tv__selected')?._index === index, i);
    const onDetail = () => page.waitForSelector('.ftv-detail:not([hidden]) .films-tv__selected');
    const inPlayer = async () => {
      await page.waitForFunction(() => document.activeElement?.tagName === 'IFRAME');
      const f = page.frames().find(frame => frame.url().startsWith('https://video.test/'));
      await f.waitForFunction(() => window.mode === 'playing');
      assert.ok(await page.locator('.ftv-detail').isHidden());
      assert.equal((await page.locator('.lecteur__film').boundingBox()).height, 720);
      return f;
    };
    await page.goto(config.websiteURL, {waitUntil:'commit'});
    await page.waitForURL(url);
    await focused(0);
    await page.evaluate(() => localStorage.setItem('films-tv-progression-v2','[]'));
    await samsung(39);
    await focused(1);
    await page.evaluate(() => document.activeElement.blur());
    await samsung(37);
    await focused(0);
    await key('ArrowUp','ArrowRight','Enter');
    await page.waitForSelector('.ftv-grid a.films-tv__selected');
    await key('ArrowRight','ArrowRight','ArrowRight','ArrowRight');
    await focused(4);
    for (let i=10; i<=220; i+=6) {
      await samsung(40);
      await focused(i);
      if (i===160) {
        await page.waitForSelector('.ftv-grid a:nth-child(161) img.ftv-loaded');
        assert.ok(fallback);
      }
    }
    await page.waitForSelector('.ftv-grid a:last-child img.ftv-loaded');
    assert.equal(await page.locator('.ftv-grid a').count(),221);
    assert.ok(await page.locator('.ftv-grid img').count() <= 24);
    assert.equal(await page.locator('.ftv-grid a:first-child img').count(),0);
    await key('Enter');
    await onDetail();
    await key('Enter','ArrowDown','Enter');
    let player = await inPlayer();
    assert.equal(player.url(),'https://video.test/2');
    assert.equal(await player.evaluate(() => window.rawPlays),0);
    await player.evaluate(() => {window.mode = 'buffering';});
    await samsung(13, player);
    assert.deepEqual(await player.evaluate(() => [window.mode,window.plays]),['playing',2]);
    await samsung(39, player);
    await samsung(417, player);
    await samsung(10252, player);
    const paused = await player.evaluate(() => [window.mode,window.t]);
    assert.equal(paused[0],'paused');
    assert.ok(paused[1]>=20 && paused[1]<21);
    await samsung(10009,player);
    await onDetail();
    assert.match(await page.locator('.ftv-play').innerText(),/Ép. 2.*00:20/);
    assert.equal(await page.evaluate(() => localStorage.getItem('films-tv-progression-v2')), '[]');
    assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('films-tv-progression-t4')).length));
    await key('Enter');
    player = await inPlayer();
    assert.equal(player.url(),'https://video.test/2');
    await player.waitForFunction(() => window.t===20);
    assert.equal(await player.evaluate(() => window.earlySeek),false);
    await samsung(403,player);
    await page.waitForURL(url);
    await focused(220);
    await samsung(10009);
    assert.equal(await page.locator('.ftv-shelf h2').first().textContent(),'Reprendre la lecture');
    await key('ArrowUp','ArrowRight','ArrowRight','Enter');
    assert.equal(await page.locator('.ftv-tile').count(),12);
    fail = true;
    await key('Enter');
    await page.waitForSelector('.ftv-pages .films-tv__selected');
    await key('Enter');
    await focused(0);
    await samsung(10009);
    await key('ArrowUp','ArrowRight','Enter');
    await page.locator('.ftv input').fill('Titre 20');
    await key('Enter');
    await page.waitForSelector('.ftv-grid a.films-tv__selected');
    assert.equal(await page.locator('.ftv-grid a').getAttribute('href'),entries[20].link);
    waiting = true;
    await key('Enter');
    await onDetail();
    await key('Enter','Enter');
    await page.waitForSelector('.films-tv__theatre');
    await samsung(10009);
    await onDetail();
    assert.deepEqual(errors,[]);
    console.log('OK • démarrage T4, 221 titres, affiches, sélection, genres, recherche, démarrage sans durée, épisodes, commandes, reprise et retour');
  } finally { await browser.close(); }
}

test().catch(error => { console.error(error); process.exitCode = 1; });
