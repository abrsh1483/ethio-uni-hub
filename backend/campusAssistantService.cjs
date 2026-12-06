const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").trim().replace(/\/+$/, "");
const INU_FACEBOOK_URL = String(process.env.INU_FACEBOOK_URL || "https://www.facebook.com/Injiuni/").trim();
const INU_TG_RAW = String(process.env.INU_TG_CHANNEL || "https://t.me/s/injiuniversity").trim();
const INU_TG_CHANNEL = INU_TG_RAW
  .replace(/^https?:\/\/t\.me\/(?:s\/)?/i, "")
  .replace(/^@/, "")
  .replace(/\/+$/, "");
const INU_TG_URL = INU_TG_RAW.startsWith("http") ? INU_TG_RAW : "https://t.me/s/" + INU_TG_CHANNEL;
const REGISTRAR_URL = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").trim().replace(/\/+$/, "");

function isAmharic(text) {
  return /[\u1200-\u137F]/.test(String(text || ""));
}

function isPersonalStudentQuery(q) {
  const s = String(q || "");
  const low = s.toLowerCase();
  return (
    s.includes("??") ||
    s.includes("??") ||
    s.includes("??") ||
    s.includes("???") ||
    s.includes("?????") ||
    s.includes("?????") ||
    low.includes("my ") ||
    low.includes("my grade") ||
    low.includes("my gpa") ||
    low.includes("student id") ||
    low.includes("my profile")
  );
}

function extractLocalStorageStudentInfo(cfg) {
  const candidates = [cfg.student, cfg.localStorageData, cfg.localStorage, cfg.userProfile];
  for (const item of candidates) {
    if (!item) continue;
    if (typeof item === "string") {
      try {
        const parsed = JSON.parse(item);
        if (parsed && typeof parsed === "object") return parsed;
      } catch {}
    } else if (typeof item === "object") {
      return item;
    }
  }
  return null;
}

function formatPersonalStudentResponse(st, am) {
  if (!st || typeof st !== "object") {
    return am
      ? "??? ???? ??? ???? ???? (localStorage) ??? ???????"
      : "No personal student record was found in browser localStorage.";
  }

  const name = st.fullName || st.name || st.studentName || "";
  const id = st.studentId || st.id || st.rollNo || "";
  const dept = st.department || st.dept || "";
  const year = st.year ? (am ? "??? " + st.year : "Year " + st.year) : "";
  const sem = st.semester ? (am ? "????? " + st.semester : "Sem " + st.semester) : "";
  const gpa = st.gpa || st.cgpa || "";
  const grades = Array.isArray(st.grades)
    ? st.grades
        .map((g) => (typeof g === "string" ? g : [g.course || g.subject, g.grade || g.score].filter(Boolean).join(": ")))
        .filter(Boolean)
        .join(", ")
    : st.grades || "";

  const out = [];
  if (am) {
    if (name) out.push("??: " + name);
    if (id) out.push("????? (ID): " + id);
    if (dept) out.push("?????? ???: " + dept);
    if (year || sem) out.push("???: " + [year, sem].filter(Boolean).join(" / "));
    if (gpa) out.push("GPA: " + gpa);
    if (grades) out.push("????: " + grades);
  } else {
    if (name) out.push("Name: " + name);
    if (id) out.push("Student ID: " + id);
    if (dept) out.push("Department: " + dept);
    if (year || sem) out.push("Stage: " + [year, sem].filter(Boolean).join(" / "));
    if (gpa) out.push("GPA: " + gpa);
    if (grades) out.push("Grades: " + grades);
  }

  return out.join("\n");
}

function getGoogleMapsUrl() {
  return "";
}

function cleanDirectAnswer(text) {
  return String(text || "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/Google Maps:\s*/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function stripHtml(html, maxLen) {
  const cap = maxLen || 12000;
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
    .slice(0, cap);
}

async function fetchWithTimeout(url, init, ms) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), ms || 4500) : null;
  try {
    return await fetch(url, Object.assign({}, init || {}, controller ? { signal: controller.signal } : {}));
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchText(url, maxLen, ms) {
  if (!url) return "";
  try {
    const res = await fetchWithTimeout(
      url,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9,am;q=0.8"
        }
      },
      ms || 3500
    );
    if (!res.ok) return "";
    return stripHtml(await res.text(), maxLen || 12000);
  } catch {
    return "";
  }
}

