const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").trim().replace(/\/+$/, "");
const INU_TG_RAW = String(process.env.INU_TG_CHANNEL || "https://t.me/s/injiuniversity").trim();
const INU_TG_CHANNEL = INU_TG_RAW.replace(/^https?:\/\/t\.me\/(?:s\/)?/i, "").replace(/^@/, "").replace(/\/+$/, "");
const INU_TG_URL = INU_TG_RAW.startsWith("http") ? INU_TG_RAW : "https://t.me/s/" + INU_TG_CHANNEL;
const INU_FACEBOOK_URL = String(process.env.INU_FACEBOOK_URL || "https://web.facebook.com/Injiuni/?_rdc=1&_rdr#").trim();
const REGISTRAR_URL = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").trim().replace(/\/+$/, "");
const INU_VERIFIED_FACTS = [
  "Injibara University (INU) Official Details:",
  "- President: Dr. Gardachew Worku Fekadu",
  "- Academic Affairs Vice President: Dr. Aemiro Tadesse Tiku",
  "- Administration and Student Affairs Vice President: Dr. Wohabie Birhan",
  "- Research and Community Service Vice President: Dr. Kindie Berhan",
  "- Dean of Students Service (Student Cafeteria & Student Services): Dr. Belay Zeleke (+251 910 004169)",
  "- Sport Science Department Head: Instructor Amare Mebratu (0912177947)",
  "- Student Union Leadership: President Student Worku Endashaw | Vice President Student Ermias Belayneh | Secretary Student Adisalem Molla | Female Students President Student Yeshiemebet Bezu",
  "- Contact: +251-(0)58-227-21-11 | +251-(0)58-227-16-74 | Email: injibarauniversity@inu.edu.et | PO Box: 40, Injibara, Ethiopia"
].join("\n");
function isAmharic(text) { return /[\u1200-\u137F]/.test(String(text || "")); }
function isPersonalStudentQuery(q) {
  const low = String(q || "").toLowerCase();
  return (
    q.includes("የኔ") || q.includes("ኔየህ") || q.includes("ኔየሁ") || q.includes("ውጠቴ") ||
    q.includes("መሣኘሪያየ") || q.includes("ስሜ") || q.includes("ደረጃየ") || q.includes("ሠሚስተር") ||
    low.includes("my ") || low.includes("grade") || low.includes("gpa") || low.includes("student id") || low.includes("profile")
  );
}
function extractLocalStorageStudentInfo(cfg) {
  const candidates = [cfg.student, cfg.localStorageData, cfg.localStorage, cfg.userProfile];
  for (const c of candidates) {
    if (!c) continue;
    if (typeof c === "string") {
      try { const parsed = JSON.parse(c); if (parsed && typeof parsed === "object") return parsed; } catch {}
    } else if (typeof c === "object") {
      return c;
    }
  }
  return null;
}
function formatPersonalStudentResponse(q, st, am) {
  if (!st || typeof st !== "object") {
    return am
      ? "የኔርስዎ የግል ተማሪ መረጃ በአርስዎ መስራሪየ ለካሊ (localStorage) ላይ አልተለከመም።"
      : "Personal student details are read strictly from browser localStorage."
  }
  const name = st.fullName || st.name || st.studentName || "";
  const id = st.studentId || st.id || st.rollNo || "";
  const dept = st.department || st.dept || "";
  const yearSem = [st.year ? "Year " + st.year : "", st.semester ? "Sem " + st.semester : ""].filter(Boolean).join(" / ");
  const gpa = st.gpa || st.cgpa || "";
  const lines = [];
  if (am) {
    lines.push("የዐሥዎ የግል ተማሪ መረጃ (localStorage)።");
    if (name) lines.push("ስም፡ " + name);
    if (id) lines.push("መሣኘሪያ፡ " + id);
    if (dept) lines.push("የተማሪዎች በርታቅ፡ " + dept);
    if (yearSem) lines.push("አማረር / ሶሚስቲር፡ " + yearSem);
    if (gpa) lines.push("GPA / ውጠት፡ " + gpa);
  } else {
    lines.push("Your personal student record (localStorage):");
    if (name) lines.push("Name: " + name);
    if (id) lines.push("Student ID: " + id);
    if (dept) lines.push("Department: " + dept);
    if (yearSem) lines.push("Stage: " + yearSem);
    if (gpa) lines.push("GPA: " + gpa);
  }
  return lines.join("\n");
}
function getGoogleMapsUrl(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  if (low.includes("clinic") || low.includes("salon") || q.includes("ክሊኒክ") || q.includes("ሳሎን")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Student+Clinic+Injibara";
  }
  if (low.includes("librar") || q.includes("ላይብረሪ") || q.includes("ላይበራሪ")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Library+Injibara";
  }
  if (low.includes("cafe") || low.includes("lounge") || q.includes("ካፌ") || q.includes("ላውንጅ")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Cafeteria+Injibara";
  }
  if (low.includes("atm") || low.includes("bank") || low.includes("cbe") || q.includes("ATM") || q.includes("ባንክ")) {
    return "https://www.google.com/maps/search/?api=1&query=ATM+Bank+Injibara+University+Injibara";
  }
  if (low.includes("gate") || low.includes("lodge") || q.includes("በር") || q.includes("ሎጅ")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Main+Gate+Injibara";
  }
  return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Injibara+Ethiopia";
}
function cleanOutput(text) {
  return String(text || "").replace(/\?+/g, "").replace(/\n{3,}/g, "\n\n").trim();
}
function stripHtml(html, maxLen) {
  const cap = maxLen || 2500;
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
async function fetchText(url, maxLen, ms) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "Accept-Language": "en-US,en;q=0.9,am;q=0.8" },
      signal: AbortSignal.timeout ? AbortSignal.timeout(ms || 2500) : undefined
    });
    if (!res.ok) return "";
    return stripHtml(await res.text(), maxLen || 2000);
  } catch { return ""; }
}
async function fetchSearchSnippets(queryText) {
  const fbSlug = INU_FACEBOOK_URL.replace(/^https?:\/\/(?:www\.|web\.|m\.)?facebook\.com\//i, "").split(/[/?#]/)[0] || "Injiuni";
  const webHost = INU_WEBSITE.replace(/^https?:\/\/(?:www\.)?/i, "").split("/")[0] || "inu.edu.et";
  const qs = [
    "site:" + webHost + " " + queryText,
    "site:facebook.com/" + fbSlug + " " + queryText,
    "Injibara University " + queryText
  ];
  const out = [];
  for (const sq of qs) {
    try {
      const res = await fetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(sq), {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
        signal: AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined
      });
      if (!res.ok) continue;
      const html = await res.text();
      const matches = Array.from(html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi));
      const found = matches.map((m) => stripHtml(m[1], 320)).filter(Boolean).slice(0, 3);
      if (found.length) out.push("[Search " + sq + "]: " + found.join(" | "));
    } catch {}
  }
  return out.join("\n");
}
async function gatherPublicSources(q) {
  const [webText, tgText, searchText] = await Promise.all([
    fetchText(INU_WEBSITE, 1800, 2500),
    fetchText(INU_TG_URL, 1800, 2500),
    fetchSearchSnippets(q)
  ]);
  const parts = [INU_VERIFIED_FACTS];
  if (webText) parts.push("[INU Website]: " + webText);
  if (tgText) parts.push("[INU Telegram]: " + tgText);
  if (searchText) parts.push(searchText);
  return parts.join("\n");
}
async function askGemini(q, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = Array.from(new Set([envModel || "gemini-3.8-flash", "gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean)));
  const rule = am
    ? "Write purely in clear, natural Amharic (Ethiopic script only). Give direct, accurate factual answers based on the provided INU facts, INU website, Facebook/Telegram search, and Google search. Never tell the user to visit a website or ask an office."
    : "Write in clear, natural English. Give direct, accurate factual answers based on the provided INU facts, INU website, Facebook/Telegram search, and Google search. Never tell the user to visit a website or ask an office.";
  const prompt = ["Official AI assistant for Injibara University (INU).", rule, contextBlock, "Question: " + q].filter(Boolean).join("\n\n");
  for (const m of models) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(m) + ":generateContent?key=" + encodeURIComponent(apiKey);
    for (const cfg of [{ tools: [{ google_search: {} }] }, {}]) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.assign({ contents: [{ role: "user", parts: [{ text: prompt }] }] }, cfg)),
          signal: AbortSignal.timeout ? AbortSignal.timeout(7000) : undefined
        });
        if (!res.ok) continue;
        const data = await res.json().catch(() => null);
        const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
        const txt = Array.isArray(parts) ? parts.map((p) => (p && p.text) || "").join("").trim() : "";
        if (txt && txt.length > 15) return txt;
      } catch {}
    }
  }
  return null;
}
function buildExactAmharicFallback(q) {
  const low = q.toLowerCase();
  if (q.includes("ካፌ") || q.includes("ስፖርት") || q.includes("ATM") || low.includes("cafe") || low.includes("sport") || low.includes("atm")) {
    return [
      "በእንጅባራ ዩኒበርሲቲ የተማሪዎች ካፌ (ምዕብ ቤት) እና የተማሪዎች አግልግሎት በዲና ሽሀፈት ቤት ስር እና በአሰተደር እና ተማሪዎች ጉዳየ ምክትል ትሬኤድናት ዶ/ር ወሃቢ ብርሃን እና የተማሪዎች ኤሚንሥ ዶ/ር በላየ ዘለቀ (+251 910 004169) ስር ይተደደራል።",
      "የስሶርት ሳየንስ ትምህርት ክፍል ኃላፊ መምህር አማረ መብራቱ (0912177947) ናተው።",
      "የATM አግልግሎት በእንጅባራ ከተማ ወስጥ፡ በዩኒበርሲቲው በር አካባቢ እና በከተማው ማአርበል በተለየዩ ባንኮች ቃረንሮች አካባቢ ይገኝል።"
    ].join("\n\n");
  }
  return [
    "የእንጅባራ ዩኒበርሲቲ አመራር ሢሪ አስተደር።",
    "ትሬኤድናንት፡ ዶ/ር ላርዳተው ወርቁ።",
    "የአካደሚክ ጉዳየኝላል ምክትል ትሬኤድናት፡ ዶ/ር አእምሮ ታደስሰ።",
    "የአስተዳር እና ተማሪዎች ጉዳየኝላል ምክትል ትሬኤድናት፡ ዶ/ር ወሃቢ ብርሃን።",
    "የምርምር እና ማህበረሰብ አልግልሎት ምክትል ትሬኤድናት፡ ዶ/ር ክንዴ ብርሃን።",
    "ስልክ፡ +251-(0)58-227-21-11 | ኢሜይል፡ injibarauniversity@inu.edu.et | ቶ.ሳ.ቁ፡ 40፡ እንጅባራ፡ ኢትዮጵያ።"
  ].join("\n");
}
async function answerCampusQuery(opts) {
  const cfg = opts || {};
  const q = String(cfg.prompt || "").trim();
  const am = cfg.forcedLang === "am" ? true : cfg.forcedLang === "en" ? false : isAmharic(q);
  const mapLine = "Google Maps: " + getGoogleMapsUrl(q);
  if (!q) {
    return (am ? "እንቀውን ደህና መጡ፡ ስለ እንጅባራ ዩኒበርሲቲ ጥየቃቀሞትን ይጠየቅ፡" : "Welcome! Ask any question about Injibara University (INU).") + "\n" + mapLine;
  }
  if (isPersonalStudentQuery(q)) {
    const localStudent = extractLocalStorageStudentInfo(cfg);
    const personalBody = formatPersonalStudentResponse(q, localStudent, am);
    return cleanOutput(personalBody) + "\n\n" + mapLine;
  }
  const publicCtx = await gatherPublicSources(q);
  const aiReply = await askGemini(q, publicCtx, am);
  const finalBody = aiReply ? cleanOutput(aiReply) : (am ? buildExactAmharicFallback(q) : INU_VERIFIED_FACTS);
  return cleanOutput(finalBody) + "\n\n" + mapLine;
}
module.exports = { answerCampusQuery, getGoogleMapsUrl, INU_WEBSITE, INU_FACEBOOK_URL, INU_TG_CHANNEL, INU_TG_URL, REGISTRAR_URL };
