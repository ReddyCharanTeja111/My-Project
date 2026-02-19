/* ============================================================
   BubbleChat — app.js
   Features:
   ✅ Multiple chat conversations (create / delete)
   ✅ Send & receive messages (text + images)
   ✅ Smart auto-reply engine (5 modes)
   ✅ Typing indicator animation
   ✅ Emoji picker (80+ emojis)
   ✅ Image attachment (file input preview)
   ✅ Message reactions (long-press / context menu)
   ✅ Message context menu: copy, reply, delete
   ✅ Reply/quote threading
   ✅ Read receipts (✓✓)
   ✅ Unread badge counter in sidebar
   ✅ Message search (highlight matches)
   ✅ Online/offline status per contact
   ✅ Date separators in chat
   ✅ Emoji-only detection (large emoji)
   ✅ Auto-grow textarea
   ✅ Sidebar contact search filter
   ✅ Contact info side panel
   ✅ New conversation modal with avatar picker
   ✅ Settings: name, avatar, theme, dark mode, sound, delay
   ✅ 5 color themes
   ✅ Dark mode toggle
   ✅ LocalStorage persistence (all conversations + settings)
   ✅ Toast notifications
   ✅ Keyboard: Enter to send (Shift+Enter for newline)
   ✅ Mobile responsive sidebar toggle
============================================================ */

// ── CONSTANTS ────────────────────────────────────────────────
const EMOJIS = [
  "😀","😂","😍","🥰","😎","🤔","😅","🥺","😭","😤","🤩","🥳",
  "👍","👎","❤️","🔥","💯","✨","🎉","🙏","👏","💪","🤝","👋",
  "😊","😇","🤗","😏","😒","😔","😢","😡","🤯","🤪","😴","🤑",
  "🍕","🍔","🌮","🍜","🍣","☕","🧋","🍺","🎂","🍫","🍓","🥑",
  "🐶","🐱","🐻","🦊","🐼","🐧","🦁","🐸","🦋","🌸","🌻","🌈",
  "⚽","🏀","🎮","🎵","🎸","🎨","📚","💻","📱","🚀","🌍","⭐",
];

const AVATAR_EMOJIS = ["👦","👧","👨","👩","🧑","👴","👵","🧔","👮","🧙","🧝","🧛","🤖","👽","🦊","🐱","🐶","🦁","🐻","🐼","🎃","👻","🦄","🎭"];

const AUTO_REPLIES = {
  smart: {
    greetings: ["Hey! 👋", "Hi there! 😊", "Hello!", "What's up? 😄", "Heyy! How are you?"],
    questions: ["Hmm, let me think about that 🤔", "Good question!", "I'm not sure honestly 😅", "What do you think?", "That's interesting... tell me more!"],
    positive:  ["That's great! 🎉", "Awesome! 💪", "Love it! ❤️", "So cool! ✨", "You're amazing 🥰"],
    negative:  ["Oh no 😢", "That sucks, I'm sorry 😔", "Aww don't worry 🙏", "It'll be okay! ❤️"],
    default:   ["Haha 😂", "lol", "omg yes!", "No way!! 😱", "For real??", "That's so true 💯", "Interesting 🤔", "Tell me more!", "Same tbh 😅", "👀", "🔥🔥", "Facts!", "Mood.", "Okay okay 😂"],
  },
  echo: null,
  random: [
    "Be yourself; everyone else is already taken 🌟", "The best time to plant a tree was 20 years ago. The second best time is now 🌳",
    "42", "Have you tried turning it off and on again? 😄", "404: Response not found 🤖",
    "I'm thinking... 🧠💭", "Plot twist! 🎬", "That reminds me of a dream I had once 🌙",
    "Life is short, eat the cake 🎂", "*nods vigorously*", "Sounds like a Tuesday to me 😂",
  ],
  delay: ["..."], // just sends after delay
  none: [],
};

// ── STATE ─────────────────────────────────────────────────────
let S = {
  conversations: {},   // { id: { id, name, avatar, status, mode, messages:[], unread:0, online:bool } }
  activeChatId:  null,
  me: { name: "You", avatar: "🙂" },
  settings: {
    theme: "teal", darkMode: false, sound: true, replyDelay: 1200
  },
  replyingTo:    null,  // { msgId, text, sender }
  editingMsgId:  null,
  searchQuery:   "",
  msgSearchQuery:"",
};

