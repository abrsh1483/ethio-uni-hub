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
      ? "??? ???? ??? ???? ???? (localStorage) ???????"
      : "Personal student details are read strictly from browser localStorage and were not provided.";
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
    out.push("??? ???? ??? (? localStorage):");
    if (name) out.push("??: " + name);
    if (id) out.push("????? (ID): " + id);
    if (dept) out.push("?????? ???: " + dept);
    if (year || sem) out.push("???: " + [year, sem].filter(Boolean).join(" / "));
    if (gpa) out.push("GPA: " + gpa);
    if (grades) out.push("????: " + grades);
  } else {
    out.push("Personal Student Record (from localStorage):");
    if (name) out.push("Name: " + name);
    if (id) out.push("Student ID: " + id);
    if (dept) out.push("Department: " + dept);
    if (year || sem) out.push("Stage: " + [year, sem].filter(Boolean).join(" / "));
    if (gpa) out.push("GPA: " + gpa);
    if (grades) out.push("Grades: " + grades);
  }

  return out.join("\n");
}

function getGoogleMapsUrl(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  if (low.includes("clinic") || low.includes("salon") || q.includes("????") || q.includes("???")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Student+Clinic+Injibara";
  }
  if (low.includes("librar") || q.includes("?????") || q.includes("?? ?????")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Library+Injibara";
  }
  if (low.includes("cafe") || low.includes("lounge") || q.includes("??") || q.includes("????")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Cafeteria+Injibara";
  }
  if (low.includes("atm") || low.includes("bank") || q.includes("ATM") || q.includes("???")) {
    return "https://www.google.com/maps/search/?api=1&query=ATM+Bank+Injibara+University+Injibara";
  }
  if (low.includes("gate") || low.includes("lodge") || q.includes("??") || q.includes("??")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Main+Gate+Injibara";
  }
  return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Injibara+Ethiopia";
}

