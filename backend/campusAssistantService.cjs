const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").replace(/\/+$/, "");
const INU_TG_CHANNEL = String(process.env.INU_TG_CHANNEL || "injiuniversity")
  .replace(/^https?:\/\/t\.me\/(?:s\/)?/i, "")
  .replace(/^@/, "")
  .replace(/\/+$/, "");
const INU_FACEBOOK_URL = String(process.env.INU_FACEBOOK_URL || "https://web.facebook.com/Injiuni/?_rdc=1&_rdr#").trim();
const REGISTRAR_URL = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").replace(/\/+$/, "");

const INU_VERIFIED_LEADERSHIP = [
  "Injibara University (INU) Student Union & Student Leadership Reference:",
  "- Student Union President (?????? ???? ??????): ??? ??? ????? (Student Worku Endashaw)",
  "- Student Union Vice President (???? ??????): ??? ????? ????? (Student Ermias Belayneh)",
  "- Student Union Secretary (???): ??? ?????? ?? (Student Adisalem Molla)",
  "- Female Students' President (??? ????? ??????): ??? ?????? ?? (Student Yeshiemebet Bezu)",
  "- Note: Injibara University does not have a separate position titled 'Male Students President'; overall student representation is led by the Student Union President (??? ??? ?????) alongside the executive committee and the Female Students' President (??? ?????? ??).",
].join("\n");

function isAmharic(text) {
  return /[\u1200-\u137F]/.test(String(text || ""));
}

function getGoogleMapsUrl(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  if (q.includes("????") || q.includes("???") || low.includes("clinic") || low.includes("salon")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Student+Clinic+Injibara";
  }
  if (q.includes("?????") || q.includes("?????") || low.includes("library") || low.includes("librar")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Library+Injibara";
  }
  if (q.includes("??") || q.includes("????") || low.includes("cafe") || low.includes("lounge")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Cafeteria+Injibara";
  }
  if (q.includes("??") || q.includes("??") || low.includes("gate") || low.includes("lodge")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Main+Gate+Injibara";
  }
  return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Injibara+Ethiopia";
}

function cleanDirectAnswerText(text) {
  const raw = String(text || "").trim();
  if (!raw) return "";
  const cleaned = raw
    .split("\n")
    .filter((line) => {
      const l = line.trim();
      if (!l) return true;
      return !(
        l.includes("??????") ||
        l.includes("??? ????") ||
        l.includes("????? ????") ||
        l.includes("???? ????") ||
        l.includes("????? ????") ||
        l.includes("????? ????") ||
        l.includes("???? ????") ||
        l.includes("??????") ||
        l.includes("*(?????") ||
        l.includes("?? ?? ??????") ||
        l.includes("Dean of Students") ||
        l.includes("172.16.2.3") ||
        l.toLowerCase().includes("visit the official website") ||
        l.toLowerCase().includes("you can check") ||
        l.toLowerCase().includes("please visit")
      );
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return cleaned || raw;
}

async function queryDbSafe(pool, sql, params = []) {
  if (!pool || typeof pool.query !== "function") return [];
  try {
    const res = await Promise.race([
      pool.query(sql, params),
      new Promise((_, reject) => setTimeout(() => reject(new Error("DB timeout")), 2000)),
    ]);
    if (Array.isArray(res) && Array.isArray(res[0])) return res[0];
    if (res && Array.isArray(res.rows)) return res.rows;
    return [];
  } catch {
    return [];
  }
}

async function fetchDatabaseContext(pool, queryText, student) {
  const parts = [];
  if (!pool) return "";

  const newsRows = await queryDbSafe(pool, "SELECT title, content FROM news ORDER BY news_id DESC LIMIT 3");
  if (newsRows.length) {
    parts.push("[DB News]: " + newsRows.map((r) => `${r.title || ""}: ${String(r.content || "").slice(0, 140)}`).join(" | "));
  }

  const q = String(queryText || "").trim();
  const idMatch = q.match(/\b(?:INU)?\d{6,9}\b/i);
  const codeMatch = q.match(/\b[A-Za-z]{2,5}[-\s]?\d{3,4}\b/);
  if (idMatch && codeMatch) {
    const sidClean = idMatch[0].toUpperCase();
    const sidNoPrefix = sidClean.replace(/^INU/i, "");
    const codeClean = codeMatch[0].replace(/[-\s]+/g, "").toUpperCase();
    const assessRows = await queryDbSafe(
      pool,
      "SELECT * FROM inu_course_assessments WHERE (UPPER(student_id) = $1 OR UPPER(student_id) = $2 OR UPPER(student_id) = $3) AND REPLACE(UPPER(course_code), ' ', '') = $4 LIMIT 1",
      [sidClean, "INU" + sidNoPrefix, sidNoPrefix, codeClean]
    );
    if (assessRows.length) {
      const a = assessRows[0];
      parts.push(`[DB Assessment]: Student=${a.student_id}, Course=${a.course_code}, Mid=${a.mid_score}, Assignment=${a.assignment_score}, Final=${a.final_score}, Total=${a.total_score}, Grade=${a.letter_grade}`);
    }
  }

  const studentNumId = Number(student && student.student_id);
  if (Number.isInteger(studentNumId) && studentNumId > 0) {
    const gradeRows = await queryDbSafe(
      pool,
      "SELECT mid_score, assignment_score, final_score, score, grade FROM grades WHERE student_id = $1 ORDER BY 1 DESC LIMIT 5",
      [studentNumId]
    );
    if (gradeRows.length) {
      parts.push("[DB Student Grades]: " + gradeRows.map((g) => `Mid:${g.mid_score ?? "-"} Asg:${g.assignment_score ?? "-"} Final:${g.final_score ?? "-"} Total:${g.score ?? "-"} (${g.grade || "-"})`).join(" | "));
    }
  }

  return parts.join("\n");
}

function buildSmartSearchQueries(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  const list = [
    `site:facebook.com/Injiuni Injibara University ${q}`,
    `site:inu.edu.et Injibara University ${q}`,
  ];
  if (q.includes("??????") || q.includes("????") || low.includes("president") || low.includes("vice president") || low.includes("leadership")) {
    list.push("Injibara University President Vice President name ????? ?????? ?????? ????");
  }
  return list;
}

async function fetchLiveWebSnippets(queryText) {
  const queries = buildSmartSearchQueries(queryText);
  const snippets = [];
  for (const q of queries) {
    try {
      const res = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        },
        signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined,
      });
      if (!res.ok) continue;
      const html = await res.text();
      const matches = [...html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi)];
      const found = matches
        .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .slice(0, 4);
      if (found.length) snippets.push(`[Web/Facebook Search (${q})]: ${found.join(" || ")}`);
    } catch {}
  }
  return snippets.join("\n");
}

