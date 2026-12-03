// Dynamic 1200x630 OpenGraph card renderer for public server leaderboards and individual partners.
// Runs on Node (Discloud) using sharp; returns null on edge runtimes so callers can redirect to the static WebP card.
import type { Locale } from '../i18n/ui';

const WIDTH = 1200;
const HEIGHT = 630;

const esc = (text: unknown) => String(text ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/**
 * Strips exotic decorative symbols/emojis/non-Latin scripts that bundled Latin TTF fonts
 * lack glyphs for (avoiding tofu boxes on minimal Linux containers without system fonts).
 */
function cleanOgText(raw: unknown, fallback = ''): string {
  const cleaned = String(raw ?? '')
    .normalize('NFKC')
    // Replace decorative bullet/dot variants with clean middot
    .replace(/[•∙⋅◦●]/g, '·')
    // Keep printable ASCII, Latin-1/Extended-A/B, common punctuation, dashes, middot, ellipsis
    .replace(/[^\u0020-\u007E\u00A0-\u024F\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || fallback;
}

type FontFiles = { sansMed: string; sansBold: string; monoBold: string };

function resolveFonts(pathMod: any, fsMod: any, publicDir: string): FontFiles | null {
  const ogDir = pathMod.join(publicDir, 'fonts/og');
  const sansMed = pathMod.join(ogDir, 'PlusJakartaSans-500.ttf');
  const sansBold = pathMod.join(ogDir, 'PlusJakartaSans-700.ttf');
  const monoBold = pathMod.join(ogDir, 'JetBrainsMono-700.ttf');
  if (fsMod.existsSync(sansMed) && fsMod.existsSync(sansBold) && fsMod.existsSync(monoBold)) {
    return { sansMed, sansBold, monoBold };
  }
  return null;
}

async function renderTextLayer(
  sharp: any,
  opts: {
    text: string;
    fontfile: string;
    fontFamily: string;
    sizePx: number;
    color: string;
    weight?: 'normal' | 'bold';
    width?: number;
    align?: 'left' | 'centre' | 'right';
    letterSpacingPt?: number;
  },
): Promise<{ input: Buffer; width: number; height: number }> {
  const safe = esc(opts.text);
  const weightAttr = opts.weight === 'bold' ? ' weight="bold"' : '';
  const lsAttr = opts.letterSpacingPt ? ` letter_spacing="${Math.round(opts.letterSpacingPt * 1024)}"` : '';
  const markup = `<span foreground="${opts.color}"${weightAttr}${lsAttr}>${safe}</span>`;
  // At dpi=72, 1pt == 1px in Pango so font size matches pixel layout directly.
  const textOpts: Record<string, any> = {
    text: markup,
    font: `${opts.fontFamily} ${opts.sizePx}`,
    fontfile: opts.fontfile,
    rgba: true,
    dpi: 72,
    align: opts.align ?? 'left',
  };
  if (opts.width) textOpts.width = opts.width;
  const { data, info } = await sharp({ text: textOpts }).png().toBuffer({ resolveWithObject: true });
  return { input: data, width: info.width, height: info.height };
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  const used = lines.join(' ').split(' ').filter(Boolean).length;
  const rest = words.slice(used).join(' ');
  if (rest) {
    lines.push(rest.length > maxChars + 4 ? `${rest.slice(0, maxChars + 1).trimEnd()}…` : rest);
  }
  return lines.slice(0, maxLines);
}

async function fetchRemoteBuffer(url: string): Promise<Buffer | null> {
  if (!/^https:\/\/[a-z0-9.-]+/i.test(url)) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2_500) });
    if (!res.ok) return null;
    const len = Number(res.headers.get('content-length') ?? 0);
    if (len > 4 * 1024 * 1024) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

declare const __NODE_TARGET__: boolean;

async function loadNodeTools() {
  if (!__NODE_TARGET__ || typeof process === 'undefined' || !process.versions?.node) return null;
  try {
    const dynImport = (specifier: string) => import(/* @vite-ignore */ specifier);
    const [{ default: sharp }, pathMod, fsMod] = await Promise.all([
      dynImport('sharp'),
      dynImport('node:path'),
      dynImport('node:fs'),
    ]);
    const cwd = process.cwd();
    const candidates = [
      pathMod.join(cwd, 'build/dist/client'),
      pathMod.join(cwd, 'dist/client'),
      pathMod.join(cwd, 'build/client'),
      pathMod.join(cwd, 'public'),
    ];
    const publicDir = candidates.find((dir) => fsMod.existsSync(pathMod.join(dir, 'assets/petto-emblem.svg'))) ?? null;
    if (!publicDir) return null;
    return { sharp, path: pathMod, fs: fsMod, publicDir };
  } catch {
    return null;
  }
}

async function whiteDuckPng(sharp: any, pathMod: any, publicDir: string, w: number, h: number): Promise<Buffer> {
  const raw = await sharp(pathMod.join(publicDir, 'assets/petto-emblem.svg'))
    .resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < raw.data.length; i += 4) {
    if (raw.data[i + 3] > 0) {
      raw.data[i] = 255;
      raw.data[i + 1] = 255;
      raw.data[i + 2] = 255;
    }
  }
  return sharp(raw.data, { raw: raw.info }).png().toBuffer();
}

