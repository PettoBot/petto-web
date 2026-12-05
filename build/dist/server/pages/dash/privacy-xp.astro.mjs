import { g as getDashboardSession } from '../../chunks/dashAuth_BbS142Qi.mjs';
import { s as saveGlobalLeaderboardVisibility } from '../../chunks/globalLeaderboard_CbWQapY6.mjs';
export { renderers } from '../../renderers.mjs';

const prerender = false;
const POST = async (context) => {
  const session = await getDashboardSession(context);
  if (!session) return context.redirect("/dash", 303);
  const form = await context.request.formData();
  const raw = form.get("visible");
  if (raw !== "true" && raw !== "false") return context.redirect("/dash/privacy?globalXp=error", 303);
  const saved = await saveGlobalLeaderboardVisibility(context, session.userId, raw === "true");
  return context.redirect(`/dash/privacy?globalXp=${saved ? "saved" : "error"}`, 303);
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  POST,
  prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
