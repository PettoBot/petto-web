// Global Rich Discord Message Editor for Petto Dashboard.
// Turns any multiline `textarea[data-ac]` into a live Vetox/Discord-style rich input
// that renders channel pills (with Discord SVG icons by channel type), uncolored role pills,
// blue variable pills, inline markdown (**bold**, *italic*, __underline__, ~~strike~~, ||spoiler||),
// custom emojis, and smart `> ` quotes (Enter continues quote, Backspace removes quote keeping newline)
// while keeping the underlying <textarea> 100% synced in raw Discord markdown syntax.

export interface RichLookupData {
  roles: { id: string; name: string; color?: string }[];
  channels: { id: string; name: string; type?: number }[];
  emojis: { id: string; name: string; animated?: boolean }[];
  users?: Record<string, string>;
  onMissingUser?: (userId: string) => void;
}

export interface RichEditorHandle {
  ed: HTMLDivElement;
  syncFromField: () => void;
  applyEdit: (nextRaw: string, caretStart: number, caretEnd?: number) => void;
  getCaretRect: () => DOMRect | null;
}

const DC_CH_SVG: Record<string, string> = {
  text: '<svg class="dgl-rt-ico" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.89 21c-.31 0-.55-.28-.49-.59L6 17H2.6c-.31 0-.55-.28-.49-.59l.17-1c.04-.24.25-.41.49-.41h3.58l1.06-6H4c-.31 0-.55-.28-.49-.59l.17-1c.04-.24.25-.41.49-.41h3.58l.64-3.59c.04-.24.25-.41.49-.41h.99c.31 0 .55.28.49.59L9.76 7h6l.64-3.59c.04-.24.25-.41.49-.41h.99c.31 0 .55.28.49.59L17.76 7h3.4c.31 0 .55.28.49.59l-.17 1c-.04.24-.25.41-.49.41h-3.58l-1.06 6h3.4c.31 0 .55.28.49.59l-.17 1c-.04.24-.25.41-.49.41H16l-.64 3.59c-.04.24-.25.41-.49.41h-.99c-.31 0-.55-.28-.49-.59L14 17H8l-.64 3.59c-.04.24-.25.41-.49.41h-.98ZM9.41 9l-1.06 6h6l1.06-6h-6Z"/></svg>',
  voice: '<svg class="dgl-rt-ico" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a1 1 0 0 0-1-1h-.06a1 1 0 0 0-.74.32L5.92 7H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2.92l4.28 4.68a1 1 0 0 0 .74.32H11a1 1 0 0 0 1-1V3ZM15.1 20.75c-.58.14-1.1-.33-1.1-.92v-.03c0-.5.37-.92.85-1.05a7 7 0 0 0 0-13.5A1.11 1.11 0 0 1 14 4.2v-.03c0-.6.52-1.06 1.1-.92a9 9 0 0 1 0 17.5Z"/><path d="M15.16 16.51c-.57.28-1.16-.2-1.16-.83v-.14c0-.43.28-.8.63-1.02a3 3 0 0 0 0-5.04c-.35-.23-.63-.6-.63-1.02v-.14c0-.63.59-1.1 1.16-.83a5 5 0 0 1 0 9.02Z"/></svg>',
  announcement: '<svg class="dgl-rt-ico" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.55 3.18A1.5 1.5 0 0 1 21 4.67v14.66a1.5 1.5 0 0 1-1.94 1.43l-11.5-3.57A1 1 0 0 1 6.86 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.86a1 1 0 0 1 .7-.19l11.5-3.57c.16-.05.33-.07.49-.06ZM5 17h3v3.5a1.5 1.5 0 0 1-3 0V17Z"/></svg>',
  forum: '<svg class="dgl-rt-ico" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.91 12.98a5.45 5.45 0 0 1 2.18 6.2c-.1.33-.09.68.1.96l.83 1.32a1 1 0 0 1-.84 1.54h-5.5A5.6 5.6 0 0 1 10 17.5a5.6 5.6 0 0 1 5.68-5.5c1.2 0 2.32.36 3.23.98Z"/><path d="M19.24 10.86c.32.16.72-.02.74-.38L20 10c0-4.42-4.03-8-9-8s-9 3.58-9 8c0 1.5.47 2.91 1.28 4.11.14.21.12.49-.06.67l-1.51 1.51A1 1 0 0 0 2.4 18h5.1a.5.5 0 0 0 .49-.5c0-4.2 3.5-7.5 7.68-7.5 1.28 0 2.5.3 3.57.86Z"/></svg>',
};

