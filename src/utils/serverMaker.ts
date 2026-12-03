// Server Maker: templates, name decorators, blueprint sanitizer and Discord permission presets
// for building or upgrading a Discord server visually from the Petto dashboard.

export type MakerChannelType = 'text' | 'voice' | 'announcement' | 'forum';
export type MakerPettoTag = '' | 'welcome' | 'rules' | 'logs' | 'honeypot' | 'tickets';
export type MakerRoleLevel = 'admin' | 'mod' | 'vip' | 'member' | 'bot';
export type NameStyleId = 'minimal' | 'brackets' | 'sparkle' | 'tree' | 'dots' | 'clean';

export interface MakerChannel {
  name: string;
  type: MakerChannelType;
  emoji?: string;
  topic?: string;
  private?: boolean;
  pettoTag?: MakerPettoTag;
}

export interface MakerCategory {
  name: string;
  emoji?: string;
  staffOnly?: boolean;
  channels: MakerChannel[];
}

export interface MakerRole {
  name: string;
  color: string; // #rrggbb
  hoist?: boolean;
  mentionable?: boolean;
  level: MakerRoleLevel;
}

export interface MakerAutoConnect {
  welcome: boolean;
  logging: boolean;
  honeypot: boolean;
  rulesMessage: boolean;
}

export interface MakerBlueprint {
  name: string;
  style: NameStyleId;
  mode: 'append' | 'replace';
  roles: MakerRole[];
  categories: MakerCategory[];
  autoConnect: MakerAutoConnect;
}

export interface MakerTemplate {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  accent: string;
  style: NameStyleId;
  roles: MakerRole[];
  categories: MakerCategory[];
}

export interface NameStyleMeta {
  id: NameStyleId;
  label: string;
  sampleCat: string;
  sampleChan: string;
}

export const NAME_STYLES: NameStyleMeta[] = [
  { id: 'minimal', label: 'Minimal', sampleCat: '📌 INFO', sampleChan: '💬・general' },
  { id: 'brackets', label: 'Brackets', sampleCat: '〔📌〕INFO', sampleChan: '「💬」general' },
  { id: 'sparkle', label: 'Aesthetic', sampleCat: '✧ ── INFO ── ✧', sampleChan: '✦・general' },
  { id: 'tree', label: 'Tree', sampleCat: '┏ 📌 INFO', sampleChan: '╭・general' },
  { id: 'dots', label: 'Divider', sampleCat: '━━ INFO ━━', sampleChan: '・💬・general' },
  { id: 'clean', label: 'Clean', sampleCat: 'INFO', sampleChan: 'general' },
];