export async function renderLeaderboardOg(opts: {
  lang: Locale;
  name: string;
  iconUrl?: string | null;
  bannerUrl?: string | null;
  memberCount?: number | null;
}): Promise<Buffer | null> {
  try {
  const tools = await loadNodeTools();
  if (!tools) return null;
  const { sharp, path: pathMod, fs: fsMod, publicDir } = tools;
  const fonts = resolveFonts(pathMod, fsMod, publicDir);
  if (!fonts) return null;

  const copy = {
    en: { pill: 'LEADERBOARD', sub: 'Top members · Messages, Voice & Levels live', stat1Label: 'RANKING', stat1Val: 'Top 100', stat2Label: 'ACTIVITY', stat2Val: 'Text · Voice · XP', membersLabel: 'MEMBERS' },
    es: { pill: 'LEADERBOARD', sub: 'Top miembros · Mensajes, Voz y Niveles en vivo', stat1Label: 'RANKING', stat1Val: 'Top 100', stat2Label: 'ACTIVIDAD', stat2Val: 'Texto · Voz · XP', membersLabel: 'MIEMBROS' },
    'pt-BR': { pill: 'LEADERBOARD', sub: 'Top membros · Mensagens, Voz e Níveis ao vivo', stat1Label: 'RANKING', stat1Val: 'Top 100', stat2Label: 'ATIVIDADE', stat2Val: 'Texto · Voz · XP', membersLabel: 'MEMBROS' },
  }[opts.lang];

  const remoteBanner = opts.bannerUrl ? await fetchRemoteBuffer(opts.bannerUrl) : null;
  const bg = await sharp(remoteBanner ?? pathMod.join(publicDir, 'assets/home-hero-sky.webp'))
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .blur(remoteBanner ? 2.5 : 3)
    .modulate({ brightness: 0.72, saturation: 1.06 })
    .png()
    .toBuffer();

  const remoteIcon = opts.iconUrl ? await fetchRemoteBuffer(opts.iconUrl) : null;
  let iconBuf: Buffer | null = null;
  if (remoteIcon) {
    try {
      iconBuf = await sharp(remoteIcon)
        .resize(138, 138, { fit: 'cover' })
        .composite([{
          input: Buffer.from('<svg width="138" height="138"><rect x="0" y="0" width="138" height="138" rx="34" fill="#fff"/></svg>'),
          blend: 'dest-in',
        }])
        .png()
        .toBuffer();
    } catch {
      iconBuf = null;
    }
  }

  const smallDuck = await whiteDuckPng(sharp, pathMod, publicDir, 38, 42);
  const titleStr = cleanOgText(opts.name, 'Discord Server');
  const titleSize = titleStr.length > 26 ? 40 : titleStr.length > 18 ? 50 : 60;
  const displayTitle = titleStr.length > 34 ? `${titleStr.slice(0, 32).trimEnd()}…` : titleStr;
  const initial = (titleStr[0] ?? 'S').toUpperCase();

  const stat1Label = opts.memberCount ? copy.membersLabel : copy.stat1Label;
  const stat1Val = opts.memberCount
    ? new Intl.NumberFormat(opts.lang === 'en' ? 'en-US' : opts.lang).format(opts.memberCount)
    : copy.stat1Val;

  // Pure vector chrome (zero SVG <text> — all typography is rendered via bundled TTF fontfile)
  const svg = Buffer.from(`<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ov" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#070d1a" stop-opacity="0.44"/>
        <stop offset="100%" stop-color="#060910" stop-opacity="0.88"/>
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#ov)"/>
    <rect x="86" y="88" width="1028" height="454" rx="28" fill="rgba(16,20,30,0.68)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
    <rect x="148" y="164" width="150" height="150" rx="38" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
    <rect x="334" y="168" width="184" height="34" rx="17" fill="rgba(110,231,161,0.16)" stroke="rgba(110,231,161,0.42)" stroke-width="1"/>
    <line x1="148" y1="382" x2="1052" y2="382" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
    <rect x="148" y="416" width="188" height="58" rx="14" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)"/>
    <rect x="354" y="416" width="240" height="58" rx="14" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)"/>
  </svg>`);

  const [pillTxt, titleTxt, subTxt, s1Lbl, s1Val, s2Lbl, s2Val, brandTxt, initTxt] = await Promise.all([
    renderTextLayer(sharp, { text: copy.pill, fontfile: fonts.monoBold, fontFamily: 'JetBrains Mono', sizePx: 14, color: '#6ee7a1', weight: 'bold', letterSpacingPt: 1.2 }),
    renderTextLayer(sharp, { text: displayTitle, fontfile: fonts.sansBold, fontFamily: 'Plus Jakarta Sans', sizePx: titleSize, color: '#ffffff', weight: 'bold', width: 710 }),
    renderTextLayer(sharp, { text: copy.sub, fontfile: fonts.sansMed, fontFamily: 'Plus Jakarta Sans', sizePx: 22, color: '#c7d5ec', width: 710 }),
    renderTextLayer(sharp, { text: stat1Label, fontfile: fonts.monoBold, fontFamily: 'JetBrains Mono', sizePx: 11, color: '#94a3b8', weight: 'bold', letterSpacingPt: 1 }),
    renderTextLayer(sharp, { text: stat1Val, fontfile: fonts.sansBold, fontFamily: 'Plus Jakarta Sans', sizePx: 18, color: '#ffffff', weight: 'bold' }),
    renderTextLayer(sharp, { text: copy.stat2Label, fontfile: fonts.monoBold, fontFamily: 'JetBrains Mono', sizePx: 11, color: '#94a3b8', weight: 'bold', letterSpacingPt: 1 }),
    renderTextLayer(sharp, { text: copy.stat2Val, fontfile: fonts.sansBold, fontFamily: 'Plus Jakarta Sans', sizePx: 18, color: '#ffffff', weight: 'bold' }),
    renderTextLayer(sharp, { text: 'Petto', fontfile: fonts.sansBold, fontFamily: 'Plus Jakarta Sans', sizePx: 30, color: '#eef3fc', weight: 'bold' }),
    !iconBuf
      ? renderTextLayer(sharp, { text: initial, fontfile: fonts.sansBold, fontFamily: 'Plus Jakarta Sans', sizePx: 64, color: '#eaf0fc', weight: 'bold' })
      : Promise.resolve(null),
  ]);

  const layers: any[] = [{ input: svg, top: 0, left: 0 }];
  if (iconBuf) {
    layers.push({ input: iconBuf, top: 170, left: 154 });
  } else if (initTxt) {
    layers.push({ input: initTxt.input, top: Math.round(164 + (150 - initTxt.height) / 2), left: Math.round(148 + (150 - initTxt.width) / 2) });
  }
  layers.push(
    { input: pillTxt.input, top: Math.round(168 + (34 - pillTxt.height) / 2), left: Math.round(334 + (184 - pillTxt.width) / 2) },
    { input: titleTxt.input, top: 218, left: 334 },
    { input: subTxt.input, top: Math.min(320, 224 + titleTxt.height + 12), left: 334 },
    { input: s1Lbl.input, top: 427, left: 170 },
    { input: s1Val.input, top: 444, left: 170 },
    { input: s2Lbl.input, top: 427, left: 376 },
    { input: s2Val.input, top: 444, left: 376 },
    { input: smallDuck, top: 423, left: 912 },
    { input: brandTxt.input, top: Math.round(423 + (42 - brandTxt.height) / 2), left: 960 },
  );

  return sharp(bg)
    .composite(layers)
    .webp({ quality: 82, effort: 4, smartSubsample: true })
    .toBuffer();
  } catch (err) {
    console.error('[ogDynamic] leaderboard render failed:', err);
    return null;
  }
}

