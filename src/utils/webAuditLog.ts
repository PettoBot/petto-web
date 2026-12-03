// Web dashboard audit log: automatically records configuration changes made inside
// the Petto web dashboard (`/dash/guild/<id>/<module>`) into `global_stats` (`web_audit:<guildId>`)
// so server admins see a full history of BOTH Discord actions and web panel edits.
import type { APIContext } from 'astro';
import { getEnv } from './env';
import { getDashboardSession } from './dashAuth';
import { userAvatar } from './premiumAdmin';

export type WebAuditActionType = 'created' | 'updated' | 'deleted' | 'toggled';

export interface WebAuditChange {
  field: string;
  detail: string;
}

export interface WebAuditEntry {
  id: string;
  source: 'web';
  actorId: string;
  actorName: string;
  actorAvatar: string | null;
  module: string;
  actionType: WebAuditActionType;
  action: string;
  changes: WebAuditChange[];
  createdAt: string;
}

export interface WebAuditDraft {
  guildId: string;
  actorId: string;
  actorName: string;
  actorAvatar: string | null;
  module: string;
  actionType: WebAuditActionType;
  action: string;
  changes: WebAuditChange[];
}

export interface ModuleMeta {
  label: string;
  icon: string;
  color: string;
}

export const WEB_MODULE_META: Record<string, ModuleMeta> = {
  moderation: { label: 'Moderation', icon: 'ph:gavel-fill', color: '#8b5cf6' },
  rules: { label: 'AutoMod Rules', icon: 'ph:cpu-fill', color: '#8b5cf6' },
  antinuke: { label: 'Anti-Nuke', icon: 'ph:shield-warning-fill', color: '#ef4444' },
  antiscam: { label: 'Anti-Scam', icon: 'ph:shield-check-fill', color: '#f97316' },
  honeypot: { label: 'Honeypot', icon: 'ph:jar-label-fill', color: '#f59e0b' },
  leveling: { label: 'Levels', icon: 'ph:trophy-fill', color: '#eab308' },
  welcome: { label: 'Welcome', icon: 'ph:hand-waving-fill', color: '#22c55e' },
  logging: { label: 'Logging', icon: 'ph:scroll-fill', color: '#3b82f6' },
  tickets: { label: 'Tickets', icon: 'ph:ticket-fill', color: '#06b6d4' },
  embeds: { label: 'Embeds', icon: 'ph:paint-brush-fill', color: '#ec4899' },
  automation: { label: 'Automation', icon: 'ph:lightning-fill', color: '#a855f7' },
  roles: { label: 'Roles', icon: 'ph:tag-fill', color: '#6366f1' },
  'join-roles': { label: 'Join Roles', icon: 'ph:user-plus-fill', color: '#22c55e' },
  'reaction-roles': { label: 'Reaction Roles', icon: 'ph:smiley-fill', color: '#f59e0b' },
  'aged-roles': { label: 'Aged Roles', icon: 'ph:clock-fill', color: '#14b8a6' },
  permissions: { label: 'Permissions', icon: 'ph:lock-key-fill', color: '#6366f1' },
  access: { label: 'Dashboard Access', icon: 'ph:key-fill', color: '#6366f1' },
  onboarding: { label: 'Verification', icon: 'ph:seal-check-fill', color: '#10b981' },
  economy: { label: 'Economy', icon: 'ph:coins-fill', color: '#f59e0b' },
  giveaways: { label: 'Giveaways', icon: 'ph:gift-fill', color: '#ec4899' },
  feeds: { label: 'Feeds', icon: 'ph:broadcast-fill', color: '#3b82f6' },
  counters: { label: 'Counters', icon: 'ph:chart-bar-fill', color: '#06b6d4' },
  boards: { label: 'Boards', icon: 'ph:star-fill', color: '#eab308' },
  suggestions: { label: 'Suggestions', icon: 'ph:lightbulb-fill', color: '#eab308' },
  confessions: { label: 'Confessions', icon: 'ph:mask-happy-fill', color: '#a855f7' },
  counting: { label: 'Counting', icon: 'ph:hash-fill', color: '#3b82f6' },
  birthdays: { label: 'Birthdays', icon: 'ph:cake-fill', color: '#ec4899' },
  bump: { label: 'Bump Reminder', icon: 'ph:bell-ringing-fill', color: '#22c55e' },
  community: { label: 'Community', icon: 'ph:users-three-fill', color: '#3b82f6' },
  tools: { label: 'Tools', icon: 'ph:wrench-fill', color: '#64748b' },
  settings: { label: 'General Settings', icon: 'ph:gear-six-fill', color: '#64748b' },
  general: { label: 'General Settings', icon: 'ph:gear-six-fill', color: '#64748b' },
  customize: { label: 'Customize', icon: 'ph:palette-fill', color: '#ec4899' },
  backups: { label: 'Backups', icon: 'ph:archive-fill', color: '#06b6d4' },
  appeals: { label: 'Appeals', icon: 'ph:scales-fill', color: '#8b5cf6' },
  forms: { label: 'Forms', icon: 'ph:clipboard-text-fill', color: '#3b82f6' },
  forums: { label: 'Forums', icon: 'ph:chats-fill', color: '#14b8a6' },
  vanity: { label: 'Vanity', icon: 'ph:link-fill', color: '#a855f7' },
  premium: { label: 'Premium', icon: 'ph:crown-fill', color: '#eab308' },
  'bulk-role': { label: 'Bulk Roles', icon: 'ph:users-three-fill', color: '#6366f1' },
  'custom-commands': { label: 'Custom Commands', icon: 'ph:code-fill', color: '#06b6d4' },
  'server-maker': { label: 'Server Maker', icon: 'ph:buildings-fill', color: '#8b5cf6' },
};