function cleanOutput(text) {
  return String(text || "")
    .replace(/\?{2,}/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function stripHtml(html, maxLen) {
  const cap = maxLen || 3000;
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

function extractMatchingChunks(rawText, queryText) {
  const txt = String(rawText || "");
  if (!txt) return [];
  const words = String(queryText || "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}_]+/u)
    .filter((w) => w.length >= 2 && !["what", "is", "the", "of", "in", "for", "and", "inu"].includes(w));

  const chunks = txt
    .split(/(?<=[.!???])\s+|\s*=+\/\/=+|\s*-\s{2,}/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 30 && s.length <= 420)
    .filter((s) => {
      const low = s.toLowerCase();
      if (low.includes("subscribers") && low.includes("download telegram")) return false;
      if (low.includes("skip to content") && low.includes("mission, vision")) return false;
      if (low.includes("addis ababa case enforcement office audit executive ethics")) return false;
      return true;
    });

  if (!words.length) return chunks.slice(0, 2);

  const scored = chunks
    .map((c) => {
      const low = c.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (low.includes(w)) score += 1;
      }
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((x) => x.c).slice(0, 3);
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
    return stripHtml(await res.text(), maxLen || 3000);
  } catch {
    return "";
  }
}

function getFacebookSlug() {
  const m = INU_FACEBOOK_URL.match(/facebook\.com\/([^/?#]+)/i);
  if (m && m[1] && !["login.php", "share.php", "sharer.php", "p"].includes(m[1].toLowerCase())) {
    return m[1];
  }
  return "Injiuni";
}

async function queryGoogleCustomSearch(q) {
  const key = String(process.env.GOOGLE_SEARCH_API_KEY || "").trim();
  const cx = String(process.env.GOOGLE_SEARCH_CX || "").trim();
  if (!key || !cx) return [];
  try {
    const url =
      "https://www.googleapis.com/customsearch/v1?key=" +
      encodeURIComponent(key) +
      "&cx=" +
      encodeURIComponent(cx) +
      "&q=" +
      encodeURIComponent(q);
    const res = await fetchWithTimeout(url, {}, 4000);
    if (!res.ok) return [];
    const data = await res.json().catch(() => null);
    const items = Array.isArray(data && data.items) ? data.items : [];
    return items
      .slice(0, 4)
      .map((it) => [it.title, it.snippet].filter(Boolean).join(" - ").trim())
      .filter((s) => s.length >= 25);
  } catch {
    return [];
  }
}

async function searchLiveSources(queryText) {
  const slug = getFacebookSlug();
  const webHost = INU_WEBSITE.replace(/^https?:\/\/(?:www\.)?/i, "").split("/")[0] || "inu.edu.et";

  const fbQuery = "site:facebook.com/" + slug + " " + queryText;
  const webQuery = "site:" + webHost + " " + queryText;
  const generalQuery = "Injibara University " + queryText;

  const [gcsFb, gcsWeb, gcsGen] = await Promise.all([
    queryGoogleCustomSearch(fbQuery),
    queryGoogleCustomSearch(webQuery),
    queryGoogleCustomSearch(generalQuery)
  ]);

  const fbSnips = gcsFb.slice();
  const webSnips = gcsWeb.concat(gcsGen).slice();

  const ddgQueries = [
    { target: "fb", q: fbQuery },
    { target: "web", q: webQuery },
    { target: "web", q: generalQuery }
  ];

  for (const item of ddgQueries) {
    if (item.target === "fb" && fbSnips.length >= 3) continue;
    if (item.target === "web" && webSnips.length >= 4) continue;
    try {
      const res = await fetchWithTimeout(
        "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(item.q),
        {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            "Accept-Language": "en-US,en;q=0.9,am;q=0.8"
          }
        },
        3500
      );
      if (!res.ok) continue;
      const html = await res.text();
      const snips = Array.from(html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi))
        .map((m) => stripHtml(m[1], 360))
        .filter((s) => s.length >= 25)
        .slice(0, 3);
      if (item.target === "fb") fbSnips.push(...snips);
      else webSnips.push(...snips);
    } catch {}
  }

  return {
    fbSnips: Array.from(new Set(fbSnips)).slice(0, 4),
    webSnips: Array.from(new Set(webSnips)).slice(0, 5)
  };
}

async function askGoogleGemini(q, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  if (!apiKey) {
    return { text: null, reason: "GEMINI_API_KEY is missing in environment variables." };
  }

  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = Array.from(
    new Set(
      [
        envModel || "gemini-3.8-flash",
        "gemini-3.8-flash",
        "gemini-2.5-flash",
        "gemini-2.0-flash"
      ].filter(Boolean)
    )
  );

  const langRule = am
    ? "Write cleanly and naturally in Amharic (Ethiopic script). Answer directly using the provided live INU Facebook search, INU website, Telegram, and Google search results."
    : "Write cleanly and naturally in English. Answer directly using the provided live INU Facebook search, INU website, Telegram, and Google search results.";

  const prompt = [
    "You are the live assistant for Injibara University (INU) serving web chat and Telegram.",
    "Sources: Google Gemini API + Google Search, INU Facebook (" + INU_FACEBOOK_URL + "), INU Website (" + INU_WEBSITE + "), and INU Telegram (" + INU_TG_URL + ").",
    langRule,
    contextBlock,
    "Question: " + q
  ]
    .filter(Boolean)
    .join("\n\n");

  const bodyObj = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
  const versions = ["v1beta", "v1"];
  let lastReason = "Gemini API did not return text.";

  for (const ver of versions) {
    for (const modelName of models) {
      const endpoint =
        "https://generativelanguage.googleapis.com/" +
        ver +
        "/models/" +
        encodeURIComponent(modelName) +
        ":generateContent";

      const authTargets = [
        {
          url: endpoint + "?key=" + encodeURIComponent(apiKey),
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey }
        },
        {
          url: endpoint,
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey, "Authorization": "Bearer " + apiKey }
        }
      ];

      for (const auth of authTargets) {
        try {
          const res = await fetchWithTimeout(
            auth.url,
            {
              method: "POST",
              headers: auth.headers,
              body: JSON.stringify(bodyObj)
            },
            9000
          );
          if (!res.ok) {
            const errTxt = await res.text().catch(() => "");
            lastReason = "HTTP " + res.status + " (" + modelName + "): " + errTxt.slice(0, 120);
            continue;
          }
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
          if (text && text.length > 10) {
            return { text, reason: null };
          }
        } catch (err) {
          lastReason = (err && err.message) ? err.message : String(err);
        }
      }
    }
  }

  return { text: null, reason: lastReason };
}

function buildQueryMatchedFallback(q, sources, siteText, tgText, geminiReason, am) {
  const matchedTg = extractMatchingChunks(tgText, q);
  const matchedSite = extractMatchingChunks(siteText, q);
  const items = []
    .concat(sources.fbSnips || [])
    .concat(sources.webSnips || [])
    .concat(matchedTg)
    .concat(matchedSite)
    .filter(Boolean);

  const unique = Array.from(new Set(items)).slice(0, 4);
  const note = am
    ? "????? (Google Gemini API): " + geminiReason
    : "Note (Google Gemini API): " + geminiReason;

  if (unique.length > 0) {
    const title = am
      ? "????? ?? ????? ???? ???? (INU Facebook, Website, Telegram, Search):"
      : "Query-matched live results from INU Facebook, Website, Telegram, and Search:";
    return title + "\n- " + unique.join("\n- ") + "\n\n" + note;
  }

  return (am
    ? "??? ??? ???? ?INU ???? (Injiuni)? ??-?? (inu.edu.et) ?? ????? ???? ????? ??? ??? ???????"
    : "No directly matching text was found right now from INU Facebook (Injiuni), Website (inu.edu.et), or Telegram.") +
    "\n\n" +
    note;
}

async function answerCampusQuery(opts) {
  const cfg = opts || {};
  const q = String(cfg.prompt || "").trim();
  const am = cfg.forcedLang === "am" ? true : cfg.forcedLang === "en" ? false : isAmharic(q);
  const mapLine = "Google Maps: " + getGoogleMapsUrl(q);

  if (!q) {
    const welcome = am
      ? "???? ??? ??! ?? ????? ?????? (INU) ??? ?????"
      : "Welcome! Ask any question about Injibara University (INU).";
    return welcome + "\n" + mapLine;
  }

  if (isPersonalStudentQuery(q)) {
    const localStudent = extractLocalStorageStudentInfo(cfg);
    const personalBody = formatPersonalStudentResponse(localStudent, am);
    return cleanOutput(personalBody) + "\n\n" + mapLine;
  }

  const [sources, siteText, tgText] = await Promise.all([
    searchLiveSources(q),
    fetchText(INU_WEBSITE, 3200, 3500),
    fetchText(INU_TG_URL, 3200, 3500)
  ]);

  const contextBlock = [
    "INU Facebook URL: " + INU_FACEBOOK_URL,
    "INU Website URL: " + INU_WEBSITE,
    "INU Telegram URL: " + INU_TG_URL,
    sources.fbSnips.length ? "[INU Facebook Search]: " + sources.fbSnips.join(" | ") : "",
    sources.webSnips.length ? "[INU Website & Google Search]: " + sources.webSnips.join(" | ") : "",
    siteText ? "[INU Website Text]: " + siteText.slice(0, 1800) : "",
    tgText ? "[INU Telegram Text]: " + tgText.slice(0, 1800) : ""
  ]
    .filter(Boolean)
    .join("\n");

  const geminiResult = await askGoogleGemini(q, contextBlock, am);
  const body = geminiResult && geminiResult.text
    ? geminiResult.text
    : buildQueryMatchedFallback(q, sources, siteText, tgText, geminiResult.reason, am);

  return cleanOutput(body) + "\n\n" + mapLine;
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
