import { c as createAstro, a as createComponent, r as renderTemplate, d as renderComponent, m as maybeRenderHead, b as addAttribute, F as Fragment } from '../../../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { $ as $$Icon } from '../../../../chunks/Icon_D004T5mX.mjs';
import { $ as $$DashGuildLayout } from '../../../../chunks/DashGuildLayout_Bh1LNNxn.mjs';
import { $ as $$DashFormKit } from '../../../../chunks/DashFormKit_JtkMUkRA.mjs';
import { g as getDashLang, m as makeT } from '../../../../chunks/dash_deFZ8g-7.mjs';
/* empty css                                                  */
import { a as getGuildSession } from '../../../../chunks/dashAuth_BbS142Qi.mjs';
import { g as getEnv } from '../../../../chunks/env_WnBvzCjc.mjs';
import { j as getGuildInfo, e as getGuildList } from '../../../../chunks/discord_DDrB3WHS.mjs';
export { renderers } from '../../../../renderers.mjs';

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(cooked.slice()) }));
var _a;
const $$Astro$1 = createAstro("https://petto.sbs");
const $$DashGeometryDash = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$DashGeometryDash;
  const dashLang = getDashLang(Astro2);
  const dt = makeT(dashLang);
  const { user, guildId, guildName, guildIcon, tab, hardest, notify, channels, roles, ready, saved, noticeMsg, errorMsg } = Astro2.props;
  const DIFF_ORDER = {
    "Extreme Demon": 0,
    "Insane Demon": 1,
    "Hard Demon": 2,
    "Medium Demon": 3,
    "Easy Demon": 4
  };
  const sortedEntries = [...hardest.entries ?? []].sort((a, b) => {
    const da = DIFF_ORDER[a.difficulty] ?? 99;
    const db = DIFF_ORDER[b.difficulty] ?? 99;
    if (da !== db) return da - db;
    if (a.aredl_rank != null && b.aredl_rank != null) return a.aredl_rank - b.aredl_rank;
    if (a.aredl_rank != null) return -1;
    if (b.aredl_rank != null) return 1;
    return (b.submitted_at ?? 0) - (a.submitted_at ?? 0);
  });
  const pendingList = [...hardest.pending ?? []].sort((a, b) => (b.submitted_at ?? 0) - (a.submitted_at ?? 0));
  const diffCounts = {
    "Extreme Demon": sortedEntries.filter((e) => e.difficulty === "Extreme Demon").length,
    "Insane Demon": sortedEntries.filter((e) => e.difficulty === "Insane Demon").length,
    "Hard Demon": sortedEntries.filter((e) => e.difficulty === "Hard Demon").length,
    "Medium Demon": sortedEntries.filter((e) => e.difficulty === "Medium Demon").length,
    "Easy Demon": sortedEntries.filter((e) => e.difficulty === "Easy Demon").length
  };
  const diffClass = (diff) => {
    if (diff === "Extreme Demon") return "gd-diff-extreme";
    if (diff === "Insane Demon") return "gd-diff-insane";
    if (diff === "Hard Demon") return "gd-diff-hard";
    if (diff === "Medium Demon") return "gd-diff-medium";
    return "gd-diff-easy";
  };
  const channelName = (chId) => {
    if (!chId) return null;
    return channels.find((c) => c.id === chId)?.name ?? chId;
  };
  const notifyCards = [
    {
      key: "rated",
      title: "Rated Levels",
      desc: "Aviso autom\xE1tico cada vez que RobTop califica un nuevo nivel.",
      img: "/assets/gd/rated.png",
      ch: notify.ratedChannelId ?? "",
      role: notify.ratedRoleId ?? ""
    },
    {
      key: "daily",
      title: "Daily Level",
      desc: "Publica la tarjeta con banner del nuevo Daily Level cada d\xEDa.",
      img: "/assets/gd/daily.png",
      ch: notify.dailyChannelId ?? "",
      role: notify.dailyRoleId ?? ""
    },
    {
      key: "weekly",
      title: "Weekly Demon",
      desc: "Publica el Weekly Demon semanal apenas cambia en los servidores.",
      img: "/assets/gd/weekly.png",
      ch: notify.weeklyChannelId ?? "",
      role: notify.weeklyRoleId ?? ""
    },
    {
      key: "event",
      title: "Event Level",
      desc: "Notifica al instante cuando sale un nuevo Event Level oficial.",
      img: "/assets/gd/event.png",
      ch: notify.eventChannelId ?? "",
      role: notify.eventRoleId ?? ""
    }
  ];
  return renderTemplate(_a || (_a = __template(["", "  <script>\n  (function () {\n    function wireGdPanel() {\n      // Auto-toggle alert switches when a channel is picked\n      document.querySelectorAll('[data-gd-card]').forEach(function (card) {\n        if (card.dataset.gdWired) return;\n        card.dataset.gdWired = '1';\n        var toggle = card.querySelector('[data-gd-toggle]');\n        var select = card.querySelector('[data-gd-channel]');\n        if (!toggle || !select) return;\n        select.addEventListener('change', function () {\n          toggle.checked = Boolean(select.value);\n          toggle.dispatchEvent(new Event('change', { bubbles: true }));\n        });\n      });\n\n      // Live search + difficulty filter on Hardest List table\n      var table = document.getElementById('gd-entries-table');\n      var search = document.getElementById('gd-entry-search');\n      var pillsWrap = document.getElementById('gd-diff-filters');\n      if (table && !table.dataset.gdFilterWired) {\n        table.dataset.gdFilterWired = '1';\n        var activeDiff = 'all';\n        var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));\n        var apply = function () {\n          var q = (search && search.value ? search.value.trim().toLowerCase() : '');\n          rows.forEach(function (tr) {\n            var okDiff = activeDiff === 'all' || tr.dataset.diff === activeDiff;\n            var okQ = !q || (tr.dataset.search || '').indexOf(q) !== -1;\n            tr.style.display = okDiff && okQ ? '' : 'none';\n          });\n        };\n        if (search) search.addEventListener('input', apply);\n        if (pillsWrap) {\n          pillsWrap.querySelectorAll('.gd-fpill').forEach(function (btn) {\n            btn.addEventListener('click', function () {\n              activeDiff = btn.dataset.diff || 'all';\n              pillsWrap.querySelectorAll('.gd-fpill').forEach(function (b) { b.classList.toggle('is-on', b === btn); });\n              apply();\n            });\n          });\n        }\n      }\n    }\n    wireGdPanel();\n    document.addEventListener('astro:page-load', wireGdPanel);\n    document.addEventListener('dash:navigated', wireGdPanel);\n  })();\n<\/script>"])), renderComponent($$result, "DashGuildLayout", $$DashGuildLayout, { "guildId": guildId, "guildName": guildName, "guildIcon": guildIcon, "user": user, "active": "geometry-dash", "pageTitle": "Geometry Dash", "data-astro-cid-656kj5bq": true }, { "default": ($$result2) => renderTemplate` ${renderComponent($$result2, "DashFormKit", $$DashFormKit, { "data-astro-cid-656kj5bq": true })} ${maybeRenderHead()}<div class="gd-head" data-astro-cid-656kj5bq> <div data-astro-cid-656kj5bq> <h1 data-astro-cid-656kj5bq>Geometry Dash</h1> <p class="gd-sub" data-astro-cid-656kj5bq>Gestiona la Hardest List de tu comunidad y las alertas automáticas de niveles (Motor GP1).</p> </div> <div class="gd-tabs" role="tablist" data-astro-cid-656kj5bq> <a${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=hardest`, "href")}${addAttribute(`gd-tab${tab === "hardest" ? " is-active" : ""}`, "class")} role="tab"${addAttribute(tab === "hardest", "aria-selected")} data-astro-cid-656kj5bq> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trophy-fill", "width": "15", "height": "15", "data-astro-cid-656kj5bq": true })} <span data-astro-cid-656kj5bq>Hardest List</span> <em class="gd-pill" data-astro-cid-656kj5bq>${sortedEntries.length}</em> </a> <a${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=notify`, "href")}${addAttribute(`gd-tab${tab === "notify" ? " is-active" : ""}`, "class")} role="tab"${addAttribute(tab === "notify", "aria-selected")} data-astro-cid-656kj5bq> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:bell-ringing-fill", "width": "15", "height": "15", "data-astro-cid-656kj5bq": true })} <span data-astro-cid-656kj5bq>Alertas GD</span> </a> </div> </div> ${saved && renderTemplate`<div class="dfx-flash" data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:check-circle-fill", "width": "15", "height": "15", "data-astro-cid-656kj5bq": true })}${noticeMsg || dt("Saved.")}</div>`}${errorMsg && renderTemplate`<div class="dfx-flash dfx-warn" data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-656kj5bq": true })}${errorMsg}</div>`}${!ready && !errorMsg && renderTemplate`<div class="dfx-flash dfx-warn" data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-656kj5bq": true })}Las tablas de Geometry Dash aún no están creadas en la base de datos. Actualiza el bot para activar este panel.</div>`}${tab === "hardest" ? renderTemplate`<div class="gd-stack" data-astro-cid-656kj5bq>  <div class="gd-kpis" data-astro-cid-656kj5bq> <div class="gd-kpi" data-astro-cid-656kj5bq> <span class="gd-kpi-label" data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trophy-fill", "width": "14", "height": "14", "data-astro-cid-656kj5bq": true })} Récords aprobados</span> <strong class="gd-kpi-val" data-astro-cid-656kj5bq>${sortedEntries.length}</strong> <span class="gd-kpi-sub" data-astro-cid-656kj5bq>${diffCounts["Extreme Demon"]} Extreme · ${diffCounts["Insane Demon"]} Insane</span> </div> <div${addAttribute(`gd-kpi${pendingList.length > 0 ? " is-alert" : ""}`, "class")} data-astro-cid-656kj5bq> <span class="gd-kpi-label" data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:tray-fill", "width": "14", "height": "14", "data-astro-cid-656kj5bq": true })} Pendientes de revisión</span> <strong class="gd-kpi-val" data-astro-cid-656kj5bq>${pendingList.length}</strong> <span class="gd-kpi-sub" data-astro-cid-656kj5bq>${hardest.logChannelId ? `Revisi\xF3n en #${channelName(hardest.logChannelId)}` : "Aprobaci\xF3n autom\xE1tica activa"}</span> </div> <div class="gd-kpi" data-astro-cid-656kj5bq> <span class="gd-kpi-label" data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:push-pin-fill", "width": "14", "height": "14", "data-astro-cid-656kj5bq": true })} Mensaje fijado del Top</span> <strong class="gd-kpi-val gd-kpi-sm" data-astro-cid-656kj5bq>${hardest.topMessageId ? "Activo" : "Sin fijar"}</strong> <span class="gd-kpi-sub" data-astro-cid-656kj5bq>${hardest.topChannelId ? `#${channelName(hardest.topChannelId)}` : "Usa /hardest topmsg en Discord"}</span> </div> </div>  ${pendingList.length > 0 && renderTemplate`<section class="dfx-sec gd-pending-sec" data-astro-cid-656kj5bq> <div class="dfx-sec-head" data-astro-cid-656kj5bq> <h2 data-astro-cid-656kj5bq>Solicitudes pendientes (${pendingList.length})</h2> <p data-astro-cid-656kj5bq>Aprueba o rechaza los envíos directamente desde la web. Al aprobar, se añaden al instante a la Hardest List.</p> </div> <div class="gd-pending-list" data-astro-cid-656kj5bq> ${pendingList.map((p) => renderTemplate`<div class="gd-pending-card" data-astro-cid-656kj5bq> <div class="gd-pending-info" data-astro-cid-656kj5bq> <div class="gd-pending-top" data-astro-cid-656kj5bq> <span${addAttribute(`gd-diff ${diffClass(p.difficulty)}`, "class")} data-astro-cid-656kj5bq>${p.difficulty}</span> ${p.isUpdate && renderTemplate`<span class="gd-tag-upd" data-astro-cid-656kj5bq>Actualización</span>`} <strong data-astro-cid-656kj5bq>${p.level_name}</strong> <span class="gd-muted" data-astro-cid-656kj5bq>por ${p.level_author} · ID <code data-astro-cid-656kj5bq>${p.level_id}</code></span> </div> <div class="gd-pending-meta" data-astro-cid-656kj5bq> <span data-astro-cid-656kj5bq>Jugador: <b data-astro-cid-656kj5bq>${p.gd_username}</b> (<code data-astro-cid-656kj5bq>${p.user_id}</code>)</span> ${p.aredl_rank && renderTemplate`<span data-astro-cid-656kj5bq>· <b data-astro-cid-656kj5bq>#${p.aredl_rank} AREDL</b></span>`} ${p.progress_url && renderTemplate`<span data-astro-cid-656kj5bq>· <a${addAttribute(p.progress_url, "href")} target="_blank" rel="noopener noreferrer" data-astro-cid-656kj5bq>Ver video</a></span>`} ${p.screenshot_url && renderTemplate`<span data-astro-cid-656kj5bq>· <a${addAttribute(p.screenshot_url, "href")} target="_blank" rel="noopener noreferrer" data-astro-cid-656kj5bq>Captura</a></span>`} </div> </div> <div class="gd-pending-acts" data-astro-cid-656kj5bq> <form method="POST"${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=hardest`, "action")} data-astro-cid-656kj5bq> <input type="hidden" name="action" value="approve_pending" data-astro-cid-656kj5bq> <input type="hidden" name="pending_id"${addAttribute(p.id, "value")} data-astro-cid-656kj5bq> <button type="submit" class="gd-btn-ok"${addAttribute(!ready, "disabled")} data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:check-bold", "width": "13", "height": "13", "data-astro-cid-656kj5bq": true })} Aprobar</button> </form> <form method="POST"${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=hardest`, "action")} data-astro-cid-656kj5bq> <input type="hidden" name="action" value="reject_pending" data-astro-cid-656kj5bq> <input type="hidden" name="pending_id"${addAttribute(p.id, "value")} data-astro-cid-656kj5bq> <button type="submit" class="gd-btn-no"${addAttribute(!ready, "disabled")} data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:x-bold", "width": "13", "height": "13", "data-astro-cid-656kj5bq": true })} Rechazar</button> </form> </div> </div>`)} </div> </section>`}  <form method="POST"${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=hardest`, "action")} class="dfx-form" data-astro-cid-656kj5bq> <input type="hidden" name="action" value="save_hardest" data-astro-cid-656kj5bq> <section class="dfx-sec" data-astro-cid-656kj5bq> <div class="dfx-sec-head" data-astro-cid-656kj5bq> <h2 data-astro-cid-656kj5bq>Configuración de canales</h2> <p data-astro-cid-656kj5bq>Elige el canal del mensaje fijado del Top, el canal de anuncios aprobados y el de revisión del staff.</p> </div> <div class="dfx-grid dfx-grid-3" data-astro-cid-656kj5bq> <div class="dfx-field" data-astro-cid-656kj5bq> <label for="gd-top-ch" data-astro-cid-656kj5bq>Canal del Top Hardest List</label> <select id="gd-top-ch" name="top_channel_id" data-astro-cid-656kj5bq> <option value="" data-astro-cid-656kj5bq>Ninguno</option> ${channels.map((ch) => renderTemplate`<option${addAttribute(ch.id, "value")}${addAttribute(ch.id === (hardest.topChannelId ?? ""), "selected")} data-astro-cid-656kj5bq>#${ch.name}</option>`)} </select> <span class="dfx-hint" data-astro-cid-656kj5bq>Dónde se muestra el mensaje interactivo del ranking (<code data-astro-cid-656kj5bq>/hardest topmsg</code>).</span> </div> <div class="dfx-field" data-astro-cid-656kj5bq> <label for="gd-ch" data-astro-cid-656kj5bq>Canal de anuncios aprobados</label> <select id="gd-ch" name="channel_id" data-astro-cid-656kj5bq> <option value="" data-astro-cid-656kj5bq>Ninguno (no anunciar)</option> ${channels.map((ch) => renderTemplate`<option${addAttribute(ch.id, "value")}${addAttribute(ch.id === (hardest.channelId ?? ""), "selected")} data-astro-cid-656kj5bq>#${ch.name}</option>`)} </select> <span class="dfx-hint" data-astro-cid-656kj5bq>Publica la tarjeta con banner al aprobar un récord (<code data-astro-cid-656kj5bq>/hardest canal</code>).</span> </div> <div class="dfx-field" data-astro-cid-656kj5bq> <label for="gd-log" data-astro-cid-656kj5bq>Canal de revisiones del staff</label> <select id="gd-log" name="log_channel_id" data-astro-cid-656kj5bq> <option value="" data-astro-cid-656kj5bq>Ninguno (aprobación automática)</option> ${channels.map((ch) => renderTemplate`<option${addAttribute(ch.id, "value")}${addAttribute(ch.id === (hardest.logChannelId ?? ""), "selected")} data-astro-cid-656kj5bq>#${ch.name}</option>`)} </select> <span class="dfx-hint" data-astro-cid-656kj5bq>Si eliges uno, los envíos esperan aprobación del staff (<code data-astro-cid-656kj5bq>/hardest log</code>).</span> </div> </div> <div class="gd-top-actions" data-astro-cid-656kj5bq> <button type="submit" name="action" value="publish_top" class="btn btn-accent btn-sm"${addAttribute(!ready, "disabled")} data-astro-cid-656kj5bq> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:push-pin-fill", "width": "13", "height": "13", "data-astro-cid-656kj5bq": true })} <span data-astro-cid-656kj5bq>${hardest.topMessageId ? "Actualizar mensaje del Top en Discord" : "Publicar Top en Discord ahora"}</span> </button> <div class="gd-cmd-bar" data-astro-cid-656kj5bq> <span data-astro-cid-656kj5bq>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:terminal-window-fill", "width": "14", "height": "14", "data-astro-cid-656kj5bq": true })} Comandos:</span> <code data-astro-cid-656kj5bq>/hardest enviar</code> <code data-astro-cid-656kj5bq>/hardest update</code> <code data-astro-cid-656kj5bq>/hardest topmsg</code> </div> </div> </section> <section class="dfx-sec" data-astro-cid-656kj5bq> <div class="dfx-sec-head gd-sec-row" data-astro-cid-656kj5bq> <div data-astro-cid-656kj5bq> <h2 data-astro-cid-656kj5bq>Récords de la Hardest List (${sortedEntries.length})</h2> <p data-astro-cid-656kj5bq>Filtra por dificultad, busca por jugador o nivel, edita el rank AREDL o elimina entradas.</p> </div> ${sortedEntries.length > 0 && renderTemplate`<button type="submit" form="gd-reset-form" class="btn btn-ghost btn-sm gd-danger-btn"${addAttribute(!ready, "disabled")} data-astro-cid-656kj5bq> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "14", "height": "14", "data-astro-cid-656kj5bq": true })} <span data-astro-cid-656kj5bq>Vaciar lista</span> </button>`} </div> ${sortedEntries.length > 0 && renderTemplate`<div class="gd-toolbar" data-astro-cid-656kj5bq> <label class="gd-search" data-astro-cid-656kj5bq> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:magnifying-glass", "width": "15", "height": "15", "data-astro-cid-656kj5bq": true })} <input type="search" id="gd-entry-search" placeholder="Buscar nivel, autor, jugador o ID..." autocomplete="off" data-astro-cid-656kj5bq> </label> <div class="gd-filter-pills" id="gd-diff-filters" data-astro-cid-656kj5bq> <button type="button" class="gd-fpill is-on" data-diff="all" data-astro-cid-656kj5bq>Todos (${sortedEntries.length})</button> <button type="button" class="gd-fpill" data-diff="Extreme Demon" data-astro-cid-656kj5bq>Extreme (${diffCounts["Extreme Demon"]})</button> <button type="button" class="gd-fpill" data-diff="Insane Demon" data-astro-cid-656kj5bq>Insane (${diffCounts["Insane Demon"]})</button> <button type="button" class="gd-fpill" data-diff="Hard Demon" data-astro-cid-656kj5bq>Hard (${diffCounts["Hard Demon"]})</button> <button type="button" class="gd-fpill" data-diff="Medium Demon" data-astro-cid-656kj5bq>Medium (${diffCounts["Medium Demon"]})</button> <button type="button" class="gd-fpill" data-diff="Easy Demon" data-astro-cid-656kj5bq>Easy (${diffCounts["Easy Demon"]})</button> </div> </div>`} ${sortedEntries.length === 0 ? renderTemplate`<div class="gd-empty" data-astro-cid-656kj5bq> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trophy-fill", "width": "26", "height": "26", "data-astro-cid-656kj5bq": true })} <p data-astro-cid-656kj5bq>Todavía no hay récords en la Hardest List de este servidor.</p> <span data-astro-cid-656kj5bq>Los miembros pueden enviar su nivel con <code data-astro-cid-656kj5bq>/hardest enviar</code> o puedes añadir uno manualmente abajo.</span> </div>` : renderTemplate`<div class="gd-table-wrap" data-astro-cid-656kj5bq> <table class="gd-table" id="gd-entries-table" data-astro-cid-656kj5bq> <thead data-astro-cid-656kj5bq> <tr data-astro-cid-656kj5bq> <th class="gd-th-pos" data-astro-cid-656kj5bq>#</th> <th data-astro-cid-656kj5bq>Nivel</th> <th data-astro-cid-656kj5bq>Jugador</th> <th data-astro-cid-656kj5bq>Dificultad</th> <th data-astro-cid-656kj5bq>Rank AREDL</th> <th data-astro-cid-656kj5bq>Pruebas</th> <th class="gd-th-act" data-astro-cid-656kj5bq>Acción</th> </tr> </thead> <tbody data-astro-cid-656kj5bq> ${sortedEntries.map((e, idx) => renderTemplate`<tr${addAttribute(e.difficulty, "data-diff")}${addAttribute(`${e.level_name} ${e.level_author} ${e.gd_username} ${e.level_id} ${e.user_id}`.toLowerCase(), "data-search")} data-astro-cid-656kj5bq> <td class="gd-td-pos" data-astro-cid-656kj5bq>#${idx + 1}</td> <td data-astro-cid-656kj5bq> <div class="gd-lv-name" data-astro-cid-656kj5bq>${e.level_name}</div> <div class="gd-lv-meta" data-astro-cid-656kj5bq>por ${e.level_author} · ID <code data-astro-cid-656kj5bq>${e.level_id}</code></div> </td> <td data-astro-cid-656kj5bq> <div class="gd-lv-name" data-astro-cid-656kj5bq>${e.gd_username || "-"}</div> <div class="gd-lv-meta" data-astro-cid-656kj5bq><code data-astro-cid-656kj5bq>${e.user_id}</code></div> </td> <td data-astro-cid-656kj5bq><span${addAttribute(`gd-diff ${diffClass(e.difficulty)}`, "class")} data-astro-cid-656kj5bq>${e.difficulty}</span></td> <td data-astro-cid-656kj5bq> <input type="number"${addAttribute(`rank_${e.id}`, "name")}${addAttribute(e.aredl_rank ?? "", "value")} min="1" max="100000" placeholder="-" class="gd-rank-input"${addAttribute(`Rank AREDL para ${e.level_name}`, "aria-label")} data-astro-cid-656kj5bq> </td> <td class="gd-links" data-astro-cid-656kj5bq> ${e.progress_url ? renderTemplate`<a${addAttribute(e.progress_url, "href")} target="_blank" rel="noopener noreferrer" data-astro-cid-656kj5bq>Video</a>` : renderTemplate`<span class="gd-muted" data-astro-cid-656kj5bq>-</span>`} ${e.screenshot_url && renderTemplate`${renderComponent($$result2, "Fragment", Fragment, { "data-astro-cid-656kj5bq": true }, { "default": ($$result3) => renderTemplate` · <a${addAttribute(e.screenshot_url, "href")} target="_blank" rel="noopener noreferrer" data-astro-cid-656kj5bq>Captura</a>` })}`} </td> <td class="gd-th-act" data-astro-cid-656kj5bq> <button type="submit"${addAttribute(`del-${e.id}`, "form")} class="gd-del-btn" title="Eliminar entrada" data-astro-cid-656kj5bq> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "14", "height": "14", "data-astro-cid-656kj5bq": true })} </button> </td> </tr>`)} </tbody> </table> </div>`} <div class="dfx-foot" data-astro-cid-656kj5bq> <button type="submit" class="btn btn-accent btn-sm"${addAttribute(!ready, "disabled")} data-astro-cid-656kj5bq>${dt("Save changes")}</button> </div> </section> </form>  <section class="dfx-sec" data-astro-cid-656kj5bq> <div class="dfx-sec-head" data-astro-cid-656kj5bq> <h2 data-astro-cid-656kj5bq>Gestión manual</h2> <p data-astro-cid-656kj5bq>Añade un récord directamente a la tabla sin pasar por la cola de revisión.</p> </div> <details class="dfx-acc" data-astro-cid-656kj5bq> <summary data-astro-cid-656kj5bq> <span class="dfx-acc-title" data-astro-cid-656kj5bq> <b data-astro-cid-656kj5bq>Añadir récord manualmente</b> <em data-astro-cid-656kj5bq>Registra un nivel en la Hardest List directo desde el panel.</em> </span> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:caret-down-bold", "class": "dfx-caret", "width": "14", "height": "14", "data-astro-cid-656kj5bq": true })} </summary> <div class="dfx-acc-body" data-astro-cid-656kj5bq> <form method="POST"${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=hardest`, "action")} class="dfx-form" data-no-savebar data-astro-cid-656kj5bq> <input type="hidden" name="action" value="add_entry" data-astro-cid-656kj5bq> <div class="dfx-grid dfx-grid-3" data-astro-cid-656kj5bq> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>ID del nivel *</label> <input type="number" name="new_level_id" placeholder="Ej: 59626284" required min="1" data-astro-cid-656kj5bq> </div> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>Nombre del nivel *</label> <input type="text" name="new_level_name" placeholder="Ej: Future Funk II" required maxlength="80" data-astro-cid-656kj5bq> </div> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>Creador del nivel</label> <input type="text" name="new_level_author" placeholder="Ej: JonathanGD" maxlength="50" data-astro-cid-656kj5bq> </div> </div> <div class="dfx-grid dfx-grid-3" data-astro-cid-656kj5bq> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>Usuario de Geometry Dash *</label> <input type="text" name="new_gd_username" placeholder="Ej: MrLiancito" required maxlength="50" data-astro-cid-656kj5bq> </div> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>Dificultad</label> <select name="new_difficulty" data-astro-cid-656kj5bq> <option value="Extreme Demon" data-astro-cid-656kj5bq>Extreme Demon</option> <option value="Insane Demon" data-astro-cid-656kj5bq>Insane Demon</option> <option value="Hard Demon" data-astro-cid-656kj5bq>Hard Demon</option> <option value="Medium Demon" data-astro-cid-656kj5bq>Medium Demon</option> <option value="Easy Demon" data-astro-cid-656kj5bq>Easy Demon</option> </select> </div> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>Rank AREDL (opcional)</label> <input type="number" name="new_aredl_rank" placeholder="Ej: 150" min="1" max="100000" data-astro-cid-656kj5bq> </div> </div> <div class="dfx-grid dfx-grid-2" data-astro-cid-656kj5bq> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>ID de Discord del jugador (opcional)</label> <input type="text" name="new_user_id" placeholder="Por defecto tu propio ID" maxlength="25" data-astro-cid-656kj5bq> </div> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>Enlace de video / prueba (opcional)</label> <input type="url" name="new_progress_url" placeholder="https://youtu.be/..." maxlength="220" data-astro-cid-656kj5bq> </div> </div> <div class="gd-actions" data-astro-cid-656kj5bq> <button type="submit" class="btn btn-accent btn-sm"${addAttribute(!ready, "disabled")} data-astro-cid-656kj5bq> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "13", "height": "13", "data-astro-cid-656kj5bq": true })} <span data-astro-cid-656kj5bq>Añadir récord</span> </button> </div> </form> </div> </details> </section> ${sortedEntries.map((e) => renderTemplate`<form${addAttribute(`del-${e.id}`, "id")} method="POST"${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=hardest`, "action")} style="display:none" data-astro-cid-656kj5bq> <input type="hidden" name="action" value="delete_entry" data-astro-cid-656kj5bq> <input type="hidden" name="entry_id"${addAttribute(e.id, "value")} data-astro-cid-656kj5bq> </form>`)} <form id="gd-reset-form" method="POST"${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=hardest`, "action")} style="display:none" data-confirm="¿Seguro que quieres borrar todas las entradas de la Hardest List?" data-astro-cid-656kj5bq> <input type="hidden" name="action" value="reset_entries" data-astro-cid-656kj5bq> </form> </div>` : renderTemplate`<form method="POST"${addAttribute(`/dash/guild/${guildId}/geometry-dash?tab=notify`, "action")} class="dfx-form gd-stack" data-astro-cid-656kj5bq> <input type="hidden" name="action" value="save_notify" data-astro-cid-656kj5bq> <section class="dfx-sec" data-astro-cid-656kj5bq> <div class="dfx-sec-head" data-astro-cid-656kj5bq> <h2 data-astro-cid-656kj5bq>Alertas automáticas de Geometry Dash</h2> <p data-astro-cid-656kj5bq>Petto vigila los servidores de RobTop cada 60 segundos y envía una tarjeta con banner automáticamente.</p> </div> <div class="gd-notify-grid" data-astro-cid-656kj5bq> ${notifyCards.map((c) => {
    const active = Boolean(c.ch);
    return renderTemplate`<div class="gd-ncard" data-gd-card data-astro-cid-656kj5bq> <div class="gd-ncard-head" data-astro-cid-656kj5bq> <div class="gd-ncard-title" data-astro-cid-656kj5bq> <img${addAttribute(c.img, "src")}${addAttribute(c.title, "alt")} class="gd-ncard-img" width="32" height="32" data-astro-cid-656kj5bq> <div data-astro-cid-656kj5bq> <b data-astro-cid-656kj5bq>${c.title}</b> <p data-astro-cid-656kj5bq>${c.desc}</p> </div> </div> <input type="checkbox" class="dfx-t"${addAttribute(`${c.key}_enabled`, "name")} data-gd-toggle${addAttribute(active, "checked")}${addAttribute(`Activar ${c.title}`, "aria-label")} data-astro-cid-656kj5bq> </div> <div class="gd-ncard-fields" data-astro-cid-656kj5bq> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>Canal de publicación</label> <select${addAttribute(`${c.key}_channel_id`, "name")} data-gd-channel data-astro-cid-656kj5bq> <option value="" data-astro-cid-656kj5bq>Selecciona un canal</option> ${channels.map((ch) => renderTemplate`<option${addAttribute(ch.id, "value")}${addAttribute(ch.id === c.ch, "selected")} data-astro-cid-656kj5bq>#${ch.name}</option>`)} </select> </div> <div class="dfx-field" data-astro-cid-656kj5bq> <label data-astro-cid-656kj5bq>Rol a mencionar (opcional)</label> <select${addAttribute(`${c.key}_role_id`, "name")} data-astro-cid-656kj5bq> <option value="" data-astro-cid-656kj5bq>Sin mención</option> ${roles.map((r) => renderTemplate`<option${addAttribute(r.id, "value")}${addAttribute(r.id === c.role, "selected")} data-astro-cid-656kj5bq>@${r.name}</option>`)} </select> </div> </div> </div>`;
  })} </div> <div class="gd-style-box" data-astro-cid-656kj5bq> <div class="gd-style-head" data-astro-cid-656kj5bq> <h3 data-astro-cid-656kj5bq>Diseño de la tarjeta</h3> <p data-astro-cid-656kj5bq>Personaliza qué elementos aparecen en cada notificación automática (estilo Rateon).</p> </div> <label class="dfx-switch" data-astro-cid-656kj5bq> <span data-astro-cid-656kj5bq> <b data-astro-cid-656kj5bq>Banner con miniatura del nivel (1000×260)</b> <em data-astro-cid-656kj5bq>Muestra la miniatura y carita de dificultad arriba junto al icono del creador; si se apaga, usa solo el icono de dificultad a la derecha.</em> </span> <input type="checkbox" class="dfx-t" name="show_banner"${addAttribute(notify.showBanner !== false, "checked")} data-astro-cid-656kj5bq> </label> <label class="dfx-switch" data-astro-cid-656kj5bq> <span data-astro-cid-656kj5bq> <b data-astro-cid-656kj5bq>Botones interactivos (Profile y Comments)</b> <em data-astro-cid-656kj5bq>Añade botones debajo de la alerta para abrir el perfil del creador o los comentarios del nivel.</em> </span> <input type="checkbox" class="dfx-t" name="show_buttons"${addAttribute(Boolean(notify.showButtons), "checked")} data-astro-cid-656kj5bq> </label> <label class="dfx-switch" data-astro-cid-656kj5bq> <span data-astro-cid-656kj5bq> <b data-astro-cid-656kj5bq>Mostrar descripción del nivel</b> <em data-astro-cid-656kj5bq>Incluye la descripción escrita por el creador debajo del título del nivel.</em> </span> <input type="checkbox" class="dfx-t" name="show_description"${addAttribute(Boolean(notify.showDescription), "checked")} data-astro-cid-656kj5bq> </label> </div> <div class="dfx-foot" data-astro-cid-656kj5bq> <button type="submit" class="btn btn-accent btn-sm"${addAttribute(!ready, "disabled")} data-astro-cid-656kj5bq>${dt("Save changes")}</button> </div> </section> </form>`}` }));
}, "/home/runner/work/petto-web/petto-web/src/components/DashGeometryDash.astro", void 0);

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$GeometryDash = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$GeometryDash;
  const { id } = Astro2.params;
  const botToken = getEnv(Astro2, "DISCORD_TOKEN");
  const apiUrl = getEnv(Astro2, "PETTO_BOT_API_URL");
  const apiKey = getEnv(Astro2, "PETTO_BOT_API_SECRET");
  const auth = await getGuildSession(Astro2, id);
  if ("redirect" in auth) return Astro2.redirect(auth.redirect);
  const { session } = auth;
  if (!botToken || !apiUrl || !apiKey) return Astro2.redirect("/dash/manage?error=server_not_configured");
  const apiHeaders = { apikey: apiKey, Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" };
  const tab = Astro2.url.searchParams.get("tab") === "notify" ? "notify" : "hardest";
  const snowflake = (value) => /^\d{15,25}$/.test(String(value ?? "").trim()) ? String(value).trim() : null;
  let saved = false;
  let noticeMsg = null;
  let errorMsg = null;
  let tableMissing = false;
  function buildHardestTopV2(entries, guildName, guildIcon) {
    const byDiff = (diff) => {
      const map = /* @__PURE__ */ new Map();
      for (const e of entries) {
        if (e.difficulty !== diff) continue;
        const cur = map.get(e.level_id);
        const u = { user_id: e.user_id, gd_username: e.gd_username, progress_url: e.progress_url, screenshot_url: e.screenshot_url };
        if (!cur) map.set(e.level_id, { ...e, users: [u] });
        else cur.users.push(u);
      }
      return [...map.values()].sort((a, b) => {
        if (a.aredl_rank != null && b.aredl_rank != null) return a.aredl_rank - b.aredl_rank;
        if (a.aredl_rank != null) return -1;
        if (b.aredl_rank != null) return 1;
        return (b.submitted_at ?? 0) - (a.submitted_at ?? 0);
      });
    };
    const extremes = byDiff("Extreme Demon").slice(0, 5);
    const totalUnique = new Set(entries.map((e) => e.level_id)).size;
    const headerContent = `### <:ExtremeDemon:1577556861593325599> ${guildName.toUpperCase()} \u2014 HARDEST LIST
Ranking de r\xE9cords de Geometry Dash del servidor.
Usa \`/hardest enviar\` para registrar tu nivel o \`/hardest update\` para actualizarlo.`;
    const inner = [
      guildIcon ? { type: 9, accessory: { type: 11, media: { url: guildIcon }, description: null, spoiler: false }, components: [{ type: 10, content: headerContent }] } : { type: 10, content: headerContent },
      { type: 14, divider: true, spacing: 1 }
    ];
    if (!extremes.length) {
      inner.push({
        type: 10,
        content: totalUnique > 0 ? `Todav\xEDa no hay **Extreme Demons** registrados, pero hay **${totalUnique}** r\xE9cord(s) en otras dificultades.
Pulsa los botones de abajo para explorar cada categor\xEDa.` : "Todav\xEDa no hay r\xE9cords registrados en la Hardest List. \xA1S\xE9 el primero con `/hardest enviar`!"
      });
    } else {
      extremes.forEach((entry, i) => {
        const medal = i === 0 ? "<:top1:1577556840382726184>" : i === 1 ? "<:top2_10:1577556843939627099>" : i === 2 ? "<:top11_50:1577556833139429397>" : `**#${i + 1}**`;
        const mentions = entry.users.map((u) => `<@${u.user_id}>${u.gd_username ? ` \`${u.gd_username}\`` : ""}`).join(" | ");
        const links = entry.users.map((u) => [u.progress_url ? `[Video](<${u.progress_url}>)` : "", u.screenshot_url ? `[Captura](<${u.screenshot_url}>)` : ""].filter(Boolean).join(" \xB7 ") || "Sin prueba").join(" | ");
        const aredl = `
<:ExtremeDemon:1577556861593325599> [${entry.aredl_rank != null ? `#${entry.aredl_rank} en AREDL` : "Ver en AREDL"}](<https://aredl.net/list/${entry.level_id}>)`;
        inner.push({
          type: 10,
          content: `${medal} \u2014 ${mentions}
**__${entry.level_name}__** por ${entry.level_author} \xB7 ${links}${aredl}
**Level ID:** \`${entry.level_id}\``
        });
        if (i < extremes.length - 1) inner.push({ type: 14, divider: true, spacing: 1 });
      });
    }
    inner.push({ type: 14, divider: true, spacing: 1 });
    inner.push({ type: 10, content: "-# Explora cada dificultad con los botones de abajo:" });
    inner.push({
      type: 1,
      components: [
        { type: 2, style: 2, emoji: { name: "ExtremeDemon", id: "1577556861593325599" }, label: String(byDiff("Extreme Demon").length), custom_id: "hardest_diff:extreme:0" },
        { type: 2, style: 2, emoji: { name: "demoninsane", id: "1577707630963855490" }, label: String(byDiff("Insane Demon").length), custom_id: "hardest_diff:insane:0" },
        { type: 2, style: 2, emoji: { name: "demonhard", id: "1577707629155979264" }, label: String(byDiff("Hard Demon").length), custom_id: "hardest_diff:hard:0" },
        { type: 2, style: 2, emoji: { name: "demonmedium", id: "1577707627390304317" }, label: String(byDiff("Medium Demon").length), custom_id: "hardest_diff:medium:0" },
        { type: 2, style: 2, emoji: { name: "demoneasy", id: "1577707625335226480" }, label: String(byDiff("Easy Demon").length), custom_id: "hardest_diff:easy:0" }
      ]
    });
    return {
      components: [{ type: 17, accent_color: null, spoiler: false, components: inner }],
      flags: 32768,
      allowed_mentions: { parse: [] }
    };
  }
  async function publishOrRefreshTop(topChannelId, topMessageId, entries, guildName, guildIcon, forceNew = false) {
    const payload = buildHardestTopV2(entries, guildName, guildIcon);
    const headers = { Authorization: `Bot ${botToken}`, "Content-Type": "application/json" };
    if (!forceNew && topMessageId) {
      const patchRes = await fetch(`https://discord.com/api/v10/channels/${topChannelId}/messages/${topMessageId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify(payload)
      }).catch(() => null);
      if (patchRes?.ok) return { ok: true, messageId: topMessageId };
    }
    const postRes = await fetch(`https://discord.com/api/v10/channels/${topChannelId}/messages`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload)
    }).catch(() => null);
    if (!postRes?.ok) return { ok: false, messageId: topMessageId };
    const data = await postRes.json().catch(() => null);
    return { ok: true, messageId: data?.id ? String(data.id) : topMessageId };
  }
  async function readHardestRow() {
    const res = await fetch(`${apiUrl}/rest/v1/gd_hardest_config?guild_id=eq.${encodeURIComponent(id)}&select=*`, { headers: apiHeaders });
    if (!res.ok) return { ok: false, row: null };
    const rows = await res.json().catch(() => []);
    return { ok: true, row: Array.isArray(rows) ? rows[0] ?? null : null };
  }
  async function writeHardestRow(payload) {
    return fetch(`${apiUrl}/rest/v1/gd_hardest_config?on_conflict=guild_id`, {
      method: "POST",
      headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ ...payload, guild_id: id, updated_at: (/* @__PURE__ */ new Date()).toISOString() })
    });
  }
  if (Astro2.request.method === "POST") {
    const form = await Astro2.request.formData();
    const actions = form.getAll("action").map(String);
    const action = actions.includes("publish_top") ? "publish_top" : actions[0] ?? "";
    if (action === "save_hardest" || action === "delete_entry" || action === "reset_entries" || action === "approve_pending" || action === "reject_pending" || action === "add_entry" || action === "publish_top") {
      const cur = await readHardestRow();
      const prev = cur.row ?? {};
      let entries = Array.isArray(prev.entries) ? [...prev.entries] : [];
      const pending = prev.pending && typeof prev.pending === "object" ? { ...prev.pending } : {};
      let channelId = prev.channel_id ?? null;
      let logChannelId = prev.log_channel_id ?? null;
      let topChannelId = prev.top_channel_id ?? null;
      let topMessageId = prev.top_message_id ?? null;
      if (action === "save_hardest") {
        channelId = snowflake(form.get("channel_id"));
        logChannelId = snowflake(form.get("log_channel_id"));
        const nextTopCh = snowflake(form.get("top_channel_id"));
        if (nextTopCh !== topChannelId) {
          topChannelId = nextTopCh;
          topMessageId = null;
        }
        for (const [k, v] of form.entries()) {
          if (k.startsWith("rank_")) {
            const entryId = k.slice(5);
            const raw = String(v ?? "").trim();
            const parsed = raw ? Math.max(1, Math.min(1e5, Math.floor(Number(raw)) || 0)) || null : null;
            const target = entries.find((e) => String(e.id) === entryId);
            if (target) target.aredl_rank = parsed;
          }
        }
      } else if (action === "publish_top") {
        const targetCh = snowflake(form.get("top_channel_id")) ?? topChannelId;
        if (!targetCh) {
          errorMsg = "Selecciona primero un canal para el Top Hardest List.";
        } else {
          const gInfo = await getGuildInfo(id, botToken);
          const changedCh = targetCh !== topChannelId;
          const pub = await publishOrRefreshTop(targetCh, changedCh ? null : topMessageId, entries, gInfo?.name || "Servidor", gInfo?.icon || null, changedCh);
          if (pub.ok && pub.messageId) {
            topChannelId = targetCh;
            topMessageId = pub.messageId;
            noticeMsg = "Mensaje del Top Hardest List publicado y actualizado en Discord.";
          } else {
            errorMsg = "No pude publicar el mensaje en ese canal. Revisa que Petto tenga permiso de enviar mensajes ah\xED.";
          }
        }
      } else if (action === "delete_entry") {
        const entryId = String(form.get("entry_id") ?? "").trim();
        if (entryId) entries = entries.filter((e) => String(e.id) !== entryId);
      } else if (action === "reset_entries") {
        entries = [];
      } else if (action === "approve_pending") {
        const pid = String(form.get("pending_id") ?? "").trim();
        const item = pid ? pending[pid] : null;
        if (item) {
          delete pending[pid];
          if (item.isUpdate) entries = entries.filter((e) => String(e.user_id) !== String(item.user_id));
          const { isUpdate: _u, ...clean } = item;
          entries.push(clean);
        }
      } else if (action === "reject_pending") {
        const pid = String(form.get("pending_id") ?? "").trim();
        if (pid && pending[pid]) delete pending[pid];
      } else if (action === "add_entry") {
        const levelId = Math.floor(Number(form.get("new_level_id"))) || 0;
        const levelName = String(form.get("new_level_name") ?? "").trim().slice(0, 80);
        const levelAuthor = String(form.get("new_level_author") ?? "").trim().slice(0, 50) || "Unknown";
        const gdUsername = String(form.get("new_gd_username") ?? "").trim().slice(0, 50);
        const userId = snowflake(form.get("new_user_id")) ?? session.userId;
        const diffRaw = String(form.get("new_difficulty") ?? "Extreme Demon");
        const allowedDiffs = /* @__PURE__ */ new Set(["Extreme Demon", "Insane Demon", "Hard Demon", "Medium Demon", "Easy Demon"]);
        const difficulty = allowedDiffs.has(diffRaw) ? diffRaw : "Extreme Demon";
        const aredlRaw = String(form.get("new_aredl_rank") ?? "").trim();
        const aredlRank = aredlRaw ? Math.max(1, Math.min(1e5, Math.floor(Number(aredlRaw)) || 0)) || null : null;
        const progressUrl = String(form.get("new_progress_url") ?? "").trim().slice(0, 220) || null;
        if (levelId > 0 && levelName && gdUsername) {
          const entryId = Math.random().toString(16).slice(2, 10);
          entries.push({
            id: entryId,
            level_id: levelId,
            user_id: userId,
            gd_username: gdUsername,
            progress_url: progressUrl,
            screenshot_url: null,
            level_name: levelName,
            level_author: levelAuthor,
            difficulty,
            stars: 10,
            coins: 0,
            verifiedCoins: false,
            epic: false,
            legendary: false,
            mythic: false,
            featured: true,
            downloads: 0,
            likes: 0,
            length: "Long",
            aredl_rank: aredlRank,
            submitted_at: Date.now()
          });
        } else {
          errorMsg = "Completa al menos ID del nivel, nombre del nivel y usuario de Geometry Dash.";
        }
      }
      if (!errorMsg) {
        const res = await writeHardestRow({
          channel_id: channelId,
          log_channel_id: logChannelId,
          top_channel_id: topChannelId,
          top_message_id: topMessageId,
          entries,
          pending
        });
        saved = res.ok;
        if (res.ok && action !== "publish_top" && topChannelId && topMessageId) {
          const gInfo = await getGuildInfo(id, botToken);
          await publishOrRefreshTop(topChannelId, topMessageId, entries, gInfo?.name || "Servidor", gInfo?.icon || null, false).catch(() => {
          });
        }
        if (!res.ok) {
          tableMissing = true;
          errorMsg = "No se pudieron guardar los cambios en la base de datos.";
        }
      }
    } else if (action === "save_notify") {
      const pickAlert = (prefix) => {
        const enabled = form.get(`${prefix}_enabled`) === "on";
        return {
          ch: enabled ? snowflake(form.get(`${prefix}_channel_id`)) : null,
          role: enabled ? snowflake(form.get(`${prefix}_role_id`)) : null
        };
      };
      const rated = pickAlert("rated");
      const daily = pickAlert("daily");
      const weekly = pickAlert("weekly");
      const event = pickAlert("event");
      const res = await fetch(`${apiUrl}/rest/v1/gd_notify_config?on_conflict=guild_id`, {
        method: "POST",
        headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          guild_id: id,
          rated_channel_id: rated.ch,
          rated_role_id: rated.role,
          daily_channel_id: daily.ch,
          daily_role_id: daily.role,
          weekly_channel_id: weekly.ch,
          weekly_role_id: weekly.role,
          event_channel_id: event.ch,
          event_role_id: event.role,
          show_banner: form.get("show_banner") === "on",
          show_description: form.get("show_description") === "on",
          show_buttons: form.get("show_buttons") === "on",
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        })
      });
      saved = res.ok;
      if (!res.ok) {
        tableMissing = true;
        errorMsg = "No se pudieron guardar las alertas en la base de datos.";
      }
    }
  }
  const [guildInfo, hardestRes, notifyRes, channelsRes, rolesRes] = await Promise.all([
    getGuildInfo(id, botToken),
    fetch(`${apiUrl}/rest/v1/gd_hardest_config?guild_id=eq.${encodeURIComponent(id)}&select=*`, { headers: apiHeaders }),
    fetch(`${apiUrl}/rest/v1/gd_notify_config?guild_id=eq.${encodeURIComponent(id)}&select=*`, { headers: apiHeaders }),
    getGuildList(Astro2, id, botToken, "channels"),
    getGuildList(Astro2, id, botToken, "roles")
  ]);
  if (!guildInfo) return Astro2.redirect("/dash/manage?error=bot_not_in_guild");
  const ready = hardestRes.ok && notifyRes.ok && !tableMissing;
  const hRow = hardestRes.ok ? (await hardestRes.json().catch(() => []))[0] ?? {} : {};
  const nRow = notifyRes.ok ? (await notifyRes.json().catch(() => []))[0] ?? {} : {};
  const hardest = {
    channelId: typeof hRow.channel_id === "string" ? hRow.channel_id : null,
    logChannelId: typeof hRow.log_channel_id === "string" ? hRow.log_channel_id : null,
    topChannelId: typeof hRow.top_channel_id === "string" ? hRow.top_channel_id : null,
    topMessageId: typeof hRow.top_message_id === "string" ? hRow.top_message_id : null,
    entries: Array.isArray(hRow.entries) ? hRow.entries : [],
    pending: hRow.pending && typeof hRow.pending === "object" ? Object.values(hRow.pending) : []
  };
  const notify = {
    ratedChannelId: typeof nRow.rated_channel_id === "string" ? nRow.rated_channel_id : null,
    ratedRoleId: typeof nRow.rated_role_id === "string" ? nRow.rated_role_id : null,
    dailyChannelId: typeof nRow.daily_channel_id === "string" ? nRow.daily_channel_id : null,
    dailyRoleId: typeof nRow.daily_role_id === "string" ? nRow.daily_role_id : null,
    weeklyChannelId: typeof nRow.weekly_channel_id === "string" ? nRow.weekly_channel_id : null,
    weeklyRoleId: typeof nRow.weekly_role_id === "string" ? nRow.weekly_role_id : null,
    eventChannelId: typeof nRow.event_channel_id === "string" ? nRow.event_channel_id : null,
    eventRoleId: typeof nRow.event_role_id === "string" ? nRow.event_role_id : null,
    showBanner: nRow.show_banner !== false,
    showDescription: Boolean(nRow.show_description),
    showButtons: Boolean(nRow.show_buttons)
  };
  const rawChannels = channelsRes.ok ? await channelsRes.json().catch(() => []) : [];
  const rawRoles = rolesRes.ok ? await rolesRes.json().catch(() => []) : [];
  const channels = (Array.isArray(rawChannels) ? rawChannels : []).filter((c) => c && (c.type === 0 || c.type === 5)).sort((a, b) => (a.position ?? 0) - (b.position ?? 0)).map((c) => ({ id: String(c.id), name: String(c.name) }));
  const roles = (Array.isArray(rawRoles) ? rawRoles : []).filter((r) => r && r.name !== "@everyone" && r.id !== id && !r.managed).sort((a, b) => (b.position ?? 0) - (a.position ?? 0)).map((r) => ({ id: String(r.id), name: String(r.name) }));
  return renderTemplate`${renderComponent($$result, "DashGeometryDash", $$DashGeometryDash, { "user": session, "guildId": id, "guildName": guildInfo.name, "guildIcon": guildInfo.icon ?? "/assets/mascot-icon.webp", "tab": tab, "hardest": hardest, "notify": notify, "channels": channels, "roles": roles, "ready": ready, "saved": saved, "noticeMsg": noticeMsg, "errorMsg": errorMsg })}`;
}, "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/geometry-dash.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/geometry-dash.astro";
const $$url = "/dash/guild/[id]/geometry-dash";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$GeometryDash,
  file: $$file,
  prerender,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
