// The page of badges of the account (/dash/badges): what a tile and the showcase look like, written once so the server draws the first page and the browser redraws
// it after each action with the same code. Pure: no network and no DOM, so scripts/check-badges-view.mjs tests it.

export type Category = 'plan' | 'fablo' | 'country' | 'language' | 'status' | 'special';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface CatalogBadge {
  id: string; category: Category; unlock: 'plan' | 'self' | 'team' | 'shop' | 'status'; rarity: Rarity | null; price: number; color: string;
  region: string | null; language: string | null; flag?: string | null; pack: string | null;
  /** The badges of the editor of the team: their words in each language, their days of sale, the plan they ask for, the rule that gives them, and whether they are on sale now. */
  custom: boolean; names: Record<string, string> | null; saleFrom: string | null; saleUntil: string | null; planMin: string | null; grantRule: string | null;
  onSale: boolean; retired: boolean; hasArt: boolean; dbArt?: boolean; version: string | null;
}
export interface CatalogPack {
  id: string; kind: 'badge' | 'banner' | 'font'; names: Record<string, string>; color: string; free: boolean;
  price: number | null; fullPrice: number; saleFrom: string | null; saleUntil: string | null;
  planMin: string | null; onSale: boolean; retired: boolean; pieces: string[];
}
export interface Catalog { badges: CatalogBadge[]; packs?: CatalogPack[]; frames: { id: string; cost: number }[]; rarityPrice: Record<string, number>; daily: Record<string, number>; slots: Record<string, number> }
export interface State { balance: number; plan: string | null; daily: { canClaim: boolean; nextAt: string; amount: number }; slots: number; owned: { id: string; frame: string; unlocked?: string }[]; showcase: string[] }

/** The words the page needs, already in the language of the person (the page gives them; this file has no text of its own). */
export interface Words {
  name: (badge: CatalogBadge) => string;
  rarity: Record<Rarity, string>;
  owned: string;
  free: string;
  /** `Until Jan 1`, from the end date of a sale. */
  until: (iso: string) => string;
  auto: string;
}

export const TABS: readonly Category[] = ['country', 'language', 'fablo', 'special', 'status'];
/** The picture files of the badges that are not flags (copied to public/assets/badges). */
const ART: Record<string, string> = { 'bufi-normal': 'bufi-normal.png', 'bufi-silver': 'bufi-silver.png', 'bufi-girl': 'bufi-girl.png', 'bufi-boy': 'bufi-boy.png', 'bufi-bu': 'bufi-bu.png', 'bufi-black-friday': 'bufi-black-friday.png', 'plan-bronze': 'plan-bronze.png', 'plan-silver': 'plan-silver.png', 'plan-gold': 'plan-gold.png', furro: 'furro.png', boykisser: 'boykisser.png', hetero: 'hetero.png', femboy: 'femboy.png' };

const esc = (value: string): string => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

/** The picture of a badge: the flag of its country (or of the country that stands for its language), or its art file, or null (then it is drawn with its code). */
export function artUrl(badge: CatalogBadge): string | null {
  if (badge.custom || badge.dbArt) return badge.hasArt && /^[a-z0-9-]{1,40}$/.test(badge.id) ? `/dash/badge-art/${badge.id}?v=${encodeURIComponent(badge.version ?? '')}` : null;
  if (badge.region && /^[A-Z]{2}$/.test(badge.region)) return `/assets/country-flags/${badge.region.toLowerCase()}.svg`;
  // A language has no flag of its own: the bot says which country stands for it.
  if (badge.flag && /^[A-Z]{2}$/.test(badge.flag)) return `/assets/country-flags/${badge.flag.toLowerCase()}.svg`;
  return ART[badge.id] ? `/assets/badges/${ART[badge.id]}` : null;
}

/** The code drawn on a badge with no picture (a language). */
export const codeOf = (badge: CatalogBadge): string => (badge.region ?? badge.language ?? '').toUpperCase();