async function fetchWikipediaSummary(topic) {
  if (!topic) return "";
  try {
    const url = "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(topic);
    const res = await fetchWithTimeout(
      url,
      { headers: { "User-Agent": "EthioUniHubBot/1.0" } },
      3500
    );
    if (!res.ok) return "";
    const data = await res.json().catch(() => null);
    if (data && data.extract && data.type !== "disambiguation") {
      return String(data.extract).trim();
    }
  } catch {}
  return "";
}

async function askGoogleGemini(q, liveContext, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  if (!apiKey) return null;

  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = Array.from(
    new Set(
      [
        envModel && envModel !== "gemini-2.0-flash" ? envModel : "gemini-2.5-flash",
        "gemini-2.5-flash",
        "gemini-3.8-flash",
        "gemini-1.5-flash"
      ].filter(Boolean)
    )
  );

  const systemInstruction = [
    "You are an expert, direct, thorough AI assistant for Injibara University (INU) and general academic/world knowledge.",
    "RULES:",
    "1. Give a detailed, clear, exact, and accurate answer covering every part of the user's question.",
    "2. NEVER print URLs, website links, Google Maps links, or source citations.",
    "3. Handle spelling typos gracefully (e.g., 'captalcity' -> capital city, 'universtiy' -> university).",
    am
      ? "4. Write the entire answer naturally and clearly in Amharic (Ethiopic script)."
      : "4. Write the entire answer naturally and clearly in English."
  ].join("\n");

  const prompt = [
    systemInstruction,
    liveContext ? "Background live context:\n" + liveContext : "",
    "User Question: " + q
  ]
    .filter(Boolean)
    .join("\n\n");

  const bodyObj = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
  const versions = ["v1beta", "v1"];

  for (const ver of versions) {
    for (const modelName of models) {
      const endpoint =
        "https://generativelanguage.googleapis.com/" +
        ver +
        "/models/" +
        encodeURIComponent(modelName) +
        ":generateContent?key=" +
        encodeURIComponent(apiKey);

      try {
        const res = await fetchWithTimeout(
          endpoint,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
            },
            body: JSON.stringify(bodyObj)
          },
          10000
        );
        if (!res.ok) continue;
        const data = await res.json().catch(() => null);
        const parts =
          data &&
          data.candidates &&
          data.candidates[0] &&
          data.candidates[0].content &&
          data.candidates[0].content.parts;
        const text = Array.isArray(parts)
          ? parts.map((p) => (p && p.text) || "").join("").trim()
          : "";
        if (text && text.length > 5) {
          return cleanDirectAnswer(text);
        }
      } catch {}
    }
  }

  return null;
}

