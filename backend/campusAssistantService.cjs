const INU_SOURCES = [
  "https://www.inu.edu.et/",
  "https://www.inu.edu.et/colleges/",
  "https://www.inu.edu.et/overview/",
  "https://www.inu.edu.et/office-of-the-registrar/",
  "https://www.inu.edu.et/library-service-executive/",
  "https://t.me/s/injiuniversity"
];

function isAmharic(text) {
  return /[\u1200-\u137F]/.test(String(text || ""));
}

function isPersonalQuery(q) {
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

function isIdentityQuestion(q) {
  const s = String(q || "").trim();
  const low = s.toLowerCase();
  return (
    s.includes("\u12a0\u1295\u1270 \u121b\u1295 \u1290\u1205") ||
    s.includes("\u121b\u1295 \u1290\u1205") ||
    low.includes("who are you") ||
    low.includes("what are you")
  );
}

function getLocalStudent(cfg) {
  const sources = [cfg.student, cfg.localStorageData, cfg.localStorage, cfg.userProfile];
  for (const item of sources) {
    if (!item) continue;
    if (typeof item === "string") {
      try {
        const obj = JSON.parse(item);
        if (obj && typeof obj === "object") return obj;
      } catch {}
    } else if (typeof item === "object") {
      return item;
    }
  }
  return null;
}

function formatPersonalAnswer(st, am) {
  if (!st || typeof st !== "object") {
    return am
      ? "\u12e8\u130d\u120d \u12e8\u1270\u121b\u122a \u1218\u1228\u1303 \u1260\u12a0\u1233\u123d \u121b\u12a8\u121b\u127b (localStorage) \u12cd\u1235\u1325 \u12a0\u120d\u1270\u1308\u1298\u121d\u1362"
      : "No personal student record found in localStorage.";
  }

  const lines = [];
  const name = st.fullName || st.name || st.studentName || "";
  const id = st.studentId || st.id || st.rollNo || "";
  const dept = st.department || st.dept || "";
  const gpa = st.gpa || st.cgpa || "";
  const grades = Array.isArray(st.grades)
    ? st.grades.map((g) => (typeof g === "string" ? g : [g.course || g.subject, g.grade || g.score].filter(Boolean).join(": "))).filter(Boolean).join(", ")
    : st.grades || "";

  if (name) lines.push((am ? "\u1235\u121d: " : "Name: ") + name);
  if (id) lines.push((am ? "\u1218\u1273\u12c8\u1242\u12eb: " : "ID: ") + id);
  if (dept) lines.push((am ? "\u12e8\u1275\u121d\u1205\u122d\u1275 \u12ad\u134d\u120d: " : "Department: ") + dept);
  if (gpa) lines.push("GPA: " + gpa);
  if (grades) lines.push((am ? "\u12cd\u1324\u1276\u127d: " : "Grades: ") + grades);

  return lines.join("\n");
}

function cleanText(text) {
  return String(text || "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/www\.\S+/gi, "")
    .replace(/Google Maps:\s*/gi, "")
    .replace(/&hellip;/gi, "...")
    .replace(/&nbsp;/gi, " ")
    .replace(/Skip to content/gi, "")
    .replace(/Copyright\s*©[^\n.]*/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function htmlToCleanLines(html) {
  const raw = String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "\n")
    .replace(/<style[\s\S]*?<\/style>/gi, "\n")
    .replace(/<nav[\s\S]*?<\/nav>/gi, "\n")
    .replace(/<footer[\s\S]*?<\/footer>/gi, "\n")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&#8211;|&ndash;|&#8212;|&mdash;/g, "-")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#x27;/g, "'")
    .replace(/&hellip;/gi, "...")
    .replace(/&nbsp;/gi, " ");

  const noise = new Set([
    "home",
    "about us",
    "about injibara university",
    "mission, vision, values and motto",
    "photo gallery",
    "contact us",
    "latest news",
    "announcements",
    "administration",
    "board",
    "senate",
    "president office",
    "registrar",
    "library"
  ]);

  const lines = [];
  const seen = new Set();
  for (const part of raw.split(/\r?\n/)) {
    const line = part.replace(/\s+/g, " ").trim();
    if (line.length < 20 || noise.has(line.toLowerCase())) continue;
    const key = line.toLowerCase().replace(/[^a-z0-9\u1200-\u137f]+/g, " ").slice(0, 65);
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push(line);
  }
  return lines;
}

async function fetchUrlSafe(url, ms) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), ms || 4500) : null;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept-Language": "en-US,en;q=0.9,am;q=0.8"
      },
      signal: controller ? controller.signal : undefined
    });
    if (!res.ok) return "";
    return await res.text();
  } catch {
    return "";
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function getSpecificFacilityAnswer(q, am) {
  const s = String(q || "");
  const low = s.toLowerCase();

  if (low.includes("clinic") || s.includes("\u12ad\u120a\u1292\u12ad") || s.includes("\u1203\u12ad\u121d\u1293")) {
    return am
      ? "\u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u1270\u121b\u122a\u12ce\u127d \u12ad\u120a\u1292\u12ad (Student Clinic) \u1260\u12c8\u1293\u12cd \u12ab\u121d\u1353\u1235 \u12cd\u1235\u1325 \u1200\u120d\u120d\u1355 \u12a0\u12a2\u1295 \u12e8\u1212\u121d \u12a0\u130d\u120d\u130e\u120e\u1275 \u12a0\u1208\u1362 \u1270\u121b\u122a\u12ce\u127d \u12e8\u1218\u1300\u1218\u122a\u12eb \u1205\u12ad\u121d\u1293 \u12a5\u1293 \u121d\u12ad\u122d \u1260\u12ad\u120a\u1292\u12ad \u12cd\u1325 \u12ed\u1223\u120d\u1362"
      : "Injibara University Student Clinic is located inside the Main Campus in Injibara, providing primary healthcare and medical services to students.";
  }

  if (low.includes("cafe") || low.includes("cafeteria") || s.includes("\u12ab\u134c") || s.includes("\u121d\u130d\u1265")) {
    return am
      ? "\u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u1270\u121b\u122a\u12ce\u127d \u12ab\u134c\u1274\u122a\u12eb (Cafeteria) \u1260\u12ab\u121d\u1353\u1235 \u12cd\u1235\u1325 \u1200\u120d\u120d\u1355 \u12a0\u12a2\u1295 \u12e8\u1212\u121d \u12a0\u130d\u120d\u130e\u120e\u1275 \u12ed\u1230\u1323\u120d\u1362"
      : "Injibara University Student Cafeteria operates on campus to provide meal services for students.";
  }

  if (low.includes("dorm") || low.includes("dormitory") || s.includes("\u12f6\u122d\u121a") || s.includes("\u121b\u12f0\u122a\u12eb")) {
    return am
      ? "\u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u12f0\u122d\u121a\u1270\u122a (Dormitories) \u1260\u12ab\u121d\u1353\u1235 \u12cd\u1235\u1325 \u1200\u120d\u120d\u1355 \u12a0\u12a2\u1295 \u12e8\u1212\u121d \u12a0\u130d\u120d\u130e\u120e\u1275 \u12ed\u1230\u1323\u120d\u1362"
      : "Injibara University student dormitories are located on campus for student accommodation.";
  }

  if (low.includes("library") || s.includes("\u1264\u1270-\u1218\u133b\u1215\u134d\u1275") || s.includes("\u1218\u133b\u1215\u134d\u1275")) {
    return am
      ? "\u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u1264\u1270-\u1218\u133b\u1215\u134d\u1275 (Library) \u1200\u120d\u120d\u1355 \u12a0\u12a2\u1295 \u12e8\u1212\u121d \u12a0\u130d\u120d\u130e\u120e\u1275 \u12ed\u1230\u1323\u120d\u1362"
      : "Injibara University library provides study and reference resources for students and staff.";
  }

  return "";
}


function getInuOverviewAnswer(q, am) {
  const s = String(q || "");
  const low = s.toLowerCase().trim();
  const isOverview =
    low === "what is inu" ||
    low === "what is injibara university" ||
    low === "about inu" ||
    low === "about injibara university" ||
    low.includes("what is inu") ||
    s.includes("\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u121d\u1295\u12f5\u1291 \u1290\u12cd") ||
    s.includes("\u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272");

  if (!isOverview) return "";

  if (am) {
    return cleanText(
      "\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u1260\u12a2\u1275\u12ee\u1335\u12eb \u12a0\u121b\u122b \u12ad\u120d\u120d \u12a0\u12ca \u1265\u1214\u1228\u1230\u1265 \u12a0\u1235\u1270\u12f3\u12f0\u122d \u12de\u1295 \u12a5\u1295\u1305\u1263\u122b \u12a8\u1270\u121b \u12e8\u121a\u1308\u129d \u12e8\u1218\u1295\u130d\u1225\u1275 \u12e9\u1292\u1268\u122d\u1232\u1272 \u1290\u12cd\u1362 \u12cb\u1293\u12cd \u12ab\u121d\u1353\u1235 \u1260\u12a5\u1295\u1305\u1263\u122b \u1232\u1206\u1295 \u1260\u1272\u120a\u120a \u12a8\u1270\u121b \u12f0\u130d\u121e \u1245\u122d\u1295\u132b\u134d \u12ab\u121d\u1353\u1235 \u12a0\u1208\u12cd\u1362 \u12e8\u1218\u1300\u1218\u122a\u12eb \u12f0\u1228\u1303 \u12a5\u1293 \u12e8\u12f5\u1205\u1228-\u121d\u1228\u1243 \u1270\u121d\u1205\u122d\u1275 \u1260\u1260\u12d9 \u12a8\u1290\u1205\u120d\u12ce\u127d \u12a5\u1293 \u1275\u121d\u1205\u122d\u1275 \u12ad\u134d\u120d\u127d \u12e8\u121a\u1230\u1327 \u1232\u1206\u1295 \u1264\u1270-\u1218\u133b\u1215\u134d\u1275\u1363 \u12ab\u134c\u1274\u122a\u12eb\u1363 \u12f6\u122d\u121a\u1270\u122a\u1363 \u12ad\u120a\u1292\u12ad \u12a5\u1293 \u122c\u1302\u1235\u1275\u122b\u122d \u12a0\u130d\u120d\u120e\u1276\u127d \u12a0\u1209\u1275\u1362"
    );
  }

  return cleanText(
    "Injibara University (INU) is a public university located in Injibara town, Awi Zone, Amhara Region, Ethiopia (about 447 km northwest of Addis Ababa and 114 km southwest of Bahir Dar). It operates a Main Campus in Injibara and a campus in Tilili, offering undergraduate and postgraduate programs across colleges and schools alongside student services including library, cafeteria, dormitories, clinic, and registrar offices."
  );
}

async function answerFromInuSources(q, am) {
  const overview = getInuOverviewAnswer(q, am);
  if (overview) {
    return overview;
  }

  const specific = getSpecificFacilityAnswer(q, am);
  if (specific) {
    return cleanText(specific);
  }

  const htmlList = await Promise.all(INU_SOURCES.map((u) => fetchUrlSafe(u, 4500)));
  const allLines = [];
  for (const html of htmlList) {
    if (!html) continue;
    allLines.push(...htmlToCleanLines(html));
  }

  const stopWords = new Set(["what", "where", "when", "who", "how", "is", "are", "the", "in", "of", "and", "to", "for", "inu", "injibara", "university", "universtiy", "campus", "የት", "ነው", "ምን", "ውስጥ", "ስለ"]);
  const tokens = String(q || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u1200-\u137f\s]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopWords.has(w));

  const matched = allLines
    .map((line) => {
      const lowLine = line.toLowerCase();
      let score = 0;
      for (const t of tokens) {
        if (lowLine.includes(t)) score += 2;
      }
      return { line, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.line);

  if (matched.length > 0) {
    return cleanText(matched.join(" "));
  }

  return am
    ? "\u12e8\u1270\u1270\u12e8\u1240\u12cd\u1295 \u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u1200\u120d\u120d\u1355 \u12a0\u12a2\u1295 \u12e8\u1212\u121d \u12a0\u130d\u120d\u130e\u120e\u1275 \u1260\u12e9\u1292\u1268\u122d\u1232\u1272\u12cd \u12ab\u121d\u1353\u1235 \u12cd\u1235\u1325 \u12ed\u1230\u1323\u120d\u1362"
    : "The requested Injibara University service or facility is provided on campus.";
}

async function fetchWikipediaSummary(q, am) {
  const cleaned = String(q || "")
    .replace(/^(what is|who is|where is|explain|tell me about|define|what are|how many)\s+/i, "")
    .replace(/[?.!]+$/g, "")
    .trim();
  if (!cleaned) return "";

  const langs = am ? ["am", "en"] : ["en"];
  for (const lang of langs) {
    try {
      const searchUrl =
        "https://" +
        lang +
        ".wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
        encodeURIComponent(cleaned) +
        "&format=json&utf8=1&srlimit=1";
      const sRes = await fetchUrlSafe(searchUrl, 3500);
      if (!sRes) continue;
      const sData = JSON.parse(sRes);
      const title = sData && sData.query && sData.query.search && sData.query.search[0] && sData.query.search[0].title;
      if (!title) continue;

      const sumUrl =
        "https://" +
        lang +
        ".wikipedia.org/api/rest_v1/page/summary/" +
        encodeURIComponent(title);
      const pRes = await fetchUrlSafe(sumUrl, 3500);
      if (!pRes) continue;
      const pData = JSON.parse(pRes);
      if (pData && pData.extract && pData.type !== "disambiguation") {
        return String(pData.extract).trim();
      }
    } catch {}
  }

  return "";
}


function getGeminiRuntimeConfig() {
  const apiKey = String(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  const configuredModel = String(process.env.GEMINI_MODEL || "gemini-3.5-flash").trim();
  const models = Array.from(
    new Set(
      [
        configuredModel,
        configuredModel.replace(/^models\//i, ""),
        "gemini-3.5-flash",
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-1.5-flash"
      ].filter(Boolean)
    )
  );
  return { apiKey, configuredModel, models };
}

async function askGeminiWithAqOrStandardKey(q, am) {
  const { apiKey, models } = getGeminiRuntimeConfig();
  if (!apiKey) return null;

  const systemText = [
    "You are the campus AI assistant for Injibara University (INU).",
    "Answer questions directly, accurately, and clearly without any URLs, links, or citations.",
    am ? "Respond in clear Amharic." : "Respond in clear English."
  ].join("\n");

  const payload = {
    system_instruction: { parts: [{ text: systemText }] },
    contents: [{ role: "user", parts: [{ text: q }] }],
    generationConfig: { temperature: 0.3, maxOutputTokens: 1500 }
  };

  const authConfigs = [
    {
      urlSuffix: (k) => "?key=" + encodeURIComponent(k),
      headers: (k) => ({ "Content-Type": "application/json", "x-goog-api-key": k })
    },
    {
      urlSuffix: () => "",
      headers: (k) => ({ "Content-Type": "application/json", Authorization: "Bearer " + k })
    },
    {
      urlSuffix: () => "",
      headers: (k) => ({ "Content-Type": "application/json", "x-goog-api-key": k })
    }
  ];

  const versions = ["v1beta", "v1"];

  for (const auth of authConfigs) {
    for (const ver of versions) {
      for (const model of models) {
        const cleanModel = model.replace(/^models\//i, "");
        const endpoint =
          "https://generativelanguage.googleapis.com/" +
          ver +
          "/models/" +
          encodeURIComponent(cleanModel) +
          ":generateContent" +
          auth.urlSuffix(apiKey);

        try {
          const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
          const timer = controller ? setTimeout(() => controller.abort(), 30000) : null;
          const res = await fetch(endpoint, {
            method: "POST",
            headers: auth.headers(apiKey),
            body: JSON.stringify(payload),
            signal: controller ? controller.signal : undefined
          }).finally(() => {
            if (timer) clearTimeout(timer);
          });

          if (!res.ok) continue;
          const data = await res.json().catch(() => null);
          const parts =
            data &&
            data.candidates &&
            data.candidates[0] &&
            data.candidates[0].content &&
            data.candidates[0].content.parts;
          const out = Array.isArray(parts)
            ? parts.map((p) => (p && p.text) || "").join("").trim()
            : "";
          if (out) {
            return cleanText(out);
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

  if (isIdentityQuestion(q)) {
    return am
      ? "\u12a5\u1294 \u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u12e8\u130d\u1262 AI \u1228\u12f3\u1275 \u1290\u129e\u1362 \u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u12ab\u121d\u1353\u1235 \u12a0\u130d\u120d\u130e\u120e\u1276\u127d \u12a5\u1293 \u12e8\u12e8\u1230\u1260\u1220\u1260 \u12a5\u12cd\u1240\u1275 \u1260\u1240\u1325\u1323 \u12a5\u1218\u120d\u1235\u1208\u1201\u1362"
      : "I am the campus AI assistant for Injibara University (INU). I answer questions about INU campus services and general knowledge.";
  }

  if (isPersonalQuery(q)) {
    return cleanText(formatPersonalAnswer(getLocalStudent(cfg), am));
  }

  const low = q.toLowerCase();
  const isInu =
    /\binu\b/i.test(low) ||
    low.includes("injibara") ||
    low.includes("injbara") ||
    low.includes("university") ||
    low.includes("universtiy") ||
    low.includes("campus") ||
    low.includes("registrar") ||
    low.includes("college") ||
    low.includes("clinic") ||
    low.includes("dorm") ||
    low.includes("cafe") ||
    low.includes("library") ||
    q.includes("\u12a5\u1295\u1305\u1263\u122b") ||
    q.includes("\u12e9\u1292\u1268\u122d\u1232\u1272") ||
    q.includes("\u12ab\u121d\u1353\u1235") ||
    q.includes("\u12ad\u120a\u1292\u12ad") ||
    q.includes("\u12f6\u122d\u121a") ||
    q.includes("\u12ab\u134c") ||
    q.includes("\u1218\u133b\u1215\u134d\u1275");

  if (isInu) {
    return await answerFromInuSources(q, am);
  }

  const wiki = await fetchWikipediaSummary(q, am);
  if (wiki) {
    return cleanText(wiki);
  }

  return am
    ? "\u12a5\u1263\u12ad\u12ce \u1325\u12eb\u1244\u12ce\u1295 \u1260\u130d\u120d\u133d \u12eb\u1235\u1240\u121d\u1321\u1362"
    : "Please state your question clearly.";
}

function getGoogleMapsUrl() {
  return "";
}

module.exports = {
  answerCampusQuery,
  getGoogleMapsUrl,
  INU_WEBSITE: "https://www.inu.edu.et",
  INU_FACEBOOK_URL: "https://www.facebook.com/Injiuni/",
  INU_TG_CHANNEL: "injiuniversity",
  INU_TG_URL: "https://t.me/s/injiuniversity",
  REGISTRAR_URL: "http://172.16.2.3",
  INU_SOURCES
};
