import { c as createAstro, a as createComponent, r as renderTemplate, e as defineScriptVars, b as addAttribute, g as renderHead, f as renderSlot, d as renderComponent, F as Fragment } from './astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { $ as $$Icon } from './Icon_D004T5mX.mjs';
import { $ as $$Base } from './Base_D56pQ9CV.mjs';
import { $ as $$DashServerRail, b as $$DashSideHead, c as $$DashUserCard, d as $$DashTopBar, e as $$DashServerSheet } from './DashUserCard_ZGzZOcqA.mjs';
import { u as userCardData, b as userHeaderArt } from './dashAuth_BbS142Qi.mjs';
import { i as isPettoOwner, g as getPremiumGuildIds } from './premiumAdmin_DIviu5v4.mjs';
import { c as canEditPartners } from './partners_BNywym1b.mjs';
import { m as memoPerRequest, c as canManageGuild, d as guildIconUrl } from './discord_DDrB3WHS.mjs';
import { b as getCachedUserGuilds, g as getCachedBotGuildIds, a as getBotGuildList } from './discordCache_DWf5ALrA.mjs';
import { g as getEnv } from './env_WnBvzCjc.mjs';
import { s as splitServers, b as botInviteUrl } from './dashSwitcher_BIhzOPcN.mjs';
import { m as makeT, g as getDashLang } from './dash_deFZ8g-7.mjs';
/* empty css                           */

const memory = /* @__PURE__ */ new Map();
const KEEP_MS = 6e4;
async function staffAccess(astro, userId) {
  const owner = isPettoOwner(astro, userId);
  if (owner) return { owner, team: true };
  const known = memory.get(userId);
  if (known && Date.now() - known.at < KEEP_MS) return { owner, team: known.team };
  const team = await canEditPartners(astro, userId).catch(() => false);
  if (memory.size > 500) memory.clear();
  memory.set(userId, { at: Date.now(), team });
  return { owner, team };
}

function loadSwitcherServers(astro, session) {
  return memoPerRequest(astro.request, "dash-switcher-servers", async () => {
    const request = astro.request;
    const botToken = getEnv(astro, "DISCORD_TOKEN");
    const clientId = getEnv(astro, "DISCORD_CLIENT_ID");
    const [guilds, botIds, botList] = await Promise.all([
      getCachedUserGuilds(session.accessToken, request).catch(() => null),
      botToken ? getCachedBotGuildIds(botToken, request).catch(() => null) : Promise.resolve(/* @__PURE__ */ new Set()),
      botToken ? getBotGuildList(botToken).catch(() => []) : Promise.resolve([])
    ]);
    const options = { canManage: canManageGuild, iconOf: (guild) => guildIconUrl(guild), memberCounts: new Map(botList.map((guild) => [guild.id, guild.memberCount])) };
    const split = splitServers(guilds, botIds, options);
    const premiumIds = await getPremiumGuildIds(astro, session.userId, split.mine.map((guild) => guild.id)).catch(() => /* @__PURE__ */ new Set());
    return {
      unavailable: guilds === null,
      mine: split.mine.map((guild) => ({ ...guild, premium: premiumIds.has(guild.id) })),
      invite: clientId ? split.invite.map((guild) => ({ ...guild, href: botInviteUrl(clientId, guild.id) })) : [],
      total: split.total
    };
  });
}

// The placeholders shown while a dashboard page loads: one list of shapes for the server pages (DashGuildLayout) and the pages outside a
// server (DashPanelKit), so every page waits with the same look. The look itself (.sk, the shimmer, the sizes) is in Base.astro and uses the
// theme tokens, so it works in the dark and light themes; reduced motion stops the shimmer there.
//
// A link says which shape fits the page it opens with data-sk (see SKELETON_KINDS); "form" is the default of a server page, "list" of the others.
const SKELETON_KINDS = ['stats', 'grid', 'cards', 'list', 'editor', 'form', 'rank'];

const repeat = (count, html) => html.repeat(count);
const panel = (fields) => `<div class="sk-panel"><span class="sk sk-head"></span><div class="sk-fields">${fields}</div></div>`;

