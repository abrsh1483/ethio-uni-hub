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
    s.includes("\u121d\u1292\u1295 \u1290\u1205") ||
    low.includes("who are you") ||
    low.includes("what are you") ||
    low === "who r u"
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

function sanitizeOutput(text) {
  return String(text || "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/www\.\S+/gi, "")
    .replace(/Google Maps:\s*/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function isInuQuestion(q) {
  const s = String(q || "");
  const low = s.toLowerCase();
  return (
    /\binu\b/i.test(low) ||
    low.includes("injibara") ||
    low.includes("injbara") ||
    low.includes("universtiy") ||
    low.includes("university") ||
    low.includes("campus") ||
    s.includes("\u12a5\u1295\u1305\u1263\u122b") ||
    s.includes("\u12e9\u1292\u1268\u122d\u1232\u1272") ||
    s.includes("\u12ab\u121d\u1353\u1235")
  );
}

function answerInuQuestion(q, am) {
  const s = String(q || "");
  const low = s.toLowerCase();

  if (am) {
    const sections = [
      "\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u1260\u12a2\u1275\u12ee\u1335\u12eb \u12a0\u121b\u122b \u12ad\u120d\u120d \u12a0\u12ca \u1265\u1214\u1228\u1230\u1265 \u12a0\u1235\u1270\u12f3\u12f0\u122d \u12de\u1295 \u12a5\u1295\u1305\u1263\u122b \u12a8\u1270\u121b \u12e8\u121a\u1308\u129d \u12e8\u1218\u1295\u130d\u1225\u1275 \u12e9\u1292\u1268\u122d\u1232\u1272 \u1290\u12cd\u1362 \u12a8\u12a0\u12f2\u1235 \u12a0\u1260\u1263 \u1260\u1230\u1230\u121c\u1295 \u121d\u12d5\u122b\u1265 447 \u12aa.\u121c \u12a8\u1263\u1215\u122d \u12f3\u122d \u12f0\u130d\u121e 114 \u12aa.\u121c \u122d\u1240\u1275 \u120b\u12ed \u12ed\u1308\u129b\u120d\u1362"
    ];

    if (s.includes("\u1218\u127a") || s.includes("\u1270\u1218\u1230\u1228\u1270") || low.includes("established") || low.includes("founded")) {
      sections.push(
        "\u1260\u12a2\u1275\u12ee\u1335\u12eb \u1260\u122d\u1260\u122b \u1275\u121d\u1205\u122d\u1275 \u12a0\u1230\u1233\u122d \u121b\u1230\u134b\u134d \u12e8\u1270\u124b\u1244\u1219 \u12a0\u12f2\u1235 \u12e8\u1270\u1218\u1235\u1228\u1271 \u12e8\u1218\u1295\u130d\u1225\u1275 \u12e9\u1292\u1268\u122d\u1232\u1272\u1276\u127d \u12a0\u129d\u1260\u120d \u1206\u1291 \u12e8\u1270\u124b\u1244\u1219 \u1270\u1245\u121b\u1275 \u1290\u12cd\u1362"
      );
    }

    sections.push(
      "\u12cb\u1293\u12cd \u12ab\u121d\u1353\u1235 \u1260\u12a5\u1295\u1305\u1263\u122b \u12a8\u1270\u121b \u1232\u1206\u1295 \u1260\u1272\u120a\u120a \u12a8\u1270\u121b \u12f0\u130d\u121e \u1245\u122d\u1295\u132b\u134d \u12ab\u121d\u1353\u1235 \u12a0\u1208\u12cd\u1362 \u12e8\u1218\u1300\u1218\u122a\u12eb \u12f0\u1228\u1303 \u12a5\u1293 \u12e8\u12f5\u1205\u1228-\u121d\u1228\u1243 \u1270\u121d\u1205\u122d\u1275 \u1260\u1260\u12d9 \u12a8\u1290\u1205\u120d\u12ce\u127d \u12a5\u1293 \u1275\u121d\u1205\u122d\u1275 \u12ad\u134d\u120d\u127d \u12e8\u121a\u1230\u1327 \u1232\u1206\u1295 \u1264\u1270-\u1218\u133b\u1215\u134d\u1275\u1363 \u12ab\u134c\u1274\u122a\u12eb\u1363 \u12f6\u122d\u121a\u1270\u122a\u1363 \u12ad\u120a\u1292\u12ad \u12a5\u1293 \u122c\u1302\u1235\u1275\u122b\u122d \u12a0\u130d\u120d\u130e\u120e\u1276\u127d \u12a0\u1209\u1275\u1362"
    );

    if (s.includes("\u1270\u121b\u122a") || low.includes("student") || low.includes("how many")) {
      sections.push(
        "\u12e8\u12e9\u1292\u1268\u122d\u1232\u1272\u12cd \u12e8\u12a5\u120b\u120d\u1290\u1275 \u12e8\u1270\u121b\u122a\u12ce\u127d \u1261\u12db\u1275 \u1260\u12a4\u122d\u1235 \u12a4\u122d\u1235 \u1260\u12a9\u1205\u120d\u12ce\u127d \u12a5\u1293 \u1260\u1275\u121d\u1205\u122d\u1275 \u1250\u1290\u121b\u1275 \u1218\u1233\u1228\u1276\u127d \u121e\u1295\u1260\u1275 \u1235\u1208\u121a\u1240\u12eb\u1220\u1220\u1262 \u1220\u1295\u12f0\u12a0\u122d \u12e8\u12a5\u120b\u120d\u1290\u1275 \u12a0\u1245\u121d \u1218\u1228\u1303 \u1260\u122c\u1302\u1235\u1275\u122b\u122d \u12c8\u12ed\u121d \u1260\u12e9\u1292\u1268\u122d\u1232\u1272\u12cd \u1245\u122d\u1265 \u12a0\u1235\u1270\u12f3\u122d \u1220\u1290\u12f5 \u12e8\u1270\u1303\u120d\u1362"
      );
    }

    return sections.join("\n\n");
  }

  const enSections = [
    "Injibara University (INU) is a public university located in Injibara town, Awi Zone, Amhara Region, Ethiopia (about 447 km northwest of Addis Ababa and 114 km southwest of Bahir Dar).",
    "It operates a Main Campus in Injibara and a branch campus in Tilili, offering undergraduate and postgraduate programs along with student services including library, cafeteria, dormitories, clinic, and registrar offices."
  ];

  if (low.includes("student") || low.includes("how many")) {
    enSections.push(
      "Current student enrollment figures at Injibara University vary by academic year, intake, and program level (undergraduate and postgraduate); up-to-date enrollment statistics are published through the university registrar and institutional administration."
    );
  }

  return enSections.join("\n\n");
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
      const sRes = await fetch(searchUrl, {
        headers: { "User-Agent": "EthioUniHubBot/1.0" }
      });
      if (!sRes.ok) continue;
      const sData = await sRes.json();
      const title = sData && sData.query && sData.query.search && sData.query.search[0] && sData.query.search[0].title;
      if (!title) continue;

      const sumUrl =
        "https://" +
        lang +
        ".wikipedia.org/api/rest_v1/page/summary/" +
        encodeURIComponent(title);
      const pRes = await fetch(sumUrl, {
        headers: { "User-Agent": "EthioUniHubBot/1.0" }
      });
      if (!pRes.ok) continue;
      const pData = await pRes.json();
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
      ? "\u12a5\u1294 \u12e8\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u12e8\u130d\u1262 AI \u1228\u12f3\u1275 \u1290\u129e\u1362 \u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 \u1200\u120b\u120d\u1290\u1275 \u12ab\u121d\u1353\u1236\u127d \u12a0\u130d\u120d\u130e\u120e\u1276\u127d \u12a5\u1293 \u12a0\u130c\u120e\u120d\u1276\u127d \u12a5\u1293 \u12e8\u12e8\u1230\u1260\u1220\u1260 \u12a5\u12cd\u1240\u1275 \u1325\u12eb\u1244\u12ce\u1295 \u1260\u1240\u1325\u1323 \u12a5\u1218\u120d\u1235\u1208\u1201\u1362"
      : "I am the campus AI assistant for Injibara University (INU). I can answer questions about INU's location, campuses, services, and general knowledge directly.";
  }

  if (isPersonalQuery(q)) {
    return sanitizeOutput(formatPersonalAnswer(getLocalStudent(cfg), am));
  }

  if (isInuQuestion(q)) {
    return sanitizeOutput(answerInuQuestion(q, am));
  }

  const wikiText = await fetchWikipediaSummary(q, am);
  if (wikiText) {
    return sanitizeOutput(wikiText);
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
  REGISTRAR_URL: "http://172.16.2.3"
};
