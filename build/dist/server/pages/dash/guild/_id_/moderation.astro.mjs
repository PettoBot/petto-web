import { c as createAstro, a as createComponent, d as renderComponent, r as renderTemplate, b as addAttribute, F as Fragment, u as unescapeHTML, m as maybeRenderHead } from '../../../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { a as automodNumber } from '../../../../chunks/automodLimits_o4rqLaIq.mjs';
import { f as findKnownUsers, d as describeTeam } from '../../../../chunks/team_C2OWrCGw.mjs';
import { $ as $$Icon } from '../../../../chunks/Icon_D004T5mX.mjs';
import { $ as $$DashGuildLayout } from '../../../../chunks/DashGuildLayout_Bh1LNNxn.mjs';
import { $ as $$MultiSelect } from '../../../../chunks/MultiSelect_DC3PJCql.mjs';
import { $ as $$DashSettingsKit } from '../../../../chunks/DashSettingsKit_Db8d1q7n.mjs';
import { $ as $$DashFormKit } from '../../../../chunks/DashFormKit_JtkMUkRA.mjs';
import { $ as $$DashStatTiles } from '../../../../chunks/DashStatTiles_f6048Ojq.mjs';
import { $ as $$SxNumber } from '../../../../chunks/SxNumber_YL4vNksH.mjs';
import { g as getDashLang, m as makeT } from '../../../../chunks/dash_deFZ8g-7.mjs';
import { f as formatDuration } from '../../../../chunks/formatDuration_w2_MFD16.mjs';
/* empty css                                               */
import { a as getGuildSession } from '../../../../chunks/dashAuth_BbS142Qi.mjs';
import { g as getEnv } from '../../../../chunks/env_WnBvzCjc.mjs';
import { j as getGuildInfo, e as getGuildList } from '../../../../chunks/discord_DDrB3WHS.mjs';
import { r as runBatched } from '../../../../chunks/concurrency_PoJGtmqS.mjs';
import { K as callPettoCases, H as callPettoMemberSearch } from '../../../../chunks/pettoBotApi_CXLrTMam.mjs';
import { b as botDay, r as rangeDays } from '../../../../chunks/activityStats_DxqJGP6E.mjs';
export { renderers } from '../../../../renderers.mjs';