export const SERVER_TEMPLATES: MakerTemplate[] = [
  {
    id: 'community',
    name: 'Community Hub',
    tagline: 'Balanced social server with welcome, media, voice lounge & staff area.',
    icon: 'ph:users-three-fill',
    accent: '#8b5cf6',
    style: 'minimal',
    roles: [
      { name: 'Admin', color: '#ef4444', hoist: true, level: 'admin' },
      { name: 'Moderator', color: '#8b5cf6', hoist: true, level: 'mod' },
      { name: 'Booster', color: '#ec4899', hoist: true, level: 'vip' },
      { name: 'VIP', color: '#f59e0b', hoist: true, level: 'vip' },
      { name: 'Member', color: '#3b82f6', hoist: false, level: 'member' },
    ],
    categories: [
      {
        name: 'INFORMATION',
        emoji: '📌',
        channels: [
          { name: 'welcome', type: 'text', emoji: '👋', topic: 'New members arrive here.', pettoTag: 'welcome' },
          { name: 'rules', type: 'text', emoji: '📜', topic: 'Server rules & guidelines.', pettoTag: 'rules' },
          { name: 'announcements', type: 'announcement', emoji: '📢', topic: 'Official news and updates.' },
          { name: 'roles', type: 'text', emoji: '🎭', topic: 'Pick your self-roles here.' },
        ],
      },
      {
        name: 'COMMUNITY',
        emoji: '💬',
        channels: [
          { name: 'general', type: 'text', emoji: '💬', topic: 'Main chat for everyone.' },
          { name: 'media', type: 'text', emoji: '🖼️', topic: 'Share photos, memes and clips.' },
          { name: 'commands', type: 'text', emoji: '🤖', topic: 'Bot commands and games.' },
          { name: 'suggestions', type: 'forum', emoji: '💡', topic: 'Ideas to improve the server.' },
        ],
      },
      {
        name: 'VOICE LOUNGE',
        emoji: '🔊',
        channels: [
          { name: 'Lounge 1', type: 'voice', emoji: '🎧' },
          { name: 'Lounge 2', type: 'voice', emoji: '🎵' },
          { name: 'AFK', type: 'voice', emoji: '💤' },
        ],
      },
      {
        name: 'STAFF & SECURITY',
        emoji: '🛡️',
        staffOnly: true,
        channels: [
          { name: 'staff-chat', type: 'text', emoji: '💼', private: true, topic: 'Private staff discussion.' },
          { name: 'audit-logs', type: 'text', emoji: '📋', private: true, topic: 'Petto moderation & server logs.', pettoTag: 'logs' },
          { name: 'do-not-type', type: 'text', emoji: '🍯', topic: 'Anti-spam honeypot bait channel.', pettoTag: 'honeypot' },
        ],
      },
    ],
  },
  {
    id: 'gaming',
    name: 'Gaming & Esports',
    tagline: 'Squads, LFG, tournament news, game voice channels & scrims.',
    icon: 'ph:game-controller-fill',
    accent: '#22c55e',
    style: 'brackets',
    roles: [
      { name: 'Founder', color: '#f43f5e', hoist: true, level: 'admin' },
      { name: 'Staff', color: '#22c55e', hoist: true, level: 'mod' },
      { name: 'Team Captain', color: '#eab308', hoist: true, level: 'vip' },
      { name: 'Pro Player', color: '#06b6d4', hoist: true, level: 'vip' },
      { name: 'Gamer', color: '#6366f1', hoist: false, level: 'member' },
    ],
    categories: [
      {
        name: 'HEADQUARTERS',
        emoji: '🏆',
        channels: [
          { name: 'welcome', type: 'text', emoji: '👋', pettoTag: 'welcome' },
          { name: 'rules', type: 'text', emoji: '📜', pettoTag: 'rules' },
          { name: 'tournaments', type: 'announcement', emoji: '🎮', topic: 'Matches, brackets and news.' },
        ],
      },
      {
        name: 'GAMING CHAT',
        emoji: '🕹️',
        channels: [
          { name: 'general', type: 'text', emoji: '💬' },
          { name: 'looking-for-group', type: 'text', emoji: '🔎', topic: 'Find teammates to queue with.' },
          { name: 'clips-highlights', type: 'text', emoji: '🎬', topic: 'Post your best plays.' },
          { name: 'loadouts-guides', type: 'forum', emoji: '📚' },
        ],
      },
      {
        name: 'SQUAD VOICE',
        emoji: '🎙️',
        channels: [
          { name: 'Duo 1', type: 'voice', emoji: '🎧' },
          { name: 'Squad Alpha', type: 'voice', emoji: '⚔️' },
          { name: 'Squad Bravo', type: 'voice', emoji: '🔥' },
          { name: 'Scrim Room', type: 'voice', emoji: '🏆' },
        ],
      },
      {
        name: 'MODERATION',
        emoji: '🛡️',
        staffOnly: true,
        channels: [
          { name: 'staff-hq', type: 'text', emoji: '💼', private: true },
          { name: 'mod-logs', type: 'text', emoji: '📋', private: true, pettoTag: 'logs' },
          { name: 'spam-trap', type: 'text', emoji: '🍯', pettoTag: 'honeypot' },
        ],
      },
    ],
  },
  {
    id: 'store',
    name: 'Shop & Support',
    tagline: 'Clean storefront with catalog, vouches, ticket support & FAQ.',
    icon: 'ph:storefront-fill',
    accent: '#06b6d4',
    style: 'sparkle',
    roles: [
      { name: 'Owner', color: '#f59e0b', hoist: true, level: 'admin' },
      { name: 'Support Team', color: '#06b6d4', hoist: true, level: 'mod' },
      { name: 'Verified Client', color: '#10b981', hoist: true, level: 'vip' },
      { name: 'Customer', color: '#64748b', hoist: false, level: 'member' },
    ],
    categories: [
      {
        name: 'STOREFRONT',
        emoji: '🛍️',
        channels: [
          { name: 'welcome', type: 'text', emoji: '✨', pettoTag: 'welcome' },
          { name: 'terms-of-service', type: 'text', emoji: '📜', pettoTag: 'rules' },
          { name: 'catalog', type: 'text', emoji: '💎', topic: 'Products, pricing and bundles.' },
          { name: 'vouches', type: 'text', emoji: '⭐', topic: 'Verified customer reviews.' },
        ],
      },
      {
        name: 'SUPPORT',
        emoji: '🎫',
        channels: [
          { name: 'open-ticket', type: 'text', emoji: '📩', topic: 'Open a support or purchase ticket.', pettoTag: 'tickets' },
          { name: 'faq', type: 'text', emoji: '❓', topic: 'Frequently asked questions.' },
          { name: 'status', type: 'announcement', emoji: '🟢', topic: 'Service & stock updates.' },
        ],
      },
      {
        name: 'LOUNGE',
        emoji: '💬',
        channels: [
          { name: 'general', type: 'text', emoji: '💬' },
          { name: 'giveaways', type: 'text', emoji: '🎁' },
        ],
      },
      {
        name: 'STAFF ONLY',
        emoji: '🔒',
        staffOnly: true,
        channels: [
          { name: 'team-chat', type: 'text', emoji: '💼', private: true },
          { name: 'store-logs', type: 'text', emoji: '📋', private: true, pettoTag: 'logs' },
          { name: 'bot-trap', type: 'text', emoji: '🍯', pettoTag: 'honeypot' },
        ],
      },
    ],
  },
  {
    id: 'creator',
    name: 'Creator & Streamer',
    tagline: 'Built for Twitch, YouTube & TikTok communities with live alerts & fan art.',
    icon: 'ph:broadcast-fill',
    accent: '#ec4899',
    style: 'tree',
    roles: [
      { name: 'Creator', color: '#ec4899', hoist: true, level: 'admin' },
      { name: 'Channel Mod', color: '#22c55e', hoist: true, level: 'mod' },
      { name: 'Subscriber', color: '#a855f7', hoist: true, level: 'vip' },
      { name: 'VIP', color: '#f59e0b', hoist: true, level: 'vip' },
      { name: 'Viewer', color: '#94a3b8', hoist: false, level: 'member' },
    ],
    categories: [
      {
        name: 'LIVE & NEWS',
        emoji: '📡',
        channels: [
          { name: 'welcome', type: 'text', emoji: '👋', pettoTag: 'welcome' },
          { name: 'rules', type: 'text', emoji: '📜', pettoTag: 'rules' },
          { name: 'live-alerts', type: 'announcement', emoji: '🔴', topic: 'Stream & video notifications.' },
          { name: 'schedule', type: 'text', emoji: '📅' },
        ],
      },
      {
        name: 'COMMUNITY',
        emoji: '💜',
        channels: [
          { name: 'general', type: 'text', emoji: '💬' },
          { name: 'fan-art', type: 'text', emoji: '🎨' },
          { name: 'clips-memes', type: 'text', emoji: '🎬' },
          { name: 'stream-ideas', type: 'forum', emoji: '💡' },
        ],
      },
      {
        name: 'STAGE & VOICE',
        emoji: '🎤',
        channels: [
          { name: 'Stream Waiting Room', type: 'voice', emoji: '⏳' },
          { name: 'Community Hangout', type: 'voice', emoji: '🎧' },
        ],
      },
      {
        name: 'MOD DECK',
        emoji: '🛡️',
        staffOnly: true,
        channels: [
          { name: 'mods-chat', type: 'text', emoji: '💼', private: true },
          { name: 'mod-logs', type: 'text', emoji: '📋', private: true, pettoTag: 'logs' },
        ],
      },
    ],
  },
  {
    id: 'roleplay',
    name: 'Roleplay World',
    tagline: 'Lore, character sheets, OOC chat, immersive RP zones & game masters.',
    icon: 'ph:mask-happy-fill',
    accent: '#a855f7',
    style: 'dots',
    roles: [
      { name: 'Game Master', color: '#a855f7', hoist: true, level: 'admin' },
      { name: 'Lore Keeper', color: '#3b82f6', hoist: true, level: 'mod' },
      { name: 'Verified Character', color: '#10b981', hoist: true, level: 'vip' },
      { name: 'Traveler', color: '#94a3b8', hoist: false, level: 'member' },
    ],
    categories: [
      {
        name: 'CODEX & LORE',
        emoji: '📖',
        channels: [
          { name: 'welcome', type: 'text', emoji: '🌙', pettoTag: 'welcome' },
          { name: 'rp-rules', type: 'text', emoji: '📜', pettoTag: 'rules' },
          { name: 'world-lore', type: 'text', emoji: '🗺️' },
          { name: 'character-sheets', type: 'forum', emoji: '🪪', topic: 'Submit your character profiles.' },
        ],
      },
      {
        name: 'OUT OF CHARACTER',
        emoji: '💬',
        channels: [
          { name: 'ooc-chat', type: 'text', emoji: '☕' },
          { name: 'rp-requests', type: 'text', emoji: '✉️' },
        ],
      },
      {
        name: 'WORLD ZONES',
        emoji: '🏰',
        channels: [
          { name: 'central-plaza', type: 'text', emoji: '⛲' },
          { name: 'tavern', type: 'text', emoji: '🍺' },
          { name: 'whispering-woods', type: 'text', emoji: '🌲' },
          { name: 'RP Voice', type: 'voice', emoji: '🎭' },
        ],
      },
      {
        name: 'GM SANCTUM',
        emoji: '🛡️',
        staffOnly: true,
        channels: [
          { name: 'gm-planning', type: 'text', emoji: '🔮', private: true },
          { name: 'server-logs', type: 'text', emoji: '📋', private: true, pettoTag: 'logs' },
        ],
      },
    ],
  },
  {
    id: 'study',
    name: 'Study & Tech',
    tagline: 'Focused learning hub with Q&A forums, resources & Pomodoro voice rooms.',
    icon: 'ph:book-open-fill',
    accent: '#3b82f6',
    style: 'clean',
    roles: [
      { name: 'Lead Admin', color: '#3b82f6', hoist: true, level: 'admin' },
      { name: 'Mentor', color: '#10b981', hoist: true, level: 'mod' },
      { name: 'Contributor', color: '#f59e0b', hoist: true, level: 'vip' },
      { name: 'Student', color: '#94a3b8', hoist: false, level: 'member' },
    ],
    categories: [
      {
        name: 'START HERE',
        emoji: '📚',
        channels: [
          { name: 'welcome', type: 'text', emoji: '👋', pettoTag: 'welcome' },
          { name: 'guidelines', type: 'text', emoji: '📜', pettoTag: 'rules' },
          { name: 'resources', type: 'text', emoji: '🔗' },
        ],
      },
      {
        name: 'STUDY & CODE',
        emoji: '💻',
        channels: [
          { name: 'general', type: 'text', emoji: '💬' },
          { name: 'help-forum', type: 'forum', emoji: '❓', topic: 'Ask questions and get help.' },
          { name: 'showcase', type: 'text', emoji: '🚀', topic: 'Share your projects.' },
        ],
      },
      {
        name: 'FOCUS ROOMS',
        emoji: '⏱️',
        channels: [
          { name: 'Pomodoro 25/5', type: 'voice', emoji: '🍅' },
          { name: 'Silent Study', type: 'voice', emoji: '🔇' },
          { name: 'Group Discussion', type: 'voice', emoji: '🗣️' },
        ],
      },
      {
        name: 'MENTORS',
        emoji: '🛡️',
        staffOnly: true,
        channels: [
          { name: 'mentor-chat', type: 'text', emoji: '💼', private: true },
          { name: 'audit-logs', type: 'text', emoji: '📋', private: true, pettoTag: 'logs' },
        ],
      },
    ],
  },
];

