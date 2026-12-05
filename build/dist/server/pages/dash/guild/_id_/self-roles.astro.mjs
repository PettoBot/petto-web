import { c as createAstro, a as createComponent, r as renderTemplate, d as renderComponent, m as maybeRenderHead, b as addAttribute, u as unescapeHTML } from '../../../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { e as ensureGuildRow } from '../../../../chunks/ensureGuild_03NKe5VM.mjs';
import { $ as $$SilentMentionHint } from '../../../../chunks/SilentMentionHint_Win2ksYb.mjs';
import { $ as $$EmojiPicker } from '../../../../chunks/EmojiPicker_Cqrxgtup.mjs';
import { $ as $$Icon } from '../../../../chunks/Icon_D004T5mX.mjs';
import { $ as $$DashGuildLayout } from '../../../../chunks/DashGuildLayout_Bh1LNNxn.mjs';
import { $ as $$MultiSelect } from '../../../../chunks/MultiSelect_DC3PJCql.mjs';
import { $ as $$DashAcData } from '../../../../chunks/DashAcData_Blc0O9oE.mjs';
import { $ as $$DashFormKit } from '../../../../chunks/DashFormKit_JtkMUkRA.mjs';
import { $ as $$DashStatTiles } from '../../../../chunks/DashStatTiles_f6048Ojq.mjs';
import { d as defaultContext, a as renderV2Message, r as renderMarkdown, b as renderMessage } from '../../../../chunks/discordPreview_8tKesQY0.mjs';
import { g as getDashLang, m as makeT } from '../../../../chunks/dash_deFZ8g-7.mjs';
import { F as FREE_LIMITS, p as planLimits } from '../../../../chunks/planLimits_CiHXPLQ7.mjs';
/* empty css                                               */
import { a as getGuildSession } from '../../../../chunks/dashAuth_BbS142Qi.mjs';
import { g as getGuildEmojis } from '../../../../chunks/guildEmojis_sJ48u20S.mjs';
import { g as getEnv } from '../../../../chunks/env_WnBvzCjc.mjs';
import { j as getGuildInfo, g as getBotIdentity, e as getGuildList } from '../../../../chunks/discord_DDrB3WHS.mjs';
import { i as isV2Data } from '../../../../chunks/embedSchema_By6RG4G1.mjs';
import { g as guildHasPremium } from '../../../../chunks/guildPremium_CRr06_t0.mjs';
export { renderers } from '../../../../renderers.mjs';

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(raw || cooked.slice()) }));
var _a;
const $$Astro$1 = createAstro("https://petto.sbs");
const $$DashResponders = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$DashResponders;
  const dashLang = getDashLang(Astro2);
  const dt = makeT(dashLang);
  const { user, guildId, guildName, guildIcon, botName, botIcon, customEmojis = [], responders, panels, roles, channels, embedTemplates, limits, premium, ready, saved, notice } = Astro2.props;
  const styles = [["primary", "Blue"], ["secondary", "Grey"], ["success", "Green"], ["danger", "Red"]];
  const styleColors = { primary: "#5865f2", secondary: "#8b8fa3", success: "#2dd4a7", danger: "#fe6465" };
  const blank = { name: "", label: "", emoji: "", style: "secondary", reply: "", replyTemplate: "", replyTemplates: [], notificationEnabled: true, give: [], remove: [], required: [], toggle: false, deleteMessage: false, reactEmoji: "", sendChannelId: "" };
  const blankPanel = { name: "", kind: "buttons", content: "", embedTemplate: "", responders: [], placeholder: "", exclusive: false, channelId: "" };
  const roleNames = (ids) => ids.map((id) => roles.find((role) => role.id === id)?.name ?? id).join(", ");
  const channelName = (id) => channels.find((ch) => ch.id === id)?.name ?? id;
  function responderSummary(r) {
    const parts = [];
    if (r.give.length) parts.push(dt("Gives {a}", { a: roleNames(r.give) }));
    if (r.remove.length) parts.push(dt("Takes {a}", { a: roleNames(r.remove) }));
    if (r.required.length) parts.push(dt("Needs {a}", { a: roleNames(r.required) }));
    if (!parts.length) parts.push(r.reply || r.replyTemplate ? dt("Only answers") : dt("Does nothing yet"));
    parts.push(r.sendChannelId ? `#${channelName(r.sendChannelId)}` : dt("Answers in private"));
    return parts.join(" \xB7 ");
  }
  const respondersByName = new Map(responders.map((r) => [r.name, r]));
  const inPanels = panels.reduce((sum, p) => sum + p.responders.length, 0);
  return renderTemplate(_a || (_a = __template(["", ` <script>
  (function () {
    if (window.__brForm) return;
    window.__brForm = true;
    // The button preview follows what is typed: text, emoji and color.
    function paint(form) {
      var pv = form.querySelector('[data-br-pv]'); if (!pv) return;
      var label = form.querySelector('[data-br-label]'); var name = form.querySelector('[data-br-name]'); var emoji = form.querySelector('[data-br-emoji]'); var style = form.querySelector('[data-br-style]:checked');
      var text = (label && label.value.trim()) || (name && name.value.trim()) || '';
      var em = emoji ? emoji.value.trim() : '';
      pv.className = 'br-pv-btn br-pv-' + (style ? style.value : 'secondary');
      pv.innerHTML = '';
      if (em) {
        var custom = /^<(a?):[\\w-]+:(\\d+)>$/.exec(em);
        if (custom) {
          var icon = document.createElement('img');
          icon.src = 'https://cdn.discordapp.com/emojis/' + custom[2] + '.' + (custom[1] ? 'gif' : 'png') + '?size=32';
          icon.alt = ''; icon.className = 'br-preview-emoji';
          pv.appendChild(icon);
        } else {
          var icon = document.createElement('span'); icon.className = 'br-preview-emoji'; icon.textContent = em; pv.appendChild(icon);
        }
      }
      var t = document.createElement('span'); t.textContent = text || pv.getAttribute('data-empty') || 'Button'; pv.appendChild(t);
    }
    function paintPanel(form) {
      var choices = form.querySelector('[data-panel-preview-choices]');
      var kind = form.querySelector('[data-panel-kind]:checked');
      if (!choices) return;
      var isMenu = Boolean(kind && kind.value === 'select');
      var placeholderField = form.querySelector('[data-panel-placeholder-field]');
      var exclusiveField = form.querySelector('[data-panel-exclusive-field]');
      if (placeholderField) placeholderField.hidden = !isMenu;
      if (exclusiveField) exclusiveField.hidden = !isMenu;
      form.querySelectorAll('.br-kind-option').forEach(function (card) {
        var input = card.querySelector('[data-panel-kind]');
        card.classList.toggle('is-selected', Boolean(input && input.checked));
      });
      choices.replaceChildren();
      var selected = Array.prototype.slice.call(form.querySelectorAll('[data-panel-option]:checked'));
      function appendEmoji(target, raw, className) {
        if (!raw) return;
        var custom = /^<(a?):[\\w-]+:(\\d+)>$/.exec(raw);
        if (custom) {
          var image = document.createElement('img');
          image.src = 'https://cdn.discordapp.com/emojis/' + custom[2] + '.' + (custom[1] ? 'gif' : 'png') + '?size=32';
          image.alt = '';
          image.className = className;
          target.appendChild(image);
        } else {
          var emoji = document.createElement('span');
          emoji.className = className;
          emoji.textContent = raw;
          target.appendChild(emoji);
        }
      }
      if (isMenu) {
        var menu = document.createElement('div');
        menu.className = 'br-panel-preview-menu';
        var trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'br-panel-preview-select';
        trigger.setAttribute('aria-expanded', 'false');
        var placeholder = form.querySelector('[data-panel-preview-placeholder]');
        var label = document.createElement('span');
        label.textContent = (placeholder && placeholder.value.trim()) || choices.getAttribute('data-select-placeholder') || '';
        var caret = document.createElement('span');
        caret.className = 'br-panel-preview-caret';
        trigger.append(label, caret);
        var optionList = document.createElement('div');
        optionList.className = 'br-panel-preview-menu-options';
        optionList.hidden = true;
        if (selected.length) {
          selected.forEach(function (option) {
            var row = document.createElement('div');
            row.className = 'br-panel-preview-menu-option';
            appendEmoji(row, option.getAttribute('data-option-emoji'), 'br-panel-preview-menu-emoji');
            var text = document.createElement('span');
            text.textContent = option.getAttribute('data-option-label') || option.value;
            row.appendChild(text);
            optionList.appendChild(row);
          });
        } else {
          var empty = document.createElement('div');
          empty.className = 'br-panel-preview-menu-empty';
          empty.textContent = choices.getAttribute('data-menu-empty') || '';
          optionList.appendChild(empty);
        }
        trigger.addEventListener('click', function () {
          var isOpen = trigger.getAttribute('aria-expanded') === 'true';
          trigger.setAttribute('aria-expanded', String(!isOpen));
          optionList.hidden = isOpen;
        });
        menu.append(trigger, optionList);
        choices.appendChild(menu);
      } else {
        var rows = document.createElement('div');
        rows.className = 'br-panel-preview-button-rows';
        if (selected.length) {
          for (var start = 0; start < selected.length; start += 5) {
            var row = document.createElement('div');
            row.className = 'br-panel-preview-button-row';
            selected.slice(start, start + 5).forEach(function (option) {
              var button = document.createElement('span');
              var style = option.getAttribute('data-option-style') || 'secondary';
              button.className = 'br-panel-preview-button br-panel-preview-' + style;
              appendEmoji(button, option.getAttribute('data-option-emoji'), 'br-panel-preview-button-emoji');
              var text = document.createElement('span');
              text.textContent = option.getAttribute('data-option-label') || option.value;
              button.appendChild(text);
              row.appendChild(button);
            });
            rows.appendChild(row);
          }
        } else {
          var row = document.createElement('div');
          row.className = 'br-panel-preview-button-row';
          var placeholderButton = document.createElement('span');
          placeholderButton.className = 'br-panel-preview-button br-panel-preview-secondary br-panel-preview-placeholder';
          placeholderButton.textContent = choices.getAttribute('data-button-label') || '';
          var empty = document.createElement('span');
          empty.className = 'br-panel-preview-empty';
          empty.textContent = choices.getAttribute('data-buttons-empty') || '';
          row.append(placeholderButton, empty);
          rows.appendChild(row);
        }
        choices.appendChild(rows);
      }
    }
    function init(root) { var scope = root || document; if (scope.matches && scope.matches('[data-br-form]')) paint(scope); scope.querySelectorAll('[data-br-form]').forEach(paint); if (scope.matches && scope.matches('form')) paintPanel(scope); scope.querySelectorAll('form').forEach(paintPanel); }
    document.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('[data-br-form]'); if (f) paint(f); });
    document.addEventListener('change', function (e) { var f = e.target.closest && e.target.closest('[data-br-form]'); if (f) paint(f); });
    document.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('form'); if (f && f.querySelector('[data-panel-preview]')) paintPanel(f); });
    document.addEventListener('change', function (e) { var f = e.target.closest && e.target.closest('form'); if (f && f.querySelector('[data-panel-preview]')) paintPanel(f); });
    document.addEventListener('change', function (e) {
      var box = e.target.closest && e.target.closest('[data-reply-page]');
      if (!box || !box.checked) return;
      var form = box.closest('form'); var selected = form.querySelectorAll('[data-reply-page]:checked');
      if (box.getAttribute('data-template-v2') === 'true' && selected.length > 1) { selected.forEach(function (item) { if (item !== box) item.checked = false; }); }
      else if (box.getAttribute('data-template-v2') !== 'true' && form.querySelector('[data-reply-page][data-template-v2="true"]:checked')) { box.checked = false; }
      if (selected.length > 10) { box.checked = false; var hint = form.querySelector('[data-reply-page-hint]'); if (hint) { hint.textContent = hint.getAttribute('data-page-limit-text'); hint.setAttribute('data-limit-error', ''); setTimeout(function () { hint.removeAttribute('data-limit-error'); }, 1800); } }
    });
    // A required field inside a card that is closed would stop the save without a word: the card opens.
    document.addEventListener('invalid', function (e) { var d = e.target.closest && e.target.closest('details'); if (d) d.open = true; }, true);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
    var root = document.querySelector('.dgl-layout') || document.body;
    var formObserver = new MutationObserver(function (records) { records.forEach(function (record) { record.addedNodes.forEach(function (node) { if (node.nodeType === 1) init(node); }); }); });
    formObserver.observe(root, { childList: true, subtree: true });

  })();
<\/script>  `], ["", ` <script>
  (function () {
    if (window.__brForm) return;
    window.__brForm = true;
    // The button preview follows what is typed: text, emoji and color.
    function paint(form) {
      var pv = form.querySelector('[data-br-pv]'); if (!pv) return;
      var label = form.querySelector('[data-br-label]'); var name = form.querySelector('[data-br-name]'); var emoji = form.querySelector('[data-br-emoji]'); var style = form.querySelector('[data-br-style]:checked');
      var text = (label && label.value.trim()) || (name && name.value.trim()) || '';
      var em = emoji ? emoji.value.trim() : '';
      pv.className = 'br-pv-btn br-pv-' + (style ? style.value : 'secondary');
      pv.innerHTML = '';
      if (em) {
        var custom = /^<(a?):[\\\\w-]+:(\\\\d+)>$/.exec(em);
        if (custom) {
          var icon = document.createElement('img');
          icon.src = 'https://cdn.discordapp.com/emojis/' + custom[2] + '.' + (custom[1] ? 'gif' : 'png') + '?size=32';
          icon.alt = ''; icon.className = 'br-preview-emoji';
          pv.appendChild(icon);
        } else {
          var icon = document.createElement('span'); icon.className = 'br-preview-emoji'; icon.textContent = em; pv.appendChild(icon);
        }
      }
      var t = document.createElement('span'); t.textContent = text || pv.getAttribute('data-empty') || 'Button'; pv.appendChild(t);
    }
    function paintPanel(form) {
      var choices = form.querySelector('[data-panel-preview-choices]');
      var kind = form.querySelector('[data-panel-kind]:checked');
      if (!choices) return;
      var isMenu = Boolean(kind && kind.value === 'select');
      var placeholderField = form.querySelector('[data-panel-placeholder-field]');
      var exclusiveField = form.querySelector('[data-panel-exclusive-field]');
      if (placeholderField) placeholderField.hidden = !isMenu;
      if (exclusiveField) exclusiveField.hidden = !isMenu;
      form.querySelectorAll('.br-kind-option').forEach(function (card) {
        var input = card.querySelector('[data-panel-kind]');
        card.classList.toggle('is-selected', Boolean(input && input.checked));
      });
      choices.replaceChildren();
      var selected = Array.prototype.slice.call(form.querySelectorAll('[data-panel-option]:checked'));
      function appendEmoji(target, raw, className) {
        if (!raw) return;
        var custom = /^<(a?):[\\\\w-]+:(\\\\d+)>$/.exec(raw);
        if (custom) {
          var image = document.createElement('img');
          image.src = 'https://cdn.discordapp.com/emojis/' + custom[2] + '.' + (custom[1] ? 'gif' : 'png') + '?size=32';
          image.alt = '';
          image.className = className;
          target.appendChild(image);
        } else {
          var emoji = document.createElement('span');
          emoji.className = className;
          emoji.textContent = raw;
          target.appendChild(emoji);
        }
      }
      if (isMenu) {
        var menu = document.createElement('div');
        menu.className = 'br-panel-preview-menu';
        var trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'br-panel-preview-select';
        trigger.setAttribute('aria-expanded', 'false');
        var placeholder = form.querySelector('[data-panel-preview-placeholder]');
        var label = document.createElement('span');
        label.textContent = (placeholder && placeholder.value.trim()) || choices.getAttribute('data-select-placeholder') || '';
        var caret = document.createElement('span');
        caret.className = 'br-panel-preview-caret';
        trigger.append(label, caret);
        var optionList = document.createElement('div');
        optionList.className = 'br-panel-preview-menu-options';
        optionList.hidden = true;
        if (selected.length) {
          selected.forEach(function (option) {
            var row = document.createElement('div');
            row.className = 'br-panel-preview-menu-option';
            appendEmoji(row, option.getAttribute('data-option-emoji'), 'br-panel-preview-menu-emoji');
            var text = document.createElement('span');
            text.textContent = option.getAttribute('data-option-label') || option.value;
            row.appendChild(text);
            optionList.appendChild(row);
          });
        } else {
          var empty = document.createElement('div');
          empty.className = 'br-panel-preview-menu-empty';
          empty.textContent = choices.getAttribute('data-menu-empty') || '';
          optionList.appendChild(empty);
        }
        trigger.addEventListener('click', function () {
          var isOpen = trigger.getAttribute('aria-expanded') === 'true';
          trigger.setAttribute('aria-expanded', String(!isOpen));
          optionList.hidden = isOpen;
        });
        menu.append(trigger, optionList);
        choices.appendChild(menu);
      } else {
        var rows = document.createElement('div');
        rows.className = 'br-panel-preview-button-rows';
        if (selected.length) {
          for (var start = 0; start < selected.length; start += 5) {
            var row = document.createElement('div');
            row.className = 'br-panel-preview-button-row';
            selected.slice(start, start + 5).forEach(function (option) {
              var button = document.createElement('span');
              var style = option.getAttribute('data-option-style') || 'secondary';
              button.className = 'br-panel-preview-button br-panel-preview-' + style;
              appendEmoji(button, option.getAttribute('data-option-emoji'), 'br-panel-preview-button-emoji');
              var text = document.createElement('span');
              text.textContent = option.getAttribute('data-option-label') || option.value;
              button.appendChild(text);
              row.appendChild(button);
            });
            rows.appendChild(row);
          }
        } else {
          var row = document.createElement('div');
          row.className = 'br-panel-preview-button-row';
          var placeholderButton = document.createElement('span');
          placeholderButton.className = 'br-panel-preview-button br-panel-preview-secondary br-panel-preview-placeholder';
          placeholderButton.textContent = choices.getAttribute('data-button-label') || '';
          var empty = document.createElement('span');
          empty.className = 'br-panel-preview-empty';
          empty.textContent = choices.getAttribute('data-buttons-empty') || '';
          row.append(placeholderButton, empty);
          rows.appendChild(row);
        }
        choices.appendChild(rows);
      }
    }
    function init(root) { var scope = root || document; if (scope.matches && scope.matches('[data-br-form]')) paint(scope); scope.querySelectorAll('[data-br-form]').forEach(paint); if (scope.matches && scope.matches('form')) paintPanel(scope); scope.querySelectorAll('form').forEach(paintPanel); }
    document.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('[data-br-form]'); if (f) paint(f); });
    document.addEventListener('change', function (e) { var f = e.target.closest && e.target.closest('[data-br-form]'); if (f) paint(f); });
    document.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('form'); if (f && f.querySelector('[data-panel-preview]')) paintPanel(f); });
    document.addEventListener('change', function (e) { var f = e.target.closest && e.target.closest('form'); if (f && f.querySelector('[data-panel-preview]')) paintPanel(f); });
    document.addEventListener('change', function (e) {
      var box = e.target.closest && e.target.closest('[data-reply-page]');
      if (!box || !box.checked) return;
      var form = box.closest('form'); var selected = form.querySelectorAll('[data-reply-page]:checked');
      if (box.getAttribute('data-template-v2') === 'true' && selected.length > 1) { selected.forEach(function (item) { if (item !== box) item.checked = false; }); }
      else if (box.getAttribute('data-template-v2') !== 'true' && form.querySelector('[data-reply-page][data-template-v2="true"]:checked')) { box.checked = false; }
      if (selected.length > 10) { box.checked = false; var hint = form.querySelector('[data-reply-page-hint]'); if (hint) { hint.textContent = hint.getAttribute('data-page-limit-text'); hint.setAttribute('data-limit-error', ''); setTimeout(function () { hint.removeAttribute('data-limit-error'); }, 1800); } }
    });
    // A required field inside a card that is closed would stop the save without a word: the card opens.
    document.addEventListener('invalid', function (e) { var d = e.target.closest && e.target.closest('details'); if (d) d.open = true; }, true);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
    var root = document.querySelector('.dgl-layout') || document.body;
    var formObserver = new MutationObserver(function (records) { records.forEach(function (record) { record.addedNodes.forEach(function (node) { if (node.nodeType === 1) init(node); }); }); });
    formObserver.observe(root, { childList: true, subtree: true });

  })();
<\/script>  `])), renderComponent($$result, "DashGuildLayout", $$DashGuildLayout, { "guildId": guildId, "guildName": guildName, "guildIcon": guildIcon, "user": user, "active": "responders", "pageTitle": "Self roles", "data-astro-cid-ls3x3q4s": true }, { "default": ($$result2) => renderTemplate` ${renderComponent($$result2, "DashFormKit", $$DashFormKit, { "data-astro-cid-ls3x3q4s": true })} ${maybeRenderHead()}<div class="br-page" data-astro-cid-ls3x3q4s> <h1 data-astro-cid-ls3x3q4s>${dt("Self roles")}</h1> <p class="br-intro" data-astro-cid-ls3x3q4s>${dt("Create role options, then put them in a panel with your own message. Members can choose through buttons or a menu.")}</p> ${saved && renderTemplate`<div class="br-flash" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:check-circle-fill", "width": "15", "height": "15", "data-astro-cid-ls3x3q4s": true })}${dt("Saved.")}</div>`} ${notice === "bad_name" && renderTemplate`<div class="br-flash br-flash-warn" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-ls3x3q4s": true })}${dt("The name can have letters, numbers, dashes and underscores, up to 60.")}</div>`} ${notice === "responder_limit" && renderTemplate`<div class="br-flash br-flash-warn" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-ls3x3q4s": true })}${dt("This server already has {a} role options. Premium raises the limit.", { a: limits.responders })}</div>`} ${notice === "panel_limit" && renderTemplate`<div class="br-flash br-flash-warn" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-ls3x3q4s": true })}${dt("This server already has {a} panels. Premium raises the limit.", { a: limits.panels })}</div>`} ${!ready && renderTemplate`<div class="br-flash br-flash-warn" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:warning-fill", "width": "15", "height": "15", "data-astro-cid-ls3x3q4s": true })}${dt("This arrives with the next Petto update.")}</div>`} ${renderComponent($$result2, "DashAcData", $$DashAcData, { "roles": roles, "channels": channels, "emojis": customEmojis, "data-astro-cid-ls3x3q4s": true })} ${renderComponent($$result2, "DashStatTiles", $$DashStatTiles, { "tiles": [
    { label: dt("Role options"), value: responders.length, tone: "messages" },
    { label: dt("Self-role panels"), value: panels.length, tone: "joins" },
    { label: dt("Options in panels"), value: inPanels, tone: "invites" }
  ], "data-astro-cid-ls3x3q4s": true })} <div class="br-head" data-astro-cid-ls3x3q4s> <div id="self-role-options" data-astro-cid-ls3x3q4s><h2 class="br-h2" data-astro-cid-ls3x3q4s>${dt("Role options")} <span class="br-count" data-astro-cid-ls3x3q4s>${responders.length} / ${limits.responders}</span></h2><p class="br-lead" data-astro-cid-ls3x3q4s>${dt("Set what each choice does. The message and whether members use buttons or a menu are configured in Self-role panels below.")}</p></div> </div> <div class="br-grid br-role-options-grid dgl-stagger" data-astro-cid-ls3x3q4s> ${[...responders, null].map((r) => {
    const item = r ?? blank;
    return renderTemplate`<details${addAttribute(["br-card dgl-rc", { "br-card-new": !r }], "class:list")}${addAttribute(!r && responders.length === 0, "open")}${addAttribute(`--c:${styleColors[item.style] ?? styleColors.secondary}`, "style")} data-astro-cid-ls3x3q4s> ${r ? renderTemplate`<summary class="br-card-sum" data-astro-cid-ls3x3q4s> <span class="br-card-head" data-astro-cid-ls3x3q4s> <span class="br-card-icon" aria-hidden="true" data-astro-cid-ls3x3q4s>${item.emoji ? renderTemplate`<span class="br-card-emoji" data-astro-cid-ls3x3q4s>${item.emoji}</span>` : renderTemplate`${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:cursor-click-fill", "width": "17", "height": "17", "data-astro-cid-ls3x3q4s": true })}`}</span> <span class="br-card-name" data-astro-cid-ls3x3q4s><b data-astro-cid-ls3x3q4s>${item.label || item.name}</b><code data-astro-cid-ls3x3q4s>${item.name}</code></span> <span class="br-card-acts" data-astro-cid-ls3x3q4s> <span class="br-act"${addAttribute(dt("Edit"), "title")} data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:pencil-simple-fill", "width": "13", "height": "13", "data-astro-cid-ls3x3q4s": true })}<span class="br-act-text" data-astro-cid-ls3x3q4s><span class="br-t-edit" data-astro-cid-ls3x3q4s>${dt("Edit")}</span><span class="br-t-close" data-astro-cid-ls3x3q4s>${dt("Close")}</span></span></span> <button type="submit"${addAttribute(`br-del-${item.name}`, "form")} class="br-act br-act-del"${addAttribute(dt("Delete"), "title")}${addAttribute(dt("Delete"), "aria-label")}${addAttribute(dt("Delete this? This cannot be undone."), "data-confirm")} data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "13", "height": "13", "data-astro-cid-ls3x3q4s": true })}</button> </span> </span> <span class="br-card-line" data-astro-cid-ls3x3q4s>${responderSummary(item)}</span> </summary>` : renderTemplate`<summary class="br-card-sum br-card-add" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "14", "height": "14", "data-astro-cid-ls3x3q4s": true })}${dt("New role option")}</summary>`} <form method="POST" class="br-form" data-br-form${addAttribute(r ? void 0 : "", "data-no-dirty")} data-astro-cid-ls3x3q4s> <input type="hidden" name="action" value="save_responder" data-astro-cid-ls3x3q4s> <div class="br-editor-layout" data-astro-cid-ls3x3q4s> <div class="br-editor-main" data-astro-cid-ls3x3q4s> <div class="br-block" data-astro-cid-ls3x3q4s> <div class="br-block-head" data-astro-cid-ls3x3q4s><h3 data-astro-cid-ls3x3q4s>${dt("How this role option appears")}</h3><p data-astro-cid-ls3x3q4s>${dt("The label and emoji appear on a button or menu choice, depending on the panel.")}</p></div> <div class="dfx-grid" data-astro-cid-ls3x3q4s> <div class="dfx-field" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Name")}</label><input type="text" name="name"${addAttribute(item.name, "value")} maxlength="60" required${addAttribute(Boolean(r), "readonly")} placeholder="vip-role" data-br-name data-astro-cid-ls3x3q4s></div> <div class="dfx-field" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Button or menu label")}</label><textarea name="label" data-one-line data-br-label class="dfx-one dgl-autogrow" rows="1" maxlength="80" data-astro-cid-ls3x3q4s>${item.label}</textarea></div> <div class="dfx-field br-emoji-field" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Emoji")}</label><div class="br-emoji-control" data-astro-cid-ls3x3q4s><input type="text" name="emoji" data-emoji-input data-br-emoji${addAttribute(item.emoji, "value")} maxlength="64" placeholder="🌸" data-astro-cid-ls3x3q4s><span data-astro-cid-ls3x3q4s>${dt("Click to select an emoji.")}</span></div></div> <div class="dfx-field" data-astro-cid-ls3x3q4s><span class="dfx-label" data-astro-cid-ls3x3q4s>${dt("Color")}</span> <div class="dfx-chips br-colors" role="radiogroup"${addAttribute(dt("Color"), "aria-label")} data-astro-cid-ls3x3q4s> ${styles.map(([value, label]) => renderTemplate`<label class="dfx-chip" data-astro-cid-ls3x3q4s><input type="radio" name="style"${addAttribute(value, "value")}${addAttribute(value === item.style, "checked")} data-br-style data-astro-cid-ls3x3q4s>${renderTemplate`<i class="br-dot"${addAttribute(`background:${styleColors[value]}`, "style")} data-astro-cid-ls3x3q4s></i>`}${dt(label)}</label>`)} </div> </div> </div> </div> <div class="br-block" data-astro-cid-ls3x3q4s> <div class="br-block-head" data-astro-cid-ls3x3q4s><h3 data-astro-cid-ls3x3q4s>${dt("Roles")}</h3><p data-astro-cid-ls3x3q4s>${dt("What it gives, what it takes and who can use it.")}</p></div> <div class="dfx-grid" data-astro-cid-ls3x3q4s> <div class="dfx-field" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Roles to give")}</label>${renderComponent($$result2, "MultiSelect", $$MultiSelect, { "lazy": true, "name": "give_role_ids", "options": roles, "selected": item.give, "placeholder": dt("Search roles..."), "data-astro-cid-ls3x3q4s": true })}</div> <div class="dfx-field" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Roles to take")}</label>${renderComponent($$result2, "MultiSelect", $$MultiSelect, { "lazy": true, "name": "remove_role_ids", "options": roles, "selected": item.remove, "placeholder": dt("Search roles..."), "data-astro-cid-ls3x3q4s": true })}</div> <div class="dfx-field dfx-wide" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Roles needed to use it")}</label>${renderComponent($$result2, "MultiSelect", $$MultiSelect, { "lazy": true, "name": "required_role_ids", "options": roles, "selected": item.required, "placeholder": dt("Everyone"), "data-astro-cid-ls3x3q4s": true })}</div> </div> <div class="dfx-switches" data-astro-cid-ls3x3q4s> <label class="dfx-switch" data-astro-cid-ls3x3q4s><span data-astro-cid-ls3x3q4s><b data-astro-cid-ls3x3q4s>${dt("Take the roles back when it is clicked again")}</b></span><input type="checkbox" class="dfx-t" name="toggle"${addAttribute(item.toggle, "checked")} data-astro-cid-ls3x3q4s></label> <label class="dfx-switch" data-astro-cid-ls3x3q4s><span data-astro-cid-ls3x3q4s><b data-astro-cid-ls3x3q4s>${dt("Delete the message the button is on after it is used")}</b></span><input type="checkbox" class="dfx-t" name="delete_message"${addAttribute(item.deleteMessage, "checked")} data-astro-cid-ls3x3q4s></label> </div> </div> <div class="br-block" data-astro-cid-ls3x3q4s> <div class="br-block-head br-notify-head" data-astro-cid-ls3x3q4s><div data-astro-cid-ls3x3q4s><h3 data-astro-cid-ls3x3q4s>${dt("Notifications")}</h3><p data-astro-cid-ls3x3q4s>${dt("Choose the message members see after selecting this role. You can combine text with up to 10 saved embeds as pages.")}</p></div><label class="br-notify-toggle"${addAttribute(dt("Send a notification after the pick"), "title")} data-astro-cid-ls3x3q4s><input type="checkbox" class="dfx-t" name="notification_enabled"${addAttribute(dt("Send a notification after the pick"), "aria-label")}${addAttribute(item.notificationEnabled, "checked")} data-astro-cid-ls3x3q4s></label></div> <div class="dfx-grid" data-astro-cid-ls3x3q4s> <div class="dfx-field" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Send the answer in a channel")}</label><select name="send_channel_id" data-astro-cid-ls3x3q4s><option value="" data-astro-cid-ls3x3q4s>${dt("No, answer in private")}</option>${channels.map((ch) => renderTemplate`<option${addAttribute(ch.id, "value")}${addAttribute(ch.id === item.sendChannelId, "selected")} data-astro-cid-ls3x3q4s>#${ch.name}</option>`)}</select></div> <div class="dfx-field br-emoji-field" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Optional confirmation emoji after click")}</label><div class="br-emoji-control" data-astro-cid-ls3x3q4s><input type="text" name="react_emoji" data-emoji-input${addAttribute(item.reactEmoji, "value")} maxlength="64" placeholder="👍" data-astro-cid-ls3x3q4s><span data-astro-cid-ls3x3q4s>${dt("This adds a reaction as confirmation. It does not assign roles; the button or menu does that.")}</span></div></div> <div class="dfx-field dfx-wide" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("After a pick")}</label><textarea class="dgl-autogrow" name="reply" data-ac data-count rows="3" maxlength="2000"${addAttribute(dt("Write the notification. Variables, role mentions and channels are available from the toolbar."), "placeholder")} data-astro-cid-ls3x3q4s>${item.reply}</textarea>${renderComponent($$result2, "SilentMentionHint", $$SilentMentionHint, { "data-astro-cid-ls3x3q4s": true })}</div> <div class="dfx-field dfx-wide" data-astro-cid-ls3x3q4s><span class="dfx-label" data-astro-cid-ls3x3q4s>${dt("Embed pages (optional)")}</span> ${embedTemplates.length ? renderTemplate`<div class="dfx-chips br-template-pages" data-astro-cid-ls3x3q4s>${embedTemplates.map((tpl) => renderTemplate`<label class="dfx-chip" data-astro-cid-ls3x3q4s><input type="checkbox" name="reply_templates"${addAttribute(tpl.name, "value")} data-reply-page${addAttribute(tpl.v2 ? "true" : "false", "data-template-v2")}${addAttribute(item.replyTemplates.includes(tpl.name) || !item.replyTemplates.length && item.replyTemplate === tpl.name, "checked")} data-astro-cid-ls3x3q4s>${tpl.name}${tpl.v2 ? " (V2)" : ""}</label>`)}</div>` : renderTemplate`<p class="br-empty-templates" data-astro-cid-ls3x3q4s>${dt("Create an embed in Embed Builder first. Saved classic embeds can be added as notification pages.")}</p>`} <small class="br-help" data-reply-page-hint${addAttribute(dt("You can choose up to 10 pages."), "data-page-limit-text")} aria-live="polite" data-astro-cid-ls3x3q4s>${dt("Select up to 10 classic embeds as pages. A V2 embed can be selected alone.")}</small> </div> </div> </div> <div class="br-actions" data-astro-cid-ls3x3q4s> ${r ? renderTemplate`<button type="submit" class="btn btn-accent btn-sm"${addAttribute(!ready, "disabled")} data-astro-cid-ls3x3q4s>${dt("Save changes")}</button>` : renderTemplate`<button type="submit" class="btn btn-accent btn-sm"${addAttribute(!ready, "disabled")} data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-ls3x3q4s": true })}${dt("Create")}</button>`} </div> </div> <aside class="br-editor-preview" data-astro-cid-ls3x3q4s> <h3 data-astro-cid-ls3x3q4s>${dt("Preview")}</h3> <div class="br-preview-message" data-astro-cid-ls3x3q4s> <span${addAttribute(`br-pv-btn br-pv-${item.style}`, "class")} data-br-pv${addAttribute(dt("Button text"), "data-empty")} data-astro-cid-ls3x3q4s>${item.emoji && renderTemplate`<span data-br-pv-emoji data-astro-cid-ls3x3q4s>${item.emoji}</span>`}<span data-br-pv-text data-astro-cid-ls3x3q4s>${item.label || item.name || dt("Button text")}</span></span> </div> <a class="br-preview-link" href="#self-role-panels" data-astro-cid-ls3x3q4s>${dt("Set the message and choose buttons or a menu in the panel below")}</a> </aside> </div> </form> ${r && renderTemplate`<form method="POST"${addAttribute(`br-del-${item.name}`, "id")} data-no-dirty data-astro-cid-ls3x3q4s><input type="hidden" name="action" value="delete_responder" data-astro-cid-ls3x3q4s><input type="hidden" name="name"${addAttribute(item.name, "value")} data-astro-cid-ls3x3q4s></form>`} </details>`;
  })} </div> <div class="br-head" data-astro-cid-ls3x3q4s> <div id="self-role-panels" data-astro-cid-ls3x3q4s><h2 class="br-h2" data-astro-cid-ls3x3q4s>${dt("Self-role panels")} <span class="br-count" data-astro-cid-ls3x3q4s>${panels.length} / ${limits.panels}</span></h2><p class="br-lead" data-astro-cid-ls3x3q4s>${dt("Write the message members will see, choose buttons or a menu, then add your role options. Publish or update it with")} <code data-astro-cid-ls3x3q4s>!panel send ${"<name>"} #channel</code></p></div> </div> <div class="br-grid br-panel-grid dgl-stagger" data-astro-cid-ls3x3q4s> ${[...panels, null].map((p) => {
    const item = p ?? blankPanel;
    const shown = item.responders.map((name) => respondersByName.get(name)).filter((r) => Boolean(r));
    const selectedTemplate = embedTemplates.find((template) => template.name === item.embedTemplate);
    const panelMessage = (content, template) => {
      const context = { ...defaultContext, serverName: guildName, botName, botIcon, userName: user.username, userAvatar: user.avatar ?? defaultContext.userAvatar };
      if (template?.v2) {
        const html = renderV2Message(template.data.v2 ?? template.data, context);
        if (!content) return html;
        return html.replace(/(<div class="dp-head">[\s\S]*?<\/div>)/, (header) => header + '$$render`<div class="dp-content" data-astro-cid-ls3x3q4s>' + renderMarkdown(content, context) + "</div>`");
      }
      const data = template?.data ?? {};
      const combinedContent = [content || (!template ? dt("Your message will appear here.") : ""), typeof data.content === "string" ? data.content : ""].filter(Boolean).join("\n");
      return renderMessage({ content: combinedContent, embeds: Array.isArray(data.embeds) ? data.embeds : [] }, context);
    };
    return renderTemplate`<details${addAttribute(["br-card dgl-rc", { "br-card-new": !p }], "class:list")} style="--c:var(--accent)" data-astro-cid-ls3x3q4s> ${p ? renderTemplate`<summary class="br-card-sum" data-astro-cid-ls3x3q4s> <span class="br-card-head" data-astro-cid-ls3x3q4s> <span class="br-card-icon" aria-hidden="true" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": item.kind === "select" ? "ph:list-bullets-fill" : "ph:squares-four-fill", "width": "17", "height": "17", "data-astro-cid-ls3x3q4s": true })}</span> <span class="br-card-name" data-astro-cid-ls3x3q4s><b data-astro-cid-ls3x3q4s>${item.name}</b><code data-astro-cid-ls3x3q4s>${item.kind === "select" ? dt("Menu") : dt("Buttons")} · ${item.responders.length}</code></span> <span class="br-card-acts" data-astro-cid-ls3x3q4s> <span class="br-act"${addAttribute(dt("Edit"), "title")} data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:pencil-simple-fill", "width": "13", "height": "13", "data-astro-cid-ls3x3q4s": true })}<span class="br-act-text" data-astro-cid-ls3x3q4s><span class="br-t-edit" data-astro-cid-ls3x3q4s>${dt("Edit")}</span><span class="br-t-close" data-astro-cid-ls3x3q4s>${dt("Close")}</span></span></span> <button type="submit"${addAttribute(`brp-del-${item.name}`, "form")} class="br-act br-act-del"${addAttribute(dt("Delete"), "title")}${addAttribute(dt("Delete"), "aria-label")}${addAttribute(dt("Delete this? This cannot be undone."), "data-confirm")} data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:trash-fill", "width": "13", "height": "13", "data-astro-cid-ls3x3q4s": true })}</button> </span> </span> ${shown.length > 0 ? renderTemplate`<span class="br-card-chips" data-astro-cid-ls3x3q4s>${shown.slice(0, 4).map((r) => renderTemplate`<span${addAttribute(`br-chip br-${r.style}`, "class")} data-astro-cid-ls3x3q4s>${r.emoji} ${r.label || r.name}</span>`)}${shown.length > 4 && renderTemplate`<span class="br-chip" data-astro-cid-ls3x3q4s>+${shown.length - 4}</span>`}</span>` : renderTemplate`<span class="br-card-line" data-astro-cid-ls3x3q4s>${dt("No role options in it yet")}</span>`} </summary>` : renderTemplate`<summary class="br-card-sum br-card-add" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "14", "height": "14", "data-astro-cid-ls3x3q4s": true })}${dt("New self-role panel")}</summary>`} <form method="POST" class="br-form"${addAttribute(guildName, "data-guild-name")}${addAttribute(botName, "data-bot-name")}${addAttribute(botIcon, "data-bot-icon")}${addAttribute(user.username, "data-user-name")}${addAttribute(user.avatar ?? "", "data-user-avatar")}${addAttribute(p ? void 0 : "", "data-no-dirty")} data-astro-cid-ls3x3q4s> <input type="hidden" name="action" value="save_panel" data-astro-cid-ls3x3q4s> <div class="br-editor-layout br-panel-editor-layout" data-astro-cid-ls3x3q4s> <div class="br-editor-main" data-astro-cid-ls3x3q4s> <div class="br-block" data-astro-cid-ls3x3q4s> <div class="br-block-head" data-astro-cid-ls3x3q4s><h3 data-astro-cid-ls3x3q4s>${dt("Message and panel type")}</h3></div> <div class="dfx-grid" data-astro-cid-ls3x3q4s> <div class="dfx-field" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Panel name")}</label><input type="text" name="name"${addAttribute(item.name, "value")} maxlength="60" required${addAttribute(Boolean(p), "readonly")} placeholder="roles" data-astro-cid-ls3x3q4s></div> <div class="dfx-field dfx-wide" data-astro-cid-ls3x3q4s><span class="dfx-label" data-astro-cid-ls3x3q4s>${dt("Members choose with")}</span> <div class="br-kind-options" role="radiogroup"${addAttribute(dt("Members choose with"), "aria-label")} data-astro-cid-ls3x3q4s> <label${addAttribute(["br-kind-option", { "is-selected": item.kind !== "select" }], "class:list")} data-astro-cid-ls3x3q4s> <input type="radio" name="kind" value="buttons"${addAttribute(item.kind !== "select", "checked")} data-panel-kind data-astro-cid-ls3x3q4s> <div class="br-kind-art" aria-hidden="true" data-astro-cid-ls3x3q4s> <span class="br-art-btn br-art-blurple" data-astro-cid-ls3x3q4s><i data-astro-cid-ls3x3q4s></i></span> <span class="br-art-btn br-art-green" data-astro-cid-ls3x3q4s><i data-astro-cid-ls3x3q4s></i></span> </div> <div class="br-kind-meta" data-astro-cid-ls3x3q4s> <span class="br-kind-radio" aria-hidden="true" data-astro-cid-ls3x3q4s></span> <span class="br-kind-text" data-astro-cid-ls3x3q4s><b data-astro-cid-ls3x3q4s>${dt("Buttons")}</b><small data-astro-cid-ls3x3q4s>${dt("Members press a button.")}</small></span> </div> </label> <label${addAttribute(["br-kind-option", { "is-selected": item.kind === "select" }], "class:list")} data-astro-cid-ls3x3q4s> <input type="radio" name="kind" value="select"${addAttribute(item.kind === "select", "checked")} data-panel-kind data-astro-cid-ls3x3q4s> <div class="br-kind-art" aria-hidden="true" data-astro-cid-ls3x3q4s> <span class="br-art-select" data-astro-cid-ls3x3q4s><i data-astro-cid-ls3x3q4s></i><em data-astro-cid-ls3x3q4s></em></span> </div> <div class="br-kind-meta" data-astro-cid-ls3x3q4s> <span class="br-kind-radio" aria-hidden="true" data-astro-cid-ls3x3q4s></span> <span class="br-kind-text" data-astro-cid-ls3x3q4s><b data-astro-cid-ls3x3q4s>${dt("A menu")}</b><small data-astro-cid-ls3x3q4s>${dt("Members pick from a menu.")}</small></span> </div> </label> </div> </div> <div class="dfx-field dfx-wide" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Message shown above the choices")}</label><textarea class="dgl-autogrow" name="content" data-ac data-count data-panel-preview-content rows="3" maxlength="2000"${addAttribute(dt("Write the message members will see above the role choices."), "placeholder")} data-astro-cid-ls3x3q4s>${item.content}</textarea>${renderComponent($$result2, "SilentMentionHint", $$SilentMentionHint, { "data-astro-cid-ls3x3q4s": true })}</div> <div class="dfx-field dfx-wide" data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Or use a saved embed")}</label><select name="embed_template" data-panel-preview-embed data-astro-cid-ls3x3q4s><option value="" data-astro-cid-ls3x3q4s>${dt("No saved embed")}</option>${embedTemplates.map((tpl) => renderTemplate`<option${addAttribute(tpl.name, "value")}${addAttribute(tpl.name === item.embedTemplate, "selected")}${addAttribute(tpl.v2 ? "true" : "false", "data-template-v2")}${addAttribute(JSON.stringify(tpl.data).replace(/</g, "\\u003c"), "data-template-data")} data-astro-cid-ls3x3q4s>${tpl.name}${tpl.v2 ? " (V2)" : ""}</option>`)}</select><small class="br-help" data-astro-cid-ls3x3q4s>${dt("The message text can appear above the saved embed.")} ${dt("Choose an embed template (image cards are not supported here).")}</small></div> <div class="dfx-field dfx-wide" data-panel-placeholder-field${addAttribute(item.kind !== "select", "hidden")} data-astro-cid-ls3x3q4s><label data-astro-cid-ls3x3q4s>${dt("Menu placeholder")}</label><textarea name="placeholder" data-one-line data-count class="dfx-one dgl-autogrow" rows="1" maxlength="100" data-panel-preview-placeholder data-astro-cid-ls3x3q4s>${item.placeholder}</textarea></div> </div> <div class="dfx-switches" data-panel-exclusive-field${addAttribute(item.kind !== "select", "hidden")} data-astro-cid-ls3x3q4s> <label class="dfx-switch" data-astro-cid-ls3x3q4s><span data-astro-cid-ls3x3q4s><b data-astro-cid-ls3x3q4s>${dt("Choosing one takes back the roles the other choices give")}</b></span><input type="checkbox" class="dfx-t" name="exclusive"${addAttribute(item.exclusive, "checked")} data-astro-cid-ls3x3q4s></label> </div> </div> <div class="br-block" data-astro-cid-ls3x3q4s> <div class="br-block-head br-panel-options-head" data-astro-cid-ls3x3q4s><div data-astro-cid-ls3x3q4s><h3 data-astro-cid-ls3x3q4s>${dt("Role choices in this panel")}</h3><p data-astro-cid-ls3x3q4s>${dt("Each choice uses the roles and notification set in its role option.")}</p></div><a class="btn btn-secondary btn-sm" href="#self-role-options" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-ls3x3q4s": true })}${dt("New role option")}</a></div> ${responders.length === 0 ? renderTemplate`<div class="br-panel-empty-options" data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-circle-fill", "width": "16", "height": "16", "data-astro-cid-ls3x3q4s": true })}<span data-astro-cid-ls3x3q4s>${dt("Create a role option first, then add it to this panel.")}</span></div>` : renderTemplate`<div class="br-panel-option-list" data-astro-cid-ls3x3q4s>${responders.map((r, index) => {
      const roleSummary = [r.give.length ? dt("Gives {a}", { a: roleNames(r.give) }) : "", r.remove.length ? dt("Takes {a}", { a: roleNames(r.remove) }) : ""].filter(Boolean).join(" \xB7 ") || dt("No roles assigned yet");
      return renderTemplate`<label class="br-panel-option-row" data-astro-cid-ls3x3q4s><input type="checkbox" name="responders"${addAttribute(r.name, "value")}${addAttribute(item.responders.includes(r.name), "checked")} data-panel-option${addAttribute(r.label || r.name, "data-option-label")}${addAttribute(r.emoji, "data-option-emoji")}${addAttribute(r.style, "data-option-style")} data-astro-cid-ls3x3q4s><span class="br-panel-option-index" data-astro-cid-ls3x3q4s>${index + 1}</span><span class="br-panel-option-emoji" data-astro-cid-ls3x3q4s>${r.emoji || renderTemplate`${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:cursor-click-fill", "width": "15", "height": "15", "data-astro-cid-ls3x3q4s": true })}`}</span><span class="br-panel-option-copy" data-astro-cid-ls3x3q4s><b data-astro-cid-ls3x3q4s>${r.label || r.name}</b><small data-astro-cid-ls3x3q4s>${roleSummary}</small></span>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:check-circle-fill", "width": "17", "height": "17", "class": "br-panel-option-check", "data-astro-cid-ls3x3q4s": true })}</label>`;
    })}</div>`} </div> <div class="br-actions" data-astro-cid-ls3x3q4s> ${p ? renderTemplate`<button type="submit" class="btn btn-accent btn-sm"${addAttribute(!ready, "disabled")} data-astro-cid-ls3x3q4s>${dt("Save changes")}</button>` : renderTemplate`<button type="submit" class="btn btn-accent btn-sm"${addAttribute(!ready, "disabled")} data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-ls3x3q4s": true })}${dt("Create")}</button>`} </div> </div> <aside class="br-editor-preview br-panel-preview" data-panel-preview data-astro-cid-ls3x3q4s> <div class="br-pv-top-head" data-astro-cid-ls3x3q4s> <h3 data-astro-cid-ls3x3q4s>${dt("Preview")}</h3> <span class="br-pv-info-ic"${addAttribute(dt("This preview updates as you edit the message, type and role choices."), "title")} data-astro-cid-ls3x3q4s>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:info-fill", "width": "14", "height": "14", "data-astro-cid-ls3x3q4s": true })}</span> </div> <div class="br-pv-sim-bar" data-astro-cid-ls3x3q4s> <img class="br-pv-sim-av"${addAttribute(user.avatar || "/assets/favicon-3d.png", "src")} alt="" width="28" height="28" data-astro-cid-ls3x3q4s> <div class="br-pv-sim-who" data-astro-cid-ls3x3q4s> <strong data-astro-cid-ls3x3q4s>${user.username}</strong> <span class="br-pv-sim-status" data-astro-cid-ls3x3q4s>${item.kind === "select" ? dt("A menu") : dt("Buttons")}</span> </div> </div> <div class="br-panel-message" data-astro-cid-ls3x3q4s> <div class="br-pv-ch-pill" data-astro-cid-ls3x3q4s># ${item.channelId ? channelName(item.channelId) : channels[0]?.name ?? "roles"}</div> <div class="br-panel-preview-message" data-panel-preview-message${addAttribute(dt("Your message will appear here."), "data-empty")} data-astro-cid-ls3x3q4s>${unescapeHTML(panelMessage(item.content, selectedTemplate))}</div> <div class="br-panel-preview-choices" data-panel-preview-choices${addAttribute(dt("Choose role options to preview the components."), "data-empty")}${addAttribute(dt("The role buttons you choose will appear here."), "data-buttons-empty")}${addAttribute(dt("Select an option..."), "data-select-placeholder")}${addAttribute(dt("Add role options to preview the choices in this menu."), "data-menu-empty")}${addAttribute(dt("Role option"), "data-button-label")} data-astro-cid-ls3x3q4s> ${item.kind === "select" ? renderTemplate`<div class="br-panel-preview-menu" data-preview-menu data-astro-cid-ls3x3q4s> <button type="button" class="br-panel-preview-select" data-panel-preview-select aria-expanded="false" data-astro-cid-ls3x3q4s><span data-astro-cid-ls3x3q4s>${item.placeholder || dt("Select an option...")}</span>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:caret-down", "width": "13", "height": "13", "data-astro-cid-ls3x3q4s": true })}</button> <div class="br-panel-preview-menu-options" data-panel-preview-menu-options hidden data-astro-cid-ls3x3q4s> ${shown.length ? shown.map((r) => renderTemplate`<div class="br-panel-preview-menu-option" data-astro-cid-ls3x3q4s><span class="br-panel-preview-menu-emoji" data-astro-cid-ls3x3q4s>${r.emoji || renderTemplate`${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:cursor-click-fill", "width": "15", "height": "15", "data-astro-cid-ls3x3q4s": true })}`}</span><span data-astro-cid-ls3x3q4s>${r.label || r.name}</span></div>`) : renderTemplate`<div class="br-panel-preview-menu-empty" data-astro-cid-ls3x3q4s>${dt("Add role options to preview the choices in this menu.")}</div>`} </div> </div>` : renderTemplate`<div class="br-panel-preview-button-rows" data-panel-preview-button-rows data-astro-cid-ls3x3q4s> ${shown.length ? Array.from({ length: Math.ceil(shown.length / 5) }, (_, rowIndex) => renderTemplate`<div class="br-panel-preview-button-row" data-preview-button-row data-astro-cid-ls3x3q4s>${shown.slice(rowIndex * 5, rowIndex * 5 + 5).map((r) => renderTemplate`<span${addAttribute(`br-panel-preview-button br-panel-preview-${r.style}`, "class")} data-preview-option data-astro-cid-ls3x3q4s>${r.emoji && renderTemplate`<span class="br-panel-preview-button-emoji" data-astro-cid-ls3x3q4s>${r.emoji}</span>`}<span data-astro-cid-ls3x3q4s>${r.label || r.name}</span></span>`)}</div>`) : renderTemplate`<div class="br-panel-preview-button-row" data-preview-button-row data-astro-cid-ls3x3q4s><span class="br-panel-preview-button br-panel-preview-secondary br-panel-preview-placeholder" data-preview-empty-button data-astro-cid-ls3x3q4s>${dt("Role option")}</span><span class="br-panel-preview-empty" data-astro-cid-ls3x3q4s>${dt("The role buttons you choose will appear here.")}</span></div>`} </div>`} </div> </div> <p data-astro-cid-ls3x3q4s>${dt("This preview updates as you edit the message, type and role choices.")}</p> </aside> </div> </form> ${p && renderTemplate`<form method="POST"${addAttribute(`brp-del-${item.name}`, "id")} data-no-dirty data-astro-cid-ls3x3q4s><input type="hidden" name="action" value="delete_panel" data-astro-cid-ls3x3q4s><input type="hidden" name="name"${addAttribute(item.name, "value")} data-astro-cid-ls3x3q4s></form>`} </details>`;
  })} </div> <p class="br-note" data-astro-cid-ls3x3q4s>${dt("Discord commands !responder and !panel still work.")}${premium ? "" : ` ${dt("Free servers can have {a} role options and {b} panels.", { a: FREE_LIMITS.buttonResponders, b: FREE_LIMITS.componentPanels })}`}</p> </div> ${renderComponent($$result2, "EmojiPicker", $$EmojiPicker, { "customEmojis": customEmojis, "data-astro-cid-ls3x3q4s": true })} ` }));
}, "/home/runner/work/petto-web/petto-web/src/components/DashResponders.astro", void 0);

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$SelfRoles = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$SelfRoles;
  const { id } = Astro2.params;
  const botToken = getEnv(Astro2, "DISCORD_TOKEN");
  const apiUrl = getEnv(Astro2, "PETTO_BOT_API_URL");
  const apiKey = getEnv(Astro2, "PETTO_BOT_API_SECRET");
  const auth = await getGuildSession(Astro2, id);
  if ("redirect" in auth) return Astro2.redirect(auth.redirect);
  const { session } = auth;
  if (!botToken || !apiUrl || !apiKey) return Astro2.redirect("/dash/manage?error=server_not_configured");
  const apiHeaders = { apikey: apiKey, Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" };
  const premium = await guildHasPremium(apiUrl, apiHeaders, id);
  const responderLimit = planLimits(premium).buttonResponders;
  const panelLimit = planLimits(premium).componentPanels;
  const snowflake = /^\d{15,25}$/;
  const NAME = /^[a-z0-9_-]{1,60}$/;
  const STYLES = ["primary", "secondary", "success", "danger"];
  const cleanName = (value) => String(value ?? "").trim().toLowerCase().replace(/\s+/g, "-");
  const roleList = (form, field) => [...new Set(form.getAll(field).map(String).filter((value) => snowflake.test(value)))].slice(0, 10);
  const count = async (table) => Number((await fetch(`${apiUrl}/rest/v1/${table}?guild_id=eq.${id}&select=id`, { headers: { ...apiHeaders, Prefer: "count=exact", Range: "0-0" } })).headers.get("content-range")?.split("/")[1] ?? 0);
  const upsert = (table, body) => fetch(`${apiUrl}/rest/v1/${table}?on_conflict=guild_id,name`, { method: "POST", headers: { ...apiHeaders, Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(body) });
  let notice = "";
  let saved = false;
  if (Astro2.request.method === "POST") {
    const form = await Astro2.request.formData();
    const action = String(form.get("action") ?? "");
    const name = cleanName(form.get("name"));
    await ensureGuildRow(apiUrl, apiHeaders, id);
    if (action === "delete_responder" || action === "delete_panel") {
      const table = action === "delete_responder" ? "button_responders" : "component_panels";
      saved = (await fetch(`${apiUrl}/rest/v1/${table}?guild_id=eq.${id}&name=eq.${encodeURIComponent(name)}`, { method: "DELETE", headers: apiHeaders })).ok;
    } else if (!NAME.test(name)) {
      notice = "bad_name";
    } else if (action === "save_responder") {
      const exists = (await (await fetch(`${apiUrl}/rest/v1/button_responders?guild_id=eq.${id}&name=eq.${encodeURIComponent(name)}&select=id`, { headers: apiHeaders })).json()).length > 0;
      if (!exists && await count("button_responders") >= responderLimit) {
        notice = "responder_limit";
      } else {
        const style = String(form.get("style") ?? "secondary");
        const emoji = String(form.get("emoji") ?? "").trim();
        const replyTemplates = [...new Set(form.getAll("reply_templates").map((value) => String(value).trim()).filter((value) => NAME.test(value)))].slice(0, 10);
        saved = (await upsert("button_responders", {
          guild_id: id,
          name,
          label: String(form.get("label") ?? "").trim().slice(0, 80),
          emoji: emoji && emoji.length <= 64 && !/\s/.test(emoji) ? emoji : null,
          style: STYLES.includes(style) ? style : "secondary",
          reply: String(form.get("reply") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 2e3),
          reply_template: replyTemplates[0] ?? null,
          reply_templates: replyTemplates,
          notification_enabled: form.get("notification_enabled") === "on",
          give_role_ids: roleList(form, "give_role_ids"),
          remove_role_ids: roleList(form, "remove_role_ids"),
          required_role_ids: roleList(form, "required_role_ids"),
          toggle: form.get("toggle") === "on",
          delete_message: form.get("delete_message") === "on",
          react_emoji: ((value) => value && value.length <= 64 && !/\s/.test(value) ? value : null)(String(form.get("react_emoji") ?? "").trim()),
          send_channel_id: /^\d{15,25}$/.test(String(form.get("send_channel_id") ?? "")) ? String(form.get("send_channel_id")) : null,
          created_by: session.userId
        })).ok;
      }
    } else if (action === "save_panel") {
      const exists = (await (await fetch(`${apiUrl}/rest/v1/component_panels?guild_id=eq.${id}&name=eq.${encodeURIComponent(name)}&select=id`, { headers: apiHeaders })).json()).length > 0;
      if (!exists && await count("component_panels") >= panelLimit) {
        notice = "panel_limit";
      } else {
        const kind = String(form.get("kind") ?? "buttons") === "select" ? "select" : "buttons";
        const items = [...new Set(form.getAll("responders").map((value) => cleanName(value)).filter((value) => NAME.test(value)))].slice(0, 25);
        const body = {
          guild_id: id,
          name,
          kind,
          content: String(form.get("content") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 2e3),
          embed_template: String(form.get("embed_template") ?? "").trim().slice(0, 100) || null,
          responders: items,
          placeholder: String(form.get("placeholder") ?? "").trim().slice(0, 100),
          exclusive: form.get("exclusive") === "on"
        };
        saved = (await upsert("component_panels", body)).ok;
      }
    }
  }
  const customEmojisPromise = getGuildEmojis(id, botToken);
  const [guildInfo, identity, respondersRes, panelsRes, rolesRes, templatesRes, channelsRes] = await Promise.all([
    getGuildInfo(id, botToken),
    getBotIdentity(id, botToken, Astro2.request).catch(() => null),
    fetch(`${apiUrl}/rest/v1/button_responders?guild_id=eq.${id}&select=*&order=name.asc&limit=600`, { headers: apiHeaders }),
    fetch(`${apiUrl}/rest/v1/component_panels?guild_id=eq.${id}&select=*&order=name.asc&limit=150`, { headers: apiHeaders }),
    getGuildList(Astro2, id, botToken, "roles"),
    fetch(`${apiUrl}/rest/v1/embed_templates?guild_id=eq.${id}&select=name,data&order=name.asc`, { headers: apiHeaders }),
    getGuildList(Astro2, id, botToken, "channels")
  ]);
  if (!guildInfo) return Astro2.redirect("/dash/manage?error=bot_not_in_guild");
  const ready = respondersRes.ok && panelsRes.ok;
  const responders = ready ? (await respondersRes.json()).map((row) => ({
    name: row.name,
    label: row.label,
    emoji: row.emoji ?? "",
    style: row.style,
    reply: row.reply,
    replyTemplate: row.reply_template ?? "",
    replyTemplates: row.reply_templates ?? (row.reply_template ? [row.reply_template] : []),
    notificationEnabled: row.notification_enabled !== false,
    give: row.give_role_ids ?? [],
    remove: row.remove_role_ids ?? [],
    required: row.required_role_ids ?? [],
    toggle: Boolean(row.toggle),
    deleteMessage: Boolean(row.delete_message),
    reactEmoji: row.react_emoji ?? "",
    sendChannelId: row.send_channel_id ?? ""
  })) : [];
  const panels = ready ? (await panelsRes.json()).map((row) => ({
    name: row.name,
    kind: row.kind,
    content: row.content,
    embedTemplate: row.embed_template ?? "",
    responders: row.responders ?? [],
    placeholder: row.placeholder,
    exclusive: Boolean(row.exclusive),
    channelId: row.channel_id ?? ""
  })) : [];
  const roles = (rolesRes.ok ? await rolesRes.json() : []).filter((r) => r.name !== "@everyone" && !r.managed).sort((a, b) => b.position - a.position).map((r) => ({ id: r.id, name: r.name }));
  const channels = (channelsRes.ok ? await channelsRes.json() : []).filter((ch) => [0, 5, 10, 11, 12].includes(ch.type)).sort((a, b) => a.position - b.position).map((ch) => ({ id: ch.id, name: ch.name }));
  const embedTemplates = (templatesRes.ok ? await templatesRes.json() : []).map((row) => ({ name: row.name, v2: isV2Data(row.data), data: row.data }));
  const customEmojis = await customEmojisPromise;
  return renderTemplate`${renderComponent($$result, "DashResponders", $$DashResponders, { "customEmojis": customEmojis, "user": session, "guildId": id, "guildName": guildInfo.name, "guildIcon": guildInfo.icon ?? "/assets/mascot-icon.webp", "botName": identity?.name ?? "Petto", "botIcon": identity?.icon ?? "/assets/bot-avatar.png", "responders": responders, "panels": panels, "roles": roles, "channels": channels, "embedTemplates": embedTemplates, "limits": { responders: responderLimit, panels: panelLimit }, "premium": premium, "ready": ready, "saved": saved, "notice": notice })}`;
}, "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/self-roles.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/self-roles.astro";
const $$url = "/dash/guild/[id]/self-roles";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$SelfRoles,
  file: $$file,
  prerender,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
