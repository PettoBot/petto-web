export const prerender = false;
import type { APIRoute } from 'astro';
import { dashAuthorizeUrl } from '../../utils/discordLogin';
import { safeLoginReturnTo, LANDING_PATH } from '../../utils/dashLogin.mjs';
import { getDashboardSession } from '../../utils/dashAuth';
import { getDashLang, makeT } from '../../i18n/dash';
import { withDashPrefix } from '../../utils/dashPrefix.mjs';

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
const YEAR = 60 * 60 * 24 * 365;

/** The optional support-server choice is shown only after Discord has authenticated the visitor. */
function questionPage(lang: ReturnType<typeof getDashLang>, dt: (key: string) => string): Response {
  const yes = escapeHtml(withDashPrefix('/dash/login?support=yes', lang));
  const no = escapeHtml(withDashPrefix('/dash/login?support=no', lang));
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(dt('Join the support server?'))}</title><style>
:root{color-scheme:dark light}html,body{height:100%;margin:0}body{display:grid;place-items:center;padding:16px;box-sizing:border-box;background:#111113;color:#f2f1ed;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
@media (prefers-color-scheme:light){body{background:#fff;color:#1b1c20}.b{background:#f7f8fa!important;border-color:#dfe1e6!important}.n{background:transparent!important;color:inherit!important;border-color:#c9ccd3!important}}
.b{display:flex;flex-direction:column;gap:10px;max-width:420px;width:100%;padding:28px;border:1px solid #34373e;border-radius:18px;background:#1c1c20;box-sizing:border-box}
h1{font-size:18px;margin:0}p{font-size:14px;line-height:1.5;margin:0;opacity:.8}.r{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
a{flex:1 1 140px;text-align:center;text-decoration:none;font-weight:600;font-size:14px;padding:11px 16px;border-radius:12px;border:1px solid transparent}
.y{background:#4fbf7f;color:#08210f}.n{background:transparent;color:#f2f1ed;border-color:#4a4d55}
</style></head><body><div class="b"><h1>${escapeHtml(dt('Join the support server?'))}</h1><p>${escapeHtml(dt('Petto can add you to its support server now, so you can ask for help and follow the news. Discord asks you to allow it on its own screen, and you can leave the server any time.'))}</p><div class="r"><a class="y" href="${yes}">${escapeHtml(dt('Yes, add me'))}</a><a class="n" href="${no}">${escapeHtml(dt('No, thanks'))}</a></div></div></body></html>`;
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export const GET: APIRoute = async ({ locals, url, redirect, cookies, request }) => {
  const lang = getDashLang({ locals, cookies, request } as any);
  const secure = url.protocol === 'https:';
  const support = url.searchParams.get('support');

  if (support === 'after' || support === 'yes' || support === 'no') {
    const session = await getDashboardSession({ locals, url, cookies, request } as any);
    if (!session) return redirect(withDashPrefix('/dash', lang), 302);
    const next = safeLoginReturnTo(cookies.get('petto_after_login')?.value ?? LANDING_PATH);

    if (support === 'after') {
      // A previous answer is respected across logins. The callback also checks server membership before it sends anyone here.
      if (cookies.get('petto_support_asked')?.value === '1') {
        cookies.delete('petto_after_login', { path: '/' });
        return redirect(withDashPrefix(next, lang), 302);
      }
      return questionPage(lang, makeT(lang));
    }

    cookies.set('petto_support_asked', '1', { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: YEAR });
    cookies.delete('petto_after_login', { path: '/' });
    if (support === 'no') {
      cookies.delete('petto_join_support', { path: '/' });
      return redirect(withDashPrefix(next, lang), 302);
    }

    cookies.set('petto_after_login', next, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 600 });
    cookies.set('petto_join_support', '1', { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 600 });
    const to = dashAuthorizeUrl({ locals, url }, { joinSupport: true });
    return redirect(to ?? withDashPrefix('/dash?error=server_not_configured', lang), 302);
  }

  // The first Discord authorization never asks for guilds.join. The optional server invitation comes after login.
  cookies.delete('petto_join_support', { path: '/' });
  const to = dashAuthorizeUrl({ locals, url }, { joinSupport: false });
  return redirect(to ?? withDashPrefix('/dash?error=server_not_configured', lang), 302);
};