const SKIP_PAGES = new Set(['audit', 'version', 'events', 'resync-api', 'member-search-api', 'search-api']);
const READ_ONLY_ACTIONS = new Set(['resolve', 'search', 'preview', 'votes', 'lookup', 'check', 'fetch', 'list']);
const SECRET_KEY_RE = /token|secret|password|passwd|apikey|api_key|csrf|cookie|auth|signature|private/i;
const INTERNAL_KEYS = new Set(['action', '_action', 'tab', 'section', 'redirect', 'return_to', 'returnTo', 'next', 'page', '_method', 'csrf_token']);
const MAX_ENTRIES = 150;
const MAX_CHANGES_PER_ENTRY = 8;

function normalizeModule(rawPage: string): string {
  const clean = String(rawPage ?? '').toLowerCase().replace(/-api$/, '');
  return clean || 'settings';
}

export function moduleMetaFor(moduleKey: string): ModuleMeta {
  const key = normalizeModule(moduleKey);
  if (WEB_MODULE_META[key]) return WEB_MODULE_META[key];
  const label = key.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return { label, icon: 'ph:sliders-horizontal-fill', color: '#8399ff' };
}

function inferActionType(method: string, action: string): WebAuditActionType {
  const m = method.toUpperCase();
  const a = action.toLowerCase();
  if (m === 'DELETE' || /(?:delete|remove|clear|reset|revoke|purge|unban|bulk_delete|drop|stop)/.test(a)) return 'deleted';
  if (/(?:create|add|new|setup|import|install|deploy|post|send|create_channel)/.test(a)) return 'created';
  if (/(?:toggle|enable|disable|preset|switch)/.test(a)) return 'toggled';
  return 'updated';
}

function prettifyField(key: string): string {
  return key
    .replace(/\[\]$/, '')
    .replace(/^ag1_/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());
}

function formatFieldValue(raw: string): string {
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (!trimmed) return '—';
  const low = trimmed.toLowerCase();
  if (low === 'on' || low === 'true' || low === 'enabled') return 'Enabled';
  if (low === 'off' || low === 'false' || low === 'disabled') return 'Disabled';
  if (trimmed.length > 80) return `${trimmed.slice(0, 77)}…`;
  return trimmed;
}

function extractChangesFromEntries(pairs: Array<[string, string]>): WebAuditChange[] {
  const grouped = new Map<string, string[]>();
  for (const [key, val] of pairs) {
    if (!key || INTERNAL_KEYS.has(key) || SECRET_KEY_RE.test(key)) continue;
    const list = grouped.get(key) ?? [];
    if (val.trim()) list.push(val.trim());
    grouped.set(key, list);
  }
  const out: WebAuditChange[] = [];
  for (const [key, vals] of grouped) {
    if (out.length >= MAX_CHANGES_PER_ENTRY) break;
    if (!vals.length) continue;
    const detail = vals.length === 1
      ? formatFieldValue(vals[0])
      : formatFieldValue(vals.slice(0, 4).join(', ') + (vals.length > 4 ? ` (+${vals.length - 4})` : ''));
    out.push({ field: prettifyField(key), detail });
  }
  return out;
}

/**
 * Reads a clone of the incoming dashboard write request BEFORE the page handler runs,
 * returning a draft audit record (or null for read-only/internal routes). Never throws.
 */