// The line under the title (every page has one), shared by all the shapes.
const SKELETON_SUBTITLE = '<span class="sk sk-line short"></span>';

function skeletonShape(kind) {
  switch (kind) {
    case 'stats':
      return `<span class="sk sk-tabs"></span><div class="sk-row sk-row-6">${repeat(6, '<span class="sk"></span>')}</div><div class="sk-charts-2"><span class="sk sk-block"></span><span class="sk sk-block"></span></div><span class="sk sk-block"></span>`;
    case 'grid':
      return `<div class="sk-toolbar"><span class="sk"></span></div><div class="sk-mods">${repeat(12, '<span class="sk"></span>')}</div>`;
    case 'cards':
      return `<div class="sk-toolbar"><span class="sk"></span><span class="sk btn-ish"></span></div><div class="sk-grid">${repeat(8, '<span class="sk sk-card"></span>')}</div>`;
    case 'list':
      return `<div class="sk-toolbar"><span class="sk"></span><span class="sk btn-ish"></span></div><div class="sk-rows">${repeat(9, '<span class="sk"></span>')}</div>`;
    case 'editor':
      return '<div class="sk-editor"><div class="sk-col"><span class="sk sk-field"></span><span class="sk sk-field"></span><span class="sk sk-field tall"></span><span class="sk sk-field"></span></div><div class="sk-col"><span class="sk sk-card tall"></span></div></div>';
    case 'rank':
      return `<div class="dme-sk-rank-layout"><span class="sk dme-sk-rank-preview"></span><span class="sk dme-sk-rank-tabs"></span><div class="dme-sk-rank-grid">${repeat(8, '<span class="sk"></span>')}</div><span class="sk dme-sk-rank-footer"></span></div>`;
    default:
      return panel('<span class="sk"></span><span class="sk"></span><span class="sk wide"></span>') + panel('<span class="sk"></span><span class="sk"></span><span class="sk wide"></span>');
  }
}

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(cooked.slice()) }));
var _a;
const $$Astro = createAstro("https://petto.sbs");
const $$DashMeLayout = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$DashMeLayout;
  const { user, active, pageTitle: rawTitle } = Astro2.props;
  const partial = Boolean(Astro2.request.headers.get("x-dash-partial"));
  const dt = makeT(getDashLang(Astro2));
  const pageTitle = dt(rawTitle);
  const accountSkeletons = Object.fromEntries(SKELETON_KINDS.map((kind) => [kind, skeletonShape(kind)]));
  const servers = await loadSwitcherServers(Astro2, user);
  const card = userCardData(user);
  const art = userHeaderArt(user);
  const handle = user.handle && user.handle !== (card.name || user.username) ? user.handle : null;
  const sections = [
    { title: dt("Main"), items: [
      { id: "overview", href: "/dash/me", icon: "ph:squares-four-fill", label: dt("Overview"), sk: "stats" },
      { id: "summary", href: "/dash/summary", icon: "ph:fire-fill", label: dt("Summary"), sk: "stats" },
      { id: "daily", href: "/dash/daily", icon: "ph:coins-fill", label: dt("Daily reward"), sk: "cards" }
    ] },
    { title: dt("Subscriptions"), items: [
      { id: "plans", href: "/dash/plans", icon: "ph:star-fill", label: dt("Plans"), sk: "cards" },
      { id: "plan", href: "/dash/plan", icon: "ph:identification-badge-fill", label: dt("My plan"), sk: "cards" },
      { id: "premium", href: "/dash/premium", icon: "ph:crown-fill", label: dt("Manage premium"), sk: "cards" }
    ] },
    { title: dt("Personalization"), items: [
      { id: "badges", href: "/dash/badges", icon: "ph:medal-fill", label: dt("Badges"), sk: "cards" },
      { id: "name", href: "/dash/name", icon: "ph:text-aa-fill", label: dt("Customize name"), sk: "cards" },
      { id: "banners", href: "/dash/banners", icon: "ph:image-fill", label: dt("Customize profile"), sk: "cards" },
      { id: "own-picture", href: "/dash/own-picture", icon: "ph:image-square-fill", label: dt("Own picture"), sk: "form" },
      { id: "own-badges", href: "/dash/own-badges", icon: "ph:medal-fill", label: dt("Own badges"), sk: "cards" },
      { id: "rank", href: "/dash/rank", icon: "ph:identification-card-fill", label: dt("Rank card"), sk: "rank" }
    ] },
    { title: dt("Leaderboards"), items: [
      { id: "leaderboard-richest", href: "/dash/leaderboard/richest", icon: "ph:coins-fill", label: dt("Richest Users"), sk: "list" },
      { id: "leaderboard-xp", href: "/dash/leaderboard/xp", icon: "ph:keyboard-fill", label: dt("Petto Legends"), sk: "list" }
    ] },
    { title: dt("Ceramos"), items: [
      { id: "buy", href: "/dash/buy-ceramos", icon: "ph:coins-fill", label: dt("Buy ceramos"), sk: "cards" },
      { id: "convert", href: "/dash/convert-ceramos", icon: "ph:arrows-left-right-fill", label: dt("Convert ceramos"), sk: "cards" },
      { id: "missions", href: "/dash/missions", icon: "ph:target-fill", label: dt("Missions"), sk: "cards" },
      { id: "movements", href: "/dash/ceramos", icon: "ph:list-bullets-fill", label: dt("Ceramos movements"), sk: "list" }
    ] },
    { title: dt("Account"), items: [
      { id: "servers", href: "/dash/manage", icon: "ph:hard-drives-fill", label: dt("Your servers"), sk: "grid" },
      { id: "history", href: "/dash/history", icon: "ph:clock-counter-clockwise", label: dt("History"), sk: "list" },
      { id: "preferences", href: "/dash/preferences", icon: "ph:sliders-horizontal-fill", label: dt("Preferences"), sk: "form" },
      { id: "api", href: "/dash/api", icon: "ph:key-fill", label: dt("API keys"), sk: "form" },
      { id: "privacy", href: "/dash/privacy", icon: "ph:shield-check-fill", label: dt("Privacy and session"), sk: "cards" }
    ] }
  ];
  const access = await staffAccess(Astro2, user.userId);
  const staffItems = [
    access.owner && { id: "staff-servers", href: "/dash/admin/servers", icon: "ph:hard-drives-fill", label: dt("All servers"), sk: "list" },
    access.owner && { id: "staff-premium", href: "/dash/admin", icon: "ph:gift-fill", label: dt("Premium grants"), sk: "form" },
    access.owner && { id: "staff-grant", href: "/dash/ceramos-admin", icon: "ph:coins-fill", label: dt("Give ceramos"), sk: "form" },
    access.owner && { id: "staff-uploads", href: "/dash/uploads-admin", icon: "ph:image-square-fill", label: dt("Own pictures"), sk: "list" },
    access.owner && { id: "staff-plans", href: "/dash/plans-admin", icon: "ph:star-fill", label: dt("User plans"), sk: "form" },
    access.owner && { id: "staff-badges", href: "/dash/badges-admin", icon: "ph:medal-fill", label: dt("Shop editor"), sk: "form" },
    access.owner && { id: "staff-team", href: "/dash/team", icon: "ph:users-three-fill", label: dt("Team"), sk: "list" },
    access.team && { id: "staff-partners", href: "/dash/partners-admin", icon: "ph:handshake-fill", label: dt("Partners"), sk: "list" },
    access.team && { id: "staff-credits", href: "/dash/credits-admin", icon: "ph:heart-fill", label: dt("Credits"), sk: "list" },
    access.team && { id: "staff-changelog", href: "/dash/changelog-admin", icon: "ph:clock-counter-clockwise-fill", label: dt("Changelog"), sk: "form" },
    access.team && { id: "staff-appeals", href: "/dash/appeal-names", icon: "ph:scales-fill", label: dt("Appeal names"), sk: "list" }
  ].filter((item) => Boolean(item));
  if (staffItems.length) sections.push({ title: dt("Staff"), items: staffItems });
  const activeItem = sections.flatMap((section) => section.items).find((item) => item.id === active);
  return renderTemplate(_a || (_a = __template(["", "<script>(function(){", `
  (function () {
    function syncHeaderHeight() {
      var header = document.querySelector('header.nav');
      document.documentElement.style.setProperty('--dgl-header-h', (header ? header.offsetHeight : 0) + 'px');
    }
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
    var side = document.getElementById('dme-side');
    var burger = document.getElementById('dme-burger');
    var backdrop = document.getElementById('dme-backdrop');
    if (!side || !burger || !backdrop) return;
    var nav = side.querySelector('.dme-nav');
    var scrollKey = 'petto-dme-nav-scroll';
    // Keep the menu at the same place while moving between account pages. The active link only moves into view if the saved position hides it.
    try {
      var savedScroll = sessionStorage.getItem(scrollKey);
      if (nav && savedScroll !== null && Number.isFinite(Number(savedScroll))) nav.scrollTop = Math.max(0, Number(savedScroll));
      sessionStorage.removeItem(scrollKey);
    } catch (e) { /* the menu still works if storage is unavailable */ }
    nav?.addEventListener('click', function (event) {
      var target = event.target;
      var link = target instanceof Element ? target.closest('.dme-link[href]') : null;
      if (!link || !nav) return;
      try { sessionStorage.setItem(scrollKey, String(nav.scrollTop)); } catch (e) { /* the next page opens with its active link in view */ }
    });
    // If the new section is outside the saved view, bring it in gently (for example, a move from the bottom of the menu to the top).
    function showActive() {
      var link = side.querySelector('.dme-link.active');
      if (!nav || !link) return;
      var top = link.getBoundingClientRect().top - nav.getBoundingClientRect().top + nav.scrollTop;
      var bottom = top + link.offsetHeight;
      if (top < nav.scrollTop || bottom > nav.scrollTop + nav.clientHeight) {
        var target = Math.max(0, top - (nav.clientHeight - link.offsetHeight) / 2);
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        nav.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    showActive();

    // Account pages use the same partial navigation as the server dashboard: the menu and top bar stay mounted while only this panel changes.
    var content = document.getElementById('dme-content');
    var executedScripts = new Set(Array.from(document.querySelectorAll('script[src]')).map(function (script) { return script.src; }));
    var executedModules = new Set(Array.from(document.querySelectorAll('head script[type="module"]:not([src])')).map(function (script) { return script.textContent; }));
    function navLinkFor(url) {
      var target;
      try { target = new URL(url, location.href); } catch (e) { return null; }
      return Array.from(side.querySelectorAll('.dme-link[href]')).find(function (link) {
        var href = new URL(link.href, location.href);
        return href.pathname === target.pathname && href.search === target.search;
      }) || Array.from(side.querySelectorAll('.dme-link[href]')).find(function (link) {
        return new URL(link.href, location.href).pathname === target.pathname;
      }) || null;
    }
    function setActive(url) {
      var selected = navLinkFor(url);
      side.querySelectorAll('.dme-link').forEach(function (link) {
        var active = link === selected;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
      });
      var label = document.getElementById('dme-bar-label');
      if (label && selected) label.textContent = selected.querySelector('span')?.textContent?.trim() || '';
      showActive();
    }
    function showSkeleton(url) {
      if (!content) return;
      var link = navLinkFor(url);
      var kind = link?.getAttribute('data-sk') || 'form';
      var skeleton = document.createElement('div');
      skeleton.className = 'dgl-sk sk-wrap';
      skeleton.setAttribute('aria-hidden', 'true');
      var title = document.createElement('h1');
      title.className = 'dgl-sk-title';
      title.textContent = link?.querySelector('span')?.textContent?.trim() || '';
      skeleton.appendChild(title);
      skeleton.insertAdjacentHTML('beforeend', skeletonSubtitle + (skeletons[kind] || skeletons.form));
      if (kind !== 'rank') skeleton.insertAdjacentHTML('beforeend', '<span class="sk dme-sk-fill"></span>');
      content.style.minHeight = content.offsetHeight + 'px';
      content.classList.add('is-loading');
      content.setAttribute('aria-busy', 'true');
      content.appendChild(skeleton);
      content.scrollTop = 0;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    function hideSkeleton() {
      if (!content) return;
      content.classList.remove('is-loading');
      content.removeAttribute('aria-busy');
      content.style.minHeight = '';
      content.querySelectorAll(':scope > .dgl-sk').forEach(function (node) { node.remove(); });
    }
    function syncStyles(head) {
      var present = new Set(Array.from(document.querySelectorAll('head link[rel="stylesheet"]')).map(function (link) { return link.href; }));
      var loads = [];
      head.querySelectorAll('link[rel="stylesheet"]').forEach(function (link) {
        if (present.has(link.href)) return;
        var clone = link.cloneNode(true);
        loads.push(new Promise(function (resolve) {
          var done = false;
          function settle(ok) { if (done) return; done = true; resolve(ok); }
          clone.addEventListener('load', function () { settle(true); }, { once: true });
          clone.addEventListener('error', function () { settle(false); }, { once: true });
          setTimeout(function () { settle(false); }, 6000);
          document.head.appendChild(clone);
        }));
      });
      head.querySelectorAll('style').forEach(function (style) {
        if (!Array.from(document.head.querySelectorAll('style')).some(function (old) { return old.textContent === style.textContent; })) document.head.appendChild(style.cloneNode(true));
      });
      return Promise.all(loads).then(function (results) { return results.every(Boolean); });
    }
    function runScripts(root) {
      root.querySelectorAll('script').forEach(function (old) {
        if (old.src && executedScripts.has(old.src)) return;
        if (old.type === 'module' && !old.src && executedModules.has(old.textContent)) return;
        if (old.src) executedScripts.add(old.src);
        if (old.type === 'module' && !old.src) executedModules.add(old.textContent);
        var script = document.createElement('script');
        Array.from(old.attributes).forEach(function (attr) { script.setAttribute(attr.name, attr.value); });
        script.textContent = old.textContent;
        old.replaceWith(script);
      });
    }
    function runHeadScripts(head) {
      var pending = [];
      head.querySelectorAll('script').forEach(function (old) {
        if (old.src) {
          var src = new URL(old.getAttribute('src'), location.href).href;
          if (executedScripts.has(src)) return;
          executedScripts.add(src);
        } else if (old.type === 'module') {
          if (executedModules.has(old.textContent)) return;
          executedModules.add(old.textContent);
        }
        var script = document.createElement('script');
        Array.from(old.attributes).forEach(function (attr) { script.setAttribute(attr.name, attr.value); });
        script.textContent = old.textContent;
        if (old.type === 'module') {
          pending.push(new Promise(function (resolve) {
            var settled = false;
            function finish(ok) { if (settled) return; settled = true; resolve(ok); }
            script.addEventListener('load', function () { finish(true); }, { once: true });
            script.addEventListener('error', function () { finish(false); }, { once: true });
            setTimeout(function () { finish(false); }, 10000);
          }));
        }
        document.head.appendChild(script);
      });
      return Promise.all(pending).then(function (results) { return results.every(Boolean); });
    }
    var pendingNavigation = 0;
    var minimumSkeletonMs = 2000;
    function navigate(url, push) {
      var target = new URL(url, location.href);
      if (target.origin !== location.origin || !target.pathname.startsWith('/dash/')) { location.href = target.href; return; }
      var requestId = ++pendingNavigation;
      var skeletonStartedAt = performance.now();
      showSkeleton(target.href);
      fetch(target.href, { headers: { 'X-Dash-Partial': '1', Accept: 'text/html' }, credentials: 'same-origin' }).then(function (response) {
        return response.text().then(function (html) { return { ok: response.ok, html: html }; });
      }).then(function (result) {
        if (requestId !== pendingNavigation) return;
        var doc = new DOMParser().parseFromString(result.html, 'text/html');
        var fresh = doc.getElementById('dme-content');
        if (!result.ok || !fresh || !doc.title) { location.href = target.href; return; }
        return syncStyles(doc.head).then(function (stylesReady) {
          if (requestId !== pendingNavigation) return;
          if (!stylesReady) { location.href = target.href; return; }
          // Keep the loading skeleton visible for two seconds, even when a cached page returns immediately.
          var remaining = Math.max(0, minimumSkeletonMs - (performance.now() - skeletonStartedAt));
          return new Promise(function (resolve) { setTimeout(resolve, remaining); }).then(function () {
            if (requestId !== pendingNavigation) return;
            fresh.querySelectorAll('.reveal').forEach(function (node) { node.classList.add('in'); });
            var loadingSkeleton = content.querySelector(':scope > .dgl-sk');
            var loadingMinHeight = content.style.minHeight;
            content.replaceWith(fresh);
            content = fresh;
            if (loadingSkeleton) {
              content.classList.add('is-loading');
              content.style.minHeight = loadingMinHeight;
              content.appendChild(loadingSkeleton);
            }
            runScripts(content);
            return runHeadScripts(doc.head).then(function (scriptsReady) {
              if (requestId !== pendingNavigation) return;
              if (!scriptsReady) { location.href = target.href; return; }
              if (content.querySelector('#rk')) {
                if (typeof window.PettoRankCardInit !== 'function') { location.href = target.href; return; }
                try { window.PettoRankCardInit(); } catch (error) { console.error('Rank card could not initialize after navigation.', error); location.href = target.href; return; }
              }
              if (content.querySelector('#si')) {
                if (typeof window.PettoShopItemsInit !== 'function') { location.href = target.href; return; }
                try { window.PettoShopItemsInit(); } catch (error) { console.error('Shop page could not initialize after navigation.', error); location.href = target.href; return; }
              }
              content.querySelectorAll('astro-island').forEach(function (island) {
                if (typeof island.hydrate === 'function' && !island.hasAttribute('data-hydrated')) { try { island.hydrate(); } catch (e) {} }
              });
              if (push) history.pushState({ dmeAjax: true }, '', target.pathname + target.search + target.hash);
              document.title = doc.title;
              setActive(target.href);
              hideSkeleton();
              if (window.matchMedia && window.matchMedia('(max-width: 880px)').matches && side.classList.contains('open')) setDrawer(false);
            });
          });
        });
      }).catch(function () { if (requestId === pendingNavigation) location.href = target.href; });
    }
    if (content && nav) {
      nav.addEventListener('click', function (event) {
        var link = event.target instanceof Element ? event.target.closest('.dme-link[href]') : null;
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        var target = new URL(link.href, location.href);
        if (target.origin !== location.origin || target.pathname === location.pathname && target.search === location.search) return;
        event.preventDefault();
        navigate(target.href, true);
      });
      document.addEventListener('click', function (event) {
        var link = event.target instanceof Element ? event.target.closest('.glb-range-tabs a[href], .glb-pages a[href]') : null;
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        var target = new URL(link.href, location.href);
        if (target.origin !== location.origin || !target.pathname.startsWith('/dash/leaderboard/')) return;
        event.preventDefault();
        navigate(target.href, true);
      });
      window.addEventListener('popstate', function () { navigate(location.href, false); });
    }
    function setDrawer(open) {
      if (side.classList.contains('open') === open) return;
      side.classList.toggle('open', open);
      backdrop.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      document.documentElement.classList.toggle('dme-drawer-open', open);
      if (open) { showActive(); setTimeout(function () { document.getElementById('dme-close').focus({ preventScroll: true }); }, 60); }
      else burger.focus({ preventScroll: true });
    }
    burger.addEventListener('click', function () { setDrawer(!side.classList.contains('open')); });
    backdrop.addEventListener('click', function () { setDrawer(false); });
    document.getElementById('dme-close').addEventListener('click', function () { setDrawer(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });
  })();
})();<\/script>`])), partial ? renderTemplate`<html${addAttribute(getDashLang(Astro2), "lang")} data-astro-cid-yffua3fp><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${`${pageTitle} \xB7 Petto`}</title>${renderHead()}</head><body data-astro-cid-yffua3fp><div class="dme-content" id="dme-content" data-astro-cid-yffua3fp>${renderSlot($$result, $$slots["default"])}</div></body></html>` : renderTemplate`${renderComponent($$result, "Base", $$Base, { "title": `${pageTitle} \xB7 Petto`, "active": "dash", "hideNav": true, "data-astro-cid-yffua3fp": true }, { "default": async ($$result2) => renderTemplate`<main data-astro-cid-yffua3fp><section class="dme-sec" data-astro-cid-yffua3fp><div class="wrap dme-wrap" data-astro-cid-yffua3fp><div class="dme-layout" data-astro-cid-yffua3fp><div class="dme-backdrop" id="dme-backdrop" hidden data-astro-cid-yffua3fp></div>${renderComponent($$result2, "DashServerRail", $$DashServerRail, { "user": user, "guilds": servers.mine, "data-astro-cid-yffua3fp": true })}<aside class="dme-side" id="dme-side" data-astro-cid-yffua3fp><div class="dme-close-row" data-astro-cid-yffua3fp><button type="button" class="dme-close" id="dme-close"${addAttribute(dt("Close the menu"), "aria-label")} data-astro-cid-yffua3fp>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:x", "width": "16", "height": "16", "data-astro-cid-yffua3fp": true })}</button></div>${renderComponent($$result2, "DashSideHead", $$DashSideHead, { "kind": "user", "size": "roomy", "name": card.name || user.username, "handle": handle, "icon": card.avatar ? card.avatar.replace(/size=64$/, "size=256") : null, "art": art, "decoration": card.decoration, "data-astro-cid-yffua3fp": true })}<nav class="dme-nav"${addAttribute(dt("Account"), "aria-label")} data-astro-cid-yffua3fp>${sections.map((section) => renderTemplate`${renderComponent($$result2, "Fragment", Fragment, {}, { "default": async ($$result3) => renderTemplate`<div class="dme-title" data-astro-cid-yffua3fp>${section.title}</div>${section.items.map((item) => renderTemplate`<a${addAttribute(item.href, "href")}${addAttribute(item.sk, "data-sk")}${addAttribute(["dme-link", { active: item.id === active }], "class:list")}${addAttribute(item.id === active ? "page" : void 0, "aria-current")} data-astro-cid-yffua3fp>${renderComponent($$result3, "Icon", $$Icon, { "name": item.icon, "width": "18", "height": "18", "data-astro-cid-yffua3fp": true })}<span data-astro-cid-yffua3fp>${item.label}</span></a>`)}` })}`)}</nav>${renderComponent($$result2, "DashUserCard", $$DashUserCard, { "user": user, "data-astro-cid-yffua3fp": true })}</aside><div class="dme-main-col" data-astro-cid-yffua3fp>${renderComponent($$result2, "DashTopBar", $$DashTopBar, { "kind": "user", "contextName": card.name || user.username, "contextIcon": card.avatar, "pageLabel": activeItem?.label ?? pageTitle, "user": { username: card.name || user.username, avatar: card.avatar }, "menuBtnId": "dme-burger", "sideId": "dme-side", "data-astro-cid-yffua3fp": true })}<div class="dme-content" id="dme-content" data-astro-cid-yffua3fp>${renderSlot($$result2, $$slots["default"])}</div></div></div></div></section></main>${renderComponent($$result2, "DashServerSheet", $$DashServerSheet, { "user": { name: card.name || user.username, avatar: card.avatar }, "profileHref": "/dash/me", "onProfile": true, "servers": servers.mine, "invites": servers.invite, "owner": isPettoOwner(Astro2, user.userId), "data-astro-cid-yffua3fp": true })}` })}`, defineScriptVars({ skeletonSubtitle: SKELETON_SUBTITLE, skeletons: accountSkeletons }));
}, "/home/runner/work/petto-web/petto-web/src/components/DashMeLayout.astro", void 0);

export { $$DashMeLayout as $, loadSwitcherServers as l };
