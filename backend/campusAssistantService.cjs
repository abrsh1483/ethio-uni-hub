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
      ? "\u12e8\u130d\u120d \u12e8\u1270\u121b\u122a \u1218\u1228\u1303 \u1260\u12a0\u1233\u123d \u121b\u12a8\u121b\u127b (localStorage) \u12cd\u1235\u1325 \u12a0\u120d\u1270\u1308\u1298\u121d\u1362"
      : "No personal student record was found in browser localStorage.";
  }

  const name = st.fullName || st.name || st.studentName || "";
  const id = st.studentId || st.id || st.rollNo || "";
  const dept = st.department || st.dept || "";
  const year = st.year ? (am ? "Year " + st.year : "Year " + st.year) : "";
  const sem = st.semester ? (am ? "Sem " + st.semester : "Sem " + st.semester) : "";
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
    "3. Handle spelling typos gracefully.",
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

  if (low.includes("usa") || low.includes("united states") || q.includes("\u12a0\u121c\u122a\u12ab")) {
    sections.push(
      am
        ? "\u12e9\u1293\u12ed\u1275\u12f5 \u1235\u1274\u1275\u1235 \u12a6\u134d \u12a0\u121c\u122a\u12ab (USA) \u1260\u1230\u121c\u1295 \u12a0\u121c\u122a\u12ab \u12e8\u121a\u1308\u129d 50 \u130d\u12db\u1276\u127d \u12eb\u1209\u1275 \u134c\u12f4\u122b\u120b\u12ca \u122a\u1350\u1265\u120a\u12ad \u1203\u1308\u122d \u1232\u1206\u1295 \u12cb\u1293 \u12a8\u1270\u121b\u12cd \u12cb\u123d\u1295\u130d\u1270\u1295 \u12f2\u1232 \u1290\u12cd\u1362"
        : "USA (United States of America) is a federal republic in North America consisting of 50 states and a federal district. Its capital city is Washington, D.C., and its largest city is New York City. It has the world's largest economy by nominal GDP and is a global center for technology, science, and higher education."
    );
  }

  if (
    (low.includes("capital") || low.includes("captal") || q.includes("\u12cb\u1293 \u12a8\u1270\u121b")) &&
    (low.includes("ethiopia") || q.includes("\u12a2\u1275\u12ee\u1335\u12eb"))
  ) {
    sections.push(
      am
        ? "\u12e8\u12a2\u1275\u12ee\u1335\u12eb \u12cb\u1293 \u12a8\u1270\u121b \u12a0\u12f2\u1235 \u12a0\u1260\u1263 \u1293\u1275\u1362 \u12a0\u12f2\u1235 \u12a0\u1260\u1263 \u12e8\u1203\u1308\u122a\u1271 \u1218\u1295\u130d\u1225\u1275 \u1218\u1240\u1218\u132b\u1293 \u12e8\u12a0\u134d\u122a\u12ab \u1205\u1265\u1228\u1275 (AU) \u12cb\u1293 \u1218\u1225\u122a\u12eb \u1264\u1275 \u1293\u1275\u1362"
        : "The capital city of Ethiopia is Addis Ababa. Located in the central highlands of Ethiopia, Addis Ababa is the country's largest city, its political and economic center, and the headquarters of the African Union (AU)."
    );
  }

  if (
    low.includes("inu") ||
    low.includes("injibara") ||
    low.includes("universtiy") ||
    low.includes("university") ||
    q.includes("\u12a5\u1295\u1305\u1263\u122b") ||
    q.includes("\u12e9\u1292\u1268\u122d\u1232\u1272")
  ) {
    if (low.includes("branch") || low.includes("campus") || q.includes("\u1245\u122d\u1295\u132b\u134d") || q.includes("\u12ab\u121d\u1353\u1235")) {
      sections.push(
        am
          ? "\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (Injibara University - INU) \u1260\u12a0\u121b\u122b \u12ad\u120d\u120d \u12a0\u12ca \u1265\u1214\u1228\u1230\u1265 \u12a0\u1235\u1270\u12f3\u12f0\u122d \u12de\u1295 \u12e8\u121a\u1308\u129d \u12e8\u1218\u1295\u130d\u1225\u1275 \u12e9\u1292\u1268\u122d\u1232\u1272 \u1232\u1206\u1295\u1363 \u12cb\u1293\u12cd \u130d\u1262\u12cd \u1260\u12a5\u1295\u1305\u1263\u122b \u12a8\u1270\u121b \u12e8\u121a\u1308\u129d \u1232\u1206\u1295 \u1260\u1272\u120a\u120a (Tilili) \u12a8\u1270\u121b \u12f0\u130d\u121e \u12e8\u1270\u1228\u1348 \u12ab\u121d\u1353\u1235 (Tilili Campus) \u12a0\u1208\u12cd\u1362"
          : "Injibara University (INU) is a public university located in Injibara town, Awi Zone, Amhara Region, Ethiopia (about 447 km northwest of Addis Ababa and 114 km southwest of Bahir Dar). Its Main Campus is in Injibara town, and it also operates a branch campus at Tilili (Tilili Campus) focusing on specialized programs such as agricultural and natural resource studies, alongside multiple colleges including Engineering & Technology, Natural & Computational Sciences, Business & Economics, Social Sciences & Humanities, and Agriculture."
      );
    } else if (low.includes("cafe") || low.includes("cafeteria") || q.includes("\u12ab\u134c") || q.includes("\u121d\u130d\u1265")) {
      sections.push(
        am
          ? "\u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u12e8\u1270\u121b\u122a\u12ce\u127d \u12ab\u134c\u1274\u122a\u12eb \u1260\u12cb\u1293\u12cd \u130d\u1262 \u12cd\u1235\u1325 \u1260\u1270\u121b\u122a\u12ce\u127d \u1218\u1296\u122a\u12eb \u12f6\u122d\u121a\u1270\u122a \u1205\u1295\u133b\u12ce\u127d \u12a0\u1245\u122b\u1262\u12eb \u12ed\u1308\u129b\u120d\u1362"
          : "The Injibara University (INU) Student Cafeteria is located inside the main campus close to the student dormitory blocks, providing daily meal services (breakfast, lunch, and dinner) for regular campus students."
      );
    } else if (low.includes("library") || q.includes("\u120b\u12ed\u1265\u1228\u122a") || q.includes("\u1264\u1270 \u1218\u133b\u1215\u134d\u1275")) {
      sections.push(
        am
          ? "\u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u1264\u1270-\u1218\u133b\u1215\u134d\u1275 \u1260\u12cb\u1293\u12cd \u130d\u1262 \u12cd\u1235\u1325 \u1208\u1270\u121b\u122a\u12ce\u127d\u1293 \u1208\u1218\u121d\u1205\u122b\u1295 \u12e8\u1295\u1263\u1265\u1293 \u12e8\u1325\u1293\u1275 \u12a0\u1308\u120d\u130d\u120e\u1275 \u12ed\u1230\u1323\u120d\u1362"
          : "The Injibara University Main Library is situated in the academic zone of the main campus near the lecture buildings, offering reading rooms, reference books, and digital academic resources."
      );
    } else if (low.includes("clinic") || q.includes("\u12ad\u120a\u1292\u12ad") || q.includes("\u1324\u1293")) {
      sections.push(
        am
          ? "\u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u12e8\u1270\u121b\u122a\u12ce\u127d \u12ad\u120a\u1292\u12ad \u1260\u12cb\u1293\u12cd \u130d\u1262 \u12cd\u1235\u1325 \u1208\u1270\u121b\u122a\u12ce\u127d \u12e8\u1205\u12ad\u121d\u1293 \u12a0\u1308\u120d\u130d\u120e\u1275 \u12ed\u1230\u1323\u120d\u1362"
          : "The Injibara University Student Clinic is located on the main campus and provides primary healthcare, medical consultations, and emergency support for students."
      );
    } else {
      sections.push(
        am
          ? "\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (Injibara University - INU) \u1260\u12a2\u1275\u12ee\u1335\u12eb \u12a0\u121b\u122b \u12ad\u120d\u120d \u12a0\u12ca \u1265\u1214\u1228\u1230\u1265 \u12a0\u1235\u1270\u12f3\u12f0\u122d \u12de\u1295 \u12a5\u1295\u1305\u1263\u122b \u12a8\u1270\u121b \u12e8\u121a\u1308\u129d \u12e8\u1218\u1295\u130d\u1225\u1275 \u12e9\u1292\u1268\u122d\u1232\u1272 \u1290\u12cd\u1362 \u12a8\u12a0\u12f2\u1235 \u12a0\u1260\u1263 447 \u12aa.\u121c \u12a8\u1263\u1215\u122d \u12f3\u122d \u12f0\u130d\u121e 114 \u12aa.\u121c \u122d\u1240\u1275 \u120b\u12ed \u12ed\u1308\u129b\u120d\u1362"
          : "Injibara University (INU) is a public higher education institution located in Injibara town, Awi Zone, Amhara Region, Ethiopia (approximately 447 km northwest of Addis Ababa and 114 km southwest of Bahir Dar). It offers undergraduate and postgraduate degree programs across multiple colleges, alongside research and community development initiatives."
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
    ? "\u12a5\u1263\u12ad\u12ce \u1325\u12eb\u1244\u12ce\u1295 \u1260\u130d\u120d\u133d \u12eb\u1235\u1240\u121d\u1321\u1363 \u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u12c8\u12ed\u121d \u1235\u1208 \u120c\u120e\u127d \u1309\u12f3\u12ee\u127d \u1240\u1325\u1270\u129b \u1218\u120d\u1235 \u12a5\u1230\u1323\u1208\u1201\u1362"
    : "Please state your question clearly so I can provide a detailed, direct answer about Injibara University, campus facilities, or general topics.";
}

async function answerCampusQuery(opts) {
  const cfg = opts || {};
  const q = String(cfg.prompt || "").trim();
  const am = isAmharic(q);

  if (!q) {
    return am
      ? "\u12a5\u1295\u12b3\u1295 \u12f0\u1205\u1293 \u1218\u1321! \u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u12c8\u12ed\u121d \u120c\u120b \u121b\u1295\u129b\u12cd\u121d \u1325\u12eb\u1244 \u12ed\u1320\u12ed\u1241\u1362"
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