// ── DOM REFS ──────────────────────────────────────────────────
const convList       = document.getElementById("convList");
const messagesArea   = document.getElementById("messagesArea");
const welcomeScreen  = document.getElementById("welcomeScreen");
const msgInput       = document.getElementById("msgInput");
const sendBtn        = document.getElementById("sendBtn");
const emojiBtn       = document.getElementById("emojiBtn");
const emojiPanel     = document.getElementById("emojiPanel");
const emojiGrid      = document.getElementById("emojiGrid");
const attachBtn      = document.getElementById("attachBtn");
const fileInput      = document.getElementById("fileInput");
const typingWrap     = document.getElementById("typingWrap");
const typingAvatar   = document.getElementById("typingAvatar");
const typingName     = document.getElementById("typingName");
const chatName       = document.getElementById("chatName");
const chatStatus     = document.getElementById("chatStatus");
const chatAvatar     = document.getElementById("chatAvatar");
const onlineDot      = document.getElementById("onlineDot");
const inputBar       = document.getElementById("inputBar");
const searchMsgBtn   = document.getElementById("searchMsgBtn");
const searchMsgsBar  = document.getElementById("searchMsgsBar");
const searchMsgsInput= document.getElementById("searchMsgsInput");
const searchMsgsClose= document.getElementById("searchMsgsClose");
const sidebarSearch  = document.getElementById("sidebarSearch");
const newChatBtn     = document.getElementById("newChatBtn");
const settingsBtn    = document.getElementById("settingsBtn");
const clearChatBtn   = document.getElementById("clearChatBtn");
const callBtn        = document.getElementById("callBtn");
const videoBtn       = document.getElementById("videoBtn");
const meName         = document.getElementById("meName");
const meAvatar       = document.getElementById("meAvatar");
const chContact      = document.getElementById("chContact");
const ipBody         = document.getElementById("ipBody");
const infoPanel      = document.getElementById("infoPanel");
const ipClose        = document.getElementById("ipClose");
const mobileBackBtn  = document.getElementById("mobileBackBtn");
const sidebar        = document.getElementById("sidebar");
const mobileSidebarBtn=document.getElementById("mobileSidebarBtn");

// ── INIT ─────────────────────────────────────────────────────
function init() {
  loadState();
  applySettings();
  buildEmojiGrid();
  buildAvatarPickers();
  renderConvList();
  renderMeBar();
  bindEvents();

  // Seed default conversations if empty
  if (Object.keys(S.conversations).length === 0) seedConversations();
  renderConvList();
}

// ── SEED ─────────────────────────────────────────────────────
function seedConversations() {
  const seeds = [
    { name:"Alice 🌸",  avatar:"👧", status:"Online",     mode:"smart",  online:true },
    { name:"Bob 🤖",    avatar:"🤖", status:"At work 💼", mode:"random", online:false },
    { name:"Team Chat 🔥", avatar:"🎭", status:"3 members", mode:"smart",  online:true },
  ];
  seeds.forEach(s => createConversation(s, true));

  // Seed a few messages
  const ids = Object.keys(S.conversations);
  if (ids[0]) {
    const c = S.conversations[ids[0]];
    addMessage(ids[0], "Hey! 👋 How are you?", "them", Date.now() - 3600000);
    addMessage(ids[0], "I'm great, thanks! Just chilling 😊", "me",   Date.now() - 3500000);
    addMessage(ids[0], "Nice! Want to grab coffee later? ☕", "them", Date.now() - 3400000);
    addMessage(ids[0], "Sounds amazing! Let's do it 🙌", "me",   Date.now() - 3300000);
    c.unread = 0;
  }
  if (ids[1]) {
    addMessage(ids[1], "Hello! I'm Bob the bot 🤖", "them", Date.now() - 7200000);
    addMessage(ids[1], "What's up?", "me", Date.now() - 7100000);
    addMessage(ids[1], "42", "them", Date.now() - 7000000);
    S.conversations[ids[1]].unread = 1;
  }
  saveState();
}

// ── STORAGE ───────────────────────────────────────────────────
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem("bubblechat_v2"));
    if (saved) {
      S.conversations = saved.conversations || {};
      S.me            = saved.me            || S.me;
      S.settings      = { ...S.settings, ...(saved.settings || {}) };
    }
  } catch {}
}

function saveState() {
  localStorage.setItem("bubblechat_v2", JSON.stringify({
    conversations: S.conversations,
    me:            S.me,
    settings:      S.settings,
  }));
}

// ── SETTINGS ─────────────────────────────────────────────────
function applySettings() {
  const { theme, darkMode } = S.settings;
  document.body.className = "";
  if (darkMode)         document.body.classList.add("dark");
  if (theme !== "teal") document.body.classList.add(`theme-${theme}`);
}

// ── CREATE CONVERSATION ───────────────────────────────────────
function createConversation(opts, silent = false) {
  const id = "conv_" + Date.now() + Math.random().toString(36).slice(2, 6);
  S.conversations[id] = {
    id, name: opts.name || "New Chat", avatar: opts.avatar || "😊",
    status: opts.status || "Online", mode: opts.mode || "smart",
    online: opts.online ?? true, messages: [], unread: 0,
  };
  if (!silent) { saveState(); renderConvList(); openChat(id); showToast(`Chat with ${opts.name} created!`); }
  return id;
}

