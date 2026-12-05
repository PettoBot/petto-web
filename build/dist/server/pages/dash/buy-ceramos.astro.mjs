import { c as createAstro, a as createComponent, d as renderComponent, r as renderTemplate, m as maybeRenderHead, F as Fragment, b as addAttribute } from '../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { $ as $$Icon } from '../../chunks/Icon_D004T5mX.mjs';
import { $ as $$DashMeLayout } from '../../chunks/DashMeLayout_Dg4iegkS.mjs';
import { $ as $$DashPanelHead } from '../../chunks/DashPanelHead_CLMgqgR-.mjs';
import { $ as $$DashShopShared } from '../../chunks/DashShopShared_ivMlHnBy.mjs';
import { $ as $$CeramosBalance } from '../../chunks/CeramosBalance_RtadDJlJ.mjs';
import { $ as $$CheckoutConsent } from '../../chunks/CheckoutConsent_BhJLEx7I.mjs';
import { g as getDashLang, m as makeT } from '../../chunks/dash_deFZ8g-7.mjs';
/* empty css                                          */
import { g as getDashboardSession } from '../../chunks/dashAuth_BbS142Qi.mjs';
import { e as callPettoCeramos } from '../../chunks/pettoBotApi_CXLrTMam.mjs';
import { i as isPettoOwner, n as coinCheckoutReady } from '../../chunks/premiumAdmin_DIviu5v4.mjs';
export { renderers } from '../../renderers.mjs';

