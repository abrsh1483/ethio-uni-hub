const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").trim().replace(/\/+$/, "");
const INU_TG_RAW = String(process.env.INU_TG_CHANNEL || "https://t.me/s/injiuniversity").trim();
const INU_TG_CHANNEL = INU_TG_RAW
  .replace(/^https?:\/\/t\.me\/(?:s\/)?/i, "")
  .replace(/^@/, "")
  .replace(/\/+$/, "");
const INU_TG_URL = INU_TG_RAW.startsWith("http") ? INU_TG_RAW : `https://t.me/s/${INU_TG_CHANNEL}`;
const INU_FACEBOOK_URL = String(process.env.INU_FACEBOOK_URL || "https://web.facebook.com/Injiuni/?_rdc=1&_rdr#").trim();
const REGISTRAR_URL = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").trim().replace(/\/+$/, "");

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
        l.includes("*(?????") ||
        l.includes("?? ?? ??????") ||
        l.includes("Dean of Students") ||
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

function stripHtmlToText(html, maxLen = 4000) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#8211;|&ndash;|&#8212;|&mdash;/g, "-")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

async function fetchUrlTextSafe(url, maxLen = 3500, timeoutMs = 4500) {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9,am;q=0.8",
      },
      signal: AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined,
    });
    if (!res.ok) return "";
    const html = await res.text();
    return stripHtmlToText(html, maxLen);
  } catch {
    return "";
  }
}

async function fetchInuWebsiteDeep(queryText) {
  const q = String(queryText || "").toLowerCase();
  const base = INU_WEBSITE;
  const candidateUrls = new Set([base]);

  if (q.includes("??????") || q.includes("????") || q.includes("????") || q.includes("president") || q.includes("vice") || q.includes("leadership") || q.includes("admin")) {
    candidateUrls.add(`${base}/president-office/`);
    candidateUrls.add(`${base}/office-of-the-president/`);
    candidateUrls.add(`${base}/administration/`);
    candidateUrls.add(`${base}/about-us/`);
    candidateUrls.add(`${base}/vice-presidents/`);
  }
  if (q.includes("??") || q.includes("??????") || q.includes("news") || q.includes("announcement") || q.includes("notice")) {
    candidateUrls.add(`${base}/news/`);
    candidateUrls.add(`${base}/announcements/`);
  }

  try {
    const homeRes = await fetch(base, {
      headers: { "User-Agent": "Mozilla/5.0 (EthioUniHub/1.0)" },
      signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined,
    });
    if (homeRes.ok) {
      const homeHtml = await homeRes.text();
      const linkMatches = [...homeHtml.matchAll(/href=["'](https?:\/\/(?:www\.)?inu\.edu\.et\/[^"'#?]+)["']/gi)];
      const keywords = ["president", "vice", "admin", "about", "leader", "registrar", "academic", "research", "news", "contact"];
      for (const m of linkMatches) {
        const u = m[1];
        if (keywords.some((k) => u.toLowerCase().includes(k))) {
          candidateUrls.add(u);
        }
        if (candidateUrls.size >= 6) break;
      }
    }
  } catch {}

  const urls = [...candidateUrls].slice(0, 6);
  const results = await Promise.all(
    urls.map(async (u) => {
      const txt = await fetchUrlTextSafe(u, 2800, 4500);
      return txt ? `[INU_WEBSITE_URL -> ${u}]: ${txt}` : "";
    })
  );
  return results.filter(Boolean).join("\n");
}

async function fetchTelegramDirect() {
  try {
    const res = await fetch(INU_TG_URL, {
      headers: { "User-Agent": "Mozilla/5.0 (EthioUniHub/1.0)" },
      signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined,
    });
    if (!res.ok) return "";
    const html = await res.text();
    const matches = [...html.matchAll(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)];
    const posts = matches
      .map((m) => stripHtmlToText(m[1], 700))
      .filter(Boolean)
      .slice(-8);
    return posts.length ? `[INU_TG_CHANNEL -> ${INU_TG_URL}]: ${posts.join(" || ")}` : "";
  } catch {
    return "";
  }
}