// ── RENDER CONV LIST ──────────────────────────────────────────
function renderConvList() {
  convList.innerHTML = "";
  const q = sidebarSearch.value.trim().toLowerCase();
  const convs = Object.values(S.conversations);
  const filtered = q ? convs.filter(c => c.name.toLowerCase().includes(q)) : convs;

  if (filtered.length === 0) {
    convList.innerHTML = `<div style="padding:2rem;text-align:center;font-size:0.8rem;color:var(--text-muted)">No conversations yet.<br/>Click ✏ to start one!</div>`;
    return;
  }

  filtered.forEach(conv => {
    const lastMsg = conv.messages[conv.messages.length - 1];
    const preview = lastMsg
      ? (lastMsg.type === "image" ? "📷 Photo" : (lastMsg.deleted ? "🚫 Deleted" : truncate(stripHtml(lastMsg.text || ""), 42)))
      : "Say hello! 👋";
    const timeStr  = lastMsg ? fmtTime(lastMsg.ts) : "";

    const item = document.createElement("div");
    item.className = "conv-item" + (conv.id === S.activeChatId ? " active" : "");
    item.dataset.id = conv.id;

    item.innerHTML = `
      <div class="conv-avatar-wrap">
        <div class="avatar">${conv.avatar}</div>
        ${conv.online ? '<span class="online-dot"></span>' : ""}
      </div>
      <div class="conv-details">
        <div class="conv-name">${escHtml(conv.name)}</div>
        <div class="conv-preview ${conv.unread > 0 ? 'unread' : ''}">${escHtml(preview)}</div>
      </div>
      <div class="conv-meta">
        <span class="conv-time">${timeStr}</span>
        ${conv.unread > 0 ? `<span class="conv-unread">${conv.unread}</span>` : ""}
      </div>
      <button class="conv-delete-btn" title="Delete conversation">🗑</button>
    `;

    item.addEventListener("click", e => {
      if (e.target.closest(".conv-delete-btn")) return;
      openChat(conv.id);
      sidebar.classList.remove("open");
    });
    item.querySelector(".conv-delete-btn").addEventListener("click", e => {
      e.stopPropagation();
      confirmAction(`Delete "${conv.name}"?`, "All messages will be deleted.", () => {
        delete S.conversations[conv.id];
        if (S.activeChatId === conv.id) { S.activeChatId = null; showWelcome(); }
        saveState(); renderConvList();
        showToast("Conversation deleted");
      });
    });

    convList.appendChild(item);
  });
}

// ── OPEN CHAT ─────────────────────────────────────────────────
function openChat(convId) {
  const conv = S.conversations[convId];
  if (!conv) return;
  S.activeChatId = convId;
  conv.unread = 0;
  saveState();
  renderConvList();

  // Header
  chatName.textContent   = conv.name;
  chatAvatar.textContent = conv.avatar;
  chatStatus.textContent = conv.status;
  chatStatus.className   = "ch-status" + (conv.online ? " online" : "");
  onlineDot.classList.toggle("hidden", !conv.online);
  typingAvatar.textContent = conv.avatar;
  typingName.textContent   = conv.name + " is typing…";
  welcomeScreen.classList.add("hidden");
  inputBar.style.display = "";

  renderMessages();
  scrollToBottom(true);
  msgInput.focus();
}

function showWelcome() {
  welcomeScreen.classList.remove("hidden");
  inputBar.style.display = "none";
  chatName.textContent   = "Select a conversation";
  chatStatus.textContent = "—";
  chatAvatar.textContent = "";
  messagesArea.innerHTML = "";
  messagesArea.appendChild(welcomeScreen);
}

// ── RENDER MESSAGES ───────────────────────────────────────────
function renderMessages() {
  const conv = S.conversations[S.activeChatId];
  if (!conv) return;
  messagesArea.innerHTML = "";

  const q = S.msgSearchQuery.toLowerCase();
  let lastDate = null;

  conv.messages.forEach(msg => {
    // Date separator
    const d = new Date(msg.ts);
    const dateKey = d.toDateString();
    if (dateKey !== lastDate) {
      lastDate = dateKey;
      const sep = document.createElement("div");
      sep.className = "date-sep";
      sep.textContent = formatDateSep(d);
      messagesArea.appendChild(sep);
    }

    // Filter by search
    if (q && !matchesSearch(msg, q)) return;

    const row = buildMessageRow(msg, conv, q);
    messagesArea.appendChild(row);
  });
}

