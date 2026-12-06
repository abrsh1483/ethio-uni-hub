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
    .replace(/www\.\S+/gi, "")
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
  const timer = controller ? setTimeout(() => controller.abort(), ms || 6000) : null;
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
      ms || 4000
    );
    if (!res.ok) return "";
    return stripHtml(await res.text(), maxLen || 12000);
  } catch {
    return "";
  }
}

function isInuQuery(q) {
  const s = String(q || "");
  const low = s.toLowerCase();
  return (
    /\binu\b/i.test(low) ||
    low.includes("injibara") ||
    low.includes("universtiy") ||
    low.includes("university") ||
    s.includes("\u12a5\u1295\u1305\u1263\u122b") ||
    s.includes("\u12e9\u1292\u1268\u122d\u1232\u1272") ||
    s.includes("\u12ab\u121d\u1353\u1235")
  );
}

function buildComprehensiveInuAnswer(q, liveContext, am) {
  const s = String(q || "");
  const low = s.toLowerCase();
  const blocks = [];

  if (am) {
    blocks.push(
      "\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (Injibara University - INU) \u1260\u12a2\u1275\u12ee\u1335\u12eb \u12a0\u121b\u122b \u12ad\u120d\u120d \u12a0\u12ca \u1265\u1214\u1228\u1230\u1265 \u12a0\u1235\u1270\u12f3\u12f0\u122d \u12de\u1295 \u12a5\u1295\u1305\u1263\u122b \u12a8\u1270\u121b \u12e8\u121a\u1308\u129d \u12e8\u1218\u1295\u130d\u1225\u1275 \u12e9\u1292\u1268\u122d\u1232\u1272 \u1290\u12cd\u1362 \u12a8\u12a0\u12f2\u1235 \u12a0\u1260\u1263 \u1260\u1230\u1230\u121c\u1295 \u121d\u12d5\u122b\u1265 447 \u12aa.\u121c \u12a8\u1263\u1215\u122d \u12f3\u122d \u12f0\u130d\u121e 114 \u12aa.\u121c \u122d\u1240\u1275 \u120b\u12ed \u12ed\u1308\u129b\u120d\u1362"
    );

    if (s.includes("\u1218\u127a") || s.includes("\u1270\u1218\u1230\u1228\u1270") || low.includes("established") || low.includes("founded")) {
      blocks.push(
        "\u12e8\u1218\u1235\u1228\u1273 \u1270\u122d\u12a8፡ \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u1260\u12a2\u1275\u12ee\u1335\u12eb \u1260\u122d\u1260\u122b \u1275\u121d\u1205\u122d\u1275 \u12a0\u1230\u1233\u122d \u121b\u1230\u134b\u1248\u134d \u12e8\u1270\u124b\u1244\u1219 \u12a0\u12f2\u1235 \u12e8\u1270\u1218\u1235\u1228\u1271 \u12e8\u1218\u1295\u130d\u1225\u1275 \u12e9\u1292\u1268\u122d\u1232\u1272\u1276\u127d \u12a0\u129d\u1260\u120d \u1206\u1291 \u12e8\u1270\u124b\u1244\u1219 \u1270\u1245\u121b\u1275 \u1290\u12cd\u1362"
      );
    }

    blocks.push(
      "\u12ab\u121d\u1353\u1236\u127d \u12a5\u1293 \u12a0\u130d\u120d\u130e\u120e\u1276\u127d፡ \u12cb\u1293\u12cd \u130d\u1262 \u1260\u12a5\u1295\u1305\u1263\u122b \u12a8\u1270\u121b \u1232\u1206\u1295 \u1260\u1272\u120a\u120a (Tilili) \u12a8\u1270\u121b \u12f0\u130d\u121e \u1245\u122d\u1295\u132b\u134d \u12ab\u121d\u1353\u1235 \u12a0\u1208\u12cd\u1362 \u12e8\u1218\u1300\u1218\u122a\u12eb \u12f0\u1228\u1303 (Undergraduate) \u12a5\u1293 \u12e8\u12f5\u1205\u1228-\u121d\u1228\u1243 (Postgraduate) \u1275\u121d\u1205\u122d\u1275 \u1260\u1260\u12d9 \u12a8\u1290\u1205\u120d\u12ce\u127d\u1293 \u1275\u121d\u1205\u122d\u1275 \u12ad\u134d\u120d\u127d \u12e8\u121a\u1230\u1327 \u1232\u1206\u1295 \u1208\u1270\u121b\u122a\u12ce\u127d \u1264\u1270-\u1218\u133b\u1215\u134d\u1275 (Library) \u12ab\u134c\u1274\u122a\u12eb (Cafeteria) \u12f6\u122d\u121a\u1270\u122a (Dormitory) \u12ad\u120a\u1292\u12ad (Clinic) \u12a5\u1293 \u122c\u1302\u1235\u1275\u122b\u122d \u12a0\u130d\u120d\u130e\u120e\u1276\u127d \u12a0\u1209\u1275\u1362"
    );

    if (s.includes("\u1355\u122e\u134c\u12d8\u12f3\u1295\u1275") || s.includes("\u12a0\u1235\u1270\u12f3\u1220\u122d") || low.includes("president") || low.includes("admin")) {
      blocks.push(
        "\u12a0\u1218\u122b\u122d \u12a5\u1293 \u12a0\u1235\u1270\u12f3\u1220\u122d፡ \u12e8\u12e9\u1292\u1268\u122d\u1232\u1272\u12cd \u12e8\u12a5\u120b\u120d\u1290\u1275 \u1355\u122c\u12da\u12f3\u1295\u1275 \u12c8\u12ed\u121d \u12e8\u12a0\u1235\u1270\u12f3\u122d \u1203\u100b\u134b\u1275 \u1230\u122e\u12dd \u1235\u1208\u121a\u1245\u12eb\u1220\u1220\u1262 \u12e8\u12a5\u120b\u120d\u1290\u1275 \u1235\u121d \u1260\u1275\u121d\u1205\u122d\u1275 \u121a\u1292\u1335\u1274\u122d \u12c8\u12ed\u121d \u1260\u12e9\u1292\u1268\u122d\u1232\u1272\u12cd \u1240\u122d\u1265 \u12a0\u1235\u1270\u12f3\u122d \u1220\u1290\u12f5 \u121e\u1295\u1260\u1275 \u1218\u1228\u1303 \u1228\u1273\u1265 \u12eb\u122e\u134d\u1235 \u1218\u1228\u1303\u1275 \u12e8\u1270\u1303\u120d\u1362"
      );
    }

    if (liveContext) {
      blocks.push("\u1245\u1270\u129b \u1218\u1228\u1303፡ " + liveContext.slice(0, 450));
    }

    return blocks.join("\n\n");
  }

  blocks.push(
    "Injibara University (INU) is a public higher education institution located in Injibara town, Awi Zone, Amhara Region, Ethiopia (approximately 447 km northwest of Addis Ababa and 114 km southwest of Bahir Dar)."
  );

  blocks.push(
    "Campuses & Academics: INU operates its Main Campus in Injibara town and a branch campus at Tilili (Tilili Campus), offering undergraduate and postgraduate programs across multiple colleges and departments alongside research and community service."
  );

  blocks.push(
    "Campus Services & Leadership: Key campus facilities include the Administration Building, Student Cafeteria, Dormitories, Main Library, Student Clinic, and Registrar services. Executive leadership and administrative officials can be updated over time; check university leadership announcements for the currently serving president and vice presidents."
  );

  if (liveContext) {
    blocks.push("Live campus context: " + liveContext.slice(0, 450));
  }

  return blocks.join("\n\n");
}

