import { a as getGuildSession } from '../../../../chunks/dashAuth_BbS142Qi.mjs';
import { H as callPettoMemberSearch } from '../../../../chunks/pettoBotApi_CXLrTMam.mjs';
import { g as getMemberProfiles, m as memberAvatarUrl } from '../../../../chunks/memberNames_skiCoAs8.mjs';
import { g as getEnv } from '../../../../chunks/env_WnBvzCjc.mjs';
export { renderers } from '../../../../renderers.mjs';

const prerender = false;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const GET = async (astro) => {
  const { id } = astro.params;
  const auth = await getGuildSession(astro, id);
  if ("redirect" in auth) return json({ members: [] }, 401);
  const query = String(new URL(astro.request.url).searchParams.get("q") ?? "").trim().slice(0, 32);
  if (/^\d{15,25}$/.test(query)) {
    const botToken = getEnv(astro, "DISCORD_BOT_TOKEN");
    const profiles = await getMemberProfiles(astro, id, [query], botToken, { fallback: "user", userId: String(auth.session.userId) });
    const profile = profiles.get(query);
    return json({ members: profile ? [{ id: profile.id, username: profile.username, displayName: profile.displayName, avatar: memberAvatarUrl(profile.id, profile, 32) }] : [] });
  }
  const found = await callPettoMemberSearch(astro, id, String(auth.session.userId), query);
  return json({ members: found.map((member) => ({ id: member.id, username: member.username, displayName: member.displayName, avatar: memberAvatarUrl(member.id, member, 32) })) });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET,
  prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
