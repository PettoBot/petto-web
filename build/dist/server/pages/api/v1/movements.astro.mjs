import { a as answerWithKey } from '../../../chunks/publicApi_C0u0_uEe.mjs';
export { renderers } from '../../../renderers.mjs';

const prerender = false;
const GET = (context) => answerWithKey(context, "movements");

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
	__proto__: null,
	GET,
	prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
