/* ==========================================================================
   Light / dark theme switch

   One shared script for every page. It adds a small sun/moon button at the
   top right of the header. Dark is the default; choosing light is remembered across
   pages and visits. The stored choice is applied before first paint by the
   small inline script in each page's <head>, so there is no flash.
   The colours themselves live in each page's :root[data-theme="light"] block.
   Below 900px it also folds the header links into a Menu button, and it sets
   the shared selection colour and the 44px tap areas for small header and footer links.
   ========================================================================== */
(() => {
  "use strict";

  const KEY = "theme";
  const root = document.documentElement;
  const isLight = () => root.dataset.theme === "light";

  const ICON = `
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <g class="theme-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/></g>
      <path class="theme-moon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>
    </svg>`;

  // a small round button fixed at the top right
  const CSS = `
    .theme-toggle{position:fixed;z-index:60;top:15px;right:var(--edge,20px);width:32px;height:32px;
      display:grid;place-items:center;padding:0;border:1px solid rgba(var(--ink-rgb,239,240,220),.14);border-radius:50%;
      background:rgba(var(--bg-rgb,20,10,21),.55);color:var(--cream,#eff0dc);cursor:pointer;
      -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
      transition:border-color .15s var(--ease-out,cubic-bezier(.16,1,.3,1)),background .15s var(--ease-out,cubic-bezier(.16,1,.3,1)),scale .16s var(--ease-out,cubic-bezier(.16,1,.3,1))}
    .theme-toggle:hover{border-color:rgba(var(--ink-rgb,239,240,220),.5)}
    @media (prefers-reduced-transparency:reduce){.theme-toggle{background:rgb(var(--bg-rgb,20,10,21));-webkit-backdrop-filter:none;backdrop-filter:none}}
    .theme-toggle:focus-visible{outline:2px solid var(--cream,#eff0dc);outline-offset:3px}
    /* show the theme you would switch to: a sun while dark, a moon while light */
    .theme-toggle .theme-moon{display:none}
    [data-theme="light"] .theme-toggle .theme-sun{display:none}
    [data-theme="light"] .theme-toggle .theme-moon{display:inline}
    .has-theme .nav{padding-right:calc(var(--edge,20px) + 48px)}
    /* a 44px tap area around the 32px circle */
    .theme-toggle::before{content:"";position:absolute;inset:-6px}
    /* phones: the circle stays in the header row, level with the name */
    @media (max-width:640px){.theme-toggle{top:19px}}

    /* Menu: below 900px the header has no room for every link, so they fold into one button */
    .nav__menu{display:none}
    @media (max-width:899px){
      .nav__menu{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:-7px 0 -7px auto;padding:0 6px;
        border:0;background:none;color:inherit;font:inherit;font-size:.95rem;cursor:pointer}
      .nav__menu i{position:relative;display:block;width:16px;height:1.5px;background:currentColor;transition:background .15s var(--ease-out,cubic-bezier(.16,1,.3,1))}
      .nav__menu i::before,.nav__menu i::after{content:"";position:absolute;left:0;width:16px;height:1.5px;background:currentColor;transition:transform .2s var(--ease-out,cubic-bezier(.16,1,.3,1))}
      .nav__menu i::before{top:-5px}.nav__menu i::after{top:5px}
      .nav.is-open .nav__menu i{background:transparent}
      .nav.is-open .nav__menu i::before{transform:translateY(5px) rotate(45deg)}
      .nav.is-open .nav__menu i::after{transform:translateY(-5px) rotate(-45deg)}
      .nav__menu:focus-visible{outline:2px solid var(--cream,#eff0dc);outline-offset:2px}
      .has-menu .nav .nav__links{display:none}
      .has-menu .nav.is-open .nav__links{display:flex;flex-direction:column;gap:0;position:absolute;top:100%;left:0;right:0;
        padding:4px var(--edge,20px) 14px;background:rgb(var(--bg-rgb,20,10,21));border-bottom:1px solid rgba(var(--ink-rgb,239,240,220),.14);font-size:1.05rem}
      .has-menu .nav.is-open .nav__links a,.has-menu .nav.is-open .nav__links .nav__extra{display:flex!important;margin:0;padding:13px 0;
        border-bottom:1px solid rgba(var(--ink-rgb,239,240,220),.08)}
      .has-menu .nav.is-open .nav__links a:last-child{border-bottom:0}
      .has-menu .nav.is-open .nav__links svg{display:block}
    }

    /* small links get a 44px tap area without changing how they look */
    .brand,.footer__links a{position:relative}
    .brand::after{content:"";position:absolute;inset:-7px -4px}
    .footer__links a::after{content:"";position:absolute;inset:-8px -6px}

    /* reduced motion: hover lifts, image zooms and press shrinks stop moving; colour and fades stay */
    @media (prefers-reduced-motion:reduce){
      a.project,a.itch,.project__media>img,.itch__media>img,.au-zoom img{transform:none!important}
      :is(a,button):active{scale:none!important}
      .nav__menu i::before,.nav__menu i::after{transition:none}
    }

    /* selected text in the site's own colours */
    ::selection{background:var(--ember,#e2622e);color:#fff}`;

  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "theme-toggle";
  button.innerHTML = ICON;

  function render() {
    const light = isLight();
    button.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    button.title = light ? "Light theme — click for dark" : "Dark theme — click for light";
  }

  button.addEventListener("click", () => {
    const next = isLight() ? "dark" : "light";
    const apply = () => { if (next === "light") root.dataset.theme = "light"; else delete root.dataset.theme; };
    // a short cross-fade instead of a sudden flash of brightness, where the browser can
    // (skipped when the tab isn't drawing, e.g. hidden; the theme still changes, so ignore that)
    if (document.startViewTransition) document.startViewTransition(apply).ready.catch(() => {}); else apply();
    try { localStorage.setItem(KEY, next); } catch (e) { /* storage unavailable */ }
    render();
  });

  document.body.appendChild(button);
  root.classList.add("has-theme");
  render();

  // Menu button for narrow screens: opens every header link in a panel under the bar
  const nav = document.querySelector(".nav");
  const links = nav && nav.querySelector(".nav__links");
  if (links) {
    links.id = links.id || "nav-links";
    const menu = document.createElement("button");
    menu.type = "button";
    menu.className = "nav__menu";
    menu.setAttribute("aria-controls", links.id);
    menu.setAttribute("aria-expanded", "false");
    menu.innerHTML = '<i aria-hidden="true"></i><span>Menu</span>';
    const setOpen = open => {
      nav.classList.toggle("is-open", open);
      menu.setAttribute("aria-expanded", String(open));
    };
    menu.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    links.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); menu.focus(); }
    });
    document.addEventListener("click", e => { if (!nav.contains(e.target)) setOpen(false); });
    nav.insertBefore(menu, links);
    root.classList.add("has-menu");
  }
})();