/** One hexagon: the picture or the code, in the colour of the badge, with the frame it has. */
export function hexHtml(badge: CatalogBadge, frame = 'normal', size: 'sm' | 'md' | 'lg' = 'md', loadSkeleton = false): string {
  const url = artUrl(badge);
  const imageLoading = loadSkeleton ? ' data-dash-image-loading' : '';
  const inner = url ? `<img${imageLoading} src="${esc(url)}" alt="" loading="lazy" decoding="async" width="64" height="64">` : `<b>${esc(codeOf(badge))}</b>`;
  // The stars of the plans are drawn alone, with no colored hexagon behind them.
  const bare = badge.category === 'plan' || badge.unlock === 'plan' ? ' bd-bare' : '';
  const noBg = badge.color === 'none' || badge.color === 'transparent';
  const style = noBg ? '--c:transparent' : `--c:${esc(badge.color)}`;
  return `<span class="bd-hex${bare}${noBg ? ' bd-nobg' : ''} bd-${size} bd-f-${esc(frame)}" style="${style}"><span class="bd-hex-in">${inner}</span></span>`;
}

export interface Tile { badge: CatalogBadge; name: string; owned: boolean; frame: string; shown: boolean }

/** The tabs of a badge page: countries, languages, Fablo pack, any active badge pack (shown right next to Fablo!), Special and Status. */
export type TabKey = Category | `pack:${string}`;

/** Active badge packs that should show as their own tab right next to Fablo pack (any non-fablo badge pack that has visible badges or pieces). */
export function badgePacksOf(catalog: Catalog, state: State): CatalogPack[] {
  const have = new Set(state.owned.map((row) => row.id));
  return (catalog.packs ?? []).filter((pack) => {
    if (pack.kind !== 'badge' || pack.id === 'fablo') return false;
    const members = catalog.badges.filter((badge) => badge.pack === pack.id);
    if (!members.length) return false;
    const anyOwned = members.some((badge) => have.has(badge.id));
    if (anyOwned) return true;
    return pack.onSale && !pack.retired && members.some((badge) => !badge.retired && (badge.onSale || !badge.custom));
  });
}

