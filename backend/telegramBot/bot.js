const API_BASE = String(process.env.API_BASE || process.env.BACKEND_URL || "https://ethio-uni-hub.onrender.com/api").replace(/\/+$/, "");
const BOT_TOKEN = String(process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || "9167868602:AAE4MDckHF_RZAqnUJ9UR3gvubIwfV575p8").trim();

// Per-chat session state: { step, pendingId, token, student, history }
const sessions = new Map();

function getSession(chatId) {
  if (!sessions.has(chatId)) {
    sessions.set(chatId, {
      step: "idle", // "idle" | "awaiting_id" | "awaiting_password" | "authenticated"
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

async function tgApi(method, payload) {
  const url = "https://api.telegram.org/bot" + BOT_TOKEN + "/" + method;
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
    API_BASE + "/auth/login",
    root + "/api/auth/login",
    API_BASE + "/students/login",
    root + "/api/students/login",
    API_BASE + "/login",
    root + "/api/login",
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
          id: idClean,
          password: pwClean,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.token || data.student || data.user || data.id || data.student_id)) {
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
  const root = getBaseRoot();
  const endpoints = [API_BASE + "/ai/chat", root + "/api/ai/chat"];
  const unique = [...new Set(endpoints)];
  const student = session && session.student ? session.student : null;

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
          student,
          student_id: student ? student.student_id : null,
          history: (session && session.history ? session.history : []).slice(-6),
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply = data && (data.reply || data.answer || data.response || data.message);
      if (res.ok && reply) {
        return String(reply);
      }
    } catch {}
  }

  return isAmharic(text)
    ? "????? ??? ?AI ????? ?? ????? ??????? ???? ??? ???? ????? ?????"
    : "Sorry, I could not reach the AI assistant right now. Please try again in a moment.";
}

async function sendLongMessage(chatId, text) {
  const clean = String(text || "").trim() || "...";
  const chunks = [];
  for (let i = 0; i < clean.length; i += 3800) {
    chunks.push(clean.slice(i, i + 3800));
  }
  for (const chunk of chunks) {
    await tgApi("sendMessage", { chat_id: chatId, text: chunk });
  }
}

async function handleUpdate(update) {
  const msg = update && update.message;
  if (!msg || !msg.chat) return;
  const chatId = msg.chat.id;
  const text = String(msg.text || "").trim();
  if (!text) return;

  const session = getSession(chatId);

  if (text === "/start") {
    session.step = "awaiting_id";
    session.pendingId = null;
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "???? ?? Ethio Uni Hub AI Bot (@ethio_uni_hub_1483_bot) ???? ??! / Welcome!\n\n????? (Login) ???? Student ID ?? ???? (????? INU1600702):\nPlease enter your Student ID only:",
    });
    return;
  }

  if (text === "/login") {
    session.step = "awaiting_id";
    session.pendingId = null;
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "???? Student ID ?? ???? / Enter your Student ID only:",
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
      text: "????? (Logged out). ????? ????? /start ????",
    });
    return;
  }

  if (text === "/help") {
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "????? (Commands):\n/start - ?ID ?? Password ???? (Login)\n/logout - ???? (Logout)\n\n??? ??? ????? ??? ??????? ?? Injibara University (INU)? ???? ??? ??? ?????? ?AI ??? ?????",
    });
    return;
  }

  if (session.step === "awaiting_id") {
    session.pendingId = text;
    session.step = "awaiting_password";
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: "??? Password ?? ???? / Now enter your Password only:",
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
      const sName = auth.student.full_name || auth.student.student_id;
      const sId = auth.student.institution_student_id || auth.student.student_id;
      await tgApi("sendMessage", {
        chat_id: chatId,
        text: "???? ??? ????? (Logged in)!\n??? (Student): " + sName + " (" + sId + ")\n\n??? ?????? ?INU ???? ???? ???? ??? ?AI ??? ?????? ?? ??????? ???? ?????",
      });
    } else {
      session.step = "awaiting_id";
      session.pendingId = null;
      await tgApi("sendMessage", {
        chat_id: chatId,
        text: "????? ID ??? Password ?? (Invalid ID or Password)?\n???? ????? Student ID ?? ????:",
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

module.exports = { handleUpdate, startPolling, askAiBackend, loginStudent };