function buildMessageRow(msg, conv, highlight = "") {
  const isOut = msg.sender === "me";
  const row   = document.createElement("div");
  row.className = `msg-row ${isOut ? "outgoing" : "incoming"}`;
  row.dataset.msgId = msg.id;

  // Avatar (only for incoming)
  if (!isOut) {
    const av = document.createElement("div");
    av.className = "msg-avatar"; av.textContent = conv.avatar;
    row.appendChild(av);
  }

  const bubbleWrap = document.createElement("div");
  bubbleWrap.className = "bubble-wrap";

  // Reply quote
  if (msg.replyTo) {
    const reply = conv.messages.find(m => m.id === msg.replyTo.id);
    const qt = document.createElement("div");
    qt.style.cssText = "font-size:0.72rem;padding:0.3rem 0.65rem;border-left:3px solid var(--accent);background:var(--accent-light);border-radius:6px;margin-bottom:0.2rem;color:var(--text-muted);max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer";
    qt.textContent = `↩ ${reply ? truncate(stripHtml(reply.text || ""), 50) : msg.replyTo.text}`;
    qt.addEventListener("click", () => scrollToMsg(msg.replyTo.id));
    bubbleWrap.appendChild(qt);
  }

  // Bubble
  const bubble = document.createElement("div");
  const isEmojiOnly = /^(\p{Emoji_Presentation}|\p{Emoji}\uFE0F){1,3}$/u.test((msg.text || "").trim()) && !msg.type;
  bubble.className = `bubble${isEmojiOnly ? " emoji-only" : ""}${msg.deleted ? " deleted" : ""}`;

  if (msg.deleted) {
    bubble.textContent = "🚫 Message deleted";
  } else if (msg.type === "image") {
    const img = document.createElement("img");
    img.className = "bubble-img"; img.src = msg.src; img.alt = "Image";
    img.addEventListener("click", () => window.open(msg.src, "_blank"));
    bubble.appendChild(img);
  } else {
    bubble.innerHTML = highlight
      ? highlightText(escHtml(msg.text || ""), highlight)
      : escHtml(msg.text || "");
  }

  // Context menu on right-click / long press
  if (!msg.deleted) {
    bubble.addEventListener("contextmenu", e => { e.preventDefault(); showContextMenu(e, msg, conv); });
    let pressTimer;
    bubble.addEventListener("touchstart", () => { pressTimer = setTimeout(() => showContextMenu({ clientX: 100, clientY: 200 }, msg, conv), 600); });
    bubble.addEventListener("touchend",   () => clearTimeout(pressTimer));
  }

  bubbleWrap.appendChild(bubble);

  // Reactions
  if (msg.reactions && msg.reactions.length > 0) {
    const rb = document.createElement("div");
    rb.className = "reaction-bar";
    const grouped = groupReactions(msg.reactions);
    Object.entries(grouped).forEach(([emoji, { count, mine }]) => {
      const r = document.createElement("div");
      r.className = "reaction" + (mine ? " mine" : "");
      r.innerHTML = `${emoji}<span class="react-count">${count > 1 ? count : ""}</span>`;
      r.addEventListener("click", () => toggleReaction(msg.id, emoji, conv));
      rb.appendChild(r);
    });
    bubbleWrap.appendChild(rb);
  }

  // Meta (time + read)
  const meta = document.createElement("div");
  meta.className = "msg-meta";
  meta.innerHTML = `<span>${fmtTime(msg.ts)}</span>` +
    (isOut && !msg.deleted ? `<span class="read-tick">${msg.read ? "✓✓" : "✓"}</span>` : "");
  bubbleWrap.appendChild(meta);

  row.appendChild(bubbleWrap);
  return row;
}

// ── SEND MESSAGE ──────────────────────────────────────────────
function sendMessage(text, type = "text", extra = {}) {
  const conv = S.conversations[S.activeChatId];
  if (!conv) return;

  const msg = {
    id:        "m_" + Date.now() + Math.random().toString(36).slice(2, 5),
    sender:    "me",
    text:      type === "image" ? "" : text,
    type,
    ts:        Date.now(),
    read:      false,
    reactions: [],
    deleted:   false,
    replyTo:   S.replyingTo ? { id: S.replyingTo.msgId, text: S.replyingTo.text } : null,
    ...extra,
  };

  conv.messages.push(msg);
  clearReply();
  saveState();
  renderMessages();
  scrollToBottom();
  renderConvList();

  // Sound
  if (S.settings.sound) playBeep(440, 60);

  // Mark as read after short delay
  setTimeout(() => {
    msg.read = true;
    saveState();
    renderMessages();
  }, 800);

  // Auto-reply
  triggerAutoReply(conv, text);
}

