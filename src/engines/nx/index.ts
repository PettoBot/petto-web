// Petto Motor Nexus 3 (NX3) — Central General-Purpose Engine (Web)
// Shared metadata and 1:1 TypeScript counterparts for dashboard previews (counters, templates, custom code).
// The bot executes the compiled Rust WebAssembly core (`petto-bot-beta/src/engines/wasm/nx_core.wasm`).

export const ENGINE_ID = 'NX3' as const;
export const ENGINE_NAME = 'Nexus' as const;
export const ENGINE_VERSION = 3 as const;
export const ENGINE_RUNTIME = 'rust-wasm' as const;

export const AUTOMATION_MODULES = [
  'counters',
  'autoresponder',
  'reactionTriggers',
  'giveaways',
  'codeCommands',
  'schedulers',
  'autoThreadSticky',
  'autoRoles',
] as const;

export type CountFormat = 'plain' | 'grouped' | 'compact';

const SEPARATORS: Record<string, { group: string; decimal: string }> = {
  en: { group: ',', decimal: '.' },
  es: { group: '.', decimal: ',' },
  'pt-BR': { group: '.', decimal: ',' },
};

const NICE_STEPS = [
  10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10_000, 25_000, 50_000, 100_000, 250_000, 500_000,
  1_000_000,
];

/** Formats a numeric count identically to Nexus 3 WASM (`plain`, `grouped`, `compact`). */
export function formatCount(value: unknown, format: CountFormat | string = 'plain', lang = 'en'): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value ?? '');
  const n = Math.trunc(value);
  const marks = SEPARATORS[lang] ?? SEPARATORS.en;
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (format === 'grouped') {
    return sign + String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, marks.group);
  }
  if (format === 'compact' && abs >= 1000) {
    const units: Array<[number, string]> = [
      [1e9, 'B'],
      [1e6, 'M'],
      [1e3, 'k'],
    ];
    for (const [size, unit] of units) {
      if (abs < size) continue;
      const scaled = abs / size;
      const digits = scaled < 100 ? Math.floor(scaled * 10) / 10 : Math.floor(scaled);
      return `${sign}${String(digits).replace('.', marks.decimal)}${unit}`;
    }
  }
  return sign + String(abs);
}

/** Computes the next round goal identically to Nexus 3 WASM. */
export function nextGoal(count: number, setGoal: number | null = null): number {
  const n = Math.max(0, Math.trunc(Number(count) || 0));
  const fixed = Math.trunc(Number(setGoal) || 0);
  if (fixed > n) return fixed;
  let step = NICE_STEPS[0];
  for (const candidate of NICE_STEPS) if (candidate <= n / 4) step = candidate;
  return (Math.floor(n / step) + 1) * step;
}

/** Single-pass `{key}` placeholder substitution matching Nexus 3 WASM. */
export function renderTemplate(template: string, vars: Record<string, string | number | null | undefined>): string {
  const src = String(template ?? '');
  if (!src || !src.includes('{')) return src;
  const lowerMap = new Map<string, string>();
  for (const [k, v] of Object.entries(vars ?? {})) lowerMap.set(k.toLowerCase(), String(v ?? ''));
  return src.replace(/\{([^{}\n]{1,64})\}/g, (full, key: string) => {
    const hit = lowerMap.get(key.toLowerCase());
    return hit === undefined ? full : hit;
  });
}

/** Deterministic FNV-1a 32-bit unsigned hash matching Nexus 3 WASM. */
export function fnv1a32(input: string): number {
  const src = String(input ?? '');
  let hash = 0x811c9dc5;
  for (let i = 0; i < src.length; i++) {
    hash ^= src.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
