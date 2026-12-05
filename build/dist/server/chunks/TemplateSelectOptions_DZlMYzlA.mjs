import { c as createAstro, a as createComponent, m as maybeRenderHead, b as addAttribute, r as renderTemplate } from './astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import 'clsx';
import { m as makeT, g as getDashLang } from './dash_deFZ8g-7.mjs';

const $$Astro = createAstro("https://petto.sbs");
const $$TemplateSelectOptions = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$TemplateSelectOptions;
  const { templates, cards = [], selected = "" } = Astro2.props;
  const dt = makeT(getDashLang(Astro2));
  const current = selected ?? "";
  return renderTemplate`${templates.length > 0 && (cards.length > 0 ? renderTemplate`${maybeRenderHead()}<optgroup${addAttribute(dt("Embed templates"), "label")}>${templates.map((name) => renderTemplate`<option${addAttribute(name, "value")}${addAttribute(name === current, "selected")}>${name}</option>`)}</optgroup>` : templates.map((name) => renderTemplate`<option${addAttribute(name, "value")}${addAttribute(name === current, "selected")}>${name}</option>`))}${cards.length > 0 && renderTemplate`<optgroup${addAttribute(dt("Image cards"), "label")}>${cards.map((name) => {
    const value = `card:${name}`;
    return renderTemplate`<option${addAttribute(value, "value")}${addAttribute(value === current, "selected")}>${name}</option>`;
  })}</optgroup>`}`;
}, "/home/runner/work/petto-web/petto-web/src/components/TemplateSelectOptions.astro", void 0);

export { $$TemplateSelectOptions as $ };
