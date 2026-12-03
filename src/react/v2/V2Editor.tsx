import { useRef } from 'react';
import SilentHint from '../embeds/SilentHint';
import EmbedColorPicker from '../embeds/EmbedColorPicker';
import { countV2, V2_LIMITS } from '../embeds/types';
import type { V2Doc, V2Node, V2Child, V2Button, V2Select, V2SelectOption, V2Section, V2Gallery, V2Row, V2Text, V2Container } from '../embeds/types';
import ButtonActions, { type TicketCategoryOption } from '../embeds/ButtonActions';
import { emptyAction } from '../embeds/types';
import { t } from '../embeds/t';

interface DocProps { doc: V2Doc; onChange: (doc: V2Doc) => void; /** The saved messages a button can show. */ names?: string[]; ticketCategories?: TicketCategoryOption[] }

const newText = (): V2Text => ({ type: 10, content: '' });
const newSeparator = (): V2Child => ({ type: 14, divider: true, spacing: 1 });
const newGallery = (): V2Gallery => ({ type: 12, items: [{ media: { url: '' } }] });
const newButton = (): V2Button => ({ type: 2, style: 5, label: '', url: '' });
const newSelectOption = (): V2SelectOption => ({ label: '', description: '', actions: [emptyAction()] });
const newSelect = (): V2Select => ({ type: 3, placeholder: '', options: [newSelectOption()] });
const newRow = (): V2Row => ({ type: 1, components: [newButton()] });
const newSelectRow = (): V2Row => ({ type: 1, components: [newSelect()] });
const newSection = (): V2Section => ({ type: 9, components: [newText()] });
const newContainer = (): V2Container => ({ type: 17, accent_color: 0x8399ff, components: [newText()] });

