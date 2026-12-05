import { c as createAstro, a as createComponent, d as renderComponent, r as renderTemplate } from '../../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { $ as $$DashGlobalLeaderboard } from '../../../chunks/DashGlobalLeaderboard_CTfyKRlO.mjs';
import { g as getDashboardSession } from '../../../chunks/dashAuth_BbS142Qi.mjs';
import { g as getGlobalLeaderboard } from '../../../chunks/globalLeaderboard_CbWQapY6.mjs';
export { renderers } from '../../../renderers.mjs';

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$Richest = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Richest;
  const session = await getDashboardSession(Astro2);
  if (!session) {
    Astro2.cookies.set("petto_after_login", `${Astro2.url.pathname}${Astro2.url.search}`, { httpOnly: true, secure: Astro2.url.protocol === "https:", sameSite: "lax", path: "/", maxAge: 10 * 60 });
    return Astro2.redirect("/dash");
  }
  const page = Math.max(1, Math.min(4, Math.floor(Number(Astro2.url.searchParams.get("page"))) || 1));
  const data = await getGlobalLeaderboard(Astro2, session.userId, "richest", page);
  return renderTemplate`${renderComponent($$result, "DashGlobalLeaderboard", $$DashGlobalLeaderboard, { "user": session, "board": "richest", "page": page, "data": data })}`;
}, "/home/runner/work/petto-web/petto-web/src/pages/dash/leaderboard/richest.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/dash/leaderboard/richest.astro";
const $$url = "/dash/leaderboard/richest";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Richest,
  file: $$file,
  prerender,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
