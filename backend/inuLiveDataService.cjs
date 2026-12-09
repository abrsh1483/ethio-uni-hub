const fs = require("fs");
const path = require("path");
const cheerio = (() => { try { return require("cheerio"); } catch { return null; } })();

const LOCAL_STORE_PATH = path.join(__dirname, "data", "inu_campus_local.json");

function loadLocalCampusStore() {
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      return JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8"));
    }
  } catch {}
  return { campusGuide: {}, sources: {} };
}

function saveLocalCampusStore(data) {
  try {
    fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {}
}

function getInuCampusDirectReply(rawQuery) {
  const q = String(rawQuery || "").trim();
  const low = q.toLowerCase();
  const store = loadLocalCampusStore();
  const g = store.campusGuide || {};
  const parts = [];

  if (q.includes("??") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("gate") || low.includes("lodge") || low.includes("exit") || low.includes("entry")) {
    if (g.gates) parts.push(g.gates);
    if (g.entryExitHours) parts.push(g.entryExitHours);
  }
  if (q.includes("??") || q.includes("???") || q.includes("??") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("cafe") || low.includes("lounge")) {
    if (g.cafes) parts.push(g.cafes);
    if (g.lounges) parts.push(g.lounges);
  }
  if (q.includes("???") || q.includes("????") || q.includes("??") || q.includes("?????") || low.includes("salon") || low.includes("clinic")) {
    if (g.clinicShopSalons) parts.push(g.clinicShopSalons);
  }
  if (q.includes("?????") || q.includes("?????") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("librar") || low.includes("lab")) {
    if (g.libraryAndLabs) parts.push(g.libraryAndLabs);
  }
  if (q.includes("???") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??????") || q.includes("???") || q.includes("?????") || q.includes("?????") || q.includes("???") || q.includes("ict") || low.includes("atm") || low.includes("dorm") || low.includes("laundry")) {
    if (g.dormitories) parts.push(g.dormitories);
    if (g.laundries) parts.push(g.laundries);
    if (g.listro) parts.push(g.listro);
    if (g.classroomsAdminOfficesParking) parts.push(g.classroomsAdminOfficesParking);
    if (g.atm) parts.push(g.atm);
  }

  return parts.join("\n\n");
}

function stripHtml(html) {
  return String(html || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&#39;/gi, "'").replace(/&quot;/gi, '"').replace(/\s+/g, " ").trim();
}

async function fetchTelegramChannelUpdates(channelUsername = "injiuniversity") {
  const handle = String(channelUsername || "injiuniversity").replace(/^@/, "").replace(/^https?:\/\/t\.me\//i, "").replace(/\/$/, "");
  try {
    const res = await fetch("https://t.me/s/" + handle, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; EthioUniHubBot/1.0)" },
      signal: AbortSignal.timeout(9000)
    });
    if (!res.ok) return "";
    const html = await res.text();
    const posts = [];
    if (cheerio) {
      const $ = cheerio.load(html);
      $(".tgme_widget_message_text").each((_, el) => {
        const t = $(el).text().replace(/\s+/g, " ").trim();
        if (t && !posts.includes(t)) posts.push(t);
      });
    }
    if (posts.length > 0) {
      const summary = posts.slice(-8).map((p, i) => (i + 1) + ") " + p.slice(0, 350)).join("\n");
      const store = loadLocalCampusStore();
      store.latestTelegramPosts = summary;
      store.updatedAt = new Date().toISOString();
      saveLocalCampusStore(store);
      return "Telegram (@" + handle + " / https://t.me/" + handle + "):\n" + summary;
    }
    return "";
  } catch {
    return "";
  }
}

async function fetchInuWebsiteSnapshot() {
  const urls = ["https://www.inu.edu.et/", "https://www.inu.edu.et/news", "https://www.inu.edu.et/announcements"];
  const out = [];
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (EthioUniHubBot/1.0)" }, signal: AbortSignal.timeout(30000) });
      if (!res.ok) continue;
      const text = stripHtml(await res.text()).slice(0, 750);
      if (text) out.push("[" + url + "] " + text);
      if (out.length >= 2) break;
    } catch {}
  }
  return out.join("\n");
}

