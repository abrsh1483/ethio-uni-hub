const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").replace(/\/+$/, "");
const INU_TG_CHANNEL = String(process.env.INU_TG_CHANNEL || "injiuniversity").replace(/^@/, "");

const CAMPUS_MAP_LINKS = {
  injibara_uni: "https://www.google.com/maps/search/?api=1&query=Injibara+University+Injibara+Ethiopia",
  clinic: "https://www.google.com/maps/search/?api=1&query=Injibara+University+Student+Clinic+Injibara",
  library: "https://www.google.com/maps/search/?api=1&query=Injibara+University+Library+Injibara",
  gates: "https://www.google.com/maps/search/?api=1&query=Injibara+University+Main+Gate+Injibara",
  cafes: "https://www.google.com/maps/search/?api=1&query=Injibara+University+Cafeteria+Injibara",
  dorms: "https://www.google.com/maps/search/?api=1&query=Injibara+University+Dormitory+Injibara",
  admin: "https://www.google.com/maps/search/?api=1&query=Injibara+University+Administration+Building+Injibara",
};

function isAmharic(text) {
  return /[\u1200-\u137F]/.test(String(text || ""));
}

function getGoogleMapsUrl(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();

  if (q.includes("????") || q.includes("???") || low.includes("clinic") || low.includes("salon")) {
    return CAMPUS_MAP_LINKS.clinic;
  }
  if (q.includes("?????") || q.includes("?????") || low.includes("library") || low.includes("librar")) {
    return CAMPUS_MAP_LINKS.library;
  }
  if (q.includes("??") || q.includes("??") || low.includes("gate") || low.includes("lodge")) {
    return CAMPUS_MAP_LINKS.gates;
  }
  if (q.includes("??") || q.includes("????") || q.includes("????") || low.includes("cafe") || low.includes("lounge")) {
    return CAMPUS_MAP_LINKS.cafes;
  }
  if (q.includes("???") || q.includes("???") || low.includes("dorm") || low.includes("laundry")) {
    return CAMPUS_MAP_LINKS.dorms;
  }
  if (q.includes("??????") || q.includes("???") || q.includes("?????") || low.includes("admin") || low.includes("parking")) {
    return CAMPUS_MAP_LINKS.admin;
  }
  if (
    q.includes("??") ||
    q.includes("??") ||
    q.includes("????") ||
    q.includes("??") ||
    low.includes("where") ||
    low.includes("location") ||
    low.includes("map") ||
    low.includes("campus") ||
    low.includes("injibara")
  ) {
    return CAMPUS_MAP_LINKS.injibara_uni;
  }

  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q + " Injibara University Ethiopia");
}

