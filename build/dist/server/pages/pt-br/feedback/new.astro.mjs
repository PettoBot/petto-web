import { c as createAstro, a as createComponent } from '../../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import 'clsx';
export { renderers } from '../../../renderers.mjs';

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$New = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$New;
  if (Astro2.cookies.get("petto_cookie_consent")?.value === "preferences") Astro2.cookies.set("petto_lang", "pt-BR", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", secure: Astro2.url.protocol === "https:" });
  return Astro2.redirect("/feedback/new");
}, "/home/runner/work/petto-web/petto-web/src/pages/pt-br/feedback/new.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/pt-br/feedback/new.astro";
const $$url = "/pt-br/feedback/new";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
	__proto__: null,
	default: $$New,
	file: $$file,
	prerender,
	url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
