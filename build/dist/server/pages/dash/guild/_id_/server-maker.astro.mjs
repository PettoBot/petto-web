import { c as createAstro, a as createComponent, d as renderComponent, r as renderTemplate, b as addAttribute, m as maybeRenderHead } from '../../../../chunks/astro/server_Dl3UQKOP.mjs';
import 'kleur/colors';
import { $ as $$Icon } from '../../../../chunks/Icon_D004T5mX.mjs';
import { $ as $$DashGuildLayout } from '../../../../chunks/DashGuildLayout_Bh1LNNxn.mjs';
import { $ as $$DashSettingsKit } from '../../../../chunks/DashSettingsKit_Db8d1q7n.mjs';
import { $ as $$DashFormKit } from '../../../../chunks/DashFormKit_JtkMUkRA.mjs';
import { $ as $$ColorPicker } from '../../../../chunks/ColorPicker_X4Ih1hn5.mjs';
import { g as getDashLang, m as makeT } from '../../../../chunks/dash_deFZ8g-7.mjs';
/* empty css                                                 */
import { a as getGuildSession } from '../../../../chunks/dashAuth_BbS142Qi.mjs';
import { g as getEnv } from '../../../../chunks/env_WnBvzCjc.mjs';
import { j as getGuildInfo } from '../../../../chunks/discord_DDrB3WHS.mjs';
import { F as callPettoHoneypot } from '../../../../chunks/pettoBotApi_CXLrTMam.mjs';
export { renderers } from '../../../../renderers.mjs';

