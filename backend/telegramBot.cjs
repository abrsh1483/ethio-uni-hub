const crypto = require("crypto");

const DEFAULT_BOT_TOKEN = "9167868602:AAE4MDckHF_RZAqnUJ9UR3gvubIwfV575p8";
const DEFAULT_REGISTRAR_BASE = process.env.INU_REGISTRAR_URL || "http://172.16.2.3";
const GRADE_PATH = process.env.INU_GRADE_PATH || "/My-Grade";

// In-memory only (never persisted to DB or disk)
const pendingGradeSessions = new Map();
const botPollState = {
  offset: 0,
  running: false,
  lastError: null,
  lastUpdateAt: null,
};

function getBotToken() {
  return String(process.env.TELEGRAM_BOT_TOKEN || DEFAULT_BOT_TOKEN).trim();
}

function getRegistrarBaseUrl() {
  const raw = String(process.env.INU_REGISTRAR_URL || DEFAULT_REGISTRAR_BASE).trim();
  return raw.replace(/\/+$/, "");
}

function getGradeEndpointUrl() {
  const base = getRegistrarBaseUrl();
  const path = GRADE_PATH.startsWith("/") ? GRADE_PATH : `/${GRADE_PATH}`;
  return `${base}${path}`;
}

function getCurrentEatDateTime() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Addis_Ababa",
      dateStyle: "full",
      timeStyle: "medium",
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

function maskPassword(pw) {
  if (!pw) return "";
  if (pw.length <= 2) return "*".repeat(pw.length);
  return `${pw[0]}${"*".repeat(Math.min(pw.length - 2, 8))}${pw[pw.length - 1]}`;
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(tr|p|div|li|h[1-6]|br)>/gi, "\n")
    .replace(/<\/(td|th)>/gi, " | ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function extractCookies(res) {
  if (!res || !res.headers) return [];
  if (typeof res.headers.getSetCookie === "function") {
    return res.headers
      .getSetCookie()
      .map((c) => String(c).split(";")[0].trim())
      .filter(Boolean);
  }
  const single = res.headers.get("set-cookie");
  if (!single) return [];
  return single
    .split(/,(?=\s*[^;=]+=[^;=]+)/)
    .map((c) => String(c).split(";")[0].trim())
    .filter(Boolean);
}