const KIND_LABEL: Record<number, string> = { 17: 'Container', 10: 'Text', 14: 'Divider', 12: 'Pictures', 9: 'Section', 1: 'Buttons' };
function nodeLabel(node: V2Node): string {
  if (node.type === 1 && node.components.some((c) => c.type === 3)) return t('Select menu');
  return t(KIND_LABEL[node.type] ?? 'Component');
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function TextBox({ value, onChange, rows = 4, max = V2_LIMITS.text }: { value: string; onChange: (value: string) => void; rows?: number; max?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  return (
    <div className="v2e-textbox">
      <textarea
        ref={(node) => {
          ref.current = node;
          if (node && node.offsetWidth > 0) {
            node.style.height = 'auto';
            node.style.height = `${node.scrollHeight + 2}px`;
          }
        }}
        className="dgl-autogrow"
        data-ac=""
        rows={rows}
        maxLength={max}
        value={value}
        onChange={(ev) => {
          onChange(ev.target.value);
          ev.currentTarget.style.height = 'auto';
          ev.currentTarget.style.height = `${ev.currentTarget.scrollHeight + 2}px`;
        }}
      />
      <SilentHint />
    </div>
  );
}

const STYLE_OPTIONS: [number, string][] = [[1, 'Blurple'], [3, 'Green'], [2, 'Grey'], [4, 'Red']];

/** A button is a link, or it does something when it is pressed (roles, a saved message, or a ticket) and then it has a colour. */
function ButtonEditor({ button, names, ticketCategories, onChange, onRemove }: { button: V2Button; names: string[]; ticketCategories: TicketCategoryOption[]; onChange: (button: V2Button) => void; onRemove?: () => void }) {
  const isAction = Boolean(button.actions?.length);
  const setKind = (kind: string) => {
    const { actions: _a, custom_id: _c, ...rest } = button;
    onChange(kind === 'action' ? { ...rest, style: 2, url: undefined, actions: [emptyAction()] } : { ...rest, style: 5, url: '' });
  };
  return (
    <div className="ebr-btn-box">
      <div className="ebr-btn-edit">
        <select value={isAction ? 'action' : 'link'} onChange={(ev) => setKind(ev.target.value)} aria-label={t('Type')}>
          <option value="link">{t('Link')}</option>
          <option value="action">{t('Action')}</option>
        </select>
        <input type="text" placeholder={t('Label')} maxLength={V2_LIMITS.buttonLabel} value={button.label} onChange={(ev) => onChange({ ...button, label: ev.target.value })} />
        {isAction ? (
          <select value={button.style} onChange={(ev) => onChange({ ...button, style: Number(ev.target.value) as V2Button['style'] })} aria-label={t('Color')}>
            {STYLE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select>
        ) : (
          <input type="text" placeholder="https://..." value={button.url ?? ''} onChange={(ev) => onChange({ ...button, url: ev.target.value })} />
        )}
        <input type="text" placeholder={t('Emoji')} maxLength={4} className="ebr-btn-emoji" value={button.emoji?.id ? '' : (button.emoji?.name ?? '')} onChange={(ev) => onChange({ ...button, emoji: ev.target.value ? { name: ev.target.value } : undefined })} />
        {onRemove && <button type="button" className="ebr-del" onClick={onRemove}>×</button>}
      </div>
      {isAction && (
        <ButtonActions
          actions={button.actions ?? []}
          names={names}
          ticketCategories={ticketCategories}
          onChange={(actions) => {
            if (actions.length) return onChange({ ...button, actions });
            const { actions: _a, ...rest } = button;
            onChange({ ...rest, style: 5, url: '' });
          }}
        />
      )}
    </div>
  );
}

/** A Discord String Select Menu inside Components V2: each option runs actions (open a ticket, toggle/give/take a role, or show a saved embed). */
function SelectEditor({ select, names, ticketCategories, onChange }: { select: V2Select; names: string[]; ticketCategories: TicketCategoryOption[]; onChange: (select: V2Select) => void }) {
  const updateOption = (idx: number, patch: Partial<V2SelectOption>) =>
    onChange({ ...select, options: select.options.map((o, i) => (i === idx ? { ...o, ...patch } : o)) });
  return (
    <div className="v2e-stack">
      <div className="v2e-inline">
        <label>{t('Placeholder')}</label>
        <input
          type="text"
          placeholder={t('Please select an option...')}
          maxLength={V2_LIMITS.selectPlaceholder}
          value={select.placeholder ?? ''}
          onChange={(ev) => onChange({ ...select, placeholder: ev.target.value })}
        />
      </div>
      {select.options.map((opt, idx) => (
        <div key={idx} className="ebr-btn-box v2e-select-opt">
          <div className="ebr-btn-edit">
            <input
              type="text"
              placeholder={t('Label')}
              maxLength={V2_LIMITS.selectLabel}
              value={opt.label}
              onChange={(ev) => updateOption(idx, { label: ev.target.value })}
            />
            <input
              type="text"
              placeholder={t('Description')}
              maxLength={V2_LIMITS.selectDescription}
              value={opt.description ?? ''}
              onChange={(ev) => updateOption(idx, { description: ev.target.value })}
            />
            <input
              type="text"
              placeholder={t('Emoji')}
              maxLength={64}
              className="ebr-btn-emoji"
              value={opt.emoji?.id ? `<${opt.emoji.animated ? 'a' : ''}:${opt.emoji.name}:${opt.emoji.id}>` : (opt.emoji?.name ?? '')}
              onChange={(ev) => {
                const raw = ev.target.value.trim();
                const custom = /^<(a?):(\w+):(\d{15,25})>$/.exec(raw);
                updateOption(idx, { emoji: custom ? { name: custom[2], id: custom[3], animated: Boolean(custom[1]) } : (raw ? { name: raw } : undefined) });
              }}
            />
            <button type="button" title={t('Move up')} disabled={idx === 0} onClick={() => onChange({ ...select, options: move(select.options, idx, idx - 1) })}>↑</button>
            <button type="button" title={t('Move down')} disabled={idx === select.options.length - 1} onClick={() => onChange({ ...select, options: move(select.options, idx, idx + 1) })}>↓</button>
            <button type="button" className="ebr-del" onClick={() => onChange({ ...select, options: select.options.filter((_, j) => j !== idx) })}>×</button>
          </div>
          <ButtonActions
            actions={opt.actions ?? []}
            names={names}
            ticketCategories={ticketCategories}
            onChange={(actions) => updateOption(idx, { actions })}
          />
        </div>
      ))}
      {select.options.length < V2_LIMITS.selectOptions && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange({ ...select, options: [...select.options, newSelectOption()] })}>
          {t('+ Option')}
        </button>
      )}
      <p className="v2e-note">{t('Each option needs a label and at least one action (open a ticket, role, or saved embed).')}</p>
    </div>
  );
}

function NodeBody({ node, names, ticketCategories, onChange }: { node: V2Node; names: string[]; ticketCategories: TicketCategoryOption[]; onChange: (node: V2Node) => void }) {
  switch (node.type) {
    case 10:
      return <TextBox value={node.content} onChange={(content) => onChange({ ...node, content })} />;
    case 14:
      return (
        <div className="v2e-inline">
          <label className="ebr-check"><input type="checkbox" checked={node.divider} onChange={(ev) => onChange({ ...node, divider: ev.target.checked })} />{t('Show a line')}</label>
          <select value={node.spacing} onChange={(ev) => onChange({ ...node, spacing: Number(ev.target.value) === 2 ? 2 : 1 })}>
            <option value={1}>{t('Small space')}</option>
            <option value={2}>{t('Large space')}</option>
          </select>
        </div>
      );
    case 12:
      return (
        <div className="v2e-stack">
          {node.items.map((item, i) => (
            <div key={i} className="ebr-btn-edit">
              <input type="text" placeholder={t('https://... or {quest.image}')} value={item.media.url} onChange={(ev) => onChange({ ...node, items: node.items.map((x, j) => (j === i ? { ...x, media: { url: ev.target.value } } : x)) })} />
              <input type="text" placeholder={t('Description')} maxLength={V2_LIMITS.description} value={item.description ?? ''} onChange={(ev) => onChange({ ...node, items: node.items.map((x, j) => (j === i ? { ...x, description: ev.target.value } : x)) })} />
              <button type="button" className="ebr-del" onClick={() => onChange({ ...node, items: node.items.filter((_, j) => j !== i) })}>×</button>
            </div>
          ))}
          {node.items.length < V2_LIMITS.galleryItems && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange({ ...node, items: [...node.items, { media: { url: '' } }] })}>{t('+ Picture')}</button>}
        </div>
      );
    case 1: {
      const select = node.components.find((c): c is V2Select => c.type === 3);
      if (select) {
        return <SelectEditor select={select} names={names} ticketCategories={ticketCategories} onChange={(next) => onChange({ ...node, components: [next] })} />;
      }
      const buttons = node.components.filter((c): c is V2Button => c.type === 2);
      return (
        <div className="v2e-stack">
          {buttons.map((button, i) => <ButtonEditor key={i} button={button} names={names} ticketCategories={ticketCategories} onChange={(next) => onChange({ ...node, components: buttons.map((x, j) => (j === i ? next : x)) })} onRemove={() => onChange({ ...node, components: buttons.filter((_, j) => j !== i) })} />)}
          {buttons.length < V2_LIMITS.rowButtons && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange({ ...node, components: [...buttons, newButton()] })}>{t('+ Button')}</button>}
          <p className="v2e-note">{t('A button is a link or an action (roles, a saved message, or a ticket). A button with no label, or a link with no address, is left out.')}</p>
        </div>
      );
    }
    case 9: {
      const accessoryKind = node.accessory?.type === 11 ? 'thumbnail' : node.accessory?.type === 2 ? 'button' : 'none';
      return (
        <div className="v2e-stack">
          {node.components.map((text, i) => (
            <div key={i} className="v2e-section-text">
              <TextBox value={text.content} rows={3} onChange={(content) => onChange({ ...node, components: node.components.map((x, j) => (j === i ? { ...x, content } : x)) })} />
              {node.components.length > 1 && <button type="button" className="ebr-del" onClick={() => onChange({ ...node, components: node.components.filter((_, j) => j !== i) })}>×</button>}
            </div>
          ))}
          {node.components.length < V2_LIMITS.sectionTexts && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange({ ...node, components: [...node.components, newText()] })}>{t('+ Text')}</button>}
          <div className="v2e-inline">
            <label>{t('Next to the text')}</label>
            <select value={accessoryKind} onChange={(ev) => {
              const next = { ...node };
              if (ev.target.value === 'thumbnail') next.accessory = { type: 11, media: { url: '' } };
              else if (ev.target.value === 'button') next.accessory = newButton();
              else delete next.accessory;
              onChange(next);
            }}>
              <option value="none">{t('Nothing')}</option>
              <option value="thumbnail">{t('A small picture')}</option>
              <option value="button">{t('A button')}</option>
            </select>
          </div>
          {node.accessory?.type === 11 && <input type="text" placeholder={t('https://... or {quest.reward_image}')} value={node.accessory.media.url} onChange={(ev) => onChange({ ...node, accessory: { type: 11, media: { url: ev.target.value } } })} />}
          {node.accessory?.type === 2 && <ButtonEditor button={node.accessory} names={names} ticketCategories={ticketCategories} onChange={(button) => onChange({ ...node, accessory: button })} />}
          <p className="v2e-note">{t('A section without its picture or button is sent as plain text.')}</p>
        </div>
      );
    }
    default:
      return null;
  }
}