const NAME_STYLES = [
  { id: "minimal", label: "Minimal", sampleCat: "📌 INFO", sampleChan: "💬・general" },
  { id: "brackets", label: "Brackets", sampleCat: "〔📌〕INFO", sampleChan: "「💬」general" },
  { id: "sparkle", label: "Aesthetic", sampleCat: "✧ ── INFO ── ✧", sampleChan: "✦・general" },
  { id: "tree", label: "Tree", sampleCat: "┏ 📌 INFO", sampleChan: "╭・general" },
  { id: "dots", label: "Divider", sampleCat: "━━ INFO ━━", sampleChan: "・💬・general" },
  { id: "clean", label: "Clean", sampleCat: "INFO", sampleChan: "general" }
];
const SERVER_TEMPLATES = [
  {
    id: "community",
    name: "Community Hub",
    tagline: "Balanced social server with welcome, media, voice lounge & staff area.",
    icon: "ph:users-three-fill",
    accent: "#8b5cf6",
    style: "minimal",
    roles: [
      { name: "Admin", color: "#ef4444", hoist: true, level: "admin" },
      { name: "Moderator", color: "#8b5cf6", hoist: true, level: "mod" },
      { name: "Booster", color: "#ec4899", hoist: true, level: "vip" },
      { name: "VIP", color: "#f59e0b", hoist: true, level: "vip" },
      { name: "Member", color: "#3b82f6", hoist: false, level: "member" }
    ],
    categories: [
      {
        name: "INFORMATION",
        emoji: "📌",
        channels: [
          { name: "welcome", type: "text", emoji: "👋", topic: "New members arrive here.", pettoTag: "welcome" },
          { name: "rules", type: "text", emoji: "📜", topic: "Server rules & guidelines.", pettoTag: "rules" },
          { name: "announcements", type: "announcement", emoji: "📢", topic: "Official news and updates." },
          { name: "roles", type: "text", emoji: "🎭", topic: "Pick your self-roles here." }
        ]
      },
      {
        name: "COMMUNITY",
        emoji: "💬",
        channels: [
          { name: "general", type: "text", emoji: "💬", topic: "Main chat for everyone." },
          { name: "media", type: "text", emoji: "🖼️", topic: "Share photos, memes and clips." },
          { name: "commands", type: "text", emoji: "🤖", topic: "Bot commands and games." },
          { name: "suggestions", type: "forum", emoji: "💡", topic: "Ideas to improve the server." }
        ]
      },
      {
        name: "VOICE LOUNGE",
        emoji: "🔊",
        channels: [
          { name: "Lounge 1", type: "voice", emoji: "🎧" },
          { name: "Lounge 2", type: "voice", emoji: "🎵" },
          { name: "AFK", type: "voice", emoji: "💤" }
        ]
      },
      {
        name: "STAFF & SECURITY",
        emoji: "🛡️",
        staffOnly: true,
        channels: [
          { name: "staff-chat", type: "text", emoji: "💼", private: true, topic: "Private staff discussion." },
          { name: "audit-logs", type: "text", emoji: "📋", private: true, topic: "Petto moderation & server logs.", pettoTag: "logs" },
          { name: "do-not-type", type: "text", emoji: "🍯", topic: "Anti-spam honeypot bait channel.", pettoTag: "honeypot" }
        ]
      }
    ]
  },
  {
    id: "gaming",
    name: "Gaming & Esports",
    tagline: "Squads, LFG, tournament news, game voice channels & scrims.",
    icon: "ph:game-controller-fill",
    accent: "#22c55e",
    style: "brackets",
    roles: [
      { name: "Founder", color: "#f43f5e", hoist: true, level: "admin" },
      { name: "Staff", color: "#22c55e", hoist: true, level: "mod" },
      { name: "Team Captain", color: "#eab308", hoist: true, level: "vip" },
      { name: "Pro Player", color: "#06b6d4", hoist: true, level: "vip" },
      { name: "Gamer", color: "#6366f1", hoist: false, level: "member" }
    ],
    categories: [
      {
        name: "HEADQUARTERS",
        emoji: "🏆",
        channels: [
          { name: "welcome", type: "text", emoji: "👋", pettoTag: "welcome" },
          { name: "rules", type: "text", emoji: "📜", pettoTag: "rules" },
          { name: "tournaments", type: "announcement", emoji: "🎮", topic: "Matches, brackets and news." }
        ]
      },
      {
        name: "GAMING CHAT",
        emoji: "🕹️",
        channels: [
          { name: "general", type: "text", emoji: "💬" },
          { name: "looking-for-group", type: "text", emoji: "🔎", topic: "Find teammates to queue with." },
          { name: "clips-highlights", type: "text", emoji: "🎬", topic: "Post your best plays." },
          { name: "loadouts-guides", type: "forum", emoji: "📚" }
        ]
      },
      {
        name: "SQUAD VOICE",
        emoji: "🎙️",
        channels: [
          { name: "Duo 1", type: "voice", emoji: "🎧" },
          { name: "Squad Alpha", type: "voice", emoji: "⚔️" },
          { name: "Squad Bravo", type: "voice", emoji: "🔥" },
          { name: "Scrim Room", type: "voice", emoji: "🏆" }
        ]
      },
      {
        name: "MODERATION",
        emoji: "🛡️",
        staffOnly: true,
        channels: [
          { name: "staff-hq", type: "text", emoji: "💼", private: true },
          { name: "mod-logs", type: "text", emoji: "📋", private: true, pettoTag: "logs" },
          { name: "spam-trap", type: "text", emoji: "🍯", pettoTag: "honeypot" }
        ]
      }
    ]
  },
  {
    id: "store",
    name: "Shop & Support",
    tagline: "Clean storefront with catalog, vouches, ticket support & FAQ.",
    icon: "ph:storefront-fill",
    accent: "#06b6d4",
    style: "sparkle",
    roles: [
      { name: "Owner", color: "#f59e0b", hoist: true, level: "admin" },
      { name: "Support Team", color: "#06b6d4", hoist: true, level: "mod" },
      { name: "Verified Client", color: "#10b981", hoist: true, level: "vip" },
      { name: "Customer", color: "#64748b", hoist: false, level: "member" }
    ],
    categories: [
      {
        name: "STOREFRONT",
        emoji: "🛍️",
        channels: [
          { name: "welcome", type: "text", emoji: "✨", pettoTag: "welcome" },
          { name: "terms-of-service", type: "text", emoji: "📜", pettoTag: "rules" },
          { name: "catalog", type: "text", emoji: "💎", topic: "Products, pricing and bundles." },
          { name: "vouches", type: "text", emoji: "⭐", topic: "Verified customer reviews." }
        ]
      },
      {
        name: "SUPPORT",
        emoji: "🎫",
        channels: [
          { name: "open-ticket", type: "text", emoji: "📩", topic: "Open a support or purchase ticket.", pettoTag: "tickets" },
          { name: "faq", type: "text", emoji: "❓", topic: "Frequently asked questions." },
          { name: "status", type: "announcement", emoji: "🟢", topic: "Service & stock updates." }
        ]
      },
      {
        name: "LOUNGE",
        emoji: "💬",
        channels: [
          { name: "general", type: "text", emoji: "💬" },
          { name: "giveaways", type: "text", emoji: "🎁" }
        ]
      },
      {
        name: "STAFF ONLY",
        emoji: "🔒",
        staffOnly: true,
        channels: [
          { name: "team-chat", type: "text", emoji: "💼", private: true },
          { name: "store-logs", type: "text", emoji: "📋", private: true, pettoTag: "logs" },
          { name: "bot-trap", type: "text", emoji: "🍯", pettoTag: "honeypot" }
        ]
      }
    ]
  },
  {
    id: "creator",
    name: "Creator & Streamer",
    tagline: "Built for Twitch, YouTube & TikTok communities with live alerts & fan art.",
    icon: "ph:broadcast-fill",
    accent: "#ec4899",
    style: "tree",
    roles: [
      { name: "Creator", color: "#ec4899", hoist: true, level: "admin" },
      { name: "Channel Mod", color: "#22c55e", hoist: true, level: "mod" },
      { name: "Subscriber", color: "#a855f7", hoist: true, level: "vip" },
      { name: "VIP", color: "#f59e0b", hoist: true, level: "vip" },
      { name: "Viewer", color: "#94a3b8", hoist: false, level: "member" }
    ],
    categories: [
      {
        name: "LIVE & NEWS",
        emoji: "📡",
        channels: [
          { name: "welcome", type: "text", emoji: "👋", pettoTag: "welcome" },
          { name: "rules", type: "text", emoji: "📜", pettoTag: "rules" },
          { name: "live-alerts", type: "announcement", emoji: "🔴", topic: "Stream & video notifications." },
          { name: "schedule", type: "text", emoji: "📅" }
        ]
      },
      {
        name: "COMMUNITY",
        emoji: "💜",
        channels: [
          { name: "general", type: "text", emoji: "💬" },
          { name: "fan-art", type: "text", emoji: "🎨" },
          { name: "clips-memes", type: "text", emoji: "🎬" },
          { name: "stream-ideas", type: "forum", emoji: "💡" }
        ]
      },
      {
        name: "STAGE & VOICE",
        emoji: "🎤",
        channels: [
          { name: "Stream Waiting Room", type: "voice", emoji: "⏳" },
          { name: "Community Hangout", type: "voice", emoji: "🎧" }
        ]
      },
      {
        name: "MOD DECK",
        emoji: "🛡️",
        staffOnly: true,
        channels: [
          { name: "mods-chat", type: "text", emoji: "💼", private: true },
          { name: "mod-logs", type: "text", emoji: "📋", private: true, pettoTag: "logs" }
        ]
      }
    ]
  },
  {
    id: "roleplay",
    name: "Roleplay World",
    tagline: "Lore, character sheets, OOC chat, immersive RP zones & game masters.",
    icon: "ph:mask-happy-fill",
    accent: "#a855f7",
    style: "dots",
    roles: [
      { name: "Game Master", color: "#a855f7", hoist: true, level: "admin" },
      { name: "Lore Keeper", color: "#3b82f6", hoist: true, level: "mod" },
      { name: "Verified Character", color: "#10b981", hoist: true, level: "vip" },
      { name: "Traveler", color: "#94a3b8", hoist: false, level: "member" }
    ],
    categories: [
      {
        name: "CODEX & LORE",
        emoji: "📖",
        channels: [
          { name: "welcome", type: "text", emoji: "🌙", pettoTag: "welcome" },
          { name: "rp-rules", type: "text", emoji: "📜", pettoTag: "rules" },
          { name: "world-lore", type: "text", emoji: "🗺️" },
          { name: "character-sheets", type: "forum", emoji: "🪪", topic: "Submit your character profiles." }
        ]
      },
      {
        name: "OUT OF CHARACTER",
        emoji: "💬",
        channels: [
          { name: "ooc-chat", type: "text", emoji: "☕" },
          { name: "rp-requests", type: "text", emoji: "✉️" }
        ]
      },
      {
        name: "WORLD ZONES",
        emoji: "🏰",
        channels: [
          { name: "central-plaza", type: "text", emoji: "⛲" },
          { name: "tavern", type: "text", emoji: "🍺" },
          { name: "whispering-woods", type: "text", emoji: "🌲" },
          { name: "RP Voice", type: "voice", emoji: "🎭" }
        ]
      },
      {
        name: "GM SANCTUM",
        emoji: "🛡️",
        staffOnly: true,
        channels: [
          { name: "gm-planning", type: "text", emoji: "🔮", private: true },
          { name: "server-logs", type: "text", emoji: "📋", private: true, pettoTag: "logs" }
        ]
      }
    ]
  },
  {
    id: "study",
    name: "Study & Tech",
    tagline: "Focused learning hub with Q&A forums, resources & Pomodoro voice rooms.",
    icon: "ph:book-open-fill",
    accent: "#3b82f6",
    style: "clean",
    roles: [
      { name: "Lead Admin", color: "#3b82f6", hoist: true, level: "admin" },
      { name: "Mentor", color: "#10b981", hoist: true, level: "mod" },
      { name: "Contributor", color: "#f59e0b", hoist: true, level: "vip" },
      { name: "Student", color: "#94a3b8", hoist: false, level: "member" }
    ],
    categories: [
      {
        name: "START HERE",
        emoji: "📚",
        channels: [
          { name: "welcome", type: "text", emoji: "👋", pettoTag: "welcome" },
          { name: "guidelines", type: "text", emoji: "📜", pettoTag: "rules" },
          { name: "resources", type: "text", emoji: "🔗" }
        ]
      },
      {
        name: "STUDY & CODE",
        emoji: "💻",
        channels: [
          { name: "general", type: "text", emoji: "💬" },
          { name: "help-forum", type: "forum", emoji: "❓", topic: "Ask questions and get help." },
          { name: "showcase", type: "text", emoji: "🚀", topic: "Share your projects." }
        ]
      },
      {
        name: "FOCUS ROOMS",
        emoji: "⏱️",
        channels: [
          { name: "Pomodoro 25/5", type: "voice", emoji: "🍅" },
          { name: "Silent Study", type: "voice", emoji: "🔇" },
          { name: "Group Discussion", type: "voice", emoji: "🗣️" }
        ]
      },
      {
        name: "MENTORS",
        emoji: "🛡️",
        staffOnly: true,
        channels: [
          { name: "mentor-chat", type: "text", emoji: "💼", private: true },
          { name: "audit-logs", type: "text", emoji: "📋", private: true, pettoTag: "logs" }
        ]
      }
    ]
  }
];
function formatCategoryName(name, emoji, style) {
  const clean = name.trim().slice(0, 60) || "Category";
  const em = (emoji ?? "").trim();
  switch (style) {
    case "minimal":
      return em ? `${em} ${clean}` : clean;
    case "brackets":
      return em ? `〔${em}〕${clean}` : `〔${clean}〕`;
    case "sparkle":
      return `✧ ── ${clean} ── ✧`;
    case "tree":
      return em ? `┏ ${em} ${clean}` : `┏ ${clean}`;
    case "dots":
      return `━━ ${clean} ━━`;
    default:
      return clean;
  }
}
function formatChannelName(name, type, emoji, style, index = 0, total = 1) {
  const raw = name.trim().slice(0, 60) || "channel";
  const base = type === "voice" ? raw : raw.toLowerCase().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}_-]/gu, "");
  const safe = base || "channel";
  const em = (emoji ?? "").trim();
  if (style === "clean") return safe;
  if (style === "minimal") return em ? `${em}・${safe}` : safe;
  if (style === "brackets") return em ? `「${em}」${safe}` : `「${safe}」`;
  if (style === "sparkle") return `✦・${safe}`;
  if (style === "dots") return em ? `・${em}・${safe}` : `・${safe}`;
  if (style === "tree") {
    const branch = total <= 1 ? "╰" : index === 0 ? "╭" : index === total - 1 ? "╰" : "├";
    return `${branch}・${safe}`;
  }
  return safe;
}
function hexToColorInt(hex) {
  const clean = String(hex ?? "").replace("#", "").trim();
  const num = parseInt(clean, 16);
  return Number.isFinite(num) && num >= 0 && num <= 16777215 ? num : 5793266;
}
function rolePermissionsFor(level) {
  switch (level) {
    case "admin":
      return "8";
    case "mod":
      return String(1n << 1n | 1n << 2n | 1n << 13n | 1n << 22n | 1n << 23n | 1n << 24n | 1n << 40n);
    case "vip":
      return String(1n << 10n | 1n << 11n | 1n << 14n | 1n << 15n | 1n << 18n | 1n << 26n);
    default:
      return "0";
  }
}
function discordChannelTypeNum(type) {
  switch (type) {
    case "voice":
      return 2;
    case "announcement":
      return 5;
    case "forum":
      return 15;
    default:
      return 0;
  }
}
const VALID_STYLES = /* @__PURE__ */ new Set(["minimal", "brackets", "sparkle", "tree", "dots", "clean"]);
const VALID_TYPES = /* @__PURE__ */ new Set(["text", "voice", "announcement", "forum"]);
const VALID_TAGS = /* @__PURE__ */ new Set(["", "welcome", "rules", "logs", "honeypot", "tickets"]);
const VALID_LEVELS = /* @__PURE__ */ new Set(["admin", "mod", "vip", "member", "bot"]);
function sanitizeBlueprint(raw) {
  if (!raw || typeof raw !== "object") return null;
  const o = raw;
  const style = VALID_STYLES.has(o.style) ? o.style : "minimal";
  const mode = o.mode === "replace" ? "replace" : "append";
  const name = String(o.name ?? "Custom Server").trim().slice(0, 60) || "Custom Server";
  const rawRoles = Array.isArray(o.roles) ? o.roles.slice(0, 15) : [];
  const roles = rawRoles.map((r) => ({
    name: String(r?.name ?? "").trim().slice(0, 40),
    color: /^#[0-9a-fA-F]{6}$/.test(String(r?.color ?? "")) ? String(r.color) : "#5865f2",
    hoist: Boolean(r?.hoist),
    mentionable: Boolean(r?.mentionable),
    level: VALID_LEVELS.has(r?.level) ? r.level : "member"
  })).filter((r) => r.name.length > 0);
  const rawCats = Array.isArray(o.categories) ? o.categories.slice(0, 10) : [];
  let totalChannels = 0;
  const categories = [];
  for (const c of rawCats) {
    const catName = String(c?.name ?? "").trim().slice(0, 50);
    if (!catName) continue;
    const rawChans = Array.isArray(c?.channels) ? c.channels : [];
    const channels = [];
    for (const ch of rawChans) {
      if (totalChannels >= 35) break;
      const chName = String(ch?.name ?? "").trim().slice(0, 50);
      if (!chName) continue;
      channels.push({
        name: chName,
        type: VALID_TYPES.has(ch?.type) ? ch.type : "text",
        emoji: String(ch?.emoji ?? "").trim().slice(0, 8),
        topic: String(ch?.topic ?? "").trim().slice(0, 200),
        private: Boolean(ch?.private),
        pettoTag: VALID_TAGS.has(ch?.pettoTag) ? ch.pettoTag : ""
      });
      totalChannels += 1;
    }
    categories.push({
      name: catName,
      emoji: String(c?.emoji ?? "").trim().slice(0, 8),
      staffOnly: Boolean(c?.staffOnly),
      channels
    });
  }
  if (!roles.length && !categories.length) return null;
  const ac = o.autoConnect && typeof o.autoConnect === "object" ? o.autoConnect : {};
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
      rulesMessage: ac.rulesMessage !== false
    }
  };
}

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(raw || cooked.slice()) }));
var _a;
const $$Astro$1 = createAstro("https://petto.sbs");
const $$DashServerMaker = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$DashServerMaker;
  const dashLang = getDashLang(Astro2);
  const dt = makeT(dashLang);
  const { user, guildId, guildName, guildIcon, buildResult } = Astro2.props;
  const templatesJson = JSON.stringify(SERVER_TEMPLATES);
  const i18nJson = JSON.stringify({
    categoryName: dt("Category name"),
    channelName: dt("Channel name"),
    roleName: dt("Role name"),
    staffOnly: dt("Staff only"),
    privateCh: dt("Private"),
    hoist: dt("Hoist"),
    addChannel: dt("Add channel"),
    none: dt("No link"),
    welcome: dt("Welcome"),
    rules: dt("Rules"),
    logs: dt("Logs"),
    honeypot: dt("Honeypot"),
    tickets: dt("Tickets"),
    text: dt("Text"),
    voice: dt("Voice"),
    announcement: dt("Announcement"),
    forum: dt("Forum"),
    admin: dt("Admin"),
    mod: dt("Mod"),
    vip: dt("VIP"),
    member: dt("Member"),
    exported: dt("Blueprint JSON exported."),
    imported: dt("Blueprint imported! Review it in the preview and click Build."),
    badJson: dt("Invalid JSON file. Use a Server Maker blueprint JSON."),
    building: dt("Building server in Discord...")
  });
  return renderTemplate`${renderComponent($$result, "DashGuildLayout", $$DashGuildLayout, { "guildId": guildId, "guildName": guildName, "guildIcon": guildIcon, "user": user, "active": "server-maker", "pageTitle": "Server Maker", "data-astro-cid-r3bmsrp5": true }, { "default": ($$result2) => renderTemplate(_a || (_a = __template([" ", " ", " ", '<div class="sm" data-sm-root', "", ' data-astro-cid-r3bmsrp5> <header class="sm-head" data-astro-cid-r3bmsrp5> <div class="sm-head-copy" data-astro-cid-r3bmsrp5> <div class="sm-title-row" data-astro-cid-r3bmsrp5> <h1 data-astro-cid-r3bmsrp5>', '</h1> <span class="sm-badge-new" data-astro-cid-r3bmsrp5>', 'Beta</span> </div> <p class="sm-sub" data-astro-cid-r3bmsrp5>', '</p> </div> <div class="sm-head-actions" data-astro-cid-r3bmsrp5> <button type="button" class="sm-btn-ghost" data-sm-export data-astro-cid-r3bmsrp5> ', " ", ' </button> <label class="sm-btn-ghost sm-import-label" data-astro-cid-r3bmsrp5> ', " ", ' <input type="file" accept="application/json,.json" hidden data-sm-import data-astro-cid-r3bmsrp5> </label> </div> </header> <div class="sm-toast" hidden data-sm-toast data-astro-cid-r3bmsrp5></div> ', ' <section class="sx-panel sm-templates-panel" data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> <span class="sx-tag" data-astro-cid-r3bmsrp5>', '</span> </div> <div class="sm-tpl-grid" data-astro-cid-r3bmsrp5> ', ' </div> </section> <div class="sm-workspace" data-astro-cid-r3bmsrp5> <div class="sm-editor-col" data-astro-cid-r3bmsrp5> <section class="sx-panel sm-block" data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:#ec4899" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> </div> <div class="sm-styles-grid" data-astro-cid-r3bmsrp5> ', ' </div> </section> <section class="sx-panel sm-block" data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:var(--blue)" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> <button type="button" class="sm-btn-add" data-sm-add-cat data-astro-cid-r3bmsrp5> ', " ", ' </button> </div> <div class="sm-cat-list" data-sm-cat-list data-astro-cid-r3bmsrp5></div> </section> <section class="sx-panel sm-block" data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:#eab308" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> <button type="button" class="sm-btn-add" data-sm-add-role data-astro-cid-r3bmsrp5> ', " ", ' </button> </div> <div class="sm-role-list" data-sm-role-list data-astro-cid-r3bmsrp5></div> <template data-sm-cp-tpl data-astro-cid-r3bmsrp5> ', ' </template> </section> <form method="POST" class="sx-panel sm-block sm-build-panel" data-sm-form data-discard-sync data-astro-cid-r3bmsrp5> <input type="hidden" name="blueprint" value="" data-sm-payload data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:var(--green)" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> </div> <div class="sm-modes" role="radiogroup" data-astro-cid-r3bmsrp5> <label class="sm-mode-card" data-astro-cid-r3bmsrp5> <input type="radio" name="sm_mode_ui" value="append" checked data-sm-mode data-astro-cid-r3bmsrp5> <div data-astro-cid-r3bmsrp5> <b data-astro-cid-r3bmsrp5>', "</b> <p data-astro-cid-r3bmsrp5>", '</p> </div> </label> <label class="sm-mode-card is-danger" data-astro-cid-r3bmsrp5> <input type="radio" name="sm_mode_ui" value="replace" data-sm-mode data-astro-cid-r3bmsrp5> <div data-astro-cid-r3bmsrp5> <b data-astro-cid-r3bmsrp5>', "</b> <p data-astro-cid-r3bmsrp5>", '</p> </div> </label> </div> <label class="sm-danger-confirm" hidden data-sm-confirm-wrap data-astro-cid-r3bmsrp5> <input type="checkbox" name="confirm_replace" value="yes" data-sm-confirm data-astro-cid-r3bmsrp5> <span data-astro-cid-r3bmsrp5>', '</span> </label> <div class="sm-autoconnect" data-astro-cid-r3bmsrp5> <label class="sm-check" data-astro-cid-r3bmsrp5><input type="checkbox" checked data-sm-ac="welcome" data-astro-cid-r3bmsrp5><span data-astro-cid-r3bmsrp5>', '</span></label> <label class="sm-check" data-astro-cid-r3bmsrp5><input type="checkbox" checked data-sm-ac="logging" data-astro-cid-r3bmsrp5><span data-astro-cid-r3bmsrp5>', '</span></label> <label class="sm-check" data-astro-cid-r3bmsrp5><input type="checkbox" data-sm-ac="honeypot" data-astro-cid-r3bmsrp5><span data-astro-cid-r3bmsrp5>', '</span></label> <label class="sm-check" data-astro-cid-r3bmsrp5><input type="checkbox" checked data-sm-ac="rulesMessage" data-astro-cid-r3bmsrp5><span data-astro-cid-r3bmsrp5>', '</span></label> </div> <div class="sm-submit-row" data-astro-cid-r3bmsrp5> <button type="submit" class="sm-btn-build" data-sm-submit data-astro-cid-r3bmsrp5> ', " <span data-sm-submit-text data-astro-cid-r3bmsrp5>", '</span> </button> </div> </form> </div> <aside class="sm-preview-col" data-astro-cid-r3bmsrp5> <div class="sm-discord" data-astro-cid-r3bmsrp5> <div class="sm-dc-header" data-astro-cid-r3bmsrp5> <img class="sm-dc-icon"', ' alt="" width="26" height="26" data-astro-cid-r3bmsrp5> <b class="sm-dc-name" data-astro-cid-r3bmsrp5>', '</b> <span class="sm-dc-live" data-astro-cid-r3bmsrp5>', '</span> </div> <div class="sm-dc-body" data-sm-preview-channels data-astro-cid-r3bmsrp5></div> <div class="sm-dc-roles" data-astro-cid-r3bmsrp5> <span class="sm-dc-roles-title" data-astro-cid-r3bmsrp5>', `</span> <div class="sm-dc-role-pills" data-sm-preview-roles data-astro-cid-r3bmsrp5></div> </div> <div class="sm-dc-foot" data-sm-preview-counts data-astro-cid-r3bmsrp5></div> </div> </aside> </div> </div> <script>
    (function initServerMaker() {
      var root = document.querySelector('[data-sm-root]:not([data-bound])');
      if (!root) return;
      root.setAttribute('data-bound', '1');

      var templates = [];
      var L = {};
      try { templates = JSON.parse(root.getAttribute('data-templates') || '[]'); } catch (e) {}
      try { L = JSON.parse(root.getAttribute('data-i18n') || '{}'); } catch (e) {}

      var clone = function (v) { return JSON.parse(JSON.stringify(v)); };
      var first = templates[0] || { name: 'Custom', style: 'minimal', roles: [], categories: [] };
      var state = {
        name: first.name,
        style: first.style || 'minimal',
        mode: 'append',
        roles: clone(first.roles || []),
        categories: clone(first.categories || []),
        autoConnect: { welcome: true, logging: true, honeypot: false, rulesMessage: true },
      };

      var catList = root.querySelector('[data-sm-cat-list]');
      var roleList = root.querySelector('[data-sm-role-list]');
      var prevCh = root.querySelector('[data-sm-preview-channels]');
      var prevRoles = root.querySelector('[data-sm-preview-roles]');
      var prevCounts = root.querySelector('[data-sm-preview-counts]');
      var payloadInput = root.querySelector('[data-sm-payload]');
      var toast = root.querySelector('[data-sm-toast]');
      var confirmWrap = root.querySelector('[data-sm-confirm-wrap]');
      var confirmBox = root.querySelector('[data-sm-confirm]');

      var showToast = function (msg, isErr) {
        if (!toast) return;
        toast.textContent = msg;
        toast.className = 'sm-toast ' + (isErr ? 'is-err' : 'is-ok');
        toast.hidden = false;
        clearTimeout(toast._t);
        toast._t = setTimeout(function () { toast.hidden = true; }, 4000);
      };

      var formatCat = function (name, emoji, style) {
        var clean = String(name || 'Category').trim();
        var em = String(emoji || '').trim();
        if (style === 'minimal') return em ? em + ' ' + clean : clean;
        if (style === 'brackets') return em ? '\u3014' + em + '\u3015' + clean : '\u3014' + clean + '\u3015';
        if (style === 'sparkle') return '\u2727 \u2500\u2500 ' + clean + ' \u2500\u2500 \u2727';
        if (style === 'tree') return em ? '\u250F ' + em + ' ' + clean : '\u250F ' + clean;
        if (style === 'dots') return '\u2501\u2501 ' + clean + ' \u2501\u2501';
        return clean;
      };

      var formatCh = function (name, type, emoji, style, idx, total) {
        var raw = String(name || 'channel').trim();
        var safe = type === 'voice' ? raw : raw.toLowerCase().replace(/\\s+/g, '-');
        var em = String(emoji || '').trim();
        if (style === 'clean') return safe;
        if (style === 'minimal') return em ? em + '\u30FB' + safe : safe;
        if (style === 'brackets') return em ? '\u300C' + em + '\u300D' + safe : '\u300C' + safe + '\u300D';
        if (style === 'sparkle') return '\u2726\u30FB' + safe;
        if (style === 'dots') return em ? '\u30FB' + em + '\u30FB' + safe : '\u30FB' + safe;
        if (style === 'tree') {
          var b = total <= 1 ? '\u2570' : idx === 0 ? '\u256D' : idx === total - 1 ? '\u2570' : '\u251C';
          return b + '\u30FB' + safe;
        }
        return safe;
      };

      var DC_SVG = {
        chevron: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"/></svg>',
        text: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.88657 21C5.57547 21 5.3399 20.7189 5.39427 20.4126L6.00001 17H2.59511C2.28449 17 2.04905 16.7198 2.10259 16.4138L2.27759 15.4138C2.31946 15.1746 2.52722 15 2.77011 15H6.35001L7.41001 9H4.00511C3.69449 9 3.45905 8.71977 3.51259 8.41381L3.68759 7.41381C3.72946 7.17456 3.93722 7 4.18011 7H7.76001L8.39677 3.41262C8.43914 3.17391 8.64664 3 8.88907 3H9.87344C10.1845 3 10.4201 3.28107 10.3657 3.58738L9.76001 7H15.76L16.3968 3.41262C16.4391 3.17391 16.6466 3 16.8891 3H17.8734C18.1845 3 18.4201 3.28107 18.3657 3.58738L17.76 7H21.1649C21.4755 7 21.711 7.28023 21.6574 7.58619L21.4824 8.58619C21.4406 8.82544 21.2328 9 20.9899 9H17.41L16.35 15H19.7549C20.0655 15 20.301 15.2802 20.2474 15.5862L20.0724 16.5862C20.0306 16.8254 19.8228 17 19.5799 17H16L15.3632 20.5874C15.3209 20.8261 15.1134 21 14.8709 21H13.8866C13.5755 21 13.3399 20.7189 13.3943 20.4126L14 17H8.00001L7.36325 20.5874C7.32088 20.8261 7.11337 21 6.87094 21H5.88657ZM9.41045 9L8.35045 15H14.3504L15.4104 9H9.41045Z"/></svg>',
        voice: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a1 1 0 0 0-1-1h-.06a1 1 0 0 0-.74.32L5.92 7H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2.92l4.28 4.68a1 1 0 0 0 .74.32H11a1 1 0 0 0 1-1V3ZM15.1 20.75c-.58.14-1.1-.33-1.1-.92v-.03c0-.5.37-.92.85-1.05a7 7 0 0 0 0-13.5A1.11 1.11 0 0 1 14 4.2v-.03c0-.6.52-1.06 1.1-.92a9 9 0 0 1 0 17.5Z"/><path d="M15.16 16.51c-.57.28-1.16-.2-1.16-.83v-.14c0-.43.28-.8.63-1.02a3 3 0 0 0 0-5.04c-.35-.23-.63-.6-.63-1.02v-.14c0-.63.59-1.1 1.16-.83a5 5 0 0 1 0 9.02Z"/></svg>',
        announcement: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.55 3.18A1.5 1.5 0 0 1 21 4.67v14.66a1.5 1.5 0 0 1-1.94 1.43l-11.5-3.57A1 1 0 0 1 6.86 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.86a1 1 0 0 1 .7-.19l11.5-3.57c.16-.05.33-.07.49-.06ZM5 17h3v3.5a1.5 1.5 0 0 1-3 0V17Z"/></svg>',
        forum: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.91 12.98a5.45 5.45 0 0 1 2.18 6.2c-.1.33-.09.68.1.96l.83 1.32a1 1 0 0 1-.84 1.54h-5.5A5.6 5.6 0 0 1 10 17.5a5.6 5.6 0 0 1 5.68-5.5c1.2 0 2.32.36 3.23.98Z"/><path d="M19.24 10.86c.32.16.72-.02.74-.38L20 10c0-4.42-4.03-8-9-8s-9 3.58-9 8c0 1.5.47 2.91 1.28 4.11.14.21.12.49-.06.67l-1.51 1.51A1 1 0 0 0 2.4 18h5.1a.5.5 0 0 0 .49-.5c0-4.2 3.5-7.5 7.68-7.5 1.28 0 2.5.3 3.57.86Z"/></svg>',
        lock: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 11V7a5 5 0 0 0-10 0v4H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1Zm-8-4a3 3 0 1 1 6 0v4H9V7Z"/></svg>',
      };
      var chGlyph = function (type) {
        return DC_SVG[type] || DC_SVG.text;
      };

      var esc = function (s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      };

      var renderPreview = function () {
        var totalCh = 0;
        var html = '';
        state.categories.forEach(function (cat) {
          html += '<div class="sm-dc-cat">';
          html += '<div class="sm-dc-cat-head"><span class="sm-dc-cat-title">' + DC_SVG.chevron + '<span>' + esc(formatCat(cat.name, cat.emoji, state.style)) + '</span></span>' + (cat.staffOnly ? '<span class="sm-dc-lock">' + DC_SVG.lock + '</span>' : '') + '</div>';
          var chs = cat.channels || [];
          chs.forEach(function (ch, idx) {
            totalCh++;
            var tagBadge = ch.pettoTag ? '<span class="sm-dc-tag">' + esc(L[ch.pettoTag] || ch.pettoTag) + '</span>' : '';
            var lock = (ch.private || cat.staffOnly) ? '<span class="sm-dc-lock">' + DC_SVG.lock + '</span>' : '';
            html += '<div class="sm-dc-ch"><span class="sm-dc-glyph">' + chGlyph(ch.type) + '</span><span class="sm-dc-ch-name">' + esc(formatCh(ch.name, ch.type, ch.emoji, state.style, idx, chs.length)) + '</span>' + lock + tagBadge + '</div>';
          });
          html += '</div>';
        });
        if (prevCh) prevCh.innerHTML = html;

        if (prevRoles) {
          prevRoles.innerHTML = state.roles.map(function (r) {
            return '<span class="sm-dc-role"><i style="background:' + esc(r.color) + '"></i>' + esc(r.name) + '</span>';
          }).join('');
        }
        if (prevCounts) {
          prevCounts.textContent = state.categories.length + ' categories \xB7 ' + totalCh + ' channels \xB7 ' + state.roles.length + ' roles';
        }
        if (payloadInput) payloadInput.value = JSON.stringify(state);
      };

      var renderEditor = function () {
        if (catList) {
          catList.innerHTML = state.categories.map(function (cat, ci) {
            var chRows = (cat.channels || []).map(function (ch, chi) {
              return '<div class="sm-ch-row">' +
                '<input type="text" class="sm-in-em" value="' + esc(ch.emoji || '') + '" placeholder="\u{1F4AC}" maxlength="6" data-ch-emoji="' + ci + ':' + chi + '" />' +
                '<input type="text" class="sm-in-name" value="' + esc(ch.name) + '" placeholder="' + esc(L.channelName) + '" data-ch-name="' + ci + ':' + chi + '" />' +
                '<select class="sm-in-sel" data-ch-type="' + ci + ':' + chi + '">' +
                  '<option value="text"' + (ch.type === 'text' ? ' selected' : '') + '>' + esc(L.text) + '</option>' +
                  '<option value="voice"' + (ch.type === 'voice' ? ' selected' : '') + '>' + esc(L.voice) + '</option>' +
                  '<option value="announcement"' + (ch.type === 'announcement' ? ' selected' : '') + '>' + esc(L.announcement) + '</option>' +
                  '<option value="forum"' + (ch.type === 'forum' ? ' selected' : '') + '>' + esc(L.forum) + '</option>' +
                '</select>' +
                '<select class="sm-in-sel" data-ch-tag="' + ci + ':' + chi + '">' +
                  '<option value=""' + (!ch.pettoTag ? ' selected' : '') + '>' + esc(L.none) + '</option>' +
                  '<option value="welcome"' + (ch.pettoTag === 'welcome' ? ' selected' : '') + '>' + esc(L.welcome) + '</option>' +
                  '<option value="rules"' + (ch.pettoTag === 'rules' ? ' selected' : '') + '>' + esc(L.rules) + '</option>' +
                  '<option value="logs"' + (ch.pettoTag === 'logs' ? ' selected' : '') + '>' + esc(L.logs) + '</option>' +
                  '<option value="honeypot"' + (ch.pettoTag === 'honeypot' ? ' selected' : '') + '>' + esc(L.honeypot) + '</option>' +
                  '<option value="tickets"' + (ch.pettoTag === 'tickets' ? ' selected' : '') + '>' + esc(L.tickets) + '</option>' +
                '</select>' +
                '<label class="sm-mini-chk" title="' + esc(L.privateCh) + '"><input type="checkbox"' + (ch.private ? ' checked' : '') + ' data-ch-priv="' + ci + ':' + chi + '" />\u{1F512}</label>' +
                '<button type="button" class="sm-icon-del" data-del-ch="' + ci + ':' + chi + '" aria-label="Delete">\xD7</button>' +
              '</div>';
            }).join('');

            return '<div class="sm-cat-card">' +
              '<div class="sm-cat-head">' +
                '<input type="text" class="sm-in-em" value="' + esc(cat.emoji || '') + '" placeholder="\u{1F4CC}" maxlength="6" data-cat-emoji="' + ci + '" />' +
                '<input type="text" class="sm-in-cat" value="' + esc(cat.name) + '" placeholder="' + esc(L.categoryName) + '" data-cat-name="' + ci + '" />' +
                '<label class="sm-mini-chk"><input type="checkbox"' + (cat.staffOnly ? ' checked' : '') + ' data-cat-staff="' + ci + '" />' + esc(L.staffOnly) + '</label>' +
                '<button type="button" class="sm-btn-add sm-btn-sm" data-add-ch="' + ci + '">+ ' + esc(L.addChannel) + '</button>' +
                '<button type="button" class="sm-icon-del" data-del-cat="' + ci + '" aria-label="Delete">\xD7</button>' +
              '</div>' +
              '<div class="sm-ch-list">' + chRows + '</div>' +
            '</div>';
          }).join('');
        }

        if (roleList) {
          var cpTpl = root.querySelector('[data-sm-cp-tpl]');
          roleList.innerHTML = state.roles.map(function (r, ri) {
            return '<div class="sm-role-row">' +
              '<div class="sm-role-cp-slot" data-cp-slot="' + ri + '"></div>' +
              '<input type="text" class="sm-in-name" value="' + esc(r.name) + '" placeholder="' + esc(L.roleName) + '" data-role-name="' + ri + '" />' +
              '<select class="sm-in-sel" data-role-level="' + ri + '">' +
                '<option value="admin"' + (r.level === 'admin' ? ' selected' : '') + '>' + esc(L.admin) + '</option>' +
                '<option value="mod"' + (r.level === 'mod' ? ' selected' : '') + '>' + esc(L.mod) + '</option>' +
                '<option value="vip"' + (r.level === 'vip' ? ' selected' : '') + '>' + esc(L.vip) + '</option>' +
                '<option value="member"' + (r.level === 'member' ? ' selected' : '') + '>' + esc(L.member) + '</option>' +
              '</select>' +
              '<label class="sm-mini-chk"><input type="checkbox"' + (r.hoist ? ' checked' : '') + ' data-role-hoist="' + ri + '" />' + esc(L.hoist) + '</label>' +
              '<button type="button" class="sm-icon-del" data-del-role="' + ri + '" aria-label="Delete">\xD7</button>' +
            '</div>';
          }).join('');

          if (cpTpl && cpTpl.content && cpTpl.content.firstElementChild) {
            state.roles.forEach(function (r, ri) {
              var slot = roleList.querySelector('[data-cp-slot="' + ri + '"]');
              if (!slot) return;
              var col = /^#[0-9a-f]{6}$/i.test(r.color || '') ? r.color : '#8b5cf6';
              var cloneCp = cpTpl.content.firstElementChild.cloneNode(true);
              cloneCp.setAttribute('data-cp-default', col);
              var hiddenIn = cloneCp.querySelector('[data-cp-value]');
              if (hiddenIn) {
                hiddenIn.value = col;
                hiddenIn.setAttribute('data-role-color', String(ri));
              }
              var panelEl = cloneCp.querySelector('[data-cp-panel]');
              if (panelEl) panelEl.classList.add('sm-ebr-cp-panel');
              var sw = cloneCp.querySelector('[data-cp-swatch]');
              if (sw) sw.style.setProperty('--sw', col);
              var lbl = cloneCp.querySelector('[data-cp-hexlabel]');
              if (lbl) lbl.textContent = col.toUpperCase();
              slot.appendChild(cloneCp);
            });
            var bindNow = function () {
              if (typeof window.__pettoBindColorPickers === 'function') window.__pettoBindColorPickers(roleList);
            };
            if (typeof window.__pettoBindColorPickers === 'function') bindNow();
            else setTimeout(bindNow, 0);
          }
        }

        renderPreview();
      };

      var syncStyleButtons = function () {
        root.querySelectorAll('[data-sm-style]').forEach(function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-sm-style') === state.style);
        });
      };

      // Template click
      root.querySelectorAll('[data-sm-tpl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-sm-tpl');
          var tpl = templates.find(function (t) { return t.id === id; });
          if (!tpl) return;
          root.querySelectorAll('[data-sm-tpl]').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
          state.name = tpl.name;
          state.style = tpl.style || 'minimal';
          state.roles = clone(tpl.roles || []);
          state.categories = clone(tpl.categories || []);
          syncStyleButtons();
          renderEditor();
        });
      });

      // Style click
      root.querySelectorAll('[data-sm-style]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.style = btn.getAttribute('data-sm-style') || 'minimal';
          syncStyleButtons();
          renderPreview();
        });
      });

      // Add category / role
      var addCatBtn = root.querySelector('[data-sm-add-cat]');
      if (addCatBtn) addCatBtn.addEventListener('click', function () {
        if (state.categories.length >= 10) return;
        state.categories.push({ name: 'NEW CATEGORY', emoji: '\u{1F4C1}', staffOnly: false, channels: [{ name: 'new-channel', type: 'text', emoji: '\u{1F4AC}', pettoTag: '' }] });
        renderEditor();
      });
      var addRoleBtn = root.querySelector('[data-sm-add-role]');
      if (addRoleBtn) addRoleBtn.addEventListener('click', function () {
        if (state.roles.length >= 15) return;
        state.roles.push({ name: 'New Role', color: '#8b5cf6', hoist: false, level: 'member' });
        renderEditor();
      });

      // Delegated editor inputs & deletes
      if (catList) {
        catList.addEventListener('input', function (ev) {
          var t = ev.target;
          if (!t || !t.getAttribute) return;
          if (t.hasAttribute('data-cat-name')) { state.categories[Number(t.getAttribute('data-cat-name'))].name = t.value; renderPreview(); }
          else if (t.hasAttribute('data-cat-emoji')) { state.categories[Number(t.getAttribute('data-cat-emoji'))].emoji = t.value; renderPreview(); }
          else if (t.hasAttribute('data-ch-name')) { var p = t.getAttribute('data-ch-name').split(':'); state.categories[+p[0]].channels[+p[1]].name = t.value; renderPreview(); }
          else if (t.hasAttribute('data-ch-emoji')) { var p2 = t.getAttribute('data-ch-emoji').split(':'); state.categories[+p2[0]].channels[+p2[1]].emoji = t.value; renderPreview(); }
        });
        catList.addEventListener('change', function (ev) {
          var t = ev.target;
          if (!t || !t.getAttribute) return;
          if (t.hasAttribute('data-cat-staff')) { state.categories[Number(t.getAttribute('data-cat-staff'))].staffOnly = t.checked; renderPreview(); }
          else if (t.hasAttribute('data-ch-type')) { var p = t.getAttribute('data-ch-type').split(':'); state.categories[+p[0]].channels[+p[1]].type = t.value; renderPreview(); }
          else if (t.hasAttribute('data-ch-tag')) { var p2 = t.getAttribute('data-ch-tag').split(':'); state.categories[+p2[0]].channels[+p2[1]].pettoTag = t.value; renderPreview(); }
          else if (t.hasAttribute('data-ch-priv')) { var p3 = t.getAttribute('data-ch-priv').split(':'); state.categories[+p3[0]].channels[+p3[1]].private = t.checked; renderPreview(); }
        });
        catList.addEventListener('click', function (ev) {
          var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
          if (!btn) return;
          if (btn.hasAttribute('data-add-ch')) {
            var ci = Number(btn.getAttribute('data-add-ch'));
            state.categories[ci].channels.push({ name: 'new-channel', type: 'text', emoji: '\u{1F4AC}', pettoTag: '' });
            renderEditor();
          } else if (btn.hasAttribute('data-del-cat')) {
            state.categories.splice(Number(btn.getAttribute('data-del-cat')), 1);
            renderEditor();
          } else if (btn.hasAttribute('data-del-ch')) {
            var p = btn.getAttribute('data-del-ch').split(':');
            state.categories[+p[0]].channels.splice(+p[1], 1);
            renderEditor();
          }
        });
      }

      if (roleList) {
        roleList.addEventListener('input', function (ev) {
          var t = ev.target;
          if (t.hasAttribute('data-role-name')) { state.roles[Number(t.getAttribute('data-role-name'))].name = t.value; renderPreview(); }
          else if (t.hasAttribute('data-role-color')) { state.roles[Number(t.getAttribute('data-role-color'))].color = t.value; renderPreview(); }
        });
        roleList.addEventListener('change', function (ev) {
          var t = ev.target;
          if (t.hasAttribute('data-role-color')) { state.roles[Number(t.getAttribute('data-role-color'))].color = t.value; renderPreview(); }
          else if (t.hasAttribute('data-role-level')) { state.roles[Number(t.getAttribute('data-role-level'))].level = t.value; renderPreview(); }
          else if (t.hasAttribute('data-role-hoist')) { state.roles[Number(t.getAttribute('data-role-hoist'))].hoist = t.checked; renderPreview(); }
        });
        roleList.addEventListener('click', function (ev) {
          var btn = ev.target && ev.target.closest ? ev.target.closest('[data-del-role]') : null;
          if (!btn) return;
          state.roles.splice(Number(btn.getAttribute('data-del-role')), 1);
          renderEditor();
        });
      }

      // Build mode & auto-connect
      var syncFormControls = function () {
        var checkedMode = root.querySelector('[data-sm-mode]:checked');
        state.mode = checkedMode && checkedMode.value === 'replace' ? 'replace' : 'append';
        if (confirmWrap) confirmWrap.hidden = state.mode !== 'replace';
        if (confirmBox && state.mode !== 'replace') confirmBox.checked = false;
        root.querySelectorAll('[data-sm-ac]').forEach(function (chk) {
          state.autoConnect[chk.getAttribute('data-sm-ac')] = chk.checked;
        });
        renderPreview();
      };
      root.querySelectorAll('[data-sm-mode]').forEach(function (radio) {
        radio.addEventListener('change', syncFormControls);
      });
      root.querySelectorAll('[data-sm-ac]').forEach(function (chk) {
        chk.addEventListener('change', syncFormControls);
      });

      // Export & Import JSON
      var exportBtn = root.querySelector('[data-sm-export]');
      if (exportBtn) exportBtn.addEventListener('click', function () {
        var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'petto-server-blueprint.json';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast(L.exported || 'Exported.', false);
      });

      var importInput = root.querySelector('[data-sm-import]');
      if (importInput) importInput.addEventListener('change', function () {
        var file = importInput.files && importInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var data = JSON.parse(String(reader.result || ''));
            if (!data || (!Array.isArray(data.categories) && !Array.isArray(data.roles))) throw new Error('invalid');
            state.name = data.name || 'Imported Server';
            state.style = data.style || 'minimal';
            state.roles = Array.isArray(data.roles) ? data.roles : [];
            state.categories = Array.isArray(data.categories) ? data.categories : [];
            syncStyleButtons();
            renderEditor();
            showToast(L.imported || 'Imported!', false);
          } catch (e) {
            showToast(L.badJson || 'Invalid JSON.', true);
          }
          importInput.value = '';
        };
        reader.readAsText(file);
      });

      // Submit & reset (Discard bar) feedback
      var form = root.querySelector('[data-sm-form]');
      var submitBtn = root.querySelector('[data-sm-submit]');
      var submitText = root.querySelector('[data-sm-submit-text]');
      if (form) {
        form.addEventListener('reset', function () {
          setTimeout(syncFormControls, 0);
        });
        form.addEventListener('submit', function () {
          if (payloadInput) payloadInput.value = JSON.stringify(state);
          if (submitBtn) submitBtn.disabled = true;
          if (submitText) submitText.textContent = L.building || 'Building...';
        });
      }

      renderEditor();
    })();
  <\/script> `], [" ", " ", " ", '<div class="sm" data-sm-root', "", ' data-astro-cid-r3bmsrp5> <header class="sm-head" data-astro-cid-r3bmsrp5> <div class="sm-head-copy" data-astro-cid-r3bmsrp5> <div class="sm-title-row" data-astro-cid-r3bmsrp5> <h1 data-astro-cid-r3bmsrp5>', '</h1> <span class="sm-badge-new" data-astro-cid-r3bmsrp5>', 'Beta</span> </div> <p class="sm-sub" data-astro-cid-r3bmsrp5>', '</p> </div> <div class="sm-head-actions" data-astro-cid-r3bmsrp5> <button type="button" class="sm-btn-ghost" data-sm-export data-astro-cid-r3bmsrp5> ', " ", ' </button> <label class="sm-btn-ghost sm-import-label" data-astro-cid-r3bmsrp5> ', " ", ' <input type="file" accept="application/json,.json" hidden data-sm-import data-astro-cid-r3bmsrp5> </label> </div> </header> <div class="sm-toast" hidden data-sm-toast data-astro-cid-r3bmsrp5></div> ', ' <section class="sx-panel sm-templates-panel" data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:var(--accent)" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> <span class="sx-tag" data-astro-cid-r3bmsrp5>', '</span> </div> <div class="sm-tpl-grid" data-astro-cid-r3bmsrp5> ', ' </div> </section> <div class="sm-workspace" data-astro-cid-r3bmsrp5> <div class="sm-editor-col" data-astro-cid-r3bmsrp5> <section class="sx-panel sm-block" data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:#ec4899" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> </div> <div class="sm-styles-grid" data-astro-cid-r3bmsrp5> ', ' </div> </section> <section class="sx-panel sm-block" data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:var(--blue)" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> <button type="button" class="sm-btn-add" data-sm-add-cat data-astro-cid-r3bmsrp5> ', " ", ' </button> </div> <div class="sm-cat-list" data-sm-cat-list data-astro-cid-r3bmsrp5></div> </section> <section class="sx-panel sm-block" data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:#eab308" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> <button type="button" class="sm-btn-add" data-sm-add-role data-astro-cid-r3bmsrp5> ', " ", ' </button> </div> <div class="sm-role-list" data-sm-role-list data-astro-cid-r3bmsrp5></div> <template data-sm-cp-tpl data-astro-cid-r3bmsrp5> ', ' </template> </section> <form method="POST" class="sx-panel sm-block sm-build-panel" data-sm-form data-discard-sync data-astro-cid-r3bmsrp5> <input type="hidden" name="blueprint" value="" data-sm-payload data-astro-cid-r3bmsrp5> <div class="sx-panel-head" data-astro-cid-r3bmsrp5> <span class="sx-panel-icon" style="--c:var(--green)" data-astro-cid-r3bmsrp5>', "</span> <h2 data-astro-cid-r3bmsrp5>", '</h2> </div> <div class="sm-modes" role="radiogroup" data-astro-cid-r3bmsrp5> <label class="sm-mode-card" data-astro-cid-r3bmsrp5> <input type="radio" name="sm_mode_ui" value="append" checked data-sm-mode data-astro-cid-r3bmsrp5> <div data-astro-cid-r3bmsrp5> <b data-astro-cid-r3bmsrp5>', "</b> <p data-astro-cid-r3bmsrp5>", '</p> </div> </label> <label class="sm-mode-card is-danger" data-astro-cid-r3bmsrp5> <input type="radio" name="sm_mode_ui" value="replace" data-sm-mode data-astro-cid-r3bmsrp5> <div data-astro-cid-r3bmsrp5> <b data-astro-cid-r3bmsrp5>', "</b> <p data-astro-cid-r3bmsrp5>", '</p> </div> </label> </div> <label class="sm-danger-confirm" hidden data-sm-confirm-wrap data-astro-cid-r3bmsrp5> <input type="checkbox" name="confirm_replace" value="yes" data-sm-confirm data-astro-cid-r3bmsrp5> <span data-astro-cid-r3bmsrp5>', '</span> </label> <div class="sm-autoconnect" data-astro-cid-r3bmsrp5> <label class="sm-check" data-astro-cid-r3bmsrp5><input type="checkbox" checked data-sm-ac="welcome" data-astro-cid-r3bmsrp5><span data-astro-cid-r3bmsrp5>', '</span></label> <label class="sm-check" data-astro-cid-r3bmsrp5><input type="checkbox" checked data-sm-ac="logging" data-astro-cid-r3bmsrp5><span data-astro-cid-r3bmsrp5>', '</span></label> <label class="sm-check" data-astro-cid-r3bmsrp5><input type="checkbox" data-sm-ac="honeypot" data-astro-cid-r3bmsrp5><span data-astro-cid-r3bmsrp5>', '</span></label> <label class="sm-check" data-astro-cid-r3bmsrp5><input type="checkbox" checked data-sm-ac="rulesMessage" data-astro-cid-r3bmsrp5><span data-astro-cid-r3bmsrp5>', '</span></label> </div> <div class="sm-submit-row" data-astro-cid-r3bmsrp5> <button type="submit" class="sm-btn-build" data-sm-submit data-astro-cid-r3bmsrp5> ', " <span data-sm-submit-text data-astro-cid-r3bmsrp5>", '</span> </button> </div> </form> </div> <aside class="sm-preview-col" data-astro-cid-r3bmsrp5> <div class="sm-discord" data-astro-cid-r3bmsrp5> <div class="sm-dc-header" data-astro-cid-r3bmsrp5> <img class="sm-dc-icon"', ' alt="" width="26" height="26" data-astro-cid-r3bmsrp5> <b class="sm-dc-name" data-astro-cid-r3bmsrp5>', '</b> <span class="sm-dc-live" data-astro-cid-r3bmsrp5>', '</span> </div> <div class="sm-dc-body" data-sm-preview-channels data-astro-cid-r3bmsrp5></div> <div class="sm-dc-roles" data-astro-cid-r3bmsrp5> <span class="sm-dc-roles-title" data-astro-cid-r3bmsrp5>', `</span> <div class="sm-dc-role-pills" data-sm-preview-roles data-astro-cid-r3bmsrp5></div> </div> <div class="sm-dc-foot" data-sm-preview-counts data-astro-cid-r3bmsrp5></div> </div> </aside> </div> </div> <script>
    (function initServerMaker() {
      var root = document.querySelector('[data-sm-root]:not([data-bound])');
      if (!root) return;
      root.setAttribute('data-bound', '1');

      var templates = [];
      var L = {};
      try { templates = JSON.parse(root.getAttribute('data-templates') || '[]'); } catch (e) {}
      try { L = JSON.parse(root.getAttribute('data-i18n') || '{}'); } catch (e) {}

      var clone = function (v) { return JSON.parse(JSON.stringify(v)); };
      var first = templates[0] || { name: 'Custom', style: 'minimal', roles: [], categories: [] };
      var state = {
        name: first.name,
        style: first.style || 'minimal',
        mode: 'append',
        roles: clone(first.roles || []),
        categories: clone(first.categories || []),
        autoConnect: { welcome: true, logging: true, honeypot: false, rulesMessage: true },
      };

      var catList = root.querySelector('[data-sm-cat-list]');
      var roleList = root.querySelector('[data-sm-role-list]');
      var prevCh = root.querySelector('[data-sm-preview-channels]');
      var prevRoles = root.querySelector('[data-sm-preview-roles]');
      var prevCounts = root.querySelector('[data-sm-preview-counts]');
      var payloadInput = root.querySelector('[data-sm-payload]');
      var toast = root.querySelector('[data-sm-toast]');
      var confirmWrap = root.querySelector('[data-sm-confirm-wrap]');
      var confirmBox = root.querySelector('[data-sm-confirm]');

      var showToast = function (msg, isErr) {
        if (!toast) return;
        toast.textContent = msg;
        toast.className = 'sm-toast ' + (isErr ? 'is-err' : 'is-ok');
        toast.hidden = false;
        clearTimeout(toast._t);
        toast._t = setTimeout(function () { toast.hidden = true; }, 4000);
      };

      var formatCat = function (name, emoji, style) {
        var clean = String(name || 'Category').trim();
        var em = String(emoji || '').trim();
        if (style === 'minimal') return em ? em + ' ' + clean : clean;
        if (style === 'brackets') return em ? '\u3014' + em + '\u3015' + clean : '\u3014' + clean + '\u3015';
        if (style === 'sparkle') return '\u2727 \u2500\u2500 ' + clean + ' \u2500\u2500 \u2727';
        if (style === 'tree') return em ? '\u250F ' + em + ' ' + clean : '\u250F ' + clean;
        if (style === 'dots') return '\u2501\u2501 ' + clean + ' \u2501\u2501';
        return clean;
      };

      var formatCh = function (name, type, emoji, style, idx, total) {
        var raw = String(name || 'channel').trim();
        var safe = type === 'voice' ? raw : raw.toLowerCase().replace(/\\\\s+/g, '-');
        var em = String(emoji || '').trim();
        if (style === 'clean') return safe;
        if (style === 'minimal') return em ? em + '\u30FB' + safe : safe;
        if (style === 'brackets') return em ? '\u300C' + em + '\u300D' + safe : '\u300C' + safe + '\u300D';
        if (style === 'sparkle') return '\u2726\u30FB' + safe;
        if (style === 'dots') return em ? '\u30FB' + em + '\u30FB' + safe : '\u30FB' + safe;
        if (style === 'tree') {
          var b = total <= 1 ? '\u2570' : idx === 0 ? '\u256D' : idx === total - 1 ? '\u2570' : '\u251C';
          return b + '\u30FB' + safe;
        }
        return safe;
      };

      var DC_SVG = {
        chevron: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"/></svg>',
        text: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.88657 21C5.57547 21 5.3399 20.7189 5.39427 20.4126L6.00001 17H2.59511C2.28449 17 2.04905 16.7198 2.10259 16.4138L2.27759 15.4138C2.31946 15.1746 2.52722 15 2.77011 15H6.35001L7.41001 9H4.00511C3.69449 9 3.45905 8.71977 3.51259 8.41381L3.68759 7.41381C3.72946 7.17456 3.93722 7 4.18011 7H7.76001L8.39677 3.41262C8.43914 3.17391 8.64664 3 8.88907 3H9.87344C10.1845 3 10.4201 3.28107 10.3657 3.58738L9.76001 7H15.76L16.3968 3.41262C16.4391 3.17391 16.6466 3 16.8891 3H17.8734C18.1845 3 18.4201 3.28107 18.3657 3.58738L17.76 7H21.1649C21.4755 7 21.711 7.28023 21.6574 7.58619L21.4824 8.58619C21.4406 8.82544 21.2328 9 20.9899 9H17.41L16.35 15H19.7549C20.0655 15 20.301 15.2802 20.2474 15.5862L20.0724 16.5862C20.0306 16.8254 19.8228 17 19.5799 17H16L15.3632 20.5874C15.3209 20.8261 15.1134 21 14.8709 21H13.8866C13.5755 21 13.3399 20.7189 13.3943 20.4126L14 17H8.00001L7.36325 20.5874C7.32088 20.8261 7.11337 21 6.87094 21H5.88657ZM9.41045 9L8.35045 15H14.3504L15.4104 9H9.41045Z"/></svg>',
        voice: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a1 1 0 0 0-1-1h-.06a1 1 0 0 0-.74.32L5.92 7H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2.92l4.28 4.68a1 1 0 0 0 .74.32H11a1 1 0 0 0 1-1V3ZM15.1 20.75c-.58.14-1.1-.33-1.1-.92v-.03c0-.5.37-.92.85-1.05a7 7 0 0 0 0-13.5A1.11 1.11 0 0 1 14 4.2v-.03c0-.6.52-1.06 1.1-.92a9 9 0 0 1 0 17.5Z"/><path d="M15.16 16.51c-.57.28-1.16-.2-1.16-.83v-.14c0-.43.28-.8.63-1.02a3 3 0 0 0 0-5.04c-.35-.23-.63-.6-.63-1.02v-.14c0-.63.59-1.1 1.16-.83a5 5 0 0 1 0 9.02Z"/></svg>',
        announcement: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.55 3.18A1.5 1.5 0 0 1 21 4.67v14.66a1.5 1.5 0 0 1-1.94 1.43l-11.5-3.57A1 1 0 0 1 6.86 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.86a1 1 0 0 1 .7-.19l11.5-3.57c.16-.05.33-.07.49-.06ZM5 17h3v3.5a1.5 1.5 0 0 1-3 0V17Z"/></svg>',
        forum: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.91 12.98a5.45 5.45 0 0 1 2.18 6.2c-.1.33-.09.68.1.96l.83 1.32a1 1 0 0 1-.84 1.54h-5.5A5.6 5.6 0 0 1 10 17.5a5.6 5.6 0 0 1 5.68-5.5c1.2 0 2.32.36 3.23.98Z"/><path d="M19.24 10.86c.32.16.72-.02.74-.38L20 10c0-4.42-4.03-8-9-8s-9 3.58-9 8c0 1.5.47 2.91 1.28 4.11.14.21.12.49-.06.67l-1.51 1.51A1 1 0 0 0 2.4 18h5.1a.5.5 0 0 0 .49-.5c0-4.2 3.5-7.5 7.68-7.5 1.28 0 2.5.3 3.57.86Z"/></svg>',
        lock: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 11V7a5 5 0 0 0-10 0v4H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1Zm-8-4a3 3 0 1 1 6 0v4H9V7Z"/></svg>',
      };
      var chGlyph = function (type) {
        return DC_SVG[type] || DC_SVG.text;
      };

      var esc = function (s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      };

      var renderPreview = function () {
        var totalCh = 0;
        var html = '';
        state.categories.forEach(function (cat) {
          html += '<div class="sm-dc-cat">';
          html += '<div class="sm-dc-cat-head"><span class="sm-dc-cat-title">' + DC_SVG.chevron + '<span>' + esc(formatCat(cat.name, cat.emoji, state.style)) + '</span></span>' + (cat.staffOnly ? '<span class="sm-dc-lock">' + DC_SVG.lock + '</span>' : '') + '</div>';
          var chs = cat.channels || [];
          chs.forEach(function (ch, idx) {
            totalCh++;
            var tagBadge = ch.pettoTag ? '<span class="sm-dc-tag">' + esc(L[ch.pettoTag] || ch.pettoTag) + '</span>' : '';
            var lock = (ch.private || cat.staffOnly) ? '<span class="sm-dc-lock">' + DC_SVG.lock + '</span>' : '';
            html += '<div class="sm-dc-ch"><span class="sm-dc-glyph">' + chGlyph(ch.type) + '</span><span class="sm-dc-ch-name">' + esc(formatCh(ch.name, ch.type, ch.emoji, state.style, idx, chs.length)) + '</span>' + lock + tagBadge + '</div>';
          });
          html += '</div>';
        });
        if (prevCh) prevCh.innerHTML = html;

        if (prevRoles) {
          prevRoles.innerHTML = state.roles.map(function (r) {
            return '<span class="sm-dc-role"><i style="background:' + esc(r.color) + '"></i>' + esc(r.name) + '</span>';
          }).join('');
        }
        if (prevCounts) {
          prevCounts.textContent = state.categories.length + ' categories \xB7 ' + totalCh + ' channels \xB7 ' + state.roles.length + ' roles';
        }
        if (payloadInput) payloadInput.value = JSON.stringify(state);
      };

      var renderEditor = function () {
        if (catList) {
          catList.innerHTML = state.categories.map(function (cat, ci) {
            var chRows = (cat.channels || []).map(function (ch, chi) {
              return '<div class="sm-ch-row">' +
                '<input type="text" class="sm-in-em" value="' + esc(ch.emoji || '') + '" placeholder="\u{1F4AC}" maxlength="6" data-ch-emoji="' + ci + ':' + chi + '" />' +
                '<input type="text" class="sm-in-name" value="' + esc(ch.name) + '" placeholder="' + esc(L.channelName) + '" data-ch-name="' + ci + ':' + chi + '" />' +
                '<select class="sm-in-sel" data-ch-type="' + ci + ':' + chi + '">' +
                  '<option value="text"' + (ch.type === 'text' ? ' selected' : '') + '>' + esc(L.text) + '</option>' +
                  '<option value="voice"' + (ch.type === 'voice' ? ' selected' : '') + '>' + esc(L.voice) + '</option>' +
                  '<option value="announcement"' + (ch.type === 'announcement' ? ' selected' : '') + '>' + esc(L.announcement) + '</option>' +
                  '<option value="forum"' + (ch.type === 'forum' ? ' selected' : '') + '>' + esc(L.forum) + '</option>' +
                '</select>' +
                '<select class="sm-in-sel" data-ch-tag="' + ci + ':' + chi + '">' +
                  '<option value=""' + (!ch.pettoTag ? ' selected' : '') + '>' + esc(L.none) + '</option>' +
                  '<option value="welcome"' + (ch.pettoTag === 'welcome' ? ' selected' : '') + '>' + esc(L.welcome) + '</option>' +
                  '<option value="rules"' + (ch.pettoTag === 'rules' ? ' selected' : '') + '>' + esc(L.rules) + '</option>' +
                  '<option value="logs"' + (ch.pettoTag === 'logs' ? ' selected' : '') + '>' + esc(L.logs) + '</option>' +
                  '<option value="honeypot"' + (ch.pettoTag === 'honeypot' ? ' selected' : '') + '>' + esc(L.honeypot) + '</option>' +
                  '<option value="tickets"' + (ch.pettoTag === 'tickets' ? ' selected' : '') + '>' + esc(L.tickets) + '</option>' +
                '</select>' +
                '<label class="sm-mini-chk" title="' + esc(L.privateCh) + '"><input type="checkbox"' + (ch.private ? ' checked' : '') + ' data-ch-priv="' + ci + ':' + chi + '" />\u{1F512}</label>' +
                '<button type="button" class="sm-icon-del" data-del-ch="' + ci + ':' + chi + '" aria-label="Delete">\xD7</button>' +
              '</div>';
            }).join('');

            return '<div class="sm-cat-card">' +
              '<div class="sm-cat-head">' +
                '<input type="text" class="sm-in-em" value="' + esc(cat.emoji || '') + '" placeholder="\u{1F4CC}" maxlength="6" data-cat-emoji="' + ci + '" />' +
                '<input type="text" class="sm-in-cat" value="' + esc(cat.name) + '" placeholder="' + esc(L.categoryName) + '" data-cat-name="' + ci + '" />' +
                '<label class="sm-mini-chk"><input type="checkbox"' + (cat.staffOnly ? ' checked' : '') + ' data-cat-staff="' + ci + '" />' + esc(L.staffOnly) + '</label>' +
                '<button type="button" class="sm-btn-add sm-btn-sm" data-add-ch="' + ci + '">+ ' + esc(L.addChannel) + '</button>' +
                '<button type="button" class="sm-icon-del" data-del-cat="' + ci + '" aria-label="Delete">\xD7</button>' +
              '</div>' +
              '<div class="sm-ch-list">' + chRows + '</div>' +
            '</div>';
          }).join('');
        }

        if (roleList) {
          var cpTpl = root.querySelector('[data-sm-cp-tpl]');
          roleList.innerHTML = state.roles.map(function (r, ri) {
            return '<div class="sm-role-row">' +
              '<div class="sm-role-cp-slot" data-cp-slot="' + ri + '"></div>' +
              '<input type="text" class="sm-in-name" value="' + esc(r.name) + '" placeholder="' + esc(L.roleName) + '" data-role-name="' + ri + '" />' +
              '<select class="sm-in-sel" data-role-level="' + ri + '">' +
                '<option value="admin"' + (r.level === 'admin' ? ' selected' : '') + '>' + esc(L.admin) + '</option>' +
                '<option value="mod"' + (r.level === 'mod' ? ' selected' : '') + '>' + esc(L.mod) + '</option>' +
                '<option value="vip"' + (r.level === 'vip' ? ' selected' : '') + '>' + esc(L.vip) + '</option>' +
                '<option value="member"' + (r.level === 'member' ? ' selected' : '') + '>' + esc(L.member) + '</option>' +
              '</select>' +
              '<label class="sm-mini-chk"><input type="checkbox"' + (r.hoist ? ' checked' : '') + ' data-role-hoist="' + ri + '" />' + esc(L.hoist) + '</label>' +
              '<button type="button" class="sm-icon-del" data-del-role="' + ri + '" aria-label="Delete">\xD7</button>' +
            '</div>';
          }).join('');

          if (cpTpl && cpTpl.content && cpTpl.content.firstElementChild) {
            state.roles.forEach(function (r, ri) {
              var slot = roleList.querySelector('[data-cp-slot="' + ri + '"]');
              if (!slot) return;
              var col = /^#[0-9a-f]{6}$/i.test(r.color || '') ? r.color : '#8b5cf6';
              var cloneCp = cpTpl.content.firstElementChild.cloneNode(true);
              cloneCp.setAttribute('data-cp-default', col);
              var hiddenIn = cloneCp.querySelector('[data-cp-value]');
              if (hiddenIn) {
                hiddenIn.value = col;
                hiddenIn.setAttribute('data-role-color', String(ri));
              }
              var panelEl = cloneCp.querySelector('[data-cp-panel]');
              if (panelEl) panelEl.classList.add('sm-ebr-cp-panel');
              var sw = cloneCp.querySelector('[data-cp-swatch]');
              if (sw) sw.style.setProperty('--sw', col);
              var lbl = cloneCp.querySelector('[data-cp-hexlabel]');
              if (lbl) lbl.textContent = col.toUpperCase();
              slot.appendChild(cloneCp);
            });
            var bindNow = function () {
              if (typeof window.__pettoBindColorPickers === 'function') window.__pettoBindColorPickers(roleList);
            };
            if (typeof window.__pettoBindColorPickers === 'function') bindNow();
            else setTimeout(bindNow, 0);
          }
        }

        renderPreview();
      };

      var syncStyleButtons = function () {
        root.querySelectorAll('[data-sm-style]').forEach(function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-sm-style') === state.style);
        });
      };

      // Template click
      root.querySelectorAll('[data-sm-tpl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-sm-tpl');
          var tpl = templates.find(function (t) { return t.id === id; });
          if (!tpl) return;
          root.querySelectorAll('[data-sm-tpl]').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
          state.name = tpl.name;
          state.style = tpl.style || 'minimal';
          state.roles = clone(tpl.roles || []);
          state.categories = clone(tpl.categories || []);
          syncStyleButtons();
          renderEditor();
        });
      });

      // Style click
      root.querySelectorAll('[data-sm-style]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.style = btn.getAttribute('data-sm-style') || 'minimal';
          syncStyleButtons();
          renderPreview();
        });
      });

      // Add category / role
      var addCatBtn = root.querySelector('[data-sm-add-cat]');
      if (addCatBtn) addCatBtn.addEventListener('click', function () {
        if (state.categories.length >= 10) return;
        state.categories.push({ name: 'NEW CATEGORY', emoji: '\u{1F4C1}', staffOnly: false, channels: [{ name: 'new-channel', type: 'text', emoji: '\u{1F4AC}', pettoTag: '' }] });
        renderEditor();
      });
      var addRoleBtn = root.querySelector('[data-sm-add-role]');
      if (addRoleBtn) addRoleBtn.addEventListener('click', function () {
        if (state.roles.length >= 15) return;
        state.roles.push({ name: 'New Role', color: '#8b5cf6', hoist: false, level: 'member' });
        renderEditor();
      });

      // Delegated editor inputs & deletes
      if (catList) {
        catList.addEventListener('input', function (ev) {
          var t = ev.target;
          if (!t || !t.getAttribute) return;
          if (t.hasAttribute('data-cat-name')) { state.categories[Number(t.getAttribute('data-cat-name'))].name = t.value; renderPreview(); }
          else if (t.hasAttribute('data-cat-emoji')) { state.categories[Number(t.getAttribute('data-cat-emoji'))].emoji = t.value; renderPreview(); }
          else if (t.hasAttribute('data-ch-name')) { var p = t.getAttribute('data-ch-name').split(':'); state.categories[+p[0]].channels[+p[1]].name = t.value; renderPreview(); }
          else if (t.hasAttribute('data-ch-emoji')) { var p2 = t.getAttribute('data-ch-emoji').split(':'); state.categories[+p2[0]].channels[+p2[1]].emoji = t.value; renderPreview(); }
        });
        catList.addEventListener('change', function (ev) {
          var t = ev.target;
          if (!t || !t.getAttribute) return;
          if (t.hasAttribute('data-cat-staff')) { state.categories[Number(t.getAttribute('data-cat-staff'))].staffOnly = t.checked; renderPreview(); }
          else if (t.hasAttribute('data-ch-type')) { var p = t.getAttribute('data-ch-type').split(':'); state.categories[+p[0]].channels[+p[1]].type = t.value; renderPreview(); }
          else if (t.hasAttribute('data-ch-tag')) { var p2 = t.getAttribute('data-ch-tag').split(':'); state.categories[+p2[0]].channels[+p2[1]].pettoTag = t.value; renderPreview(); }
          else if (t.hasAttribute('data-ch-priv')) { var p3 = t.getAttribute('data-ch-priv').split(':'); state.categories[+p3[0]].channels[+p3[1]].private = t.checked; renderPreview(); }
        });
        catList.addEventListener('click', function (ev) {
          var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
          if (!btn) return;
          if (btn.hasAttribute('data-add-ch')) {
            var ci = Number(btn.getAttribute('data-add-ch'));
            state.categories[ci].channels.push({ name: 'new-channel', type: 'text', emoji: '\u{1F4AC}', pettoTag: '' });
            renderEditor();
          } else if (btn.hasAttribute('data-del-cat')) {
            state.categories.splice(Number(btn.getAttribute('data-del-cat')), 1);
            renderEditor();
          } else if (btn.hasAttribute('data-del-ch')) {
            var p = btn.getAttribute('data-del-ch').split(':');
            state.categories[+p[0]].channels.splice(+p[1], 1);
            renderEditor();
          }
        });
      }

      if (roleList) {
        roleList.addEventListener('input', function (ev) {
          var t = ev.target;
          if (t.hasAttribute('data-role-name')) { state.roles[Number(t.getAttribute('data-role-name'))].name = t.value; renderPreview(); }
          else if (t.hasAttribute('data-role-color')) { state.roles[Number(t.getAttribute('data-role-color'))].color = t.value; renderPreview(); }
        });
        roleList.addEventListener('change', function (ev) {
          var t = ev.target;
          if (t.hasAttribute('data-role-color')) { state.roles[Number(t.getAttribute('data-role-color'))].color = t.value; renderPreview(); }
          else if (t.hasAttribute('data-role-level')) { state.roles[Number(t.getAttribute('data-role-level'))].level = t.value; renderPreview(); }
          else if (t.hasAttribute('data-role-hoist')) { state.roles[Number(t.getAttribute('data-role-hoist'))].hoist = t.checked; renderPreview(); }
        });
        roleList.addEventListener('click', function (ev) {
          var btn = ev.target && ev.target.closest ? ev.target.closest('[data-del-role]') : null;
          if (!btn) return;
          state.roles.splice(Number(btn.getAttribute('data-del-role')), 1);
          renderEditor();
        });
      }

      // Build mode & auto-connect
      var syncFormControls = function () {
        var checkedMode = root.querySelector('[data-sm-mode]:checked');
        state.mode = checkedMode && checkedMode.value === 'replace' ? 'replace' : 'append';
        if (confirmWrap) confirmWrap.hidden = state.mode !== 'replace';
        if (confirmBox && state.mode !== 'replace') confirmBox.checked = false;
        root.querySelectorAll('[data-sm-ac]').forEach(function (chk) {
          state.autoConnect[chk.getAttribute('data-sm-ac')] = chk.checked;
        });
        renderPreview();
      };
      root.querySelectorAll('[data-sm-mode]').forEach(function (radio) {
        radio.addEventListener('change', syncFormControls);
      });
      root.querySelectorAll('[data-sm-ac]').forEach(function (chk) {
        chk.addEventListener('change', syncFormControls);
      });

      // Export & Import JSON
      var exportBtn = root.querySelector('[data-sm-export]');
      if (exportBtn) exportBtn.addEventListener('click', function () {
        var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'petto-server-blueprint.json';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast(L.exported || 'Exported.', false);
      });

      var importInput = root.querySelector('[data-sm-import]');
      if (importInput) importInput.addEventListener('change', function () {
        var file = importInput.files && importInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var data = JSON.parse(String(reader.result || ''));
            if (!data || (!Array.isArray(data.categories) && !Array.isArray(data.roles))) throw new Error('invalid');
            state.name = data.name || 'Imported Server';
            state.style = data.style || 'minimal';
            state.roles = Array.isArray(data.roles) ? data.roles : [];
            state.categories = Array.isArray(data.categories) ? data.categories : [];
            syncStyleButtons();
            renderEditor();
            showToast(L.imported || 'Imported!', false);
          } catch (e) {
            showToast(L.badJson || 'Invalid JSON.', true);
          }
          importInput.value = '';
        };
        reader.readAsText(file);
      });

      // Submit & reset (Discard bar) feedback
      var form = root.querySelector('[data-sm-form]');
      var submitBtn = root.querySelector('[data-sm-submit]');
      var submitText = root.querySelector('[data-sm-submit-text]');
      if (form) {
        form.addEventListener('reset', function () {
          setTimeout(syncFormControls, 0);
        });
        form.addEventListener('submit', function () {
          if (payloadInput) payloadInput.value = JSON.stringify(state);
          if (submitBtn) submitBtn.disabled = true;
          if (submitText) submitText.textContent = L.building || 'Building...';
        });
      }

      renderEditor();
    })();
  <\/script> `])), renderComponent($$result2, "DashSettingsKit", $$DashSettingsKit, { "data-astro-cid-r3bmsrp5": true }), renderComponent($$result2, "DashFormKit", $$DashFormKit, { "data-astro-cid-r3bmsrp5": true }), maybeRenderHead(), addAttribute(templatesJson, "data-templates"), addAttribute(i18nJson, "data-i18n"), dt("Server Maker"), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:flask-fill", "width": "12", "height": "12", "data-astro-cid-r3bmsrp5": true }), dt("Pick a template or design your categories, channels, roles and naming style, preview it live, and build it in Discord in one click."), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:download-simple-bold", "width": "14", "height": "14", "data-astro-cid-r3bmsrp5": true }), dt("Export JSON"), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:upload-simple-bold", "width": "14", "height": "14", "data-astro-cid-r3bmsrp5": true }), dt("Import JSON"), buildResult && renderTemplate`<section${addAttribute(["sm-result", buildResult.ok ? "is-ok" : "is-err"], "class:list")} data-astro-cid-r3bmsrp5> <div class="sm-result-head" data-astro-cid-r3bmsrp5> ${renderComponent($$result2, "Icon", $$Icon, { "name": buildResult.ok ? "ph:check-circle-fill" : "ph:warning-fill", "width": "18", "height": "18", "data-astro-cid-r3bmsrp5": true })} <strong data-astro-cid-r3bmsrp5> ${buildResult.ok ? dt("Server structure built successfully!") : buildResult.error ?? dt("Could not build the server.")} </strong> </div> ${buildResult.ok && renderTemplate`<div class="sm-result-stats" data-astro-cid-r3bmsrp5> <span data-astro-cid-r3bmsrp5><b data-astro-cid-r3bmsrp5>${buildResult.categoriesCreated}</b> ${dt("categories")}</span> <span data-astro-cid-r3bmsrp5><b data-astro-cid-r3bmsrp5>${buildResult.channelsCreated}</b> ${dt("channels")}</span> <span data-astro-cid-r3bmsrp5><b data-astro-cid-r3bmsrp5>${buildResult.rolesCreated}</b> ${dt("roles created")}</span> ${buildResult.rolesSkipped > 0 && renderTemplate`<span data-astro-cid-r3bmsrp5><b data-astro-cid-r3bmsrp5>${buildResult.rolesSkipped}</b> ${dt("existing roles reused")}</span>`} ${buildResult.channelsDeleted > 0 && renderTemplate`<span data-astro-cid-r3bmsrp5><b data-astro-cid-r3bmsrp5>${buildResult.channelsDeleted}</b> ${dt("old channels replaced")}</span>`} </div>`} ${buildResult.autoConnected.length > 0 && renderTemplate`<div class="sm-result-links" data-astro-cid-r3bmsrp5> <span class="sm-result-label" data-astro-cid-r3bmsrp5>${dt("Auto-connected")}:</span> ${buildResult.autoConnected.map((item) => renderTemplate`<span class="sm-chip-ok" data-astro-cid-r3bmsrp5>${renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plugs-connected-fill", "width": "12", "height": "12", "data-astro-cid-r3bmsrp5": true })}${item}</span>`)} </div>`} ${buildResult.warnings.length > 0 && renderTemplate`<ul class="sm-result-warns" data-astro-cid-r3bmsrp5> ${buildResult.warnings.map((w) => renderTemplate`<li data-astro-cid-r3bmsrp5>${w}</li>`)} </ul>`} </section>`, renderComponent($$result2, "Icon", $$Icon, { "name": "ph:squares-four-fill", "width": "17", "height": "17", "data-astro-cid-r3bmsrp5": true }), dt("1. Choose a starting template"), SERVER_TEMPLATES.length, SERVER_TEMPLATES.map((tpl, i) => renderTemplate`<button type="button"${addAttribute(["sm-tpl-card", i === 0 && "is-active"], "class:list")}${addAttribute(tpl.id, "data-sm-tpl")}${addAttribute(`--tc:${tpl.accent}`, "style")} data-astro-cid-r3bmsrp5> <span class="sm-tpl-icon" data-astro-cid-r3bmsrp5>${renderComponent($$result2, "Icon", $$Icon, { "name": tpl.icon, "width": "18", "height": "18", "data-astro-cid-r3bmsrp5": true })}</span> <div class="sm-tpl-copy" data-astro-cid-r3bmsrp5> <b data-astro-cid-r3bmsrp5>${dt(tpl.name)}</b> <p data-astro-cid-r3bmsrp5>${dt(tpl.tagline)}</p> <span class="sm-tpl-meta" data-astro-cid-r3bmsrp5> ${tpl.categories.length} ${dt("categories")} · ${tpl.categories.reduce((n, c) => n + c.channels.length, 0)} ${dt("channels")} · ${tpl.roles.length} ${dt("roles")} </span> </div> </button>`), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:sparkle-fill", "width": "17", "height": "17", "data-astro-cid-r3bmsrp5": true }), dt("2. Name decorator style"), NAME_STYLES.map((st, idx) => renderTemplate`<button type="button"${addAttribute(["sm-style-card", idx === 0 && "is-active"], "class:list")}${addAttribute(st.id, "data-sm-style")} data-astro-cid-r3bmsrp5> <b data-astro-cid-r3bmsrp5>${dt(st.label)}</b> <span class="sm-style-cat" data-astro-cid-r3bmsrp5>${st.sampleCat}</span> <span class="sm-style-ch" data-astro-cid-r3bmsrp5>${st.sampleChan}</span> </button>`), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:hash-fill", "width": "17", "height": "17", "data-astro-cid-r3bmsrp5": true }), dt("3. Categories & channels"), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-r3bmsrp5": true }), dt("Add category"), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:tag-fill", "width": "17", "height": "17", "data-astro-cid-r3bmsrp5": true }), dt("4. Roles & hierarchy"), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:plus-bold", "width": "12", "height": "12", "data-astro-cid-r3bmsrp5": true }), dt("Add role"), renderComponent($$result2, "ColorPicker", $$ColorPicker, { "name": "sm_role_color", "value": "#8b5cf6", "label": "", "data-astro-cid-r3bmsrp5": true }), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:rocket-launch-fill", "width": "17", "height": "17", "data-astro-cid-r3bmsrp5": true }), dt("5. Build mode & Petto auto-connect"), dt("Safe mode \u2014 Add to server"), dt("Creates new categories, channels and roles without deleting anything you already have."), dt("Replace mode \u2014 Clean channels first"), dt("Deletes existing channels before building the new structure. Existing roles are kept."), dt("I understand this will delete current channels in this server before building the new layout."), dt("Connect Welcome module to the tagged welcome channel"), dt("Connect Moderation & Server logs to the tagged logs channel"), dt("Activate Honeypot anti-spam trap on the tagged honeypot channel"), dt("Post a clean starter Rules embed in the tagged rules channel"), renderComponent($$result2, "Icon", $$Icon, { "name": "ph:buildings-fill", "width": "16", "height": "16", "data-astro-cid-r3bmsrp5": true }), dt("Build Server in Discord"), addAttribute(guildIcon, "src"), guildName, dt("Live preview"), dt("Roles")) })} `;
}, "/home/runner/work/petto-web/petto-web/src/components/DashServerMaker.astro", void 0);

