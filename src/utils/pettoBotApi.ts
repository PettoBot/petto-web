import { getEnv } from './env';
import { getGuildSession } from './dashAuth';
import { pageDecision } from './dashAccess';

/**
 * Members who reach a page through "Dashboard access" by role (not Manage Server) can use the bot-backed actions of that page: the site
 * says so with `X-Petto-Dashboard-Grant: <page>:<view|edit>`, only after its own check of their roles allowed the page. The bot does
 * not take the site's word alone: it reads the same rules (dash_access) and the member's roles itself (petto-bot
 * src/web/dashboardRoleAccess.js). Managers send nothing, so nothing changes for them.
 */
async function roleGrant(context: AstroContext, guildId: string, page: string, write: boolean): Promise<Record<string, string>> {
  try {
    const auth: any = await getGuildSession(context, guildId);
    if (!auth || !('access' in auth) || !auth.access) return {};
    const decision = pageDecision(auth.access, page);
    if (!decision.allowed || (write && !decision.canEdit)) return {};
    return { 'X-Petto-Dashboard-Grant': `${page}:${write ? 'edit' : 'view'}` };
  } catch {
    return {};
  }
}

type AstroContext = { locals?: any };

// ---- Waiting for the bot ----
// The bot restarts after each update and is away for some seconds. A request that finds it away is repeated once, quickly, here; the
// dashboard page repeats it again for a few seconds more (scripts/bot-wait.js) and only then says Petto is not answering.
// What is safe to repeat depends on whether the bot could have done it already:
//  - mode 'read' (a look-up, a preview, a status: nothing changes): repeated after a connection failure or an answer that cannot be read.
//  - mode 'change' (follow, test, send now...): repeated only when the request never reached the bot (connection refused, no such host), or when
//    the proxy in front of it says it is down (502, 503 or 530 with a page of its own, not an answer of the bot). Never after a timeout: the bot
//    may be doing it. (Following the same account twice is refused by the database, but a test notice or a message would be sent twice.)
const NEVER_REACHED = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'EHOSTUNREACH', 'ENETUNREACH']);
function neverReached(error: any): boolean {
  const codes = [error?.code, error?.cause?.code, ...(Array.isArray(error?.cause?.errors) ? error.cause.errors.map((e: any) => e?.code) : [])];
  return codes.some((code) => typeof code === 'string' && NEVER_REACHED.has(code));
}
const isTimeout = (error: any) => error?.name === 'TimeoutError' || error?.name === 'AbortError';
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The pauses of a page that is posted (no script of its own to wait): repeats at about 1, 2.5 and 4.2 seconds after the first try. */
const PATIENT_RETRY = [1000, 1500, 1700];

export interface BotCall {
  response: Response | null;
  /** The JSON the bot answered, or null when there was none (or it could not be read). */
  data: any;
  /** The bot did not answer: no connection, a proxy saying it is down, or no readable answer. */
  down: boolean;
  /** Asking again cannot do it twice (see above). The page uses it to decide on its own retries. */
  retrySafe: boolean;
  tries: number;
}

/**
 * One request to the bot with a quick repeat. `retryAt`: the pauses (ms) before each repeat (default one of 250 ms); a repeat only starts while
 * the first failure came fast, and never takes longer than `timeoutMs` in all, so a slow bot is not asked twice for the same wait.
 */
export async function botFetch(url: string, init: RequestInit, opts: { timeoutMs: number; mode: 'read' | 'change'; retryAt?: number[] }): Promise<BotCall> {
  const started = Date.now();
  const pauses = opts.retryAt ?? [250];
  for (let tries = 1; ; tries++) {
    const tryStarted = Date.now();
    let call: BotCall;
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(Math.max(1000, opts.timeoutMs - (tryStarted - started))) });
      const data: any = await response.json().catch(() => null);
      const proxyDown = data === null && [502, 503, 530].includes(response.status);
      const unreadable = data === null && (response.ok || proxyDown || response.status === 504);
      call = { response, data, down: unreadable, retrySafe: unreadable && (opts.mode === 'read' || proxyDown), tries };
    } catch (error) {
      call = { response: null, data: null, down: true, retrySafe: opts.mode === 'read' || (!isTimeout(error) && neverReached(error)), tries };
      if (isTimeout(error)) return call;
    }
    const pause = pauses[tries - 1];
    // Only a failure that came fast is repeated (a bot that took seconds to fail is not asked again), and only while the time is not used up.
    if (!call.down || !call.retrySafe || pause === undefined || Date.now() - tryStarted > 2000 || Date.now() - started + pause >= opts.timeoutMs) return call;
    await sleep(pause);
  }
}

/** Is the bot there at all? A cheap look at its home page (no key, nothing read), for the dashboard to tell "slow" from "away". */
export async function pingPettoBot(context: AstroContext): Promise<boolean> {
  const { baseUrl } = apiConfig(context);
  if (!baseUrl) return false;
  try {
    const response = await fetch(`${baseUrl}/`, { method: 'HEAD', signal: AbortSignal.timeout(1100) });
    return response.status < 500;
  } catch {
    return false;
  }
}

function apiConfig(context: AstroContext) {
  const baseUrl = getEnv(context, 'PETTO_BOT_API_URL')?.replace(/\/$/, '');
  const secret = getEnv(context, 'PETTO_BOT_API_SECRET');
  return { baseUrl, secret };
}