function extractStudentIdAndCourseCode(text) {
  const raw = String(text || "").trim();
  const idMatch = raw.match(/\b(?:INU)?\d{6,9}\b/i);
  const codeMatch = raw.match(/\b[A-Za-z]{2,5}[-\s]?\d{3,4}\b/);
  if (!idMatch || !codeMatch) return null;
  const studentId = idMatch[0].toUpperCase().startsWith("INU") ? idMatch[0].toUpperCase() : "INU" + idMatch[0];
  const courseCode = codeMatch[0].replace(/[-\s]+/g, "").toUpperCase();
  return { studentId, courseCode, rawId: idMatch[0].toUpperCase() };
}

async function lookupStudentCourseAssessment(pool, parsed) {
  if (!parsed || !pool || typeof pool.query !== "function") return null;
  try {
    const res = await pool.query(
      "SELECT * FROM inu_course_assessments WHERE (UPPER(student_id) = $1 OR UPPER(student_id) = $2) AND REPLACE(UPPER(course_code), ' ', '') = $3 LIMIT 1",
      [parsed.studentId, parsed.rawId, parsed.courseCode]
    );
    if (!res.rows || !res.rows.length) {
      return "INU Assessment (" + parsed.studentId + " - " + parsed.courseCode + "): No published score found yet.";
    }
    const r = res.rows[0];
    return [
      "INU Student Course Assessment Result",
      "- Student ID: " + r.student_id + (r.student_name ? " (" + r.student_name + ")" : ""),
      "- Course: " + r.course_code + (r.course_title ? " - " + r.course_title : ""),
      "- Mid: " + (r.mid_score || "Pending"),
      "- Assignment: " + (r.assignment_score || "Pending"),
      "- Final: " + (r.final_score || "Pending"),
      "- Total / Grade: " + (r.total_score || "Pending") + " (" + (r.letter_grade || "-") + ")"
    ].join("\n");
  } catch {
    return null;
  }
}

function getPracticeQuizResponse(queryText) {
  const lower = String(queryText || "").toLowerCase();
  if (!["quiz", "practice", "exam test", "test me"].some((k) => lower.includes(k))) return null;
  return [
    "INU Quick Practice Quiz:",
    "Q1. Reliable ordered Internet protocol? A) UDP  B) TCP  C) ICMP  D) ARP",
    "Q2. SQL command to read rows? A) INSERT  B) UPDATE  C) SELECT  D) DROP",
    "Q3. OS core resource manager? A) Kernel  B) Browser  C) CSS  D) Editor",
    "Answers: 1-B, 2-C, 3-A."
  ].join("\n");
}

async function queryGoogleAndInuLive(queryText, nowEat, pool = null) {
  const __biHit = getBilingualCampusReply(queryText);
  if (__biHit) return __biHit + "\n\nDate & Time (EAT): " + (typeof nowEat === "string" ? nowEat : new Date().toLocaleString("en-ET", { timeZone: "Africa/Addis_Ababa" }));
  const __fastCampus = matchInuCampusLocal(queryText);
  if (__fastCampus) return __fastCampus + "\n\nDate & Time (EAT): " + (nowEat || new Date().toLocaleString("en-ET", { timeZone: "Africa/Addis_Ababa" }));
  const q = String(queryText || "").trim();
  const parsed = extractStudentIdAndCourseCode(q);
  if (parsed) {
    const score = await lookupStudentCourseAssessment(pool, parsed);
    if (score) return score + "\n\nDate & Time (EAT): " + nowEat;
  }
  const quiz = getPracticeQuizResponse(q);
  if (quiz) return quiz + "\n\nDate & Time (EAT): " + nowEat;

  const localReply = getInuCampusDirectReply(q);
  if (localReply) return localReply + "\n\nDate & Time (EAT): " + nowEat;

  const store = loadLocalCampusStore();
  const tgPosts = await fetchTelegramChannelUpdates("injiuniversity");
  const webSnap = await fetchInuWebsiteSnapshot();
  const geminiKey = String(process.env.GEMINI_API_KEY || "").trim();

  if (geminiKey) {
    try {
      const model = String(process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
      const prompt = [
        "You are the official AI assistant for Injibara University (INU) across Ethio Uni Hub Web Chatbot and Telegram Bot.",
        "Reply in the exact language of the user (Amharic or English) and handle typos naturally.",
        "Use Local Storage Campus Data, Telegram (@injiuniversity / https://t.me/injiuniversity), INU website (https://www.inu.edu.et), and Google Search.",
        "Current Date & Time (EAT): " + nowEat,
        "Local Storage Data:\n" + JSON.stringify(store),
        tgPosts || "",
        webSnap || "",
        "User Query: " + q
      ].filter(Boolean).join("\n\n");

      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(geminiKey),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], tools: [{ google_search: {} }] }),
          signal: AbortSignal.timeout(18000)
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
          ? data.candidates[0].content.parts.map((p) => p.text || "").join("").trim()
          : "";
        if (text) return text + "\n\nDate & Time (EAT): " + nowEat;
      }
    } catch {}
  }

  return [tgPosts || store.latestTelegramPosts || "", webSnap, "Date & Time (EAT): " + nowEat].filter(Boolean).join("\n\n");
}

