const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").replace(/\/+$/, "");
const INU_TG_CHANNEL = String(process.env.INU_TG_CHANNEL || "injiuniversity")
  .replace(/^https?:\/\/t\.me\/(?:s\/)?/i, "")
  .replace(/^@/, "")
  .replace(/\/+$/, "");
const INU_FACEBOOK_URL = String(process.env.INU_FACEBOOK_URL || "https://web.facebook.com/Injiuni/?_rdc=1&_rdr#").trim();
const REGISTRAR_URL = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").replace(/\/+$/, "");
const TELEGRAM_BOT_TOKEN = String(process.env.TELEGRAM_BOT_TOKEN || "").trim();

function isAmharic(text) {
  return /[\u1200-\u137F]/.test(String(text || ""));
}

function expandQuerySynonyms(queryText) {
  const q = String(queryText || "").trim();
  const extra = [];
  if (q.includes("??? ????? ??????") || q.includes("?????? ??????") || q.toLowerCase().includes("male student president") || q.toLowerCase().includes("student president")) {
    extra.push("?????? ???? ?????? Student Union President");
  }
  return extra.length ? `${q} (${extra.join(" ")})` : q;
}

function getLocalDirectReply(queryText, am) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  const amList = [];
  const enList = [];

  if (q.includes("??") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("gate") || low.includes("lodge") || low.includes("exit") || low.includes("entry")) {
    amList.push("?????? ?????? 4 ?? ??? ?? (?? ?? ????? ????? ?? ??)? ???? ????? ???? 12:00 ??? ??? 12:00 ??? ???? ?? ???? ?????");
    enList.push("Injibara University has 4 main gates (Lodge Gate is restricted for regular students). Regular students can enter and exit campus from 12:00 morning to 12:00 evening EAT.");
  }

  if (q.includes("??") || q.includes("???") || q.includes("??") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("cafe") || low.includes("lounge") || low.includes("breakfast") || low.includes("lunch") || low.includes("dinner")) {
    amList.push("2 ???? ???? ????? ?? ??? ???? ???? ???? (??? 1:00?2:30? ?? 5:30?7:30? ??? 10:30?12:30 ??? ???)? ????? 2 ???? ???? ???? ??? ?? ???? (???? 201? 203 ?? 2010 ????? ??? ???) ?? 2?? ???? (????? ?? ??? ???? ?? ??? ????? ??? ?? ???? ???? ???? ??? ???? ??)?");
    enList.push("There are 2 student cafes north of the main square (Breakfast 1:00?2:30, Lunch 5:30?7:30, Dinner 10:30?12:30 EAT) and 2 regular student lounges: Tedy Lounge (between male dorms 201, 203, and 2010) and the 2nd lounge (opposite the hall under construction, between classrooms and clinic), plus small breakfast spots.");
  }

  if (q.includes("???") || q.includes("????") || q.includes("??") || q.includes("?????") || low.includes("salon") || low.includes("clinic") || low.includes("emergency")) {
    amList.push("??? ???? ???? ?????? ?????? ????? ?1? ?? ?? ?? ?? ????? ????? ???? ??? ??? ???? ? 2:00 - 6:00 ?? ? 8:00 - 11:00 ?????? ????? ?????? 24 ??? ??? ???");
    enList.push("There is 1 student clinic south of the library, with a shop and women's & men's beauty salons on the 1st floor. Clinic hours are 2:00?6:00 and 8:00?11:00, and 24/7 for emergencies.");
  }

  if (q.includes("?????") || q.includes("?????") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("librar") || low.includes("lab")) {
    amList.push("??? ????? ????? ?????? ???? (?????? ?? ?????? ??? ???)? ???? 2:00 ??? ??? 10:00 ??? ??? ????? ??????? ????? ?? ????? ????? ? 18 ??? ??? ??????");
    enList.push("There is 1 library north of the clinic (with Masters and computer rooms), open from 2:00 morning to 10:00 night/early morning EAT. Most departments have labs used over 18 hours.");
  }

  if (q.includes("???") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??????") || q.includes("???") || q.includes("?????") || q.includes("?????") || q.includes("???") || q.includes("ict") || low.includes("atm") || low.includes("dorm") || low.includes("laundry") || low.includes("parking")) {
    amList.push("8 ????? ?? 5 ???? ???? 4 ???? ???? (2 ??? ?? 2 ????)? ????? ???? ??? ???? ????? 4 ???? ???? ?????? ??? (4? ?? ????? ????)? ???????? ??? 2 ?????? ?? ?????? ?????? ??? ????? ????? ?????? ?? ??? ?ICT ??? ??? ?? 1 ATM ???");
    enList.push("There are 8 male and 5 female dorms, 4 laundries (2 female, 2 male), shoe-shine (listro) between male and female dorms, 4 classrooms, Administration building (small hall on 4th floor), 2 lecturer office buildings near Kidanemihret exit, parking & car wash, and 1 ATM on the ground floor of the ICT building in front of the library.");
  }

  const chosen = am ? amList : enList;
  return chosen.length ? chosen.join("\n\n") : "";
}