/** Tells the bot the whole list of prefixes of a server (it validates and saves it too, and uses it at once). */
export async function syncPettoPrefix(context: AstroContext, guildId: string, prefixes: string | string[]) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, error: 'not_configured' as const, payload: null };

  const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/prefix`, {
    method: 'POST',
    headers: {
      'X-Petto-Dashboard-Key': secret,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(Array.isArray(prefixes) ? { prefixes } : { prefix: prefixes }),
  });
  let payload: any = null;
  try { payload = await response.json(); } catch { /* Keep the original HTTP status. */ }
  return { ok: response.ok && payload?.ok !== false, error: payload?.error ?? null, payload };
}

/** Tells the bot a server changed its language, so it is used at once and not when the bot's own 5 minutes run out. The database already has it. */
export async function syncPettoLanguage(context: AstroContext, guildId: string, language: string) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, error: 'not_configured' as const, payload: null };
  const response = await fetch(`${baseUrl}/internal/guild-language`, {
    method: 'POST',
    headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ guildId, language }),
    signal: AbortSignal.timeout(5000),
  });
  let payload: any = null;
  try { payload = await response.json(); } catch { /* Keep the original HTTP status. */ }
  return { ok: response.ok && payload?.ok !== false, error: payload?.error ?? null, payload };
}

/** The routes of commands written in code: the pieces of the editor, check, test, save and trigger. */
export async function callPettoCode(context: AstroContext, guildId: string, userId: string, route: 'meta' | 'check' | 'test' | 'save' | 'trigger' | 'overview' | 'timezone' | 'links' | 'options' | 'reminder' | 'reminder/cancel', body?: Record<string, unknown>) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, status: 503, payload: { ok: false, error: 'not_configured' } as any };
  const url = `${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/code/${route}${body ? '' : `?user_id=${encodeURIComponent(userId)}`}`;
  try {
    const response = await fetch(url, {
      method: body ? 'POST' : 'GET',
      // A bot that does not answer must not leave the editor waiting for ever.
      signal: AbortSignal.timeout(12_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify({ ...body, user_id: userId }) } : {}),
    });
    let payload: any = null;
    try { payload = await response.json(); } catch { /* Keep the HTTP status. */ }
    return { ok: response.ok, status: response.status, payload };
  } catch {
    return { ok: false, status: 502, payload: { ok: false, error: 'bot_unavailable' } as any };
  }
}

export async function callPettoVault(context: AstroContext, guildId: string, userId: string, init: RequestInit = {}) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, error: 'not_configured' as const, payload: null };

  const headers = new Headers(init.headers);
  headers.set('X-Petto-Dashboard-Key', secret);
  headers.set('Accept', 'application/json');
  if (init.body) headers.set('Content-Type', 'application/json');

  const query = init.method === 'GET' || !init.method ? `?user_id=${encodeURIComponent(userId)}` : '';
  const response = await fetch(`${baseUrl}/api/dashboard/vault/${encodeURIComponent(guildId)}${query}`, { ...init, headers });
  let payload: any = null;
  try { payload = await response.json(); } catch { /* Keep the original HTTP status. */ }
  return { ok: response.ok && payload?.ok !== false, error: payload?.error ?? null, payload };
}

/** One step of a restore (`status`, `preview`, `challenge`, `start`, `cancel`) on the bot: it answers what to show, or why not. */
export async function callPettoVaultRestore(context: AstroContext, guildId: string, userId: string, step: string, init: { method?: 'GET' | 'POST'; query?: Record<string, string>; body?: Record<string, unknown> } = {}) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, status: 503, payload: { ok: false, error: 'not_configured' } as any };
  const method = init.method ?? 'GET';
  const query = new URLSearchParams({ ...(init.query ?? {}), ...(method === 'GET' ? { user_id: userId } : {}) });
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/vault/${encodeURIComponent(guildId)}/restore/${encodeURIComponent(step)}${query.size ? `?${query}` : ''}`, {
      method,
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}) },
      ...(method === 'POST' ? { body: JSON.stringify({ ...(init.body ?? {}), user_id: userId }) } : {}),
      signal: AbortSignal.timeout(20_000),
    });
    let payload: any = null;
    try { payload = await response.json(); } catch { /* Keep the HTTP status. */ }
    return { ok: response.ok && payload?.ok !== false, status: response.status, payload };
  } catch {
    return { ok: false, status: 502, payload: { ok: false, error: 'bot_unavailable' } as any };
  }
}

export async function exportPettoVaultBackup(context: AstroContext, guildId: string, userId: string, backupId: string) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return new Response('Petto Vault is not configured.', { status: 503 });
  const response = await fetch(`${baseUrl}/api/dashboard/vault/${encodeURIComponent(guildId)}/export/${encodeURIComponent(backupId)}?user_id=${encodeURIComponent(userId)}`, {
    headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json' },
  });
  return new Response(await response.text(), {
    status: response.status,
    headers: {
      'Content-Type': response.headers.get('content-type') ?? 'application/json',
      'Content-Disposition': response.headers.get('content-disposition') ?? `attachment; filename="petto-backup-${guildId}-${backupId}.json"`,
    },
  });
}

/** The image card routes of the bot. `init.body` may be JSON text or raw picture bytes. */
export async function callPettoCards(context: AstroContext, guildId: string, userId: string, path: string, init: RequestInit & { contentType?: string } = {}) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return null;
  const { contentType, ...rest } = init;
  const headers = new Headers(rest.headers);
  headers.set('X-Petto-Dashboard-Key', secret);
  if (rest.body) headers.set('Content-Type', contentType ?? 'application/json');
  const separator = path.includes('?') ? '&' : '?';
  return fetch(`${baseUrl}/api/dashboard/cards/${encodeURIComponent(guildId)}${path}${separator}user_id=${encodeURIComponent(userId)}`, { ...rest, headers });
}

/** The poll message as the bot draws it (its card or the saved V2 design), or null so the dashboard draws its own. */
export async function renderPollMessage(context: AstroContext, guildId: string, poll: Record<string, unknown>, counts: number[], voters: number): Promise<{ flags: number; components: any[] } | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return null;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/poll-message`, {
      method: 'POST',
      signal: AbortSignal.timeout(6_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ poll, counts, voters }),
    });
    const payload: any = await response.json().catch(() => null);
    const message = payload?.payload;
    return response.ok && payload?.ok && Array.isArray(message?.components) ? message : null;
  } catch {
    return null;
  }
}

/** Starts, changes, ends or draws again a giveaway through the bot, as the person who manages the server. */
export async function callPettoGiveaway(context: AstroContext, guildId: string, userId: string, action: 'start' | 'edit' | 'end' | 'reroll' | 'delete' | 'blacklist_add' | 'blacklist_remove', body: Record<string, unknown>): Promise<{ ok: boolean; error?: string; message?: string; winners?: string[] }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, error: 'not_configured', message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/giveaway/${action}`, {
      method: 'POST',
      signal: AbortSignal.timeout(15_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    if (response.ok && payload?.ok) return payload;
    return { ok: false, error: String(payload?.error ?? 'unavailable'), message: typeof payload?.message === 'string' ? payload.message : undefined };
  } catch {
    return { ok: false, error: 'unavailable', message: 'The bot did not answer in time.' };
  }
}

