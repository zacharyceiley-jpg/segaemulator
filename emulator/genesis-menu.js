(function () {
  'use strict';

  const SELECTED_KEY = 'genesis-menu-selected';
  let homeRoot = null;
  const $ = (selector) => homeRoot.querySelector(selector);
  const safeArt = (value) => {
    const url = String(value || '').trim();
    return /^https:\/\//i.test(url) || /^data:image\/(png|jpeg|webp|gif);base64,/i.test(url) ? url : '';
  };

  function boot() {
    const bootCard = document.getElementById('boot-card');
    if (!bootCard || document.documentElement.dataset.emulatorConsole !== 'sega') return;
    const browser = $('rom-browser');
    if (!browser) return;

    const style = document.createElement('style');
    style.textContent = `
      #genesis-home { width:100%; color:var(--text-1,#fff); }
      #genesis-home .gh-top { display:flex; gap:14px; align-items:center; justify-content:space-between; flex-wrap:wrap; margin:0 0 22px; }
      #genesis-home .gh-heading { margin:0; font-size:clamp(1.2rem,2.6vw,1.8rem); letter-spacing:-.04em; }
      #genesis-home .gh-sub { margin:5px 0 0; color:var(--text-2,#aaa); font-size:.9rem; }
      #genesis-home .gh-search { flex:1 1 240px; max-width:420px; min-width:180px; padding:13px 16px; border-radius:13px; border:1px solid var(--hairline-strong, #555); background:var(--surface-1,#222); color:var(--text-1,#fff); font:inherit; outline:none; }
      #genesis-home .gh-search:focus { border-color:var(--accent-bright,#e94560); box-shadow:0 0 0 3px var(--accent-bright-ring,rgba(233,69,96,.2)); }
      #genesis-home .gh-stage { position:relative; overflow:hidden; padding:22px 0 18px; border-radius:20px; background:radial-gradient(ellipse at 50% 42%,rgba(233,69,96,.17),transparent 58%); }
      #genesis-home .gh-track { display:flex; align-items:center; justify-content:center; gap:clamp(10px,2vw,26px); min-height:310px; padding:8px max(5vw,20px) 18px; overflow-x:auto; overscroll-behavior-x:contain; scroll-snap-type:x mandatory; scrollbar-width:thin; }
      #genesis-home .gh-card { flex:0 0 clamp(150px,18vw,220px); width:clamp(150px,18vw,220px); border:1px solid rgba(255,255,255,.13); padding:0; overflow:hidden; border-radius:14px; background:#15171d; color:white; cursor:pointer; opacity:.58; transform:scale(.84); transition:transform .22s ease,opacity .22s ease,box-shadow .22s ease; scroll-snap-align:center; text-align:left; box-shadow:0 12px 28px rgba(0,0,0,.28); }
      #genesis-home .gh-card[aria-current="true"] { opacity:1; transform:scale(1.08); border-color:var(--accent-bright,#e94560); box-shadow:0 18px 48px rgba(0,0,0,.48),0 0 0 2px var(--accent-bright-ring,rgba(233,69,96,.25)); z-index:1; }
      #genesis-home .gh-art { display:grid; place-items:center; aspect-ratio:3/4; background:linear-gradient(145deg,#292d3a,#101116); overflow:hidden; }
      #genesis-home .gh-art img { width:100%; height:100%; object-fit:cover; }
      #genesis-home .gh-art span { padding:18px; text-align:center; font-weight:800; line-height:1.25; }
      #genesis-home .gh-card-name { display:block; padding:11px 12px 13px; font-size:.88rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      #genesis-home .gh-details { text-align:center; min-height:78px; padding:4px 16px 0; }
      #genesis-home .gh-title { margin:0; font-size:clamp(1.15rem,2.5vw,1.65rem); font-weight:800; }
      #genesis-home .gh-meta { margin:7px 0 0; color:var(--text-2,#aaa); font-size:.85rem; }
      #genesis-home .gh-actions { display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin:12px 0 0; }
      #genesis-home .gh-btn { border:1px solid var(--hairline-strong,#555); background:var(--surface-1,#222); color:var(--text-1,#fff); border-radius:11px; padding:11px 17px; font:inherit; font-weight:700; cursor:pointer; }
      #genesis-home .gh-btn.primary { background:var(--accent-bright,#e94560); color:white; border-color:transparent; }
      #genesis-home .gh-btn:focus-visible,#genesis-home .gh-card:focus-visible { outline:3px solid var(--accent-bright,#e94560); outline-offset:4px; }
      #genesis-home .gh-empty { padding:42px 12px; text-align:center; color:var(--text-2,#aaa); }
      #genesis-home .gh-controls { margin:22px 0 0; padding:14px 16px; border:1px solid var(--hairline,#444); border-radius:14px; color:var(--text-2,#aaa); font-size:.85rem; }
      #genesis-home .gh-controls strong { color:var(--text-1,#fff); }
      #genesis-home .gh-key { display:inline-block; padding:2px 7px; margin:2px; border:1px solid var(--hairline-strong,#555); border-radius:5px; background:var(--surface-2,#333); color:var(--text-1,#fff); font:600 .78rem ui-monospace,monospace; }
      @media(max-width:600px) { #genesis-home .gh-track { justify-content:flex-start; min-height:245px; } #genesis-home .gh-card { flex-basis:150px; width:150px; } #genesis-home .gh-card[aria-current="true"] { transform:scale(1.02); } }
      @media(prefers-reduced-motion:reduce) { #genesis-home .gh-card { transition:none; } }
    `;
    document.head.appendChild(style);

    const home = document.createElement('section');
    home.id = 'genesis-home';
    home.setAttribute('aria-label','Sega Genesis game library');
    home.innerHTML = `
      <div class="gh-top">
        <div><h2 class="gh-heading">Your game library</h2><p class="gh-sub">Choose a cartridge to start playing.</p></div>
        <input class="gh-search" id="gh-search" type="search" placeholder="Search games…" aria-label="Search Genesis games" autocomplete="off">
      </div>
      <div class="gh-stage"><div class="gh-track" id="gh-track" aria-label="Game carousel"></div></div>
      <div class="gh-details"><h3 class="gh-title" id="gh-title">Loading games…</h3><p class="gh-meta" id="gh-meta">SEGA Genesis · Mega Drive</p></div>
      <div class="gh-actions"><button class="gh-btn primary" id="gh-play" type="button">Play selected game</button><button class="gh-btn" id="gh-prev" type="button" aria-label="Previous game">←</button><button class="gh-btn" id="gh-next" type="button" aria-label="Next game">→</button></div>
      <div class="gh-controls"><strong>Keyboard:</strong> Navigate menu with <span class="gh-key">←</span><span class="gh-key">→</span>, select with <span class="gh-key">Enter</span>. In-game controls: D-pad <span class="gh-key">Arrow keys</span>, A <span class="gh-key">Z</span>, B <span class="gh-key">X</span>, C <span class="gh-key">C</span>, X/Y/Z <span class="gh-key">A</span>/<span class="gh-key">S</span>/<span class="gh-key">D</span>, Start <span class="gh-key">Enter</span>.</div>
    `;
    bootCard.appendChild(home);
    homeRoot = home;
    browser.hidden = true;

    let games = [];
    let visible = [];
    let selected = 0;

    const track = $('#gh-track');
    const search = $('#gh-search');
    const title = $('#gh-title');
    const meta = $('#gh-meta');
    const play = $('#gh-play');

    function draw() {
      track.replaceChildren();
      if (!visible.length) {
        const empty = document.createElement('div');
        empty.className = 'gh-empty';
        empty.textContent = games.length ? 'No games match that search.' : 'Loading the game library…';
        track.appendChild(empty);
        title.textContent = 'No game selected';
        meta.textContent = '';
        play.disabled = true;
        return;
      }
      selected = Math.max(0,Math.min(selected,visible.length-1));
      play.disabled = false;
      visible.forEach((game,index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'gh-card';
        card.setAttribute('aria-current',index===selected?'true':'false');
        card.setAttribute('aria-label','Select '+(game.title||game.name));
        const art = document.createElement('div');
        art.className = 'gh-art';
        const src = safeArt(game.thumbnailUrl);
        if (src) {
          const img = document.createElement('img');
          img.loading = 'lazy';
          img.alt = (game.title||game.name)+' cover art';
          img.src = src;
          img.onerror = () => { img.remove(); const fallback=document.createElement('span'); fallback.textContent=game.title||game.name; art.appendChild(fallback); };
          art.appendChild(img);
        } else {
          const fallback = document.createElement('span');
          fallback.textContent = game.title||game.name;
          art.appendChild(fallback);
        }
        const name = document.createElement('span');
        name.className = 'gh-card-name';
        name.textContent = game.title||game.name;
        card.append(art,name);
        card.addEventListener('click',()=>{ selected=index; update(); });
        card.addEventListener('dblclick',()=>startGame());
        track.appendChild(card);
      });
      updateDetails();
    }

    function updateDetails() {
      const game=visible[selected];
      if (!game) return;
      title.textContent=game.title||game.name;
      meta.textContent='SEGA Genesis · '+(game.fileExtension||'.md');
      [...track.children].forEach((card,index)=>{
        card.setAttribute('aria-current',index===selected?'true':'false');
      });
      const current=track.children[selected];
      if (current) current.scrollIntoView({block:'nearest',inline:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
    function update(){ updateDetails(); }
    function startGame(){
      const game=visible[selected];
      if(game) browser.loadRom(game);
    }
    function move(delta){
      if(!visible.length)return;
      selected=(selected+delta+visible.length)%visible.length;
      update();
    }
    search.addEventListener('input',()=>{
      const q=search.value.trim().toLocaleLowerCase();
      visible=games.filter(g=>String(g.title||g.name||'').toLocaleLowerCase().includes(q));
      selected=0;draw();
    });
    $('#genesis-home','#gh-play').addEventListener('click',startGame);
    $('#gh-prev').addEventListener('click',()=>move(-1));
    $('#gh-next').addEventListener('click',()=>move(1));
    search.addEventListener('keydown',event=>{ if(event.key==='Escape'){search.value='';search.dispatchEvent(new Event('input'));search.blur();} });
    home.addEventListener('keydown',event=>{
      if(event.target===search)return;
      if(event.key==='ArrowRight'){event.preventDefault();move(1);}
      if(event.key==='ArrowLeft'){event.preventDefault();move(-1);}
      if(event.key==='Enter' && event.target!==play && !event.target.closest('button')){event.preventDefault();startGame();}
    });

    function ready(){
      games=Array.isArray(browser.allRoms)?browser.allRoms.slice():[];
      visible=games.slice();
      draw();
    }
    browser.addEventListener('rom-list-ready',ready);
    if(browser.allRoms && browser.allRoms.length) ready();
    else if(typeof browser.openBrowser==='function') browser.openBrowser();
  }

  function waitForGenesisBrowser() {
    const attempt = () => {
      if (document.documentElement.dataset.emulatorConsole !== 'sega') return false;
      if (document.querySelector('#genesis-home')) return true;
      if (document.querySelector('#boot-card rom-browser')) { boot(); return true; }
      return false;
    };
    if (attempt()) return;
    const observer = new MutationObserver(() => {
      if (attempt()) observer.disconnect();
    });
    observer.observe(document.getElementById('boot') || document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',waitForGenesisBrowser,{once:true});
  else waitForGenesisBrowser();
})();