function getGoogleMapsUrl(queryText) {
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
        l.includes("????? ????") ||
        l.includes("???? ?????") ||
        l.includes("???? ????") ||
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

async function fetchInuFacebookDirect(expandedQuery) {
  const results = [];
  const fbUrls = ["https://mbasic.facebook.com/Injiuni", INU_FACEBOOK_URL];
  for (const fbUrl of fbUrls) {
    try {
      const res = await fetch(fbUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
          "Accept-Language": "am,en-US;q=0.9,en;q=0.8",
        },
        signal: AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined,
      });
      if (!res.ok) continue;
      const html = await res.text();
      const clean = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 2200);
      if (clean && !clean.toLowerCase().includes("log in to facebook")) {
        results.push(`[1. INU Facebook (${fbUrl})]: ${clean}`);
        break;
      }
    } catch {}
  }

  try {
    const fbSearchQ = encodeURIComponent(`site:facebook.com/Injiuni ${expandedQuery}`);
    const res = await fetch(`https://www.google.com/search?q=${fbSearchQ}&hl=am`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined,
    });
    if (res.ok) {
      const html = await res.text();
      const clean = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 2000);
      if (clean) results.push(`[1b. INU Facebook Search]: ${clean}`);
    }
  } catch {}

  return results.join("\n");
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
    return clean ? `[2. INU Website (${INU_WEBSITE})]: ${clean}` : "";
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
    return posts.length ? `[3. INU Telegram (@${INU_TG_CHANNEL})]: ${posts.join(" || ")}` : "";
  } catch {
    return "";
  }
}

async function fetchGoogleSearchDirect(expandedQuery) {
  try {
    const encoded = encodeURIComponent(`Injibara University ${expandedQuery}`);
    const res = await fetch(`https://www.google.com/search?q=${encoded}&hl=am`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined,
    });
    if (!res.ok) return "";
    const html = await res.text();
    const clean = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 2500);
    return clean ? `[4. Google Search]: ${clean}` : "";
  } catch {
    return "";
  }
}

async function askGeminiWithAllSources(promptText, expandedQuery, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = [...new Set([envModel, "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean))];
  const langInstruction = am
    ? "Respond strictly in clear, natural Amharic directly in the AI chat. Use Google Search grounding and the provided INU Facebook, INU Website, INU Telegram, and Google Search sources to extract exact names, positions, and facts. Note: At Injibara University, the overall student leader is the Student Union President (?????? ???? ??????) alongside the Female Students' President (??? ????? ??????). Always state the actual Student Union President and leaders found in INU sources directly instead of saying none was found."
    : "Respond strictly in clear, natural English directly in the AI chat. Use Google Search grounding and the provided INU Facebook, INU Website, INU Telegram, and Google Search sources to extract exact names, positions, and facts. Note: At Injibara University, the overall student leader is the Student Union President alongside the Female Students' President. Always state the actual Student Union President and leaders found in INU sources directly instead of saying none was found.";

  const promptPayload = [
    "You are the official bilingual AI assistant for Injibara University (INU) and Ethio Uni Hub.",
    langInstruction,
    "Search priority order: 1) INU Facebook (Injiuni), 2) INU Website (inu.edu.et), 3) INU Telegram (@injiuniversity), 4) Google Search, 5) Gemini knowledge. Return the true factual answer directly.",
    "Registrar Portal: " + REGISTRAR_URL + " | Telegram Bot Enabled: " + Boolean(TELEGRAM_BOT_TOKEN),
    contextBlock,
    "User Question: " + promptText,
    "Expanded Search Query: " + expandedQuery,
  ]
    .filter(Boolean)
    .join("\n\n");

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    for (const enableSearch of [true, false]) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: promptPayload }] }],
            ...(enableSearch ? { tools: [{ google_search: {} }] } : {}),
          }),
          signal: AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
        });
        if (!res.ok) continue;
        const data = await res.json().catch(() => null);
        const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
        const text = Array.isArray(parts) ? parts.map((p) => (p && p.text) || "").join("").trim() : "";
        if (text) return text;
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
      ? `???? ??? ??! ?? ????? ?????? (INU) ??? ?????\n${mapLine}`
      : `Welcome! Ask any question about Injibara University (INU).\n${mapLine}`;
  }

  const localReply = getLocalDirectReply(q, am);
  if (localReply) {
    return `${localReply}\n\n${mapLine}`;
  }

  const expandedQuery = expandQuerySynonyms(q);
  const [dbCtx, fbCtx, webCtx, tgCtx, googleCtx] = await Promise.all([
    fetchDatabaseContext(pool, q, student),
    fetchInuFacebookDirect(expandedQuery),
    fetchInuWebsiteDirect(),
    fetchTelegramDirect(),
    fetchGoogleSearchDirect(expandedQuery),
  ]);

  const contextBlock = [dbCtx, fbCtx, webCtx, tgCtx, googleCtx].filter(Boolean).join("\n\n");
  const aiReply = await askGeminiWithAllSources(q, expandedQuery, contextBlock, am);

  if (aiReply) {
    const cleanText = cleanDirectAnswerText(String(aiReply).replace(/\?Google Maps \?\?\?[^\n]*/g, ""));
    return `${cleanText}\n\n${mapLine}`;
  }

  return am
    ? `?INU Facebook? INU ??-?? (${INU_WEBSITE})? Telegram (@${INU_TG_CHANNEL}) ?? Google ???? ??? ? "${q}" ???????\n\n${mapLine}`
    : `No verified result found across INU Facebook, INU Website (${INU_WEBSITE}), Telegram (@${INU_TG_CHANNEL}), and Google for "${q}".\n\n${mapLine}`;
}

module.exports = {
  answerCampusQuery,
  getGoogleMapsUrl,
  INU_WEBSITE,
  INU_FACEBOOK_URL,
  INU_TG_CHANNEL,
  REGISTRAR_URL,
};
