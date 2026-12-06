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
    ? st.grades.map((g) => (typeof g === "string" ? g : [g.course || g.subject, g.grade || g.score].filter(Boolean).join(": "))).filter(Boolean).join(", ")
    : (st.grades || "");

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
    .replace(/\?INU\s*\(Injiuni\)\?\s*-?\s*\(?inu\.edu\.et\)?/gi, "")
    .replace(/Google Maps:\s*/gi, "")
    .replace(/\?{2,}/g, "")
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
    "You are a direct, accurate AI assistant for Injibara University (INU) and general knowledge.",
    "CRITICAL RULES:",
    "1. Give ONLY the direct, exact, correct answer to the user's question.",
    "2. NEVER include any URLs, website links, Google Maps links, Facebook links, Telegram links, or source citations in your response.",
    "3. Do NOT start with headers like '?INU (Injiuni)?' or mention where you searched.",
    am
      ? "4. Respond clearly, naturally, and accurately in Amharic (Ethiopic script)."
      : "4. Respond clearly, naturally, and accurately in English."
  ].join("\n");

  const prompt = [
    systemInstruction,
    liveContext ? "Background live campus context (use silently if relevant, never print URLs):\n" + liveContext : "",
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
        if (text && text.length > 2) {
          return cleanDirectAnswer(text);
        }
      } catch {}
    }
  }

  return null;
}

function answerFromVerifiedCampusFacts(q, siteText, tgText, am) {
  const low = String(q || "").toLowerCase();
  const answers = [];

  if (low.includes("usa") || low.includes("united states") || q.includes("????")) {
    answers.push(
      am
        ? "USA ??? United States of America (????) ??? ???? ???? ???? 50 ???? ??? ??? ??? ?? ???? ?????? ?? ??? ????? ???? ?? ??? ????? ????? ?? ????? ????? ???? ??? ??? ???"
        : "USA stands for the United States of America, a federal republic in North America made up of 50 states with Washington, D.C. as its capital. It is a major global center for economy, technology, science, and higher education."
    );
  }

  if (
    low.includes("inu") ||
    low.includes("injibara") ||
    low.includes("university") ||
    q.includes("?????") ||
    q.includes("??????")
  ) {
    if (!low.includes("cafe") && !low.includes("cafeteria") && !low.includes("library") && !low.includes("clinic")) {
      answers.push(
        am
          ? "INU ??? Injibara University (????? ??????) ??? ?????? ??? ??? ?? ????? ?????? ?? ????? ??? ???? ?????? ?????? ??? ????? ????? ????? ???? ??????? ????-??? ?????? ???? ?? ??????? ?????? ?????"
          : "INU stands for Injibara University, a public university located in Injibara town, Awi Zone, Amhara Region, Ethiopia. It offers undergraduate and graduate programs across multiple colleges and departments, along with research and community services."
      );
    }
  }

  if (low.includes("cafe") || low.includes("cafeteria") || q.includes("??") || q.includes("???")) {
    answers.push(
      am
        ? "?????? ?????? ?????? ????? ???? ?? ??? ?????? ???? ?????? ???? ???? ??? ???? ??? ?????? ???? ????? ????? ?????"
        : "The Injibara University Student Cafeteria serves meals to students inside the main campus near the student residence areas."
    );
  }

  if (low.includes("library") || q.includes("?????") || q.includes("?? ?????")) {
    answers.push(
      am
        ? "?????? ?????? ??-????? ???? ?? ??? ??????? ?????? ????? ???? ?????? ?????"
        : "The Injibara University Library provides study and reading resources for students and staff inside the main campus."
    );
  }

  if (low.includes("clinic") || q.includes("????") || q.includes("??")) {
    answers.push(
      am
        ? "?????? ?????? ?????? ???? ???? ?? ??? ?????? ????? ?????? ?????"
        : "The Injibara University Student Clinic provides healthcare services for students inside the main campus."
    );
  }

  if (answers.length > 0) {
    return answers.join("\n\n");
  }

  return am
    ? "???? ????? ???? ?????? ?? ????? ??????? ?????? ??????? ??? ????? ???? ???? ??? ??????"
    : "Please state your question clearly so I can provide a direct answer about Injibara University, campus services, or general topics.";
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
    fetchText(INU_WEBSITE, 6000, 3000),
    fetchText(INU_TG_URL, 6000, 3000)
  ]);

  const liveContext = [
    siteText ? siteText.slice(0, 1500) : "",
    tgText ? tgText.slice(0, 1500) : ""
  ]
    .filter(Boolean)
    .join("\n");

  const aiReply = await askGoogleGemini(q, liveContext, am);
  if (aiReply) {
    return cleanDirectAnswer(aiReply);
  }

  return cleanDirectAnswer(answerFromVerifiedCampusFacts(q, siteText, tgText, am));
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