function getDirectBilingualCampusInfo(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  const am = isAmharic(q);
  const amNotes = [];
  const enNotes = [];

  if (q.includes("??") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("gate") || low.includes("lodge") || low.includes("exit") || low.includes("entry")) {
    amNotes.push("4 ?? ??? ??? (?? ?? ????? ????? ?? ??)? ???? ????? ???? 12:00 ??? ??? 12:00 ??? ???? ?? ???? ?????");
    enNotes.push("There are 4 main gates (Lodge Gate is restricted for regular students). Regular students can enter and exit campus from 12:00 morning to 12:00 evening EAT.");
  }

  if (q.includes("??") || q.includes("???") || q.includes("??") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("cafe") || low.includes("lounge") || low.includes("breakfast") || low.includes("lunch") || low.includes("dinner")) {
    amNotes.push("2 ???? ???? ????? ?? ??? ???? ???? ???? (??? 1:00?2:30? ?? 5:30?7:30? ??? 10:30?12:30 ??? ???)? 2 ???? ???? ???? ??? ?? ???? (???? 201? 203 ?? 2010 ????? ??? ???) ?? 2?? ???? (????? ?? ??? ???? ?? ??? ????? ??? ?? ???? ???? ???? ??? ???? ??)?");
    enNotes.push("There are 2 student cafes north of the main square (Breakfast 1:00?2:30, Lunch 5:30?7:30, Dinner 10:30?12:30 EAT) and 2 regular student lounges: Tedy Lounge (between male dorms 201, 203, and 2010) and the 2nd lounge (opposite the hall under construction, between classrooms and clinic), plus small breakfast spots.");
  }

  if (q.includes("???") || q.includes("????") || q.includes("??") || q.includes("?????") || low.includes("salon") || low.includes("clinic") || low.includes("emergency")) {
    amNotes.push("??? ???? ???? ?????? ?????? ????? ?1? ?? ?? ?? ?? ????? ????? ???? ??? ??? ???? ? 2:00 - 6:00 ?? ? 8:00 - 11:00 ?????? ????? ?????? 24 ??? ??? ???");
    enNotes.push("There is 1 student clinic south of the library, with a shop and women's & men's beauty salons on the 1st floor. Clinic hours are 2:00?6:00 and 8:00?11:00, and 24/7 for emergencies.");
  }

  if (q.includes("?????") || q.includes("?????") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("librar") || low.includes("lab")) {
    amNotes.push("??? ????? ????? ?????? ???? (?????? ?? ?????? ??? ???)? ???? 2:00 ??? ??? 10:00 ??? ??? ????? ??????? ????? ?? ????? ????? ? 18 ??? ??? ??????");
    enNotes.push("There is 1 library north of the clinic (with Masters and computer rooms), open from 2:00 morning to 10:00 night/early morning EAT. Most departments have labs used over 18 hours.");
  }

  if (q.includes("???") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??????") || q.includes("???") || q.includes("?????") || q.includes("?????") || q.includes("???") || q.includes("ict") || low.includes("atm") || low.includes("dorm") || low.includes("laundry") || low.includes("parking")) {
    amNotes.push("8 ????? ?? 5 ???? ???? 4 ???? ???? (2 ??? ?? 2 ????)? ????? ???? ??? ???? ????? 4 ???? ???? ?????? ??? (4? ?? ????? ????)? ???????? ??? 2 ?????? ?? ?????? ?????? ??? ????? ????? ?????? ?? ??? ?ICT ??? ??? ?? 1 ATM ???");
    enNotes.push("There are 8 male and 5 female dorms, 4 laundries (2 female, 2 male), shoe-shine (listro) between male and female dorms, 4 classrooms, Administration building (small hall on 4th floor), 2 lecturer office buildings near Kidanemihret exit, parking & car wash, and 1 ATM on the ground floor of the ICT building in front of the library.");
  }

  const chosen = am ? amNotes : enNotes;
  return chosen.length ? chosen.join("\n\n") : "";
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

async function fetchInuWebsiteSummary() {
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
      .slice(0, 900);
    return clean ? `[INU Website ${INU_WEBSITE}]: ${clean}` : "";
  } catch {
    return "";
  }
}

async function fetchTelegramChannelSummary() {
  try {
    const res = await fetch(`https://t.me/s/${INU_TG_CHANNEL}`, {
      headers: { "User-Agent": "Mozilla/5.0 (EthioUniHub/1.0)" },
      signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined,
    });
    if (!res.ok) return "";
    const html = await res.text();
    const matches = [...html.matchAll(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)];
    const posts = matches
      .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .slice(-5);
    return posts.length ? `[Telegram @${INU_TG_CHANNEL}]: ${posts.join(" || ")}` : "";
  } catch {
    return "";
  }
}

async function askGeminiWithGoogleSearch(promptText, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const model = String(process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
  const langRule = am
    ? "The user asked in Amharic. Answer strictly in clear, natural Amharic."
    : "The user asked in English. Answer strictly in clear, natural English.";

  const fullPrompt = [
    "You are the bilingual AI assistant for Injibara University (INU) and Ethio Uni Hub.",
    langRule,
    "Use Database facts, INU official website, Telegram channel (@injiuniversity), and Google Search to give accurate answers.",
    contextBlock,
    "Question: " + promptText,
  ]
    .filter(Boolean)
    .join("\n\n");

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  for (const useSearch of [true, false]) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
          ...(useSearch ? { tools: [{ google_search: {} }] } : {}),
        }),
        signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
      });
      if (!res.ok) continue;
      const data = await res.json().catch(() => null);
      const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
      const text = Array.isArray(parts) ? parts.map((p) => (p && p.text) || "").join("").trim() : "";
      if (text) return text;
    } catch {}
  }

  return null;
}