function triggerAutoReply(conv, userText) {
  if (conv.mode === "none") return;
  const delay = S.settings.replyDelay;

  // Show typing
  setTimeout(() => {
    typingWrap.classList.remove("hidden");
    scrollToBottom();
  }, 300);

  setTimeout(() => {
    typingWrap.classList.add("hidden");

    let replyText = "";
    switch (conv.mode) {
      case "echo": replyText = userText; break;
      case "random": replyText = pick(AUTO_REPLIES.random); break;
      case "delay":  replyText = "👍"; break;
      case "smart":  replyText = smartReply(userText); break;
      default: return;
    }

    const replyMsg = {
      id: "m_" + Date.now() + Math.random().toString(36).slice(2, 5),
      sender: "them", text: replyText, type: "text",
      ts: Date.now(), read: false, reactions: [], deleted: false, replyTo: null,
    };
    conv.messages.push(replyMsg);
    conv.unread = 0; // currently open
    saveState();
    renderMessages();
    scrollToBottom();
    renderConvList();
    if (S.settings.sound) playBeep(520, 60);
  }, delay);
}

function smartReply(text) {
  const t = text.toLowerCase();
  const r = AUTO_REPLIES.smart;
  if (/^(hi|hey|hello|sup|yo|hiya|howdy|whats up|what's up)/.test(t)) return pick(r.greetings);
  if (/\?$/.test(t.trim()) || /^(what|why|how|when|where|who|do you|can you|could you|would you|is it|are you)/.test(t)) return pick(r.questions);
  if (/(great|awesome|love|amazing|perfect|wonderful|happy|good|nice|cool|yes|yeah|yep|sure|exactly|absolutely)/.test(t)) return pick(r.positive);
  if (/(sad|bad|terrible|awful|hate|angry|upset|sorry|miss|hurt|sucks|worst|no )/.test(t)) return pick(r.negative);
  return pick(r.default);
}

// ── CONTEXT MENU ─────────────────────────────────────────────
let activeCtxMenu = null;
function showContextMenu(e, msg, conv) {
  closeContextMenu();
  const menu = document.createElement("div");
  menu.className = "ctx-menu";
  menu.style.left = Math.min(e.clientX, window.innerWidth - 180) + "px";
  menu.style.top  = Math.min(e.clientY, window.innerHeight - 250) + "px";

  const QUICK_REACTS = ["❤️","👍","😂","😮","😢","🔥"];
  const reactRow = document.createElement("div");
  reactRow.style.cssText = "display:flex;gap:0.3rem;padding:0.5rem 0.75rem;border-bottom:1px solid var(--border)";
  QUICK_REACTS.forEach(em => {
    const b = document.createElement("button");
    b.style.cssText = "background:none;border:none;font-size:1.3rem;cursor:pointer;border-radius:6px;padding:2px;transition:transform 0.12s";
    b.textContent = em;
    b.addEventListener("mouseenter", () => b.style.transform = "scale(1.3)");
    b.addEventListener("mouseleave", () => b.style.transform = "scale(1)");
    b.addEventListener("click", () => { toggleReaction(msg.id, em, conv); closeContextMenu(); });
    reactRow.appendChild(b);
  });
  menu.appendChild(reactRow);

  const items = [
    { icon:"↩", label:"Reply",  action: () => setReply(msg) },
    { icon:"📋", label:"Copy",   action: () => { navigator.clipboard?.writeText(msg.text || ""); showToast("Copied!"); } },
  ];
  if (msg.sender === "me" && !msg.deleted) {
    items.push({ icon:"🗑", label:"Delete", danger: true, action: () => { msg.deleted = true; saveState(); renderMessages(); } });
  }

  items.forEach(({ icon, label, action, danger }) => {
    const item = document.createElement("div");
    item.className = "ctx-item" + (danger ? " danger" : "");
    item.innerHTML = `<span>${icon}</span><span>${label}</span>`;
    item.addEventListener("click", () => { action(); closeContextMenu(); });
    menu.appendChild(item);
  });

  document.body.appendChild(menu);
  activeCtxMenu = menu;
  setTimeout(() => document.addEventListener("click", closeContextMenu, { once: true }), 10);
}
function closeContextMenu() { activeCtxMenu?.remove(); activeCtxMenu = null; }

// ── REACTIONS ─────────────────────────────────────────────────
function toggleReaction(msgId, emoji, conv) {
  const msg = conv.messages.find(m => m.id === msgId);
  if (!msg) return;
  msg.reactions = msg.reactions || [];
  const idx = msg.reactions.findIndex(r => r.emoji === emoji && r.sender === "me");
  if (idx >= 0) msg.reactions.splice(idx, 1);
  else msg.reactions.push({ emoji, sender: "me" });
  saveState(); renderMessages(); scrollToBottom(false);
}

function groupReactions(reactions) {
  const g = {};
  reactions.forEach(r => {
    if (!g[r.emoji]) g[r.emoji] = { count: 0, mine: false };
    g[r.emoji].count++;
    if (r.sender === "me") g[r.emoji].mine = true;
  });
  return g;
}

// ── REPLY ────────────────────────────────────────────────────
function setReply(msg) {
  S.replyingTo = { msgId: msg.id, text: msg.text || "📷 Photo", sender: msg.sender };
  // Show reply bar above input
  let bar = document.getElementById("replyBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "replyBar";
    bar.style.cssText = "display:flex;align-items:center;gap:0.5rem;padding:0.5rem 1.25rem;background:var(--accent-light);border-top:1px solid var(--border);font-size:0.8rem;color:var(--text-mid);flex-shrink:0";
    inputBar.parentNode.insertBefore(bar, inputBar);
  }
  bar.innerHTML = `<span>↩</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(truncate(msg.text || "Photo", 60))}</span><button onclick="clearReply()" style="background:none;border:none;cursor:pointer;color:var(--text-muted);font-size:0.9rem">✕</button>`;
  msgInput.focus();
}

function clearReply() {
  S.replyingTo = null;
  document.getElementById("replyBar")?.remove();
}

// ── SCROLL TO MSG ────────────────────────────────────────────
function scrollToMsg(msgId) {
  const el = document.querySelector(`[data-msg-id="${msgId}"] .bubble`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.add("highlight");
  setTimeout(() => el.classList.remove("highlight"), 1200);
}

// ── EMOJI ────────────────────────────────────────────────────
function buildEmojiGrid() {
  EMOJIS.forEach(em => {
    const btn = document.createElement("button");
    btn.className = "emoji-btn-item"; btn.textContent = em;
    btn.addEventListener("click", () => {
      insertAtCursor(msgInput, em);
      sendBtn.disabled = !msgInput.value.trim();
      emojiPanel.classList.add("hidden");
      msgInput.focus();
    });
    emojiGrid.appendChild(btn);
  });
}

function buildAvatarPickers() {
  ["avatarPicker", "myAvatarPicker"].forEach(pid => {
    const picker = document.getElementById(pid);
    if (!picker) return;
    picker.innerHTML = "";
    AVATAR_EMOJIS.forEach(em => {
      const opt = document.createElement("div");
      opt.className = "av-opt"; opt.textContent = em; opt.dataset.emoji = em;
      opt.addEventListener("click", () => {
        picker.querySelectorAll(".av-opt").forEach(o => o.classList.remove("active"));
        opt.classList.add("active");
      });
      picker.appendChild(opt);
    });
  });
}

// ── BIND EVENTS ───────────────────────────────────────────────
function bindEvents() {

  // Send
  sendBtn.addEventListener("click", doSend);
  msgInput.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doSend(); }
  });
  msgInput.addEventListener("input", () => {
    autoGrow(msgInput);
    sendBtn.disabled = !msgInput.value.trim();
  });

  // Emoji
  emojiBtn.addEventListener("click", e => { e.stopPropagation(); emojiPanel.classList.toggle("hidden"); });
  document.addEventListener("click", e => { if (!emojiPanel.contains(e.target) && e.target !== emojiBtn) emojiPanel.classList.add("hidden"); });

  // Attach
  attachBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file || !S.activeChatId) return;
    const reader = new FileReader();
    reader.onload = ev => sendMessage("", "image", { src: ev.target.result });
    reader.readAsDataURL(file);
    fileInput.value = "";
  });

  // Voice (simulate)
  document.getElementById("voiceBtn").addEventListener("click", () => showToast("🎙 Voice messages coming soon!"));
  callBtn.addEventListener("click",  () => showToast("📞 Calling " + (S.conversations[S.activeChatId]?.name || "") + "…"));
  videoBtn.addEventListener("click", () => showToast("🎥 Video call starting…"));

  // Search messages
  searchMsgBtn.addEventListener("click", () => { searchMsgsBar.classList.toggle("hidden"); if (!searchMsgsBar.classList.contains("hidden")) searchMsgsInput.focus(); else { S.msgSearchQuery = ""; renderMessages(); } });
  searchMsgsClose.addEventListener("click", () => { searchMsgsBar.classList.add("hidden"); S.msgSearchQuery = ""; renderMessages(); });
  searchMsgsInput.addEventListener("input", e => { S.msgSearchQuery = e.target.value.trim(); renderMessages(); });

  // Sidebar search
  sidebarSearch.addEventListener("input", renderConvList);

  // Clear chat
  clearChatBtn.addEventListener("click", () => {
    const conv = S.conversations[S.activeChatId];
    if (!conv) return;
    confirmAction(`Clear "${conv.name}" chat?`, "All messages will be permanently deleted.", () => {
      conv.messages = []; saveState(); renderMessages(); renderConvList(); showToast("Chat cleared");
    });
  });

  // Contact info
  chContact.addEventListener("click", () => { if (S.activeChatId) toggleInfoPanel(); });
  ipClose.addEventListener("click", () => infoPanel.classList.add("hidden"));

  // New chat modal
  newChatBtn.addEventListener("click", () => openModal("newChatModal"));
  document.getElementById("newChatClose").addEventListener("click",  () => closeModal("newChatModal"));
  document.getElementById("newChatCancel").addEventListener("click", () => closeModal("newChatModal"));
  document.getElementById("newChatSave").addEventListener("click",   saveNewChat);
  document.getElementById("nc-name").addEventListener("keydown", e => { if (e.key === "Enter") saveNewChat(); });

  // Settings modal
  settingsBtn.addEventListener("click", () => {
    document.getElementById("set-name").value = S.me.name;
    document.getElementById("darkToggle").checked  = S.settings.darkMode;
    document.getElementById("soundToggle").checked = S.settings.sound;
    document.getElementById("delayRange").value    = S.settings.replyDelay;
    document.getElementById("delayVal").textContent = (S.settings.replyDelay / 1000).toFixed(2).replace(/\.?0+$/, "") + "s";
    // Set active avatar
    const ap = document.getElementById("myAvatarPicker");
    ap.querySelectorAll(".av-opt").forEach(o => o.classList.toggle("active", o.dataset.emoji === S.me.avatar));
    // Set active theme
    document.querySelectorAll(".theme-swatch").forEach(s => s.classList.toggle("active", s.dataset.theme === S.settings.theme));
    openModal("settingsModal");
  });
  document.getElementById("settingsClose").addEventListener("click",  () => closeModal("settingsModal"));
  document.getElementById("settingsCancel").addEventListener("click", () => closeModal("settingsModal"));
  document.getElementById("settingsSave").addEventListener("click",   saveSettings);

  document.getElementById("delayRange").addEventListener("input", e => {
    document.getElementById("delayVal").textContent = (e.target.value / 1000).toFixed(2).replace(/\.?0+$/, "") + "s";
  });

  document.querySelectorAll(".theme-swatch").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".theme-swatch").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // Confirm modal
  document.getElementById("confirmCancel").addEventListener("click", () => closeModal("confirmModal"));

  // Mobile
  mobileSidebarBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
  mobileBackBtn.addEventListener("click", () => { S.activeChatId = null; showWelcome(); sidebar.classList.add("open"); });

  // Keyboard
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeContextMenu(); closeAllModals(); } });
}