/** The best streaks of a server (the bot works them out and adds the names and pictures of the members). `kind` is the current streak or the longest ever. */
export async function callPettoStreakBoard(context: AstroContext, guildId: string, kind: 'current' | 'longest'): Promise<{ id: string; name: string | null; avatar: string | null; current: number; best: number }[] | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return null;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/streak-board?kind=${kind}`, { headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json' }, signal: AbortSignal.timeout(10_000) });
    const payload: any = await response.json().catch(() => null);
    if (!response.ok || !payload?.ok || !Array.isArray(payload.entries)) return null;
    return payload.entries.map((entry: any) => ({ id: String(entry.userId), name: entry.name ?? null, avatar: entry.avatar ?? null, current: Number(entry.current), best: Number(entry.best) }));
  } catch { return null; }
}

/** Sends the quest method of a server now (the newest active quest, or the one given), as the person who manages the server. */
export async function callPettoQuestMethod(context: AstroContext, guildId: string, userId: string, questId?: string): Promise<{ ok: boolean; message: string }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/quests/method`, {
      method: 'POST',
      signal: AbortSignal.timeout(15_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ quest_id: questId || undefined, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : response.ok ? 'Sent.' : 'The bot could not send it.' };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** Sets the verification up, posts its panel or switches it, now, through the bot, as the person who manages the server. */
/** How far a verification job of the bot is (setting it up edits every channel of the server, which can take a while). */
export interface VerificationJob { id: string; action: string; status: 'running' | 'done' | 'failed'; phase: string; done: number; total: number; percent: number; ok: boolean | null; message: string | null }
export interface VerificationAnswer { ok: boolean; message: string; status?: string; job?: VerificationJob | null; down?: boolean; retrySafe?: boolean }

/**
 * The buttons of the verification card. The bot answers within a moment and never waits for the long work: a quick action comes back
 * done, a long one comes back `status: 'running'` with its job, and the page asks `callPettoVerificationJob` until it ends.
 */
export async function callPettoVerification(context: AstroContext, guildId: string, userId: string, action: 'setup' | 'panel' | 'enable' | 'disable'): Promise<VerificationAnswer> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  // `down`: the bot never answered (the card says Petto may be restarting instead of "could not do it"). A bot never reached is asked again (botFetch).
  const call = await botFetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/verification/${action}`, {
    method: 'POST',
    headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId }),
  }, { timeoutMs: 8_000, mode: 'change' }).catch(() => null);
  if (!call || !call.response || call.down) return { ok: false, message: 'The bot did not answer in time.', down: true, retrySafe: call?.retrySafe ?? false };
  const payload: any = call.data;
  return {
    ok: Boolean(call.response.ok && payload?.ok),
    message: typeof payload?.message === 'string' ? payload.message : call.response.ok ? 'Done.' : 'The bot could not do it.',
    status: typeof payload?.status === 'string' ? payload.status : undefined,
    job: payload?.job ?? null,
  };
}

/** The verification job of a server (or null when there is none), and whether members can get a verification link. */
export async function callPettoVerificationJob(context: AstroContext, guildId: string, userId: string): Promise<{ ok: boolean; job: VerificationJob | null; link: { ok: boolean; problem: string | null; lettersInstead: boolean } | null; down?: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, job: null, link: null };
  const call = await botFetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/verification/job?user_id=${encodeURIComponent(userId)}`, {
    headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json' },
  }, { timeoutMs: 5_000, mode: 'read' }).catch(() => null);
  if (!call || !call.response || call.down) return { ok: false, job: null, link: null, down: true };
  const payload: any = call.data;
  return { ok: Boolean(call.response.ok && payload?.ok), job: payload?.job ?? null, link: payload?.link ?? null };
}

/** Posts (or updates) the panel of the confessions of a server in a channel. */
export async function callPettoConfessionPanel(context: AstroContext, guildId: string, userId: string, channelId: string | null): Promise<{ ok: boolean; message: string }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/confessions/panel`, {
      method: 'POST',
      signal: AbortSignal.timeout(25_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, channel_id: channelId }),
    });
    const payload: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : response.ok ? 'Done.' : 'The bot could not do it.' };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** The answer of the staff to a suggestion (approve, deny, consider, implement, pending), made by the bot right away. */
export async function callPettoSuggestionAnswer(context: AstroContext, guildId: string, userId: string, id: string, status: string, reason: string): Promise<{ ok: boolean; message: string; warning?: string }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/suggestions/answer`, {
      method: 'POST',
      signal: AbortSignal.timeout(25_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, id, status, reason }),
    });
    const payload: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : response.ok ? 'Done.' : 'The bot could not do it.', ...(typeof payload?.warning === 'string' && payload.warning ? { warning: payload.warning.slice(0, 400) } : {}) };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** Who voted a suggestion (the staff only): the names in favor and against. */
export async function callPettoSuggestionVotes(context: AstroContext, guildId: string, userId: string, id: string): Promise<{ ok: boolean; message?: string; up?: { id: string; name: string }[]; down?: { id: string; name: string }[]; upTotal?: number; downTotal?: number }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/suggestions/votes`, {
      method: 'POST',
      signal: AbortSignal.timeout(25_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, id }),
    });
    const payload: any = await response.json().catch(() => null);
    return response.ok && payload?.ok ? payload : { ok: false, message: typeof payload?.message === 'string' ? payload.message : 'The bot could not do it.' };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** The signed link to the saved transcript of a ticket, for the dashboard. */
export async function callPettoTicketTranscript(context: AstroContext, guildId: string, userId: string, number: number): Promise<{ ok: boolean; message?: string; link?: string }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/tickets/transcript`, {
      method: 'POST',
      signal: AbortSignal.timeout(25_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, number }),
    });
    const payload: any = await response.json().catch(() => null);
    return response.ok && payload?.ok ? payload : { ok: false, message: typeof payload?.message === 'string' ? payload.message : 'The bot could not do it.' };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** Asks the bot to add somebody to the support server with the permission they just gave at the login (`guilds.join`). Never throws: false when it could not. */
export async function callPettoSupportJoin(context: AstroContext, userId: string, accessToken: string): Promise<boolean> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return false;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/support/join`, {
      method: 'POST',
      signal: AbortSignal.timeout(8_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, access_token: accessToken }),
    });
    const payload: any = await response.json().catch(() => null);
    return response.ok && Boolean(payload?.ok);
  } catch {
    return false;
  }
}

/** Puts back what an anti-nuke protection stopped (the owner and the administrators only; the bot checks it). */
export async function callPettoAntinukeRestore(context: AstroContext, guildId: string, userId: string, id: number): Promise<{ ok: boolean; message?: string; done?: string[]; failed?: string[] }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/antinuke/restore`, {
      method: 'POST',
      signal: AbortSignal.timeout(40_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, id }),
    });
    const payload: any = await response.json().catch(() => null);
    return payload && typeof payload === 'object' && 'ok' in payload ? { ok: Boolean(payload.ok), message: typeof payload.message === 'string' ? payload.message : undefined, done: payload.done, failed: payload.failed } : { ok: false, message: 'The bot could not do it.' };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

export interface NativeRule { id: string; name: string; enabled: boolean; kind: string; patterns: number; official: boolean; mine: boolean; block: boolean; alertChannelId: string | null; timeoutMinutes: number; }
export interface NativeResult { ok: boolean; message?: string; rules?: NativeRule[]; used?: Record<string, number>; limits?: Record<string, number>; rule?: { id: string; name: string } }

/** The AutoMod rules of Discord made from the templates: op is list, add, toggle or delete. */
export async function callPettoNativeAutomod(context: AstroContext, guildId: string, userId: string, body: Record<string, unknown>): Promise<NativeResult> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/automod/native`, {
      method: 'POST',
      signal: AbortSignal.timeout(30_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return response.ok && payload?.ok ? payload : { ok: false, message: typeof payload?.message === 'string' ? payload.message : 'The bot could not do it.' };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** Lifts an active sanction (ban, mute or jail) from its case number. */
export async function callPettoLiftSanction(context: AstroContext, guildId: string, userId: string, caseNumber: number, reason: string): Promise<{ ok: boolean; message?: string }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/moderation/lift`, {
      method: 'POST',
      signal: AbortSignal.timeout(30_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, case: caseNumber, reason }),
    });
    const payload: any = await response.json().catch(() => null);
    return response.ok && payload?.ok ? { ok: true } : { ok: false, message: typeof payload?.message === 'string' ? payload.message : 'The bot could not do it.' };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** Starts or ends a lockdown now. */
