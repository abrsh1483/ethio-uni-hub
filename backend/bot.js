const API_BASE = String(
  process.env.API_BASE || process.env.BACKEND_URL || "https://ethio-uni-hub.onrender.com/api"
).replace(/\/+$/, "");

const BOT_TOKEN = String(
  process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || ""
).trim();

const sessions = new Map();

function getSession(chatId) {
  if (!sessions.has(chatId)) {
    sessions.set(chatId, {
      step: "idle",
      pendingId: null,
      token: null,
      student: null,
      history: [],
    });
  }
  return sessions.get(chatId);
}

function isAmharic(text) {
  return /[\u1200-\u137F]/.test(String(text || ""));
}

function buildMapLink(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  if (q.includes("????") || q.includes("???") || low.includes("clinic") || low.includes("salon")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Student+Clinic+Injibara";
  }
  if (q.includes("?????") || low.includes("library") || low.includes("librar")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Library+Injibara";
  }
  if (q.includes("??") || q.includes("????") || low.includes("cafe") || low.includes("lounge")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Cafeteria+Injibara";
  }
  return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Injibara+Ethiopia";
}

async function tgApi(method, payload) {
  if (!BOT_TOKEN) return { ok: false };
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/${method}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload || {}),
  });
  return res.json().catch(() => ({}));
}

function getBaseRoot() {
  return API_BASE.endsWith("/api") ? API_BASE.slice(0, -4) : API_BASE;
}

async function loginStudent(studentIdInput, passwordInput) {
  const root = getBaseRoot();
  const endpoints = [
    `${API_BASE}/auth/login`,
    `${root}/api/auth/login`,
    `${API_BASE}/students/login`,
    `${root}/api/students/login`,
  ];
  const unique = [...new Set(endpoints)];
  const idClean = String(studentIdInput || "").trim();
  const pwClean = String(passwordInput || "");

  for (const ep of unique) {
    try {
      const res = await fetch(ep, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: idClean,
          institution_student_id: idClean,
          identifier: idClean,
          username: idClean,
          password: pwClean,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.token || data.student || data.user || data.student_id)) {
        const studentObj = data.student || data.user || data;
        return {
          ok: true,
          token: data.token || null,
          student: {
            ...studentObj,
            student_id: studentObj.student_id || data.student_id || idClean,
            institution_student_id: studentObj.institution_student_id || idClean,
            full_name: studentObj.full_name || studentObj.name || idClean,
          },
        };
      }
    } catch {}
  }
  return { ok: false };
}

async function askAiBackend(text, session) {
  const am = isAmharic(text);
  const root = getBaseRoot();
  const endpoints = [`${API_BASE}/ai/chat`, `${root}/api/ai/chat`];
  const unique = [...new Set(endpoints)];
  const student = session && session.student ? session.student : null;
  const mapUrl = buildMapLink(text);

  for (const ep of unique) {
    try {
      const headers = { "Content-Type": "application/json" };
      if (session && session.token) headers.Authorization = `Bearer ${session.token}`;
      const res = await fetch(ep, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: text,
          prompt: text,
          language: am ? "am" : "en",
          student,
          student_id: student ? student.student_id : null,
          history: (session && session.history ? session.history : []).slice(-6),
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply = data && (data.reply || data.answer || data.response || data.message);
      if (res.ok && reply) {
        const finalText = String(reply);
        if (finalText.includes("http")) return finalText;
        return am ? `${finalText}\n\n?Google Maps ??? ${mapUrl}` : `${finalText}\n\nGoogle Maps Location: ${mapUrl}`;
      }
    } catch {}
  }

  return am
    ? `???? ??? ?AI ?????? ???? ??????? ???? ??? ?????\n?Google Maps ??? ${mapUrl}`
    : `Sorry, I could not reach the AI assistant right now. Please try again.\nGoogle Maps Location: ${mapUrl}`;
}

async function sendLongMessage(chatId, text) {
  const clean = String(text || "").trim() || "...";
  for (let i = 0; i < clean.length; i += 3800) {
    await tgApi("sendMessage", { chat_id: chatId, text: clean.slice(i, i + 3800) });
  }
}

async function handleUpdate(update) {
  const msg = update && update.message;
  if (!msg || !msg.chat) return;
  const chatId = msg.chat.id;
  const text = String(msg.text || "").trim();
  if (!text) return;

  const am = isAmharic(text);
  const session = getSession(chatId);

  if (text === "/start") {
    session.step = "awaiting_id";
    session.pendingId = null;
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "???? ?? Ethio Uni Hub AI Bot ???? ??! / Welcome!\n\n???? Student ID ???? / Please enter your Student ID:",
    });
    return;
  }

  if (text === "/login") {
    session.step = "awaiting_id";
    session.pendingId = null;
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "???? Student ID ???? / Enter your Student ID:",
    });
    return;
  }

  if (text === "/logout") {
    session.step = "idle";
    session.pendingId = null;
    session.token = null;
    session.student = null;
    session.history = [];
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "????? / Logged out. ????? /start ????",
    });
    return;
  }

  if (text === "/help") {
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "????? / Commands:\n/start - ???? (Login)\n/logout - ???? (Logout)\n\n?? ????? ?????? (INU) ????? ??? ??????? ?????",
    });
    return;
  }

  if (session.step === "awaiting_id") {
    session.pendingId = text;
    session.step = "awaiting_password";
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "??? Password ???? / Now enter your Password:",
    });
    return;
  }

  if (session.step === "awaiting_password") {
    await tgApi("sendChatAction", { chat_id: chatId, action: "typing" });
    const auth = await loginStudent(session.pendingId, text);
    if (auth.ok) {
      session.step = "authenticated";
      session.token = auth.token;
      session.student = auth.student;
      session.pendingId = null;
      await tgApi("sendMessage", {
        chat_id: chatId,
        text: `????? (Logged in): ${auth.student.full_name} (${auth.student.institution_student_id})`,
      });
    } else {
      session.step = "awaiting_id";
      session.pendingId = null;
      await tgApi("sendMessage", {
        chat_id: chatId,
        text: am
          ? "????? Student ID ??? Password? ???? ????? Student ID ?????"
          : "Invalid Student ID or Password. Please enter your Student ID again:",
      });
    }
    return;
  }

  await tgApi("sendChatAction", { chat_id: chatId, action: "typing" });
  const reply = await askAiBackend(text, session);
  session.history.push({ role: "user", text }, { role: "assistant", text: reply });
  if (session.history.length > 12) {
    session.history = session.history.slice(-12);
  }
  await sendLongMessage(chatId, reply);
}

async function startPolling() {
  if (!BOT_TOKEN) {
    console.error("Missing TELEGRAM_BOT_TOKEN");
    return;
  }
  console.log("Telegram bot polling started...");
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

module.exports = { handleUpdate, startPolling, askAiBackend, loginStudent };