/** The tiles of a tab: the search by name, the filter (all or owned) and the order (owned first only in the owned filter; otherwise by name). */
export function tilesFor(catalog: Catalog, state: State, words: Words, opts: { tab: TabKey; query: string; owned: boolean }): Tile[] {
  const have = new Map(state.owned.map((row) => [row.id, row.frame]));
  const shown = new Set(state.showcase);
  const q = opts.query.trim().toLowerCase();
  const isPackTab = opts.tab.startsWith('pack:');
  const packId = isPackTab ? opts.tab.slice(5) : null;
  const list: Tile[] = [];
  for (const badge of catalog.badges) {
    if (isPackTab) {
      if (badge.pack !== packId) continue;
    } else {
      // A badge that belongs to an active pack tab (other than Fablo) lives inside that pack's own tab instead of duplicating in Special.
      if (badge.pack && badge.pack !== 'fablo' && (catalog.packs ?? []).some((p) => p.id === badge.pack && p.kind === 'badge')) continue;
      // The stars of the plans are shown with the badges that follow what a person is.
      if ((badge.category === 'plan' ? 'status' : badge.category) !== opts.tab) continue;
    }
    const name = words.name(badge);
    if (q && !name.toLowerCase().includes(q) && !badge.id.includes(q)) continue;
    const owned = have.has(badge.id);
    // A badge of the editor that is not for sale now (it has not started, it ended, or it was taken off sale) is seen only by the people who have it.
    if (badge.custom && badge.unlock === 'shop' && !owned && !badge.onSale) continue;
    if (badge.custom && badge.retired && !owned) continue;
    if (opts.owned && !owned) continue;
    list.push({ badge, name, owned, frame: have.get(badge.id) ?? 'normal', shown: shown.has(badge.id) });
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export function tileHtml(tile: Tile, words: Words): string {
  const { badge } = tile;
  const price = tile.owned ? `<span class="bd-owned">${esc(words.owned)}</span>`
    : badge.grantRule ? `<span class="bd-price">${esc(words.auto)}</span>`
    : badge.unlock === 'plan' ? ''
    : badge.price ? `<span class="bd-price"><i class="bd-coin"></i>${badge.price}</span>` : `<span class="bd-price">${esc(words.free)}</span>`;
  const until = !tile.owned && badge.custom && badge.onSale && badge.saleUntil ? `<span class="bd-until">${esc(words.until(badge.saleUntil))}</span>` : '';
  const rarity = badge.rarity ? `<span class="bd-rar bd-r-${badge.rarity}">${esc(words.rarity[badge.rarity])}</span>` : '';
  return `<button type="button" class="bd-tile${tile.owned ? ' is-owned' : ''}${tile.shown ? ' is-shown' : ''}" data-id="${esc(badge.id)}">${hexHtml(badge, tile.frame, 'md', true)}<span class="bd-name">${esc(tile.name)}</span><span class="bd-meta">${price}${rarity}</span>${until}</button>`;
}

/** The showcase: one slot for each place of the plan with its badge or a plus, and the rest of the six locked. */
export function slotsHtml(catalog: Catalog, state: State, badgeOf: (id: string) => CatalogBadge | undefined, frameOf: (id: string) => string): string {
  const out: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const id = state.showcase[i];
    const badge = id ? badgeOf(id) : undefined;
    if (badge) out.push(`<button type="button" class="bd-slot is-full" data-slot="${i}" data-id="${esc(badge.id)}">${hexHtml(badge, frameOf(badge.id), 'sm')}</button>`);
    else if (i < state.slots) out.push(`<span class="bd-slot is-empty" data-slot="${i}"><span class="bd-hex bd-sm bd-f-normal"><span class="bd-hex-in bd-plus">+</span></span></span>`);
    else out.push(`<span class="bd-slot is-locked" data-slot="${i}"><span class="bd-hex bd-sm bd-f-normal"><span class="bd-hex-in bd-lock" aria-hidden="true"></span></span></span>`);
  }
  return out.join('');
}

/** What the person can do with a badge right now, for the detail dialog. */
export type Action = { kind: 'buy'; price: number; canAfford: boolean } | { kind: 'identity'; on: boolean } | { kind: 'closed' } | { kind: 'plan'; plan: string } | { kind: 'auto' } | { kind: 'none' };

const PLAN_ORDER = ['bronze', 'silver', 'gold'];

export function actionsFor(badge: CatalogBadge, owned: boolean, state: State, catalog: Catalog): { primary: Action; upgrade: { cost: number; next: string; canAfford: boolean } | null; show: 'add' | 'remove' | 'full' | null; frames: string[] } {
  const planOk = !badge.planMin || (state.plan !== null && PLAN_ORDER.indexOf(state.plan) >= PLAN_ORDER.indexOf(badge.planMin));
  const primary: Action = badge.unlock === 'shop' && !owned
    ? (!badge.onSale && badge.custom ? { kind: 'closed' } : !planOk ? { kind: 'plan', plan: badge.planMin as string } : { kind: 'buy', price: badge.price, canAfford: state.balance >= badge.price })
    : badge.unlock === 'self' ? { kind: 'identity', on: owned }
    : badge.unlock === 'status' && !owned ? { kind: 'auto' } : { kind: 'none' };
  // The frame that shows can be a lower one than the best the badge has: the next purchase builds on the best.
  const row = state.owned.find((each) => each.id === badge.id);
  const frame = row?.unlocked ?? row?.frame ?? 'normal';
  const index = catalog.frames.findIndex((each) => each.id === frame);
  const next = owned && badge.unlock !== 'plan' ? catalog.frames[index + 1] : undefined;
  const inShowcase = state.showcase.includes(badge.id);
  const show = !owned ? null : inShowcase ? 'remove' : state.showcase.length < state.slots ? 'add' : 'full';
  // The frames the person can choose to show: the best the badge has and the ones below it (only worth a choice when there are two or more).
  const frames = owned && badge.unlock !== 'plan' && index > 0 ? catalog.frames.slice(0, index + 1).map((each) => each.id) : [];
  return { primary, upgrade: next ? { cost: next.cost, next: next.id, canAfford: state.balance >= next.cost } : null, show, frames };
}
