import { g as getDashboardSession } from '../../chunks/dashAuth_BbS142Qi.mjs';
import { i as invalidateBotGuildCaches, b as getCachedUserGuilds } from '../../chunks/discordCache_DWf5ALrA.mjs';
import { g as getEnv } from '../../chunks/env_WnBvzCjc.mjs';
export { renderers } from '../../renderers.mjs';

const prerender = false;
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
});
const POST = async (astro) => {
  const session = await getDashboardSession(astro);
  if (!session) return json({ ok: false, error: "unauthorized" }, 401);
  const botToken = getEnv(astro, "DISCORD_TOKEN");
  if (botToken) invalidateBotGuildCaches(botToken);
  try {
    await getCachedUserGuilds(session.accessToken, astro.request, { forceRefresh: true });
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: "discord_unavailable" }, 502);
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  POST,
  prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