async function answerCampusQuery(query, options = {}) {
  const q = String(query || "").trim();
  const nowEat = options.nowEat || new Date().toLocaleString("en-ET", { timeZone: "Africa/Addis_Ababa" });
  const direct = getInuCampusDirectReply(q);
  if (direct) return direct + "\n\nDate & Time (EAT): " + nowEat;
  return await queryGoogleAndInuLive(q, nowEat, options.pool || null);
}

module.exports = {
  loadLocalCampusStore,
  saveLocalCampusStore,
  getInuCampusDirectReply,
  fetchTelegramChannelUpdates,
  fetchInuWebsiteSnapshot,
  lookupStudentCourseAssessment,
  queryGoogleAndInuLive,
  answerCampusQuery
};

function matchInuCampusLocal(rawQuery) {
  const raw = String(rawQuery || "").trim();
  const low = raw.toLowerCase();
  const out = [];
  if (raw.includes("??") || raw.includes("????") || raw.includes("????") || raw.includes("??") || low.includes("gate") || low.includes("lodge") || low.includes("exit") || low.includes("entry")) {
    out.push("4 ?? ??? ??? (?? ?? ????? ????? ?? ??)? ???? ????? ???? 12:00 ??? ??? 12:00 ??? ???? ?? ???? ?????");
  }
  if (raw.includes("??") || raw.includes("???") || raw.includes("??") || raw.includes("???") || raw.includes("????") || raw.includes("????") || raw.includes("??") || low.includes("cafe") || low.includes("lounge") || low.includes("breakfast") || low.includes("lunch") || low.includes("dinner")) {
    out.push("2 ???? ???? ????? ?? ??? ???? ???? ???? (??? 1:00-2:30? ?? 5:30-7:30? ??? 10:30-12:30 ??? ???)? 2 ???? ???? ???? ??? ?? ???? (???? 201? 203 ?? 2010 ????? ??? ???) ?? 2?? ???? (????? ?? ??? ???? ?? ??? ????? ??? ?? ???? ???? ???? ??? ???? ??)?");
  }
  if (raw.includes("???") || raw.includes("????") || raw.includes("??") || raw.includes("?????") || low.includes("salon") || low.includes("clinic") || low.includes("emergency")) {
    out.push("??? ???? ???? ?????? ?????? ????? ?1? ?? ?? ?? ?? ????? ????? ???? ??? ??? ???? ? 2:00 - 6:00 ?? ? 8:00 - 11:00 ?????? ????? ?????? 24 ??? ??? ???");
  }
  if (raw.includes("?????") || raw.includes("?????") || raw.includes("????") || raw.includes("????") || raw.includes("??") || low.includes("librar") || low.includes("lab")) {
    out.push("??? ????? ????? ?????? ???? (?????? ?? ?????? ??? ???)? ???? 2:00 ??? ??? 10:00 ??? ??? ????? ??????? ????? ?? ????? ????? ? 18 ??? ??? ??????");
  }
  if (raw.includes("???") || raw.includes("???") || raw.includes("????") || raw.includes("????") || raw.includes("??????") || raw.includes("???") || raw.includes("?????") || raw.includes("?????") || raw.includes("???") || raw.includes("ict") || low.includes("atm") || low.includes("dorm") || low.includes("laundry") || low.includes("parking")) {
    out.push("8 ????? ?? 5 ???? ???? 4 ???? ???? (2 ??? ?? 2 ????)? ????? ???? ??? ???? ????? 4 ???? ???? ?????? ??? (4? ?? ????? ????)? ???????? ??? 2 ?????? ?? ?????? ?????? ??? ????? ????? ?????? ?? ??? ?ICT ??? ??? ?? 1 ATM ???");
  }
  return out.join("\n\n");
}