export async function captureWebAuditDraft(context: APIContext, guildId: string, rawPage: string): Promise<WebAuditDraft | null> {
  try {
    const page = String(rawPage ?? '').toLowerCase();
    if (!page || SKIP_PAGES.has(page)) return null;
    const session = await getDashboardSession(context).catch(() => null);
    if (!session?.userId) return null;

    const req = context.request;
    const contentType = req.headers.get('content-type') ?? '';
    let action = '';
    const pairs: Array<[string, string]> = [];

    if (/application\/json/i.test(contentType)) {
      const body = await req.clone().json().catch(() => null);
      if (body && typeof body === 'object' && !Array.isArray(body)) {
        const rec = body as Record<string, unknown>;
        action = String(rec.action ?? rec._action ?? '');
        for (const [k, v] of Object.entries(rec)) {
          if (v === null || v === undefined) continue;
          if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
            pairs.push([k, String(v)]);
          } else if (Array.isArray(v)) {
            pairs.push([k, `${v.length} item(s)`]);
          }
        }
      }
    } else if (/multipart\/form-data|application\/x-www-form-urlencoded/i.test(contentType)) {
      const form = await req.clone().formData().catch(() => null);
      if (form) {
        action = String(form.get('action') ?? form.get('_action') ?? '');
        for (const [k, v] of form.entries()) {
          if (typeof v === 'string') pairs.push([k, v]);
        }
      }
    }

    if (action && READ_ONLY_ACTIONS.has(action.toLowerCase())) return null;

    const moduleKey = normalizeModule(page);
    const actionType = inferActionType(req.method, action);
    const changes = extractChangesFromEntries(pairs);
    if (!changes.length && action) {
      changes.push({ field: 'Action', detail: prettifyField(action) });
    }

    return {
      guildId,
      actorId: String(session.userId),
      actorName: String(session.username || `User ${session.userId}`),
      actorAvatar: userAvatar(String(session.userId), session.avatar ?? null),
      module: moduleKey,
      actionType,
      action: action || 'save',
      changes,
    };
  } catch {
    return null;
  }
}

const statsKey = (guildId: string) => `web_audit:${guildId}`;

/** Reads the saved web dashboard audit entries for a guild (newest first). Never throws. */
export async function readWebAuditEntries(context: unknown, guildId: string): Promise<WebAuditEntry[]> {
  try {
    const apiUrl = getEnv(context, 'PETTO_BOT_API_URL');
    const apiKey = getEnv(context, 'PETTO_BOT_API_SECRET');
    if (!apiUrl || !apiKey) return [];
    const res = await fetch(`${apiUrl}/rest/v1/global_stats?id=eq.${encodeURIComponent(statsKey(guildId))}&select=data`, {
      headers: { apikey: apiKey, Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(3_000),
    }).catch(() => null);
    if (!res?.ok) return [];
    const rows = (await res.json().catch(() => [])) as Array<{ data?: { entries?: unknown } }>;
    const list = rows?.[0]?.data?.entries;
    if (!Array.isArray(list)) return [];
    return list.filter((e): e is WebAuditEntry => Boolean(e && typeof e === 'object' && (e as WebAuditEntry).id && (e as WebAuditEntry).createdAt));
  } catch {
    return [];
  }
}

/** Appends one web audit entry to `global_stats` (`web_audit:<guildId>`), keeping the last 150. Never throws. */
export async function recordWebAuditEntry(context: unknown, draft: WebAuditDraft): Promise<void> {
  try {
    const apiUrl = getEnv(context, 'PETTO_BOT_API_URL');
    const apiKey = getEnv(context, 'PETTO_BOT_API_SECRET');
    if (!apiUrl || !apiKey) return;

    const existing = await readWebAuditEntries(context, draft.guildId);
    const nowIso = new Date().toISOString();
    const entry: WebAuditEntry = {
      id: `web_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      source: 'web',
      actorId: draft.actorId,
      actorName: draft.actorName,
      actorAvatar: draft.actorAvatar,
      module: draft.module,
      actionType: draft.actionType,
      action: draft.action,
      changes: draft.changes.slice(0, MAX_CHANGES_PER_ENTRY),
      createdAt: nowIso,
    };

    const merged = [entry, ...existing].slice(0, MAX_ENTRIES);
    await fetch(`${apiUrl}/rest/v1/global_stats`, {
      method: 'POST',
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: statsKey(draft.guildId),
        data: { entries: merged },
        updated_at: nowIso,
      }),
      signal: AbortSignal.timeout(4_000),
    }).catch(() => null);
  } catch {
    /* never block or fail a dashboard save */
  }
}