// ── NEW CHAT ──────────────────────────────────────────────────
function saveNewChat() {
  const name   = document.getElementById("nc-name").value.trim();
  if (!name) { document.getElementById("nc-name").focus(); showToast("⚠ Please enter a name"); return; }
  const active = document.querySelector("#avatarPicker .av-opt.active");
  const avatar = active ? active.dataset.emoji : "😊";
  const status = document.getElementById("nc-status").value.trim() || "Online";
  const mode   = document.getElementById("nc-mode").value;
  createConversation({ name, avatar, status, mode, online: true });
  closeModal("newChatModal");
}

// ── SETTINGS SAVE ─────────────────────────────────────────────
function saveSettings() {
  S.me.name = document.getElementById("set-name").value.trim() || "You";
  const activeAv = document.querySelector("#myAvatarPicker .av-opt.active");
  if (activeAv) S.me.avatar = activeAv.dataset.emoji;
  const activeTheme = document.querySelector(".theme-swatch.active");
  S.settings.theme     = activeTheme ? activeTheme.dataset.theme : "teal";
  S.settings.darkMode  = document.getElementById("darkToggle").checked;
  S.settings.sound     = document.getElementById("soundToggle").checked;
  S.settings.replyDelay= parseInt(document.getElementById("delayRange").value);
  applySettings(); renderMeBar(); saveState();
  closeModal("settingsModal");
  showToast("Settings saved ✓");
}