export async function callPettoLockdown(context: AstroContext, guildId: string, userId: string, body: Record<string, unknown>): Promise<{ ok: boolean; message?: string; locked?: number; restored?: number; failed?: number }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/lockdown`, {
      method: 'POST',
      signal: AbortSignal.timeout(60_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return response.ok && payload?.ok ? payload : { ok: false, message: typeof payload?.message === 'string' ? payload.message : 'The bot could not do it.' };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** The staff side of appeals, from the dashboard: accept or reject a submission, or write to the member. */
export async function callPettoAppeals(context: AstroContext, guildId: string, userId: string, route: 'resolve' | 'reply', body: Record<string, unknown>) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, status: 503, payload: { ok: false, message: 'not_configured' } as any };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/appeals/${route}`, {
      method: 'POST', signal: AbortSignal.timeout(20_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    });
    let payload: any = null;
    try { payload = await response.json(); } catch { /* keep the status */ }
    return { ok: response.ok && payload?.ok !== false, status: response.status, payload };
  } catch {
    return { ok: false, status: 502, payload: { ok: false, message: 'bot_unavailable' } as any };
  }
}

/** The pictures of an appeal page: the dashboard uploads and removes them as the person, the public site reads them with the key alone. */
export async function callPettoAppealImage(context: AstroContext, guildId: string, kind: string, init: RequestInit & { contentType?: string; userId?: string } = {}) {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return null;
  const { contentType, userId, ...rest } = init;
  const headers = new Headers(rest.headers);
  headers.set('X-Petto-Dashboard-Key', secret);
  if (rest.body && contentType) headers.set('Content-Type', contentType);
  const path = userId
    ? `/api/dashboard/guild/${encodeURIComponent(guildId)}/appeals/image/${encodeURIComponent(kind)}?user_id=${encodeURIComponent(userId)}`
    : `/api/appeals/${encodeURIComponent(guildId)}/image/${encodeURIComponent(kind)}`;
  try { return await fetch(`${baseUrl}${path}`, { ...rest, headers, signal: AbortSignal.timeout(20_000) }); } catch { return null; }
}

/**
 * The files members attach to the answers of an appeal form, kept by the bot. The member (public site) uploads, removes and reads their own
 * with `/api/appeals/...`; the staff read them with `/api/dashboard/guild/.../appeals/files/...` after the dashboard checked the server.
 */
export async function callPettoAppealFile(
  context: AstroContext, guildId: string, userId: string,
  init: { method?: 'GET' | 'POST' | 'DELETE'; fileId?: string; staff?: boolean; query?: Record<string, string | number>; body?: ArrayBuffer; contentType?: string } = {},
): Promise<Response | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return null;
  const params = new URLSearchParams({ user_id: userId });
  for (const [key, value] of Object.entries(init.query ?? {})) params.set(key, String(value));
  const base = init.staff ? `/api/dashboard/guild/${encodeURIComponent(guildId)}/appeals/files` : `/api/appeals/${encodeURIComponent(guildId)}/files`;
  const path = `${base}${init.fileId ? `/${encodeURIComponent(init.fileId)}` : ''}?${params}`;
  const headers: Record<string, string> = { 'X-Petto-Dashboard-Key': secret, Accept: '*/*' };
  if (init.body) headers['Content-Type'] = init.contentType ?? 'application/octet-stream';
  try { return await fetch(`${baseUrl}${path}`, { method: init.method ?? 'GET', headers, body: init.body, signal: AbortSignal.timeout(30_000) }); } catch { return null; }
}

/** Makes the bot save its copy of the server (roles, channels) now, so the lists in the dashboard show what was just made in Discord. */
export async function callPettoResync(context: AstroContext, guildId: string, userId: string): Promise<{ ok: boolean; message?: string }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: 'The dashboard is not connected to the bot.' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/resync`, {
      method: 'POST',
      signal: AbortSignal.timeout(20_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : undefined };
  } catch {
    return { ok: false, message: 'The bot did not answer in time.' };
  }
}

/** Members of a server whose name starts with `query` (at most 10), for the dashboard's "pick a person" boxes. */
export async function callPettoMemberSearch(context: AstroContext, guildId: string, userId: string, query: string): Promise<Array<{ id: string; username: string | null; displayName: string | null; avatar: string | null }>> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret || query.trim().length < 2) return [];
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/members/search`, {
      method: 'POST',
      signal: AbortSignal.timeout(12_000),
      headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return response.ok && payload?.ok && Array.isArray(payload.members) ? payload.members : [];
  } catch {
    return [];
  }
}

/**
 * Forms, from the dashboard: accept or deny a submission (`review`), post a panel (`panel`), or list submissions (`submissions`, with
 * the pending count per form, how many the server keeps and its retention). The bot answers in `lang`.
 */
export async function callPettoForms(context: AstroContext, guildId: string, userId: string, route: 'review' | 'panel' | 'submissions', body: Record<string, unknown>, lang = 'en'): Promise<{ ok: boolean; message: string; url?: string | null; data?: any }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: '' };
  try {
    const grant = await roleGrant(context, guildId, 'forms', route !== 'submissions');
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/forms/${route}`, {
      method: 'POST', signal: AbortSignal.timeout(25_000),
      headers: { ...grant, 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : '', url: payload?.url ?? null, data: payload };
  } catch {
    return { ok: false, message: '' };
  }
}

/**
 * Forum support, from the dashboard: the forums with their tags and what Petto is missing (`channels`), the posts (`posts`), post the panel
 * (`panel`) and lock, close or solve a post (`action`). `ping` only asks whether the bot knows these routes (an older bot does not). The
 * setups themselves are saved by the dashboard straight in the database.
 */
export async function callPettoForums(context: AstroContext, guildId: string, userId: string, route: 'ping' | 'channels' | 'posts' | 'panel' | 'action', body: Record<string, unknown> = {}, lang = 'en'): Promise<{ ok: boolean; message: string; url?: string | null; data?: any; down?: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: '' };
  try {
    const write = route === 'panel' || route === 'action';
    const grant = await roleGrant(context, guildId, 'forums', write);
    const call = await botFetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/forums/${route}`, {
      method: 'POST',
      headers: { ...grant, 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    }, { timeoutMs: write ? 25_000 : 6_000, mode: write ? 'change' : 'read', retryAt: write ? PATIENT_RETRY : undefined });
    if (!call.response || call.down) return { ok: false, message: '', down: true };
    // botFetch already read the body once (a body can only be read once): its parsed answer is `call.data`.
    const payload = call.data;
    return { ok: Boolean(call.response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : '', url: payload?.url ?? null, data: payload };
  } catch {
    return { ok: false, message: '', down: true };
  }
}