function channelIconFor(type?: number): string {
  if (type === 2 || type === 13) return DC_CH_SVG.voice;
  if (type === 5) return DC_CH_SVG.announcement;
  if (type === 15 || type === 16) return DC_CH_SVG.forum;
  return DC_CH_SVG.text;
}

function escHtml(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
}

function escAttr(s: string): string {
  return escHtml(s).replace(/'/g, '&#39;');
}

const nativeTextareaSetter = typeof HTMLTextAreaElement !== 'undefined'
  ? Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
  : null;

function setFieldValue(field: HTMLTextAreaElement, next: string) {
  if (field.value === next) return;
  if (nativeTextareaSetter) nativeTextareaSetter.call(field, next);
  else field.value = next;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

// Combined token regex for inline rich rendering.
// Intentionally does NOT match # headings or `code` / ```codeblocks``` (kept as plain text).
const TOKEN_RE = new RegExp(
  [
    '(<#(\\d{15,25})>)',                                 // 1,2: channel mention
    '(<@&(\\d{15,25})>)',                                // 3,4: role mention
    '(<@!?(\\d{15,25})>)',                               // 5,6: user mention
    '(<(a?):(\\w{1,64}):(\\d{15,25})>)',                 // 7,8,9,10: custom emoji
    '(@(?:everyone|here)\\b)',                           // 11: @everyone / @here
    '(\\{[a-zA-Z0-9_.:|-]{1,64}\\})',                    // 12: Petto {variable}
    '(\\*\\*(?!\\s)([^\\n*]+?(?:\\*(?!\\*)[^\\n*]*)*)(?<!\\s)\\*\\*)', // 13,14: **bold**
    '(__(?!\\s)([^\\n_]+?)(?<!\\s)__)',                  // 15,16: __underline__
    '(~~(?!\\s)([^\\n~]+?)(?<!\\s)~~)',                  // 17,18: ~~strike~~
    '(\\|\\|(?!\\s)([^\\n|]+?)(?<!\\s)\\|\\|)',          // 19,20: ||spoiler||
    '((?<!\\*)\\*(?!\\s|\\*)([^\\n*]+?)(?<!\\s)\\*(?!\\*))', // 21,22: *italic*
  ].join('|'),
  'g',
);

function renderInlineTokens(lineText: string, data: RichLookupData): string {
  if (!lineText) return '<br>';
  const roleMap = new Map(data.roles.map((r) => [String(r.id), r.name]));
  const chMap = new Map(data.channels.map((c) => [String(c.id), c]));

  let out = '';
  let last = 0;
  TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TOKEN_RE.exec(lineText))) {
    if (m.index > last) out += escHtml(lineText.slice(last, m.index));
    const raw = m[0];
    if (m[2]) {
      // Channel mention
      const ch = chMap.get(m[2]);
      const name = ch ? ch.name : 'channel';
      out += `<span class="dgl-rt-pill dgl-rt-ch" contenteditable="false" data-raw="${escAttr(raw)}">${channelIconFor(ch?.type)}<span>${escHtml(name)}</span></span>`;
    } else if (m[4]) {
      // Role mention (intentionally uncolored neutral Discord pill)
      const name = roleMap.get(m[4]) ?? 'role';
      out += `<span class="dgl-rt-pill dgl-rt-role" contenteditable="false" data-raw="${escAttr(raw)}">@${escHtml(name)}</span>`;
    } else if (m[6]) {
      // User mention -> resolve real member name from cache, or request lookup
      const uid = m[6];
      const uname = data.users?.[uid];
      if (!uname && data.onMissingUser) data.onMissingUser(uid);
      out += `<span class="dgl-rt-pill dgl-rt-role" contenteditable="false" data-raw="${escAttr(raw)}">@${escHtml(uname || uid)}</span>`;
    } else if (m[10]) {
      // Custom Discord emoji
      const ext = m[8] === 'a' ? 'gif' : 'png';
      out += `<span class="dgl-rt-emoji" contenteditable="false" data-raw="${escAttr(raw)}"><img src="https://cdn.discordapp.com/emojis/${escAttr(m[10])}.${ext}?size=32" alt=":${escAttr(m[9])}:"></span>`;
    } else if (m[11]) {
      // @everyone / @here
      out += `<span class="dgl-rt-pill dgl-rt-role" contenteditable="false" data-raw="${escAttr(raw)}">${escHtml(raw)}</span>`;
    } else if (m[12]) {
      // Variable -> blue pill
      out += `<span class="dgl-rt-pill dgl-rt-var" contenteditable="false" data-raw="${escAttr(raw)}">${escHtml(raw)}</span>`;
    } else if (m[14] !== undefined) {
      out += `<strong class="dgl-rt-md" data-md="**">${escHtml(m[14])}</strong>`;
    } else if (m[16] !== undefined) {
      out += `<u class="dgl-rt-md" data-md="__">${escHtml(m[16])}</u>`;
    } else if (m[18] !== undefined) {
      out += `<s class="dgl-rt-md" data-md="~~">${escHtml(m[18])}</s>`;
    } else if (m[20] !== undefined) {
      out += `<span class="dgl-rt-md dgl-rt-spoiler" data-md="||">${escHtml(m[20])}</span>`;
    } else if (m[22] !== undefined) {
      out += `<em class="dgl-rt-md" data-md="*">${escHtml(m[22])}</em>`;
    } else {
      out += escHtml(raw);
    }
    last = m.index + raw.length;
  }
  if (last < lineText.length) out += escHtml(lineText.slice(last));
  return out || '<br>';
}