const CASE_TYPES = ["ban", "tempban", "hardban", "softban", "kick", "mute", "tempmute", "warn", "jail", "unban", "unmute", "unjail"];
const CASE_FILTERS = {
  ban: ["ban", "tempban", "hardban"],
  softban: ["softban"],
  kick: ["kick"],
  mute: ["mute", "tempmute"],
  warn: ["warn"],
  jail: ["jail"],
  unban: ["unban"],
  unmute: ["unmute"],
  unjail: ["unjail"]
};
function caseTypesFor(type) {
  if (CASE_FILTERS[type]) return CASE_FILTERS[type];
  return CASE_TYPES.includes(type) ? [type] : null;
}
function caseFilterOf(type) {
  if (CASE_FILTERS[type]) return type;
  return Object.keys(CASE_FILTERS).find((key) => CASE_FILTERS[key].includes(type)) ?? "";
}
function readCaseSearch(raw) {
  const text = raw.replace(/\s+/g, " ").trim().slice(0, 100);
  if (!text) return { kind: "none" };
  const number = /^#?(\d{1,9})$/.exec(text);
  if (number) return { kind: "number", number: Number(number[1]), exact: text.startsWith("#") };
  const id = /^<@!?(\d{15,25})>$|^(\d{15,25})$/.exec(text);
  if (id) return { kind: "id", id: id[1] ?? id[2] };
  return { kind: "text", text };
}
function likePattern(text) {
  return `%${text.replace(/[\\%_]/g, (c) => `\\${c}`).replace(/,/g, "%")}%`;
}
function caseLogFilters(options) {
  const parts = [];
  const types = caseTypesFor(options.type);
  if (types) parts.push(types.length === 1 ? `type=eq.${types[0]}` : `type=in.(${types.join(",")})`);
  if (options.before && options.before > 0) parts.push(`case_number=lt.${Math.trunc(options.before)}`);
  const search = options.search;
  const alternatives = [];
  if (search.kind === "number") {
    alternatives.push(`case_number.eq.${search.number}`);
    if (!search.exact) alternatives.push(`reason.ilike.${likePattern(String(search.number))}`);
  } else if (search.kind === "id") {
    alternatives.push(`user_id.eq.${search.id}`, `moderator_id.eq.${search.id}`);
  } else if (search.kind === "text") {
    alternatives.push(`reason.ilike.${likePattern(search.text)}`);
    for (const id of [...new Set(options.peopleIds ?? [])].filter((value) => /^\d{15,25}$/.test(value)).slice(0, 20)) {
      alternatives.push(`user_id.eq.${id}`, `moderator_id.eq.${id}`);
    }
  }
  if (alternatives.length) parts.push(`or=${encodeURIComponent(`(${alternatives.join(",")})`)}`);
  return parts.join("&");
}
function caseLogHref(params) {
  const search = new URLSearchParams({ section: "cases" });
  if (params.type) search.set("type", params.type);
  if (params.q) search.set("q", params.q);
  if (params.size && params.size !== 25) search.set("cases", String(params.size));
  if (params.before) search.set("before", String(params.before));
  if (params.edit) search.set("edit", String(params.edit));
  return `?${search.toString()}`;
}

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(raw || cooked.slice()) }));
var _a, _b;
const $$Astro$1 = createAstro("https://petto.sbs");
const $$DashModeration = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$DashModeration;
  const dashLang = getDashLang(Astro2);
  const dt = makeT(dashLang);
  const dth = makeT(dashLang, true);
  const { user, guildId, guildName, guildIcon, automod, antinuke, stickyRolesEnabled, ag1Extras = { hideModInDm: false, hideModInReply: false, confirmRecentMinutes: 0, predefinedReasons: [] }, cases, activeSanctions = [], modStats = { total: 0, automatic: 0, byType: [], moderators: [], days: [] }, people = {}, casesLimit = 25, caseLog = { type: "", filter: "", q: "", before: null, older: false, failed: false, edit: null }, silentChannels, escalationRules, sanctionTemplates, sanctionMessagesReady, embedTemplateNames, roles, channels, saved, badInvites = [], tooManyInvites = false, caseMessage = null, section, prefix = "!" } = Astro2.props;
  const typeColor = {
    ban: "#fe6465",
    tempban: "#fe6465",
    kick: "#ff9f5a",
    warn: "#fed53c",
    mute: "#c792ea",
    tempmute: "#c792ea",
    unban: "#a5ea7a",
    unmute: "#a5ea7a",
    hardban: "#fe6465",
    softban: "#ff7a7a",
    jail: "#7aa2f7",
    unjail: "#a5ea7a"
  };
  const caseFiltered = Boolean(caseLog.type || caseLog.q || caseLog.before);
  const nextCasesLimit = casesLimit === 25 ? 50 : 100;
  const lastCaseNumber = cases.length ? cases[cases.length - 1].caseNumber : null;
  const editCase = caseMessage?.kind === "err" ? caseMessage.number : caseMessage?.kind === "ok" ? null : caseLog.edit;
  const sectionMeta = { protection: dt("Protection"), "silent-channels": dt("Silent channels"), "warn-escalation": dt("Warn escalation"), "sanction-messages": dt("Sanction messages"), cases: dt("Case log"), active: dt("Active sanctions"), stats: dt("Moderator stats") };
  const selectedSection = sectionMeta[section ?? ""] ? section ?? "" : "protection";
  const selectedTitle = sectionMeta[selectedSection];
  const wordActions = [["warn", dt("Warn"), "ph:warning-fill"], ["mute", dt("Mute"), "ph:speaker-slash-fill"], ["kick", dt("Kick"), "ph:sign-out-fill"], ["delete", dt("Delete the message"), "ph:trash-fill"]];
  const raidActions = [["alert", dt("Alert"), "ph:bell-ringing-fill"], ["kick", dt("Kick"), "ph:sign-out-fill"], ["lockdown", dt("Lockdown"), "ph:lock-fill"]];
  const altActions = [["kick", dt("Kick"), "ph:sign-out-fill"], ["flag", dt("Flag"), "ph:flag-fill"]];
  const protectionsOn = [automod.wordFilterEnabled, automod.antiSpamEnabled, automod.antiRaidEnabled, automod.antiAltEnabled, stickyRolesEnabled].filter(Boolean).length;
  const messageKinds = ["default", "ban", "tempban", "softban", "unban", "kick", "mute", "tempmute", "unmute", "warn", "jail", "unjail"];
  const messageSlots = ["dm", "reply", "log"];
  const showSection = (id) => selectedSection === id ? "" : "md-section-hidden";
  return renderTemplate`${renderComponent($$result, "DashGuildLayout", $$DashGuildLayout, { "guildId": guildId, "guildName": guildName, "guildIcon": guildIcon, "user": user, "active": selectedSection === "protection" ? "moderation" : selectedSection === "stats" ? "mod-stats" : selectedSection === "active" ? "active-sanctions" : selectedSection, "pageTitle": selectedTitle, "data-astro-cid-lxxh75qm": true }, { "default": ($$result2) => renderTemplate(_b || (_b = __template([" ", " ", " ", "<h1 data-astro-cid-lxxh75qm>", "</h1> ", "", "", "", "", "", "", "", "", "", `<script>
    // Inside the content, so it also runs when the page is reached from the menu (the dashboard runs the scripts of the content it
    // draws; a script after the layout only ran on a full load, and then the Lift button and the case search did nothing).
    // The listeners are on the document and bound once; what depends on the drawn page runs on every draw.
    (function () {
      if (!window.__mdCasesBound) {
        window.__mdCasesBound = true;
        // Typing filters the cases already on the page at once; Enter (or Search) asks the server, which searches every case.
        var filterRows = function (input) {
          var log = input.closest('[data-case-log]');
          if (!log) return;
          var q = (input.value || '').trim().toLowerCase();
          var local = q !== (input.defaultValue || '').trim().toLowerCase();
          var shown = 0;
          log.querySelectorAll('[data-case-list] .md-case-row').forEach(function (row) {
            var ok = !local || !q || (row.getAttribute('data-search') || '').indexOf(q) !== -1;
            row.hidden = !ok;
            if (ok) shown += 1;
          });
          var none = log.querySelector('[data-case-none]');
          if (none) none.hidden = shown !== 0;
          var hint = log.querySelector('[data-case-hint]');
          if (hint) hint.hidden = !local || !q;
        };
        document.addEventListener('input', function (event) {
          var target = event.target;
          if (target && target.matches && target.matches('[data-case-search]')) filterRows(target);
        });
        document.addEventListener('submit', function (event) {
          var form = event.target;
          if (!form || !form.matches || !form.matches('[data-case-tools]') || !window.dglNavigate) return;
          event.preventDefault();
          var params = new URLSearchParams(new FormData(form));
          if (!String(params.get('q') || '').trim()) params.delete('q');
          window.dglNavigate('?' + params.toString());
        });
        // The edit form of a case, put in its row from the template (one form on the page at a time). While it is open the
        // dashboard does not redraw the page for a live update (data-dash-hold), so what is typed stays.
        var closeEditor = function (form) {
          var row = form.closest('.md-case-row');
          var link = row && row.querySelector('[data-case-edit]');
          if (link) { link.classList.remove('on'); link.setAttribute('aria-expanded', 'false'); }
          form.remove();
        };
        var openEditor = function (row) {
          var log = row.closest('[data-case-log]');
          var template = log && log.querySelector('template[data-case-form-template]');
          if (!template) return false;
          log.querySelectorAll('[data-case-list] [data-case-form]').forEach(closeEditor);
          var number = row.getAttribute('data-case');
          var form = template.content.firstElementChild.cloneNode(true);
          form.querySelector('input[name=case]').value = number;
          var label = form.querySelector('[data-case-label]');
          label.textContent = label.getAttribute('data-case-label').replace('{n}', number);
          var area = form.querySelector('textarea');
          area.defaultValue = row.getAttribute('data-reason') || '';
          var del = form.querySelector('[data-case-confirm]');
          del.setAttribute('data-confirm', del.getAttribute('data-case-confirm').replace('{n}', number));
          row.appendChild(form);
          var link = row.querySelector('[data-case-edit]');
          if (link) { link.classList.add('on'); link.setAttribute('aria-expanded', 'true'); }
          if (window.dglInitContent) window.dglInitContent(row);
          if (window.__dfxKit) window.__dfxKit();
          area.focus();
          area.setSelectionRange(area.value.length, area.value.length);
          return true;
        };
        // Capture: these run before the dashboard's own handling of the links (which would load the page).
        document.addEventListener('click', function (event) {
          var target = event.target;
          if (!target || !target.closest || !target.closest('#dgl-content [data-case-log]')) return;
          var edit = target.closest('[data-case-edit]');
          if (edit) {
            var row = edit.closest('.md-case-row');
            var open = row && row.querySelector('[data-case-form]');
            if (open) { event.preventDefault(); event.stopPropagation(); closeEditor(open); return; }
            if (row && openEditor(row)) { event.preventDefault(); event.stopPropagation(); }
            return;
          }
          var close = target.closest('[data-case-edit-close]');
          if (close) {
            var form = close.closest('[data-case-form]');
            if (form) { event.preventDefault(); event.stopPropagation(); closeEditor(form); }
            return;
          }
          // A kind chosen while words are typed but not searched yet: the words go with it.
          var pill = target.closest('[data-case-pill]');
          if (pill) {
            var input = document.querySelector('#dgl-content [data-case-search]');
            if (input && input.value !== input.defaultValue) {
              var url = new URL(pill.getAttribute('href'), window.location.href);
              if (input.value.trim()) url.searchParams.set('q', input.value.trim()); else url.searchParams.delete('q');
              pill.setAttribute('href', url.search);
            }
          }
        }, true);
        document.addEventListener('click', function (event) {
          var target = event.target;
          // Motor AG1 inner tabs (Chat rules / Strikes / Entry defenses / Exceptions).
          var agTab = target && target.closest ? target.closest('[data-ag1-tab]') : null;
          if (agTab) {
            var tabId = agTab.getAttribute('data-ag1-tab');
            var form = agTab.closest('form');
            if (!form) return;
            form.querySelectorAll('[data-ag1-tab]').forEach(function (b) {
              var on = b === agTab;
              b.classList.toggle('is-on', on);
              b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            form.querySelectorAll('[data-ag1-panel]').forEach(function (p) {
              p.hidden = p.getAttribute('data-ag1-panel') !== tabId;
            });
            return;
          }
          // Motor AG1 rule card expand/collapse (expands across grid cleanly with smooth FLIP on neighbors).
          var rOpen = target && target.closest ? target.closest('[data-ag1-ropen]') : null;
          if (rOpen) {
            var card = rOpen.closest('[data-ag1-rcard]');
            var body = card && card.querySelector('.ag1-rcard-body');
            var grid = card && card.closest('.ag1-rule-grid');
            if (!card || !body) return;
            var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            var siblings = grid ? Array.prototype.slice.call(grid.querySelectorAll(':scope > [data-ag1-rcard]')) : [];
            var before = new Map();
            if (!reduced) siblings.forEach(function (el) { before.set(el, el.getBoundingClientRect()); });
            var open = body.hidden;
            body.hidden = !open;
            card.classList.toggle('is-open', open);
            rOpen.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (!reduced) {
              siblings.forEach(function (el) {
                if (el === card) return;
                var prev = before.get(el);
                if (!prev) return;
                var next = el.getBoundingClientRect();
                var dx = prev.left - next.left;
                var dy = prev.top - next.top;
                if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
                if (el._agFlip) { try { el._agFlip.cancel(); } catch (e) {} }
                el._agFlip = el.animate(
                  [{ transform: 'translate3d(' + dx + 'px, ' + dy + 'px, 0)' }, { transform: 'translate3d(0, 0, 0)' }],
                  { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                );
              });
              if (open) {
                body.animate(
                  [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }],
                  { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
                );
              }
            }
            return;
          }
          // Word filter chip add/remove synced with textarea[name="banned_words"].
          var wAdd = target && target.closest ? target.closest('[data-ag1-wadd]') : null;
          var wDel = target && target.closest ? target.closest('[data-ag1-wdel]') : null;
          if (wAdd || wDel) {
            var box = (wAdd || wDel).closest('[data-ag1-wordbox]');
            var cardW = box && box.closest('[data-ag1-rcard]');
            var area = cardW && cardW.querySelector('textarea[name="banned_words"]');
            var chipsWrap = box && box.querySelector('[data-ag1-wordchips]');
            if (!box || !area || !chipsWrap) return;
            var syncWords = function () {
              var words = Array.prototype.slice.call(chipsWrap.querySelectorAll('.ag1-wchip')).map(function (c) { return c.getAttribute('data-word'); }).filter(Boolean);
              area.value = words.join(', ');
              area.dispatchEvent(new Event('input', { bubbles: true }));
              area.dispatchEvent(new Event('change', { bubbles: true }));
              var cnt = cardW.querySelector('[data-ag1-word-count]');
              if (cnt) cnt.textContent = cnt.textContent.replace(/^\\d+/, String(words.length));
            };
            if (wDel) {
              var chip = wDel.closest('.ag1-wchip');
              if (chip) chip.remove();
              syncWords();
              return;
            }
            var wInput = box.querySelector('[data-ag1-winput]');
            var raw = wInput ? String(wInput.value || '').trim() : '';
            if (!raw) return;
            raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (word) {
              var exists = Array.prototype.some.call(chipsWrap.querySelectorAll('.ag1-wchip'), function (c) { return (c.getAttribute('data-word') || '').toLowerCase() === word.toLowerCase(); });
              if (exists) return;
              var span = document.createElement('span');
              span.className = 'ag1-wchip';
              span.setAttribute('data-word', word);
              span.appendChild(document.createTextNode(word));
              var btnX = document.createElement('button');
              btnX.type = 'button';
              btnX.setAttribute('data-ag1-wdel', '');
              btnX.textContent = '\xD7';
              span.appendChild(btnX);
              chipsWrap.appendChild(span);
            });
            if (wInput) wInput.value = '';
            syncWords();
            return;
          }
          // Predefined Reasons (Sapphire aliases): add, quick-add, delete & sync hidden JSON.
          var rAdd = target && target.closest ? target.closest('[data-ag1-radd]') : null;
          var rQuick = target && target.closest ? target.closest('[data-ag1-rquick]') : null;
          var rDel = target && target.closest ? target.closest('[data-ag1-rdel]') : null;
          if (rAdd || rQuick || rDel) {
            var rBox = (rAdd || rQuick || rDel).closest('[data-ag1-reasons-box]');
            var rList = rBox && rBox.querySelector('[data-ag1-rlist]');
            var rHidden = rBox && rBox.querySelector('[data-ag1-rhidden]');
            if (!rBox || !rList || !rHidden) return;
            var syncReasons = function () {
              var arr = Array.prototype.slice.call(rList.querySelectorAll('.ag1-ritem')).map(function (el) {
                return { alias: el.getAttribute('data-ralias') || '', text: el.getAttribute('data-rtext') || '' };
              }).filter(function (x) { return x.alias && x.text; });
              rHidden.value = JSON.stringify(arr);
              rHidden.dispatchEvent(new Event('input', { bubbles: true }));
              rHidden.dispatchEvent(new Event('change', { bubbles: true }));
              var badge = rBox.querySelector('[data-ag1-rcount]');
              if (badge) badge.textContent = arr.length + '/25';
            };
            var appendReason = function (alias, text) {
              var a = String(alias || '').trim().toLowerCase().replace(/\\s+/g, '-').slice(0, 24);
              var tx = String(text || '').trim().slice(0, 300);
              if (!a || !tx) return;
              if (rList.querySelectorAll('.ag1-ritem').length >= 25) return;
              if (rList.querySelector('.ag1-ritem[data-ralias="' + a.replace(/"/g, '') + '"]')) return;
              var row = document.createElement('div');
              row.className = 'ag1-ritem';
              row.setAttribute('data-ralias', a);
              row.setAttribute('data-rtext', tx);
              var code = document.createElement('code'); code.textContent = a;
              var span = document.createElement('span'); span.textContent = tx;
              var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mdx-del'; btn.setAttribute('data-ag1-rdel', ''); btn.textContent = '\xD7';
              row.append(code, span, btn);
              rList.appendChild(row);
              syncReasons();
            };
            if (rDel) { var item = rDel.closest('.ag1-ritem'); if (item) item.remove(); syncReasons(); return; }
            if (rQuick) { var qp = String(rQuick.getAttribute('data-ag1-rquick') || '').split('|'); appendReason(qp[0], qp[1]); return; }
            var aEl = rBox.querySelector('[data-ag1-ralias]');
            var tEl = rBox.querySelector('[data-ag1-rtext]');
            if (aEl && tEl) { appendReason(aEl.value, tEl.value); aEl.value = ''; tEl.value = ''; aEl.focus(); }
            return;
          }
          // Sapphire-style Mass Select & Bulk Delete in Cases.
          var mToggle = target && target.closest ? target.closest('[data-ag1-mass-toggle]') : null;
          var mCancel = target && target.closest ? target.closest('[data-ag1-mass-cancel]') : null;
          var mAll = target && target.closest ? target.closest('[data-ag1-mass-all]') : null;
          if (mToggle || mCancel || mAll) {
            var logWrap = document.querySelector('[data-case-log]');
            var bar = logWrap && logWrap.querySelector('[data-ag1-mass-bar]');
            if (!logWrap || !bar) return;
            var updateMass = function () {
              var checked = Array.prototype.slice.call(logWrap.querySelectorAll('[data-ag1-mass-cb]:checked')).map(function (el) { return el.value; });
              var nEl = bar.querySelector('[data-ag1-mass-n]');
              var inp = bar.querySelector('[data-ag1-mass-input]');
              var del = bar.querySelector('[data-ag1-mass-del]');
              if (nEl) nEl.textContent = String(checked.length);
              if (inp) inp.value = checked.join(',');
              if (del) del.disabled = checked.length === 0;
            };
            if (mAll) {
              logWrap.querySelectorAll('.md-case-row:not([hidden]) [data-ag1-mass-cb]').forEach(function (cb) { cb.checked = true; });
              updateMass();
              return;
            }
            var on = mCancel ? false : bar.hidden;
            bar.hidden = !on;
            logWrap.querySelectorAll('[data-ag1-mass-cb]').forEach(function (cb) { cb.hidden = !on; if (!on) cb.checked = false; });
            updateMass();
            return;
          }
          // Cases client-side status filter (All / Active / Closed / With proof).
          var cState = target && target.closest ? target.closest('[data-ag1-cstate]') : null;
          if (cState) {
            var grp = cState.closest('[data-ag1-cstate-group]');
            if (grp) grp.querySelectorAll('[data-ag1-cstate]').forEach(function (b) { b.classList.toggle('is-on', b === cState); });
            var mode = cState.getAttribute('data-ag1-cstate');
            document.querySelectorAll('[data-case-list] .md-case-row').forEach(function (row) {
              var ok = mode === 'all' || (mode === 'active' ? row.getAttribute('data-active') === '1' : mode === 'closed' ? row.getAttribute('data-active') === '0' : row.getAttribute('data-proof') === '1');
              row.hidden = !ok;
            });
            return;
          }
          // Motor AG1 quick presets: populate #mdForm and trigger input/change so autosave picks it up cleanly.
          var presetBtn = target && target.closest ? target.closest('[data-ag1-preset]') : null;
          if (presetBtn) {
            var form = document.getElementById('mdForm');
            if (!form) return;
            var preset = presetBtn.getAttribute('data-ag1-preset');
            var setCheck = function (name, val) { var el = form.elements.namedItem(name); if (el && 'checked' in el) { el.checked = Boolean(val); el.dispatchEvent(new Event('change', { bubbles: true })); } };
            var setVal = function (name, val) { var el = form.elements.namedItem(name); if (el && 'value' in el) { el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } };
            var setRadio = function (name, val) { var el = form.querySelector('input[type="radio"][name="' + name + '"][value="' + val + '"]'); if (el) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); } };
            if (preset === 'balanced') {
              setCheck('anti_spam_enabled', true);
              setCheck('spam_mentions', true); setVal('max_mentions', 5);
              setCheck('spam_repeat', true); setVal('repeat_threshold', 4); setVal('repeat_window_seconds', 8);
              setCheck('spam_caps', true); setVal('caps_percent', 75); setVal('caps_min_length', 10);
              setCheck('spam_invites', true);
              setVal('strike_limit', 3); setVal('strike_window_minutes', 15); setVal('strike_mute_minutes', 10);
              setCheck('anti_raid_enabled', true); setVal('raid_join_threshold', 6); setVal('raid_window_seconds', 10); setRadio('raid_action', 'alert');
              setCheck('sticky_roles_enabled', true);
            } else if (preset === 'strict') {
              setCheck('word_filter_enabled', true); setRadio('word_filter_action', 'mute');
              setCheck('anti_spam_enabled', true);
              setCheck('spam_mentions', true); setVal('max_mentions', 4);
              setCheck('spam_repeat', true); setVal('repeat_threshold', 3); setVal('repeat_window_seconds', 8);
              setCheck('spam_caps', true); setVal('caps_percent', 70); setVal('caps_min_length', 8);
              setCheck('spam_invites', true);
              setVal('strike_limit', 2); setVal('strike_window_minutes', 10); setVal('strike_mute_minutes', 30);
              setCheck('anti_raid_enabled', true); setVal('raid_join_threshold', 5); setVal('raid_window_seconds', 10); setRadio('raid_action', 'lockdown');
              setCheck('anti_alt_enabled', true); setVal('anti_alt_min_age_days', 7); setRadio('anti_alt_action', 'kick');
              setCheck('sticky_roles_enabled', true);
            } else if (preset === 'relaxed') {
              setCheck('anti_spam_enabled', true);
              setCheck('spam_mentions', true); setVal('max_mentions', 8);
              setCheck('spam_repeat', true); setVal('repeat_threshold', 6); setVal('repeat_window_seconds', 10);
              setCheck('spam_caps', false);
              setCheck('spam_invites', true);
              setVal('strike_limit', 0);
              setCheck('anti_raid_enabled', false);
              setCheck('anti_alt_enabled', false);
            }
            presetBtn.closest('[data-ag1-presets]').querySelectorAll('[data-ag1-preset]').forEach(function (b) { b.classList.toggle('is-picked', b === presetBtn); });
            return;
          }
          // Warn escalation 1-click quick example chips.
          var escBtn = target && target.closest ? target.closest('[data-ag1-esc]') : null;
          if (escBtn) {
            var escForm = escBtn.closest('form');
            if (!escForm) return;
            var parts = String(escBtn.getAttribute('data-ag1-esc') || '').split(':');
            var countEl = escForm.elements.namedItem('warn_count');
            var radioEl = escForm.querySelector('input[type="radio"][name="esc_action"][value="' + parts[1] + '"]');
            var minEl = escForm.elements.namedItem('duration_minutes');
            if (countEl && parts[0]) { countEl.value = parts[0]; countEl.dispatchEvent(new Event('input', { bubbles: true })); }
            if (radioEl) { radioEl.checked = true; radioEl.dispatchEvent(new Event('change', { bubbles: true })); }
            if (minEl && parts[2] !== undefined) { minEl.value = parts[2]; minEl.dispatchEvent(new Event('input', { bubbles: true })); }
            return;
          }
          // Active sanctions Vetox-style tabs + instant filter.
          var stab = target && target.closest ? target.closest('[data-ag1-skind]') : null;
          if (stab) {
            var sbar = stab.closest('[data-ag1-sanction-bar]');
            if (sbar) sbar.querySelectorAll('[data-ag1-skind]').forEach(function (b) { b.classList.toggle('is-on', b === stab); });
            if (window.__ag1FilterSanctions) window.__ag1FilterSanctions();
            return;
          }
          // The Lift button of the active sanctions: the bot lifts it and the page is read again.
          var btn = target && target.closest ? target.closest('[data-lift]') : null;
          if (!btn) return;
          var guild = window.location.pathname.split('/dash/guild/')[1].split('/')[0];
          var failed = btn.getAttribute('data-lift-error') || 'It could not be lifted.';
          var say = function (text) { if (window.dglToast) window.dglToast(text, { kind: 'error' }); };
          btn.disabled = true; btn.classList.add('dgl-busy');
          fetch('/dash/guild/' + guild + '/moderation-api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ case: Number(btn.getAttribute('data-lift')) }) })
            .then(function (r) { return r.json(); })
            .then(function (data) {
              if (data && data.ok) { if (window.dglRefreshPage) window.dglRefreshPage(true); else window.location.reload(); }
              else { say((data && data.message) || failed); btn.disabled = false; btn.classList.remove('dgl-busy'); }
            })
            .catch(function () { say(failed); btn.disabled = false; btn.classList.remove('dgl-busy'); });
        });
        window.__ag1FilterSanctions = function () {
          var bar = document.querySelector('[data-ag1-sanction-bar]');
          var list = document.querySelector('[data-ag1-sanction-list]');
          if (!bar || !list) return;
          var activeTab = bar.querySelector('[data-ag1-skind].is-on');
          var kind = activeTab ? activeTab.getAttribute('data-ag1-skind') : 'all';
          var qEl = bar.querySelector('[data-ag1-ssearch]');
          var q = qEl ? String(qEl.value || '').trim().toLowerCase() : '';
          var durEl = bar.querySelector('[data-ag1-sdur]');
          var dur = durEl ? String(durEl.value || 'all') : 'all';
          list.querySelectorAll('[data-ag1-scard]').forEach(function (card) {
            var okKind = kind === 'all' || card.getAttribute('data-skind') === kind;
            var okDur = dur === 'all' || card.getAttribute('data-sdur') === dur;
            var okQ = !q || (card.getAttribute('data-ssearch') || '').indexOf(q) !== -1;
            card.hidden = !(okKind && okDur && okQ);
          });
        };
        document.addEventListener('input', function (event) {
          var t = event.target;
          if (t && t.matches && t.matches('[data-ag1-ssearch]')) { if (window.__ag1FilterSanctions) window.__ag1FilterSanctions(); return; }
          if (!t || !t.name || !/^strike_(limit|window_minutes|mute_minutes)$/.test(t.name)) return;
          var form = t.closest('form');
          if (!form) return;
          var n = Number(form.elements.namedItem('strike_limit')?.value || 0);
          var w = Number(form.elements.namedItem('strike_window_minutes')?.value || 15);
          var m = Number(form.elements.namedItem('strike_mute_minutes')?.value || 10);
          var badge = form.querySelector('[data-ag1-strike-summary]');
          if (badge) badge.textContent = n > 0 ? '\u2265 ' + n + ' / ' + w + 'm \u2192 ' + m + 'm' : 'Off';
        });
        document.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' && event.target && event.target.matches && event.target.matches('[data-ag1-winput]')) {
            event.preventDefault();
            var addBtn = event.target.closest('[data-ag1-wordbox]')?.querySelector('[data-ag1-wadd]');
            if (addBtn) addBtn.click();
          }
        });
        document.addEventListener('change', function (event) {
          if (event.target && event.target.matches && event.target.matches('[data-ag1-sdur]')) {
            if (window.__ag1FilterSanctions) window.__ag1FilterSanctions();
            return;
          }
          if (event.target && event.target.matches && event.target.matches('[data-ag1-mass-cb]')) {
            var logWrap = event.target.closest('[data-case-log]');
            var bar = logWrap && logWrap.querySelector('[data-ag1-mass-bar]');
            if (!bar) return;
            var checked = Array.prototype.slice.call(logWrap.querySelectorAll('[data-ag1-mass-cb]:checked')).map(function (el) { return el.value; });
            var nEl = bar.querySelector('[data-ag1-mass-n]');
            var inp = bar.querySelector('[data-ag1-mass-input]');
            var del = bar.querySelector('[data-ag1-mass-del]');
            if (nEl) nEl.textContent = String(checked.length);
            if (inp) inp.value = checked.join(',');
            if (del) del.disabled = checked.length === 0;
          }
        });
      }
      document.querySelectorAll('#dgl-content time[data-local-time]').forEach(function (t) {
        var d = new Date(t.getAttribute('datetime'));
        if (!isNaN(d.getTime())) t.textContent = d.toLocaleString();
      });
    })();
  <\/script> `], [" ", " ", " ", "<h1 data-astro-cid-lxxh75qm>", "</h1> ", "", "", "", "", "", "", "", "", "", `<script>
    // Inside the content, so it also runs when the page is reached from the menu (the dashboard runs the scripts of the content it
    // draws; a script after the layout only ran on a full load, and then the Lift button and the case search did nothing).
    // The listeners are on the document and bound once; what depends on the drawn page runs on every draw.
    (function () {
      if (!window.__mdCasesBound) {
        window.__mdCasesBound = true;
        // Typing filters the cases already on the page at once; Enter (or Search) asks the server, which searches every case.
        var filterRows = function (input) {
          var log = input.closest('[data-case-log]');
          if (!log) return;
          var q = (input.value || '').trim().toLowerCase();
          var local = q !== (input.defaultValue || '').trim().toLowerCase();
          var shown = 0;
          log.querySelectorAll('[data-case-list] .md-case-row').forEach(function (row) {
            var ok = !local || !q || (row.getAttribute('data-search') || '').indexOf(q) !== -1;
            row.hidden = !ok;
            if (ok) shown += 1;
          });
          var none = log.querySelector('[data-case-none]');
          if (none) none.hidden = shown !== 0;
          var hint = log.querySelector('[data-case-hint]');
          if (hint) hint.hidden = !local || !q;
        };
        document.addEventListener('input', function (event) {
          var target = event.target;
          if (target && target.matches && target.matches('[data-case-search]')) filterRows(target);
        });
        document.addEventListener('submit', function (event) {
          var form = event.target;
          if (!form || !form.matches || !form.matches('[data-case-tools]') || !window.dglNavigate) return;
          event.preventDefault();
          var params = new URLSearchParams(new FormData(form));
          if (!String(params.get('q') || '').trim()) params.delete('q');
          window.dglNavigate('?' + params.toString());
        });
        // The edit form of a case, put in its row from the template (one form on the page at a time). While it is open the
        // dashboard does not redraw the page for a live update (data-dash-hold), so what is typed stays.
        var closeEditor = function (form) {
          var row = form.closest('.md-case-row');
          var link = row && row.querySelector('[data-case-edit]');
          if (link) { link.classList.remove('on'); link.setAttribute('aria-expanded', 'false'); }
          form.remove();
        };
        var openEditor = function (row) {
          var log = row.closest('[data-case-log]');
          var template = log && log.querySelector('template[data-case-form-template]');
          if (!template) return false;
          log.querySelectorAll('[data-case-list] [data-case-form]').forEach(closeEditor);
          var number = row.getAttribute('data-case');
          var form = template.content.firstElementChild.cloneNode(true);
          form.querySelector('input[name=case]').value = number;
          var label = form.querySelector('[data-case-label]');
          label.textContent = label.getAttribute('data-case-label').replace('{n}', number);
          var area = form.querySelector('textarea');
          area.defaultValue = row.getAttribute('data-reason') || '';
          var del = form.querySelector('[data-case-confirm]');
          del.setAttribute('data-confirm', del.getAttribute('data-case-confirm').replace('{n}', number));
          row.appendChild(form);
          var link = row.querySelector('[data-case-edit]');
          if (link) { link.classList.add('on'); link.setAttribute('aria-expanded', 'true'); }
          if (window.dglInitContent) window.dglInitContent(row);
          if (window.__dfxKit) window.__dfxKit();
          area.focus();
          area.setSelectionRange(area.value.length, area.value.length);
          return true;
        };
        // Capture: these run before the dashboard's own handling of the links (which would load the page).
        document.addEventListener('click', function (event) {
          var target = event.target;
          if (!target || !target.closest || !target.closest('#dgl-content [data-case-log]')) return;
          var edit = target.closest('[data-case-edit]');
          if (edit) {
            var row = edit.closest('.md-case-row');
            var open = row && row.querySelector('[data-case-form]');
            if (open) { event.preventDefault(); event.stopPropagation(); closeEditor(open); return; }
            if (row && openEditor(row)) { event.preventDefault(); event.stopPropagation(); }
            return;
          }
          var close = target.closest('[data-case-edit-close]');
          if (close) {
            var form = close.closest('[data-case-form]');
            if (form) { event.preventDefault(); event.stopPropagation(); closeEditor(form); }
            return;
          }
          // A kind chosen while words are typed but not searched yet: the words go with it.
          var pill = target.closest('[data-case-pill]');
          if (pill) {
            var input = document.querySelector('#dgl-content [data-case-search]');
            if (input && input.value !== input.defaultValue) {
              var url = new URL(pill.getAttribute('href'), window.location.href);
              if (input.value.trim()) url.searchParams.set('q', input.value.trim()); else url.searchParams.delete('q');
              pill.setAttribute('href', url.search);
            }
          }
        }, true);
        document.addEventListener('click', function (event) {
          var target = event.target;
          // Motor AG1 inner tabs (Chat rules / Strikes / Entry defenses / Exceptions).
          var agTab = target && target.closest ? target.closest('[data-ag1-tab]') : null;
          if (agTab) {
            var tabId = agTab.getAttribute('data-ag1-tab');
            var form = agTab.closest('form');
            if (!form) return;
            form.querySelectorAll('[data-ag1-tab]').forEach(function (b) {
              var on = b === agTab;
              b.classList.toggle('is-on', on);
              b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            form.querySelectorAll('[data-ag1-panel]').forEach(function (p) {
              p.hidden = p.getAttribute('data-ag1-panel') !== tabId;
            });
            return;
          }
          // Motor AG1 rule card expand/collapse (expands across grid cleanly with smooth FLIP on neighbors).
          var rOpen = target && target.closest ? target.closest('[data-ag1-ropen]') : null;
          if (rOpen) {
            var card = rOpen.closest('[data-ag1-rcard]');
            var body = card && card.querySelector('.ag1-rcard-body');
            var grid = card && card.closest('.ag1-rule-grid');
            if (!card || !body) return;
            var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            var siblings = grid ? Array.prototype.slice.call(grid.querySelectorAll(':scope > [data-ag1-rcard]')) : [];
            var before = new Map();
            if (!reduced) siblings.forEach(function (el) { before.set(el, el.getBoundingClientRect()); });
            var open = body.hidden;
            body.hidden = !open;
            card.classList.toggle('is-open', open);
            rOpen.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (!reduced) {
              siblings.forEach(function (el) {
                if (el === card) return;
                var prev = before.get(el);
                if (!prev) return;
                var next = el.getBoundingClientRect();
                var dx = prev.left - next.left;
                var dy = prev.top - next.top;
                if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
                if (el._agFlip) { try { el._agFlip.cancel(); } catch (e) {} }
                el._agFlip = el.animate(
                  [{ transform: 'translate3d(' + dx + 'px, ' + dy + 'px, 0)' }, { transform: 'translate3d(0, 0, 0)' }],
                  { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                );
              });
              if (open) {
                body.animate(
                  [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }],
                  { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
                );
              }
            }
            return;
          }
          // Word filter chip add/remove synced with textarea[name="banned_words"].
          var wAdd = target && target.closest ? target.closest('[data-ag1-wadd]') : null;
          var wDel = target && target.closest ? target.closest('[data-ag1-wdel]') : null;
          if (wAdd || wDel) {
            var box = (wAdd || wDel).closest('[data-ag1-wordbox]');
            var cardW = box && box.closest('[data-ag1-rcard]');
            var area = cardW && cardW.querySelector('textarea[name="banned_words"]');
            var chipsWrap = box && box.querySelector('[data-ag1-wordchips]');
            if (!box || !area || !chipsWrap) return;
            var syncWords = function () {
              var words = Array.prototype.slice.call(chipsWrap.querySelectorAll('.ag1-wchip')).map(function (c) { return c.getAttribute('data-word'); }).filter(Boolean);
              area.value = words.join(', ');
              area.dispatchEvent(new Event('input', { bubbles: true }));
              area.dispatchEvent(new Event('change', { bubbles: true }));
              var cnt = cardW.querySelector('[data-ag1-word-count]');
              if (cnt) cnt.textContent = cnt.textContent.replace(/^\\\\d+/, String(words.length));
            };
            if (wDel) {
              var chip = wDel.closest('.ag1-wchip');
              if (chip) chip.remove();
              syncWords();
              return;
            }
            var wInput = box.querySelector('[data-ag1-winput]');
            var raw = wInput ? String(wInput.value || '').trim() : '';
            if (!raw) return;
            raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (word) {
              var exists = Array.prototype.some.call(chipsWrap.querySelectorAll('.ag1-wchip'), function (c) { return (c.getAttribute('data-word') || '').toLowerCase() === word.toLowerCase(); });
              if (exists) return;
              var span = document.createElement('span');
              span.className = 'ag1-wchip';
              span.setAttribute('data-word', word);
              span.appendChild(document.createTextNode(word));
              var btnX = document.createElement('button');
              btnX.type = 'button';
              btnX.setAttribute('data-ag1-wdel', '');
              btnX.textContent = '\xD7';
              span.appendChild(btnX);
              chipsWrap.appendChild(span);
            });
            if (wInput) wInput.value = '';
            syncWords();
            return;
          }
          // Predefined Reasons (Sapphire aliases): add, quick-add, delete & sync hidden JSON.
          var rAdd = target && target.closest ? target.closest('[data-ag1-radd]') : null;
          var rQuick = target && target.closest ? target.closest('[data-ag1-rquick]') : null;
          var rDel = target && target.closest ? target.closest('[data-ag1-rdel]') : null;
          if (rAdd || rQuick || rDel) {
            var rBox = (rAdd || rQuick || rDel).closest('[data-ag1-reasons-box]');
            var rList = rBox && rBox.querySelector('[data-ag1-rlist]');
            var rHidden = rBox && rBox.querySelector('[data-ag1-rhidden]');
            if (!rBox || !rList || !rHidden) return;
            var syncReasons = function () {
              var arr = Array.prototype.slice.call(rList.querySelectorAll('.ag1-ritem')).map(function (el) {
                return { alias: el.getAttribute('data-ralias') || '', text: el.getAttribute('data-rtext') || '' };
              }).filter(function (x) { return x.alias && x.text; });
              rHidden.value = JSON.stringify(arr);
              rHidden.dispatchEvent(new Event('input', { bubbles: true }));
              rHidden.dispatchEvent(new Event('change', { bubbles: true }));
              var badge = rBox.querySelector('[data-ag1-rcount]');
              if (badge) badge.textContent = arr.length + '/25';
            };
            var appendReason = function (alias, text) {
              var a = String(alias || '').trim().toLowerCase().replace(/\\\\s+/g, '-').slice(0, 24);
              var tx = String(text || '').trim().slice(0, 300);
              if (!a || !tx) return;
              if (rList.querySelectorAll('.ag1-ritem').length >= 25) return;
              if (rList.querySelector('.ag1-ritem[data-ralias="' + a.replace(/"/g, '') + '"]')) return;
              var row = document.createElement('div');
              row.className = 'ag1-ritem';
              row.setAttribute('data-ralias', a);
              row.setAttribute('data-rtext', tx);
              var code = document.createElement('code'); code.textContent = a;
              var span = document.createElement('span'); span.textContent = tx;
              var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mdx-del'; btn.setAttribute('data-ag1-rdel', ''); btn.textContent = '\xD7';
              row.append(code, span, btn);
              rList.appendChild(row);
              syncReasons();
            };
            if (rDel) { var item = rDel.closest('.ag1-ritem'); if (item) item.remove(); syncReasons(); return; }
            if (rQuick) { var qp = String(rQuick.getAttribute('data-ag1-rquick') || '').split('|'); appendReason(qp[0], qp[1]); return; }
            var aEl = rBox.querySelector('[data-ag1-ralias]');
            var tEl = rBox.querySelector('[data-ag1-rtext]');
            if (aEl && tEl) { appendReason(aEl.value, tEl.value); aEl.value = ''; tEl.value = ''; aEl.focus(); }
            return;
          }
          // Sapphire-style Mass Select & Bulk Delete in Cases.
          var mToggle = target && target.closest ? target.closest('[data-ag1-mass-toggle]') : null;
          var mCancel = target && target.closest ? target.closest('[data-ag1-mass-cancel]') : null;
          var mAll = target && target.closest ? target.closest('[data-ag1-mass-all]') : null;
          if (mToggle || mCancel || mAll) {
            var logWrap = document.querySelector('[data-case-log]');
            var bar = logWrap && logWrap.querySelector('[data-ag1-mass-bar]');
            if (!logWrap || !bar) return;
            var updateMass = function () {
              var checked = Array.prototype.slice.call(logWrap.querySelectorAll('[data-ag1-mass-cb]:checked')).map(function (el) { return el.value; });
              var nEl = bar.querySelector('[data-ag1-mass-n]');
              var inp = bar.querySelector('[data-ag1-mass-input]');
              var del = bar.querySelector('[data-ag1-mass-del]');
              if (nEl) nEl.textContent = String(checked.length);
              if (inp) inp.value = checked.join(',');
              if (del) del.disabled = checked.length === 0;
            };
            if (mAll) {
              logWrap.querySelectorAll('.md-case-row:not([hidden]) [data-ag1-mass-cb]').forEach(function (cb) { cb.checked = true; });
              updateMass();
              return;
            }
            var on = mCancel ? false : bar.hidden;
            bar.hidden = !on;
            logWrap.querySelectorAll('[data-ag1-mass-cb]').forEach(function (cb) { cb.hidden = !on; if (!on) cb.checked = false; });
            updateMass();
            return;
          }
          // Cases client-side status filter (All / Active / Closed / With proof).
          var cState = target && target.closest ? target.closest('[data-ag1-cstate]') : null;
          if (cState) {
            var grp = cState.closest('[data-ag1-cstate-group]');
            if (grp) grp.querySelectorAll('[data-ag1-cstate]').forEach(function (b) { b.classList.toggle('is-on', b === cState); });
            var mode = cState.getAttribute('data-ag1-cstate');
            document.querySelectorAll('[data-case-list] .md-case-row').forEach(function (row) {
              var ok = mode === 'all' || (mode === 'active' ? row.getAttribute('data-active') === '1' : mode === 'closed' ? row.getAttribute('data-active') === '0' : row.getAttribute('data-proof') === '1');
              row.hidden = !ok;
            });
            return;
          }
          // Motor AG1 quick presets: populate #mdForm and trigger input/change so autosave picks it up cleanly.
          var presetBtn = target && target.closest ? target.closest('[data-ag1-preset]') : null;
          if (presetBtn) {
            var form = document.getElementById('mdForm');
            if (!form) return;
            var preset = presetBtn.getAttribute('data-ag1-preset');
            var setCheck = function (name, val) { var el = form.elements.namedItem(name); if (el && 'checked' in el) { el.checked = Boolean(val); el.dispatchEvent(new Event('change', { bubbles: true })); } };
            var setVal = function (name, val) { var el = form.elements.namedItem(name); if (el && 'value' in el) { el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } };
            var setRadio = function (name, val) { var el = form.querySelector('input[type="radio"][name="' + name + '"][value="' + val + '"]'); if (el) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); } };
            if (preset === 'balanced') {
              setCheck('anti_spam_enabled', true);
              setCheck('spam_mentions', true); setVal('max_mentions', 5);
              setCheck('spam_repeat', true); setVal('repeat_threshold', 4); setVal('repeat_window_seconds', 8);
              setCheck('spam_caps', true); setVal('caps_percent', 75); setVal('caps_min_length', 10);
              setCheck('spam_invites', true);
              setVal('strike_limit', 3); setVal('strike_window_minutes', 15); setVal('strike_mute_minutes', 10);
              setCheck('anti_raid_enabled', true); setVal('raid_join_threshold', 6); setVal('raid_window_seconds', 10); setRadio('raid_action', 'alert');
              setCheck('sticky_roles_enabled', true);
            } else if (preset === 'strict') {
              setCheck('word_filter_enabled', true); setRadio('word_filter_action', 'mute');
              setCheck('anti_spam_enabled', true);
              setCheck('spam_mentions', true); setVal('max_mentions', 4);
              setCheck('spam_repeat', true); setVal('repeat_threshold', 3); setVal('repeat_window_seconds', 8);
              setCheck('spam_caps', true); setVal('caps_percent', 70); setVal('caps_min_length', 8);
              setCheck('spam_invites', true);
              setVal('strike_limit', 2); setVal('strike_window_minutes', 10); setVal('strike_mute_minutes', 30);
              setCheck('anti_raid_enabled', true); setVal('raid_join_threshold', 5); setVal('raid_window_seconds', 10); setRadio('raid_action', 'lockdown');
              setCheck('anti_alt_enabled', true); setVal('anti_alt_min_age_days', 7); setRadio('anti_alt_action', 'kick');
              setCheck('sticky_roles_enabled', true);
            } else if (preset === 'relaxed') {
              setCheck('anti_spam_enabled', true);
              setCheck('spam_mentions', true); setVal('max_mentions', 8);
              setCheck('spam_repeat', true); setVal('repeat_threshold', 6); setVal('repeat_window_seconds', 10);
              setCheck('spam_caps', false);
              setCheck('spam_invites', true);
              setVal('strike_limit', 0);
              setCheck('anti_raid_enabled', false);
              setCheck('anti_alt_enabled', false);
            }
            presetBtn.closest('[data-ag1-presets]').querySelectorAll('[data-ag1-preset]').forEach(function (b) { b.classList.toggle('is-picked', b === presetBtn); });
            return;
          }
          // Warn escalation 1-click quick example chips.
          var escBtn = target && target.closest ? target.closest('[data-ag1-esc]') : null;
          if (escBtn) {
            var escForm = escBtn.closest('form');
            if (!escForm) return;
            var parts = String(escBtn.getAttribute('data-ag1-esc') || '').split(':');
            var countEl = escForm.elements.namedItem('warn_count');
            var radioEl = escForm.querySelector('input[type="radio"][name="esc_action"][value="' + parts[1] + '"]');
            var minEl = escForm.elements.namedItem('duration_minutes');
            if (countEl && parts[0]) { countEl.value = parts[0]; countEl.dispatchEvent(new Event('input', { bubbles: true })); }
            if (radioEl) { radioEl.checked = true; radioEl.dispatchEvent(new Event('change', { bubbles: true })); }
            if (minEl && parts[2] !== undefined) { minEl.value = parts[2]; minEl.dispatchEvent(new Event('input', { bubbles: true })); }
            return;
          }
          // Active sanctions Vetox-style tabs + instant filter.
          var stab = target && target.closest ? target.closest('[data-ag1-skind]') : null;
          if (stab) {
            var sbar = stab.closest('[data-ag1-sanction-bar]');
            if (sbar) sbar.querySelectorAll('[data-ag1-skind]').forEach(function (b) { b.classList.toggle('is-on', b === stab); });
            if (window.__ag1FilterSanctions) window.__ag1FilterSanctions();
            return;
          }
          // The Lift button of the active sanctions: the bot lifts it and the page is read again.
          var btn = target && target.closest ? target.closest('[data-lift]') : null;
          if (!btn) return;
          var guild = window.location.pathname.split('/dash/guild/')[1].split('/')[0];
          var failed = btn.getAttribute('data-lift-error') || 'It could not be lifted.';
          var say = function (text) { if (window.dglToast) window.dglToast(text, { kind: 'error' }); };
          btn.disabled = true; btn.classList.add('dgl-busy');
          fetch('/dash/guild/' + guild + '/moderation-api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ case: Number(btn.getAttribute('data-lift')) }) })
            .then(function (r) { return r.json(); })
            .then(function (data) {
              if (data && data.ok) { if (window.dglRefreshPage) window.dglRefreshPage(true); else window.location.reload(); }
              else { say((data && data.message) || failed); btn.disabled = false; btn.classList.remove('dgl-busy'); }
            })
            .catch(function () { say(failed); btn.disabled = false; btn.classList.remove('dgl-busy'); });
        });
        window.__ag1FilterSanctions = function () {
          var bar = document.querySelector('[data-ag1-sanction-bar]');
          var list = document.querySelector('[data-ag1-sanction-list]');
          if (!bar || !list) return;
          var activeTab = bar.querySelector('[data-ag1-skind].is-on');
          var kind = activeTab ? activeTab.getAttribute('data-ag1-skind') : 'all';
          var qEl = bar.querySelector('[data-ag1-ssearch]');
          var q = qEl ? String(qEl.value || '').trim().toLowerCase() : '';
          var durEl = bar.querySelector('[data-ag1-sdur]');
          var dur = durEl ? String(durEl.value || 'all') : 'all';
          list.querySelectorAll('[data-ag1-scard]').forEach(function (card) {
            var okKind = kind === 'all' || card.getAttribute('data-skind') === kind;
            var okDur = dur === 'all' || card.getAttribute('data-sdur') === dur;
            var okQ = !q || (card.getAttribute('data-ssearch') || '').indexOf(q) !== -1;
            card.hidden = !(okKind && okDur && okQ);
          });
        };
        document.addEventListener('input', function (event) {
          var t = event.target;
          if (t && t.matches && t.matches('[data-ag1-ssearch]')) { if (window.__ag1FilterSanctions) window.__ag1FilterSanctions(); return; }
          if (!t || !t.name || !/^strike_(limit|window_minutes|mute_minutes)$/.test(t.name)) return;
          var form = t.closest('form');
          if (!form) return;
          var n = Number(form.elements.namedItem('strike_limit')?.value || 0);
          var w = Number(form.elements.namedItem('strike_window_minutes')?.value || 15);
          var m = Number(form.elements.namedItem('strike_mute_minutes')?.value || 10);
          var badge = form.querySelector('[data-ag1-strike-summary]');
          if (badge) badge.textContent = n > 0 ? '\u2265 ' + n + ' / ' + w + 'm \u2192 ' + m + 'm' : 'Off';
        });
        document.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' && event.target && event.target.matches && event.target.matches('[data-ag1-winput]')) {
            event.preventDefault();
            var addBtn = event.target.closest('[data-ag1-wordbox]')?.querySelector('[data-ag1-wadd]');
            if (addBtn) addBtn.click();
          }
        });
        document.addEventListener('change', function (event) {
          if (event.target && event.target.matches && event.target.matches('[data-ag1-sdur]')) {
            if (window.__ag1FilterSanctions) window.__ag1FilterSanctions();
            return;
          }
          if (event.target && event.target.matches && event.target.matches('[data-ag1-mass-cb]')) {
            var logWrap = event.target.closest('[data-case-log]');
            var bar = logWrap && logWrap.querySelector('[data-ag1-mass-bar]');
            if (!bar) return;
            var checked = Array.prototype.slice.call(logWrap.querySelectorAll('[data-ag1-mass-cb]:checked')).map(function (el) { return el.value; });
            var nEl = bar.querySelector('[data-ag1-mass-n]');
            var inp = bar.querySelector('[data-ag1-mass-input]');
            var del = bar.querySelector('[data-ag1-mass-del]');
            if (nEl) nEl.textContent = String(checked.length);
            if (inp) inp.value = checked.join(',');
            if (del) del.disabled = checked.length === 0;
          }
        });
      }
      document.querySelectorAll('#dgl-content time[data-local-time]').forEach(function (t) {
        var d = new Date(t.getAttribute('datetime'));
        if (!isNaN(d.getTime())) t.textContent = d.toLocaleString();
      });
    })();
  <\/script> `])), renderComponent($$result2, "DashSettingsKit", $$DashSettingsKit, { "data-astro-cid-lxxh75qm": true }), renderComponent($$result2, "DashFormKit", $$DashFormKit, { "data-astro-cid-lxxh75qm": true }), maybeRenderHead(), selectedTitle, saved && renderTemplate`<div class="md-flash" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:check-circle-fill", "width": "15", "height": "15", "data-astro-cid-lxxh75qm": true })}${dt("Saved.")}</div>`, badInvites.length > 0 && renderTemplate`<div class="md-flash md-flash-warn" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-lxxh75qm": true })}${dt("These invites were not valid and were skipped: {a}", { a: badInvites.join(", ") })}</div>`, tooManyInvites && renderTemplate`<div class="md-flash md-flash-warn" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-lxxh75qm": true })}${dt("Only the first {a} invites were kept.", { a: 50 })}</div>`, selectedSection === "protection" && renderTemplate`<div class="sx-page ag1-page" data-astro-cid-lxxh75qm> <section class="ag1-banner" aria-label="Motor AG1" data-astro-cid-lxxh75qm> <div class="ag1-banner-top" data-astro-cid-lxxh75qm> <div class="ag1-brand" data-astro-cid-lxxh75qm> <span class="ag1-pill" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:cpu-fill", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}MOTOR AG1</span> <h2 data-astro-cid-lxxh75qm>${dt("Guaranteed Auto-Moderation")}</h2> <span${addAttribute(["ag1-status", { "is-on": protectionsOn > 0 }], "class:list")} data-astro-cid-lxxh75qm> <i data-astro-cid-lxxh75qm></i>${protectionsOn > 0 ? dt("{n} of {total} active", { n: protectionsOn, total: 5 }) : dt("Standby")} </span> </div> <a class="btn btn-ghost btn-sm ag1-flow-link"${addAttribute(`${dashLang === "es" ? "/es" : dashLang === "pt-BR" ? "/pt-br" : ""}/event-flows#flow-modengine`, "href")} target="_blank" rel="noopener" data-astro-cid-lxxh75qm> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:git-branch-bold", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}${dt("How AG1 works")} </a> </div> <p class="ag1-desc" data-astro-cid-lxxh75qm>${dt("Configure all chat filters, strike escalation, and entry defenses in one unified engine. Pick a quick profile below or fine-tune every rule.")}</p> <div class="ag1-presets" data-ag1-presets data-astro-cid-lxxh75qm> <button type="button" class="ag1-preset is-rec" data-ag1-preset="balanced" data-astro-cid-lxxh75qm> <span class="ag1-preset-h" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:shield-check-fill", "width": "15", "height": "15", "data-astro-cid-lxxh75qm": true })}<b data-astro-cid-lxxh75qm>${dt("Balanced community")}</b><em data-astro-cid-lxxh75qm>${dt("Recommended")}</em></span> <small data-astro-cid-lxxh75qm>${dt("Anti-spam, invites, 3 strikes \u2192 10m mute, Anti-raid alert & sticky roles.")}</small> </button> <button type="button" class="ag1-preset is-strict" data-ag1-preset="strict" data-astro-cid-lxxh75qm> <span class="ag1-preset-h" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:fire-fill", "width": "15", "height": "15", "data-astro-cid-lxxh75qm": true })}<b data-astro-cid-lxxh75qm>${dt("Strict shield")}</b></span> <small data-astro-cid-lxxh75qm>${dt("Word filter, tight spam limits, 2 strikes \u2192 30m mute, Anti-raid lockdown & Anti-alt.")}</small> </button> <button type="button" class="ag1-preset" data-ag1-preset="relaxed" data-astro-cid-lxxh75qm> <span class="ag1-preset-h" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:feather-fill", "width": "15", "height": "15", "data-astro-cid-lxxh75qm": true })}<b data-astro-cid-lxxh75qm>${dt("Light cleanup")}</b></span> <small data-astro-cid-lxxh75qm>${dt("Gentle flood/mention caps and invite filter with no aggressive auto-mutes.")}</small> </button> </div> </section> ${renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Protections on"), value: protectionsOn, tone: "joins" },
    { label: dt("Banned words"), value: automod.bannedWords.length, tone: "leaves" },
    { label: dt("Ignored roles"), value: automod.immuneRoleIds.length, tone: "voice" },
    { label: dt("Ignored channels"), value: automod.exemptChannelIds.length, tone: "invites" }
  ], "data-astro-cid-lxxh75qm": true })} <form method="POST" class="sx-stack mp-form" id="mdForm" data-astro-cid-lxxh75qm> <input type="hidden" name="action" value="config" data-astro-cid-lxxh75qm> <nav class="ag1-tabs" data-ag1-tabs role="tablist" aria-label="Motor AG1" data-astro-cid-lxxh75qm> <button type="button" class="ag1-tab is-on" data-ag1-tab="chat" role="tab" aria-selected="true" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:chats-fill", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })}${dt("Chat rules")}</button> <button type="button" class="ag1-tab" data-ag1-tab="strikes" role="tab" aria-selected="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })}${dt("Strikes")}</button> <button type="button" class="ag1-tab" data-ag1-tab="entry" role="tab" aria-selected="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:users-three-fill", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })}${dt("Entry defenses")}</button> <button type="button" class="ag1-tab" data-ag1-tab="exceptions" role="tab" aria-selected="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sliders-horizontal-fill", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })}${dt("Exceptions")}</button> <button type="button" class="ag1-tab" data-ag1-tab="reasons" role="tab" aria-selected="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:tag-fill", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })}${dt("Reasons & privacy")}</button> </nav>  <div class="ag1-tabpanel" data-ag1-panel="chat" data-astro-cid-lxxh75qm> <div class="ag1-master-bar" id="anti-spam" data-astro-cid-lxxh75qm> <div class="ag1-master-info" data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--red)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:chats-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <div data-astro-cid-lxxh75qm> <b data-astro-cid-lxxh75qm>${dt("Anti-spam")}</b> <em data-astro-cid-lxxh75qm>${dt("Stops floods of repeated messages, mass mentions, invites and shouting (too many capital letters).")}</em> </div> </div> <label class="sx-toggle-only" data-astro-cid-lxxh75qm><input type="checkbox" name="anti_spam_enabled"${addAttribute(automod.antiSpamEnabled, "checked")}${addAttribute(dt("Anti-spam"), "aria-label")} data-astro-cid-lxxh75qm><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div> <div class="ag1-rule-grid" data-astro-cid-lxxh75qm>  <article class="ag1-rcard" data-ag1-rcard data-astro-cid-lxxh75qm> <div class="ag1-rcard-head" data-astro-cid-lxxh75qm> <span class="ag1-rico" style="--c:var(--red)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:funnel-fill", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}</span> <div class="ag1-rinfo" data-astro-cid-lxxh75qm> <b data-astro-cid-lxxh75qm>${dt("Word filter")}</b> <em data-astro-cid-lxxh75qm>${dt("Blocks messages containing banned words or phrases.")}</em> <span class="ag1-rpills" data-astro-cid-lxxh75qm> <span class="ag1-rpill" data-ag1-word-count data-astro-cid-lxxh75qm>${automod.bannedWords.length} ${dt("Banned words").toLowerCase()}</span> <span class="ag1-rpill ag1-rpill-act" data-astro-cid-lxxh75qm>${automod.wordFilterAction}</span> </span> </div> <label class="sx-toggle-only" data-astro-cid-lxxh75qm><input type="checkbox" name="word_filter_enabled"${addAttribute(automod.wordFilterEnabled, "checked")}${addAttribute(dt("Word filter"), "aria-label")} data-astro-cid-lxxh75qm><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div> <div class="ag1-rcard-foot" data-astro-cid-lxxh75qm> <button type="button" class="btn btn-ghost btn-sm ag1-cfg-btn" data-ag1-ropen aria-expanded="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sliders-horizontal-fill", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}${dt("Configure")}</button> </div> <div class="ag1-rcard-body" hidden data-astro-cid-lxxh75qm> <div class="mp-body" data-sx-needs="word_filter_enabled" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><span class="sx-label" data-astro-cid-lxxh75qm>${dt("Action")}</span> <div class="sx-choices" data-astro-cid-lxxh75qm> ${wordActions.map(([value, label, icon]) => renderTemplate`<label class="sx-choice" data-astro-cid-lxxh75qm><input type="radio" name="word_filter_action"${addAttribute(value, "value")}${addAttribute(automod.wordFilterAction === value, "checked")} data-astro-cid-lxxh75qm><span class="sx-choice-body" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": icon, "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}<b data-astro-cid-lxxh75qm>${label}</b></span></label>`)} </div> </div> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-words" data-astro-cid-lxxh75qm>${dt("Banned words")}</label> <div class="ag1-chips-box" data-ag1-wordbox data-astro-cid-lxxh75qm> <div class="ag1-word-chips" data-ag1-wordchips data-astro-cid-lxxh75qm> ${automod.bannedWords.map((w) => renderTemplate`<span class="ag1-wchip"${addAttribute(w, "data-word")} data-astro-cid-lxxh75qm>${w}<button type="button" data-ag1-wdel${addAttribute(dt("Remove"), "aria-label")} data-astro-cid-lxxh75qm>×</button></span>`)} </div> <div class="ag1-word-add" data-astro-cid-lxxh75qm> <input type="text"${addAttribute(dt("Type a word and press Enter..."), "placeholder")} data-ag1-winput autocomplete="off" data-astro-cid-lxxh75qm> <button type="button" class="btn btn-ghost btn-sm" data-ag1-wadd data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Add")}</button> </div> </div> <textarea id="mp-words" name="banned_words" class="ag1-hidden-words" rows="2" data-astro-cid-lxxh75qm>${automod.bannedWords.join(", ")}</textarea> </div> </div> </div> </article>  <article class="ag1-rcard" data-ag1-rcard data-astro-cid-lxxh75qm> <div class="ag1-rcard-head" data-astro-cid-lxxh75qm> <span class="ag1-rico" style="--c:#22d3ee" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:megaphone-fill", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}</span> <div class="ag1-rinfo" data-astro-cid-lxxh75qm> <b data-astro-cid-lxxh75qm>${dt("Mentions")}</b> <em data-astro-cid-lxxh75qm>${dt("Catch mass mentions")}</em> <span class="ag1-rpills" data-astro-cid-lxxh75qm><span class="ag1-rpill" data-astro-cid-lxxh75qm>≥ ${automod.maxMentions}</span></span> </div> <label class="sx-toggle-only" data-astro-cid-lxxh75qm><input type="checkbox" name="spam_mentions"${addAttribute(automod.spamMentions, "checked")}${addAttribute(dt("Mentions"), "aria-label")} data-astro-cid-lxxh75qm><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div> <div class="ag1-rcard-foot" data-astro-cid-lxxh75qm> <button type="button" class="btn btn-ghost btn-sm ag1-cfg-btn" data-ag1-ropen aria-expanded="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sliders-horizontal-fill", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}${dt("Configure")}</button> </div> <div class="ag1-rcard-body" hidden data-astro-cid-lxxh75qm> <div class="sx-grid" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-mentions" data-astro-cid-lxxh75qm>${dt("Max mentions per message")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-mentions", "name": "max_mentions", "value": automod.maxMentions, "min": "1", "max": "50", "data-astro-cid-lxxh75qm": true })}</div> </div> </div> </article>  <article class="ag1-rcard" data-ag1-rcard data-astro-cid-lxxh75qm> <div class="ag1-rcard-head" data-astro-cid-lxxh75qm> <span class="ag1-rico" style="--c:var(--accent)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:arrows-clockwise-fill", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}</span> <div class="ag1-rinfo" data-astro-cid-lxxh75qm> <b data-astro-cid-lxxh75qm>${dt("Repeated messages")}</b> <em data-astro-cid-lxxh75qm>${dt("Catch the same message again and again")}</em> <span class="ag1-rpills" data-astro-cid-lxxh75qm><span class="ag1-rpill" data-astro-cid-lxxh75qm>≥ ${automod.repeatThreshold} / ${automod.repeatWindow}s</span></span> </div> <label class="sx-toggle-only" data-astro-cid-lxxh75qm><input type="checkbox" name="spam_repeat"${addAttribute(automod.spamRepeat, "checked")}${addAttribute(dt("Repeated messages"), "aria-label")} data-astro-cid-lxxh75qm><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div> <div class="ag1-rcard-foot" data-astro-cid-lxxh75qm> <button type="button" class="btn btn-ghost btn-sm ag1-cfg-btn" data-ag1-ropen aria-expanded="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sliders-horizontal-fill", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}${dt("Configure")}</button> </div> <div class="ag1-rcard-body" hidden data-astro-cid-lxxh75qm> <div class="sx-grid" data-sx-needs="spam_repeat" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-rep" data-astro-cid-lxxh75qm>${dt("Copies that count as a flood")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-rep", "name": "repeat_threshold", "value": automod.repeatThreshold, "min": "2", "max": "20", "data-astro-cid-lxxh75qm": true })}</div> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-repw" data-astro-cid-lxxh75qm>${dt("In how many seconds")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-repw", "name": "repeat_window_seconds", "value": automod.repeatWindow, "min": "3", "max": "120", "data-astro-cid-lxxh75qm": true })}</div> </div> </div> </article>  <article class="ag1-rcard" data-ag1-rcard data-astro-cid-lxxh75qm> <div class="ag1-rcard-head" data-astro-cid-lxxh75qm> <span class="ag1-rico" style="--c:var(--yellow)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:text-aa-fill", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}</span> <div class="ag1-rinfo" data-astro-cid-lxxh75qm> <b data-astro-cid-lxxh75qm>${dt("Capital letters")}</b> <em data-astro-cid-lxxh75qm>${dt("Catch shouting (capital letters)")}</em> <span class="ag1-rpills" data-astro-cid-lxxh75qm><span class="ag1-rpill" data-astro-cid-lxxh75qm>≥ ${automod.capsPercent}% · ${automod.capsMinLength}+</span></span> </div> <label class="sx-toggle-only" data-astro-cid-lxxh75qm><input type="checkbox" name="spam_caps"${addAttribute(automod.spamCaps, "checked")}${addAttribute(dt("Capital letters"), "aria-label")} data-astro-cid-lxxh75qm><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div> <div class="ag1-rcard-foot" data-astro-cid-lxxh75qm> <button type="button" class="btn btn-ghost btn-sm ag1-cfg-btn" data-ag1-ropen aria-expanded="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sliders-horizontal-fill", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}${dt("Configure")}</button> </div> <div class="ag1-rcard-body" hidden data-astro-cid-lxxh75qm> <div class="sx-grid" data-sx-needs="spam_caps" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-caps" data-astro-cid-lxxh75qm>${dt("Percent in capitals")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-caps", "name": "caps_percent", "value": automod.capsPercent, "min": "30", "max": "100", "data-astro-cid-lxxh75qm": true })}</div> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-capsm" data-astro-cid-lxxh75qm>${dt("Shortest message checked")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-capsm", "name": "caps_min_length", "value": automod.capsMinLength, "min": "4", "max": "200", "data-astro-cid-lxxh75qm": true })}</div> </div> </div> </article>  <article class="ag1-rcard" data-ag1-rcard data-astro-cid-lxxh75qm> <div class="ag1-rcard-head" data-astro-cid-lxxh75qm> <span class="ag1-rico" style="--c:#a78bfa" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:text-align-left-bold", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}</span> <div class="ag1-rinfo" data-astro-cid-lxxh75qm> <b data-astro-cid-lxxh75qm>${dt("Long messages")}</b> <em data-astro-cid-lxxh75qm>${dt("0 turns a limit off. Long messages are only deleted, nobody is punished for them.")}</em> <span class="ag1-rpills" data-astro-cid-lxxh75qm> <span class="ag1-rpill" data-astro-cid-lxxh75qm>${automod.maxMessageLength || "\u221E"} chars</span> <span class="ag1-rpill" data-astro-cid-lxxh75qm>${automod.maxLines || "\u221E"} lines</span> </span> </div> </div> <div class="ag1-rcard-foot" data-astro-cid-lxxh75qm> <button type="button" class="btn btn-ghost btn-sm ag1-cfg-btn" data-ag1-ropen aria-expanded="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sliders-horizontal-fill", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}${dt("Configure")}</button> </div> <div class="ag1-rcard-body" hidden data-astro-cid-lxxh75qm> <div class="sx-grid" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-len" data-astro-cid-lxxh75qm>${dt("Delete messages longer than (characters)")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-len", "name": "max_message_length", "value": automod.maxMessageLength, "min": "0", "max": "2000", "data-astro-cid-lxxh75qm": true })}</div> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-lines" data-astro-cid-lxxh75qm>${dt("Delete messages with more lines than")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-lines", "name": "max_lines", "value": automod.maxLines, "min": "0", "max": "100", "data-astro-cid-lxxh75qm": true })}</div> </div> </div> </article>  <article class="ag1-rcard" data-ag1-rcard data-astro-cid-lxxh75qm> <div class="ag1-rcard-head" data-astro-cid-lxxh75qm> <span class="ag1-rico" style="--c:var(--green)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:link-simple-bold", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}</span> <div class="ag1-rinfo" data-astro-cid-lxxh75qm> <b data-astro-cid-lxxh75qm>${dt("Invites")}</b> <em data-astro-cid-lxxh75qm>${dt("Catch invites that are not on the allow-list")}</em> <span class="ag1-rpills" data-astro-cid-lxxh75qm><span class="ag1-rpill" data-astro-cid-lxxh75qm>${automod.allowedInviteCodes.length} ${dt("Allowed invites").toLowerCase()}</span></span> </div> <label class="sx-toggle-only" data-astro-cid-lxxh75qm><input type="checkbox" name="spam_invites"${addAttribute(automod.spamInvites, "checked")}${addAttribute(dt("Invites"), "aria-label")} data-astro-cid-lxxh75qm><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div> <div class="ag1-rcard-foot" data-astro-cid-lxxh75qm> <button type="button" class="btn btn-ghost btn-sm ag1-cfg-btn" data-ag1-ropen aria-expanded="false" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sliders-horizontal-fill", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}${dt("Configure")}</button> </div> <div class="ag1-rcard-body" hidden data-astro-cid-lxxh75qm> <div class="sx-field" data-sx-needs="spam_invites" data-astro-cid-lxxh75qm><label for="md-allowed-invites" data-astro-cid-lxxh75qm>${dt("Allowed invites")}</label> <textarea id="md-allowed-invites" name="allowed_invite_codes" class="dgl-autogrow sx-mono" rows="3"${addAttribute(dt("discord.gg/petto, one per line"), "placeholder")} data-astro-cid-lxxh75qm>${automod.allowedInviteCodes.join("\n")}</textarea> <span class="sx-hint" data-astro-cid-lxxh75qm>${dt("Discord invites that members may post. Paste the full link or only the code. Other web links are filtered in the AutoMod filters page.")} <a${addAttribute(`/dash/guild/${guildId}/automod`, "href")} data-astro-cid-lxxh75qm>${dt("Open the AutoMod filters")}</a></span> </div> </div> </article> </div> </div>  <div class="ag1-tabpanel" data-ag1-panel="strikes" hidden data-astro-cid-lxxh75qm> <section class="sx-panel mp-block" id="strikes" data-astro-cid-lxxh75qm> <div class="sx-panel-head" data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--red)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <h2 data-astro-cid-lxxh75qm>${dt("Strikes")}</h2> <span class="ag1-sub-badge" data-ag1-strike-summary data-astro-cid-lxxh75qm> ${automod.strikeLimit > 0 ? `\u2265 ${automod.strikeLimit} / ${automod.strikeWindow}m \u2192 ${automod.strikeMute}m` : dt("Off")} </span> </div> <p class="sx-lead" data-astro-cid-lxxh75qm>${dt("Mutes a member who breaks the automod again and again (for example, with several messages in a row), on top of what each rule does.")}</p> <div class="ag1-sentence" data-ag1-strike-sentence data-astro-cid-lxxh75qm> ${automod.strikeLimit > 0 ? dt("At {n} violations within {w} min \u2192 automatic {m} min mute", { n: automod.strikeLimit, w: automod.strikeWindow, m: automod.strikeMute }) : dt("Automatic strike mute is currently turned off (set violations > 0 to enable).")} </div> <div class="sx-grid sx-grid-3" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-sl" data-astro-cid-lxxh75qm>${dt("Violations that trigger the mute (0 for off)")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-sl", "name": "strike_limit", "value": automod.strikeLimit, "min": "0", "max": "20", "data-astro-cid-lxxh75qm": true })}</div> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-sw" data-astro-cid-lxxh75qm>${dt("In how many minutes")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-sw", "name": "strike_window_minutes", "value": automod.strikeWindow, "min": "1", "max": "1440", "data-astro-cid-lxxh75qm": true })}</div> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-sm" data-astro-cid-lxxh75qm>${dt("Minutes of mute")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-sm", "name": "strike_mute_minutes", "value": automod.strikeMute, "min": "1", "max": "40320", "data-astro-cid-lxxh75qm": true })}</div> </div> </section> <div class="mp-links" data-astro-cid-lxxh75qm> <a class="mp-link"${addAttribute(`/dash/guild/${guildId}/moderation?section=warn-escalation`, "href")} data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--yellow)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:list-checks-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <span class="mp-link-text" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("Warn escalation")}</b><em data-astro-cid-lxxh75qm>${dt("At warning #N, automatically take an action, checked against the member's live active-warn count.")}</em></span> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:arrow-right-bold", "class": "mp-link-go", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })} </a> <a class="mp-link"${addAttribute(`/dash/guild/${guildId}/rules`, "href")} data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:cpu-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <span class="mp-link-text" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("Moderation rules")}</b><em data-astro-cid-lxxh75qm>${dt("Make your own rules: what to look for, who and where it applies, and what Petto does. Rules are made here in the dashboard; the bot only follows them.")}</em></span> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:arrow-right-bold", "class": "mp-link-go", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })} </a> </div> </div>  <div class="ag1-tabpanel" data-ag1-panel="entry" hidden data-astro-cid-lxxh75qm> <div class="sx-duo" data-astro-cid-lxxh75qm> <section class="sx-panel mp-block" data-astro-cid-lxxh75qm> <div class="sx-panel-head" data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:users-three-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <h2 data-astro-cid-lxxh75qm>${dt("Anti-raid")}</h2> <label class="sx-toggle-only" data-astro-cid-lxxh75qm><input type="checkbox" name="anti_raid_enabled"${addAttribute(automod.antiRaidEnabled, "checked")}${addAttribute(dt("Anti-raid"), "aria-label")} data-astro-cid-lxxh75qm><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div> <p class="sx-lead" data-astro-cid-lxxh75qm>${dt("Reacts when too many members join in a short burst.")}</p> <div class="mp-body" data-sx-needs="anti_raid_enabled" data-astro-cid-lxxh75qm> <div class="sx-grid" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-rj" data-astro-cid-lxxh75qm>${dt("Join threshold")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-rj", "name": "raid_join_threshold", "value": automod.raidJoinThreshold, "min": "2", "max": "50", "data-astro-cid-lxxh75qm": true })}</div> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-rw" data-astro-cid-lxxh75qm>${dt("Window (seconds)")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-rw", "name": "raid_window_seconds", "value": automod.raidWindowSeconds, "min": "5", "max": "120", "data-astro-cid-lxxh75qm": true })}</div> </div> <div class="sx-field" data-astro-cid-lxxh75qm><span class="sx-label" data-astro-cid-lxxh75qm>${dt("Action")}</span> <div class="sx-choices mp-choices-sm" data-astro-cid-lxxh75qm> ${raidActions.map(([value, label, icon]) => renderTemplate`<label class="sx-choice" data-astro-cid-lxxh75qm><input type="radio" name="raid_action"${addAttribute(value, "value")}${addAttribute(automod.raidAction === value, "checked")} data-astro-cid-lxxh75qm><span class="sx-choice-body" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": icon, "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}<b data-astro-cid-lxxh75qm>${label}</b></span></label>`)} </div> </div> </div> </section> <section class="sx-panel mp-block" data-astro-cid-lxxh75qm> <div class="sx-panel-head" data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--green)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:identification-badge-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <h2 data-astro-cid-lxxh75qm>${dt("Anti-alt")}</h2> <label class="sx-toggle-only" data-astro-cid-lxxh75qm><input type="checkbox" name="anti_alt_enabled"${addAttribute(automod.antiAltEnabled, "checked")}${addAttribute(dt("Anti-alt"), "aria-label")} data-astro-cid-lxxh75qm><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div> <p class="sx-lead" data-astro-cid-lxxh75qm>${dt("Flags accounts newer than a minimum age on join.")}</p> <div class="mp-body" data-sx-needs="anti_alt_enabled" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mp-aa" data-astro-cid-lxxh75qm>${dt("Minimum account age (days)")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mp-aa", "name": "anti_alt_min_age_days", "value": automod.antiAltMinAgeDays, "min": "0", "max": "365", "data-astro-cid-lxxh75qm": true })}</div> <div class="sx-field" data-astro-cid-lxxh75qm><span class="sx-label" data-astro-cid-lxxh75qm>${dt("Action")}</span> <div class="sx-choices mp-choices-sm" data-astro-cid-lxxh75qm> ${altActions.map(([value, label, icon]) => renderTemplate`<label class="sx-choice" data-astro-cid-lxxh75qm><input type="radio" name="anti_alt_action"${addAttribute(value, "value")}${addAttribute(automod.antiAltAction === value, "checked")} data-astro-cid-lxxh75qm><span class="sx-choice-body" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": icon, "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}<b data-astro-cid-lxxh75qm>${label}</b></span></label>`)} </div> </div> </div> </section> </div> <label class="sx-switch" data-astro-cid-lxxh75qm><input type="checkbox" name="sticky_roles_enabled"${addAttribute(stickyRolesEnabled, "checked")} data-astro-cid-lxxh75qm><span class="sx-panel-icon" style="--c:var(--green)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:link-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span><span class="sx-switch-text" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("Sticky roles")}</b><em data-astro-cid-lxxh75qm>${dt("If a member leaves and rejoins within 90 days, their roles (except managed ones, e.g. booster/bot roles) are automatically restored.")}</em></span><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> </div>  <div class="ag1-tabpanel" data-ag1-panel="exceptions" hidden data-astro-cid-lxxh75qm> <section class="sx-panel mp-block" data-astro-cid-lxxh75qm> <div class="sx-panel-head" data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:shield-check-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <h2 data-astro-cid-lxxh75qm>${dt("Exceptions")}</h2> </div> <div class="sx-grid" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><span class="sx-label" data-astro-cid-lxxh75qm>${dt("Ignored roles")}</span> ${renderComponent($$result2, "MultiSelect", $$MultiSelect, { "lazy": true, "name": "immune_role_ids", "options": roles, "selected": automod.immuneRoleIds, "placeholder": dt("Search roles..."), "data-astro-cid-lxxh75qm": true })} <span class="sx-hint" data-astro-cid-lxxh75qm>${dt("Members with these roles are never checked by the word filter, anti-spam or the Petto filters.")}</span> </div> <div class="sx-field" data-astro-cid-lxxh75qm><span class="sx-label" data-astro-cid-lxxh75qm>${dt("Ignored channels")}</span> ${renderComponent($$result2, "MultiSelect", $$MultiSelect, { "lazy": true, "name": "exempt_channel_ids", "options": channels, "selected": automod.exemptChannelIds, "placeholder": dt("Search channels..."), "data-astro-cid-lxxh75qm": true })} <span class="sx-hint" data-astro-cid-lxxh75qm>${dt("Nothing is checked in these channels.")}</span> </div> </div> </section> </div>  <div class="ag1-tabpanel" data-ag1-panel="reasons" hidden data-astro-cid-lxxh75qm> <div class="sx-duo" data-astro-cid-lxxh75qm> <section class="sx-panel mp-block" data-ag1-reasons-box data-astro-cid-lxxh75qm> <div class="sx-panel-head" data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:tag-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <h2 data-astro-cid-lxxh75qm>${dt("Predefined reasons")}</h2> <span class="ag1-sub-badge" data-ag1-rcount data-astro-cid-lxxh75qm>${ag1Extras.predefinedReasons.length}/25</span> </div> <p class="sx-lead" data-astro-cid-lxxh75qm>${dt("Create short aliases (like spam or r1) that expand into full reasons when moderators run /ban, /mute, /kick or /warn.")}</p> <div class="ag1-esc-presets" data-astro-cid-lxxh75qm> <span data-astro-cid-lxxh75qm>${dt("Quick examples:")}</span> <button type="button" class="ag1-esc-chip" data-ag1-rquick="spam|Repeated spam or unsolicited links" data-astro-cid-lxxh75qm>+ spam</button> <button type="button" class="ag1-esc-chip" data-ag1-rquick="toxic|Disrespectful or toxic behavior (Rule #1)" data-astro-cid-lxxh75qm>+ toxic</button> <button type="button" class="ag1-esc-chip" data-ag1-rquick="nsfw|NSFW or inappropriate content in a non-NSFW channel" data-astro-cid-lxxh75qm>+ nsfw</button> </div> <div class="ag1-rlist" data-ag1-rlist data-astro-cid-lxxh75qm> ${ag1Extras.predefinedReasons.map((r) => renderTemplate`<div class="ag1-ritem"${addAttribute(r.alias, "data-ralias")}${addAttribute(r.text, "data-rtext")} data-astro-cid-lxxh75qm> <code data-astro-cid-lxxh75qm>${r.alias}</code> <span data-astro-cid-lxxh75qm>${r.text}</span> <button type="button" class="mdx-del" data-ag1-rdel${addAttribute(dt("Remove"), "aria-label")} data-astro-cid-lxxh75qm>×</button> </div>`)} </div> <div class="ag1-radd-row" data-astro-cid-lxxh75qm> <input type="text" maxlength="24"${addAttribute(dt("Alias (e.g. r1)"), "placeholder")} data-ag1-ralias autocomplete="off" data-astro-cid-lxxh75qm> <input type="text" maxlength="300"${addAttribute(dt("Full reason text..."), "placeholder")} data-ag1-rtext autocomplete="off" data-astro-cid-lxxh75qm> <button type="button" class="btn btn-ghost btn-sm" data-ag1-radd data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Add")}</button> </div> <input type="hidden" name="ag1_predefined_reasons"${addAttribute(JSON.stringify(ag1Extras.predefinedReasons), "value")} data-ag1-rhidden data-astro-cid-lxxh75qm> </section> <section class="sx-panel mp-block" data-astro-cid-lxxh75qm> <div class="sx-panel-head" data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--green)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:eye-slash-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <h2 data-astro-cid-lxxh75qm>${dt("Moderator privacy & safeguards")}</h2> </div> <p class="sx-lead" data-astro-cid-lxxh75qm>${dt("Protect your staff team\u2019s identity on public sanction messages and prevent accidental duplicate punishments.")}</p> <div class="sx-stack" data-astro-cid-lxxh75qm> <label class="sx-switch" data-astro-cid-lxxh75qm><input type="checkbox" name="ag1_hide_mod_dm"${addAttribute(ag1Extras.hideModInDm, "checked")} data-astro-cid-lxxh75qm><span class="sx-switch-text" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("Hide moderator in sanction DMs")}</b><em data-astro-cid-lxxh75qm>${dt("Sanctioned members will not see which moderator issued the punishment in their DM.")}</em></span><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> <label class="sx-switch" data-astro-cid-lxxh75qm><input type="checkbox" name="ag1_hide_mod_reply"${addAttribute(ag1Extras.hideModInReply, "checked")} data-astro-cid-lxxh75qm><span class="sx-switch-text" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("Hide moderator in channel replies")}</b><em data-astro-cid-lxxh75qm>${dt("Public confirmation cards in the channel omit the moderator name (logs still record it).")}</em></span><i class="sx-toggle" data-astro-cid-lxxh75qm></i></label> <div class="sx-field" data-astro-cid-lxxh75qm> <label for="ag1-confirm-min" data-astro-cid-lxxh75qm>${dt("Anti-double-punish warning window (minutes, 0 for off)")}</label> ${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "ag1-confirm-min", "name": "ag1_confirm_recent_minutes", "value": ag1Extras.confirmRecentMinutes, "min": "0", "max": "60", "data-astro-cid-lxxh75qm": true })} <span class="sx-hint" data-astro-cid-lxxh75qm>${dt("Warns a moderator before punishing a member who already received a case within this window.")}</span> </div> <div class="sx-grid" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm> <label for="ag1-cmd-max" data-astro-cid-lxxh75qm>${dt("Max sanctions per moderator (0 for off)")}</label> ${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "ag1-cmd-max", "name": "ag1_cmd_limit_max", "value": ag1Extras.cmdLimitMax ?? 0, "min": "0", "max": "50", "data-astro-cid-lxxh75qm": true })} </div> <div class="sx-field" data-astro-cid-lxxh75qm> <label for="ag1-cmd-win" data-astro-cid-lxxh75qm>${dt("In how many seconds")}</label> ${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "ag1-cmd-win", "name": "ag1_cmd_limit_window", "value": ag1Extras.cmdLimitWindow ?? 60, "min": "10", "max": "3600", "data-astro-cid-lxxh75qm": true })} </div> </div> <span class="sx-hint" data-astro-cid-lxxh75qm>${dt("Stops compromised moderator accounts from running mass /ban, /kick, /mute or /warn commands.")}</span> </div> </section> </div> </div> <div class="sx-foot mp-foot" data-astro-cid-lxxh75qm><button type="submit" class="btn btn-accent btn-sm" data-astro-cid-lxxh75qm>${dt("Save changes")}</button></div> </form> <h2 class="mp-related-title" data-astro-cid-lxxh75qm>${dt("More protection")}</h2> <div class="mp-links dgl-stagger" data-astro-cid-lxxh75qm> <a class="mp-link"${addAttribute(`/dash/guild/${guildId}/antinuke`, "href")} data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:siren-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <span class="mp-link-text" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("Anti-raid & nuke")}</b><em data-astro-cid-lxxh75qm>${dt("Each protection (bans, channels, roles, bots, webhooks...) now has its own page with its own limit, action, trusted accounts and a log to restore what was stopped.")}</em></span> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:arrow-right-bold", "class": "mp-link-go", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })} </a> <a class="mp-link"${addAttribute(`/dash/guild/${guildId}/antiscam`, "href")} data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--red)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:shield-warning-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <span class="mp-link-text" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("Anti scam")}</b><em data-astro-cid-lxxh75qm>${dt("Catches hijacked accounts that spam the MrBeast giveaway scam, fake withdrawals and casino promos.")}</em></span> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:arrow-right-bold", "class": "mp-link-go", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })} </a> <a class="mp-link"${addAttribute(`/dash/guild/${guildId}/automod`, "href")} data-astro-cid-lxxh75qm> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:funnel-fill", "width": "17", "height": "17", "data-astro-cid-lxxh75qm": true })}</span> <span class="mp-link-text" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("AutoMod templates")}</b><em data-astro-cid-lxxh75qm>${dt("Ready filters for links, invites, emojis, zalgo, scams and more, in Discord AutoMod or in Petto, with packs.")}</em></span> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:arrow-right-bold", "class": "mp-link-go", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })} </a> </div> </div>`, selectedSection === "silent-channels" && renderTemplate`<div${addAttribute(["mdx-page", showSection("silent-channels")], "class:list")} data-astro-cid-lxxh75qm> ${renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Silent channels"), value: silentChannels.length, tone: "invites" },
    { label: dt("Warn"), value: silentChannels.filter((s) => s.action === "warn").length, tone: "reactions" },
    { label: dt("Mute"), value: silentChannels.filter((s) => s.action === "mute").length, tone: "voice" },
    { label: dt("Kick"), value: silentChannels.filter((s) => s.action === "kick").length, tone: "messages" }
  ], "data-astro-cid-lxxh75qm": true })} <div class="mdx-head" data-astro-cid-lxxh75qm> <h2 data-astro-cid-lxxh75qm>${dt("Silent channels")} <span class="mdx-count" data-astro-cid-lxxh75qm>${silentChannels.length}</span></h2> <p data-astro-cid-lxxh75qm>${dt("Any message here counts as a violation, independent of the word filter or anti-spam toggles.")}</p> </div> ${silentChannels.length === 0 && renderTemplate`<p class="mdx-empty" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:speaker-slash-fill", "width": "18", "height": "18", "data-astro-cid-lxxh75qm": true })}${dt("No silent channels yet. Add one below.")}</p>`} <div class="mdx-list dgl-stagger" data-astro-cid-lxxh75qm> ${silentChannels.map((s) => renderTemplate`<form method="POST" class="mdx-item md-list-row" data-no-dirty data-astro-cid-lxxh75qm> <input type="hidden" name="action" value="delete_silent_channel" data-astro-cid-lxxh75qm> <input type="hidden" name="channel_id"${addAttribute(s.channelId, "value")} data-astro-cid-lxxh75qm> <span class="mdx-icon" style="--c:var(--blue)" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:speaker-slash-fill", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}</span> <span class="mdx-item-main" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>#${s.name}</b></span> <span class="mdx-pill"${addAttribute(`--c:${typeColor[s.action] ?? "#94a3b8"}`, "style")} data-astro-cid-lxxh75qm>${s.action}</span> <button type="submit" class="mdx-del"${addAttribute(dt("Remove"), "aria-label")}${addAttribute(dt("Remove"), "title")} data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "15", "height": "15", "data-astro-cid-lxxh75qm": true })}</button> </form>`)} </div> <form method="POST" class="mdx-add" data-no-dirty data-astro-cid-lxxh75qm> <input type="hidden" name="action" value="add_silent_channel" data-astro-cid-lxxh75qm> <div class="mdx-add-title" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-circle-fill", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}${dt("Add")}</div> <div class="sx-grid" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mdx-silent-channel" data-astro-cid-lxxh75qm>${dt("Channel")}</label> <select id="mdx-silent-channel" name="channel_id" required data-astro-cid-lxxh75qm> <option value="" disabled selected data-astro-cid-lxxh75qm>${dt("Channel")}</option> ${channels.map((c) => renderTemplate`<option${addAttribute(c.id, "value")} data-astro-cid-lxxh75qm>#${c.name}</option>`)} </select> </div> <div class="sx-field" data-astro-cid-lxxh75qm> <span class="sx-label" id="mdx-silent-action" data-astro-cid-lxxh75qm>${dt("Action")}</span> <div class="dfx-chips" role="radiogroup" aria-labelledby="mdx-silent-action" data-astro-cid-lxxh75qm> ${["warn", "mute", "kick"].map((act, i) => renderTemplate`<label class="dfx-chip" data-astro-cid-lxxh75qm><input type="radio" name="silent_action"${addAttribute(act, "value")}${addAttribute(i === 0, "checked")} data-astro-cid-lxxh75qm><i class="mdx-dot"${addAttribute(`--c:${typeColor[act]}`, "style")} data-astro-cid-lxxh75qm></i>${act}</label>`)} </div> </div> </div> <div class="mdx-foot" data-astro-cid-lxxh75qm><button type="submit" class="btn btn-accent btn-sm" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Add")}</button></div> </form> </div>`, selectedSection === "warn-escalation" && renderTemplate`<div${addAttribute(["mdx-page", showSection("warn-escalation")], "class:list")} data-astro-cid-lxxh75qm> ${renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Steps"), value: escalationRules.length, tone: "invites" },
    { label: dt("First step"), value: escalationRules[0]?.warnCount ?? 0, text: escalationRules.length ? dt("Warn #{a}", { a: escalationRules[0].warnCount }) : "-", tone: "reactions" },
    { label: dt("Last step"), value: escalationRules[escalationRules.length - 1]?.warnCount ?? 0, text: escalationRules.length ? dt("Warn #{a}", { a: escalationRules[escalationRules.length - 1].warnCount }) : "-", tone: "leaves" }
  ], "data-astro-cid-lxxh75qm": true })} <div class="mdx-head" data-astro-cid-lxxh75qm> <h2 data-astro-cid-lxxh75qm>${dt("Warn escalation")} <span class="mdx-count" data-astro-cid-lxxh75qm>${escalationRules.length}</span></h2> <p data-astro-cid-lxxh75qm>${dt("At warning #N, automatically take an action, checked against the member's live active-warn count.")}</p> </div> ${escalationRules.length === 0 && renderTemplate`<p class="mdx-empty" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:list-checks-fill", "width": "18", "height": "18", "data-astro-cid-lxxh75qm": true })}${dt("No steps yet. Add the first one below.")}</p>`} <div class="mdx-ladder dgl-stagger" data-astro-cid-lxxh75qm> ${escalationRules.map((r) => renderTemplate`<form method="POST" class="mdx-item mdx-step md-list-row" data-no-dirty data-astro-cid-lxxh75qm> <input type="hidden" name="action" value="delete_escalation" data-astro-cid-lxxh75qm> <input type="hidden" name="warn_count"${addAttribute(r.warnCount, "value")} data-astro-cid-lxxh75qm> <span class="mdx-badge"${addAttribute(`--c:${typeColor[r.action] ?? "#94a3b8"}`, "style")} aria-hidden="true" data-astro-cid-lxxh75qm>${r.warnCount}</span> <span class="mdx-item-main" data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${dt("Warn #{a}", { a: r.warnCount })}</b></span> <span class="mdx-pill"${addAttribute(`--c:${typeColor[r.action] ?? "#94a3b8"}`, "style")} data-astro-cid-lxxh75qm>${r.action}${r.durationMinutes ? ` \xB7 ${formatDuration(r.durationMinutes * 60)}` : ""}</span> <button type="submit" class="mdx-del"${addAttribute(dt("Remove"), "aria-label")}${addAttribute(dt("Remove"), "title")} data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "15", "height": "15", "data-astro-cid-lxxh75qm": true })}</button> </form>`)} </div> <form method="POST" class="mdx-add" data-no-dirty data-astro-cid-lxxh75qm> <input type="hidden" name="action" value="add_escalation" data-astro-cid-lxxh75qm> <div class="mdx-add-title" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-circle-fill", "width": "16", "height": "16", "data-astro-cid-lxxh75qm": true })}${dt("Add")}</div> <div class="ag1-esc-presets" data-astro-cid-lxxh75qm> <span data-astro-cid-lxxh75qm>${dt("Quick examples:")}</span> <button type="button" class="ag1-esc-chip" data-ag1-esc="3:tempmute:30" data-astro-cid-lxxh75qm>Warn #3 → Tempmute 30m</button> <button type="button" class="ag1-esc-chip" data-ag1-esc="5:kick:0" data-astro-cid-lxxh75qm>Warn #5 → Kick</button> <button type="button" class="ag1-esc-chip" data-ag1-esc="7:ban:0" data-astro-cid-lxxh75qm>Warn #7 → Ban</button> </div> <div class="sx-grid sx-grid-3" data-astro-cid-lxxh75qm> <div class="sx-field" data-astro-cid-lxxh75qm><label for="mdx-warn-count" data-astro-cid-lxxh75qm>${dt("Warn #")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mdx-warn-count", "name": "warn_count", "value": Math.min(50, (escalationRules[escalationRules.length - 1]?.warnCount ?? 2) + 1), "min": "1", "max": "50", "required": true, "data-astro-cid-lxxh75qm": true })}</div> <div class="sx-field" data-astro-cid-lxxh75qm> <span class="sx-label" id="mdx-esc-action" data-astro-cid-lxxh75qm>${dt("Action")}</span> <div class="dfx-chips" role="radiogroup" aria-labelledby="mdx-esc-action" data-astro-cid-lxxh75qm> ${["mute", "tempmute", "kick", "ban"].map((act, i) => renderTemplate`<label class="dfx-chip" data-astro-cid-lxxh75qm><input type="radio" name="esc_action"${addAttribute(act, "value")}${addAttribute(i === 0, "checked")} data-astro-cid-lxxh75qm><i class="mdx-dot"${addAttribute(`--c:${typeColor[act]}`, "style")} data-astro-cid-lxxh75qm></i>${act}</label>`)} </div> </div> <div class="sx-field" data-sx-needs="esc_action=tempmute" data-astro-cid-lxxh75qm><label for="mdx-esc-minutes" data-astro-cid-lxxh75qm>${dt("Minutes (temp only)")}</label>${renderComponent($$result2, "SxNumber", $$SxNumber, { "id": "mdx-esc-minutes", "name": "duration_minutes", "value": "0", "min": "0", "data-astro-cid-lxxh75qm": true })}</div> </div> <div class="mdx-foot" data-astro-cid-lxxh75qm><button type="submit" class="btn btn-accent btn-sm" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Add")}</button></div> </form> </div>`, selectedSection === "sanction-messages" && renderTemplate`<div${addAttribute(["mdx-page", showSection("sanction-messages")], "class:list")} data-astro-cid-lxxh75qm> ${renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Saved designs"), value: embedTemplateNames.length, tone: "invites" },
    { label: dt("Kinds with a design"), value: messageKinds.filter((type) => messageSlots.some((slot) => sanctionTemplates[type]?.[slot])).length, tone: "joins" },
    { label: dt("Messages with a design"), value: messageKinds.reduce((sum, type) => sum + messageSlots.filter((slot) => sanctionTemplates[type]?.[slot]).length, 0), tone: "messages" }
  ], "data-astro-cid-lxxh75qm": true })} <div class="mdx-head" data-astro-cid-lxxh75qm> <h2 data-astro-cid-lxxh75qm>${dt("Sanction messages")}</h2> <p data-astro-cid-lxxh75qm>${dt("Write your own plain-text message directly, or pick a saved Embed design when you want a rich card. A type left on Default uses the Default row. Variables start with {case.\u2026}, for example {case.action}, {case.reason}, {case.moderator} and {case.duration}.")}</p> </div> ${!sanctionMessagesReady && renderTemplate`<p class="mdx-empty" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:hourglass-medium-fill", "width": "18", "height": "18", "data-astro-cid-lxxh75qm": true })}${dt("This arrives with the next Petto update.")}</p>`} ${sanctionMessagesReady && renderTemplate(_a || (_a = __template(['<form method="POST" class="md-msg-form mdx-msgs" data-sm-msgs-form data-discard-sync data-astro-cid-lxxh75qm> <input type="hidden" name="action" value="save_sanction_messages" data-astro-cid-lxxh75qm> <div class="mdx-accs" data-astro-cid-lxxh75qm> ', ' </div> <div class="mdx-foot" data-astro-cid-lxxh75qm><button type="submit" class="btn btn-accent btn-sm" data-astro-cid-lxxh75qm>', "</button></div> </form>\n      <script>\n        (function bindSanctionModes() {\n          var form = document.querySelector('[data-sm-msgs-form]:not([data-bound])');\n          if (!form) return;\n          form.setAttribute('data-bound', '1');\n          var syncSlot = function (slotEl) {\n            var checked = slotEl.querySelector('[data-mdx-mode]:checked');\n            var mode = checked ? checked.value : 'default';\n            slotEl.querySelectorAll('[data-mdx-pane]').forEach(function (pane) {\n              pane.hidden = pane.getAttribute('data-mdx-pane') !== mode;\n            });\n          };\n          form.querySelectorAll('[data-mdx-slot]').forEach(function (slotEl) {\n            syncSlot(slotEl);\n            slotEl.querySelectorAll('[data-mdx-mode]').forEach(function (radio) {\n              radio.addEventListener('change', function () { syncSlot(slotEl); });\n            });\n          });\n        })();\n      <\/script>"])), messageKinds.map((type) => {
    const used = messageSlots.filter((slot) => sanctionTemplates[type]?.[slot]).length;
    return renderTemplate`<details class="dfx-acc mdx-acc"${addAttribute(type === "default" || used > 0, "open")}${addAttribute(`--c:${typeColor[type] ?? "var(--accent)"}`, "style")} data-astro-cid-lxxh75qm> <summary data-astro-cid-lxxh75qm> <span class="mdx-kind" data-astro-cid-lxxh75qm>${type === "default" ? dt("Default") : type}</span> <span class="dfx-acc-title" data-astro-cid-lxxh75qm><em data-astro-cid-lxxh75qm>${used > 0 ? dt("{a} of 3 customized", { a: used }) : type === "default" ? dt("Usual messages") : dt("Same as default")}</em></span> ${used > 0 && renderTemplate`<i class="mdx-changed"${addAttribute(dt("Changed"), "title")} data-astro-cid-lxxh75qm></i>`} ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:caret-down-bold", "class": "dfx-caret", "width": "14", "height": "14", "data-astro-cid-lxxh75qm": true })} </summary> <div class="dfx-acc-body" data-astro-cid-lxxh75qm> <div class="sx-grid sx-grid-3 mdx-slot-grid" data-astro-cid-lxxh75qm> ${messageSlots.map((slot) => {
      const rawVal = String(sanctionTemplates[type]?.[slot] ?? "");
      const isText = rawVal.startsWith("text:");
      const isEmbed = Boolean(rawVal) && !isText;
      const mode = isText ? "text" : isEmbed ? "embed" : "default";
      const textBody = isText ? rawVal.slice(5) : "";
      return renderTemplate`<div class="sx-field mdx-slot-card" data-mdx-slot data-astro-cid-lxxh75qm> <label${addAttribute(`mdx-${type}-${slot}-mode`, "for")} data-astro-cid-lxxh75qm>${slot === "dm" ? dt("DM to the member") : slot === "reply" ? dt("Reply in the channel") : dt("Sanctions log")}</label> <div class="mdx-mode-pills" role="radiogroup" data-astro-cid-lxxh75qm> <label class="mdx-mpill" data-astro-cid-lxxh75qm> <input type="radio"${addAttribute(`${type}__${slot}__mode`, "name")} value="default"${addAttribute(mode === "default", "checked")} data-mdx-mode data-astro-cid-lxxh75qm> <span data-astro-cid-lxxh75qm>${type === "default" ? dt("Default") : dt("Same")}</span> </label> <label class="mdx-mpill" data-astro-cid-lxxh75qm> <input type="radio"${addAttribute(`${type}__${slot}__mode`, "name")} value="text"${addAttribute(mode === "text", "checked")} data-mdx-mode data-astro-cid-lxxh75qm> <span data-astro-cid-lxxh75qm>${dt("Plain text")}</span> </label> <label class="mdx-mpill" data-astro-cid-lxxh75qm> <input type="radio"${addAttribute(`${type}__${slot}__mode`, "name")} value="embed"${addAttribute(mode === "embed", "checked")} data-mdx-mode data-astro-cid-lxxh75qm> <span data-astro-cid-lxxh75qm>${dt("Embed")}</span> </label> </div> <div class="mdx-slot-pane" data-mdx-pane="text"${addAttribute(mode !== "text", "hidden")} data-astro-cid-lxxh75qm> <textarea${addAttribute(`mdx-${type}-${slot}-text`, "id")}${addAttribute(`${type}__${slot}__text`, "name")} rows="3" maxlength="1500"${addAttribute(slot === "dm" ? dt("You were {case.action} in {server}. Reason: {case.reason}") : slot === "reply" ? dt("{user} was {case.action}. Reason: {case.reason}") : dt("Case #{case.number} \xB7 {user} {case.action} by {case.moderator} \xB7 {case.reason}"), "placeholder")} data-astro-cid-lxxh75qm>${textBody}</textarea> </div> <div class="mdx-slot-pane" data-mdx-pane="embed"${addAttribute(mode !== "embed", "hidden")} data-astro-cid-lxxh75qm> <select${addAttribute(`mdx-${type}-${slot}`, "id")}${addAttribute(`${type}__${slot}`, "name")}${addAttribute(`${type} ${slot}`, "aria-label")} data-astro-cid-lxxh75qm> <option value=""${addAttribute(!isEmbed, "selected")} data-astro-cid-lxxh75qm>${dt("Pick an Embed template\u2026")}</option> ${embedTemplateNames.map((name) => renderTemplate`<option${addAttribute(name, "value")}${addAttribute(isEmbed && name === rawVal, "selected")} data-astro-cid-lxxh75qm>${name}</option>`)} </select> </div> </div>`;
    })} </div> </div> </details>`;
  }), dt("Save changes"))} </div>`, selectedSection === "active" && renderTemplate`<div${addAttribute(["mdx-page", showSection("active")], "class:list")} data-astro-cid-lxxh75qm> ${renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Active sanctions"), value: activeSanctions.length, tone: "invites" },
    { label: dt("Ban"), value: activeSanctions.filter((c) => ["ban", "tempban", "hardban"].includes(c.type)).length, tone: "leaves" },
    { label: dt("Mute"), value: activeSanctions.filter((c) => ["mute", "tempmute"].includes(c.type)).length, tone: "voice" },
    { label: dt("Jail"), value: activeSanctions.filter((c) => c.type === "jail").length, tone: "messages" }
  ], "data-astro-cid-lxxh75qm": true })} <div class="mdx-head" data-astro-cid-lxxh75qm> <h2 data-astro-cid-lxxh75qm>${dt("Active sanctions")} <span class="mdx-count" data-astro-cid-lxxh75qm>${activeSanctions.length}</span></h2> </div> ${activeSanctions.length > 0 && renderTemplate`<div class="ag1-sanction-bar" data-ag1-sanction-bar data-astro-cid-lxxh75qm> <div class="ag1-stab-group" role="tablist" data-astro-cid-lxxh75qm> <button type="button" class="ag1-stab is-on" data-ag1-skind="all" data-astro-cid-lxxh75qm>${dt("All")} <b data-astro-cid-lxxh75qm>${activeSanctions.length}</b></button> <button type="button" class="ag1-stab" data-ag1-skind="ban" data-astro-cid-lxxh75qm>${dt("Ban")} <b data-astro-cid-lxxh75qm>${activeSanctions.filter((c) => ["ban", "tempban", "hardban"].includes(c.type)).length}</b></button> <button type="button" class="ag1-stab" data-ag1-skind="mute" data-astro-cid-lxxh75qm>${dt("Mute")} <b data-astro-cid-lxxh75qm>${activeSanctions.filter((c) => ["mute", "tempmute"].includes(c.type)).length}</b></button> <button type="button" class="ag1-stab" data-ag1-skind="jail" data-astro-cid-lxxh75qm>${dt("Jail")} <b data-astro-cid-lxxh75qm>${activeSanctions.filter((c) => c.type === "jail").length}</b></button> </div> <div class="ag1-sfilters" data-astro-cid-lxxh75qm> <label class="ag1-ssearch" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:magnifying-glass-bold", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}<input type="search"${addAttribute(dt("Search by name, ID or reason..."), "placeholder")} data-ag1-ssearch autocomplete="off" data-astro-cid-lxxh75qm></label> <select class="ag1-sdur" data-ag1-sdur${addAttribute(dt("Duration"), "aria-label")} data-astro-cid-lxxh75qm> <option value="all" data-astro-cid-lxxh75qm>${dt("Any duration")}</option> <option value="temp" data-astro-cid-lxxh75qm>${dt("Temporary")}</option> <option value="perm" data-astro-cid-lxxh75qm>${dt("Permanent")}</option> </select> </div> </div>`} ${activeSanctions.length === 0 ? renderTemplate`<p class="mdx-empty" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:shield-check-fill", "width": "18", "height": "18", "data-astro-cid-lxxh75qm": true })}${dt("Nothing is active right now.")}</p>` : renderTemplate`<div class="mdx-sanctions dgl-stagger" data-ag1-sanction-list data-astro-cid-lxxh75qm> ${activeSanctions.map((c) => {
    const left = c.expiresAt ? Math.min(1, Math.max(0, (new Date(c.expiresAt).getTime() - Date.now()) / Math.max(1, new Date(c.expiresAt).getTime() - new Date(c.createdAt).getTime()))) : null;
    const skind = ["ban", "tempban", "hardban"].includes(c.type) ? "ban" : ["mute", "tempmute"].includes(c.type) ? "mute" : c.type === "jail" ? "jail" : "other";
    const ssearch = `${c.caseNumber} ${c.type} ${c.userId} ${people[c.userId]?.name ?? ""} ${people[c.moderatorId]?.name ?? ""} ${c.reason ?? ""}`.toLowerCase();
    return renderTemplate`<div class="mdx-sanction"${addAttribute(`--c:${typeColor[c.type] ?? "#94a3b8"}`, "style")} data-ag1-scard${addAttribute(skind, "data-skind")}${addAttribute(c.expiresAt ? "temp" : "perm", "data-sdur")}${addAttribute(ssearch, "data-ssearch")} data-astro-cid-lxxh75qm> <div class="mdx-sanction-top" data-astro-cid-lxxh75qm> <span class="mdx-case-num" data-astro-cid-lxxh75qm>#${c.caseNumber}</span> <span class="mdx-pill" data-astro-cid-lxxh75qm>${c.type}</span> ${c.type === "hardban" ? renderTemplate`<span class="md-case-inactive" data-astro-cid-lxxh75qm>${dt("Only the owner can lift it")}</span>` : renderTemplate`<button type="button" class="btn btn-ghost btn-sm md-lift"${addAttribute(c.caseNumber, "data-lift")}${addAttribute(dt("Lift this sanction now?"), "data-confirm")}${addAttribute(dt("It could not be lifted."), "data-lift-error")} data-astro-cid-lxxh75qm>${dt("Lift")}</button>`} </div> <div class="mdx-person" data-astro-cid-lxxh75qm> ${people[c.userId] ? renderTemplate`<img${addAttribute(people[c.userId].avatar, "src")} alt="" width="36" height="36" loading="lazy" data-astro-cid-lxxh75qm>` : renderTemplate`<span class="mdx-av" aria-hidden="true" data-astro-cid-lxxh75qm></span>`} <span data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${people[c.userId]?.name ?? c.userId}</b><code data-astro-cid-lxxh75qm>${c.userId}</code></span> </div> ${c.reason && renderTemplate`<p class="mdx-reason" data-astro-cid-lxxh75qm>${c.reason}</p>`} <div class="mdx-sanction-foot" data-astro-cid-lxxh75qm> <span class="mdx-by" data-astro-cid-lxxh75qm>${dt("by")} ${people[c.moderatorId]?.name ?? c.moderatorId}</span> ${c.expiresAt ? renderTemplate`<time class="mdx-when"${addAttribute(c.expiresAt, "datetime")} data-local-time data-astro-cid-lxxh75qm>${c.expiresAt}</time>` : renderTemplate`<span class="mdx-when" data-astro-cid-lxxh75qm>${dt("No end")}</span>`} </div> ${left !== null && renderTemplate`<div class="mdx-left" role="img"${addAttribute(dt("Time left"), "aria-label")} data-astro-cid-lxxh75qm><i${addAttribute(`width:${Math.round(left * 100)}%`, "style")} data-astro-cid-lxxh75qm></i></div>`} </div>`;
  })} </div>`} </div>`, selectedSection === "stats" && renderTemplate`<div${addAttribute(["mdx-page", showSection("stats")], "class:list")} data-astro-cid-lxxh75qm> ${renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Cases"), value: modStats.total, tone: "invites" },
    { label: dt("By moderators"), value: modStats.total - modStats.automatic, tone: "joins" },
    { label: dt("By the bot (automatic)"), value: modStats.automatic, tone: "voice" }
  ], "data-astro-cid-lxxh75qm": true })} <div class="mdx-head" data-astro-cid-lxxh75qm> <h2 data-astro-cid-lxxh75qm>${dt("Moderator stats")} <span class="mdx-count" data-astro-cid-lxxh75qm>${dt("last 30 days")}</span></h2> </div> <div class="mdx-panel mdx-chart-panel" data-astro-cid-lxxh75qm> <div class="mdx-panel-title" data-astro-cid-lxxh75qm>${dt("Cases in the last 14 days")}</div> <div class="mdx-chart md-bars"${addAttribute(dt("Cases in the last 14 days"), "aria-label")} data-astro-cid-lxxh75qm> ${modStats.days.map((d, i) => {
    const top = Math.max(1, ...modStats.days.map((x) => x.count));
    return renderTemplate`<div${addAttribute(["md-bar", { "mdx-bar-top": d.count > 0 && d.count === top }], "class:list")}${addAttribute(`--i:${i}`, "style")}${addAttribute(`${d.label}: ${d.count}`, "title")} data-astro-cid-lxxh75qm> <em data-astro-cid-lxxh75qm>${d.count || ""}</em> <i${addAttribute(`height:${Math.max(4, d.count / top * 100)}%`, "style")} data-astro-cid-lxxh75qm></i> <span data-astro-cid-lxxh75qm>${d.label.slice(3)}</span> </div>`;
  })} </div> </div> <div class="mdx-cols" data-astro-cid-lxxh75qm> <div class="mdx-panel" data-astro-cid-lxxh75qm> <div class="mdx-panel-title" data-astro-cid-lxxh75qm>${dt("By kind")}</div> ${modStats.byType.length === 0 ? renderTemplate`<p class="mdx-empty-line" data-astro-cid-lxxh75qm>${dt("Nothing yet.")}</p>` : modStats.byType.map(([type, count], i) => renderTemplate`<div class="mdx-stat-row"${addAttribute(`--c:${typeColor[type] ?? "#94a3b8"};--i:${Math.min(i, 9)}`, "style")} data-astro-cid-lxxh75qm> <span class="mdx-pill" data-astro-cid-lxxh75qm>${type}</span> <span class="mdx-track" data-astro-cid-lxxh75qm><i${addAttribute(`width:${Math.round(count / Math.max(1, modStats.byType[0][1]) * 100)}%`, "style")} data-astro-cid-lxxh75qm></i></span> <b data-astro-cid-lxxh75qm>${count}</b> </div>`)} </div> <div class="mdx-panel" data-astro-cid-lxxh75qm> <div class="mdx-panel-title" data-astro-cid-lxxh75qm>${dt("Moderators")}</div> ${modStats.moderators.length === 0 ? renderTemplate`<p class="mdx-empty-line" data-astro-cid-lxxh75qm>${dt("Nothing yet.")}</p>` : modStats.moderators.map((m, i) => renderTemplate`<div class="mdx-stat-row"${addAttribute(`--c:var(--accent);--i:${Math.min(i, 9)}`, "style")} data-astro-cid-lxxh75qm> <span class="mdx-mod" data-astro-cid-lxxh75qm>${i < 3 ? renderTemplate`${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:medal-fill", "width": "18", "height": "18", "class": `mdx-medal mdx-medal-${i + 1}`, "data-astro-cid-lxxh75qm": true })}` : renderTemplate`<span class="mdx-rank" data-astro-cid-lxxh75qm>${i + 1}</span>`}${people[m.userId] ? renderTemplate`<img${addAttribute(people[m.userId].avatar, "src")} alt="" width="24" height="24" loading="lazy" data-astro-cid-lxxh75qm>` : null}<b data-astro-cid-lxxh75qm>${people[m.userId]?.name ?? m.userId}</b></span> <span class="mdx-track" data-astro-cid-lxxh75qm><i${addAttribute(`width:${Math.round(m.count / Math.max(1, modStats.moderators[0].count) * 100)}%`, "style")} data-astro-cid-lxxh75qm></i></span> <b data-astro-cid-lxxh75qm>${m.count}</b> </div>`)} </div> </div> </div>`, selectedSection === "cases" && renderTemplate`<div${addAttribute(["mdx-page", showSection("cases")], "class:list")} data-case-log data-astro-cid-lxxh75qm> ${renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Cases shown"), value: cases.length, tone: "invites" },
    { label: dt("Still active"), value: cases.filter((c) => c.active).length, tone: "joins" },
    { label: dt("With proof"), value: cases.filter((c) => (c.evidence ?? []).length > 0).length, tone: "reactions" }
  ], "data-astro-cid-lxxh75qm": true })} <div class="mdx-head" data-astro-cid-lxxh75qm><h2 data-astro-cid-lxxh75qm>${renderComponent($$result2, "Fragment", Fragment, {}, { "default": ($$result3) => renderTemplate`${unescapeHTML(caseFiltered ? dth('Cases found <span class="md-count">{a}</span>', { a: cases.length + (caseLog.older ? "+" : "") }) : dth('Recent cases <span class="md-count">{a}</span>', { a: cases.length + (caseLog.older ? "+" : "") }))}` })}</h2></div> ${caseMessage && renderTemplate`<div${addAttribute(["md-case-flash", { "md-case-flash-err": caseMessage.kind === "err" }], "class:list")}${addAttribute(caseMessage.kind === "err" ? "alert" : "status", "role")} data-astro-cid-lxxh75qm>${caseMessage.text}</div>`} ${cases.length === 0 && !caseFiltered && !caseLog.failed ? renderTemplate`<div class="md-case-empty" data-astro-cid-lxxh75qm> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:clipboard-text-fill", "width": "22", "height": "22", "data-astro-cid-lxxh75qm": true })} <div data-astro-cid-lxxh75qm> <p class="md-empty-note" data-astro-cid-lxxh75qm>${renderComponent($$result2, "Fragment", Fragment, {}, { "default": ($$result3) => renderTemplate`${unescapeHTML(dth("No cases yet. They show up here the moment a mod uses <code>{p}ban</code>, <code>{p}kick</code>, <code>{p}mute</code> or <code>{p}warn</code>.", { p: prefix }))}` })}</p> <p class="md-case-empty-more" data-astro-cid-lxxh75qm>${dt("Each case gets a number. Here you can search them, fix the reason of one or delete one that was a mistake; the change is written to the sanctions log.")}</p> </div> </div>` : renderTemplate`${renderComponent($$result2, "Fragment", Fragment, { "data-astro-cid-lxxh75qm": true }, { "default": ($$result3) => renderTemplate`<form method="GET" class="md-case-tools" data-case-tools data-no-dirty role="search" data-astro-cid-lxxh75qm> <input type="hidden" name="section" value="cases" data-astro-cid-lxxh75qm> ${caseLog.type && renderTemplate`<input type="hidden" name="type"${addAttribute(caseLog.type, "value")} data-astro-cid-lxxh75qm>`} ${casesLimit !== 25 && renderTemplate`<input type="hidden" name="cases"${addAttribute(casesLimit, "value")} data-astro-cid-lxxh75qm>`} <div class="md-case-search-row" data-astro-cid-lxxh75qm> <div class="sx-field md-case-search-field" data-astro-cid-lxxh75qm> <input type="search" name="q"${addAttribute(caseLog.q, "value")} maxlength="100" class="md-case-search"${addAttribute(dt("Search by member, moderator, reason or case number"), "placeholder")}${addAttribute(dt("Search cases"), "aria-label")} autocomplete="off" data-case-search data-dash-hold data-astro-cid-lxxh75qm> </div> <button type="submit" class="btn btn-ghost btn-sm" data-astro-cid-lxxh75qm>${renderComponent($$result3, "Icon", $$Icon, { "name": "ph:magnifying-glass-bold", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Search")}</button> </div> <p class="md-case-hint" data-case-hint hidden data-astro-cid-lxxh75qm>${dt("Only the cases on this page are filtered as you type. Press Enter to search every case.")}</p> <div class="ag1-case-bar" data-astro-cid-lxxh75qm> <nav class="md-case-types"${addAttribute(dt("Kind of case"), "aria-label")} data-astro-cid-lxxh75qm> <a${addAttribute(caseLogHref({ q: caseLog.q, size: casesLimit }), "href")}${addAttribute(["md-case-pill", { on: !caseLog.filter }], "class:list")}${addAttribute(!caseLog.filter ? "page" : void 0, "aria-current")} data-case-pill data-astro-cid-lxxh75qm>${dt("All")}</a> ${Object.keys(CASE_FILTERS).map((key) => renderTemplate`<a${addAttribute(caseLogHref({ type: key, q: caseLog.q, size: casesLimit }), "href")}${addAttribute(["md-case-pill", { on: caseLog.filter === key }], "class:list")}${addAttribute(caseLog.filter === key ? "page" : void 0, "aria-current")}${addAttribute(`--c:${typeColor[key] ?? "#94a3b8"}`, "style")}${addAttribute(CASE_FILTERS[key].join(", "), "title")} data-case-pill data-astro-cid-lxxh75qm>${key}</a>`)} </nav> <div class="ag1-cstate-group" data-ag1-cstate-group role="group"${addAttribute(dt("Filter status"), "aria-label")} data-astro-cid-lxxh75qm> <button type="button" class="ag1-cstate is-on" data-ag1-cstate="all" data-astro-cid-lxxh75qm>${dt("All")}</button> <button type="button" class="ag1-cstate" data-ag1-cstate="active" data-astro-cid-lxxh75qm>${dt("Active")}</button> <button type="button" class="ag1-cstate" data-ag1-cstate="closed" data-astro-cid-lxxh75qm>${dt("Closed")}</button> <button type="button" class="ag1-cstate" data-ag1-cstate="proof" data-astro-cid-lxxh75qm>${dt("With proof")}</button> </div> ${cases.length > 0 && renderTemplate`<button type="button" class="btn btn-ghost btn-sm ag1-mass-toggle" data-ag1-mass-toggle data-astro-cid-lxxh75qm> ${renderComponent($$result3, "Icon", $$Icon, { "name": "ph:list-checks-bold", "width": "13", "height": "13", "data-astro-cid-lxxh75qm": true })}${dt("Mass select")} </button>`} </div> ${caseLog.type && caseLog.type !== caseLog.filter && renderTemplate`<p class="md-case-hint" data-astro-cid-lxxh75qm>${dt("Only {a} cases.", { a: caseLog.type })}</p>`} </form> ${cases.length > 0 && renderTemplate`<form method="POST" class="ag1-mass-bar" data-ag1-mass-bar data-no-dirty hidden data-astro-cid-lxxh75qm> <input type="hidden" name="action" value="case_bulk_delete" data-astro-cid-lxxh75qm> <input type="hidden" name="cases" value="" data-ag1-mass-input data-astro-cid-lxxh75qm> <span class="ag1-mass-count" data-astro-cid-lxxh75qm><b data-ag1-mass-n data-astro-cid-lxxh75qm>0</b> ${dt("selected")}</span> <button type="button" class="btn btn-ghost btn-sm" data-ag1-mass-all data-astro-cid-lxxh75qm>${dt("Select visible")}</button> <button type="submit" class="btn btn-danger btn-sm" data-ag1-mass-del disabled${addAttribute(dt("Delete all selected cases? This cannot be undone."), "data-confirm")} data-astro-cid-lxxh75qm>${renderComponent($$result3, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Delete selected")}</button> <button type="button" class="btn btn-ghost btn-sm" data-ag1-mass-cancel data-astro-cid-lxxh75qm>${dt("Cancel")}</button> </form>`}${caseLog.failed && renderTemplate`<p class="md-case-flash md-case-flash-err" role="alert" data-astro-cid-lxxh75qm>${dt("The cases could not be read. Try again in a moment.")}</p>`}${cases.length > 0 && renderTemplate`<div class="md-case-list" data-case-list data-astro-cid-lxxh75qm> ${cases.map((c) => renderTemplate`<div class="md-case-row"${addAttribute(c.type, "data-type")}${addAttribute(c.caseNumber, "data-case")}${addAttribute(c.active ? "1" : "0", "data-active")}${addAttribute((c.evidence ?? []).length > 0 ? "1" : "0", "data-proof")}${addAttribute(c.reason ?? "", "data-reason")}${addAttribute(`${c.caseNumber} #${c.caseNumber} ${c.type} ${c.userId} ${c.moderatorId} ${people[c.userId]?.name ?? ""} ${people[c.moderatorId]?.name ?? ""} ${c.reason ?? ""}`.toLowerCase(), "data-search")} data-astro-cid-lxxh75qm> <input type="checkbox" class="ag1-mass-cb"${addAttribute(c.caseNumber, "value")} data-ag1-mass-cb${addAttribute(`Case #${c.caseNumber}`, "aria-label")} hidden data-astro-cid-lxxh75qm> <span${addAttribute(["ag1-case-dot", { "is-active": c.active }], "class:list")}${addAttribute(c.active ? dt("Active") : dt("Closed"), "title")} aria-hidden="true" data-astro-cid-lxxh75qm></span> <span class="md-case-num" data-astro-cid-lxxh75qm>#${c.caseNumber}</span> <span class="md-case-type"${addAttribute(`--c:${typeColor[c.type] ?? "#94a3b8"}`, "style")} data-astro-cid-lxxh75qm>${c.type}</span> <span class="md-case-person" data-astro-cid-lxxh75qm> ${people[c.userId] ? renderTemplate`<img${addAttribute(people[c.userId].avatar, "src")} alt="" width="20" height="20" loading="lazy" decoding="async" data-astro-cid-lxxh75qm>` : null} <span data-astro-cid-lxxh75qm><b data-astro-cid-lxxh75qm>${people[c.userId]?.name ?? c.userId}</b><code data-astro-cid-lxxh75qm>${c.userId}</code></span> </span> <span class="md-case-by" data-astro-cid-lxxh75qm>${dt("by")} ${people[c.moderatorId]?.name ?? c.moderatorId}</span> <time class="md-case-when"${addAttribute(c.createdAt, "datetime")} data-local-time data-astro-cid-lxxh75qm>${c.createdAt}</time> ${c.reason && renderTemplate`<span class="md-case-reason" data-astro-cid-lxxh75qm>${c.reason}</span>`} ${((c.evidence ?? []).length > 0 || !c.active) && renderTemplate`<div class="md-case-foot" data-astro-cid-lxxh75qm> ${(c.evidence ?? []).length > 0 && renderTemplate`<span class="md-case-evidence" data-astro-cid-lxxh75qm>${dt("Proof")}: ${(c.evidence ?? []).map((url, i) => renderTemplate`<a${addAttribute(url, "href")} target="_blank" rel="noopener noreferrer" data-astro-cid-lxxh75qm>${i + 1}</a>`)}</span>`} ${!c.active && renderTemplate`<span class="md-case-inactive" data-astro-cid-lxxh75qm>${dt("expired")}</span>`} </div>`}  <a${addAttribute(["md-case-edit", { on: editCase === c.caseNumber }], "class:list")}${addAttribute(caseLogHref({ type: caseLog.type, q: caseLog.q, size: casesLimit, before: caseLog.before, edit: c.caseNumber }), "href")}${addAttribute(c.caseNumber, "data-case-edit")}${addAttribute(editCase === c.caseNumber ? "true" : "false", "aria-expanded")} data-astro-cid-lxxh75qm>${renderComponent($$result3, "Icon", $$Icon, { "name": "ph:pencil-simple-fill", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Edit")}</a> ${editCase === c.caseNumber && renderTemplate`<form method="POST" class="md-case-form" data-no-dirty data-dash-hold data-case-form data-astro-cid-lxxh75qm> <input type="hidden" name="case"${addAttribute(c.caseNumber, "value")} data-astro-cid-lxxh75qm> <label class="sx-field" data-astro-cid-lxxh75qm><span class="sx-label" data-astro-cid-lxxh75qm>${dt("Reason of case #{a}", { a: c.caseNumber })}</span> <textarea name="reason" class="dgl-autogrow" rows="2" data-count maxlength="1000" required${addAttribute(dt("Why this sanction was given"), "placeholder")} data-astro-cid-lxxh75qm>${c.reason ?? ""}</textarea> </label> <div class="md-case-form-actions" data-astro-cid-lxxh75qm> <button type="submit" name="action" value="case_edit" class="btn btn-accent btn-sm" data-astro-cid-lxxh75qm>${dt("Save reason")}</button> <button type="submit" name="action" value="case_delete" class="btn btn-ghost btn-sm md-case-delete" formnovalidate${addAttribute(dt("Delete case #{a}? It disappears from the history of the member, and a deleted warning stops counting for warn escalation. The sanction itself is not lifted.", { a: c.caseNumber }), "data-confirm")} data-astro-cid-lxxh75qm>${renderComponent($$result3, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Delete case")}</button> <a class="btn btn-ghost btn-sm"${addAttribute(caseLogHref({ type: caseLog.type, q: caseLog.q, size: casesLimit, before: caseLog.before }), "href")} data-case-edit-close data-astro-cid-lxxh75qm>${dt("Cancel")}</a> </div> </form>`} </div>`)} </div>`}${cases.length > 0 && renderTemplate`<template data-case-form-template data-astro-cid-lxxh75qm> <form method="POST" class="md-case-form" data-no-dirty data-dash-hold data-case-form data-astro-cid-lxxh75qm> <input type="hidden" name="case" value="" data-astro-cid-lxxh75qm> <label class="sx-field" data-astro-cid-lxxh75qm><span class="sx-label"${addAttribute(dt("Reason of case #{a}", { a: "{n}" }), "data-case-label")} data-astro-cid-lxxh75qm></span> <textarea name="reason" class="dgl-autogrow" rows="2" data-count maxlength="1000" required${addAttribute(dt("Why this sanction was given"), "placeholder")} data-astro-cid-lxxh75qm></textarea> </label> <div class="md-case-form-actions" data-astro-cid-lxxh75qm> <button type="submit" name="action" value="case_edit" class="btn btn-accent btn-sm" data-astro-cid-lxxh75qm>${dt("Save reason")}</button> <button type="submit" name="action" value="case_delete" class="btn btn-ghost btn-sm md-case-delete" formnovalidate${addAttribute(dt("Delete case #{a}? It disappears from the history of the member, and a deleted warning stops counting for warn escalation. The sanction itself is not lifted.", { a: "{n}" }), "data-case-confirm")} data-astro-cid-lxxh75qm>${renderComponent($$result3, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Delete case")}</button> <button type="button" class="btn btn-ghost btn-sm" data-case-edit-close data-astro-cid-lxxh75qm>${dt("Cancel")}</button> </div> </form> </template>`}<p class="md-case-none" data-case-none${addAttribute(cases.length > 0 || caseLog.failed, "hidden")} data-astro-cid-lxxh75qm>${dt("No case matches that.")}${caseFiltered && renderTemplate`${renderComponent($$result3, "Fragment", Fragment, { "data-astro-cid-lxxh75qm": true }, { "default": ($$result4) => renderTemplate` <a${addAttribute(caseLogHref({ size: casesLimit }), "href")} data-astro-cid-lxxh75qm>${dt("Show every case")}</a>` })}`}</p> ${(caseLog.before || caseLog.older) && renderTemplate`<div class="md-case-pager" data-astro-cid-lxxh75qm> ${caseLog.before && renderTemplate`<a class="btn btn-ghost btn-sm"${addAttribute(caseLogHref({ type: caseLog.type, q: caseLog.q, size: casesLimit }), "href")} data-astro-cid-lxxh75qm>${renderComponent($$result3, "Icon", $$Icon, { "name": "ph:arrow-left-bold", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}${dt("Newest cases")}</a>`} ${caseLog.older && casesLimit < 100 && renderTemplate`<a class="btn btn-ghost btn-sm"${addAttribute(caseLogHref({ type: caseLog.type, q: caseLog.q, size: nextCasesLimit, before: caseLog.before }), "href")} data-astro-cid-lxxh75qm>${dt("Show more cases")}</a>`} ${caseLog.older && lastCaseNumber && renderTemplate`<a class="btn btn-ghost btn-sm"${addAttribute(caseLogHref({ type: caseLog.type, q: caseLog.q, size: casesLimit, before: lastCaseNumber }), "href")} data-astro-cid-lxxh75qm>${dt("Older cases")}${renderComponent($$result3, "Icon", $$Icon, { "name": "ph:arrow-right-bold", "width": "12", "height": "12", "data-astro-cid-lxxh75qm": true })}</a>`} </div>`}` })}`} </div>`) })} `;
}, "/home/runner/work/petto-web/petto-web/src/components/DashModeration.astro", void 0);

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$Moderation = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Moderation;
  const { id } = Astro2.params;
  const section = Astro2.url.searchParams.get("section") ?? "protection";
  const botToken = getEnv(Astro2, "DISCORD_TOKEN");
  const apiUrl = getEnv(Astro2, "PETTO_BOT_API_URL");
  const apiKey = getEnv(Astro2, "PETTO_BOT_API_SECRET");
  const auth = await getGuildSession(Astro2, id);
  if ("redirect" in auth) return Astro2.redirect(auth.redirect);
  const { session } = auth;
  if (!botToken || !apiUrl || !apiKey) return Astro2.redirect("/dash/manage?error=server_not_configured");
  const apiHeaders = {
    apikey: apiKey,
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json"
  };
  let saved = false;
  let badInvites = [];
  let tooManyInvites = false;
  const MAX_ALLOWED_INVITES = 50;
  let caseMessage = null;
  if (Astro2.request.method === "POST") {
    const form = await Astro2.request.formData();
    const action = String(form.get("action") ?? "config");
    if (action === "case_edit" || action === "case_delete") {
      const dashLang = getDashLang(Astro2);
      const dt = makeT(dashLang);
      const number = Math.trunc(Number(form.get("case") ?? 0));
      const result = action === "case_edit" ? await callPettoCases(Astro2, id, session.userId, "edit", { case: number, reason: String(form.get("reason") ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 1e3) }, dashLang) : await callPettoCases(Astro2, id, session.userId, "delete", { case: number }, dashLang);
      caseMessage = { kind: result.ok ? "ok" : "err", number, text: result.message || (result.ok ? dt("Saved.") : dt("Petto did not answer. Try again in a moment.")) };
    } else if (action === "case_bulk_delete") {
      const dashLang = getDashLang(Astro2);
      const dt = makeT(dashLang);
      const nums = [...new Set(String(form.get("cases") ?? "").split(",").map((v) => Math.trunc(Number(v))).filter((n2) => n2 > 0))].slice(0, 25);
      if (!nums.length) {
        caseMessage = { kind: "err", number: 0, text: dt("Nothing changed.") };
      } else {
        let okCount = 0;
        let failCount = 0;
        for (const num of nums) {
          const res = await callPettoCases(Astro2, id, session.userId, "delete", { case: num }, dashLang).catch(() => ({ ok: false, message: "" }));
          if (res.ok) okCount += 1;
          else failCount += 1;
        }
        caseMessage = {
          kind: failCount === 0 && okCount > 0 ? "ok" : "err",
          number: 0,
          text: okCount > 0 ? dt("Deleted {n} case(s).", { n: okCount }) + (failCount ? ` (${failCount} failed)` : "") : dt("Petto did not answer. Try again in a moment.")
        };
      }
    }
    if (action === "config") {
      const bannedWords = String(form.get("banned_words") ?? "").split(",").map((w) => w.trim()).filter(Boolean);
      const immuneRoleIds = form.getAll("immune_role_ids").map(String).filter((v) => /^\d{15,25}$/.test(v)).slice(0, 250);
      const allowedInvites = /* @__PURE__ */ new Set();
      for (const raw of String(form.get("allowed_invite_codes") ?? "").split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean)) {
        const code = raw.replace(/^(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord(?:app)?\.com\/invite)\//i, "").replace(/[?#].*$/, "").replace(/\/+$/, "").toLowerCase();
        if (!/^[a-z0-9-]{2,32}$/.test(code)) {
          if (badInvites.length < 5) badInvites.push(raw.slice(0, 40));
          continue;
        }
        if (allowedInvites.size >= MAX_ALLOWED_INVITES) {
          tooManyInvites = true;
          continue;
        }
        allowedInvites.add(code);
      }
      let parsedReasons = [];
      try {
        const raw = JSON.parse(String(form.get("ag1_predefined_reasons") ?? "[]"));
        if (Array.isArray(raw)) {
          const seen = /* @__PURE__ */ new Set();
          for (const item of raw) {
            const alias = String(item?.alias ?? "").trim().toLowerCase().replace(/\s+/g, "-").slice(0, 24);
            const text = String(item?.text ?? "").replace(/\r\n?/g, " ").trim().slice(0, 300);
            if (!alias || !text || seen.has(alias)) continue;
            seen.add(alias);
            parsedReasons.push({ alias, text });
            if (parsedReasons.length >= 25) break;
          }
        }
      } catch {
      }
      const ag1ExtrasPayload = {
        hideModInDm: form.get("ag1_hide_mod_dm") === "on",
        hideModInReply: form.get("ag1_hide_mod_reply") === "on",
        confirmRecentMinutes: Math.min(60, Math.max(0, Math.floor(Number(form.get("ag1_confirm_recent_minutes") ?? 0) || 0))),
        cmdLimitMax: Math.min(50, Math.max(0, Math.floor(Number(form.get("ag1_cmd_limit_max") ?? 0) || 0))),
        cmdLimitWindow: Math.min(3600, Math.max(10, Math.floor(Number(form.get("ag1_cmd_limit_window") ?? 60) || 60))),
        predefinedReasons: parsedReasons
      };
      const [amSaveRes] = await Promise.all([
        fetch(`${apiUrl}/rest/v1/automod_config?on_conflict=guild_id`, {
          method: "POST",
          headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            guild_id: id,
            word_filter_enabled: form.get("word_filter_enabled") === "on",
            word_filter_action: String(form.get("word_filter_action") ?? "warn"),
            banned_words: bannedWords,
            anti_spam_enabled: form.get("anti_spam_enabled") === "on",
            max_mentions: automodNumber("max_mentions", form.get("max_mentions")),
            anti_raid_enabled: form.get("anti_raid_enabled") === "on",
            raid_join_threshold: automodNumber("raid_join_threshold", form.get("raid_join_threshold")),
            raid_window_seconds: automodNumber("raid_window_seconds", form.get("raid_window_seconds")),
            raid_action: String(form.get("raid_action") ?? "alert"),
            anti_alt_enabled: form.get("anti_alt_enabled") === "on",
            anti_alt_min_age_days: automodNumber("anti_alt_min_age_days", form.get("anti_alt_min_age_days")),
            anti_alt_action: String(form.get("anti_alt_action") ?? "kick"),
            immune_role_ids: immuneRoleIds,
            allowed_invite_codes: [...allowedInvites],
            repeat_threshold: automodNumber("repeat_threshold", form.get("repeat_threshold")),
            repeat_window_seconds: automodNumber("repeat_window_seconds", form.get("repeat_window_seconds")),
            caps_percent: automodNumber("caps_percent", form.get("caps_percent")),
            caps_min_length: automodNumber("caps_min_length", form.get("caps_min_length")),
            max_message_length: automodNumber("max_message_length", form.get("max_message_length")),
            max_lines: automodNumber("max_lines", form.get("max_lines")),
            exempt_channel_ids: form.getAll("exempt_channel_ids").map(String).filter((v) => /^\d{15,25}$/.test(v)).slice(0, 50),
            spam_repeat: form.get("spam_repeat") === "on",
            spam_mentions: form.get("spam_mentions") === "on",
            spam_invites: form.get("spam_invites") === "on",
            spam_caps: form.get("spam_caps") === "on",
            strike_limit: automodNumber("strike_limit", form.get("strike_limit")),
            strike_window_minutes: automodNumber("strike_window_minutes", form.get("strike_window_minutes")),
            strike_mute_minutes: automodNumber("strike_mute_minutes", form.get("strike_mute_minutes")),
            updated_at: (/* @__PURE__ */ new Date()).toISOString()
          })
        }).catch(() => null),
        fetch(`${apiUrl}/rest/v1/sticky_roles_config?on_conflict=guild_id`, {
          method: "POST",
          headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ guild_id: id, enabled: form.get("sticky_roles_enabled") === "on" })
        }).catch(() => null),
        fetch(`${apiUrl}/rest/v1/global_stats?on_conflict=id`, {
          method: "POST",
          headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ id: `ag1_mod_extras:${id}`, data: ag1ExtrasPayload, updated_at: (/* @__PURE__ */ new Date()).toISOString() })
        }).catch(() => null)
      ]);
      saved = Boolean(amSaveRes?.ok);
    } else if (action === "save_sanction_messages") {
      const types = ["default", "ban", "tempban", "softban", "unban", "kick", "mute", "tempmute", "unmute", "warn", "jail", "unjail"];
      const pick = (type, slot) => {
        const mode = String(form.get(`${type}__${slot}__mode`) ?? "");
        if (mode === "text") {
          const body = String(form.get(`${type}__${slot}__text`) ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 1500);
          return body ? `text:${body}` : null;
        }
        if (mode === "default") return null;
        return String(form.get(`${type}__${slot}`) ?? "").trim().slice(0, 40) || null;
      };
      const rows = types.map((type) => ({ guild_id: id, type, dm_template: pick(type, "dm"), reply_template: pick(type, "reply"), log_template: pick(type, "log") }));
      const filled = rows.filter((row) => row.dm_template || row.reply_template || row.log_template);
      const empty = rows.filter((row) => !filled.includes(row));
      if (filled.length) {
        await fetch(`${apiUrl}/rest/v1/sanction_templates?on_conflict=guild_id,type`, { method: "POST", headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(filled) });
      }
      if (empty.length) {
        await fetch(`${apiUrl}/rest/v1/sanction_templates?guild_id=eq.${id}&type=in.(${empty.map((row) => row.type).join(",")})`, { method: "DELETE", headers: apiHeaders });
      }
      saved = true;
    } else if (action === "add_silent_channel") {
      const channelId = String(form.get("channel_id") ?? "").trim();
      const silentAction = String(form.get("silent_action") ?? "warn");
      if (channelId) {
        await fetch(`${apiUrl}/rest/v1/automod_silent_channels?on_conflict=guild_id,channel_id`, {
          method: "POST",
          headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ guild_id: id, channel_id: channelId, action: silentAction })
        });
        saved = true;
      }
    } else if (action === "delete_silent_channel") {
      const channelId = encodeURIComponent(String(form.get("channel_id") ?? ""));
      await fetch(`${apiUrl}/rest/v1/automod_silent_channels?guild_id=eq.${id}&channel_id=eq.${channelId}`, { method: "DELETE", headers: apiHeaders });
      saved = true;
    } else if (action === "add_escalation") {
      const warnCount = Math.max(1, Number(form.get("warn_count") ?? 0) || 0);
      const escAction = String(form.get("esc_action") ?? "mute");
      const durationMinutes = Number(form.get("duration_minutes") ?? 0) || 0;
      if (warnCount > 0) {
        await fetch(`${apiUrl}/rest/v1/warn_escalation_rules?on_conflict=guild_id,warn_count`, {
          method: "POST",
          headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            guild_id: id,
            warn_count: warnCount,
            action: escAction,
            duration_ms: durationMinutes > 0 ? durationMinutes * 6e4 : null
          })
        });
        saved = true;
      }
    } else if (action === "delete_escalation") {
      const warnCount = Number(form.get("warn_count") ?? 0) || 0;
      await fetch(`${apiUrl}/rest/v1/warn_escalation_rules?guild_id=eq.${id}&warn_count=eq.${warnCount}`, { method: "DELETE", headers: apiHeaders });
      saved = true;
    }
  }
  const casesLimit = Math.min(100, [25, 50, 100, 200].includes(Number(Astro2.url.searchParams.get("cases"))) ? Number(Astro2.url.searchParams.get("cases")) : 25);
  const caseTypeParam = String(Astro2.url.searchParams.get("type") ?? "").trim().toLowerCase();
  const caseType = caseTypesFor(caseTypeParam) ? caseTypeParam : "";
  const caseQuery = String(Astro2.url.searchParams.get("q") ?? "").replace(/\s+/g, " ").trim().slice(0, 100);
  const caseBefore = Math.max(0, Math.trunc(Number(Astro2.url.searchParams.get("before") ?? 0)) || 0) || null;
  const caseEdit = Math.max(0, Math.trunc(Number(Astro2.url.searchParams.get("edit") ?? 0)) || 0) || null;
  const caseSearch = readCaseSearch(caseQuery);
  const casePeopleIds = section === "cases" && caseSearch.kind === "text" ? [.../* @__PURE__ */ new Set([...findKnownUsers(caseSearch.text), ...(await Promise.race([
    callPettoMemberSearch(Astro2, id, session.userId, caseSearch.text).catch(() => []),
    new Promise((resolve) => setTimeout(() => resolve([]), 3500))
  ])).map((member) => member.id)])] : [];
  const caseFilters = caseLogFilters({ type: caseType, search: caseSearch, before: caseBefore, peopleIds: casePeopleIds });
  const MODERATION_SECTIONS = ["protection", "silent-channels", "warn-escalation", "sanction-messages", "cases", "active", "stats"];
  const shown = MODERATION_SECTIONS.includes(section) ? section : "protection";
  const needs = (...sections) => sections.includes(shown);
  const when = (sections, load) => () => needs(...sections) ? load() : Promise.resolve(null);
  const [guildInfo, automodRes, antinukeRes, casesRes, silentRes, escalationRes, rolesRes, channelsRes, stickyRolesRes, sanctionTemplatesRes, embedTemplatesRes, activeRes, statsRes, ag1ExtrasRes] = await runBatched([
    () => getGuildInfo(id, botToken),
    when(["protection"], () => fetch(`${apiUrl}/rest/v1/automod_config?guild_id=eq.${id}&select=*`, { headers: apiHeaders })),
    when(["protection"], () => fetch(`${apiUrl}/rest/v1/antinuke_config?guild_id=eq.${id}&select=*`, { headers: apiHeaders })),
    when(["cases"], () => fetch(`${apiUrl}/rest/v1/mod_actions?guild_id=eq.${id}&select=case_number,type,user_id,moderator_id,reason,active,created_at,evidence${caseFilters ? `&${caseFilters}` : ""}&order=case_number.desc&limit=${casesLimit + 1}`, { headers: apiHeaders })),
    when(["silent-channels"], () => fetch(`${apiUrl}/rest/v1/automod_silent_channels?guild_id=eq.${id}&select=channel_id,action`, { headers: apiHeaders })),
    when(["warn-escalation"], () => fetch(`${apiUrl}/rest/v1/warn_escalation_rules?guild_id=eq.${id}&select=warn_count,action,duration_ms&order=warn_count.asc`, { headers: apiHeaders })),
    when(["protection"], () => getGuildList(Astro2, id, botToken, "roles")),
    when(["protection", "silent-channels"], () => getGuildList(Astro2, id, botToken, "channels")),
    when(["protection"], () => fetch(`${apiUrl}/rest/v1/sticky_roles_config?guild_id=eq.${id}&select=enabled`, { headers: apiHeaders })),
    when(["sanction-messages"], () => fetch(`${apiUrl}/rest/v1/sanction_templates?guild_id=eq.${id}&select=type,dm_template,reply_template,log_template`, { headers: apiHeaders })),
    when(["sanction-messages"], () => fetch(`${apiUrl}/rest/v1/embed_templates?guild_id=eq.${id}&select=name&order=name.asc`, { headers: apiHeaders })),
    when(["active"], () => fetch(`${apiUrl}/rest/v1/mod_actions?guild_id=eq.${id}&active=eq.true&type=in.(ban,tempban,hardban,mute,tempmute,jail)&select=case_number,type,user_id,moderator_id,reason,created_at,expires_at&order=created_at.desc&limit=100`, { headers: apiHeaders })),
    when(["stats"], () => fetch(`${apiUrl}/rest/v1/mod_actions?guild_id=eq.${id}&created_at=gte.${new Date(Date.now() - 30 * 864e5).toISOString()}&select=type,source,moderator_id,created_at&order=created_at.desc&limit=10000`, { headers: apiHeaders })),
    when(["protection"], () => fetch(`${apiUrl}/rest/v1/global_stats?id=eq.ag1_mod_extras:${id}&select=data`, { headers: apiHeaders }))
  ], 6);
  if (!guildInfo) return Astro2.redirect("/dash/manage?error=bot_not_in_guild");
  const automodRows = automodRes?.ok ? await automodRes.json() : [];
  const a = automodRows[0] ?? {};
  const automod = {
    wordFilterEnabled: a.word_filter_enabled ?? false,
    wordFilterAction: a.word_filter_action ?? "warn",
    bannedWords: a.banned_words ?? [],
    antiSpamEnabled: a.anti_spam_enabled ?? false,
    maxMentions: a.max_mentions ?? 5,
    antiRaidEnabled: a.anti_raid_enabled ?? false,
    raidJoinThreshold: a.raid_join_threshold ?? 6,
    raidWindowSeconds: a.raid_window_seconds ?? 10,
    raidAction: a.raid_action ?? "alert",
    antiAltEnabled: a.anti_alt_enabled ?? false,
    antiAltMinAgeDays: a.anti_alt_min_age_days ?? 7,
    antiAltAction: a.anti_alt_action ?? "kick",
    immuneRoleIds: a.immune_role_ids ?? [],
    repeatThreshold: a.repeat_threshold ?? 3,
    repeatWindow: a.repeat_window_seconds ?? 10,
    capsPercent: a.caps_percent ?? 70,
    capsMinLength: a.caps_min_length ?? 12,
    maxMessageLength: a.max_message_length ?? 0,
    maxLines: a.max_lines ?? 0,
    exemptChannelIds: a.exempt_channel_ids ?? [],
    allowedInviteCodes: a.allowed_invite_codes ?? [],
    spamRepeat: a.spam_repeat ?? true,
    spamMentions: a.spam_mentions ?? true,
    spamInvites: a.spam_invites ?? true,
    spamCaps: a.spam_caps ?? true,
    strikeLimit: a.strike_limit ?? 0,
    strikeWindow: a.strike_window_minutes ?? 10,
    strikeMute: a.strike_mute_minutes ?? 10
  };
  const antinukeRows = antinukeRes?.ok ? await antinukeRes.json() : [];
  const n = antinukeRows[0] ?? {};
  const antinuke = {
    enabled: n.enabled ?? false,
    actionThreshold: n.action_threshold ?? 5,
    windowSeconds: n.window_seconds ?? 10,
    whitelistIds: (n.whitelist_ids ?? []).join(", ")
  };
  const stickyRolesRows = stickyRolesRes?.ok ? await stickyRolesRes.json() : [];
  const stickyRolesEnabled = stickyRolesRows[0]?.enabled ?? false;
  const rawCasePage = casesRes?.ok ? await casesRes.json() : [];
  const olderCases = rawCasePage.length > casesLimit;
  const rawCases = rawCasePage.slice(0, casesLimit);
  const casesFailed = Boolean(casesRes && !casesRes.ok);
  const cases = rawCases.map((c) => ({
    caseNumber: c.case_number,
    type: c.type,
    userId: c.user_id,
    moderatorId: c.moderator_id,
    reason: c.reason,
    active: c.active,
    createdAt: c.created_at,
    evidence: c.evidence ?? []
  }));
  const rawActive = activeRes?.ok ? await activeRes.json() : [];
  const activeSanctions = rawActive.map((c) => ({ caseNumber: c.case_number, type: c.type, userId: c.user_id, moderatorId: c.moderator_id, reason: c.reason, createdAt: c.created_at, expiresAt: c.expires_at }));
  const rawStats = statsRes?.ok ? await statsRes.json() : [];
  const moderatorTotals = /* @__PURE__ */ new Map();
  const typeTotals = {};
  const dayTotals = {};
  let automaticTotal = 0;
  for (const row of rawStats) {
    typeTotals[row.type] = (typeTotals[row.type] ?? 0) + 1;
    const day = botDay(row.created_at);
    dayTotals[day] = (dayTotals[day] ?? 0) + 1;
    if (row.source && row.source !== "moderator") {
      automaticTotal += 1;
      continue;
    }
    moderatorTotals.set(row.moderator_id, (moderatorTotals.get(row.moderator_id) ?? 0) + 1);
  }
  const modStats = {
    total: rawStats.length,
    automatic: automaticTotal,
    byType: Object.entries(typeTotals).sort((x, y) => y[1] - x[1]),
    moderators: [...moderatorTotals.entries()].sort((x, y) => y[1] - x[1]).slice(0, 10).map(([userId, count]) => ({ userId, count })),
    days: rangeDays(/* @__PURE__ */ new Date(), 14).map((d) => ({ label: d.slice(5), count: dayTotals[d] ?? 0 }))
  };
  const caseUserIds = [...new Set([...cases, ...activeSanctions, ...modStats.moderators.map((m) => ({ userId: m.userId, moderatorId: m.userId }))].flatMap((c) => [c.userId, c.moderatorId]).filter((value) => /^\d{15,25}$/.test(value)))];
  const peopleMap = caseUserIds.length ? await describeTeam(botToken, caseUserIds.slice(0, 120)) : /* @__PURE__ */ new Map();
  const people = Object.fromEntries([...peopleMap].map(([userId, person]) => [userId, { name: person.displayName, avatar: person.avatarUrl.replace(/\?size=128$/, "?size=32") }]));
  const allRoles = rolesRes?.ok ? await rolesRes.json() : [];
  const roles = allRoles.filter((r) => r.name !== "@everyone").sort((a2, b) => b.position - a2.position).map((r) => ({ id: r.id, name: r.name }));
  const allChannels = channelsRes?.ok ? await channelsRes.json() : [];
  const channels = allChannels.filter((c) => c.type === 0 || c.type === 5).sort((a2, b) => a2.position - b.position).map((c) => ({ id: c.id, name: c.name }));
  function channelName(channelId) {
    return channels.find((c) => c.id === channelId)?.name ?? channelId;
  }
  const rawSilent = silentRes?.ok ? await silentRes.json() : [];
  const silentChannels = rawSilent.map((s) => ({ channelId: s.channel_id, name: channelName(s.channel_id), action: s.action }));
  const sanctionMessagesReady = Boolean(sanctionTemplatesRes?.ok);
  const sanctionTemplates = {};
  for (const row of sanctionMessagesReady && sanctionTemplatesRes ? await sanctionTemplatesRes.json() : []) {
    sanctionTemplates[row.type] = { dm: row.dm_template ?? "", reply: row.reply_template ?? "", log: row.log_template ?? "" };
  }
  const embedTemplateNames = embedTemplatesRes?.ok ? (await embedTemplatesRes.json()).map((t) => t.name) : [];
  const prefixRes = await fetch(`${apiUrl}/rest/v1/guilds?guild_id=eq.${id}&select=prefix`, { headers: apiHeaders }).catch(() => null);
  const prefix = String((prefixRes?.ok ? await prefixRes.json().catch(() => []) : [])[0]?.prefix || "!");
  const rawEscalation = escalationRes?.ok ? await escalationRes.json() : [];
  const escalationRules = rawEscalation.map((e) => ({
    warnCount: e.warn_count,
    action: e.action,
    durationMinutes: e.duration_ms ? Math.round(e.duration_ms / 6e4) : null
  }));
  const rawAg1ExtrasRow = ag1ExtrasRes?.ok ? (await ag1ExtrasRes.json().catch(() => []))[0]?.data : null;
  let parsedAg1Extras = {};
  try {
    parsedAg1Extras = typeof rawAg1ExtrasRow === "string" ? JSON.parse(rawAg1ExtrasRow) : rawAg1ExtrasRow ?? {};
  } catch {
  }
  const ag1Extras = {
    hideModInDm: Boolean(parsedAg1Extras?.hideModInDm),
    hideModInReply: Boolean(parsedAg1Extras?.hideModInReply),
    confirmRecentMinutes: Number(parsedAg1Extras?.confirmRecentMinutes ?? 0) || 0,
    cmdLimitMax: Number(parsedAg1Extras?.cmdLimitMax ?? 0) || 0,
    cmdLimitWindow: Number(parsedAg1Extras?.cmdLimitWindow ?? 60) || 60,
    predefinedReasons: Array.isArray(parsedAg1Extras?.predefinedReasons) ? parsedAg1Extras.predefinedReasons : []
  };
  return renderTemplate`${renderComponent($$result, "DashModeration", $$DashModeration, { "user": session, "guildId": id, "guildName": guildInfo.name, "guildIcon": guildInfo.icon ?? "/assets/mascot-icon.webp", "automod": automod, "antinuke": antinuke, "stickyRolesEnabled": stickyRolesEnabled, "ag1Extras": ag1Extras, "cases": cases, "activeSanctions": activeSanctions, "modStats": modStats, "people": people, "casesLimit": casesLimit, "caseLog": { type: caseType, filter: caseFilterOf(caseType), q: caseQuery, before: caseBefore, older: olderCases, failed: casesFailed, edit: caseEdit }, "silentChannels": silentChannels, "escalationRules": escalationRules, "sanctionTemplates": sanctionTemplates, "sanctionMessagesReady": sanctionMessagesReady, "embedTemplateNames": embedTemplateNames, "roles": roles, "channels": channels, "saved": saved, "badInvites": badInvites, "tooManyInvites": tooManyInvites, "caseMessage": caseMessage, "section": section, "prefix": prefix })}`;
}, "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/moderation.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/moderation.astro";
const $$url = "/dash/guild/[id]/moderation";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Moderation,
  file: $$file,
  prerender,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