// Live counters from the dashboard: the values for the previews, create, quick setup, refresh now and delete. The saved settings
// of a counter are changed by the dashboard straight in the database; these need the bot (Discord channels and the rename budget).
export async function callPettoCounters(context: AstroContext, guildId: string, userId: string, route: 'preview' | 'create' | 'setup' | 'refresh' | 'delete' | 'announce' | 'reorder', body: Record<string, unknown> = {}, lang = 'en'): Promise<{ ok: boolean; message: string; data?: any; down?: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: '' };
  try {
    const grant = await roleGrant(context, guildId, 'counters', route !== 'preview');
    // A page that is posted waits a few seconds for a bot that is restarting (it only repeats when the bot was never reached, so nothing is done twice).
    const call = await botFetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/counters/${route}`, {
      method: 'POST',
      headers: { ...grant, 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    }, { timeoutMs: route === 'preview' ? 6_000 : 25_000, mode: route === 'preview' || route === 'refresh' ? 'read' : 'change', retryAt: route === 'preview' ? undefined : PATIENT_RETRY });
    if (!call.response || call.down) return { ok: false, message: '', down: true };
    const payload = call.data;
    return { ok: Boolean(call.response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : '', data: payload };
  } catch {
    return { ok: false, message: '', down: true };
  }
}

// Feeds from the dashboard (petto-bot src/web/feedRoutes.js): look up an account, follow it, change a feed, stop following, post a test
// notice, and the card as it will be posted. The list of feeds itself is read by the page from the database.
export type FeedsRoute = 'resolve' | 'search' | 'create' | 'update' | 'delete' | 'test' | 'preview';
export async function callPettoFeeds(context: AstroContext, guildId: string, userId: string, route: FeedsRoute, body: Record<string, unknown> = {}, lang = 'en'): Promise<{ ok: boolean; status: number; message: string; data: any; down?: boolean; retrySafe?: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, status: 503, message: '', data: null };
  try {
    const grant = await roleGrant(context, guildId, 'feeds', route !== 'resolve' && route !== 'search' && route !== 'preview');
    // A look-up or a preview changes nothing and can be asked again; following, changing, stopping and the test notice are repeated only when the
    // bot was never reached (botFetch). The page does the longer waiting (scripts/bot-wait.js), so this stays short.
    const call = await botFetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/feeds/${route}`, {
      method: 'POST',
      headers: { ...grant, 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    }, { timeoutMs: route === 'create' || route === 'test' ? 25_000 : 12_000, mode: route === 'resolve' || route === 'search' || route === 'preview' ? 'read' : 'change' });
    if (!call.response || call.down) return { ok: false, status: 502, message: '', data: null, down: true, retrySafe: call.retrySafe };
    const data = call.data;
    return { ok: Boolean(call.response.ok && data?.ok), status: call.response.status, message: typeof data?.message === 'string' ? data.message : '', data };
  } catch {
    return { ok: false, status: 502, message: '', data: null, down: true, retrySafe: false };
  }
}

// A form filled on the website (petto.sbs/form/<public id>, never the number of the form): the bot says whether the signed-in member may send it, and takes the answers through
// the same pipeline as a Discord submission. `look` needs no member (pass an empty user id): only how the page of the form looks, for the
// page before the login and the link preview of /form/<public id>.
export async function callPettoWebForm(context: AstroContext, formId: string, userId: string, route: 'public' | 'submit' | 'look', body: Record<string, unknown> = {}, lang = 'en'): Promise<{ ok: boolean; status: number; data: any }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, status: 503, data: null };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/form/${encodeURIComponent(formId)}/${route}`, {
      method: 'POST', signal: AbortSignal.timeout(route === 'submit' ? 25_000 : route === 'look' ? 5_000 : 8_000),
      headers: { 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(route === 'look' ? body : { ...body, user_id: userId }),
    });
    const data: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && data?.ok), status: response.status, data };
  } catch {
    return { ok: false, status: 502, data: null };
  }
}

/**
 * The Honeypot page: add a bait channel (or change its punishment), remove one, choose its message and post it again. The bot checks
 * the same as `!honeypot` (Administrator, the channel and its own permissions there) and answers a message in the dashboard's language.
 */
export async function callPettoHoneypot(context: AstroContext, guildId: string, userId: string, action: 'add' | 'remove' | 'panel' | 'post' | 'dm', body: Record<string, unknown>, lang = 'en'): Promise<{ ok: boolean; message: string; code?: string; honeypot?: any }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: '' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/honeypot/${action}`, {
      method: 'POST', signal: AbortSignal.timeout(25_000),
      headers: { 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : '', code: typeof payload?.code === 'string' ? payload.code : payload?.error, honeypot: payload?.honeypot };
  } catch {
    return { ok: false, message: '' };
  }
}

/**
 * Invite tracking from the Invites tab of Statistics: a role for a number of invites, bonus invites, a reset and the days under which a
 * join is fake. The bot checks the same as `/invites` (the roles it and the member can give, Administrator for a reset) and answers in
 * the dashboard's language.
 */
export async function callPettoInvites(context: AstroContext, guildId: string, userId: string, action: 'reward' | 'unreward' | 'bonus' | 'reset' | 'fake_days' | 'settings', body: Record<string, unknown>, lang = 'en'): Promise<{ ok: boolean; message: string; code?: string }> {
  return callPettoAction(context, guildId, userId, 'stats', `invites/${action}`, body, lang);
}

/** "Send now" of a timer (Automation, Timers), like `!timer run`: the bot sends it at once and its schedule does not change. */
export async function callPettoTimerRun(context: AstroContext, guildId: string, userId: string, timerId: string, lang = 'en'): Promise<{ ok: boolean; message: string; code?: string; down?: boolean }> {
  return callPettoAction(context, guildId, userId, 'automation', `timers/${encodeURIComponent(timerId)}/run`, {}, lang);
}

/** The case log of Moderation: a new reason for a case, or delete it, like `/case edit` and `/case delete` (written to the sanctions log). */
export async function callPettoCases(context: AstroContext, guildId: string, userId: string, action: 'edit' | 'delete', body: Record<string, unknown>, lang = 'en'): Promise<{ ok: boolean; message: string; code?: string }> {
  return callPettoAction(context, guildId, userId, 'moderation', `cases/${action}`, body, lang);
}

/**
 * Paginated messages of the Embeds page: post one from saved embeds, stop one (its buttons come off, or the message is deleted) and put
 * the buttons back, like `!pagination`. The bot checks Manage Messages, the channel and the pages, and answers in the dashboard's language.
 */
export async function callPettoPagination(context: AstroContext, guildId: string, userId: string, action: 'create' | 'delete' | 'restore', body: Record<string, unknown>, lang = 'en'): Promise<{ ok: boolean; message: string; code?: string }> {
  return callPettoAction(context, guildId, userId, 'embeds', `pagination/${action}`, body, lang);
}