function rawToRichHtml(raw: string, data: RichLookupData): string {
  // Split by real newlines AND keep `{newline}` visual line breaks so templates using `{newline}` wrap downward like the preview.
  const segments: { text: string; sep: '\n' | '{newline}' | '' }[] = [];
  const normalized = raw.replace(/\r\n?/g, '\n');
  const sepRe = /\n|\{\s*newline\s*\}/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = sepRe.exec(normalized))) {
    const sep = m[0] === '\n' ? '\n' : '{newline}';
    segments.push({ text: normalized.slice(last, m.index), sep });
    last = m.index + m[0].length;
  }
  segments.push({ text: normalized.slice(last), sep: '' });

  return segments.map((seg) => {
    const line = seg.text;
    const isQuote = line.startsWith('> ');
    const body = isQuote ? line.slice(2) : line;
    const inner = renderInlineTokens(body, data);
    const sepAttr = seg.sep === '{newline}' ? ' data-sep="nl"' : '';
    return `<div class="dgl-rt-line${isQuote ? ' is-quote' : ''}"${isQuote ? ' data-quote="1"' : ''}${sepAttr}>${inner}</div>`;
  }).join('');
}

/** Serializes a single node back into raw Discord markdown text. */
function serializeNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? '').replace(/\u200B/g, '');
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as HTMLElement;
  if (el.tagName === 'BR') return '';
  const raw = el.getAttribute('data-raw');
  if (raw !== null) return raw;
  const md = el.getAttribute('data-md');
  let inner = '';
  for (const child of Array.from(el.childNodes)) inner += serializeNode(child);
  if (md) return inner ? `${md}${inner}${md}` : '';
  return inner;
}

/** Serializes the entire rich editor back into raw Discord markdown text. */
function serializeEditor(ed: HTMLElement): string {
  const children = Array.from(ed.childNodes);
  if (!children.length) return '';
  const parts: { text: string; sep: string }[] = [];
  let inlineBuf = '';
  const flushBuf = () => {
    if (inlineBuf) { parts.push({ text: inlineBuf, sep: '\n' }); inlineBuf = ''; }
  };
  for (const child of children) {
    if (child.nodeType === Node.ELEMENT_NODE) {
      const el = child as HTMLElement;
      if (el.tagName === 'DIV' || el.tagName === 'P') {
        flushBuf();
        const isQuote = el.getAttribute('data-quote') === '1' || el.classList.contains('is-quote');
        const sep = el.getAttribute('data-sep') === 'nl' ? '{newline}' : '\n';
        let lineText = '';
        for (const sub of Array.from(el.childNodes)) lineText += serializeNode(sub);
        parts.push({ text: isQuote ? `> ${lineText}` : lineText, sep });
        continue;
      }
      if (el.tagName === 'BR') {
        flushBuf();
        parts.push({ text: '', sep: '\n' });
        continue;
      }
    }
    inlineBuf += serializeNode(child);
  }
  flushBuf();
  let out = '';
  for (let i = 0; i < parts.length; i += 1) {
    out += parts[i].text;
    if (i < parts.length - 1) out += parts[i].sep;
  }
  return out;
}