// ── INFO PANEL ────────────────────────────────────────────────
function toggleInfoPanel() {
  const conv = S.conversations[S.activeChatId];
  if (!conv) return;
  infoPanel.classList.toggle("hidden");
  if (infoPanel.classList.contains("hidden")) return;
  const msgCount = conv.messages.length;
  const imgCount = conv.messages.filter(m => m.type === "image" && !m.deleted).length;
  ipBody.innerHTML = `
    <div style="text-align:center">
      <div style="font-size:3.5rem;margin-bottom:0.5rem">${conv.avatar}</div>
      <div style="font-weight:700;font-size:1rem">${escHtml(conv.name)}</div>
      <div style="font-size:0.78rem;color:var(--text-muted)">${conv.online ? "● Online" : conv.status}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius-sm);padding:0.85rem">
      <div style="font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:var(--text-muted);margin-bottom:0.5rem">Stats</div>
      <div style="font-size:0.85rem;display:flex;flex-direction:column;gap:0.3rem">
        <span>💬 ${msgCount} messages</span>
        <span>📷 ${imgCount} photos</span>
        <span>🤖 Mode: ${conv.mode}</span>
      </div>
    </div>
    <div>
      <div style="font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:var(--text-muted);margin-bottom:0.5rem">Auto-Reply</div>
      <select style="width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:8px;padding:0.4rem 0.7rem;color:var(--text);font-family:var(--sans);font-size:0.85rem;outline:none" onchange="changeMode(this.value)">
        ${["smart","echo","random","delay","none"].map(m => `<option value="${m}" ${m===conv.mode?"selected":""}>${m.charAt(0).toUpperCase()+m.slice(1)}</option>`).join("")}
      </select>
    </div>
  `;
}

