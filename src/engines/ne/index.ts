// Petto Motor Nexus Economy 1 (NE1) — Dedicated Economy Engine (Web)
// 1:1 TypeScript counterparts for dashboard previews (currency formatting, taxes, discounts, Ceramos conversion).
// The bot executes the compiled Rust WebAssembly core (`petto-bot-beta/src/engines/wasm/ne_core.wasm`).

export const ENGINE_ID = 'NE1' as const;
export const ENGINE_NAME = 'Nexus Economy' as const;
export const ENGINE_VERSION = 1 as const;
export const ENGINE_RUNTIME = 'rust-wasm' as const;

export function taxFee(amount: number, taxPct: number): number {
  const a = Math.trunc(Number.isFinite(amount) ? amount : 0);
  const pct = Math.max(0, Math.min(100, Math.trunc(taxPct)));
  return a <= 0 || pct === 0 ? 0 : Math.floor((a * pct) / 100);
}

export function applyTax(amount: number, taxPct: number): number {
  const a = Math.trunc(Number.isFinite(amount) ? amount : 0);
  return a <= 0 ? 0 : Math.max(0, a - taxFee(a, taxPct));
}

export function applyDiscount(price: number, discountPct: number): number {
  const p = Math.trunc(Number.isFinite(price) ? price : 0);
  const pct = Math.max(0, Math.min(90, Math.trunc(discountPct)));
  return p <= 1 || pct === 0 ? Math.max(0, p) : Math.max(1, p - Math.floor((p * pct) / 100));
}

export function convertToCeramos(wallet: number, coinsPerCeramo: number): { ceramos: number; remainder: number } {
  const w = Math.max(0, Math.trunc(Number.isFinite(wallet) ? wallet : 0));
  const rate = Math.max(5_000, Math.trunc(Number.isFinite(coinsPerCeramo) ? coinsPerCeramo : 5_000));
  return { ceramos: Math.floor(w / rate), remainder: w % rate };
}

export function formatCurrency(amount: number, lang = 'en'): string {
  const n = Math.trunc(Number.isFinite(amount) ? amount : 0);
  const sep = lang === 'es' || lang === 'pt-BR' ? '.' : ',';
  const sign = n < 0 ? '-' : '';
  return sign + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}