/** Computes the raw character offset of a DOM (node, offset) inside `ed`. */
function rawOffsetAt(ed: HTMLElement, targetNode: Node, targetOffset: number): number {
  let total = 0;
  let found = false;

  function walkLine(el: HTMLElement) {
    const isQuote = el.getAttribute('data-quote') === '1' || el.classList.contains('is-quote');
    if (isQuote) total += 2;
    walkChildren(el);
  }

  function walkChildren(parent: Node) {
    const list = Array.from(parent.childNodes);
    for (let i = 0; i < list.length; i += 1) {
      if (parent === targetNode && i === targetOffset) { found = true; return; }
      const child = list[i];
      if (child === targetNode) {
        if (child.nodeType === Node.TEXT_NODE) {
          total += (child.textContent ?? '').slice(0, targetOffset).replace(/\u200B/g, '').length;
          found = true;
          return;
        }
        const el = child as HTMLElement;
        if (el.getAttribute('data-raw') !== null) {
          if (targetOffset > 0) total += (el.getAttribute('data-raw') ?? '').length;
          found = true;
          return;
        }
        const md = el.getAttribute('data-md');
        if (md) total += md.length;
        walkChildren(el);
        if (found) return;
        if (md) total += md.length;
        return;
      }
      if (child.nodeType === Node.TEXT_NODE) {
        total += (child.textContent ?? '').replace(/\u200B/g, '').length;
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        const raw = el.getAttribute('data-raw');
        if (raw !== null) {
          if (el.contains(targetNode)) { total += raw.length; found = true; return; }
          total += raw.length;
        } else {
          const md = el.getAttribute('data-md');
          if (el.contains(targetNode)) {
            if (md) total += md.length;
            walkChildren(el);
            return;
          }
          total += serializeNode(el).length;
        }
      }
    }
    if (parent === targetNode && targetOffset >= list.length) { found = true; }
  }

  const top = Array.from(ed.childNodes);
  for (let i = 0; i < top.length; i += 1) {
    if (ed === targetNode && i === targetOffset) { found = true; break; }
    const child = top[i];
    if (i > 0) {
      const prevEl = top[i - 1] as HTMLElement | undefined;
      total += prevEl?.nodeType === Node.ELEMENT_NODE && prevEl.getAttribute?.('data-sep') === 'nl' ? 9 : 1; // '{newline}'.length === 9
    }
    if (child.nodeType === Node.ELEMENT_NODE && ((child as HTMLElement).tagName === 'DIV' || (child as HTMLElement).tagName === 'P')) {
      const el = child as HTMLElement;
      if (el === targetNode || el.contains(targetNode)) {
        walkLine(el);
        break;
      }
      const isQuote = el.getAttribute('data-quote') === '1' || el.classList.contains('is-quote');
      if (isQuote) total += 2;
      for (const sub of Array.from(el.childNodes)) total += serializeNode(sub).length;
    } else if (child === targetNode) {
      if (child.nodeType === Node.TEXT_NODE) total += (child.textContent ?? '').slice(0, targetOffset).replace(/\u200B/g, '').length;
      found = true;
      break;
    } else {
      total += serializeNode(child).length;
    }
  }
  return total;
}

/** Places the browser Selection caret at a given raw character offset inside `ed`. */
function setCaretAtRawOffset(ed: HTMLElement, rawPos: number) {
  const sel = window.getSelection();
  if (!sel) return;
  let remaining = Math.max(0, rawPos);
  const lines = Array.from(ed.children) as HTMLElement[];
  if (!lines.length) {
    const r = document.createRange();
    r.selectNodeContents(ed);
    r.collapse(false);
    sel.removeAllRanges();
    sel.addRange(r);
    return;
  }

  for (let li = 0; li < lines.length; li += 1) {
    const line = lines[li];
    const isQuote = line.getAttribute('data-quote') === '1' || line.classList.contains('is-quote');
    let lineLen = isQuote ? 2 : 0;
    for (const sub of Array.from(line.childNodes)) lineLen += serializeNode(sub).length;

    if (remaining <= lineLen || li === lines.length - 1) {
      if (isQuote) remaining = Math.max(0, remaining - 2);
      const r = document.createRange();
      const placed = placeInside(line, remaining, r);
      if (!placed) {
        r.selectNodeContents(line);
        r.collapse(false);
      }
      sel.removeAllRanges();
      sel.addRange(r);
      return;
    }
    const sepLen = line.getAttribute('data-sep') === 'nl' ? 9 : 1;
    remaining -= lineLen + sepLen; // +1 for newline or +9 for {newline}
  }
}

