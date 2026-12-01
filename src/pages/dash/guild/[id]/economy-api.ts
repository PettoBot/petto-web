export const prerender = false;
import type { APIRoute } from 'astro';
import { getGuildSession } from '../../../../utils/dashAuth';
import { callPettoEconomy } from '../../../../utils/pettoBotApi';
import { getEnv } from '../../../../utils/env';
import { getDashLang } from '../../../../i18n/dash';
import { pageDecision } from '../../../../utils/dashAccess';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const actions = new Set(['state', 'save', 'item', 'delete-item', 'coupon', 'delete-coupon', 'adjust', 'ledger', 'leaderboard']);

/**
 * Read through the same PostgREST service endpoint used by dashboard statistics.
 * The web process must not open its own PostgreSQL connection for economy reads.
 */
type EconomySection = 'today' | 'core' | 'manage' | 'shop' | 'rewards' | 'games' | 'passive' | 'drops';
const economySections = new Set<EconomySection>(['today', 'core', 'manage', 'shop', 'rewards', 'games', 'passive', 'drops']);

async function readEconomyFromApi(astro: Parameters<APIRoute>[0], guildId: string, section: EconomySection): Promise<Record<string, unknown> | null> {
  const baseUrl = getEnv(astro, 'PETTO_BOT_API_URL')?.replace(/\/+$/, '');
  const apiKey = getEnv(astro, 'PETTO_BOT_API_SECRET');
  if (!baseUrl || !apiKey) return null;

  const headers = { apikey: apiKey, Authorization: `Bearer ${apiKey}`, Accept: 'application/json' };
  const read = async <T>(table: string, query: Record<string, string>): Promise<T[] | null> => {
    const params = new URLSearchParams(query);
    try {
      const response = await fetch(`${baseUrl}/rest/v1/${table}?${params}`, { headers, signal: AbortSignal.timeout(8_000) });
      if (!response.ok) return null;
      const rows = await response.json();
      return Array.isArray(rows) ? rows as T[] : null;
    } catch {
      return null;
    }
  };

  const guild = `eq.${guildId}`;
  // Pull one table at a time. The bridge and the shared DB pool stay cool, and configuration tabs
  // don't fetch shop, coupon, balance, or ledger rows they cannot display.
  const configs = await read<{ enabled: boolean; settings: Record<string, any> }>('server_economy_config', { guild_id: guild, select: 'enabled,settings', limit: '1' });
  const config = configs?.[0];
  const settings = config?.settings;
  if (!settings?.currency || !settings?.bank || !settings?.rewards || !settings?.games || !settings?.passive) return null;
  const conversion = settings.ceramosConversion && typeof settings.ceramosConversion === 'object' ? settings.ceramosConversion : {};
  const configuredRate = Number(conversion.coinsPerCeramo);
  settings.ceramosConversion = {
    enabled: conversion.enabled === true,
    coinsPerCeramo: Number.isFinite(configuredRate) ? Math.max(5_000, Math.min(1_000_000_000_000, Math.floor(configuredRate))) : 5_000,
  };

  let items: any[] | undefined;
  let coupons: any[] | undefined;
  let top: any[] | undefined;
  let ledger: any[] | undefined;
  let premium = false;
  if (section === 'today' || section === 'shop') {
    const select = section === 'today' ? 'id' : 'id,name,description,category,price,role_id,stock,enabled,created_at';
    items = await read<any>('server_economy_shop_items', { guild_id: guild, select, order: 'category.asc,id.desc', limit: '500' }) ?? undefined;
    if (!items) return null;
    if (section === 'shop') {
      coupons = await read<any>('server_economy_coupons', { guild_id: guild, select: 'id,code,discount_percent,max_uses,used_count,expires_at,enabled', order: 'id.desc', limit: '100' }) ?? undefined;
      if (!coupons) return null;
    }
  }
  if (section === 'manage') {
    const balances = await read<any>('server_economy_balances', { guild_id: guild, select: 'user_id,wallet,bank', limit: '1000' });
    if (!balances) return null;
    const assignments = await read<{ entitlement_id: number }>('premium_slot_assignments', { guild_id: guild, status: 'eq.active', select: 'entitlement_id', limit: '1' });
    if (!assignments) return null;
    const assignment = assignments[0];
    if (assignment) {
      const entitlements = await read<{ status: string; current_period_end: string | null }>('premium_entitlements', {
        id: `eq.${assignment.entitlement_id}`,
        select: 'status,current_period_end',
        limit: '1',
      });
      if (!entitlements) return null;
      const entitlement = entitlements[0];
      premium = entitlement?.status === 'active' && (!entitlement.current_period_end || new Date(entitlement.current_period_end).getTime() > Date.now());
    }
    top = balances
      .map((row) => ({ ...row, total: Number(row.wallet ?? 0) + Number(row.bank ?? 0) }))
      .filter((row) => row.total > 0)
      .sort((a, b) => b.total - a.total || String(a.user_id).localeCompare(String(b.user_id)))
      .slice(0, 100);
    const ledgerSince = new Date(Date.now() - (premium ? 365 : 30) * 86_400_000).toISOString();
    ledger = await read<any>('server_economy_ledger', {
      guild_id: guild,
      select: 'user_id,delta_wallet,delta_bank,reason,created_at',
      created_at: `gte.${ledgerSince}`,
      order: 'id.desc',
      limit: '100',
    }) ?? undefined;
    if (!ledger) return null;
  }

  return {
    ok: true,
    economy: { enabled: Boolean(config.enabled), settings, premium },
    ...(items ? { items } : {}),
    ...(coupons ? { coupons } : {}),
    ...(top ? { top } : {}),
    ...(ledger ? { ledger } : {}),
  };
}