export function formatCategoryName(name: string, emoji: string | undefined, style: NameStyleId): string {
  const clean = name.trim().slice(0, 60) || 'Category';
  const em = (emoji ?? '').trim();
  switch (style) {
    case 'minimal': return em ? `${em} ${clean}` : clean;
    case 'brackets': return em ? `〔${em}〕${clean}` : `〔${clean}〕`;
    case 'sparkle': return `✧ ── ${clean} ── ✧`;
    case 'tree': return em ? `┏ ${em} ${clean}` : `┏ ${clean}`;
    case 'dots': return `━━ ${clean} ━━`;
    default: return clean;
  }
}

export function formatChannelName(
  name: string,
  type: MakerChannelType,
  emoji: string | undefined,
  style: NameStyleId,
  index = 0,
  total = 1,
): string {
  const raw = name.trim().slice(0, 60) || 'channel';
  const base = type === 'voice' ? raw : raw.toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, '');
  const safe = base || 'channel';
  const em = (emoji ?? '').trim();
  if (style === 'clean') return safe;
  if (style === 'minimal') return em ? `${em}・${safe}` : safe;
  if (style === 'brackets') return em ? `「${em}」${safe}` : `「${safe}」`;
  if (style === 'sparkle') return `✦・${safe}`;
  if (style === 'dots') return em ? `・${em}・${safe}` : `・${safe}`;
  if (style === 'tree') {
    const branch = total <= 1 ? '╰' : index === 0 ? '╭' : index === total - 1 ? '╰' : '├';
    return `${branch}・${safe}`;
  }
  return safe;
}