function placeInside(parent: Node, offset: number, range: Range): boolean {
  let rem = offset;
  const list = Array.from(parent.childNodes);
  for (let i = 0; i < list.length; i += 1) {
    const child = list[i];
    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.textContent ?? '';
      if (rem <= text.length) {
        range.setStart(child, rem);
        range.collapse(true);
        return true;
      }
      rem -= text.length;
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const el = child as HTMLElement;
      if (el.tagName === 'BR') {
        range.setStart(parent, i);
        range.collapse(true);
        return true;
      }
      const raw = el.getAttribute('data-raw');
      if (raw !== null) {
        if (rem === 0) {
          range.setStart(parent, i);
          range.collapse(true);
          return true;
        }
        if (rem <= raw.length) {
          range.setStart(parent, i + 1);
          range.collapse(true);
          return true;
        }
        rem -= raw.length;
      } else {
        const md = el.getAttribute('data-md');
        const fullLen = serializeNode(el).length;
        if (rem <= fullLen) {
          if (md) {
            const innerRem = Math.max(0, rem - md.length);
            if (placeInside(el, innerRem, range)) return true;
          } else if (placeInside(el, rem, range)) {
            return true;
          }
          range.setStart(parent, i + 1);
          range.collapse(true);
          return true;
        }
        rem -= fullLen;
      }
    }
  }
  return false;
}

const TRIGGER_CHARS = new Set(['>', '}', '*', '_', '~', '|', ' ']);

/**
 * Attaches the rich live Discord editor to a multiline `<textarea data-ac>`.
 * Returns a handle used by `DashAutocomplete.astro` for autocomplete, toolbar & caret positioning.
 */