async function stateResponse(astro: Parameters<APIRoute>[0], id: string, auth: Exclude<Awaited<ReturnType<typeof getGuildSession>>, { redirect: string }>, section: EconomySection) {
  // Keep the same role-based read boundary as callPettoEconomy before reading the shared REST/DB adapter.
  const decision = auth.access ? pageDecision(auth.access, 'economy') : null;
  if (!decision || decision.allowed) {
    const fromApi = await readEconomyFromApi(astro, id, section);
    if (fromApi) return json(fromApi);
  }

  const result = await callPettoEconomy(astro, id, String(auth.session.userId), 'state', {}, getDashLang(astro));
  return json(result.data ?? { ok: false, error: result.down ? 'bot_unavailable' : result.error ?? 'economy_failed' }, result.ok ? 200 : result.down ? 502 : 400);
}

// State is read-only, so use GET: getGuildSession may use its short-lived cached guild list during a Discord hiccup.
// Writes remain POSTs and still require a fresh access check.
export const GET: APIRoute = async (astro) => {
  const { id } = astro.params as { id: string };
  const auth = await getGuildSession(astro, id);
  if ('redirect' in auth) return json({ ok: false, error: 'unauthorized' }, 401);
  const requestedSection = astro.url.searchParams.get('section') as EconomySection | null;
  const section = requestedSection && economySections.has(requestedSection) ? requestedSection : 'today';
  return stateResponse(astro, id, auth, section);
};

export const POST: APIRoute = async (astro) => {
  const { id } = astro.params as { id: string };
  const auth = await getGuildSession(astro, id);
  if ('redirect' in auth) return json({ ok: false, error: 'unauthorized' }, 401);
  const body = await astro.request.json().catch(() => null) as Record<string, unknown> | null;
  const action = String(body?.action ?? '');
  if (!actions.has(action)) return json({ ok: false, error: 'unknown_action' }, 400);

  if (action === 'state') {
    const requestedSection = String(body?.section ?? '') as EconomySection;
    const section = economySections.has(requestedSection) ? requestedSection : 'today';
    return stateResponse(astro, id, auth, section);
  }

  const result = await callPettoEconomy(astro, id, String(auth.session.userId), action as any, body ?? {}, getDashLang(astro));
  return json(result.data ?? { ok: false, error: result.down ? 'bot_unavailable' : result.error ?? 'economy_failed' }, result.ok ? 200 : result.down ? 502 : 400);
};
