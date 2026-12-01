import { t } from './t';
import { VARIABLE_GROUPS, type VarGroup } from './variables';
interface Props {
  targetRef: React.RefObject<HTMLTextAreaElement | HTMLInputElement>;
  onChange: (value: string) => void;
  variables?: VarGroup[] | null;
}

const WRAPS: { label: string; before: string; after: string; title: string }[] = [
  { label: 'B', before: '**', after: '**', title: t('Bold') },
  { label: 'I', before: '*', after: '*', title: t('Italic') },
  { label: 'U', before: '__', after: '__', title: t('Underline') },
  { label: 'S', before: '~~', after: '~~', title: t('Strikethrough') },
  { label: '</>', before: '`', after: '`', title: t('Inline code') },
  { label: '{}', before: '```\n', after: '\n```', title: t('Code block') },
  { label: '||', before: '||', after: '||', title: t('Spoiler') },
  { label: '"', before: '> ', after: '', title: t('Quote') },
];

/** Adds formatting, emoji, and variable tokens to the field currently being edited. */
export default function FormatToolbar({ targetRef, onChange, variables }: Props) {
  const groups = variables && variables.length > 0 ? variables : VARIABLE_GROUPS;

  function insertVariable(token: string, select: HTMLSelectElement) {
    const el = targetRef.current;
    if (!el || !token) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    const before = el.value.slice(0, start);
    const pad = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
    const insert = `${pad}${token}`;
    onChange(before + insert + el.value.slice(end));
    select.selectedIndex = 0;
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + insert.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function applyWrap(before: string, after: string) {
    const el = targetRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const value = el.value;
    const selected = value.slice(start, end) || 'text';
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function openEmojiPicker() {
    const el = targetRef.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const before = el.value.slice(0, start);
    const pad = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
    const insert = `${pad}:`;
    const next = before + insert + el.value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + insert.length;
      el.setSelectionRange(pos, pos);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  return (
    <div className="ebr-toolbar">
      {WRAPS.map((w) => (
        <button key={w.label} type="button" title={w.title} onClick={() => applyWrap(w.before, w.after)}>{w.label}</button>
      ))}
      <button type="button" title={t('Insert emoji')} aria-label={t('Insert emoji')} onClick={openEmojiPicker}>😀</button>
      <select
        className="ebr-toolbar-vars"
        data-dash-menu
        defaultValue=""
        aria-label={t('Add a variable')}
        title={t('Add a variable')}
        onChange={(event) => insertVariable(event.currentTarget.value, event.currentTarget)}
      >
        <option value="">{t('Variables')}</option>
        {groups.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.vars.map((variable) => (
              <option key={variable.tok} value={variable.tok}>{variable.tok} · {variable.desc}</option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
