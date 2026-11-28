export const prerender = false;
import type { APIRoute } from 'astro';
import { encodeSession } from '../../utils/session';
import { cosmeticsFromUser } from '../../utils/discordCosmetics.mjs';
import { profileFromUser } from '../../utils/dashProfile.mjs';
import { getEnv } from '../../utils/env';
import { getDashLang, makeT } from '../../i18n/dash';
import { withDashPrefix } from '../../utils/dashPrefix.mjs';
import { LANDING_PATH, safeLoginReturnTo } from '../../utils/dashLogin.mjs';
import { callPettoSupportJoin } from '../../utils/pettoBotApi';

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
const SUPPORT_GUILD_ID = '1414452131850879080';

/** Return true/false for membership, or null when Discord cannot confirm it. */
async function isSupportServerMember(accessToken: string): Promise<boolean | null> {
  try {
    const response = await fetch('https://discord.com/api/v10/users/@me/guilds?limit=200', {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) {
      console.warn(`[oauth] support-server membership check failed: ${response.status}`);
      return null;
    }
    const guilds = await response.json();
    if (!Array.isArray(guilds)) return null;
    return guilds.some((guild: any) => String(guild?.id) === SUPPORT_GUILD_ID);
  } catch (error) {
    console.warn(`[oauth] support-server membership check failed: ${error instanceof Error ? error.name : 'unknown error'}`);
    return null;
  }
}

/** A small page that shows the loading animation while the next page (the profile) loads. */
function loadingPage(target: string, dt: (key: string) => string): Response {
  const href = escapeHtml(target);
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="1;url=${href}"><title>Petto</title><style>
:root{color-scheme:dark light}html,body{height:100%;margin:0}body{display:grid;place-items:center;background:#111113;color:#f2f1ed;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
@media (prefers-color-scheme:light){body{background:#fff;color:#1b1c20}.b{background:#f7f8fa!important;border-color:#dfe1e6!important}}
.b{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:30px 40px;border:1px solid #34373e;border-radius:18px;background:#1c1c20;animation:in .35s ease both}
.o{position:relative;width:54px;height:54px;margin-bottom:10px}.o span{position:absolute;inset:0;border-radius:50%;border:3px solid transparent;border-top-color:#f0a88f;animation:s 1s linear infinite}
.o span:nth-child(2){inset:7px;opacity:.6;animation-duration:1.4s;animation-direction:reverse}.o span:nth-child(3){inset:16px;opacity:.35;animation-duration:.8s}
strong{font-size:16px}small{font-size:13px;opacity:.65}.l{width:180px;height:4px;border-radius:4px;background:rgba(240,168,143,.18);overflow:hidden;margin-top:12px}.l i{display:block;height:100%;width:40%;border-radius:4px;background:#f0a88f;animation:m 1.2s ease-in-out infinite}
@keyframes s{to{transform:rotate(360deg)}}@keyframes m{0%{transform:translateX(-110%)}100%{transform:translateX(350%)}}@keyframes in{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
</style></head><body><div class="b" role="status"><div class="o"><span></span><span></span><span></span></div><strong>${escapeHtml(dt('Loading your data'))}</strong><small>${escapeHtml(dt('Signing you in…'))}</small><div class="l"><i></i></div></div><script>location.replace(${JSON.stringify(target)})</script></body></html>`;
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export const GET: APIRoute = async ({ url, redirect: plainRedirect, cookies, locals, request }) => {
  // Discord sends everyone back to /dash/callback (no prefix): the next address carries the language the visitor uses, so a Spanish or
  // Portuguese dashboard opens at /es/dash or /pt-br/dash right away.
  const lang = getDashLang({ locals, cookies, request } as any);
  const redirect = (to: string) => plainRedirect(withDashPrefix(to, lang));
  const clientId = getEnv({ locals }, 'DISCORD_CLIENT_ID');
  const clientSecret = getEnv({ locals }, 'DISCORD_CLIENT_SECRET');
  if (!clientId || !clientSecret) return redirect('/dash?error=server_not_configured');

  const code = url.searchParams.get('code');
  if (!code) return redirect('/dash?error=missing_code');

  const redirectUri = `${url.origin}/dash/callback`;

  try {
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });
    if (!tokenRes.ok) {
      // Discord's answer names the cause (invalid_client = wrong secret or app, invalid_grant = redirect_uri or an expired code,
      // 429 = rate limit). It never contains the secret, so it is safe to keep in the host logs.
      const detail = (await tokenRes.text().catch(() => '')).slice(0, 300);
      console.error(`[oauth] token exchange failed: ${tokenRes.status} redirect_uri=${redirectUri} ${detail}`);
      return redirect('/dash?error=token_exchange_failed');
    }
    const token = await tokenRes.json();

    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });
    if (!userRes.ok) {
      console.error(`[oauth] user fetch failed: ${userRes.status}`);
      return redirect('/dash?error=user_fetch_failed');
    }
    const user = await userRes.json();

    const session = {
      userId: user.id,
      username: user.global_name || user.username,
      avatar: user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64` : null,
      ...cosmeticsFromUser(user),
      ...profileFromUser(user),
      discordEmail: user.verified === true && typeof user.email === 'string' && user.email.length <= 254 ? user.email.trim().toLowerCase() : null,
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      expiresAt: Date.now() + token.expires_in * 1000,
    };
    const encoded = await encodeSession(session, clientSecret);

    cookies.set('petto_session', encoded, {
      httpOnly: true,
      secure: url.protocol === 'https:',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    // A form filled on the web says which form in the OAuth state (form.<public id>.<lang>), so the visitor comes back to it even
    // without the cookie.
    const fromState = /^form\.([0-9A-Za-z]{12})\.(en|es|pt)$/.exec(url.searchParams.get('state') ?? '');
    const afterLogin = cookies.get('petto_after_login')?.value || (fromState ? `${fromState[2] === 'es' ? '/es' : fromState[2] === 'pt' ? '/pt-br' : ''}/form/${fromState[1]}` : undefined);
    cookies.delete('petto_after_login', { path: '/' });
    // Only places of this site that need a signed-in member: the dashboard, the appeal site, the feedback board, the forms filled on the web, and the checkout that opens from the Premium page.
    const returnTo = safeLoginReturnTo(afterLogin);

    // Only when this very login asked to join the support server, and Discord gave the permission for it: the bot adds the person. The login
    // never waits for it or fails because of it.
    const wantsJoin = cookies.get('petto_join_support')?.value === '1';
    cookies.delete('petto_join_support', { path: '/' });
    if (wantsJoin && String(token.scope ?? '').split(' ').includes('guilds.join')) {
      await callPettoSupportJoin({ locals } as any, user.id, token.access_token).catch(() => null);
    }

    // A new visitor sees the optional support-server choice after authentication, and only when Discord confirms they are not already in it.
    // If Discord is unavailable, keep the login working and skip the prompt rather than risk asking an existing member.
    if (!wantsJoin && cookies.get('petto_support_asked')?.value !== '1' && await isSupportServerMember(token.access_token) === false) {
      cookies.set('petto_after_login', returnTo, {
        httpOnly: true,
        secure: url.protocol === 'https:',
        sameSite: 'lax',
        path: '/',
        maxAge: 600,
      });
      return redirect('/dash/login?support=after');
    }
    // The destination is checked above, so it is safe to put in the page. Only the plain landing page gets the animation.
    if (returnTo === LANDING_PATH) return loadingPage(withDashPrefix(returnTo, lang), makeT(lang));
    return redirect(returnTo);
  } catch {
    return redirect('/dash?error=login_failed');
  }
};