function detectIsAmharic(text) {
  return /[\u1200-\u137F]/.test(String(text || ""));
}

function getBilingualCampusReply(rawQuery) {
  const q = String(rawQuery || "").trim();
  const low = q.toLowerCase();
  const am = detectIsAmharic(q);
  const amParts = [];
  const enParts = [];

  if (q.includes("??") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("gate") || low.includes("lodge") || low.includes("exit") || low.includes("entry")) {
    amParts.push("4 ?? ??? ??? (?? ?? ????? ????? ?? ??)? ???? ????? ???? 12:00 ??? ??? 12:00 ??? ???? ?? ???? ?????");
    enParts.push("There are 4 main gates (Lodge Gate is restricted for regular students). Regular students can enter and exit campus from 6:00 AM (12:00 morning EAT) to 6:00 PM (12:00 evening EAT).");
  }

  if (q.includes("??") || q.includes("???") || q.includes("??") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("cafe") || low.includes("lounge") || low.includes("breakfast") || low.includes("lunch") || low.includes("dinner")) {
    amParts.push("2 ???? ???? ????? ?? ??? ???? ???? ???? (??? 1:00-2:30? ?? 5:30-7:30? ??? 10:30-12:30 ??? ???)? 2 ???? ???? ???? ??? ?? ???? (???? 201? 203 ?? 2010 ????? ??? ???) ?? 2?? ???? (????? ?? ??? ???? ?? ??? ????? ??? ?? ???? ???? ???? ??? ???? ??)?");
    enParts.push("There are 2 student cafes north of the main square (Breakfast 1:00-2:30, Lunch 5:30-7:30, Dinner 10:30-12:30 EAT) and 2 regular student lounges: Tedy Lounge (between male dorms 201, 203, and 2010) and the 2nd lounge (opposite the hall under construction, between classrooms and clinic), plus small breakfast spots.");
  }

  if (q.includes("???") || q.includes("????") || q.includes("??") || q.includes("?????") || low.includes("salon") || low.includes("clinic") || low.includes("emergency")) {
    amParts.push("??? ???? ???? ?????? ?????? ????? ?1? ?? ?? ?? ?? ????? ????? ???? ??? ??? ???? ? 2:00 - 6:00 ?? ? 8:00 - 11:00 ?????? ????? ?????? 24 ??? ??? ???");
    enParts.push("There is 1 student clinic south of the library, with a shop and women's & men's beauty salons on the 1st floor. Clinic hours are 2:00-6:00 and 8:00-11:00, and 24/7 for emergencies.");
  }

  if (q.includes("?????") || q.includes("?????") || q.includes("????") || q.includes("????") || q.includes("??") || low.includes("librar") || low.includes("lab")) {
    amParts.push("??? ????? ????? ?????? ???? (?????? ?? ?????? ??? ???)? ???? 2:00 ??? ??? 10:00 ??? ??? ????? ??????? ????? ?? ????? ????? ? 18 ??? ??? ??????");
    enParts.push("There is 1 library north of the clinic (with Masters and computer rooms), open from 2:00 morning to 10:00 night/early morning EAT. Most departments have labs used over 18 hours.");
  }

  if (q.includes("???") || q.includes("???") || q.includes("????") || q.includes("????") || q.includes("??????") || q.includes("???") || q.includes("?????") || q.includes("?????") || q.includes("???") || q.includes("ict") || low.includes("atm") || low.includes("dorm") || low.includes("laundry") || low.includes("parking")) {
    amParts.push("8 ????? ?? 5 ???? ???? 4 ???? ???? (2 ??? ?? 2 ????)? ????? ???? ??? ???? ????? 4 ???? ???? ?????? ??? (4? ?? ????? ????)? ???????? ??? 2 ?????? ?? ?????? ?????? ??? ????? ????? ?????? ?? ??? ?ICT ??? ??? ?? 1 ATM ???");
    enParts.push("There are 8 male and 5 female dorms, 4 laundries (2 female, 2 male), shoe-shine (listro) between male and female dorms, 4 classrooms, Administration building (small hall on 4th floor), 2 lecturer office buildings near Kidanemihret exit, parking & car wash, and 1 ATM on the ground floor of the ICT building in front of the library.");
  }

  const chosen = am ? amParts : enParts;
  return chosen.length ? chosen.join("\n\n") : "";
}