async function answerCampusQuery({ pool = null, prompt = "", student = null, forcedLang = null } = {}) {
  const __nowDirect = getDirectCampusReplyNow((arguments[0] && arguments[0].prompt) || arguments[0] || "");
  if (__nowDirect) return __nowDirect;
  const q = String(prompt || "").trim();
  const am = forcedLang === "am" ? true : forcedLang === "en" ? false : isAmharic(q);
  const mapUrl = getGoogleMapsUrl(q);
  const mapLabel = am ? `Google Maps: ${mapUrl}` : `Google Maps Location: ${mapUrl}`;

  if (!q) {
    return am
      ? `???? ??? ??! ?? ????? ?????? (INU) ?????? ??? ?????\n${mapLabel}`
      : `Welcome! Ask any question about Injibara University (INU).\n${mapLabel}`;
  }

  const directCampus = getDirectBilingualCampusInfo(q);
  const [dbCtx, webCtx, tgCtx] = await Promise.all([
    fetchDatabaseContext(pool, q, student),
    fetchInuWebsiteSummary(),
    fetchTelegramChannelSummary(),
  ]);

  const combinedContext = [directCampus, dbCtx, webCtx, tgCtx].filter(Boolean).join("\n\n");
  const aiAnswer = await askGeminiWithGoogleSearch(q, combinedContext, am);

  if (aiAnswer) {
    return `${aiAnswer}\n\n${mapLabel}`;
  }

  if (directCampus || dbCtx) {
    return `${[directCampus, dbCtx].filter(Boolean).join("\n\n")}\n\n${mapLabel}`;
  }

  return am
    ? `??????? ??? ???? ??? ?????? ??????? ???? ?INU ??-?? (${INU_WEBSITE}) ??? Google Search ?????\n${mapLabel}`
    : `Could not verify that information right now. Please check the INU website (${INU_WEBSITE}) or Google Search.\n${mapLabel}`;
}


function getDirectCampusReplyNow(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  const am = /[\u1200-\u137F]/.test(q);
  const amList = [];
  const enList = [];

  if (q.includes("??") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("gate") || low.includes("lodge") || low.includes("exit") || low.includes("entry")) {
    amList.push("4 ?? ??? ??? (?? ?? ????? ????? ?? ??)? ???? ????? ???? 12:00 ??? ??? 12:00 ??? ???? ?? ???? ?????");
    enList.push("There are 4 main gates (Lodge Gate is restricted for regular students). Regular students can enter and exit campus from 12:00 morning to 12:00 evening EAT.");
  }

  if (q.includes("??") || q.includes("???") || q.includes("??") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("cafe") || low.includes("lounge") || low.includes("breakfast") || low.includes("lunch") || low.includes("dinner")) {
    amList.push("2 ???? ???? ????? ?? ??? ???? ???? ???? (??? 1:00?2:30? ?? 5:30?7:30? ??? 10:30?12:30 ??? ???)? 2 ???? ???? ???? ??? ?? ???? (???? 201? 203 ?? 2010 ????? ??? ???) ?? 2?? ???? (????? ?? ??? ???? ?? ??? ????? ??? ?? ???? ???? ???? ??? ???? ??)?");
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
  if (!chosen.length) return "";
  const mapUrl = typeof getGoogleMapsUrl === "function"
    ? getGoogleMapsUrl(q)
    : "https://www.google.com/maps/search/?api=1&query=Injibara+University+Injibara+Ethiopia";
  return chosen.join("\n\n") + "\n\nGoogle Maps: " + mapUrl;
}

module.exports = {
  answerCampusQuery,
  getGoogleMapsUrl,
  INU_WEBSITE,
};