async function fetchFacebookAndWebSnippets(queryText) {
  const q = String(queryText || "").trim();
  const fbSlug = INU_FACEBOOK_URL.replace(/^https?:\/\/(?:www\.|web\.|m\.)?facebook\.com\//i, "").split(/[/?#]/)[0] || "Injiuni";
  const webHost = INU_WEBSITE.replace(/^https?:\/\/(?:www\.)?/i, "").split("/")[0] || "inu.edu.et";

  const queries = [
    `site:facebook.com/${fbSlug} ${q}`,
    `site:${webHost} ${q}`,
    `Injibara University ${q}`,
  ];

  const snippets = [];
  for (const sq of queries) {
    try {
      const res = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(sq)}`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        },
        signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined,
      });
      if (!res.ok) continue;
      const html = await res.text();
      const matches = [...html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi)];
      const found = matches
        .map((m) => stripHtmlToText(m[1], 450))
        .filter(Boolean)
        .slice(0, 4);
      if (found.length) snippets.push(`[Search (${sq})]: ${found.join(" || ")}`);
    } catch {}
  }

  const fbPublicText = await fetchUrlTextSafe(INU_FACEBOOK_URL, 2000, 3500);
  if (fbPublicText) {
    snippets.push(`[INU_FACEBOOK_URL -> ${INU_FACEBOOK_URL}]: ${fbPublicText}`);
  }

  return snippets.join("\n");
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
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();

  if (q.includes("???") || q.includes("??????") || low.includes("grade") || low.includes("result") || low.includes("registrar") || low.includes("gpa")) {
    parts.push(`[INU_REGISTRAR_URL]: ${REGISTRAR_URL}/My-Grade (Campus Intranet Student Grade & Registrar Portal)`);
  }

  if (!pool) return parts.join("\n");

  const newsRows = await queryDbSafe(pool, "SELECT title, content FROM news ORDER BY news_id DESC LIMIT 3");
  if (newsRows.length) {
    parts.push("[DB News]: " + newsRows.map((r) => `${r.title || ""}: ${String(r.content || "").slice(0, 140)}`).join(" | "));
  }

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

async function askGeminiWithLiveSearch(promptText, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = [...new Set([envModel, "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean))];

  const langRule = am
    ? "???? ???? ??? ?? ??????? ???? ?? ??? ????? INU_WEBSITE_URL (" + INU_WEBSITE + ")? INU_FACEBOOK_URL (" + INU_FACEBOOK_URL + ")? INU_TG_CHANNEL (" + INU_TG_URL + ")? INU_REGISTRAR_URL (" + REGISTRAR_URL + ") ????? ?Google Search ???? ?? ????? ????? ??????? ??? ?? ??? ??? ??? ??-?? ???? ??? ???? ??? ?? ??? ??? ????? ?????"
    : "Always respond in clear, natural English directly in the chat. Strictly reference and extract verified facts from INU_WEBSITE_URL (" + INU_WEBSITE + "), INU_FACEBOOK_URL (" + INU_FACEBOOK_URL + "), INU_TG_CHANNEL (" + INU_TG_URL + "), INU_REGISTRAR_URL (" + REGISTRAR_URL + "), and Google Search grounding. Never tell the user to visit a website or ask an office.";

  const payload = [
    "You are the official AI assistant for Injibara University (INU).",
    langRule,
    "Configured Official Environment Links:",
    "- INU_WEBSITE_URL: " + INU_WEBSITE,
    "- INU_FACEBOOK_URL: " + INU_FACEBOOK_URL,
    "- INU_TG_CHANNEL: " + INU_TG_URL,
    "- INU_REGISTRAR_URL: " + REGISTRAR_URL,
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
          signal: AbortSignal.timeout ? AbortSignal.timeout(13000) : undefined,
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

  const [dbCtx, webCtx, tgCtx, fbSearchCtx] = await Promise.all([
    fetchDatabaseContext(pool, q, student),
    fetchInuWebsiteDeep(q),
    fetchTelegramDirect(),
    fetchFacebookAndWebSnippets(q),
  ]);

  const contextBlock = [dbCtx, INU_VERIFIED_LEADERSHIP, webCtx, tgCtx, fbSearchCtx].filter(Boolean).join("\n\n");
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
  INU_TG_URL,
  REGISTRAR_URL,
};
