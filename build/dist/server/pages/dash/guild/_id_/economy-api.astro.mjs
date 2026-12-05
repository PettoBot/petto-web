import { a as getGuildSession, p as pageDecision } from '../../../../chunks/dashAuth_BbS142Qi.mjs';
import { y as callPettoEconomy } from '../../../../chunks/pettoBotApi_CXLrTMam.mjs';
import { g as getEnv } from '../../../../chunks/env_WnBvzCjc.mjs';
import { g as getDashLang } from '../../../../chunks/dash_deFZ8g-7.mjs';
export { renderers } from '../../../../renderers.mjs';

const prerender = false;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const actions = /* @__PURE__ */ new Set(["state", "save", "item", "delete-item", "coupon", "delete-coupon", "adjust", "ledger", "leaderboard"]);
const economySections = /* @__PURE__ */ new Set(["today", "core", "manage", "shop", "rewards", "games", "passive", "drops"]);
async function readEconomyFromApi(astro, guildId, section) {
  const baseUrl = getEnv(astro, "PETTO_BOT_API_URL")?.replace(/\/+$/, "");
  const apiKey = getEnv(astro, "PETTO_BOT_API_SECRET");
  if (!baseUrl || !apiKey) return null;
  const headers = { apikey: apiKey, Authorization: `Bearer ${apiKey}`, Accept: "application/json" };
  const read = async (table, query) => {
    const params = new URLSearchParams(query);
    try {
      const response = await fetch(`${baseUrl}/rest/v1/${table}?${params}`, { headers, signal: AbortSignal.timeout(8e3) });
      if (!response.ok) return null;
      const rows = await response.json();
      return Array.isArray(rows) ? rows : null;
    } catch {
      return null;
    }
  };
  const guild = `eq.${guildId}`;
  const configs = await read("server_economy_config", { guild_id: guild, select: "enabled,settings", limit: "1" });
  const config = configs?.[0];
  const settings = config?.settings;
  if (!settings?.currency || !settings?.bank || !settings?.rewards || !settings?.games || !settings?.passive) return null;
  const conversion = settings.ceramosConversion && typeof settings.ceramosConversion === "object" ? settings.ceramosConversion : {};
  const configuredRate = Number(conversion.coinsPerCeramo);
  settings.ceramosConversion = {
    enabled: conversion.enabled === true,
    coinsPerCeramo: Number.isFinite(configuredRate) ? Math.max(5e3, Math.min(1e12, Math.floor(configuredRate))) : 5e3
  };
  let items;
  let coupons;
  let top;
  let ledger;
  let premium = false;
  if (section === "today" || section === "shop") {
    const select = section === "today" ? "id" : "id,name,description,category,price,role_id,stock,enabled,created_at";
    items = await read("server_economy_shop_items", { guild_id: guild, select, order: "category.asc,id.desc", limit: "500" }) ?? void 0;
    if (!items) return null;
    if (section === "shop") {
      coupons = await read("server_economy_coupons", { guild_id: guild, select: "id,code,discount_percent,max_uses,used_count,expires_at,enabled", order: "id.desc", limit: "100" }) ?? void 0;
      if (!coupons) return null;
    }
  }
  if (section === "manage") {
    const balances = await read("server_economy_balances", { guild_id: guild, select: "user_id,wallet,bank", limit: "1000" });
    if (!balances) return null;
    const assignments = await read("premium_slot_assignments", { guild_id: guild, status: "eq.active", select: "entitlement_id", limit: "1" });
    if (!assignments) return null;
    const assignment = assignments[0];
    if (assignment) {
      const entitlements = await read("premium_entitlements", {
        id: `eq.${assignment.entitlement_id}`,
        select: "status,current_period_end",
        limit: "1"
      });
      if (!entitlements) return null;
      const entitlement = entitlements[0];
      premium = entitlement?.status === "active" && (!entitlement.current_period_end || new Date(entitlement.current_period_end).getTime() > Date.now());
    }
    top = balances.map((row) => ({ ...row, total: Number(row.wallet ?? 0) + Number(row.bank ?? 0) })).filter((row) => row.total > 0).sort((a, b) => b.total - a.total || String(a.user_id).localeCompare(String(b.user_id))).slice(0, 100);
    const ledgerSince = new Date(Date.now() - (premium ? 365 : 30) * 864e5).toISOString();
    ledger = await read("server_economy_ledger", {
      guild_id: guild,
      select: "user_id,delta_wallet,delta_bank,reason,created_at",
      created_at: `gte.${ledgerSince}`,
      order: "id.desc",
      limit: "100"
    }) ?? void 0;
    if (!ledger) return null;
  }
  return {
    ok: true,
    economy: { enabled: Boolean(config.enabled), settings, premium },
    ...items ? { items } : {},
    ...coupons ? { coupons } : {},
    ...top ? { top } : {},
    ...ledger ? { ledger } : {}
  };
}
async function stateResponse(astro, id, auth, section) {
  const decision = auth.access ? pageDecision(auth.access, "economy") : null;
  if (!decision || decision.allowed) {
    const fromApi = await readEconomyFromApi(astro, id, section);
    if (fromApi) return json(fromApi);
  }
  const result = await callPettoEconomy(astro, id, String(auth.session.userId), "state", {}, getDashLang(astro));
  return json(result.data ?? { ok: false, error: result.down ? "bot_unavailable" : result.error ?? "economy_failed" }, result.ok ? 200 : result.down ? 502 : 400);
}
const GET = async (astro) => {
  const { id } = astro.params;
  const auth = await getGuildSession(astro, id);
  if ("redirect" in auth) return json({ ok: false, error: "unauthorized" }, 401);
  const requestedSection = astro.url.searchParams.get("section");
  const section = requestedSection && economySections.has(requestedSection) ? requestedSection : "today";
  return stateResponse(astro, id, auth, section);
};
const POST = async (astro) => {
  const { id } = astro.params;
  const auth = await getGuildSession(astro, id);
  if ("redirect" in auth) return json({ ok: false, error: "unauthorized" }, 401);
  const body = await astro.request.json().catch(() => null);
  const action = String(body?.action ?? "");
  if (!actions.has(action)) return json({ ok: false, error: "unknown_action" }, 400);
  if (action === "state") {
    const requestedSection = String(body?.section ?? "");
    const section = economySections.has(requestedSection) ? requestedSection : "today";
    return stateResponse(astro, id, auth, section);
  }
  const result = await callPettoEconomy(astro, id, String(auth.session.userId), action, body ?? {}, getDashLang(astro));
  return json(result.data ?? { ok: false, error: result.down ? "bot_unavailable" : result.error ?? "economy_failed" }, result.ok ? 200 : result.down ? 502 : 400);
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET,
  POST,
  prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
