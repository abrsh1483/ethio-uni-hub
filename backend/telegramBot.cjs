const { answerCampusQuery, getGoogleMapsUrl, INU_WEBSITE } = require("./campusAssistantService.cjs");

const linkedSessions = new Map();
const pendingGradeSessions = new Map();

function getBotToken() {
  return String(
    process.env.TELEGRAM_BOT_TOKEN ||
      process.env.BOT_TOKEN ||
      process.env.TELEGRAM_TOKEN ||
      ""
  ).trim();
}

function isAmharic(text) {
  return /[\u1200-\u137F]/.test(String(text || ""));
}

async function telegramApi(token, method, payload) {
  const url = `https://api.telegram.org/bot${token}/${method}`;
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 15000) : null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload || {}),
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });
    return await res.json().catch(() => ({}));
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function sendMessage(token, chatId, text, extra = {}) {
  const clean = String(text || "").trim() || "...";
  for (let i = 0; i < clean.length; i += 3800) {
    await telegramApi(token, "sendMessage", {
      chat_id: chatId,
      text: clean.slice(i, i + 3800),
      ...extra,
    });
  }
}

function setPendingGrade(chatId, data) {
  pendingGradeSessions.set(String(chatId), { ...data, expiresAt: Date.now() + 3 * 60 * 1000 });
}

function getPendingGrade(chatId) {
  const key = String(chatId);
  const item = pendingGradeSessions.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    pendingGradeSessions.delete(key);
    return null;
  }
  return item;
}

function clearPendingGrade(chatId) {
  pendingGradeSessions.delete(String(chatId));
}

function extractCookies(res) {
  if (typeof res.headers.getSetCookie === "function") {
    return res.headers.getSetCookie().map((c) => c.split(";")[0]).filter(Boolean);
  }
  const raw = res.headers.get("set-cookie");
  if (!raw) return [];
  return raw.split(/,(?=[^ ;]+=[^ ;]+)/).map((c) => c.split(";")[0]).filter(Boolean);
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi, "\n")
    .replace(/<\/(td|th)>/gi, " | ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

async function fetchRegistrarGradeFrom172(username, password) {
  const baseUrl = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").replace(/\/+$/, "");
  const gradePageUrl = `${baseUrl}/My-Grade`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);

  try {
    let res = await fetch(gradePageUrl, { method: "GET", redirect: "follow", signal: controller.signal });
    let cookies = extractCookies(res);
    let html = await res.text();

    if (/password/i.test(html) && !/CourseCode/i.test(html)) {
      const form = new URLSearchParams();
      const hiddenRegex = /<input[^>]*type=["']hidden["'][^>]*name=["']([^"']+)["'][^>]*value=["']([^"']*)["'][^>]*>/gi;
      let hm;
      while ((hm = hiddenRegex.exec(html)) !== null) {
        form.set(hm[1], hm[2]);
      }

      const userNames = ["username", "user", "student_id", "id", "login", "txtUsername", "txtUser", "UserName"];
      const passNames = ["password", "pass", "pwd", "txtPassword", "txtPass", "Password"];

      let setU = false;
      let setP = false;
      for (const n of userNames) {
        if (html.toLowerCase().includes(n.toLowerCase())) {
          form.set(n, username);
          setU = true;
        }
      }
      for (const n of passNames) {
        if (html.toLowerCase().includes(n.toLowerCase())) {
          form.set(n, password);
          setP = true;
        }
      }
      if (!setU) form.set("username", username);
      if (!setP) form.set("password", password);

      const actionMatch = html.match(/<form[^>]*action=["']([^"']*)["'][^>]*>/i);
      const postTarget = actionMatch && actionMatch[1] ? new URL(actionMatch[1], res.url || baseUrl).toString() : res.url || baseUrl;

      const postRes = await fetch(postTarget, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          ...(cookies.length ? { Cookie: cookies.join("; ") } : {}),
        },
        body: form.toString(),
        redirect: "follow",
        signal: controller.signal,
      });
      cookies = [...new Set([...cookies, ...extractCookies(postRes)])];
      html = await postRes.text();
    }

    const gradeRes = await fetch(gradePageUrl, {
      method: "GET",
      headers: cookies.length ? { Cookie: cookies.join("; ") } : {},
      redirect: "follow",
      signal: controller.signal,
    });
    const gradeHtml = await gradeRes.text();

    const rows = [...gradeHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    const parsed = [];
    for (const r of rows) {
      const cells = [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)]
        .map((c) => stripHtml(c[1]).replace(/\s+/g, " ").trim())
        .filter(Boolean);
      if (cells.length >= 4 && !/CourseCode/i.test(cells[0])) {
        parsed.push(cells.join(" | "));
      }
    }

    if (parsed.length > 0) return { ok: true, summary: parsed.join("\n") };
    if (/password/i.test(gradeHtml) && !/CourseCode/i.test(gradeHtml)) return { ok: false, reason: "INVALID_CREDENTIALS" };

    const plain = stripHtml(gradeHtml).split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 60).join("\n");
    return { ok: true, summary: plain || "No grade rows found." };
  } catch (err) {
    return { ok: false, reason: "NETWORK_UNREACHABLE", error: err && err.message ? err.message : "Network error" };
  } finally {
    clearTimeout(timer);
  }
}