function parseGradeRowsFromHtml(gradeHtml) {
  const rows = [];
  const trMatches = [...String(gradeHtml || "").matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  for (const tr of trMatches) {
    const cellMatches = [...tr[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)];
    const cells = cellMatches
      .map((m) => stripHtml(m[1]).replace(/\s*\|\s*/g, " ").trim())
      .filter((c) => c.length > 0);
    if (cells.length >= 3) {
      const joined = cells.join(" | ");
      if (/course\s*code/i.test(cells[0]) || /^s\.?\s*no$/i.test(cells[0])) continue;
      rows.push(joined);
    }
  }
  return rows;
}

async function fetchMyGradeFromRegistrar(username, password) {
  const baseUrl = getRegistrarBaseUrl();
  const gradePageUrl = getGradeEndpointUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  let cookies = [];

  try {
    // 1. Fetch initial /My-Grade or login page to obtain session cookie & form action
    const initialRes = await fetch(gradePageUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
    });
    cookies = [...new Set([...cookies, ...extractCookies(initialRes)])];
    let html = await initialRes.text();

    // 2. Submit credentials if registrar login form is returned
    const looksLikeLogin =
      /password/i.test(html) &&
      !/course\s*code/i.test(html) &&
      !/my\s*grades?/i.test(html);

    if (looksLikeLogin) {
      const hiddenInputs = [...html.matchAll(/<input[^>]*type=["']?hidden["']?[^>]*>/gi)];
      const form = new URLSearchParams();

      for (const h of hiddenInputs) {
        const tag = h[0];
        const nameMatch = tag.match(/name=["']([^"']+)["']/i);
        const valMatch = tag.match(/value=["']([^"']*)["']/i);
        if (nameMatch && nameMatch[1]) {
          form.set(nameMatch[1], valMatch ? valMatch[1] : "");
        }
      }

      const userFieldMatch = html.match(
        /<input[^>]*name=["']([^"']*(?:user|id|reg|student|login|email)[^"']*)["'][^>]*>/i
      );
      const passFieldMatch = html.match(
        /<input[^>]*type=["']?password["']?[^>]*name=["']([^"']+)["'][^>]*>/i
      );

      const userKey = userFieldMatch && userFieldMatch[1] ? userFieldMatch[1] : "username";
      const passKey = passFieldMatch && passFieldMatch[1] ? passFieldMatch[1] : "password";

      form.set(userKey, username);
      form.set(passKey, password);

      const actionMatch = html.match(/<form[^>]*action=["']([^"']*)["'][^>]*>/i);
      const postTarget =
        actionMatch && actionMatch[1]
          ? new URL(actionMatch[1], initialRes.url || baseUrl).toString()
          : initialRes.url || gradePageUrl;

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

    // 3. Request /My-Grade directly with session cookies
    const gradeRes = await fetch(gradePageUrl, {
      method: "GET",
      headers: cookies.length ? { Cookie: cookies.join("; ") } : {},
      redirect: "follow",
      signal: controller.signal,
    });
    const gradeHtml = await gradeRes.text();

    const parsedRows = parseGradeRowsFromHtml(gradeHtml);
    if (parsedRows.length > 0) {
      return {
        ok: true,
        sourceUrl: gradePageUrl,
        summary: parsedRows.join("\n"),
      };
    }

    if (/password/i.test(gradeHtml) && !/course\s*code/i.test(gradeHtml)) {
      return {
        ok: false,
        reason: "INVALID_CREDENTIALS",
        sourceUrl: gradePageUrl,
      };
    }

    const cleanedText = stripHtml(gradeHtml)
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 60)
      .join("\n");

    if (cleanedText) {
      return {
        ok: true,
        sourceUrl: gradePageUrl,
        summary: cleanedText,
      };
    }

    return {
      ok: false,
      reason: "EMPTY_GRADE_RESPONSE",
      sourceUrl: gradePageUrl,
    };
  } catch (err) {
    return {
      ok: false,
      reason: "NETWORK_UNREACHABLE",
      sourceUrl: gradePageUrl,
      error: err && err.message ? err.message : `Failed to reach ${gradePageUrl}`,
    };
  } finally {
    clearTimeout(timer);
  }
}

function buildMainKeyboard() {
  return {
    keyboard: [
      [{ text: "My Grade" }, { text: "INU Updates & Date" }],
      [{ text: "Ask INU Anything" }, { text: "Help" }],
    ],
    resize_keyboard: true,
  };
}


let campusService = null;
try {
  campusService = require("./campusAssistantService.cjs");
} catch {}

async function answerInuQuery(queryText, pool) {
  const q = String(queryText || "").trim();
  const lower = q.toLowerCase();
  const nowEat = getCurrentEatDateTime();
  const registrarEndpoint = getGradeEndpointUrl();

  if (campusService && typeof campusService.answerCampusQuery === "function") {
    try {
      const rawAnswer = await campusService.answerCampusQuery(q, pool);
      const dynamicAnswer = typeof rawAnswer === "object" && rawAnswer !== null
        ? (rawAnswer.answer || rawAnswer.text || rawAnswer.message || JSON.stringify(rawAnswer))
        : String(rawAnswer || "");
      const trimmed = dynamicAnswer.trim();
      if (
        trimmed &&
        trimmed !== "[object Promise]" &&
        !/^welcome!s*ask any question about injibara university/i.test(trimmed)
      ) {
        return `${trimmed}\n\nDate & Time (EAT): ${nowEat}`;
      }
    } catch {}
  }

  if (
    lower.includes("library") ||
    lower.includes("??-?????") ||
    lower.includes("?? ?????") ||
    lower.includes("book") ||
    lower.includes("study") ||
    lower.includes("read")
  ) {
    return [
      "Injibara University (INU) Library Info:",
      "- Location: Inside Injibara University main campus (Injibara, Awi Zone, Amhara Region, Ethiopia).",
      "- Purpose: Provides reading halls, reference books, textbooks, digital/e-resources, and quiet study spaces for students, lecturers, and researchers.",
      "- Tip: Check your department or campus library desk for current opening hours and borrowing rules.",
      `Date & Time (EAT): ${nowEat}`,
    ].join("\n");
  }

  if (
    lower.includes("what is inu") ||
    lower.includes("about inu") ||
    lower.includes("injibara university") ||
    lower.includes("where is inu") ||
    lower.includes("location") ||
    lower.includes("where") ||
    lower.includes("??") ||
    lower.includes("???? ??")
  ) {
    return [
      "Injibara University (INU) Overview:",
      "- Full Name: Injibara University (INU) ? public higher education institution in Ethiopia.",
      "- Location: Injibara town, Awi Zone, Amhara Region, Ethiopia (official site: https://www.inu.edu.et).",
      "- Academics & Campus: Offers undergraduate and postgraduate programs across colleges/faculties (such as Computing/IT, Engineering, Natural & Computational Sciences, Business & Economics, Agriculture, Social Sciences, Health, etc.), supported by campus libraries, dormitories, dining, clinic, and student portals.",
      `Date & Time (EAT): ${nowEat}`,
    ].join("\n");
  }

  if (
    lower.includes("date") ||
    lower.includes("time") ||
    lower.includes("??") ||
    lower.includes("???") ||
    lower.includes("update") ||
    lower.includes("???") ||
    lower.includes("news")
  ) {
    return [
      `Date & Time (EAT): ${nowEat}`,
      "Injibara University (INU) ? Ethio Uni Hub Status:",
      `- Registrar Grade Endpoint: ${registrarEndpoint}`,
      "- Portal & Telegram Bot (@ethio_uni_hub_1483_bot) are active.",
      "- Ask any question about INU (library, departments, registrar, grades, admissions, or campus life).",
    ].join("\n");
  }

  if (
    lower.includes("grade") ||
    lower.includes("???") ||
    lower.includes("???") ||
    lower.includes("registrar") ||
    lower.includes("172.16.2.3")
  ) {
    return [
      "INU My Grade Service:",
      "- Tap 'My Grade' or send /grade to fetch your taken courses and grades.",
      "- Enter your INU Registrar Username and Password step by step (never saved to DB or disk).",
      `- Endpoint: ${registrarEndpoint} (accessible on INU campus network/LAN/VPN or local server).`,
      `Date & Time (EAT): ${nowEat}`,
    ].join("\n");
  }

  return [
    `Injibara University (INU) Assistant`,
    `Your Question: ${q || "INU general inquiry"}`,
    "- INU is a public university located in Injibara, Awi Zone, Amhara Region, Ethiopia (https://www.inu.edu.et).",
    `- For grades via ${registrarEndpoint}, tap 'My Grade' or send /grade.`,
    "- Ask specific questions (e.g., library, departments, registrar, grades, date/updates) for targeted details.",
    `Date & Time (EAT): ${nowEat}`,
  ].join("\n");
}

async function sendTelegramMessage(token, chatId, text, extra = {}) {
  if (text && typeof text.then === "function") text = await text;
  if (typeof text === "object" && text !== null) text = text.text || text.message || JSON.stringify(text);
  text = String(text || "");
  const activeToken = String(token || getBotToken()).trim();
  if (!activeToken || !chatId) return null;

  const res = await fetch(`https://api.telegram.org/bot${activeToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      // Plain text avoids Markdown asterisk/underscore collision
      reply_markup: buildMainKeyboard(),
      ...extra,
    }),
  });

  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function processIncomingMessage(pool, defaultPassword, token, message) {
  const chatId = message?.chat?.id;
  if (!chatId) return;

  const text = String(message?.text || "").trim();
  const lower = text.toLowerCase();
  const activeToken = String(token || getBotToken()).trim();
  const nowEat = getCurrentEatDateTime();

  if (text === "/start" || lower === "help" || text === "/help") {
    pendingGradeSessions.delete(chatId);
    await sendTelegramMessage(
      activeToken,
      chatId,
      [
        `👋 *እንኳን ወደ Ethio Uni Hub (INU) ቦት በደህና መጡ!*`,
        `🕒 *ቀን እና ሰዓት (EAT):* ${nowEat}`,
        ``,
        `የምታገኟቸው አገልግሎቶች፦`,
        `1. *My Grade* (\`/grade\`) — ከ \`${getGradeEndpointUrl()}\` ትክክለኛ የግሬድ ውጤትዎን ማውጣት።`,
        `2. *INU Updates & Date* (\`/updates\`) — ወቅታዊ ቀን፣ ሰዓት እና የINU ዝመናዎች።`,
        `3. *Ask INU Anything* — ስለ INU ማንኛውንም ጥያቄ መጠየቅ።`,
      ].join("\n")
    );
    return;
  }

  if (text === "/cancel") {
    pendingGradeSessions.delete(chatId);
    await sendTelegramMessage(activeToken, chatId, "❌ የግሬድ ጥያቄ ተሰርዟል።");
    return;
  }

  if (text === "/grade" || lower === "my grade") {
    pendingGradeSessions.set(chatId, {
      step: "AWAIT_USERNAME",
      createdAt: Date.now(),
    });
    await sendTelegramMessage(
      activeToken,
      chatId,
      [
        `🎓 *INU My Grade (\`${getGradeEndpointUrl()}\`)*`,
        `እባክዎ የINU Registrar *Username* (ወይም Student ID) ይላኩ፦`,
        `_(ለመሰረዝ \`/cancel\` ይላኩ)_`,
      ].join("\n")
    );
    return;
  }

  const pending = pendingGradeSessions.get(chatId);
  if (pending && Date.now() - pending.createdAt > 5 * 60 * 1000) {
    pendingGradeSessions.delete(chatId);
  }

  const currentPending = pendingGradeSessions.get(chatId);
  if (currentPending && currentPending.step === "AWAIT_USERNAME") {
    if (!text || text.startsWith("/")) {
      await sendTelegramMessage(activeToken, chatId, "⚠️ እባክዎ ትክክለኛ Registrar Username ያስገቡ ወይም `/cancel` ይላኩ።");
      return;
    }
    pendingGradeSessions.set(chatId, {
      step: "AWAIT_PASSWORD",
      username: text,
      createdAt: Date.now(),
    });
    await sendTelegramMessage(
      activeToken,
      chatId,
      `🔐 Username: \`${text}\` ተቀምጧል።\nአሁን የINU Registrar *Password* ይላኩ፦`
    );
    return;
  }

  if (currentPending && currentPending.step === "AWAIT_PASSWORD") {
    const username = currentPending.username;
    const password = text || String(defaultPassword || "");
    pendingGradeSessions.delete(chatId);

    if (!password) {
      await sendTelegramMessage(activeToken, chatId, "⚠️ Password ባዶ መሆን የለበትም። እንደገና ለመጀመር *My Grade* ይጫኑ።");
      return;
    }

    await sendTelegramMessage(
      activeToken,
      chatId,
      `⏳ ከ \`${getGradeEndpointUrl()}\` የግሬድ ውጤት እየተወሰደ ነው...\nUsername: \`${username}\` | Password: \`${maskPassword(password)}\``
    );

    const result = await fetchMyGradeFromRegistrar(username, password);
    if (!result.ok) {
      if (result.reason === "INVALID_CREDENTIALS") {
        await sendTelegramMessage(
          activeToken,
          chatId,
          "❌ *የመግቢያ መረጃ ስህተት:* Registrar Username ወይም Password ትክክል አይደለም። እንደገና ለመሞከር *My Grade* ይጫኑ።"
        );
      } else {
        await sendTelegramMessage(
          activeToken,
          chatId,
          [
            `⚠️ *ከ ${result.sourceUrl} ማገናኘት አልተቻለም*`,
            `ይህ የዩኒቨርሲቲው ውስጣዊ IP (\`172.16.2.3\`) ስለሆነ ከክላውድ/ውጭ ኔትወርክ ሲጠየቅ ቀጥታ ላይደርስ ይችላል።`,
            `ዝርዝር: \`${result.error || result.reason}\``,
          ].join("\n")
        );
      }
      return;
    }

    const safeSummary = String(result.summary || "").slice(0, 3400);
    await sendTelegramMessage(
      activeToken,
      chatId,
      [
        `📊 *INU My Grade ውጤት (${username})*`,
        `🔗 ምንጭ: \`${result.sourceUrl}\``,
        `🕒 ቀን: ${nowEat}`,
        ``,
        "```text",
        safeSummary,
        "```",
      ].join("\n")
    );
    return;
  }

  if (text === "/updates" || lower === "inu updates & date") {
    await sendTelegramMessage(activeToken, chatId, await answerInuQuery("inu updates and date", pool));
    return;
  }

  if (lower === "ask inu anything") {
    await sendTelegramMessage(
      activeToken,
      chatId,
      `💬 ስለ INU ማንኛውንም ጥያቄዎን ወይም ዝመና የሚፈልጉትን ርዕስ እዚህ ይጻፉ።\n🕒 *ቀን እና ሰዓት (EAT):* ${nowEat}`
    );
    return;
  }

  const replyText = await answerInuQuery(text || "INU general update", pool);
  await sendTelegramMessage(activeToken, chatId, replyText);
}

function startTelegramBotPolling(pool, defaultPassword) {
  const token = getBotToken();
  if (!token) {
    console.warn("[telegramBot] No TELEGRAM_BOT_TOKEN found; polling skipped.");
    return;
  }
  if (botPollState.running) return;
  botPollState.running = true;

  const pollLoop = async () => {
    while (botPollState.running) {
      try {
        const res = await fetch(
          `https://api.telegram.org/bot${token}/getUpdates?timeout=25&offset=${botPollState.offset}`,
          { signal: AbortSignal.timeout(32000) }
        );
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.result)) {
          botPollState.lastError = null;
          for (const update of data.result) {
            botPollState.offset = Number(update.update_id) + 1;
            botPollState.lastUpdateAt = new Date().toISOString();
            if (update.message) {
              await processIncomingMessage(pool, defaultPassword, token, update.message);
            }
          }
        }
      } catch (err) {
        botPollState.lastError = err && err.message ? err.message : "Polling error";
        await new Promise((r) => setTimeout(r, 4000));
      }
    }
  };

  pollLoop();
}

function generateLinkCode() {
  return crypto.randomBytes(3).toString("hex").toUpperCase();
}

module.exports = {
  getBotToken,
  getRegistrarBaseUrl,
  getGradeEndpointUrl,
  fetchMyGradeFromRegistrar,
  processIncomingMessage,
  startTelegramBot: startTelegramBotPolling,
  startTelegramBotPolling,
  generateLinkCode,
  sendTelegramMessage,
};