const $$Astro$1 = createAstro("https://petto.sbs");
const $$DashBuyCeramos = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$DashBuyCeramos;
  const { user, packs, ready, balance, paid, failed, why = "" } = Astro2.props;
  const lang = getDashLang(Astro2);
  const dt = makeT(lang);
  const names = { pile: dt("Pile of coins"), "small-bag": dt("Small bag"), "big-bag": dt("Big bag"), chest: dt("Treasure chest") };
  const number = new Intl.NumberFormat(lang);
  const featured = packs?.reduce((best, pack) => !best || pack.coins > best.coins ? pack : best, null)?.id;
  return renderTemplate`${renderComponent($$result, "DashMeLayout", $$DashMeLayout, { "user": user, "active": "buy", "pageTitle": "Buy ceramos" }, { "default": ($$result2) => renderTemplate` ${renderComponent($$result2, "DashShopShared", $$DashShopShared, {})} ${renderComponent($$result2, "DashPanelHead", $$DashPanelHead, { "title": dt("Buy ceramos"), "eyebrow": dt("Ceramos"), "icon": "ph:coins-fill", "back": false }, { "default": ($$result3) => renderTemplate`${balance !== null && renderTemplate`${maybeRenderHead()}<div class="bd-wallet">${renderComponent($$result3, "CeramosBalance", $$CeramosBalance, { "balance": balance })}</div>`}` })} <section class="bc-intro" aria-labelledby="bc-intro-title"> <div class="bc-intro-copy"> <span class="bc-kicker"><i class="bc-kicker-dot"></i>${dt("Petto wallet")}</span> <h2 id="bc-intro-title">${dt("Pick a pack and keep your balance ready.")}</h2> <p>${dt("Ceramos are for banners, name fonts, packs and badges. Buy them whenever you want: the ceramos arrive a few seconds after the payment and never expire.")}</p> <div class="bc-benefits"> <span>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:check-circle-fill", "width": "15", "height": "15" })}${dt("They never expire")}</span> <span>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:lightning-fill", "width": "15", "height": "15" })}${dt("Added after payment")}</span> </div> </div> <div class="bc-intro-art" aria-hidden="true"> <span class="bc-orbit bc-orbit-one"></span><span class="bc-orbit bc-orbit-two"></span> <img src="/assets/ceramos/coin.png" alt="" width="128" height="128"> <i class="bc-art-spark bc-art-spark-one"></i><i class="bc-art-spark bc-art-spark-two"></i> </div> </section> ${paid && renderTemplate`<p class="bc-msg" role="status">${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:check-circle-fill", "width": "18", "height": "18" })}${dt("Thank you! Your payment was received. Your ceramos arrive in a few seconds: refresh the page to see them.")}</p>`}${failed && renderTemplate`<p class="bc-msg is-bad" role="alert">${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:siren-fill", "width": "18", "height": "18" })}<span>${dt("The payment page could not be opened. Try again in a moment.")}${why && renderTemplate`${renderComponent($$result2, "Fragment", Fragment, {}, { "default": ($$result3) => renderTemplate`<br><small>${dt("Only you see this: {why}", { why })}</small>` })}`}</span></p>`}<div class="bc-section-head"> <div><span class="bc-section-kicker">${dt("Ceramos packs")}</span><h2>${dt("Choose your amount")}</h2></div> <p>${dt("You pay in Polar. Payments are not refunded, except a charge that was duplicated, made by mistake or never delivered.")}</p> </div> ${!packs && renderTemplate`<div class="bc-error" role="alert">${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:siren-fill", "width": "22", "height": "22" })}<div><strong>${dt("Packs are not available right now.")}</strong><span>${dt("Petto did not answer. Try again in a moment.")}</span></div></div>`}${packs && packs.length === 0 && renderTemplate`<div class="bc-error">${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:package-fill", "width": "22", "height": "22" })}<div><strong>${dt("No packs are available right now.")}</strong><span>${dt("Check back later.")}</span></div></div>`}${packs && packs.length > 0 && renderTemplate`<div class="bc-grid"> ${packs.map((pack, index) => renderTemplate`<article${addAttribute(["bc-card", { "is-featured": pack.id === featured }], "class:list")}> ${pack.id === featured && renderTemplate`<span class="bc-popular">${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sparkle-fill", "width": "13", "height": "13" })}${dt("Most ceramos")}</span>`} <div class="bc-card-art"><img${addAttribute(`/assets/ceramos/${pack.id}.webp`, "src")} alt="" width="512" height="512"${addAttribute(index > 1 ? "lazy" : "eager", "loading")}></div> <div class="bc-card-copy"> <h3>${names[pack.id] ?? pack.id}</h3> <p class="bc-coins"><i class="bd-coin"></i><b>${number.format(pack.coins)}</b><span>${dt("ceramos")}</span></p> </div> <div class="bc-card-bottom"> <p class="bc-price">$${pack.price.toFixed(2)} <small>USD</small></p> ${ready[pack.id] ? renderTemplate`<a class="btn bc-buy"${addAttribute(`/dash/buy-ceramos?buy=${encodeURIComponent(pack.id)}`, "href")}>${dt("Buy")}${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:arrow-up-right", "width": "15", "height": "15" })}</a>` : renderTemplate`<button type="button" class="btn bc-buy" disabled>${dt("Not available yet")}</button>`} </div> </article>`)} </div>`}<p class="bc-note">${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:lock-key-fill", "width": "14", "height": "14" })}${dt("Checkout is handled by Polar. Your ceramos are added after payment confirmation.")}</p> ${renderComponent($$result2, "CheckoutConsent", $$CheckoutConsent, { "lang": lang })} ` })} `;
}, "/home/runner/work/petto-web/petto-web/src/components/DashBuyCeramos.astro", void 0);

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$BuyCeramos = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$BuyCeramos;
  const session = await getDashboardSession(Astro2);
  if (!session) {
    Astro2.cookies.set("petto_after_login", `${Astro2.url.pathname}${Astro2.url.search}`, { httpOnly: true, secure: Astro2.url.protocol === "https:", sameSite: "lax", path: "/", maxAge: 10 * 60 });
    return Astro2.redirect("/dash");
  }
  const [catalog, state] = await Promise.all([callPettoCeramos(Astro2, session.userId, "catalog"), callPettoCeramos(Astro2, session.userId, "state")]);
  const packs = catalog.ok ? catalog.data.coinPacks : null;
  const why = isPettoOwner(Astro2, session.userId) ? (Astro2.url.searchParams.get("why") ?? "").slice(0, 220) : "";
  const ready = coinCheckoutReady(Astro2, (packs ?? []).map((pack) => pack.id));
  return renderTemplate`${renderComponent($$result, "DashBuyCeramos", $$DashBuyCeramos, { "user": session, "packs": packs, "ready": ready, "balance": state.ok ? state.data.balance : null, "paid": Astro2.url.searchParams.get("paid") === "1", "failed": Astro2.url.searchParams.get("error") === "checkout_unavailable", "why": why })}`;
}, "/home/runner/work/petto-web/petto-web/src/pages/dash/buy-ceramos.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/dash/buy-ceramos.astro";
const $$url = "/dash/buy-ceramos";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$BuyCeramos,
  file: $$file,
  prerender,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
