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
    s.includes("\u12e8\u1294") ||
    s.includes("\u12cd\u1324\u1275") ||
    s.includes("\u1218\u1273\u12c8\u1242\u12eb") ||
    s.includes("\u1355\u122e\u134b\u12ed\u120d") ||
    low.includes("my grade") ||
    low.includes("my grades") ||
    low.includes("my gpa") ||
    low.includes("my cgpa") ||
    low.includes("my id") ||
    low.includes("student id") ||
    low.includes("my profile") ||
    low.includes("my info")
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
      ? "\u12e8\u130d\u120d \u12e8\u1270\u121b\u122a \u1218\u1228\u1303 \u1260\u12a0\u1233\u123d \u121b\u12a8\u121b\u127b (localStorage) \u12cd\u1235\u1325 \u12a0\u120d\u1270\u1308\u1298\u121d\u1362"
      : "No personal student record was found in browser localStorage.";
  }

  const name = st.fullName || st.name || st.studentName || "";
  const id = st.studentId || st.id || st.rollNo || "";
  const dept = st.department || st.dept || "";
  const year = st.year ? "Year " + st.year : "";
  const sem = st.semester ? "Sem " + st.semester : "";
  const gpa = st.gpa || st.cgpa || "";
  const grades = Array.isArray(st.grades)
    ? st.grades
        .map((g) => (typeof g === "string" ? g : [g.course || g.subject, g.grade || g.score].filter(Boolean).join(": ")))
        .filter(Boolean)
        .join(", ")
    : st.grades || "";

  const out = [];
  if (name) out.push((am ? "\u1235\u121d: " : "Name: ") + name);
  if (id) out.push((am ? "\u1218\u1273\u12c8\u1242\u12eb (ID): " : "Student ID: ") + id);
  if (dept) out.push((am ? "\u12e8\u1275\u121d\u1205\u122d\u1275 \u12ad\u134d\u120d: " : "Department: ") + dept);
  if (year || sem) out.push((am ? "\u12f0\u1228\u1303: " : "Stage: ") + [year, sem].filter(Boolean).join(" / "));
  if (gpa) out.push("GPA: " + gpa);
  if (grades) out.push((am ? "\u12cd\u1324\u1276\u127d: " : "Grades: ") + grades);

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
  const cap = maxLen || 10000;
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
  const timer = controller ? setTimeout(() => controller.abort(), ms || 5000) : null;
  try {
    return await fetch(url, Object.assign({}, init || {}, controller ? { signal: controller.signal } : {}));
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchLiveApiText(url, maxLen, ms) {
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
    return stripHtml(await res.text(), maxLen || 10000);
  } catch {
    return "";
  }
}

