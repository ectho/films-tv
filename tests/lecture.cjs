// Reproduce a video that stays in buffering even after stop() and play().
// Only local fixtures are used. No video, stream address or account is required.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const source = fs.readFileSync(path.join(__dirname, '..', 'tv.js'), 'utf8');
const film = 'https://ivdid.com/2alhobzy6/b/ivdid/1234';
const player = 'https://video.test/fiction';
const detail = '<div class="fh"><div class="lecteur"><iframe class="lecteur__film" src="' + player +
  '" allow="fullscreen"></iframe></div><div class="fh__identite"><h1>Test</h1></div></div>';

function fixture(mode) {
  if (mode==='native') {
    return `<div id="player"><video></video></div><script>
      var video=document.querySelector('video'), plays=0;
      Object.defineProperty(video,'error',{get:function(){return {code:3};}});
      video.load=function(){};
      video.play=function(){plays++;return Promise.reject(new DOMException("private-message","NotSupportedError"));};
    </script>`;
  }
  return `<div id="player"><video></video></div><script>
    var mode=${JSON.stringify(mode)},state="idle", t=0, plays=0, stops=0, callbacks={};
    var api={
      getDuration:function(){return 3600;}, getPosition:function(){return t;},
      getState:function(){return state;},
      play:function(){
        plays++;
        if (mode==="ok" || (mode==="slow" && stops)) { state="playing"; t=0.5; return; }
        state="buffering";
        if (mode==="error" && callbacks.error)
          callbacks.error({code:224003,message:"private-message"});
      },
      stop:function(){stops++;state="idle";},
      pause:function(){state="paused";},seek:function(n){t=n;},
      on:function(key,fn){callbacks[key]=fn;},off:function(key){delete callbacks[key];}
    };
    window.jwplayer=function(){return api;};
  </script>`;
}

async function test(browser, mode) {
  const page = await browser.newPage({viewport:{width:1280,height:720}});
  const errors = [];
  let loads = 0;
  page.setDefaultTimeout(4500);
  page.on('pageerror', e => errors.push(e.message));
  await page.clock.install();
  await page.route('**/*', r => {
    const url = r.request().url();
    if (url !== film && url !== player) return r.abort();
    const body = url === film ? detail : fixture(++loads===2 && mode==='recover' ? 'ok' : mode);
    return r.fulfill({ contentType:'text/html; charset=utf-8', body:'<!doctype html>' + body });
  });
  // Inject after Playwright replays the virtual clock on a Back navigation.
  await page.addInitScript({content:'document.addEventListener("DOMContentLoaded",function(){\n'+source+'\n});'});
  const press = async (target, keyCode) => target.evaluate(code =>
    window.dispatchEvent(new KeyboardEvent('keydown',{keyCode:code,bubbles:true,cancelable:true})),keyCode);
  const target = () => page.frames().find(f=>f.url()===player);
  const focus = async () => {
    await page.waitForFunction(()=>document.activeElement?.tagName==='IFRAME');
    const f = target();
    await f.waitForFunction(()=>window.plays>0);
    return f;
  };
  const problem = async f => f.locator('.ftv-command').textContent();
  try {
    await page.goto(film);
    await page.waitForSelector('.ftv-detail:not([hidden])');
    const first = target();
    await press(page,13);
    if (mode==='native') {
      await page.waitForFunction(()=>document.activeElement?.tagName==='IFRAME');
      await page.clock.fastForward(8500);
      assert.match(await problem(first),/Décodage impossible \(3\)/);
      await press(first,13);
      assert.match(await problem(first),/Décodage impossible \(3\)/);
      assert.doesNotMatch(await problem(first),/private-message/);
      assert.deepEqual(errors,[]);
      console.log('OK · native');
      return;
    }
    const f = await focus();
    assert.equal(first, f);
    await page.clock.fastForward(8500);
    assert.equal(loads,1);
    if (mode==='ok') {
      assert.equal(await f.evaluate(()=>state),'playing');
      await press(f,13);
      await page.clock.fastForward(18000);
      assert.equal(await f.evaluate(()=>state),'paused');
      assert.equal(loads,1);
    } else {
      if (mode==='error') {
        assert.match(await problem(f),/JW 224003/);
        assert.doesNotMatch(await problem(f),/private-message/);
      } else assert.match(await problem(f),/Chargement en attente/);
      await press(f,13);
      assert.equal(await f.evaluate(()=>stops),1);
      if (mode==='back') {
        await press(f,10009);
        await page.waitForSelector('.ftv-detail:not([hidden])');
        await page.clock.fastForward(18000);
        assert.ok(await page.locator('.ftv-detail').isVisible());
        assert.equal(await page.locator('.films-tv__theatre').count(),0);
      } else {
        if (mode==='pause') await press(f,19);
        const reload = mode==='slow' || mode==='pause' ? null :
          page.waitForEvent('framenavigated',{ predicate:n=>n.url()===player });
        await page.clock.fastForward(7000);
        if (mode==='slow' || mode==='pause') {
          assert.equal(loads,1);
          assert.equal(await f.evaluate(()=>state),mode==='pause'?'paused':'playing');
        } else {
          await reload;
          const next = await focus();
          assert.notEqual(next,f);
          assert.equal(loads,2);
          assert.equal(await page.locator('iframe').getAttribute('allow'),'fullscreen');
          assert.equal(await page.locator('.films-tv__theatre iframe').count(),1);
          await page.clock.fastForward(16000);
          if (mode==='recover') {
            assert.equal(await next.evaluate(()=>state),'playing');
            assert.ok(await next.locator('.ftv-hud').isHidden());
          } else {
            assert.match(await problem(next),mode==='error'?/JW 224003/:/toujours bloquée/);
            assert.ok(await next.locator('.ftv-hud').isVisible());
            await press(next,13);
            await page.clock.fastForward(30000);
            assert.equal(loads,2);
          }
          await press(next,10009);
          await page.waitForSelector('.ftv-detail:not([hidden])');
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log('OK · '+mode);
  } finally { await page.close(); }
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined,
    args:['--disable-site-isolation-trials']});
  try {
    for (const mode of ['recover','stalled','error','slow','ok','pause','back','native']) await test(browser,mode);
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