function AddBar({ allowContainer, onAdd }: { allowContainer: boolean; onAdd: (node: V2Node) => void }) {
  return (
    <div className="v2e-add">
      {allowContainer && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdd(newContainer())}>{t('+ Container')}</button>}
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdd(newText())}>{t('+ Text')}</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdd(newGallery())}>{t('+ Pictures')}</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdd(newSection())}>{t('+ Section')}</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdd(newSeparator() as V2Node)}>{t('+ Divider')}</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdd(newRow())}>{t('+ Buttons')}</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdd(newSelectRow())}>{t('+ Select menu')}</button>
    </div>
  );
}

function NodeList({ nodes, names, ticketCategories, onChange, allowContainer }: { nodes: V2Node[]; names: string[]; ticketCategories: TicketCategoryOption[]; onChange: (nodes: V2Node[]) => void; allowContainer: boolean }) {
  return (
    <div className="v2e-list">
      {nodes.map((node, i) => (
        <div key={i} className={`v2e-node kind-${node.type}`}>
          <div className="v2e-node-head">
            <strong>{nodeLabel(node)}</strong>
            <span className="v2e-node-tools">
              <button type="button" title={t('Move up')} disabled={i === 0} onClick={() => onChange(move(nodes, i, i - 1))}>↑</button>
              <button type="button" title={t('Move down')} disabled={i === nodes.length - 1} onClick={() => onChange(move(nodes, i, i + 1))}>↓</button>
              <button type="button" title={t('Remove')} className="ebr-del" onClick={() => onChange(nodes.filter((_, j) => j !== i))}>×</button>
            </span>
          </div>
          {node.type === 17 ? (
            <div className="v2e-container">
              <div className="v2e-inline">
                <label>{t('Color')}</label>
                <EmbedColorPicker value={node.accent_color} onChange={(color) => onChange(nodes.map((x, j) => (j === i ? { ...node, accent_color: color } : x)))} allowNone />
                <label className="ebr-check"><input type="checkbox" checked={Boolean(node.spoiler)} onChange={(ev) => onChange(nodes.map((x, j) => (j === i ? { ...node, spoiler: ev.target.checked } : x)))} />{t('Spoiler')}</label>
              </div>
              <NodeList nodes={node.components} names={names} ticketCategories={ticketCategories} allowContainer={false} onChange={(children) => onChange(nodes.map((x, j) => (j === i ? { ...node, components: children as V2Child[] } : x)))} />
            </div>
          ) : (
            <NodeBody node={node} names={names} ticketCategories={ticketCategories} onChange={(next) => onChange(nodes.map((x, j) => (j === i ? next : x)))} />
          )}
        </div>
      ))}
      <AddBar allowContainer={allowContainer} onAdd={(node) => onChange([...nodes, node])} />
    </div>
  );
}

/** The editor of a Components V2 message: containers with text, pictures, sections, dividers, rows of buttons, and select menus. */
export default function V2Editor({ doc, onChange, names = [], ticketCategories = [] }: DocProps) {
  const counts = countV2(doc);
  const over = counts.components > V2_LIMITS.components || counts.chars > V2_LIMITS.text;
  return (
    <div className="v2e">
      <div className={`v2e-counter${over ? ' over' : ''}`}>
        {t('{a} of {b} components', { a: counts.components, b: V2_LIMITS.components })} · {t('{a} of {b} characters', { a: counts.chars, b: V2_LIMITS.text })}
        {over && <span> · {t('Over the limit: the last parts are cut when it is saved.')}</span>}
      </div>
      <NodeList nodes={doc.components} names={names} ticketCategories={ticketCategories} allowContainer onChange={(components) => onChange({ components })} />
    </div>
  );
}
