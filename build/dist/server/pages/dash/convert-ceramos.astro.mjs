import { c as createAstro, a as createComponent, d as renderComponent, r as renderTemplate, m as maybeRenderHead } from '../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { $ as $$Icon } from '../../chunks/Icon_D004T5mX.mjs';
import { $ as $$DashMeLayout } from '../../chunks/DashMeLayout_Dg4iegkS.mjs';
import { $ as $$DashPanelHead } from '../../chunks/DashPanelHead_CLMgqgR-.mjs';
import { $ as $$DashShopShared } from '../../chunks/DashShopShared_ivMlHnBy.mjs';
import { m as makeT, g as getDashLang } from '../../chunks/dash_deFZ8g-7.mjs';
/* empty css                                              */
import { g as getDashboardSession } from '../../chunks/dashAuth_BbS142Qi.mjs';
export { renderers } from '../../renderers.mjs';

const $$Astro$1 = createAstro("https://petto.sbs");
const $$DashConvertCeramos = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$DashConvertCeramos;
  const { user } = Astro2.props;
  const dt = makeT(getDashLang(Astro2));
  return renderTemplate`${renderComponent($$result, "DashMeLayout", $$DashMeLayout, { "user": user, "active": "convert", "pageTitle": "Convert ceramos" }, { "default": ($$result2) => renderTemplate` ${renderComponent($$result2, "DashShopShared", $$DashShopShared, {})} ${renderComponent($$result2, "DashPanelHead", $$DashPanelHead, { "title": dt("Convert ceramos"), "eyebrow": dt("Ceramos"), "icon": "ph:arrows-left-right-fill", "back": false })} ${maybeRenderHead()}<section class="cc-card" aria-labelledby="cc-title"> <div class="cc-art" aria-hidden="true"> <span class="cc-orbit"></span> <span class="cc-coin cc-gold"><img src="/assets/ceramos/coin.png" alt="" width="64" height="64"></span> ${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:arrows-left-right-fill", "width": "25", "height": "25" })} <span class="cc-coin cc-purple">${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:coins-fill", "width": "28", "height": "28" })}</span> </div> <span class="cc-badge"><i></i>${dt("In preparation")}</span> <h2 id="cc-title">${dt("Convert ceramos")}</h2> <p>${dt("Conversion is not available yet.")}</p> <p class="cc-detail">${dt("This page will let you exchange ceramos once the economy is ready.")}</p> </section> ` })} `;
}, "/home/runner/work/petto-web/petto-web/src/components/DashConvertCeramos.astro", void 0);

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$ConvertCeramos = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$ConvertCeramos;
  const session = await getDashboardSession(Astro2);
  if (!session) {
    Astro2.cookies.set("petto_after_login", `${Astro2.url.pathname}${Astro2.url.search}`, { httpOnly: true, secure: Astro2.url.protocol === "https:", sameSite: "lax", path: "/", maxAge: 10 * 60 });
    return Astro2.redirect("/dash");
  }
  return renderTemplate`${renderComponent($$result, "DashConvertCeramos", $$DashConvertCeramos, { "user": session })}`;
}, "/home/runner/work/petto-web/petto-web/src/pages/dash/convert-ceramos.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/dash/convert-ceramos.astro";
const $$url = "/dash/convert-ceramos";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$ConvertCeramos,
  file: $$file,
  prerender,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