async function callPettoAction(context: AstroContext, guildId: string, userId: string, page: string, route: string, body: Record<string, unknown>, lang: string): Promise<{ ok: boolean; message: string; code?: string; down?: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: '' };
  try {
    const grant = await roleGrant(context, guildId, page, true);
    // `down`: the bot never answered (it may be restarting), so the page says that and not that the action failed. A bot that was never reached is
    // asked again for a few seconds (botFetch), which cannot do the action twice.
    const call = await botFetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/${route}`, {
      method: 'POST',
      headers: { ...grant, 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    }, { timeoutMs: 20_000, mode: 'change', retryAt: PATIENT_RETRY });
    if (!call.response || call.down) return { ok: false, message: '', down: true };
    const payload: any = call.data;
    return { ok: Boolean(call.response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : '', code: typeof payload?.code === 'string' ? payload.code : payload?.error };
  } catch {
    return { ok: false, message: '', down: true };
  }
}

export interface BoosterRoleInfo {
  user_id: string; role_id: string; exists: boolean; name: string | null; color: string | null; color2: string | null; icon: string | null;
  editable: boolean; shared_with: string[]; in_server: boolean | null; boosting: boolean | null; created_at: string | null;
}

/**
 * The Booster roles page: the list (every booster role with its Discord role and whether its owner still boosts) and the changes in
 * Discord (create or change a member's role, its icon, link an existing role, delete, clean up). The bot checks the same as
 * `!boosterrole admin` (Manage Server, its own Manage Roles) and answers a message in the dashboard's language.
 */
export async function callPettoBoosterRoles(context: AstroContext, guildId: string, userId: string, action: 'list' | 'set' | 'icon' | 'remove' | 'link' | 'cleanup', body: Record<string, unknown> = {}, lang = 'en'): Promise<{ ok: boolean; message: string; code?: string; data?: any }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: '' };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/boosterroles/${action}`, {
      method: 'POST', signal: AbortSignal.timeout(action === 'list' ? 8_000 : 25_000),
      headers: { 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : '', code: typeof payload?.code === 'string' ? payload.code : payload?.error, data: payload };
  } catch {
    return { ok: false, message: '' };
  }
}

/** Reads and updates the per-server economy through the bot's permission-checked dashboard API. */
export async function callPettoEconomy(context: AstroContext, guildId: string, userId: string, action: 'state' | 'save' | 'item' | 'delete-item' | 'coupon' | 'delete-coupon' | 'adjust' | 'ledger' | 'leaderboard', body: Record<string, unknown> = {}, lang = 'en'): Promise<{ ok: boolean; data?: any; error?: string; down?: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, down: true };
  try {
    const grant = await roleGrant(context, guildId, 'economy', action !== 'state' && action !== 'ledger' && action !== 'leaderboard');
    const call = await botFetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/economy/${action}`, {
      method: 'POST', headers: { ...grant, 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    }, { timeoutMs: 20_000, mode: action === 'state' || action === 'ledger' || action === 'leaderboard' ? 'read' : 'change', retryAt: PATIENT_RETRY });
    if (!call.response || call.down) return { ok: false, down: true };
    const payload = call.data;
    return { ok: Boolean(call.response.ok && payload?.ok), data: payload, error: typeof payload?.error === 'string' ? payload.error : undefined };
  } catch {
    return { ok: false, down: true };
  }
}

export type TicketLiveRoute = 'list' | 'messages' | 'reply' | 'claim' | 'unclaim' | 'add' | 'remove' | 'close';

/**
 * Live tickets (Tickets → Live tickets): the open tickets, the last messages of one, and what the staff does with it. The two reads are
 * asked every few seconds while the view is open, so they wait little (a slow answer is skipped and the next one comes soon); the bot
 * checks the staff of the ticket for every action. A member let in by role sends the grant of the Tickets page.
 */
export async function callPettoTicketLive(context: AstroContext, guildId: string, userId: string, route: TicketLiveRoute, body: Record<string, unknown> = {}, lang = 'en'): Promise<{ ok: boolean; status: number; data: any }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, status: 503, data: { ok: false, code: 'not_configured' } };
  const write = route !== 'list' && route !== 'messages';
  try {
    const grant = await roleGrant(context, guildId, 'tickets', write);
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/tickets/live/${route}`, {
      method: 'POST', signal: AbortSignal.timeout(write ? 12_000 : 4_000),
      headers: { ...grant, 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, user_id: userId }),
    });
    const data: any = await response.json().catch(() => null);
    return { ok: Boolean(response.ok && data?.ok), status: response.status, data: data ?? { ok: false } };
  } catch {
    return { ok: false, status: 504, data: { ok: false, code: 'bot_unavailable' } };
  }
}

/**
 * Quick Setup of the dashboard: the answers of the seven steps, sent once at the end. The bot makes the channels and roles that were asked for and saves
 * each module (see utils/quickSetup.ts in the bot); `results` says, for each module, what was done or why not, already in the dashboard's language.
 */
export async function callPettoQuickSetup(context: AstroContext, guildId: string, userId: string, setup: Record<string, unknown>, lang = 'en'): Promise<{ ok: boolean; message: string; results: { module: string; ok: boolean; message: string }[] }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, message: '', results: [] };
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/quick-setup`, {
      method: 'POST', signal: AbortSignal.timeout(60_000),
      headers: { 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ setup, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    const results = Array.isArray(payload?.results) ? payload.results.map((row: any) => ({ module: String(row?.module ?? ''), ok: Boolean(row?.ok), message: String(row?.message ?? '') })) : [];
    return { ok: Boolean(response.ok && payload?.ok), message: typeof payload?.message === 'string' ? payload.message : '', results };
  } catch {
    return { ok: false, message: '', results: [] };
  }
}

/**
 * The AI helper of the Migrate page: the bot asks the AI to rewrite a message of another bot, to propose what to set up or to answer a question (see utils/migrationAi.ts
 * in the bot). It only proposes, nothing is saved. `message` is already in the dashboard's language when the bot refused (a wait, a limit, the helper off).
 */
export async function callPettoMigrateAi(context: AstroContext, guildId: string, userId: string, input: { mode: string; bot: string; text: string }, lang = 'en'): Promise<{ ok: boolean; status: number; answer: string; unknown: string[]; message: string; retryAfter: number | null }> {
  const { baseUrl, secret } = apiConfig(context);
  const none = { ok: false, status: 504, answer: '', unknown: [] as string[], message: '', retryAfter: null };
  if (!baseUrl || !secret) return none;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/migrate-ai`, {
      method: 'POST', signal: AbortSignal.timeout(30_000),
      headers: { 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...input, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return {
      ok: Boolean(response.ok && payload?.ok), status: response.status,
      answer: typeof payload?.answer === 'string' ? payload.answer : '',
      unknown: Array.isArray(payload?.unknown) ? payload.unknown.map(String).slice(0, 20) : [],
      message: typeof payload?.message === 'string' ? payload.message : '',
      retryAfter: Number.isFinite(payload?.retryAfter) ? Number(payload.retryAfter) : null,
    };
  } catch {
    return none;
  }
}