async function handleLoginCommand(pool, defaultPassword, chatId, rawArgs) {
  const [leftPart, namePart] = String(rawArgs || "").split("|");
  const tokens = String(leftPart || "").trim().split(/\s+/).filter(Boolean);
  const studentId = tokens[0] || "";
  const password = tokens[1] || defaultPassword;
  const fullName = String(namePart || studentId).trim();

  if (!studentId) {
    return "????? / Usage:\n/login <Student_ID> <Password> | <Full_Name>";
  }

  let dbStudent = null;
  if (pool && typeof pool.query === "function") {
    try {
      const res = await pool.query(
        "SELECT * FROM students WHERE UPPER(student_id) = UPPER($1) OR UPPER(institution_student_id) = UPPER($1) LIMIT 1",
        [studentId]
      );
      if (res && Array.isArray(res.rows) && res.rows[0]) dbStudent = res.rows[0];
    } catch {}
  }

  const sessionObj = {
    student_id: (dbStudent && dbStudent.student_id) || studentId,
    institution_student_id: (dbStudent && dbStudent.institution_student_id) || studentId,
    full_name: (dbStudent && dbStudent.full_name) || fullName,
    department: (dbStudent && dbStudent.department) || "",
    year: (dbStudent && dbStudent.year) || "",
    semester: (dbStudent && dbStudent.semester) || "",
    passwordUsed: password,
  };

  linkedSessions.set(String(chatId), sessionObj);
  return `????? (Logged in): ${sessionObj.full_name} (${sessionObj.institution_student_id})`;
}

async function handleResultsCommand(pool, chatId, courseFilter) {
  const sess = linkedSessions.get(String(chatId));
  const studentId = sess ? sess.institution_student_id || sess.student_id : "";
  if (!studentId) {
    return "???? ????? ??? / Please login first: /login <Student_ID> <Password>";
  }
  if (!pool || typeof pool.query !== "function") {
    return "Database is not configured.";
  }

  try {
    const res = courseFilter
      ? await pool.query(
          "SELECT * FROM inu_course_assessments WHERE UPPER(student_id) = UPPER($1) AND REPLACE(UPPER(course_code), ' ', '') = REPLACE(UPPER($2), ' ', '')",
          [studentId, courseFilter]
        )
      : await pool.query("SELECT * FROM inu_course_assessments WHERE UPPER(student_id) = UPPER($1)", [studentId]);

    const rows = res && Array.isArray(res.rows) ? res.rows : [];
    if (!rows.length) {
      return `??? ??? ?????? / No published results found for ${studentId}${courseFilter ? " (" + courseFilter + ")" : ""}.`;
    }

    return rows
      .map((r) => `${r.course_code}: Mid=${r.mid_score ?? "-"}, Asg=${r.assignment_score ?? "-"}, Final=${r.final_score ?? "-"}, Total=${r.total_score ?? "-"} (${r.letter_grade || "-"})`)
      .join("\n");
  } catch {
    return "Error reading assessment results from database.";
  }
}