export function attachRichEditor(
  field: HTMLTextAreaElement,
  getData: () => RichLookupData,
  onRichInput: (field: HTMLTextAreaElement) => void,
): RichEditorHandle {
  const ed = document.createElement('div');
  ed.className = 'dgl-rich-ed';
  ed.contentEditable = 'true';
  ed.spellcheck = true;
  ed.setAttribute('role', 'textbox');
  ed.setAttribute('aria-multiline', 'true');
  if (field.placeholder) ed.setAttribute('data-placeholder', field.placeholder);
  if (field.getAttribute('aria-label')) ed.setAttribute('aria-label', field.getAttribute('aria-label')!);

  field.classList.add('dgl-rich-native');
  field.tabIndex = -1;
  field.setAttribute('aria-hidden', 'true');
  field.parentNode?.insertBefore(ed, field.nextSibling);

  let lastRaw = field.value ?? '';
  let syncingFromRich = false;

  function render(raw: string, restoreCaret?: number) {
    lastRaw = raw;
    ed.innerHTML = rawToRichHtml(raw, getData());
    ed.classList.toggle('is-empty', raw.length === 0);
    if (restoreCaret !== undefined && document.activeElement === ed) {
      setCaretAtRawOffset(ed, restoreCaret);
    }
  }

  function currentRawCaret(): { start: number; end: number } {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !ed.contains(sel.anchorNode)) {
      return { start: field.selectionStart || 0, end: field.selectionEnd || 0 };
    }
    const range = sel.getRangeAt(0);
    const start = rawOffsetAt(ed, range.startContainer, range.startOffset);
    const end = range.collapsed ? start : rawOffsetAt(ed, range.endContainer, range.endOffset);
    return { start, end };
  }

  function pushToField(nextRaw: string, caretStart: number, caretEnd = caretStart) {
    lastRaw = nextRaw;
    syncingFromRich = true;
    setFieldValue(field, nextRaw);
    try { field.setSelectionRange(caretStart, caretEnd); } catch { /* ignore */ }
    syncingFromRich = false;
    ed.classList.toggle('is-empty', nextRaw.length === 0);
    onRichInput(field);
  }

  function applyEdit(nextRaw: string, caretStart: number, caretEnd = caretStart) {
    render(nextRaw);
    pushToField(nextRaw, caretStart, caretEnd);
    ed.focus({ preventScroll: true });
    setCaretAtRawOffset(ed, caretStart);
  }

  // Initial render
  render(lastRaw);

  // Sync when user types inside the rich editor
  ed.addEventListener('input', (ev) => {
    const ie = ev as InputEvent;
    if (ie.isComposing) return;
    const raw = serializeEditor(ed);
    const { start, end } = currentRawCaret();
    pushToField(raw, start, end);

    // Re-render into rich pills/formatting when a delimiter/token just finished or on paste
    const ch = ie.data ? ie.data.slice(-1) : '';
    const justCompletedQuote = ch === ' ' && (raw.slice(Math.max(0, start - 2), start) === '> ');
    const shouldReformat =
      justCompletedQuote ||
      (ch && TRIGGER_CHARS.has(ch) && ch !== ' ') ||
      ie.inputType === 'insertFromPaste' ||
      ie.inputType === 'insertReplacementText';

    if (shouldReformat) {
      render(raw, start);
    }
  });

  // Smart Enter (continue quote) & Backspace (remove quote keeping newline)
  ed.addEventListener('keydown', (ev) => {
    if (ev.defaultPrevented || ev.isComposing) return;

    if (ev.key === 'Enter' && !ev.shiftKey) {
      const raw = serializeEditor(ed);
      const { start, end } = currentRawCaret();
      const lineStart = raw.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      if (raw.slice(lineStart, lineStart + 2) === '> ') {
        ev.preventDefault();
        const nextRaw = raw.slice(0, start) + '\n> ' + raw.slice(end);
        applyEdit(nextRaw, start + 3);
      }
      return;
    }

    if (ev.key === 'Backspace') {
      const raw = serializeEditor(ed);
      const { start, end } = currentRawCaret();
      if (start !== end) return;
      const lineStart = raw.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      // Caret is right at the start of a quoted line (immediately after `> `):
      // remove the quote prefix ONLY, keeping the newline before it intact!
      if (start === lineStart + 2 && raw.slice(lineStart, lineStart + 2) === '> ') {
        ev.preventDefault();
        const nextRaw = raw.slice(0, lineStart) + raw.slice(lineStart + 2);
        applyEdit(nextRaw, lineStart);
      }
    }
  });

  // Plain-text paste so formatted HTML from external sites never corrupts the editor
  ed.addEventListener('paste', (ev) => {
    ev.preventDefault();
    const text = ev.clipboardData?.getData('text/plain') ?? '';
    if (!text) return;
    const raw = serializeEditor(ed);
    const { start, end } = currentRawCaret();
    const nextRaw = raw.slice(0, start) + text + raw.slice(end);
    applyEdit(nextRaw, start + text.length);
  });

  // Keep field selection synced on clicks / arrow keys inside `ed`
  const syncSelection = () => {
    const { start, end } = currentRawCaret();
    try { field.setSelectionRange(start, end); } catch { /* ignore */ }
  };
  ed.addEventListener('keyup', syncSelection);
  ed.addEventListener('mouseup', syncSelection);
  ed.addEventListener('focus', () => {
    if (field.value !== lastRaw) render(field.value);
    syncSelection();
  });

  // External changes to `field` (Discard bar, form.reset(), template load, React state switch)
  const syncFromField = () => {
    if (syncingFromRich) return;
    if (field.value !== lastRaw) render(field.value);
  };
  field.addEventListener('input', syncFromField);
  field.addEventListener('change', syncFromField);
  field.addEventListener('dgl:rich-sync', syncFromField);
  if (field.form) {
    field.form.addEventListener('reset', () => {
      requestAnimationFrame(() => render(field.value));
    });
  }

  // If a label points to `field.id`, clicking it focuses `ed`
  if (field.id) {
    document.querySelectorAll(`label[for="${CSS.escape(field.id)}"]`).forEach((lbl) => {
      lbl.addEventListener('click', (e) => { e.preventDefault(); ed.focus(); });
    });
  }

  return {
    ed,
    syncFromField: () => render(field.value, document.activeElement === ed ? currentRawCaret().start : undefined),
    applyEdit,
    getCaretRect: () => {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !ed.contains(sel.anchorNode)) return ed.getBoundingClientRect();
      const range = sel.getRangeAt(0).cloneRange();
      range.collapse(true);
      const rects = range.getClientRects();
      if (rects.length) return rects[0];
      const rect = range.getBoundingClientRect();
      return rect.width || rect.height ? rect : ed.getBoundingClientRect();
    },
  };
}
