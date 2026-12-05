import { c as createAstro, a as createComponent, d as renderComponent, r as renderTemplate, b as addAttribute, m as maybeRenderHead } from '../../../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { $ as $$Icon } from '../../../../chunks/Icon_D004T5mX.mjs';
import { $ as $$DashGuildLayout } from '../../../../chunks/DashGuildLayout_Bh1LNNxn.mjs';
import { $ as $$DashSettingsKit } from '../../../../chunks/DashSettingsKit_Db8d1q7n.mjs';
import { $ as $$DashFormKit } from '../../../../chunks/DashFormKit_JtkMUkRA.mjs';
import { $ as $$DashStatTiles } from '../../../../chunks/DashStatTiles_f6048Ojq.mjs';
import { g as getDashLang, m as makeT, a as dashLocale } from '../../../../chunks/dash_deFZ8g-7.mjs';
import { a as agoText } from '../../../../chunks/formatDuration_w2_MFD16.mjs';
/* empty css                                          */
import { a as getGuildSession } from '../../../../chunks/dashAuth_BbS142Qi.mjs';
import { g as getEnv } from '../../../../chunks/env_WnBvzCjc.mjs';
import { j as getGuildInfo } from '../../../../chunks/discord_DDrB3WHS.mjs';
import { cached } from '../../../../chunks/sharedCache_DFk4ml3Q.mjs';
import { u as userAvatar } from '../../../../chunks/premiumAdmin_DIviu5v4.mjs';
import { r as readWebAuditEntries, m as moduleMetaFor } from '../../../../chunks/webAuditLog_CSw2hwj5.mjs';
export { renderers } from '../../../../renderers.mjs';

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(cooked.slice()) }));
var _a;
const $$Astro$1 = createAstro("https://petto.sbs");
const $$DashAuditLog = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$DashAuditLog;
  const dashLang = getDashLang(Astro2);
  const dt = makeT(dashLang);
  const { user, guildId, guildName, guildIcon, entries, error } = Astro2.props;
  const ACTION_ICON = {
    create_group: "ph:plus-circle-fill",
    delete_group: "ph:trash-fill",
    update_group_level: "ph:pencil-simple-fill",
    set_command_level: "ph:sliders-horizontal-fill",
    add_member: "ph:user-plus-fill",
    remove_member: "ph:user-minus-fill"
  };
  const ACTION_COLOR = {
    create_group: "#a5ea7a",
    delete_group: "#fe6465",
    update_group_level: "#8399ff",
    set_command_level: "#fed53c",
    add_member: "#a5ea7a",
    remove_member: "#fe6465"
  };
  function timeAgo(iso) {
    if (Date.now() - new Date(iso).getTime() >= 30 * 864e5) return new Date(iso).toLocaleDateString(dashLang);
    return agoText(dt, iso, { locale: dashLocale(dashLang) });
  }
  const now = Date.now();
  const ageOf = (e) => Math.max(0, now - new Date(e.createdAt).getTime());
  const HOUR = 36e5;
  const DAY = 24 * HOUR;
  const webCount = entries.filter((e) => e.source === "web").length;
  const discordCount = entries.length - webCount;
  new Set(entries.map((e) => e.actorId ?? e.actorName)).size;
  const latest = entries.length ? timeAgo(entries[0].createdAt) : "\u2013";
  const lastDay = entries.filter((e) => ageOf(e) < DAY).length;
  const tally = (keyOf, labelOf) => {
    const map = /* @__PURE__ */ new Map();
    for (const e of entries) {
      const key = keyOf(e);
      const row = map.get(key);
      if (row) row.n += 1;
      else map.set(key, { label: labelOf(e), n: 1 });
    }
    return [...map.entries()].map(([key, row]) => ({ key, label: row.label, n: row.n })).sort((a, b) => b.n - a.n);
  };
  const allAuthors = tally((e) => e.actorId ?? e.actorName, (e) => e.actorName);
  const topPeople = allAuthors.slice(0, 5).map((p) => ({ ...p, avatar: entries.find((e) => (e.actorId ?? e.actorName) === p.key)?.actorAvatar ?? null }));
  const allModules = tally((e) => e.moduleKey ?? "discord_server", (e) => e.moduleLabel ?? "Discord");
  const topActions = tally((e) => e.action, (e) => e.action).slice(0, 5);
  const maxPerson = topPeople[0]?.n ?? 1;
  const maxAction = topActions[0]?.n ?? 1;
  const days = Array.from({ length: 14 }, (_, back) => entries.filter((e) => Math.floor(ageOf(e) / DAY) === 13 - back).length);
  const maxDay = Math.max(1, ...days);
  const bucketOf = (e) => {
    const age = ageOf(e);
    return age < HOUR ? "hour" : age < DAY ? "day" : age < 7 * DAY ? "week" : "old";
  };
  const bucketLabel = { hour: dt("Last hour"), day: dt("Last 24 hours"), week: dt("Last 7 days"), old: dt("Earlier") };
  const groups = ["hour", "day", "week", "old"].map((id) => ({ id, label: bucketLabel[id], rows: entries.filter((e) => bucketOf(e) === id) })).filter((g) => g.rows.length);
  return renderTemplate`${renderComponent($$result, "DashGuildLayout", $$DashGuildLayout, { "guildId": guildId, "guildName": guildName, "guildIcon": guildIcon, "user": user, "active": "audit", "pageTitle": "Audit Log", "data-astro-cid-lsrjotyt": true }, { "default": ($$result2) => renderTemplate(_a || (_a = __template([" ", " ", " ", '<span hidden data-dash-live="60" data-astro-cid-lsrjotyt></span> <div class="al" data-astro-cid-lsrjotyt> <header class="al-head" data-astro-cid-lsrjotyt> <h1 data-astro-cid-lsrjotyt>', '</h1> <p class="al-sub" data-astro-cid-lsrjotyt>', "</p> </header> ", " ", " ", ` </div> <script>
    (function bind() {
      var root = document.querySelector('[data-audit]:not([data-bound])');
      if (!root) return;
      root.setAttribute('data-bound', '1');
      var input = root.querySelector('[data-al-search]');
      var selAuthor = root.querySelector('[data-al-author]');
      var selModule = root.querySelector('[data-al-module]');
      var selAction = root.querySelector('[data-al-action]');
      var selPeriod = root.querySelector('[data-al-period]');
      var rows = Array.prototype.slice.call(root.querySelectorAll('.al-card'));
      var groups = Array.prototype.slice.call(root.querySelectorAll('[data-al-group]'));
      var count = root.querySelector('[data-al-count]');
      var none = root.querySelector('.al-none');
      var PERIOD_MS = { '24h': 86400000, '7d': 7 * 86400000, '30d': 30 * 86400000 };

      var apply = function () {
        var q = (input && input.value || '').trim().toLowerCase();
        var srcRadio = root.querySelector('input[name="al-source"]:checked');
        var src = srcRadio ? srcRadio.value : '';
        var author = selAuthor ? selAuthor.value : '';
        var mod = selModule ? selModule.value : '';
        var act = selAction ? selAction.value : '';
        var period = selPeriod ? selPeriod.value : '';
        var maxAge = PERIOD_MS[period] || 0;
        var nowMs = Date.now();
        var shown = 0;

        rows.forEach(function (row) {
          var ts = Number(row.getAttribute('data-ts') || '0');
          var ok =
            (!src || row.getAttribute('data-source') === src) &&
            (!author || row.getAttribute('data-actor') === author) &&
            (!mod || row.getAttribute('data-module') === mod) &&
            (!act || row.getAttribute('data-action-type') === act) &&
            (!maxAge || (ts > 0 && nowMs - ts <= maxAge)) &&
            (!q || (row.getAttribute('data-search') || '').indexOf(q) !== -1);
          row.hidden = !ok;
          if (ok) shown++;
        });
        groups.forEach(function (group) { group.hidden = !group.querySelector('.al-card:not([hidden])'); });
        if (count) count.textContent = String(shown);
        if (none) none.hidden = shown > 0;
      };

      if (input) input.addEventListener('input', apply);
      [selAuthor, selModule, selAction, selPeriod].forEach(function (el) {
        if (el) el.addEventListener('change', apply);
      });
      root.querySelectorAll('input[name="al-source"]').forEach(function (radio) {
        radio.addEventListener('change', apply);
      });
    })();
  <\/script> `])), renderComponent($$result2, "DashSettingsKit", $$DashSettingsKit, { "data-astro-cid-lsrjotyt": true }), renderComponent($$result2, "DashFormKit", $$DashFormKit, { "data-astro-cid-lsrjotyt": true }), maybeRenderHead(), dt("Audit Log"), dt("View a complete history of all configuration changes made in the web dashboard and Discord."), error && renderTemplate`<div class="al-error" data-astro-cid-lsrjotyt>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-lsrjotyt": true })}${error}</div>`, renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Events"), value: entries.length, tone: "messages" },
    { label: dt("Web changes"), value: webCount, tone: "voice" },
    { label: dt("Last 24 hours"), value: lastDay, tone: "joins" },
    { label: dt("Latest"), value: 0, text: latest, tone: "invites" }
  ], "data-astro-cid-lsrjotyt": true }), entries.length === 0 ? renderTemplate`<div class="al-empty" data-astro-cid-lsrjotyt> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:clipboard-text-fill", "width": "26", "height": "26", "data-astro-cid-lsrjotyt": true })} <b data-astro-cid-lsrjotyt>${dt("No audit events recorded yet for this server.")}</b> <p data-astro-cid-lsrjotyt>${dt("Changes made in the web dashboard and actions recorded by Discord (bans, kicks, roles, channels) will appear here automatically.")}</p> </div>` : renderTemplate`<div class="al-grid" data-audit data-astro-cid-lsrjotyt> <aside class="al-side" data-astro-cid-lsrjotyt> <section class="sx-panel al-box" data-astro-cid-lsrjotyt> <div class="sx-panel-head" data-astro-cid-lsrjotyt> <span class="sx-panel-icon" style="--c:var(--blue)" data-astro-cid-lsrjotyt>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:users-three-fill", "width": "17", "height": "17", "data-astro-cid-lsrjotyt": true })}</span> <h2 data-astro-cid-lsrjotyt>${dt("Most active")}</h2> </div> <ol class="al-top" data-astro-cid-lsrjotyt> ${topPeople.map((p, i) => renderTemplate`<li${addAttribute(`--i:${i}`, "style")} data-astro-cid-lsrjotyt><span class="al-who" data-astro-cid-lsrjotyt>${p.avatar ? renderTemplate`<img class="al-av"${addAttribute(p.avatar, "src")} alt="" width="24" height="24" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-astro-cid-lsrjotyt>` : renderTemplate`<i data-astro-cid-lsrjotyt>${String(p.label).slice(0, 1).toUpperCase()}</i>`}<b data-astro-cid-lsrjotyt>${p.label}</b></span><em data-astro-cid-lsrjotyt>${p.n}</em><span class="al-track" data-astro-cid-lsrjotyt><i${addAttribute(`width:${Math.max(6, Math.round(p.n / maxPerson * 100))}%`, "style")} data-astro-cid-lsrjotyt></i></span></li>`)} </ol> </section> <section class="sx-panel al-box" data-astro-cid-lsrjotyt> <div class="sx-panel-head" data-astro-cid-lsrjotyt> <span class="sx-panel-icon" style="--c:var(--red)" data-astro-cid-lsrjotyt>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:chart-bar-fill", "width": "17", "height": "17", "data-astro-cid-lsrjotyt": true })}</span> <h2 data-astro-cid-lsrjotyt>${dt("Events per day")}</h2> </div> <div class="al-bars" role="img"${addAttribute(dt("Events per day in the last 14 days"), "aria-label")} data-astro-cid-lsrjotyt> ${days.map((n, i) => renderTemplate`<i${addAttribute(`--h:${n ? Math.max(8, Math.round(n / maxDay * 100)) : 0}%;--i:${i}`, "style")}${addAttribute({ zero: n === 0 }, "class:list")}${addAttribute(`${n} \xB7 ${13 - i === 0 ? dt("Today") : dt("{a} ago", { a: `${13 - i}d` })}`, "title")} data-astro-cid-lsrjotyt></i>`)} </div> <div class="al-bars-axis" data-astro-cid-lsrjotyt><span data-astro-cid-lsrjotyt>${dt("{a} ago", { a: "13d" })}</span><span data-astro-cid-lsrjotyt>${dt("Today")}</span></div> </section> <section class="sx-panel al-box" data-astro-cid-lsrjotyt> <div class="sx-panel-head" data-astro-cid-lsrjotyt> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-lsrjotyt>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:list-checks-fill", "width": "17", "height": "17", "data-astro-cid-lsrjotyt": true })}</span> <h2 data-astro-cid-lsrjotyt>${dt("What happens the most")}</h2> </div> <ol class="al-top al-top-actions" data-astro-cid-lsrjotyt> ${topActions.map((a, i) => renderTemplate`<li${addAttribute(`--i:${i}`, "style")} data-astro-cid-lsrjotyt><span class="al-who" data-astro-cid-lsrjotyt><b data-astro-cid-lsrjotyt>${a.label}</b></span><em data-astro-cid-lsrjotyt>${a.n}</em><span class="al-track" data-astro-cid-lsrjotyt><i${addAttribute(`width:${Math.max(6, Math.round(a.n / maxAction * 100))}%`, "style")} data-astro-cid-lsrjotyt></i></span></li>`)} </ol> </section> </aside> <section class="sx-panel al-main" data-astro-cid-lsrjotyt> <div class="sx-panel-head" data-astro-cid-lsrjotyt> <span class="sx-panel-icon" style="--c:var(--green)" data-astro-cid-lsrjotyt>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:clock-counter-clockwise-fill", "width": "17", "height": "17", "data-astro-cid-lsrjotyt": true })}</span> <h2 data-astro-cid-lsrjotyt>${dt("Recent events")}</h2> <span class="sx-tag" data-al-count data-astro-cid-lsrjotyt>${entries.length}</span> </div> <div class="al-tools" data-astro-cid-lsrjotyt> <div class="al-sources" role="radiogroup"${addAttribute(dt("Source"), "aria-label")} data-astro-cid-lsrjotyt> <label class="al-src-pill" data-astro-cid-lsrjotyt> <input type="radio" name="al-source" value="" checked data-astro-cid-lsrjotyt> <span data-astro-cid-lsrjotyt>${dt("All")}</span> <b data-astro-cid-lsrjotyt>${entries.length}</b> </label> <label class="al-src-pill" data-astro-cid-lsrjotyt> <input type="radio" name="al-source" value="web" data-astro-cid-lsrjotyt> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:globe-fill", "width": "13", "height": "13", "data-astro-cid-lsrjotyt": true })} <span data-astro-cid-lsrjotyt>${dt("Web Dashboard")}</span> <b data-astro-cid-lsrjotyt>${webCount}</b> </label> <label class="al-src-pill" data-astro-cid-lsrjotyt> <input type="radio" name="al-source" value="discord" data-astro-cid-lsrjotyt> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:discord-logo-fill", "width": "13", "height": "13", "data-astro-cid-lsrjotyt": true })} <span data-astro-cid-lsrjotyt>Discord</span> <b data-astro-cid-lsrjotyt>${discordCount}</b> </label> </div> <div class="al-filters" data-astro-cid-lsrjotyt> <label class="al-filter" data-astro-cid-lsrjotyt> <span data-astro-cid-lsrjotyt>${dt("Author")}</span> <select data-al-author data-dash-hold data-astro-cid-lsrjotyt> <option value="" data-astro-cid-lsrjotyt>${dt("All authors")}</option> ${allAuthors.map((a) => renderTemplate`<option${addAttribute(a.key, "value")} data-astro-cid-lsrjotyt>${a.label} (${a.n})</option>`)} </select> </label> <label class="al-filter" data-astro-cid-lsrjotyt> <span data-astro-cid-lsrjotyt>${dt("Module")}</span> <select data-al-module data-dash-hold data-astro-cid-lsrjotyt> <option value="" data-astro-cid-lsrjotyt>${dt("All modules")}</option> ${allModules.map((m) => renderTemplate`<option${addAttribute(m.key, "value")} data-astro-cid-lsrjotyt>${m.label} (${m.n})</option>`)} </select> </label> <label class="al-filter" data-astro-cid-lsrjotyt> <span data-astro-cid-lsrjotyt>${dt("Action")}</span> <select data-al-action data-dash-hold data-astro-cid-lsrjotyt> <option value="" data-astro-cid-lsrjotyt>${dt("All actions")}</option> <option value="updated" data-astro-cid-lsrjotyt>${dt("Modified")}</option> <option value="created" data-astro-cid-lsrjotyt>${dt("Created")}</option> <option value="deleted" data-astro-cid-lsrjotyt>${dt("Deleted")}</option> <option value="toggled" data-astro-cid-lsrjotyt>${dt("Toggled")}</option> </select> </label> <label class="al-filter" data-astro-cid-lsrjotyt> <span data-astro-cid-lsrjotyt>${dt("Period")}</span> <select data-al-period data-dash-hold data-astro-cid-lsrjotyt> <option value="" data-astro-cid-lsrjotyt>${dt("All time")}</option> <option value="24h" data-astro-cid-lsrjotyt>${dt("Last 24 hours")}</option> <option value="7d" data-astro-cid-lsrjotyt>${dt("Last 7 days")}</option> <option value="30d" data-astro-cid-lsrjotyt>${dt("Last 30 days")}</option> </select> </label> </div> <label class="al-search" data-astro-cid-lsrjotyt> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:magnifying-glass-bold", "width": "14", "height": "14", "data-astro-cid-lsrjotyt": true })} <input type="search"${addAttribute(dt("Search by author, module, change or reason"), "placeholder")}${addAttribute(dt("Search the audit log"), "aria-label")} autocomplete="off" data-al-search data-dash-hold data-astro-cid-lsrjotyt> </label> </div> <div class="al-timeline" data-astro-cid-lsrjotyt> ${groups.map((g) => renderTemplate`<div class="al-group" data-al-group data-astro-cid-lsrjotyt> <h3 data-astro-cid-lsrjotyt>${g.label}</h3> <div class="al-rows dgl-stagger" data-astro-cid-lsrjotyt> ${g.rows.map((e) => {
    const src = e.source ?? "discord";
    const changesText = (e.changes ?? []).map((c) => `${c.field} ${c.detail}`).join(" ");
    const tsMs = new Date(e.createdAt).getTime();
    return renderTemplate`<article${addAttribute(["al-card", src === "web" && "is-web"], "class:list")}${addAttribute(src, "data-source")}${addAttribute(e.actorId ?? e.actorName, "data-actor")}${addAttribute(e.moduleKey ?? "discord_server", "data-module")}${addAttribute(e.actionType ?? "updated", "data-action-type")}${addAttribute(Number.isFinite(tsMs) ? String(tsMs) : "0", "data-ts")}${addAttribute(`${e.actorName} ${e.action} ${e.moduleLabel ?? ""} ${e.target} ${e.reason ?? ""} ${changesText}`.toLowerCase(), "data-search")} data-astro-cid-lsrjotyt> <div class="al-card-top" data-astro-cid-lsrjotyt> <div class="al-lead" data-astro-cid-lsrjotyt> <span class="al-mod-icon"${addAttribute(`--mc:${e.moduleColor ?? "#8399ff"}`, "style")}${addAttribute(e.moduleLabel ?? "Discord", "title")} data-astro-cid-lsrjotyt> ${renderComponent($$result2, "Icon", $$Icon, { "name": e.moduleIcon ?? "ph:discord-logo-fill", "width": "16", "height": "16", "data-astro-cid-lsrjotyt": true })} <span class="al-badge"${addAttribute(`--c:${ACTION_COLOR[e.actionKey] ?? "#8399ff"}`, "style")} data-astro-cid-lsrjotyt> ${renderComponent($$result2, "Icon", $$Icon, { "name": ACTION_ICON[e.actionKey] ?? "ph:pencil-simple-fill", "width": "9", "height": "9", "data-astro-cid-lsrjotyt": true })} </span> </span> ${e.actorAvatar ? renderTemplate`<img class="al-av al-av-row"${addAttribute(e.actorAvatar, "src")} alt="" width="34" height="34" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-astro-cid-lsrjotyt>` : renderTemplate`<span class="al-noav" data-astro-cid-lsrjotyt>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:robot-fill", "width": "16", "height": "16", "data-astro-cid-lsrjotyt": true })}</span>`} </div> <div class="al-body" data-astro-cid-lsrjotyt> <p class="al-summary" data-astro-cid-lsrjotyt> <b data-astro-cid-lsrjotyt>${e.actorName}</b> ${e.action} <span${addAttribute(["al-src-tag", src === "web" ? "web" : "discord"], "class:list")} data-astro-cid-lsrjotyt> ${renderComponent($$result2, "Icon", $$Icon, { "name": src === "web" ? "ph:globe-fill" : "ph:discord-logo-fill", "width": "11", "height": "11", "data-astro-cid-lsrjotyt": true })} ${src === "web" ? dt("Web") : "Discord"} </span> </p> <span class="al-date"${addAttribute(new Date(e.createdAt).toLocaleString(dashLang), "title")} data-astro-cid-lsrjotyt> ${new Date(e.createdAt).toLocaleString(dashLang, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })} · ${timeAgo(e.createdAt)} </span> ${(e.target || e.reason) && renderTemplate`<div class="al-tags" data-astro-cid-lsrjotyt> ${e.target && renderTemplate`<span class="al-target" data-astro-cid-lsrjotyt>${e.target}</span>`} ${e.reason && renderTemplate`<span class="al-reason" data-astro-cid-lsrjotyt>${dt("Reason")}: ${e.reason}</span>`} </div>`} </div> </div> ${e.changes && e.changes.length > 0 && renderTemplate`<ol class="al-changes" data-astro-cid-lsrjotyt> ${e.changes.map((c, idx) => renderTemplate`<li data-astro-cid-lsrjotyt> <span class="al-c-num" data-astro-cid-lsrjotyt>${idx + 1}</span> <span class="al-c-dot" data-astro-cid-lsrjotyt>·</span> <b class="al-c-field" data-astro-cid-lsrjotyt>${c.field}:</b> <span class="al-c-val" data-astro-cid-lsrjotyt>${c.detail}</span> </li>`)} </ol>`} </article>`;
  })} </div> </div>`)} </div> <p class="sx-empty al-none" hidden data-astro-cid-lsrjotyt>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:magnifying-glass-bold", "width": "16", "height": "16", "data-astro-cid-lsrjotyt": true })}${dt("No event matches that.")}</p> </section> </div>`) })} `;
}, "/home/runner/work/petto-web/petto-web/src/components/DashAuditLog.astro", void 0);

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$Audit = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Audit;
  const dt = makeT(getDashLang(Astro2));
  const { id } = Astro2.params;
  const botToken = getEnv(Astro2, "DISCORD_TOKEN");
  const auth = await getGuildSession(Astro2, id);
  if ("redirect" in auth) return Astro2.redirect(auth.redirect);
  const { session } = auth;
  if (!botToken) return Astro2.redirect("/dash/manage?error=server_not_configured");
  const guildInfo = await getGuildInfo(id, botToken);
  if (!guildInfo) return Astro2.redirect("/dash/manage?error=bot_not_in_guild");
  const ACTION_LABELS = {
    1: dt("Created a channel"),
    2: dt("Updated a channel"),
    3: dt("Deleted a channel"),
    10: dt("Created a permission overwrite"),
    11: dt("Updated a permission overwrite"),
    12: dt("Deleted a permission overwrite"),
    20: "Kicked a member",
    21: "Pruned members",
    22: "Banned a member",
    23: "Unbanned a member",
    24: dt("Updated a member"),
    25: dt("Updated a member role"),
    26: "Moved a member",
    27: "Disconnected a member",
    28: dt("Added a bot"),
    30: dt("Created a role"),
    31: dt("Updated a role"),
    32: dt("Deleted a role"),
    40: dt("Created an invite"),
    41: dt("Updated an invite"),
    42: dt("Deleted an invite"),
    50: dt("Created a webhook"),
    51: dt("Updated a webhook"),
    52: dt("Deleted a webhook"),
    60: dt("Created an emoji"),
    61: dt("Updated an emoji"),
    62: dt("Deleted an emoji"),
    72: dt("Updated the server"),
    73: dt("Updated the server MFA level"),
    74: dt("Updated the server integrations"),
    80: dt("Created an integration"),
    81: dt("Updated an integration"),
    82: dt("Deleted an integration"),
    83: dt("Created a stage instance"),
    84: dt("Updated a stage instance"),
    85: dt("Deleted a stage instance"),
    90: dt("Created a sticker"),
    91: dt("Updated a sticker"),
    92: dt("Deleted a sticker"),
    100: dt("Created an event"),
    101: dt("Updated an event"),
    102: dt("Deleted an event"),
    110: dt("Created a thread"),
    111: dt("Updated a thread"),
    112: dt("Deleted a thread"),
    120: dt("Created an application command"),
    121: dt("Updated an application command"),
    122: dt("Deleted an application command"),
    140: dt("Created an AutoMod rule"),
    141: dt("Updated an AutoMod rule"),
    142: dt("Deleted an AutoMod rule"),
    143: "AutoMod blocked a message",
    144: "AutoMod flagged a message",
    145: "AutoMod timed out a member",
    150: dt("Created a creator monetization request"),
    151: "Accepted creator monetization terms",
    163: dt("Created an onboarding prompt"),
    164: dt("Updated an onboarding prompt"),
    165: dt("Deleted an onboarding prompt"),
    166: dt("Created onboarding"),
    167: dt("Updated onboarding")
  };
  const ACTION_KEYS = {
    1: "create_group",
    2: "update_group_level",
    3: "delete_group",
    10: "create_group",
    11: "update_group_level",
    12: "delete_group",
    20: "remove_member",
    21: "remove_member",
    22: "delete_group",
    23: "add_member",
    24: "update_group_level",
    25: "update_group_level",
    30: "create_group",
    31: "update_group_level",
    32: "delete_group",
    50: "create_group",
    51: "update_group_level",
    52: "delete_group",
    72: "update_group_level",
    140: "create_group",
    141: "update_group_level",
    142: "delete_group"
  };
  function discordActionType(code) {
    if ([1, 10, 23, 28, 30, 40, 50, 60, 80, 83, 90, 100, 110, 120, 140, 150, 163, 166].includes(code)) return "created";
    if ([3, 12, 20, 21, 22, 27, 32, 42, 52, 62, 82, 85, 92, 102, 112, 122, 142, 165].includes(code)) return "deleted";
    return "updated";
  }
  function discordModule(code) {
    if (code >= 1 && code <= 12) return { key: "discord_channels", label: dt("Channels"), icon: "ph:hash-fill", color: "#3b82f6" };
    if (code >= 20 && code <= 28) return { key: "discord_members", label: dt("Members"), icon: "ph:users-three-fill", color: "#ef4444" };
    if (code >= 30 && code <= 32) return { key: "discord_roles", label: dt("Roles"), icon: "ph:tag-fill", color: "#6366f1" };
    if (code >= 50 && code <= 52) return { key: "discord_webhooks", label: dt("Webhooks"), icon: "ph:webhooks-logo-fill", color: "#06b6d4" };
    if (code >= 140 && code <= 145) return { key: "discord_automod", label: "AutoMod", icon: "ph:shield-check-fill", color: "#8b5cf6" };
    return { key: "discord_server", label: "Discord", icon: "ph:discord-logo-fill", color: "#5865f2" };
  }
  function snowflakeDate(id2) {
    try {
      return new Date(Number((BigInt(id2) >> 22n) + 1420070400000n)).toISOString();
    } catch {
      return (/* @__PURE__ */ new Date()).toISOString();
    }
  }
  const WEB_VERB = {
    created: dt("created in"),
    updated: dt("modified"),
    deleted: dt("removed from"),
    toggled: dt("toggled")
  };
  const WEB_ACTION_KEY = {
    created: "create_group",
    updated: "update_group_level",
    deleted: "delete_group",
    toggled: "set_command_level"
  };
  const AUDIT_FRESH_MS = 45e3;
  const [audit, webRaw] = await Promise.all([
    cached(`audit:${id}`, async () => {
      const res = await fetch(`https://discord.com/api/v10/guilds/${id}/audit-logs?limit=100`, { headers: { Authorization: `Bot ${botToken}` } });
      if (!res.ok) return { status: res.status, users: [], entries: [] };
      const payload = await res.json();
      return {
        status: res.status,
        users: (payload.users ?? []).map((u) => ({ id: u.id, name: u.global_name ?? u.username ?? u.id, avatar: u.avatar ?? null })),
        entries: (payload.audit_log_entries ?? []).map((e) => {
          const nameChange = (Array.isArray(e.changes) ? e.changes : []).find((c) => c.key === "name");
          return { id: e.id, user_id: e.user_id ?? null, target_id: e.target_id ?? null, action_type: e.action_type, reason: e.reason ?? null, name: nameChange ? { new_value: nameChange.new_value, old_value: nameChange.old_value } : null };
        })
      };
    }, { freshMs: AUDIT_FRESH_MS, shared: true, keep: (answer) => answer.status === 200 || answer.status === 403 }).catch(() => ({ status: 0, users: [], entries: [] })),
    readWebAuditEntries(Astro2, id)
  ]);
  const auditRes = { ok: audit.status === 200, status: audit.status };
  let auditError = null;
  const discordEntries = [];
  if (auditRes.ok) {
    const users = new Map(audit.users.map((u) => [u.id, u.name]));
    const avatars = new Map(audit.users.map((u) => [u.id, userAvatar(u.id, u.avatar)]));
    for (const e of audit.entries) {
      const nameChange = e.name;
      const targetUser = e.target_id ? users.get(e.target_id) : null;
      const target = targetUser ? String(targetUser) : nameChange?.new_value ?? nameChange?.old_value ?? e.target_id ?? "";
      const mod = discordModule(e.action_type);
      discordEntries.push({
        id: e.id,
        source: "discord",
        actorId: e.user_id ?? null,
        actorName: users.get(e.user_id ?? "") ?? (e.user_id ? `User ${e.user_id}` : "Discord"),
        actorAvatar: e.user_id ? avatars.get(e.user_id) ?? userAvatar(e.user_id, null) : null,
        actionKey: ACTION_KEYS[e.action_type] ?? "",
        actionType: discordActionType(e.action_type),
        action: ACTION_LABELS[e.action_type] ?? `Administrative action (${e.action_type})`,
        moduleKey: mod.key,
        moduleLabel: mod.label,
        moduleIcon: mod.icon,
        moduleColor: mod.color,
        target: target ? String(target) : "",
        reason: e.reason ?? null,
        changes: [],
        createdAt: snowflakeDate(e.id)
      });
    }
  } else if (auditRes.status === 403) {
    auditError = dt("Petto needs the View Audit Log permission in this server.");
  } else {
    auditError = dt("Discord could not return the audit log (HTTP {n}).", { n: auditRes.status });
  }
  const webEntries = webRaw.map((w) => {
    const meta = moduleMetaFor(w.module);
    const label = dt(meta.label);
    return {
      id: w.id,
      source: "web",
      actorId: w.actorId,
      actorName: w.actorName,
      actorAvatar: w.actorAvatar,
      actionKey: WEB_ACTION_KEY[w.actionType] ?? "update_group_level",
      actionType: w.actionType,
      action: `${WEB_VERB[w.actionType] ?? dt("modified")} ${label}`,
      moduleKey: `web_${w.module}`,
      moduleLabel: label,
      moduleIcon: meta.icon,
      moduleColor: meta.color,
      target: "",
      reason: null,
      changes: Array.isArray(w.changes) ? w.changes : [],
      createdAt: w.createdAt
    };
  });
  const entries = [...webEntries, ...discordEntries].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return renderTemplate`${renderComponent($$result, "DashAuditLog", $$DashAuditLog, { "user": session, "guildId": id, "guildName": guildInfo.name, "guildIcon": guildInfo.icon ?? "/assets/mascot-icon.webp", "entries": entries, "error": auditError })}`;
}, "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/audit.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/audit.astro";
const $$url = "/dash/guild/[id]/audit";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Audit,
  file: $$file,
  prerender,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
