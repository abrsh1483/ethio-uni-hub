const { answerCampusQuery, INU_WEBSITE } = require("./campusAssistantService.cjs");

// chatId -> { studentId, institutionStudentId, fullName }
const linkedSessions = new Map();

function getBotToken() {
  return String(
    process.env.TELEGRAM_BOT_TOKEN ||
      process.env.BOT_TOKEN ||
      process.env.TELEGRAM_TOKEN ||
      ""
  ).trim();
}
const REGISTRAR_BASE_URL = process.env.INU_REGISTRAR_URL || "http://172.16.2.3";
const pendingGradeSessions = new Map();// chatId -> { step: "await_user" | "await_pass", username?: string, expiresAt: number }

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
    .replace(/<\/(tr|p|div|li|h[1-6]|br)>/gi, "\n")
    .replace(/<\/(tr|p|div|li|h[1-6]|br)>/gi, "\n")
p
div
li
h[1-6]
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
  const baseUrl = (process.env.INU_REGISTRAR_URL || "http://172.16.2.3").replace(/\/+$/, "");
const gradePageUrl = baseUrl + "/My-Grade";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    // 1. Load initial page or login page and collect cookies
    let res = await fetch(gradePageUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
    });
    let cookies = extractCookies(res);
    let html = await res.text();

    //If redirected to a login page, submit credentials (including ASP.NET hidden fields if present)