const $$Astro = createAstro("https://petto.sbs");
const prerender = false;
const $$ServerMaker = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$ServerMaker;
  const dashLang = getDashLang(Astro2);
  const dt = makeT(dashLang);
  const { id } = Astro2.params;
  const botToken = getEnv(Astro2, "DISCORD_TOKEN");
  const apiUrl = getEnv(Astro2, "PETTO_BOT_API_URL");
  const apiKey = getEnv(Astro2, "PETTO_BOT_API_SECRET");
  const auth = await getGuildSession(Astro2, id);
  if ("redirect" in auth) return Astro2.redirect(auth.redirect);
  const { session } = auth;
  if (!botToken) return Astro2.redirect("/dash/manage?error=server_not_configured");
  const guildInfo = await getGuildInfo(id, botToken);
  if (!guildInfo) return Astro2.redirect("/dash/manage?error=bot_not_in_guild");
  const discordHeaders = {
    Authorization: `Bot ${botToken}`,
    "Content-Type": "application/json"
  };
  async function discordApi(path, init = {}) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const res = await fetch(`https://discord.com/api/v10${path}`, {
        ...init,
        headers: { ...discordHeaders, ...init.headers },
        signal: AbortSignal.timeout(1e4)
      }).catch(() => null);
      if (!res) return { ok: false, status: 0, data: null };
      if (res.status === 429) {
        const body = await res.json().catch(() => ({}));
        const waitMs = Math.min(3500, Math.ceil(Number(body?.retry_after ?? 1) * 1e3) + 150);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      const data = res.status === 204 ? null : await res.json().catch(() => null);
      return { ok: res.ok, status: res.status, data };
    }
    return { ok: false, status: 429, data: null };
  }
  let buildResult = null;
  if (Astro2.request.method === "POST") {
    const form = await Astro2.request.formData();
    const rawJson = String(form.get("blueprint") ?? "");
    const confirmReplace = String(form.get("confirm_replace") ?? "") === "yes";
    let parsed = null;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      parsed = null;
    }
    const blueprint = sanitizeBlueprint(parsed);
    if (!blueprint) {
      buildResult = {
        ok: false,
        error: dt("Invalid server blueprint. Add at least one role or category."),
        rolesCreated: 0,
        rolesSkipped: 0,
        categoriesCreated: 0,
        channelsCreated: 0,
        channelsDeleted: 0,
        autoConnected: [],
        warnings: []
      };
    } else if (blueprint.mode === "replace" && !confirmReplace) {
      buildResult = {
        ok: false,
        error: dt("Please confirm channel replacement before building in Replace mode."),
        rolesCreated: 0,
        rolesSkipped: 0,
        categoriesCreated: 0,
        channelsCreated: 0,
        channelsDeleted: 0,
        autoConnected: [],
        warnings: []
      };
    } else {
      const result = {
        ok: true,
        rolesCreated: 0,
        rolesSkipped: 0,
        categoriesCreated: 0,
        channelsCreated: 0,
        channelsDeleted: 0,
        autoConnected: [],
        warnings: []
      };
      const [rolesRes, chansRes] = await Promise.all([
        discordApi(`/guilds/${id}/roles`),
        discordApi(`/guilds/${id}/channels`)
      ]);
      if (!rolesRes.ok && rolesRes.status === 403) {
        result.ok = false;
        result.error = dt("Petto needs Manage Channels and Manage Roles permissions to build this server.");
        buildResult = result;
      } else {
        const existingRoles = Array.isArray(rolesRes.data) ? rolesRes.data : [];
        const existingChans = Array.isArray(chansRes.data) ? chansRes.data : [];
        if (blueprint.mode === "replace" && existingChans.length) {
          for (const ch of existingChans.slice(0, 60)) {
            const del = await discordApi(`/channels/${ch.id}`, { method: "DELETE" });
            if (del.ok) result.channelsDeleted += 1;
          }
        }
        const roleByName = new Map(existingRoles.map((r) => [r.name.toLowerCase(), r.id]));
        const staffRoleIds = [];
        for (const role of [...blueprint.roles].reverse()) {
          const existingId = roleByName.get(role.name.toLowerCase());
          if (existingId) {
            result.rolesSkipped += 1;
            if (role.level === "admin" || role.level === "mod") staffRoleIds.push(existingId);
            continue;
          }
          const created = await discordApi(`/guilds/${id}/roles`, {
            method: "POST",
            body: JSON.stringify({
              name: role.name,
              color: hexToColorInt(role.color),
              hoist: Boolean(role.hoist),
              mentionable: Boolean(role.mentionable),
              permissions: rolePermissionsFor(role.level)
            })
          });
          if (created.ok && created.data?.id) {
            result.rolesCreated += 1;
            roleByName.set(role.name.toLowerCase(), String(created.data.id));
            if (role.level === "admin" || role.level === "mod") staffRoleIds.push(String(created.data.id));
          } else if (created.status === 403) {
            result.warnings.push(dt('Missing Manage Roles permission to create "{name}".', { name: role.name }));
          }
        }
        const staffOverwrites = () => [
          { id, type: 0, deny: "1024", allow: "0" },
          // Deny VIEW_CHANNEL for @everyone
          ...staffRoleIds.slice(0, 6).map((rid) => ({ id: rid, type: 0, allow: "1024", deny: "0" }))
        ];
        const taggedChannels = /* @__PURE__ */ new Map();
        for (const cat of blueprint.categories) {
          const catBody = {
            name: formatCategoryName(cat.name, cat.emoji, blueprint.style),
            type: 4
          };
          if (cat.staffOnly) catBody.permission_overwrites = staffOverwrites();
          const createdCat = await discordApi(`/guilds/${id}/channels`, {
            method: "POST",
            body: JSON.stringify(catBody)
          });
          let parentId = null;
          if (createdCat.ok && createdCat.data?.id) {
            parentId = String(createdCat.data.id);
            result.categoriesCreated += 1;
          } else if (createdCat.status === 403) {
            result.warnings.push(dt('Missing Manage Channels permission to create category "{name}".', { name: cat.name }));
            continue;
          }
          const total = cat.channels.length;
          for (let idx = 0; idx < total; idx += 1) {
            const ch = cat.channels[idx];
            const formattedName = formatChannelName(ch.name, ch.type, ch.emoji, blueprint.style, idx, total);
            const chType = discordChannelTypeNum(ch.type);
            const chBody = {
              name: formattedName,
              type: chType,
              ...parentId ? { parent_id: parentId } : {},
              ...ch.topic && chType !== 2 ? { topic: ch.topic } : {},
              ...ch.private || cat.staffOnly ? { permission_overwrites: staffOverwrites() } : {}
            };
            let createdCh = await discordApi(`/guilds/${id}/channels`, {
              method: "POST",
              body: JSON.stringify(chBody)
            });
            if (!createdCh.ok && createdCh.status === 400 && (chType === 5 || chType === 15)) {
              createdCh = await discordApi(`/guilds/${id}/channels`, {
                method: "POST",
                body: JSON.stringify({ ...chBody, type: 0 })
              });
            }
            if (createdCh.ok && createdCh.data?.id) {
              result.channelsCreated += 1;
              const chId = String(createdCh.data.id);
              if (ch.pettoTag && !taggedChannels.has(ch.pettoTag)) {
                taggedChannels.set(ch.pettoTag, chId);
              }
            }
          }
        }
        if (apiUrl && apiKey) {
          const dbHeaders = {
            apikey: apiKey,
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates"
          };
          const welcomeId = taggedChannels.get("welcome");
          if (blueprint.autoConnect.welcome && welcomeId) {
            const wRes = await fetch(`${apiUrl}/rest/v1/member_events_config?on_conflict=guild_id`, {
              method: "POST",
              headers: dbHeaders,
              body: JSON.stringify({ guild_id: id, welcome_channel_id: welcomeId, updated_at: (/* @__PURE__ */ new Date()).toISOString() }),
              signal: AbortSignal.timeout(4e3)
            }).catch(() => null);
            if (wRes?.ok) result.autoConnected.push(dt("Welcome channel"));
          }
          const logsId = taggedChannels.get("logs");
          if (blueprint.autoConnect.logging && logsId) {
            const lRes = await fetch(`${apiUrl}/rest/v1/log_entries?on_conflict=guild_id,channel_id,event`, {
              method: "POST",
              headers: dbHeaders,
              body: JSON.stringify([
                { guild_id: id, event: "sanctions", channel_id: logsId },
                { guild_id: id, event: "server", channel_id: logsId }
              ]),
              signal: AbortSignal.timeout(4e3)
            }).catch(() => null);
            if (lRes?.ok) result.autoConnected.push(dt("Moderation & Server logs"));
          }
          const honeypotId = taggedChannels.get("honeypot");
          if (blueprint.autoConnect.honeypot && honeypotId) {
            const hp = await callPettoHoneypot(Astro2, id, session.userId, "add", {
              channel_id: honeypotId,
              action: "ban",
              delete_message: true
            }, dashLang).catch(() => ({ ok: false }));
            if (hp.ok) result.autoConnected.push(dt("Honeypot bait channel"));
          }
        }
        const rulesId = taggedChannels.get("rules");
        if (blueprint.autoConnect.rulesMessage && rulesId) {
          const msg = await discordApi(`/channels/${rulesId}/messages`, {
            method: "POST",
            body: JSON.stringify({
              embeds: [{
                title: `\u{1F4DC} ${guildInfo.name} \u2014 ${dt("Server Rules")}`,
                description: [
                  `1. **${dt("Be respectful")}** \u2014 ${dt("Treat everyone with kindness. No harassment, hate speech or discrimination.")}`,
                  `2. **${dt("No spam or self-promotion")}** \u2014 ${dt("Keep chats clean and avoid unsolicited links or invites.")}`,
                  `3. **${dt("Follow Discord Terms of Service")}** \u2014 ${dt("All official Discord Community Guidelines apply here.")}`,
                  `4. **${dt("Use the right channels")}** \u2014 ${dt("Keep conversations relevant to each channel topic.")}`,
                  `5. **${dt("Listen to Staff")}** \u2014 ${dt("Moderators have the final word to keep the community safe.")}`
                ].join("\n\n"),
                color: 9133302,
                footer: { text: `Built with Petto Server Maker` }
              }]
            })
          });
          if (msg.ok) result.autoConnected.push(dt("Starter rules embed"));
        }
        if (result.rolesCreated === 0 && result.categoriesCreated === 0 && result.channelsCreated === 0) {
          result.ok = false;
          result.error = result.warnings[0] ?? dt("Could not create channels or roles. Check Petto\u2019s permissions in Discord.");
        }
        buildResult = result;
      }
    }
  }
  return renderTemplate`${renderComponent($$result, "DashServerMaker", $$DashServerMaker, { "user": session, "guildId": id, "guildName": guildInfo.name, "guildIcon": guildInfo.icon ?? "/assets/mascot-icon.webp", "buildResult": buildResult })}`;
}, "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/server-maker.astro", void 0);

const $$file = "/home/runner/work/petto-web/petto-web/src/pages/dash/guild/[id]/server-maker.astro";
const $$url = "/dash/guild/[id]/server-maker";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$ServerMaker,
  file: $$file,
  prerender,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