async function fetchDirectKnowledgeApi(q) {
  const cleaned = String(q || "")
    .replace(/^(what is|who is|where is|explain|tell me about|define)\s+/i, "")
    .replace(/[?.!]+$/g, "")
    .trim();
  if (!cleaned) return "";

  try {
    const searchUrl =
      "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
      encodeURIComponent(cleaned) +
      "&format=json&utf8=1&srlimit=1";
    const sRes = await fetchWithTimeout(
      searchUrl,
      { headers: { "User-Agent": "EthioUniHub/1.0 (contact@injibara.edu.et)" } },
      3500
    );
    if (!sRes.ok) return "";
    const sData = await sRes.json().catch(() => null);
    const title = sData && sData.query && sData.query.search && sData.query.search[0] && sData.query.search[0].title;
    if (!title) return "";

    const sumUrl = "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title);
    const pRes = await fetchWithTimeout(
      sumUrl,
      { headers: { "User-Agent": "EthioUniHub/1.0 (contact@injibara.edu.et)" } },
      3500
    );
    if (!pRes.ok) return "";
    const pData = await pRes.json().catch(() => null);
    if (pData && pData.extract && pData.type !== "disambiguation") {
      return String(pData.extract).trim();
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
    "You are a direct, accurate AI assistant for Injibara University (INU) and general knowledge.",
    "RULES:",
    "1. Answer directly, accurately, and clearly based on live API data and your knowledge.",
    "2. NEVER include any URLs, website links, Google Maps links, or source citations.",
    "3. Handle spelling typos gracefully.",
    am
      ? "4. Respond naturally and clearly in Amharic (Ethiopic script)."
      : "4. Respond naturally and clearly in English."
  ].join("\n");

  const prompt = [
    systemInstruction,
    liveContext ? "Live fetched API context:\n" + liveContext : "",
    "User Question: " + q
  ]
    .filter(Boolean)
    .join("\n\n");

  const bodyObj = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
  const versions = ["v1beta", "v1"];

  const authModes = [
    {
      name: "key-and-x-goog-api-key",
      urlSuffix: (key) => "?key=" + encodeURIComponent(key),
      headers: (key) => ({ "Content-Type": "application/json", "x-goog-api-key": key })
    },
    {
      name: "bearer-token",
      urlSuffix: () => "",
      headers: (key) => ({ "Content-Type": "application/json", Authorization: "Bearer " + key })
    }
  ];

  for (const mode of authModes) {
    for (const ver of versions) {
      for (const modelName of models) {
        const endpoint =
          "https://generativelanguage.googleapis.com/" +
          ver +
          "/models/" +
          encodeURIComponent(modelName) +
          ":generateContent" +
          mode.urlSuffix(apiKey);

        try {
          const res = await fetchWithTimeout(
            endpoint,
            {
              method: "POST",
              headers: mode.headers(apiKey),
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
  }

  return null;
}

async function answerCampusQuery(opts) {
  const cfg = opts || {};
  const q = String(cfg.prompt || "").trim();
  const am = isAmharic(q);

  if (!q) {
    return am
      ? "\u12a5\u1295\u12b3\u1295 \u12f0\u1205\u1293 \u1218\u1321! \u1325\u12eb\u1244\u12ce\u1295 \u12ed\u1320\u12ed\u1241\u1362"
      : "Welcome! Ask your question.";
  }

  // Personal student data (grades, ID, profile) comes strictly from browser localStorage
  if (isPersonalStudentQuery(q)) {
    const localStudent = extractLocalStorageStudentInfo(cfg);
    return cleanDirectAnswer(formatPersonalStudentResponse(localStudent, am));
  }

  // All non-personal queries fetch directly from APIs / live endpoints (never localStorage)
  const [siteText, tgText, wikiExtract] = await Promise.all([
    fetchLiveApiText(INU_WEBSITE, 4000, 2500),
    fetchLiveApiText(INU_TG_URL, 4000, 2500),
    fetchDirectKnowledgeApi(q)
  ]);

  const liveContext = [
    wikiExtract ? wikiExtract : "",
    siteText ? siteText.slice(0, 1000) : "",
    tgText ? tgText.slice(0, 1000) : ""
  ]
    .filter(Boolean)
    .join("\n\n");

  const aiReply = await askGoogleGemini(q, liveContext, am);
  if (aiReply) {
    return cleanDirectAnswer(aiReply);
  }

  if (wikiExtract) {
    return cleanDirectAnswer(wikiExtract);
  }

  return am
    ? "\u12e8API \u1241\u120d\u134d \u1218\u1228\u1303 \u1260ቀጥታ \u1218\u1218\u1200\u1225 \u12a0\u1208\u1263\u1275፤ \u1265\u1295\u122d\u1230\u12cd \u1245\u1270\u129b \u1218\u120d\u1235 \u1208\u1218\u1235\u1235\u1325 \u1235\u1220\u120b \u1275\u12eb\u1244\u12ce\u1295 \u1260\u130d\u120d\u133d \u12eb\u1235\u1240\u121d\u1321\u1362"
    : "Live API response was not returned for this query; please check the configured API key or rephrase your question clearly.";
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