export interface PermissionAlert { key: string; feature: string; kind: 'missing' | 'hierarchy'; lines: string[]; occurrences: number; firstSeen: string; lastSeen: string; notifiedAt: string | null }

/**
 * The permission problems of a server (what Petto could not do because a permission is missing, what is missing and where), for the Overview. The bot checks each one again every time, so
 * what the staff fixed is gone from the list; `dismiss` takes one off (it comes back if it happens again). Only Manage Server (the same as the notice in the log channel). The text of each
 * problem comes already written, in the language of the dashboard.
 */
export async function callPettoPermissionAlerts(context: AstroContext, guildId: string, userId: string, action: 'list' | 'dismiss', key = '', lang = 'en'): Promise<{ ok: boolean; alerts: PermissionAlert[]; message: string; down?: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  const none = { ok: false, alerts: [] as PermissionAlert[], message: '', down: true };
  if (!baseUrl || !secret) return none;
  try {
    const base = `${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/permission-alerts`;
    const headers = { 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json' };
    const response = action === 'list'
      ? await fetch(`${base}?user_id=${encodeURIComponent(userId)}`, { method: 'GET', headers, signal: AbortSignal.timeout(10_000) })
      : await fetch(`${base}/dismiss`, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ key, user_id: userId }), signal: AbortSignal.timeout(10_000) });
    const payload: any = await response.json().catch(() => null);
    const alerts: PermissionAlert[] = Array.isArray(payload?.alerts) ? payload.alerts.slice(0, 40).map((row: any) => ({
      key: String(row?.key ?? ''), feature: String(row?.feature ?? ''), kind: row?.kind === 'hierarchy' ? 'hierarchy' : 'missing',
      lines: Array.isArray(row?.lines) ? row.lines.map(String).slice(0, 8) : [], occurrences: Number(row?.occurrences) || 1,
      firstSeen: String(row?.firstSeen ?? ''), lastSeen: String(row?.lastSeen ?? ''), notifiedAt: row?.notifiedAt ? String(row.notifiedAt) : null,
    })).filter((row: PermissionAlert) => row.key) : [];
    return { ok: Boolean(response.ok && payload?.ok), alerts, message: typeof payload?.message === 'string' ? payload.message : '', down: payload === null && response.status >= 500 };
  } catch {
    return none;
  }
}

/** "Try this rule" of the Moderation rules page: what the rule (as it is in the form) would do with a sample message. The bot does nothing and writes nothing. */
export async function callPettoRuleTest(context: AstroContext, guildId: string, userId: string, rule: unknown, sample: unknown, lang = 'en'): Promise<Record<string, any> | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return null;
  try {
    const grant = await roleGrant(context, guildId, 'rules', false);
    const response = await fetch(`${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/rules/test`, {
      method: 'POST', signal: AbortSignal.timeout(10_000),
      headers: { ...grant, 'X-Petto-Dashboard-Key': secret, 'X-Petto-Language': lang, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ rule, sample, user_id: userId }),
    });
    const payload: any = await response.json().catch(() => null);
    return payload && typeof payload === 'object' ? payload : null;
  } catch {
    return null;
  }
}

/**
 * One call to the badges and ceramos API of the bot (`/api/dashboard/ceramos/<route>`) for the person who is logged in: the catalog, their state, and the actions
 * (daily, buy, upgrade, frame, identity, showcase). The user id always comes from the session, never from the page. `down` is true when the bot did not answer.
 */
export type CeramosRoute = 'catalog' | 'state' | 'ledger' | 'admin/plans' | 'upload-state' | 'upload-policy' | 'admin/uploads' | 'admin/upload-review' | 'missions' | 'summary' | 'missions-claim' | 'api-keys' | 'api-key-create' | 'api-key-remove' | 'admin/grant' | 'admin/grant-settings' | 'admin/plan-grant' | 'admin/plan-end' | 'daily' | 'buy' | 'upgrade' | 'frame' | 'identity' | 'showcase' | 'buy-item' | 'buy-pack' | 'wear' | 'admin/badges' | 'admin/badge' | 'admin/badge-active'
  | 'own-badge-state' | 'own-badge-remove' | 'admin/own-badges' | 'admin/own-badge-review' | 'rank-card' | 'rank-card-save' | 'rank-card-reset' | 'credit-pack' | 'credit-refund' | 'admin/shop' | 'admin/pack' | 'admin/pack-active' | 'admin/item' | 'admin/item-active' | 'admin/override' | 'admin/override-reset';
export async function callPettoCeramos(context: AstroContext, userId: string, route: CeramosRoute, body?: Record<string, unknown>): Promise<{ ok: boolean; data: any; down: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, data: null, down: true };
  const read = route === 'catalog' || route === 'state' || route === 'rank-card' || route === 'ledger' || route === 'admin/badges' || route === 'admin/shop' || route === 'admin/plans' || route === 'upload-state' || route === 'admin/uploads' || route === 'own-badge-state' || route === 'admin/own-badges' || route === 'missions' || route === 'summary' || route === 'api-keys' || (route === 'admin/grant' && !body);
  const headers = { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', ...(read ? {} : { 'Content-Type': 'application/json' }) };
  const url = `${baseUrl}/api/dashboard/ceramos/${route}${read ? `?user_id=${encodeURIComponent(userId)}` : ''}`;
  const call = await botFetch(url, read ? { headers } : { method: 'POST', headers, body: JSON.stringify({ ...(body ?? {}), user_id: userId }) }, { timeoutMs: 8_000, mode: read ? 'read' : 'change' });
  return { ok: Boolean(call.response?.ok && call.data?.ok), data: call.data, down: call.down };
}

/** Sends an own picture to the bot (it waits for review). The bot checks the plan, the policy, the block and the picture itself. */
export async function sendPettoUpload(context: AstroContext, userId: string, bytes: ArrayBuffer): Promise<{ ok: boolean; data: any; down: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, data: null, down: true };
  const url = `${baseUrl}/api/dashboard/ceramos/upload-submit?user_id=${encodeURIComponent(userId)}`;
  const call = await botFetch(url, { method: 'POST', headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/octet-stream' }, body: bytes }, { timeoutMs: 15_000, mode: 'change' });
  return { ok: Boolean(call.response?.ok && call.data?.ok), data: call.data, down: call.down };
}

/** Sends an own badge to the bot (it waits for review): the picture is the body, the slot and the name go in the address. */
export async function sendPettoOwnBadge(context: AstroContext, userId: string, slot: string, name: string, bytes: ArrayBuffer): Promise<{ ok: boolean; data: any; down: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, data: null, down: true };
  const url = `${baseUrl}/api/dashboard/ceramos/own-badge-submit?user_id=${encodeURIComponent(userId)}&slot=${encodeURIComponent(slot)}&name=${encodeURIComponent(name)}`;
  const call = await botFetch(url, { method: 'POST', headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/octet-stream' }, body: bytes }, { timeoutMs: 15_000, mode: 'change' });
  return { ok: Boolean(call.response?.ok && call.data?.ok), data: call.data, down: call.down };
}

/** The picture of an own badge waiting for review (only the owner may ask; the bot checks it). */
export async function fetchPettoPendingBadge(context: AstroContext, ownerId: string, person: string, slot: string): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret || !/^\d{15,25}$/.test(person) || !/^[1-4]$/.test(slot)) return null;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/ceramos/admin/own-badge-file?user_id=${encodeURIComponent(ownerId)}&person=${encodeURIComponent(person)}&slot=${slot}`, { headers: { 'X-Petto-Dashboard-Key': secret }, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    return { bytes: await response.arrayBuffer(), type: response.headers.get('content-type') ?? 'image/png' };
  } catch { return null; }
}

/** The picture of a person waiting for review, as the bot has it (only the owner may ask; the bot checks it). */
export async function fetchPettoPendingUpload(context: AstroContext, ownerId: string, person: string): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret || !/^\d{15,25}$/.test(person)) return null;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/ceramos/admin/upload-file?user_id=${encodeURIComponent(ownerId)}&person=${encodeURIComponent(person)}`, { headers: { 'X-Petto-Dashboard-Key': secret }, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    return { bytes: await response.arrayBuffer(), type: response.headers.get('content-type') ?? 'image/webp' };
  } catch { return null; }
}