async function fetchDirectKnowledgeApi(q, am) {
  const raw = String(q || "").trim();
  if (!raw) return "";

  const low = raw.toLowerCase();
  if (low.includes("horn") && (low.includes("ethiopia") || low.includes("countr"))) {
    return am
      ? "\u12e8\u12a0\u134d\u122a\u12ab \u1240\u122d\u1295 (Horn of Africa) \u1260\u12cb\u1293\u12cd \u12a0\u1228\u1263\u1275 \u1203\u1308\u122b\u1275\u129d \u12eb\u1243\u1245\u134d\u120d\u1362 \u12a5\u1295\u122e\u1275\u121d \u12a2\u1275\u12ee\u1335\u12eb (Ethiopia) \u12a4\u122d\u1275\u122b (Eritrea) \u1236\u121b\u120a\u12eb (Somalia) \u12a5\u1293 \u1302\u1261\u1272 (Djibouti) \u1293\u127d\u12cd\u1362"
      : "The Horn of Africa primarily comprises four countries: Ethiopia, Eritrea, Somalia, and Djibouti.";
  }

  const cleaned = raw
    .replace(/^(what is|who is|where is|explain|tell me about|define|what are)\s+/i, "")
    .replace(/[?.!]+$/g, "")
    .trim();
  if (!cleaned) return "";

  const wikiLang = am ? "am" : "en";
  for (const lang of [wikiLang, "en"]) {
    try {
      const searchUrl =
        "https://" +
        lang +
        ".wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
        encodeURIComponent(cleaned) +
        "&format=json&utf8=1&srlimit=1";
      const sRes = await fetchWithTimeout(
        searchUrl,
        { headers: { "User-Agent": "EthioUniHub/1.0 (contact@injibara.edu.et)" } },
        3500
      );
      if (!sRes.ok) continue;
      const sData = await sRes.json().catch(() => null);
      const title = sData && sData.query && sData.query.search && sData.query.search[0] && sData.query.search[0].title;
      if (!title) continue;

      const sumUrl =
        "https://" +
        lang +
        ".wikipedia.org/api/rest_v1/page/summary/" +
        encodeURIComponent(title);
      const pRes = await fetchWithTimeout(
        sumUrl,
        { headers: { "User-Agent": "EthioUniHub/1.0 (contact@injibara.edu.et)" } },
        3500
      );
      if (!pRes.ok) continue;
      const pData = await pRes.json().catch(() => null);
      if (pData && pData.extract && pData.type !== "disambiguation") {
        return String(pData.extract).trim();
      }
    } catch {}
  }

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

  const instructionText = [
    "You are the official AI assistant for Injibara University (INU).",
    "Answer every question about Injibara University (location, history, campuses, colleges, departments, registrar, dorms, cafeteria, library, clinic, leadership, announcements) as well as general knowledge questions thoroughly, accurately, and directly.",
    "STRICT RULE: Never output any URLs, website links, Google Maps links, or source citations.",
    am
      ? "Respond naturally, clearly, and in detail in Amharic (Ethiopic script)."
      : "Respond naturally, clearly, and in detail in English."
  ].join("\n");

  const promptText = [
    liveContext ? "Live INU & knowledge API context:\n" + liveContext : "",
    "Question: " + q
  ]
    .filter(Boolean)
    .join("\n\n");

  const bodyObj = {
    system_instruction: { parts: [{ text: instructionText }] },
    contents: [{ role: "user", parts: [{ text: promptText }] }],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 2048
    }
  };

  const versions = ["v1beta", "v1"];
  const authModes = [
    {
      urlSuffix: (key) => "?key=" + encodeURIComponent(key),
      headers: (key) => ({ "Content-Type": "application/json", "x-goog-api-key": key })
    },
    {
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
            12000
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
      ? "\u12a5\u1295\u12b3\u1295 \u12f0\u1205\u1293 \u1218\u1321! \u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u121b\u1295\u129b\u12cd\u121d \u1325\u12eb\u1244 \u12ed\u1320\u12ed\u1241\u1362"
      : "Welcome! Ask any question about Injibara University (INU).";
  }

  // Personal student records (grades, GPA, ID, profile) strictly use browser localStorage
  if (isPersonalStudentQuery(q)) {
    const localStudent = extractLocalStorageStudentInfo(cfg);
    return cleanDirectAnswer(formatPersonalStudentResponse(localStudent, am));
  }

  // All other queries fetch directly from APIs / live endpoints (never localStorage)
  const [siteText, tgText, wikiExtract] = await Promise.all([
    fetchLiveApiText(INU_WEBSITE, 5000, 3000),
    fetchLiveApiText(INU_TG_URL, 5000, 3000),
    isInuQuery(q) ? Promise.resolve("") : fetchDirectKnowledgeApi(q, am)
  ]);

  const liveContext = [
    siteText ? siteText.slice(0, 1400) : "",
    tgText ? tgText.slice(0, 1400) : "",
    wikiExtract ? wikiExtract : ""
  ]
    .filter(Boolean)
    .join("\n\n");

  const aiReply = await askGoogleGemini(q, liveContext, am);
  if (aiReply) {
    return cleanDirectAnswer(aiReply);
  }

  if (isInuQuery(q)) {
    return cleanDirectAnswer(buildComprehensiveInuAnswer(q, liveContext, am));
  }

  if (wikiExtract) {
    return cleanDirectAnswer(wikiExtract);
  }

  return am
    ? "\u12a5\u1263\u12ad\u12ce \u1325\u12eb\u1244\u12ce\u1295 \u1260\u130d\u120d\u133d \u12eb\u1235\u1240\u121d\u1321\u1363 \u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u12c8\u12ed\u121d \u1235\u1208 \u120c\u120e\u127d \u1309\u12f3\u12ee\u127d \u1240\u1325\u1270\u129b \u1218\u120d\u1235 \u12a5\u1230\u1323\u1208\u1201\u1362"
    : "Please state your question clearly so I can provide a direct answer about Injibara University or general knowledge.";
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