export function hexToColorInt(hex: string): number {
  const clean = String(hex ?? '').replace('#', '').trim();
  const num = parseInt(clean, 16);
  return Number.isFinite(num) && num >= 0 && num <= 0xffffff ? num : 0x5865f2;
}

/** Discord permission bitfield strings for each role tier. */
export function rolePermissionsFor(level: MakerRoleLevel): string {
  switch (level) {
    case 'admin': return '8'; // Administrator
    case 'mod': return String((1n << 1n) | (1n << 2n) | (1n << 13n) | (1n << 22n) | (1n << 23n) | (1n << 24n) | (1n << 40n)); // Kick, Ban, Manage Messages, Mute/Deafen/Move, Moderate Members
    case 'vip': return String((1n << 10n) | (1n << 11n) | (1n << 14n) | (1n << 15n) | (1n << 18n) | (1n << 26n)); // View, Send, Embed, Attach, External Emoji, Change Nickname
    default: return '0'; // Inherits @everyone
  }
}

export function discordChannelTypeNum(type: MakerChannelType): number {
  switch (type) {
    case 'voice': return 2;
    case 'announcement': return 5;
    case 'forum': return 15;
    default: return 0;
  }
}

const VALID_STYLES = new Set<NameStyleId>(['minimal', 'brackets', 'sparkle', 'tree', 'dots', 'clean']);
const VALID_TYPES = new Set<MakerChannelType>(['text', 'voice', 'announcement', 'forum']);
const VALID_TAGS = new Set<MakerPettoTag>(['', 'welcome', 'rules', 'logs', 'honeypot', 'tickets']);
const VALID_LEVELS = new Set<MakerRoleLevel>(['admin', 'mod', 'vip', 'member', 'bot']);