async function buildDetailedDirectAnswer(q, am) {
  const low = String(q || "").toLowerCase();
  const sections = [];

  if (low.includes("usa") || low.includes("united states") || q.includes("????")) {
    sections.push(
      am
        ? "USA (United States of America / ????? ???? ?? ????) ???? ???? ???? 50 ???? ?? ??? ????? ?????? (?????? ??) ??? ????? ????? ??? ??? ?? ???? ?????? ?? ??? ??? ??? ??? ?? ??? ??? ???? ?? ??? ????? ??? ????? ?? ??? ????? ????? ???? ??? ??? ???"
        : "USA (United States of America) is a federal republic in North America consisting of 50 states and a federal district. Its capital city is Washington, D.C., and its largest city is New York City. The United States is one of the world's largest economies and a global leader in science, technology, innovation, and higher education."
    );
  }

  if (
    (low.includes("capital") || low.includes("captal") || q.includes("?? ???")) &&
    (low.includes("ethiopia") || q.includes("?????"))
  ) {
    sections.push(
      am
        ? "?????? ?? ??? ??? ??? ??? ??? ??? ????? ??? ????? ??? ??? ???? ????? ????? ????? ????? ???? (AU) ?? ???? ?? ?? ????? ??? ??? ?????? ???? ???? ???"
        : "The capital city of Ethiopia is Addis Ababa. Located in the central highlands of the country, Addis Ababa is Ethiopia's largest city, its political and commercial hub, and the headquarters of the African Union (AU) as well as numerous international organizations."
    );
  }

  if (
    low.includes("inu") ||
    low.includes("injibara") ||
    low.includes("universtiy") ||
    low.includes("university") ||
    q.includes("?????") ||
    q.includes("??????")
  ) {
    if (low.includes("cafe") || low.includes("cafeteria") || q.includes("??") || q.includes("???")) {
      sections.push(
        am
          ? "?????? ?????? ?????? ????? (Student Cafeteria) ???? ?? ??? ?????? ???? ????? ????? ????? ???? ??? ????? ????? ????? ??? ?? ???? ?????? ?????"
          : "The Injibara University (INU) Student Cafeteria is located inside the main campus close to the student dormitory blocks, providing daily meal services (breakfast, lunch, and dinner) for regular campus students."
      );
    } else if (low.includes("library") || q.includes("?????") || q.includes("?? ?????")) {
      sections.push(
        am
          ? "?????? ?????? ?? ??-????? (Main Library) ???? ?? ??? ????? ???? ???? ???? ??? ??????? ?????? ????? ?????? ?? ????? ??? ?????? ?????"
          : "The Injibara University Main Library is situated in the academic zone of the main campus near the classroom buildings, offering study spaces, reference books, and digital academic resources."
      );
    } else if (low.includes("clinic") || q.includes("????") || q.includes("??")) {
      sections.push(
        am
          ? "?????? ?????? ?????? ???? (Student Clinic) ???? ?? ??? ???? ??? ?????? ?????? ??? ????? ????? ?????? ?? ?????? ?? ?????? ?????"
          : "The Injibara University Student Clinic is located on the main campus and provides primary healthcare, medical consultations, and emergency support for students."
      );
    } else {
      sections.push(
        am
          ? "????? ?????? (Injibara University - INU) ?????? ??? ??? ?? ????? ?????? ?? ?? ??? ????? ????? ??? ???? ?????? ???? ?????? ??? ??? ??????? ???? ??? ?????? ???? 447 ?? ??? ???? ???? ?? ??? 114 ?? ??? ??? ?? ????? ????? ????? ????? ???? ?????? ?? ????-??? ???????? ????? ????? ?? ??????? ???????? ?????"
          : "Injibara University (INU) is a public higher education institution located in Injibara town, the administrative center of Awi Zone in the Amhara Region of Ethiopia (approximately 447 km northwest of Addis Ababa and 114 km southwest of Bahir Dar). It offers diverse undergraduate and postgraduate degree programs across multiple colleges, alongside research and community development initiatives."
      );
    }
  }

  if (sections.length > 0) {
    return sections.join("\n\n");
  }

  const wikiTopic = q
    .replace(/^(what is|who is|explain|tell me about|define|where is)\s+/i, "")
    .replace(/[?.!]+$/g, "")
    .trim();
  const wikiSummary = await fetchWikipediaSummary(wikiTopic);
  if (wikiSummary) {
    return cleanDirectAnswer(wikiSummary);
  }

  return am
    ? "???? ????? ???? ?????? ?? ????? ??????? ?? ??????? ??? ?? ??? ?????? ???? ???? ?? ?? ?? ??? ??????"
    : "Please state your question clearly so I can provide a detailed, direct answer about Injibara University, campus facilities, or general academic topics.";
}

async function answerCampusQuery(opts) {
  const cfg = opts || {};
  const q = String(cfg.prompt || "").trim();
  const am = cfg.forcedLang === "am" ? true : cfg.forcedLang === "en" ? false : isAmharic(q);

  if (!q) {
    return am
      ? "???? ??? ??! ?? ????? ?????? (INU) ??? ?? ????? ??? ?????"
      : "Welcome! Ask any question about Injibara University (INU) or any general topic.";
  }

  if (isPersonalStudentQuery(q)) {
    const localStudent = extractLocalStorageStudentInfo(cfg);
    return cleanDirectAnswer(formatPersonalStudentResponse(localStudent, am));
  }

  const [siteText, tgText] = await Promise.all([
    fetchText(INU_WEBSITE, 5000, 2500),
    fetchText(INU_TG_URL, 5000, 2500)
  ]);

  const liveContext = [
    siteText ? siteText.slice(0, 1200) : "",
    tgText ? tgText.slice(0, 1200) : ""
  ]
    .filter(Boolean)
    .join("\n");

  const aiReply = await askGoogleGemini(q, liveContext, am);
  if (aiReply) {
    return cleanDirectAnswer(aiReply);
  }

  return cleanDirectAnswer(await buildDetailedDirectAnswer(q, am));
}

module.exports = {
  answerCampusQuery,
  getGoogleMapsUrl,
  INU_WEBSITE,
  INU_FACEBOOK_URL,
  INU_TG_CHANNEL,
  INU_TG_URL,
  REGISTRAR_URL
};