function changeMode(mode) {
  const conv = S.conversations[S.activeChatId];
  if (conv) { conv.mode = mode; saveState(); showToast(`Auto-reply: ${mode}`); }
}

// ── HELPERS ───────────────────────────────────────────────────
function doSend() {
  const text = msgInput.value.trim();
  if (!text || !S.activeChatId) return;
  sendMessage(text);
  msgInput.value = "";
  msgInput.style.height = "auto";
  sendBtn.disabled = true;
}

function renderMeBar() {
  meName.textContent   = S.me.name;
  meAvatar.textContent = S.me.avatar;
}

function scrollToBottom(instant = false) {
  messagesArea.scrollTo({ top: messagesArea.scrollHeight, behavior: instant ? "instant" : "smooth" });
}

function autoGrow(el) {
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 140) + "px";
}

function insertAtCursor(el, text) {
  const s = el.selectionStart, e = el.selectionEnd;
  el.value = el.value.slice(0, s) + text + el.value.slice(e);
  el.selectionStart = el.selectionEnd = s + text.length;
}

function addMessage(convId, text, sender, ts) {
  const conv = S.conversations[convId];
  if (!conv) return;
  conv.messages.push({
    id: "m_" + Math.random().toString(36).slice(2, 10),
    sender, text, type: "text", ts: ts || Date.now(),
    read: true, reactions: [], deleted: false, replyTo: null
  });
}

function matchesSearch(msg, q) {
  if (msg.deleted || msg.type === "image") return false;
  return (msg.text || "").toLowerCase().includes(q);
}

function fmtTime(ts) {
  const d = new Date(ts);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000)     return "just now";
  if (diff < 3600000)   return Math.floor(diff / 60000) + "m ago";
  if (diff < 86400000)  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  if (diff < 604800000) return d.toLocaleDateString("en-US", { weekday: "short" }) + " " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDateSep(d) {
  const now = new Date(); now.setHours(0,0,0,0);
  const day = new Date(d); day.setHours(0,0,0,0);
  const diff = now - day;
  if (diff < 86400000) return "Today";
  if (diff < 172800000) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

function truncate(str, n) { return str.length > n ? str.slice(0, n) + "…" : str; }
function escHtml(s)       { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function stripHtml(s)     { const t = document.createElement("div"); t.innerHTML = s; return t.textContent || ""; }
function pick(arr)        { return arr[Math.floor(Math.random() * arr.length)]; }

function highlightText(html, q) {
  if (!q) return html;
  return html.replace(new RegExp(`(${escRegex(q)})`, "gi"), "<mark>$1</mark>");
}
function escRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

// ── SOUND ─────────────────────────────────────────────────────
function playBeep(freq, dur) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination);
    osc.frequency.value = freq; osc.type = "sine";
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur / 1000);
    osc.start(); osc.stop(ctx.currentTime + dur / 1000);
  } catch {}
}

// ── TOAST ─────────────────────────────────────────────────────
let toastT = null;
function showToast(msg, ms = 2200) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.add("hidden"), ms);
}

// ── MODAL HELPERS ─────────────────────────────────────────────
function openModal(id)    { document.getElementById(id).classList.remove("hidden"); }
function closeModal(id)   { document.getElementById(id).classList.add("hidden"); }
function closeAllModals() { document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.add("hidden")); }

let _confirmCb = null;
function confirmAction(title, body, cb) {
  document.getElementById("confirmTitle").textContent = title;
  document.getElementById("confirmBody").textContent  = body;
  _confirmCb = cb;
  openModal("confirmModal");
  document.getElementById("confirmOk").onclick = () => { _confirmCb?.(); closeModal("confirmModal"); };
}

// ── START ─────────────────────────────────────────────────────
init();
