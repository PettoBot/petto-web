import { s as silentMentions } from './silentMention_BDANQeyB.mjs';

const esc = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function timestamp(seconds, style, now, locale) {
  const date = new Date(seconds * 1e3);
  if (style === "R") {
    const diff = (seconds * 1e3 - now) / 1e3;
    const units = [["year", 31536e3], ["month", 2592e3], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]];
    const [unit, size] = units.find(([, s]) => Math.abs(diff) >= s) ?? units[units.length - 1];
    return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(Math.round(diff / size), unit);
  }
  const options = style === "F" ? { dateStyle: "full", timeStyle: "short" } : style === "f" ? { dateStyle: "long", timeStyle: "short" } : style === "t" ? { timeStyle: "short" } : style === "T" ? { timeStyle: "medium" } : style === "d" ? { dateStyle: "short" } : { dateStyle: "long" };
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "America/Bogota" }).format(date);
}
const emojiUrl = (id, animated = false) => `/assets/shots/emoji/${id}.${animated ? "gif" : "png"}`;
function inlineMarkdown(text, context = {}) {
  const { now = Date.now(), locale = "en", names = {} } = context;
  let html = esc(text);
  const kept = [];
  const keep = (value) => `\0${kept.push(value) - 1}\0`;
  html = html.replace(/`([^`]+)`/g, (_, code) => keep(`<code>${code}</code>`));
  html = html.replace(/&lt;t:(\d+)(?::([a-zA-Z]))?&gt;/g, (_, seconds, style) => keep(`<span class="ds-time">${esc(timestamp(Number(seconds), style ?? "f", now, locale))}</span>`));
  html = html.replace(/&lt;(a?):([\w]+):(\d+)&gt;/g, (_, animated, name, id) => keep(`<img class="ds-emoji" src="${context.emojiUrl?.(id, animated === "a") ?? emojiUrl(id, animated === "a")}" alt=":${name}:" title=":${name}:" loading="lazy" />`));
  html = silentMentions(html, {
    pill: (label) => keep(`<span class="ds-mention">${label}</span>`),
    id: (kind, id) => esc(names[id] ?? (kind === "channel" ? "channel" : kind === "role" ? "role" : "member"))
  });
  html = html.replace(/&lt;@(?:!|&amp;)?(\d+)&gt;/g, (_, id) => keep(`<span class="ds-mention">@${esc(names[id] ?? "member")}</span>`));
  html = html.replace(/&lt;#(\d+)&gt;/g, (_, id) => keep(`<span class="ds-mention">#${esc(names[id] ?? "channel")}</span>`));
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) => keep(`<a class="ds-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`));
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>").replace(/__(.+?)__/g, "<u>$1</u>");
  return html.replace(/\u0000(\d+)\u0000/g, (_, index) => kept[Number(index)]);
}
function markdown(text, context = {}) {
  const out = [];
  const lines = String(text ?? "").split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const code = [];
      for (i += 1; i < lines.length && !lines[i].startsWith("```"); i += 1) code.push(lines[i]);
      out.push(`<pre class="ds-pre">${esc(code.join("\n"))}</pre>`);
      continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      out.push(`<div class="ds-h ds-h${heading[1].length}">${inlineMarkdown(heading[2], context)}</div>`);
      continue;
    }
    const small = /^-#\s+(.*)$/.exec(line);
    if (small) {
      out.push(`<div class="ds-small">${inlineMarkdown(small[1], context)}</div>`);
      continue;
    }
    const item = /^[-*]\s+(.*)$/.exec(line);
    if (item) {
      out.push(`<div class="ds-li">${inlineMarkdown(item[1], context)}</div>`);
      continue;
    }
    out.push(line.trim() ? `<div class="ds-p">${inlineMarkdown(line, context)}</div>` : '<div class="ds-gap"></div>');
  }
  return out.join("");
}

export { emojiUrl as e, inlineMarkdown as i, markdown as m };