async function handleDatesCommand(pool, chatId) {
  const sess = linkedSessions.get(String(chatId)) || null;
  return await answerCampusQuery({
    pool,
    prompt: "?????? ???? ?? ?????? ??? ??? ??? / Registration and exam dates",
    student: sess,
  });
}

async function handleCoursesCommand(pool, chatId) {
  const sess = linkedSessions.get(String(chatId)) || null;
  return await answerCampusQuery({
    pool,
    prompt: "???? ?? ?????? ??? / Course and program information",
    student: sess,
  });
}

async function processIncomingMessage(pool, defaultPassword, token, message) {
  const chatId = message?.chat?.id;
  const text = String(message?.text || "").trim();
  if (!chatId || !text) return;

  const am = isAmharic(text);
  const keyboardMarkup = {
    reply_markup: {
      keyboard: [
        [{ text: "My Grade" }, { text: "/courses" }],
        [{ text: "/dates" }, { text: "/help" }],
      ],
      resize_keyboard: true,
    },
  };

  if (text.startsWith("/start") || text.startsWith("/help")) {
    await sendMessage(
      token,
      chatId,
      "???? ?? Injibara University Campus Bot ???? ??! / Welcome to Injibara University Campus Bot!\n" +
        `Website: ${INU_WEBSITE}\n` +
        `Map: ${getGoogleMapsUrl("Injibara University")}\n\n` +
        "Commands:\n" +
        "? /login <Student_ID> <Password> | <Full_Name>\n" +
        "? /results [Course_Code]\n" +
        "? /dates\n" +
        "? /courses\n" +
        "? /logout\n" +
        "? My Grade (or /grade)",
      keyboardMarkup
    );
    return;
  }

  if (text.startsWith("/website") || text.startsWith("/link")) {
    await sendMessage(token, chatId, `${INU_WEBSITE}\n${getGoogleMapsUrl(text)}`, keyboardMarkup);
    return;
  }

  if (text.startsWith("/login")) {
    const reply = await handleLoginCommand(pool, defaultPassword, chatId, text.replace(/^\/login\s*/i, ""));
    await sendMessage(token, chatId, reply, keyboardMarkup);
    return;
  }

  if (text.startsWith("/logout")) {
    linkedSessions.delete(String(chatId));
    clearPendingGrade(chatId);
    await sendMessage(token, chatId, am ? "??????? ??????" : "You have logged out.", keyboardMarkup);
    return;
  }

  if (text === "/cancel") {
    clearPendingGrade(chatId);
    await sendMessage(token, chatId, am ? "??????" : "Cancelled.", keyboardMarkup);
    return;
  }

  if (text.startsWith("/results")) {
    const reply = await handleResultsCommand(pool, chatId, text.replace(/^\/results\s*/i, "").trim());
    await sendMessage(token, chatId, reply, keyboardMarkup);
    return;
  }

  if (text.startsWith("/dates")) {
    const reply = await handleDatesCommand(pool, chatId);
    await sendMessage(token, chatId, reply, keyboardMarkup);
    return;
  }

  if (text.startsWith("/courses")) {
    const reply = await handleCoursesCommand(pool, chatId);
    await sendMessage(token, chatId, reply, keyboardMarkup);
    return;
  }

  const pending = getPendingGrade(chatId);
  if (pending) {
    if (pending.step === "await_user") {
      const regUser = text.trim();
      if (!regUser) {
        await sendMessage(token, chatId, "???? Registrar Username / Student ID ???? / Enter Registrar Username:", keyboardMarkup);
        return;
      }
      setPendingGrade(chatId, { step: "await_pass", username: regUser });
      await sendMessage(token, chatId, "??? Registrar Password ???? / Now enter Registrar Password:", keyboardMarkup);
      return;
    }

    if (pending.step === "await_pass") {
      const regUser = pending.username;
      const regPass = text.trim();
      clearPendingGrade(chatId);
      await sendMessage(token, chatId, "? http://172.16.2.3/My-Grade ????? ??... / Checking http://172.16.2.3/My-Grade...");
      const result = await fetchRegistrarGradeFrom172(regUser, regPass);
      if (result.ok) {
        await sendMessage(token, chatId, `My Grade (${regUser}):\n\n${String(result.summary || "").slice(0, 3500)}`, keyboardMarkup);
      } else if (result.reason === "INVALID_CREDENTIALS") {
        await sendMessage(token, chatId, "????? Username ??? Password / Invalid Registrar credentials.", keyboardMarkup);
      } else {
        await sendMessage(token, chatId, "? http://172.16.2.3/My-Grade ?? ????? ?????? (?INU LAN/VPN ????) / Cannot reach 172.16.2.3/My-Grade.", keyboardMarkup);
      }
      return;
    }
  }

  if (text === "My Grade" || text.startsWith("/grade")) {
    setPendingGrade(chatId, { step: "await_user" });
    await sendMessage(
      token,
      chatId,
      "???? ?INU Registrar Username (Student ID) ???? (/cancel ?????) / Enter Registrar Username (/cancel to stop):",
      keyboardMarkup
    );
    return;
  }

  const sess = linkedSessions.get(String(chatId)) || null;
  const aiReply = await answerCampusQuery({
    pool,
    prompt: text,
    student: sess,
    forcedLang: am ? "am" : "en",
  });
  await sendMessage(token, chatId, aiReply, keyboardMarkup);
}