export async function renderPartnerOg(opts: {
  lang: Locale;
  name: string;
  description: string;
  isPrimary?: boolean;
  logoUrl?: string | null;
}): Promise<Buffer | null> {
  try {
  const tools = await loadNodeTools();
  if (!tools) return null;
  const { sharp, path: pathMod, fs: fsMod, publicDir } = tools;
  const fonts = resolveFonts(pathMod, fsMod, publicDir);
  if (!fonts) return null;

  const badge = opts.isPrimary
    ? (opts.lang === 'es' ? 'PARTNER PRINCIPAL' : opts.lang === 'pt-BR' ? 'PARCEIRO PRINCIPAL' : 'PRIMARY PARTNER')
    : (opts.lang === 'pt-BR' ? 'PARCEIRO PETTO' : 'PETTO PARTNER');

  const bg = await sharp(pathMod.join(publicDir, 'assets/hero-art-4.webp'))
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .blur(2.5)
    .modulate({ brightness: 0.74, saturation: 1.08 })
    .png()
    .toBuffer();

  let logoBuf: Buffer | null = null;
  if (opts.logoUrl) {
    let rawLogo: Buffer | null = null;
    if (opts.logoUrl.startsWith('/assets/')) {
      const localPath = pathMod.join(publicDir, opts.logoUrl.slice(1));
      if (fsMod.existsSync(localPath)) rawLogo = fsMod.readFileSync(localPath);
    } else if (/^https:\/\//.test(opts.logoUrl)) {
      rawLogo = await fetchRemoteBuffer(opts.logoUrl);
    }
    if (rawLogo) {
      try {
        logoBuf = await sharp(rawLogo)
          .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .png()
          .toBuffer();
      } catch {
        logoBuf = null;
      }
    }
  }

  const smallDuck = await whiteDuckPng(sharp, pathMod, publicDir, 38, 42);
  const titleStr = cleanOgText(opts.name, 'Partner');
  const titleSize = titleStr.length > 24 ? 42 : titleStr.length > 16 ? 52 : 60;
  const displayTitle = titleStr.length > 32 ? `${titleStr.slice(0, 30).trimEnd()}…` : titleStr;
  const initial = (titleStr[0] ?? 'P').toUpperCase();
  const descLines = wrapLines(cleanOgText(opts.description, ''), 48, 3);
  const badgeW = Math.max(196, badge.length * 10 + 48);

  const svg = Buffer.from(`<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ov" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#070d1a" stop-opacity="0.44"/>
        <stop offset="100%" stop-color="#060910" stop-opacity="0.88"/>
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#ov)"/>
    <rect x="86" y="88" width="1028" height="454" rx="28" fill="rgba(16,20,30,0.68)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
    <rect x="148" y="164" width="150" height="150" rx="38" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
    <rect x="334" y="168" width="${badgeW}" height="34" rx="17" fill="rgba(201,208,219,0.14)" stroke="rgba(201,208,219,0.38)" stroke-width="1"/>
    <line x1="148" y1="414" x2="1052" y2="414" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
  </svg>`);

  const [badgeTxt, titleTxt, descTxt, urlTxt, brandTxt, initTxt] = await Promise.all([
    renderTextLayer(sharp, { text: badge, fontfile: fonts.monoBold, fontFamily: 'JetBrains Mono', sizePx: 14, color: '#dce4f2', weight: 'bold', letterSpacingPt: 1.2 }),
    renderTextLayer(sharp, { text: displayTitle, fontfile: fonts.sansBold, fontFamily: 'Plus Jakarta Sans', sizePx: titleSize, color: '#ffffff', weight: 'bold', width: 710 }),
    descLines.length
      ? renderTextLayer(sharp, { text: descLines.join('\n'), fontfile: fonts.sansMed, fontFamily: 'Plus Jakarta Sans', sizePx: 21, color: '#c7d5ec', width: 710 })
      : Promise.resolve(null),
    renderTextLayer(sharp, { text: 'petto.sbs/partners', fontfile: fonts.monoBold, fontFamily: 'JetBrains Mono', sizePx: 16, color: '#94a3b8', weight: 'bold' }),
    renderTextLayer(sharp, { text: 'Petto', fontfile: fonts.sansBold, fontFamily: 'Plus Jakarta Sans', sizePx: 30, color: '#eef3fc', weight: 'bold' }),
    !logoBuf
      ? renderTextLayer(sharp, { text: initial, fontfile: fonts.sansBold, fontFamily: 'Plus Jakarta Sans', sizePx: 64, color: '#eaf0fc', weight: 'bold' })
      : Promise.resolve(null),
  ]);

  const layers: any[] = [{ input: svg, top: 0, left: 0 }];
  if (logoBuf) {
    layers.push({ input: logoBuf, top: 175, left: 159 });
  } else if (initTxt) {
    layers.push({ input: initTxt.input, top: Math.round(164 + (150 - initTxt.height) / 2), left: Math.round(148 + (150 - initTxt.width) / 2) });
  }
  layers.push(
    { input: badgeTxt.input, top: Math.round(168 + (34 - badgeTxt.height) / 2), left: Math.round(334 + (badgeW - badgeTxt.width) / 2) },
    { input: titleTxt.input, top: 216, left: 334 },
  );
  if (descTxt) {
    layers.push({ input: descTxt.input, top: Math.min(310, 222 + titleTxt.height + 10), left: 334 });
  }
  layers.push(
    { input: urlTxt.input, top: 451, left: 148 },
    { input: smallDuck, top: 439, left: 912 },
    { input: brandTxt.input, top: Math.round(439 + (42 - brandTxt.height) / 2), left: 960 },
  );

  return sharp(bg)
    .composite(layers)
    .webp({ quality: 82, effort: 4, smartSubsample: true })
    .toBuffer();
  } catch (err) {
    console.error('[ogDynamic] partner render failed:', err);
    return null;
  }
}