/** Validates and clamps an incoming blueprint from the web form or JSON import so it can never abuse Discord API limits. */
export function sanitizeBlueprint(raw: unknown): MakerBlueprint | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const style: NameStyleId = VALID_STYLES.has(o.style as NameStyleId) ? (o.style as NameStyleId) : 'minimal';
  const mode: 'append' | 'replace' = o.mode === 'replace' ? 'replace' : 'append';
  const name = String(o.name ?? 'Custom Server').trim().slice(0, 60) || 'Custom Server';

  const rawRoles = Array.isArray(o.roles) ? o.roles.slice(0, 15) : [];
  const roles: MakerRole[] = rawRoles
    .map((r: any) => ({
      name: String(r?.name ?? '').trim().slice(0, 40),
      color: /^#[0-9a-fA-F]{6}$/.test(String(r?.color ?? '')) ? String(r.color) : '#5865f2',
      hoist: Boolean(r?.hoist),
      mentionable: Boolean(r?.mentionable),
      level: VALID_LEVELS.has(r?.level) ? (r.level as MakerRoleLevel) : 'member',
    }))
    .filter((r) => r.name.length > 0);

  const rawCats = Array.isArray(o.categories) ? o.categories.slice(0, 10) : [];
  let totalChannels = 0;
  const categories: MakerCategory[] = [];
  for (const c of rawCats as any[]) {
    const catName = String(c?.name ?? '').trim().slice(0, 50);
    if (!catName) continue;
    const rawChans = Array.isArray(c?.channels) ? c.channels : [];
    const channels: MakerChannel[] = [];
    for (const ch of rawChans) {
      if (totalChannels >= 35) break;
      const chName = String(ch?.name ?? '').trim().slice(0, 50);
      if (!chName) continue;
      channels.push({
        name: chName,
        type: VALID_TYPES.has(ch?.type) ? (ch.type as MakerChannelType) : 'text',
        emoji: String(ch?.emoji ?? '').trim().slice(0, 8),
        topic: String(ch?.topic ?? '').trim().slice(0, 200),
        private: Boolean(ch?.private),
        pettoTag: VALID_TAGS.has(ch?.pettoTag) ? (ch.pettoTag as MakerPettoTag) : '',
      });
      totalChannels += 1;
    }
    categories.push({
      name: catName,
      emoji: String(c?.emoji ?? '').trim().slice(0, 8),
      staffOnly: Boolean(c?.staffOnly),
      channels,
    });
  }

  if (!roles.length && !categories.length) return null;

  const ac = (o.autoConnect && typeof o.autoConnect === 'object' ? o.autoConnect : {}) as Record<string, unknown>;
  return {
    name,
    style,
    mode,
    roles,
    categories,
    autoConnect: {
      welcome: ac.welcome !== false,
      logging: ac.logging !== false,
      honeypot: Boolean(ac.honeypot),
      rulesMessage: ac.rulesMessage !== false,
    },
  };
}