/** The read-only API: what a key reads (`me`, `movements`) or what anyone reads (`info`). The key says who; the bot checks it, limits it to 60 reads a minute and never changes anything. */
export async function callPettoPublic(context: AstroContext, what: 'me' | 'movements' | 'info', key?: string): Promise<{ ok: boolean; data: any; down: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, data: null, down: true };
  const url = `${baseUrl}/api/dashboard/ceramos/public/${what}`;
  const call = await botFetch(url, what === 'info' ? { headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json' } } : { method: 'POST', headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) }, { timeoutMs: 8_000, mode: what === 'info' ? 'read' : 'change' });
  return { ok: Boolean(call.response?.ok && call.data?.ok), data: call.data, down: call.down };
}

/** One of the designs that come with Petto (a background of the rank card), as the bot has it, or null. `size` is `thumb` or `full`. */
export async function fetchPettoDesignFile(context: AstroContext, id: string, size: string): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret || !/^[a-z0-9-]{3,30}$/.test(id) || !/^(thumb|full)$/.test(size)) return null;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/ceramos/design-file/${id}/${size}`, { headers: { 'X-Petto-Dashboard-Key': secret }, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    return { bytes: await response.arrayBuffer(), type: response.headers.get('content-type') ?? 'image/webp' };
  } catch { return null; }
}

/** Sends the picture of a badge of the editor to the bot (the owner only: the bot checks it again). */
export async function sendPettoBadgeImage(context: AstroContext, userId: string, badgeId: string, bytes: ArrayBuffer): Promise<{ ok: boolean; data: any; down: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, data: null, down: true };
  const url = `${baseUrl}/api/dashboard/ceramos/admin/badge-image?user_id=${encodeURIComponent(userId)}&id=${encodeURIComponent(badgeId)}`;
  const call = await botFetch(url, { method: 'POST', headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/octet-stream' }, body: bytes }, { timeoutMs: 12_000, mode: 'change' });
  return { ok: Boolean(call.response?.ok && call.data?.ok), data: call.data, down: call.down };
}

/** The picture of a badge of the editor, as the bot has it (null when there is none). */
export async function fetchPettoBadgeArt(context: AstroContext, badgeId: string): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret || !/^[a-z0-9-]{1,40}$/.test(badgeId)) return null;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/ceramos/badge-art/${badgeId}`, { headers: { 'X-Petto-Dashboard-Key': secret }, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    return { bytes: await response.arrayBuffer(), type: response.headers.get('content-type') ?? 'image/png' };
  } catch { return null; }
}

/** Sends a file of the editor of the shop to the bot (a banner, a name font, or a picture for a badge of the code): the owner only, and the bot checks it again and checks the file by its first bytes. */
export async function sendPettoShopFile(context: AstroContext, userId: string, route: 'admin/item-file' | 'admin/override-image', query: Record<string, string>, bytes: ArrayBuffer): Promise<{ ok: boolean; data: any; down: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, data: null, down: true };
  const params = new URLSearchParams({ user_id: userId, ...query });
  const call = await botFetch(`${baseUrl}/api/dashboard/ceramos/${route}?${params}`, { method: 'POST', headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/octet-stream' }, body: bytes }, { timeoutMs: 15_000, mode: 'change' });
  return { ok: Boolean(call.response?.ok && call.data?.ok), data: call.data, down: call.down };
}

/** The file of a banner or a name font of the shop, as the bot has it (null when there is none). */
export async function fetchPettoItemFile(context: AstroContext, kind: string, id: string): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret || !/^(banner|font)$/.test(kind) || !/^[a-z0-9-]{1,40}$/.test(id)) return null;
  try {
    const response = await fetch(`${baseUrl}/api/dashboard/ceramos/item-file/${kind}/${id}`, { headers: { 'X-Petto-Dashboard-Key': secret }, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return null;
    return { bytes: await response.arrayBuffer(), type: response.headers.get('content-type') ?? 'application/octet-stream' };
  } catch { return null; }
}

/** Reads Geometry Dash settings (Hardest List + automatic notifications) for a guild from the bot. */
export async function fetchPettoGeometryDash(context: AstroContext, guildId: string, userId: string): Promise<{ ok: boolean; data: any; down: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, data: null, down: true };
  const grant = await roleGrant(context, guildId, 'geometry-dash', false);
  const url = `${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/geometry-dash?user_id=${encodeURIComponent(userId)}`;
  const call = await botFetch(url, {
    headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', ...grant },
  }, { timeoutMs: 10_000, mode: 'read' });
  return { ok: Boolean(call.response?.ok && call.data?.ok), data: call.data, down: call.down };
}

/** Saves Geometry Dash settings (Hardest List + automatic notifications) for a guild on the bot. */
export async function savePettoGeometryDash(context: AstroContext, guildId: string, userId: string, body: Record<string, unknown>): Promise<{ ok: boolean; data: any; down: boolean }> {
  const { baseUrl, secret } = apiConfig(context);
  if (!baseUrl || !secret) return { ok: false, data: null, down: true };
  const grant = await roleGrant(context, guildId, 'geometry-dash', true);
  const url = `${baseUrl}/api/dashboard/guild/${encodeURIComponent(guildId)}/geometry-dash?user_id=${encodeURIComponent(userId)}`;
  const call = await botFetch(url, {
    method: 'PUT',
    headers: { 'X-Petto-Dashboard-Key': secret, Accept: 'application/json', 'Content-Type': 'application/json', ...grant },
    body: JSON.stringify({ ...body, user_id: userId }),
  }, { timeoutMs: 12_000, mode: 'change' });
  return { ok: Boolean(call.response?.ok && call.data?.ok), data: call.data, down: call.down };
}
