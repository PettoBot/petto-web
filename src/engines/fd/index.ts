// Petto Motor FD1 — Formularios Dinámicos (subpreguntas condicionales y ramificación).
// Compartido entre el constructor de formularios del dashboard, la web pública y el normalizador.

export const ENGINE_ID = 'FD1' as const;
export const ENGINE_VERSION = 1 as const;

export type SubConditionMode = 'always' | 'not_empty' | 'equals' | 'includes';

export interface SubQuestionCondition {
  mode: SubConditionMode;
  value?: string;
}

export interface SubQuestion {
  id: string;
  type: 'short' | 'paragraph' | 'number' | 'yesno' | 'choice' | 'multi';
  label: string;
  help?: string | null;
  placeholder?: string | null;
  required: boolean;
  options?: string[];
  max_choices?: number;
  show_when: SubQuestionCondition;
}

export const SUB_LIMITS = {
  perQuestion: 5,
  label: 45,
  help: 100,
  placeholder: 100,
  option: 100,
  options: 25,
  conditionValue: 100,
} as const;

const VALID_TYPES = new Set(['short', 'paragraph', 'number', 'yesno', 'choice', 'multi']);
const VALID_MODES = new Set<SubConditionMode>(['always', 'not_empty', 'equals', 'includes']);

const clip = (v: unknown, max: number) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max);

export function normalizeCondition(raw: any): SubQuestionCondition {
  const mode = VALID_MODES.has(raw?.mode) ? (raw.mode as SubConditionMode) : 'always';
  if (mode === 'always' || mode === 'not_empty') return { mode };
  const value = clip(raw?.value, SUB_LIMITS.conditionValue);
  return value ? { mode, value } : { mode: 'not_empty' };
}

export function normalizeSubquestions(list: unknown, parentId: string, seen = new Set<string>()): SubQuestion[] {
  if (!Array.isArray(list)) return [];
  const out: SubQuestion[] = [];
  for (let i = 0; i < list.length && out.length < SUB_LIMITS.perQuestion; i += 1) {
    const raw = list[i];
    if (!raw || typeof raw !== 'object') continue;
    const label = clip(raw.label, SUB_LIMITS.label);
    if (!label) continue;
    const type = VALID_TYPES.has(raw.type) ? (raw.type as SubQuestion['type']) : 'short';
    let id = /^[a-z0-9_-]{1,20}$/i.test(String(raw.id ?? '')) ? String(raw.id) : `${parentId.slice(0, 12)}_s${i + 1}`;
    while (seen.has(id)) id = `${id.slice(0, 17)}${seen.size}`;
    seen.add(id);
    const sub: SubQuestion = {
      id,
      type,
      label,
      help: clip(raw.help, SUB_LIMITS.help) || null,
      placeholder: clip(raw.placeholder, SUB_LIMITS.placeholder) || null,
      required: raw.required === true,
      show_when: normalizeCondition(raw.show_when),
    };
    if (type === 'choice' || type === 'multi') {
      const rawOpts = Array.isArray(raw.options) ? raw.options : String(raw.options ?? '').split(/\r?\n|\|/);
      const options = [...new Set(rawOpts.map((o: unknown) => clip(o, SUB_LIMITS.option)).filter(Boolean))].slice(0, SUB_LIMITS.options) as string[];
      if (options.length < 2) continue;
      sub.options = options;
      if (type === 'multi') {
        const mc = Math.trunc(Number(raw.max_choices));
        sub.max_choices = Number.isFinite(mc) && mc >= 1 ? Math.min(options.length, mc) : options.length;
      }
    }
    out.push(sub);
  }
  return out;
}

/** Resolves a parent answer (which may use `o0`/`o1` option indices or raw strings) into comparable string values. */
export function comparableParentValues(parent: { type: string; options?: string[] }, rawValue: unknown): string[] {
  if (rawValue === undefined || rawValue === null) return [];
  if (Array.isArray(rawValue)) {
    return rawValue.flatMap((v) => comparableParentValues({ type: 'choice', options: parent.options }, v));
  }
  const s = String(rawValue).trim();
  if (!s) return [];
  if ((parent.type === 'choice' || parent.type === 'multi') && /^o(\d+)$/.test(s) && Array.isArray(parent.options)) {
    const idx = Number(s.slice(1));
    const opt = parent.options[idx];
    return opt ? [s, opt] : [s];
  }
  return [s];
}

/** Evaluates whether a subquestion should be shown for the given parent question & answer. */
export function shouldShowSubquestion(
  sub: Pick<SubQuestion, 'show_when'>,
  parent: { type: string; options?: string[] },
  parentRawValue: unknown,
): boolean {
  const cond = sub.show_when ?? { mode: 'always' };
  if (cond.mode === 'always') return true;
  const vals = comparableParentValues(parent, parentRawValue);
  if (cond.mode === 'not_empty') return vals.length > 0;
  const target = String(cond.value ?? '').trim().toLowerCase();
  if (!target) return vals.length > 0;
  if (cond.mode === 'equals') return vals.some((v) => v.toLowerCase() === target);
  if (cond.mode === 'includes') return vals.some((v) => v.toLowerCase().includes(target));
  return false;
}