if (/password/i.test(html) && !/CourseCode/i.test(html)) {
      const hiddenFields = {};
      const hiddenRegex = /<input[^>]*type=["']hidden["'][^>]*name=["']([^"']+)["'][^>]*value=["']([^"']*)["'][^>]*>/gi;
      let hm;
      while ((hm = hiddenRegex.exec(html)) !== null) {
        hiddenFields[hm[1]] = hm[2];
      }

      const form = new URLSearchParams(hiddenFields);
      const userNames = ["username", "user", "student_id", "id", "login", "txtUsername", "txtUser", "UserName", "ctl00$MainContent$txtUserName", "ctl00$ContentPlaceHolder1$txtUsername"];
      const passNames = ["password", "pass", "pwd", "txtPassword", "txtPass", "Password", "ctl00$MainContent$txtPassword", "ctl00$ContentPlaceHolder1$txtPassword"];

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
      const postTarget = actionMatch && actionMatch[1]
        ? new URL(actionMatch[1], res.url).toString()

// FIXED_BROKEN_LINE:  baseUrl).toString()
        : (res.url 

// FIXED_BROKEN_LINE:  baseUrl);

// FIXED_BROKEN_LINE:       const postRes = await fetch(postTarget, {
// FIXED_BROKEN_LINE:         method: "POST",
// FIXED_BROKEN_LINE:         headers: {
// FIXED_BROKEN_LINE:           "Content-Type": "application/x-www-form-urlencoded",
// FIXED_BROKEN_LINE:           ...(cookies.length ? { Cookie: cookies.join("; ") } : {}),
// FIXED_BROKEN_LINE:         },
// FIXED_BROKEN_LINE:         body: form.toString(),
// FIXED_BROKEN_LINE:         redirect: "follow",
// FIXED_BROKEN_LINE:         signal: controller.signal,
// FIXED_BROKEN_LINE:       });
// FIXED_BROKEN_LINE:       cookies = [...new Set([...cookies, ...extractCookies(postRes)])];
// FIXED_BROKEN_LINE:       html = await postRes.text();
// FIXED_BROKEN_LINE:     }

    // 2. Navigate to /My-Grade to read all courses and grades
// FIXED_BROKEN_LINE:     const myGradeRes = await fetch(gradePageUrl, {
// FIXED_BROKEN_LINE:       method: "GET",
// FIXED_BROKEN_LINE:       headers: cookies.length ? { Cookie: cookies.join("; ") } : {},
// FIXED_BROKEN_LINE:       redirect: "follow",
// FIXED_BROKEN_LINE:       signal: controller.signal,
// FIXED_BROKEN_LINE:     });
// FIXED_BROKEN_LINE:     cookies = [...new Set([...cookies, ...extractCookies(myGradeRes)])];
// FIXED_BROKEN_LINE:     let gradeHtml = await myGradeRes.text();

    // If /My-Grade has a dropdown/option for All Taken Courses and posts back, parse rows directly
// FIXED_BROKEN_LINE: const rowMatches = [...gradeHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
// FIXED_BROKEN_LINE:     const parsedCourses = [];
// FIXED_BROKEN_LINE:     for (const rm of rowMatches) {
// FIXED_BROKEN_LINE:       const cells = [...rm[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)]
    .map((c) => stripHtml(c[1]).replace(/\s+/g, " ").trim())
// FIXED_BROKEN_LINE:         .filter((c) => c.length > 0);
// FIXED_BROKEN_LINE:       if (cells.length >= 4 && !/CourseCode/i.test(cells[0])) {
// FIXED_BROKEN_LINE:         parsedCourses.push(cells.join(" | "));
// FIXED_BROKEN_LINE:       }
// FIXED_BROKEN_LINE:     }

// FIXED_BROKEN_LINE:     if (parsedCourses.length > 0) {
// FIXED_BROKEN_LINE:       return {
// FIXED_BROKEN_LINE:         ok: true,
// FIXED_BROKEN_LINE:         summary: parsedCourses.join("\n"),
// FIXED_BROKEN_LINE:       };
// FIXED_BROKEN_LINE:     }

// FIXED_BROKEN_LINE:     if (/password/i.test(gradeHtml) && !/My Grades
// FIXED_BROKEN_LINE: CourseCode/i.test(gradeHtml)) {
// FIXED_BROKEN_LINE:       return { ok: false, reason: "INVALID_CREDENTIALS" };
// FIXED_BROKEN_LINE:     }

// FIXED_BROKEN_LINE:     const plainText = stripHtml(gradeHtml)
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 60)
// FIXED_BROKEN_LINE:       .join("\n");

// FIXED_BROKEN_LINE:     return {
// FIXED_BROKEN_LINE:       ok: true,
// FIXED_BROKEN_LINE:       summary: plainText || "",
// FIXED_BROKEN_LINE:     };
// FIXED_BROKEN_LINE:   } catch (err) {
// FIXED_BROKEN_LINE:     return {
      ok: false,
      reason: "NETWORK_UNREACHABLE",
      error: err && err.message ? err.message : "Failed to reach 172.16.2.3/My-Grade",
    };
  } finally {
    clearTimeout(timer);
  }
}

async function processIncomingMessage(pool, defaultPassword, token, message) {
  const chatId = message?.chat?.id;
  const text = String(message?.text || "").trim();
  if (!chatId || !text) return;

  if (text.startsWith("/start") 

 text.startsWith("/help")) {
    await sendMessage(
      token,
      chatId,
      "እንኳን ወደ Injibara University Campus Bot በደህና መጡ!\n" +
        `ኦፊሴላዊ ድረ-ገጽ፦ ${INU_WEBSITE}\n\n` +
        "ትዕዛዞች፦\n" +
        "• /login <Student_ID> <Password> | <Full_Name> — መግባት\n" +
        "• /results — ሁሉንም የተለቀቁ ውጤቶችና ደረጃዎች ማየት\n" +
        "• /results <Course_Code> — የአንድ ኮርስ ውጤትና ደረጃ ማየት\n" +
        "• /dates — የምዝገባ፣ Mid እና Final ቀናት ማየት\n" +
        "• /courses — የተመዘገቡባቸው ኮርሶች ማየት\n" +
        "• /logout — መውጣት\n\n" +
        "ከገቡ በኋላ የካምፓስ ጥያቄዎችን ብቻ በቀጥታ መጠየቅ ይችላሉ (ሁልጊዜ የዘመነ መረጃ ይቀርባል)።"
    );
    return;
  }

  if (text.startsWith("/website") 

 text.startsWith("/link")) {
    await sendMessage(
      token,
      chatId,
      `የእንጅባራ ዩኒቨርሲቲ ኦፊሴላዊ ድረ-ገጽ፦\n${INU_WEBSITE}`
    );
    return;
  }

  if (text.startsWith("/login")) {
const rawArgs = text.replace(/^\/login\s*/i, "");
    const reply = await handleLoginCommand(pool, defaultPassword, chatId, rawArgs);
    await sendMessage(token, chatId, reply);
    return;
  }

  if (text.startsWith("/logout")) {
    linkedSessions.delete(String(chatId));
    await sendMessage(token, chatId, "ከአካውንትዎ ወጥተዋል።");
    return;
  }

  if (text.startsWith("/results")) {
const courseFilter = text.replace(/^\/results\s*/i, "").trim();
    const reply = await handleResultsCommand(pool, chatId, courseFilter);
    await sendMessage(token, chatId, reply);
    return;
  }

  if (text.startsWith("/dates")) {
    const reply = await handleDatesCommand(pool, chatId);
    await sendMessage(token, chatId, reply);
    return;
  }

  if (text.startsWith("/courses")) {
    const reply = await handleCoursesCommand(pool, chatId);
    await sendMessage(token, chatId, reply);
    return;
  }

  const pending = getPendingGrade(chatId);
  if (text === "/cancel") {
    clearPendingGrade(chatId);
    await sendMessage(token, chatId, "?    ");
    return;
  }

  if (pending) {
    if (pending.step === "await_user") {
      const regUser = text.trim();
      if (!regUser) {
        await sendMessage(token, chatId, "? ? ?Registrar Username ? (? INU1600702)?");
        return;
      }
      setPendingGrade(chatId, { step: "await_pass", username: regUser });
      await sendMessage(
        token,
        chatId,
        " ?Registrar Password ? (  password ? ?  "
      );
      return;
    }

    if (pending.step === "await_pass") {
      const regUser = pending.username;
      const regPass = text.trim();
      clearPendingGrade(chatId);
      await sendMessage(token, chatId, "በ http://172.16.2.3 (INU Registrar) በመግባት የሴሚስተር ውቄትዎን በማፈላለግ ላይ ነኝ...");
      const result = await fetchRegistrarGradeFrom172(regUser, regPass);
      if (result.ok) {
        await sendMessage(
          token,
          chatId,
          "?? ???? ???? ??? (" + regUser + "):\n\n" + String(result.summary || "").slice(0, 3500),
          { reply_markup: { keyboard: [[{ text: "My Grade" }, { text: "/courses" }], [{ text: "/dates" }, { text: "/help" }]], resize_keyboard: true } }
        );
      } else if (result.reason === "INVALID_CREDENTIALS") {
        await sendMessage(
          token,
          chatId,
          "?? ?Registrar Username ??? Password ????? ??? My Grade? ????? ????",
          { reply_markup: { keyboard: [[{ text: "My Grade" }, { text: "/courses" }], [{ text: "/dates" }, { text: "/help" }]], resize_keyboard: true } }
        );
      } else {
        await sendMessage(
          token,
          chatId,
          "?? ? http://172.16.2.3/My-Grade ?? ????? ??????? ????? Wi-Fi/LAN ?????? ??????",
{ reply_markup: { keyboard: [[{ text: "My Grade" }, { text: "/courses" }], [{ text: "/dates" }, { text: "/help" }]], resize_keyboard: true } }
        );
      }

  if (text === "My Grade" 

 text.startsWith("/grade") 

 text.toLowerCase().includes("grade") 

 text.includes("???")) {
      const regUser = parts[1];
      const regPass = parts.slice(2).join(" ");
      await sendMessage(token, chatId, "? http://172.16.2.3/My-Grade ");
      const result = await fetchRegistrarGradeFrom172(regUser, regPass);
      if (result.ok) {
        await sendMessage(token, chatId, `"My Grade" }, { text: "/courses" }], [{ text: "/dates" }, { text: "/help" }]], resize_keyboard: true } });
      } else {
        await sendMessage(
          token,
          chatId,
          result.reason === "INVALID_CREDENTIALS"
            ? ""
            : "",
          { reply_markup: { keyboard: [[{ text: "My Grade" }, { text: "/courses" }], [{ text: "/dates" }, { text: "/help" }]], resize_keyboard: true } }
        );
      }
      return;
    }
    setPendingGrade(chatId, { step: "await_user" });
    await sendMessage(
      token,
      chatId,
      "",
      { reply_markup: { keyboard: [[{ text: "My Grade" }, { text: "/courses" }], [{ text: "/dates" }, { text: "/help" }]], resize_keyboard: true } }
    );
    return;
  } else {
        await sendMessage(
          token,
          chatId,
          result.reason === "INVALID_CREDENTIALS"
            ? ""
            : ""
        );
      }
      return;
    }
    setPendingGrade(chatId, { step: "await_user" });
    await sendMessage(
      token,
      chatId,
      ""
    );
    return;
  }


  // ተማሪው መግባቱን ማረጋገጥ እና የዘመነ የዳታቤዝ መረጃ መውሰድ
  const freshStudent = await getAuthenticatedStudent(pool, chatId);
  if (!freshStudent) {
    await sendMessage(
      token,
      chatId,
      "እባክዎ መጀመሪያ በ Student ID፣ Password እና Full Name ይግቡ፦\n" +
        "/login <Student_ID> <Password> | <Full_Name>"
    );
    return;
  }

  if (!isCampusOnlyQuery(text)) {
    await sendMessage(
      token,
      chatId,
      "ይህ ቦት ከInjibara University ካምፓስ፣ ከምዝገባ/ፈተና ቀናት እና ከውጤቶችዎ ጋር የተያያዙ የዘመነ መረጃዎችን ብቻ ይመልሳል።"
    );
    return;
  }

  const aiReply = await answerCampusQuery({
    pool,
    prompt: text,
    student: freshStudent,
    forcedLang: null,
  });
  await sendMessage(token, chatId, aiReply);
}

async function pollLoop(pool, defaultPassword, token, offset = 0) {
  let nextOffset = offset;
  while (true) {
    try {
      const updates = await telegramApi(token, "getUpdates", {
        offset: nextOffset,
        timeout: 25,
        allowed_updates: ["message"],
      });

      if (Array.isArray(updates)) {
        for (const upd of updates) {
          nextOffset = Number(upd.update_id) + 1;
          if (upd.message) {
            await processIncomingMessage(pool, defaultPassword, token, upd.message);
          }
        }
      }
    } catch (err) {
      console.error("Telegram bot polling error:", err.message);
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
      pool: poolOrOptions.pool,
      defaultPassword: poolOrOptions.defaultPassword 

 defaultPassword,
    };
  }
  return { pool: null, defaultPassword };
}

function startTelegramBot(poolOrOptions, defaultPassword = "stud123") {
  const token = getBotToken();
  if (!token) {
    console.warn("TELEGRAM_BOT_TOKEN not set in .env — Telegram bot disabled.");
    return;
  }

  const { pool, defaultPassword: resolvedDefaultPassword } = normalizeBotOptions(
    poolOrOptions,
    defaultPassword
  );

  if (!pool 

 typeof pool.query !== "function") {
    console.warn("Telegram bot skipped: valid MySQL pool was not provided.");
    return;
  }

  console.log("Starting Injibara University Telegram Bot...");
  pollLoop(pool, resolvedDefaultPassword, token, 0).catch((err) => {
    console.error("Telegram bot fatal error:", err.message);
  });
}

module.exports = { startTelegramBot };