async function pollLoop(pool, defaultPassword, token, offset = 0) {
  let nextOffset = offset;
  while (true) {
    try {
      const res = await telegramApi(token, "getUpdates", {
        offset: nextOffset,
        timeout: 25,
        allowed_updates: ["message"],
      });
      const updates = res && Array.isArray(res.result) ? res.result : [];
      for (const upd of updates) {
        nextOffset = Number(upd.update_id) + 1;
        if (upd.message) {
          await processIncomingMessage(pool, defaultPassword, token, upd.message);
        }
      }
    } catch (err) {
      console.error("Telegram bot polling error:", err && err.message ? err.message : err);
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
}

function normalizeBotOptions(poolOrOptions, defaultPassword = "stud123") {
  if (poolOrOptions && typeof poolOrOptions.query === "function") {
    return { pool: poolOrOptions, defaultPassword };
  }
  if (poolOrOptions && typeof poolOrOptions === "object") {
    return {
      pool: poolOrOptions.pool || null,
      defaultPassword: poolOrOptions.defaultPassword || defaultPassword,
    };
  }
  return { pool: null, defaultPassword };
}

let botStarted = false;
function startTelegramBot(poolOrOptions, defaultPassword = "stud123") {
  if (botStarted) return;
  botStarted = true;
  const token = getBotToken();
  if (!token) {
    console.warn("TELEGRAM_BOT_TOKEN not set ? Telegram bot disabled.");
    return;
  }
  const { pool, defaultPassword: resolvedPassword } = normalizeBotOptions(poolOrOptions, defaultPassword);
  console.log("Starting Injibara University Telegram Bot...");
  pollLoop(pool, resolvedPassword, token, 0).catch((err) => {
    console.error("Telegram bot fatal error:", err && err.message ? err.message : err);
  });
}

module.exports = {
  startTelegramBot,
  processIncomingMessage,
  fetchRegistrarGradeFrom172,
};
