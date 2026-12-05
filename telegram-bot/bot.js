const API_BASE = String(process.env.API_BASE || process.env.BACKEND_URL || "https://ethio-uni-hub.onrender.com/api").replace(/\/+$/, "");
const BOT_TOKEN = String(process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || "9167868602:AAE4MDckHF_RZAqnUJ9UR3gvubIwfV575p8").trim();

const sessions = new Map();

function getSession(chatId) {
  if (!sessions.has(chatId)) {
    sessions.set(chatId, { studentId: null, studentName: null, token: null });
  }
  return sessions.get(chatId);
}

async function tgApi(method, payload) {
  const url = "https://api.telegram.org/bot" + BOT_TOKEN + "/" + method;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload || {}),
  });
  return res.json().catch(() => ({}));
}

async function askAiBackend(text, session) {
  const baseRoot = API_BASE.endsWith("/api") ? API_BASE.slice(0, -4) : API_BASE;
  const endpoints = [API_BASE + "/ai/chat", baseRoot + "/api/ai/chat"];
  const unique = [...new Set(endpoints)];
  for (const ep of unique) {
    try {
      const headers = { "Content-Type": "application/json" };
      if (session && session.token) headers.Authorization = "Bearer " + session.token;
      const res = await fetch(ep, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: text,
          prompt: text,
          student_id: session && session.studentId ? session.studentId : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply = data && (data.reply || data.answer || data.response || data.message);
      if (res.ok && reply) return String(reply);
    } catch {}
  }
  return "Sorry, I could not reach the AI assistant right now. Please try again.";
}

async function handleUpdate(update) {
  const msg = update && update.message;
  if (!msg || !msg.chat) return;
  const chatId = msg.chat.id;
  const text = String(msg.text || "").trim();
  if (!text) return;

  const session = getSession(chatId);

  if (text === "/start" || text === "/help") {
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "Welcome to Ethio Uni Hub AI Bot (@ethio_uni_hub_1483_bot)! Ask me anything in Amharic or English?about Injibara University (INU), courses, grades, campus life, or general questions.",
    });
    return;
  }

  await tgApi("sendChatAction", { chat_id: chatId, action: "typing" });
  const reply = await askAiBackend(text, session);
  const chunks = [];
  for (let i = 0; i < reply.length; i += 3800) chunks.push(reply.slice(i, i + 3800));
  for (const chunk of chunks.length ? chunks : [reply]) {
    await tgApi("sendMessage", { chat_id: chatId, text: chunk });
  }
}

async function startPolling() {
  if (!BOT_TOKEN) {
    console.error("Missing TELEGRAM_BOT_TOKEN");
    return;
  }
  console.log("Telegram AI bot polling started (@ethio_uni_hub_1483_bot)...");
  let offset = 0;
  while (true) {
    try {
      const data = await tgApi("getUpdates", { offset, timeout: 25 });
      if (data && data.ok && Array.isArray(data.result)) {
        for (const upd of data.result) {
          offset = upd.update_id + 1;
          await handleUpdate(upd);
        }
      }
    } catch (err) {
      console.error("Polling error:", err && err.message ? err.message : err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

if (require.main === module) {
  startPolling();
}

module.exports = { handleUpdate, startPolling, askAiBackend };