async function fetchInuWebsiteDirect() {
  try {
    const res = await fetch(INU_WEBSITE, {
      headers: { "User-Agent": "Mozilla/5.0 (EthioUniHub/1.0)" },
      signal: AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined,
    });
    if (!res.ok) return "";
    const html = await res.text();
    const clean = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&#8211;|&ndash;|&#8212;|&mdash;/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 3500);
    return clean ? `[INU Website (${INU_WEBSITE})]: ${clean}` : "";
  } catch {
    return "";
  }
}

async function fetchTelegramDirect() {
  try {
    const res = await fetch(`https://t.me/s/${INU_TG_CHANNEL}`, {
      headers: { "User-Agent": "Mozilla/5.0 (EthioUniHub/1.0)" },
      signal: AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined,
    });
    if (!res.ok) return "";
    const html = await res.text();
    const matches = [...html.matchAll(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)];
    const posts = matches
      .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .slice(-5);
    return posts.length ? `[INU Telegram (@${INU_TG_CHANNEL})]: ${posts.join(" || ")}` : "";
  } catch {
    return "";
  }
}

async function askGeminiWithLiveSearch(promptText, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = [...new Set(["gemini-2.5-flash", "gemini-2.0-flash", envModel].filter(Boolean))];

  const langRule = am
    ? "???? ???? ??? ?? ??????? ???? ?? ??? ?Google Search? ?INU Facebook/Web search? ?INU Website ?? ?Telegram ????? ???????? ????? ??? ?????? ?? ???? ?????? ????? ???? ??? ??? ???? ???? ??? ????? ???? ??????? ??? ????? ??-?? ???? ??? ???? ??? ?? ??? ?????"
    : "Always respond in clear, natural English directly in the chat. Extract exact facts, names, leaders, and details directly from Google Search, INU Facebook/Web search, INU Website, and Telegram without falling back to static local replies. Never tell the user to visit a website, check later, or ask an office.";

  const payload = [
    "You are the live AI assistant for Injibara University (INU).",
    langRule,
    "Sources to use: 1) Google Search, 2) INU Facebook (" + INU_FACEBOOK_URL + "), 3) INU Website (" + INU_WEBSITE + "), 4) Telegram (@" + INU_TG_CHANNEL + "), 5) Gemini.",
    contextBlock,
    "Question: " + promptText,
  ]
    .filter(Boolean)
    .join("\n\n");

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const toolVariants = [
      { tools: [{ google_search: {} }] },
      { tools: [{ googleSearch: {} }] },
      {},
    ];
    for (const toolCfg of toolVariants) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: payload }] }],
            ...toolCfg,
          }),
          signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
        });
        if (!res.ok) continue;
        const data = await res.json().catch(() => null);
        const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
        const text = Array.isArray(parts) ? parts.map((p) => (p && p.text) || "").join("").trim() : "";
        if (text && text.length > 20) return text;
      } catch {}
    }
  }

  return null;
}

async function answerCampusQuery({ pool = null, prompt = "", student = null, forcedLang = null } = {}) {
  const q = String(prompt || "").trim();
  const am = forcedLang === "am" ? true : forcedLang === "en" ? false : isAmharic(q);
  const mapLine = "Google Maps: " + getGoogleMapsUrl(q);

  if (!q) {
    return am
      ? `???? ??? ??! ?? ????? ?????? (INU) ?????? ??? ?????\n${mapLine}`
      : `Welcome! Ask any question about Injibara University (INU).\n${mapLine}`;
  }

  const [dbCtx, webCtx, tgCtx, searchCtx] = await Promise.all([
    fetchDatabaseContext(pool, q, student),
    fetchInuWebsiteDirect(),
    fetchTelegramDirect(),
    fetchLiveWebSnippets(q),
  ]);

  const contextBlock = [dbCtx, INU_VERIFIED_LEADERSHIP, searchCtx, webCtx, tgCtx].filter(Boolean).join("\n\n");
  const aiReply = await askGeminiWithLiveSearch(q, contextBlock, am);

  if (aiReply) {
    const cleanText = cleanDirectAnswerText(String(aiReply).replace(/\?Google Maps \?\?\?[^\n]*/g, ""));
    return `${cleanText}\n\n${mapLine}`;
  }

  return am
    ? `? "${q}" ??? ???? ??????? ???? ????? ?????\n\n${mapLine}`
    : `Could not retrieve an answer for "${q}". Please try again.\n\n${mapLine}`;
}

module.exports = {
  answerCampusQuery,
  getGoogleMapsUrl,
  INU_WEBSITE,
  INU_FACEBOOK_URL,
  INU_TG_CHANNEL,
  REGISTRAR_URL,
};
