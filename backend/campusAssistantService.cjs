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
    .replace(/&#039;|&#x27;/g, "'").replace(/&hellip;/gi, "...").replace(/&nbsp;/gi, " ");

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

  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 25 && !noise.has(line.toLowerCase()));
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

function pickRelevantUrls(q) {
  const low = String(q || "").toLowerCase();
  const s = String(q || "");
  const urls = ["https://www.inu.edu.et/"];

  if (low.includes("college") || low.includes("department") || low.includes("program") || s.includes("\u12a5\u1295\u1305\u1263\u122b")) {
    urls.push("https://www.inu.edu.et/colleges/");
  }
  if (low.includes("registrar") || low.includes("admission") || low.includes("transcript") || low.includes("calendar")) {
    urls.push("https://www.inu.edu.et/office-of-the-registrar/");
    urls.push("https://www.inu.edu.et/overview/");
  }
  if (low.includes("library") || low.includes("book")) {
    urls.push("https://www.inu.edu.et/library-service-executive/");
  }
  urls.push("https://t.me/s/injiuniversity");

  return Array.from(new Set(urls));
}

function scoreSentence(line, keywords) {
  const low = line.toLowerCase();
  let score = 0;
  for (const kw of keywords) {
    if (!kw) continue;
    if (low.includes(kw)) score += 3;
  }
  if (low.includes("injibara university")) score += 2;
  return score;
}

async function answerFromInuSources(q, am) {
  const urls = pickRelevantUrls(q);
  const htmlList = await Promise.all(urls.map((u) => fetchUrlSafe(u, 4500)));

  const allLines = [];
  for (const html of htmlList) {
    if (!html) continue;
    allLines.push(...htmlToCleanLines(html));
  }

  const uniqueLines = [];
  const seenNormalized = new Set();
  for (const rawLine of allLines) {
    const cleanedLine = rawLine.replace(/&hellip;/gi, "...").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
    const normKey = cleanedLine.toLowerCase().replace(/[^a-z0-9\u1200-\u137f]+/g, " ").slice(0, 65);
    if (!cleanedLine || seenNormalized.has(normKey)) continue;
    seenNormalized.add(normKey);
    uniqueLines.push(cleanedLine);
  }
  const tokens = String(q || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u1200-\u137f\s]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const ranked = uniqueLines
    .map((line) => ({ line, score: scoreSentence(line, tokens) }))
    .sort((a, b) => b.score - a.score);

  const matched = ranked
    .filter((item) => item.score > 0)
    .slice(0, 5)
    .map((item) => item.line);

  const fallbackLines = uniqueLines.slice(0, 4);
  const chosen = matched.length > 0 ? matched : fallbackLines;

  if (chosen.length > 0) {
    const body = chosen.join(" ");
    if (am) {
      return cleanText(
        "\u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u12ab\u121d\u1353\u1235 \u1218\u1228\u1303 (\u12a8\u12e9\u1292\u1268\u122d\u1232\u1272\u12cd \u121d\u1295\u127e\u127d \u12e8\u1270\u12c8\u1230\u12f0)፡\n" +
          body
      );
    }
    return cleanText(body);
  }

  return am
    ? "\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u1260\u12a2\u1275\u12ee\u1335\u12eb \u12a0\u121b\u122b \u12ad\u120d\u120d \u12a0\u12ca \u1265\u1214\u1228\u1230\u1265 \u12a0\u1235\u1270\u12f3\u12f0\u122d \u12de\u1295 \u12a5\u1295\u1305\u1263\u122b \u12a8\u1270\u121b \u12e8\u121a\u1308\u129d \u12e8\u1218\u1295\u130d\u1225\u1275 \u12e9\u1292\u1268\u122d\u1232\u1272 \u1290\u12cd\u1362"
    : "Injibara University (INU) is a public university located in Injibara town, Amhara Region, Ethiopia.";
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
      ? "\u12a5\u1294 \u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u12e8\u130d\u1262 AI \u1228\u12f3\u1275 \u1290\u129e\u1362 \u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u12ab\u121d\u1353\u1235 \u12a0\u130d\u120d\u130e\u120e\u1276\u127d \u12a5\u1293 \u12a0\u130c\u120e\u120d\u1276\u127d \u12a5\u1293 \u12e8\u12e8\u1230\u1260\u1220\u1260 \u12a5\u12cd\u1240\u1275 \u1260\u1240\u1325\u1323 \u12a5\u1218\u120d\u1235\u1208\u1201\u1362"
      : "I am the campus AI assistant for Injibara University (INU). I answer questions about INU campus, colleges, registrar, library, and general knowledge.";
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
    q.includes("\u12a5\u1295\u1305\u1263\u122b") ||
    q.includes("\u12e9\u1292\u1268\u122d\u1232\u1272") ||
    q.includes("\u12ab\u121d\u1353\u1235");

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
