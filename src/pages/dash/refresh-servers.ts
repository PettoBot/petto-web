export const prerender = false;
import type { APIRoute } from 'astro';
import { getDashboardSession } from '../../utils/dashAuth';
import { getCachedUserGuilds, invalidateBotGuildCaches } from '../../utils/discordCache';
import { getEnv } from '../../utils/env';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

/** Forces a fresh read of both the user's Discord guilds and the bot's guild list without logging out. */
export const POST: APIRoute = async (astro) => {
  const session = await getDashboardSession(astro);
  if (!session) return json({ ok: false, error: 'unauthorized' }, 401);

  const botToken = getEnv(astro, 'DISCORD_TOKEN');
  if (botToken) invalidateBotGuildCaches(botToken);

  try {
    await getCachedUserGuilds(session.accessToken, astro.request, { forceRefresh: true });
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: 'discord_unavailable' }, 502);
  }
};
