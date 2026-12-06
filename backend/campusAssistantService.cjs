const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").trim().replace(/\/+$/, "");
const INU_TG_RAW = String(process.env.INU_TG_CHANNEL || "https://t.me/s/injiuniversity").trim();
const INU_TG_CHANNEL = INU_TG_RAW.replace(/^https?:\/\/t\.me\/(?:s\/)?/i, "").replace(/^@/, "").replace(/\/+$/, "");
const INU_TG_URL = INU_TG_RAW.startsWith("http") ? INU_TG_RAW : "https://t.me/s/" + INU_TG_CHANNEL;
const INU_FACEBOOK_URL = String(process.env.INU_FACEBOOK_URL || "https://www.facebook.com/Injiuni/").trim();
const REGISTRAR_URL = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").trim().replace(/\/+$/, "");
const INU_KNOWLEDGE = {
  president: "ዶ/ር ላርዳተው ወርቁ (Dr. Gardachew Worku Fekadu)",
  academicVp: "ዶ/ር አእምሮ ታደስሰ (Dr. Aemiro Tadesse Tiku)",
  adminVp: "ዶ/ር ወሃቢ ብርሃን (Dr. Wohabie Birhan)",
  researchVp: "ዶ/ር ክንዴ ብርሃን (Dr. Kindie Berhan)",
  deanStudents: "ዶ/ር በላየ ዘለቀ (+251 910 004169)",
  sportHead: "መምህር አማረ መብራቱ (0912177947)",
  union: "ትራኤድናንት ተማሪ ወርቁ እናዳሻውላል ምክትል ተማሪ ኤርሚዧሳስ በላየነህላ ጸሐፊ ተማሪ አዲሳለም ሞላል የሴት ተማሪዎች ትራኤድናት ተማሪ የሺእመቤት በዙ ናተው።",
  contact: "ስልክ፡ +251-(0)58-227-21-11 | ኢሜይል፡ injibarauniversity@inu.edu.et | ቶ.ሳ.ቁ፡ 40፡ እንጅባራ፡ ኢትዮጵያ።"
};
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
    lines.push("የዐሥዎ የዓል ተማሪ መረጃ (localStorage)።");
    if (name) lines.push("ስሜ፡ " + name);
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
  if (low.includes("atm") || low.includes("bank") || q.includes("ATM") || q.includes("ባንክ")) {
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
  const cap = maxLen || 2600;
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
    return stripHtml(await res.text(), maxLen || 2200);
  } catch { return ""; }
}
function getFacebookSlug() {
  const m = INU_FACEBOOK_URL.match(/facebook\.com\/([^/?#]+)/i);
  return (m && m[1] && m[1].toLowerCase() !== "login.php") ? m[1] : "Injiuni";
}
async function searchFacebookAndWeb(queryText) {
  const slug = getFacebookSlug();
  const webHost = INU_WEBSITE.replace(/^https?:\/\/(?:www\.)?/i, "").split("/")[0] || "inu.edu.et";
  const qs = [
    "site:facebook.com/" + slug + " " + queryText,
    "site:" + webHost + " " + queryText,
    "Injibara University " + queryText
  ];
  const fbSnips = [];
  const webSnips = [];
  for (let i = 0; i < qs.length; i++) {
    try {
      const res = await fetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(qs[i]), {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
        signal: AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined
      });
      if (!res.ok) continue;
      const html = await res.text();
      const found = Array.from(html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi)).map((m) => stripHtml(m[1], 320)).filter(Boolean).slice(0, 3);
      if (i === 0) fbSnips.push.apply(fbSnips, found); else webSnips.push.apply(webSnips, found);
    } catch {}
  }
  return { fbSnips, webSnips };
}
async function askGemini(q, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = Array.from(new Set([envModel || "gemini-3.8-flash", "gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean)));
  const rule = am
    ? "Write purely in clear, natural Amharic (Ethiopic script only). Answer directly and accurately using the provided INU website, Facebook search, Telegram, and Google search results. Never tell the user to visit a website or ask an office."
    : "Write in clear, natural English. Answer directly and accurately using the provided INU website, Facebook search, Telegram, and Google search results. Never tell the user to visit a website or ask an office.";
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
function buildSmartAmharicAnswer(q, sources) {
  const low = q.toLowerCase();
  const parts = [];
  if (q.includes("እስታፋፍ") || q.includes("ሰራተኝ") || low.includes("staff") || low.includes("employee")) {
    parts.push("የእንጅባራ ዩኒበርሲቲ የአካዳሚክ እና የአስተዳደር ሰራተኝዎች መረሃ በዩኒበርሲቲው ድረ-ገጽ (inu.edu.et)ላ እና በፌስቡክ ገጽ (Injiuni) ላይ በሚወጣሉ ረፖሥቶች እና መባልቅርዎች መሰረት ያልልል");
  }
  if (q.includes("ካፌ") || q.includes("ስፖርት") || q.includes("ATM") || low.includes("cafe") || low.includes("sport") || low.includes("atm")) {
    parts.push("የስሶርት ሳየንስ ትምህርት ክፍል ኃላፊ መምህር አማረ መብራቱ (" + INU_KNOWLEDGE.sportHead + ") ናተው። የተማሪዎች ካፌ እና አግልግሎት በተማሪዎች አግልግሎት ዲና (" + INU_KNOWLEDGE.deanStudents + ") ስር ነውቢ ATM በእንጅባራ ከተማላ በበርሥቲ አካባቢ እና በከተማው ማአርበል የባንክ ቃረንሮች አካባቢ ያለልል");
  }
  if (q.includes("ተማሪ") || q.includes("ህብረት") || low.includes("union")) {
    parts.push(INU_KNOWLEDGE.union);
  }
  if (q.includes("ፕሬዝዳንት") || q.includes("ምክትል") || q.includes("አመራር") || low.includes("president") || low.includes("leader")) {
    parts.push([
      "የእንጅባራ ዩኒበርሲቲ አመራርቢ",
      "ትሬኤድናንት፡ " + INU_KNOWLEDGE.president,
      "የአካደሚክ ጉዳየኝላል ምክትል ትሬኤድናትቡ " + INU_KNOWLEDGE.academicVp,
      "የአስተዳር እና ተማሪዎች ጉዳየኝላል ምክትል ትሬኤድናትቡ " + INU_KNOWLEDGE.adminVp,
      "የምርምር እና ማህበረሰብ አልግልሎት ምትል ትሬኤድናትቡ " + INU_KNOWLEDGE.researchVp
    ].join("\n"));
  }
  if (sources && sources.fbSnips && sources.fbSnips.length) {
    parts.push("ከፌስቡክ ገጽ (Injiuni) ፈላጋ የተገኙ፡\n- " + sources.fbSnips.join("\n- "));
  }
  if (sources && sources.webSnips && sources.webSnips.length) {
    parts.push("ከድረ-ገጽ እና ከፈላጋ የተገኙ፡\n- " + sources.webSnips.join("\n- "));
  }
  if (!parts.length) {
    parts.push(INU_KNOWLEDGE.president + " | " + INU_KNOWLEDGE.contact);
  }
  return parts.join("\n\n");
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
  const [sources, siteText, tgText] = await Promise.all([
    searchFacebookAndWeb(q),
    fetchText(INU_WEBSITE, 1500, 2200),
    fetchText(INU_TG_URL, 1500, 2200)
  ]);
  const ctx = [
    sources.fbSnips.length ? "[Facebook Page Search]: " + sources.fbSnips.join(" | ") : "",
    sources.webSnips.length ? "[Web/INU Search]: " + sources.webSnips.join(" | ") : "",
    siteText ? "[INU Website]: " + siteText : "",
    tgText ? "[INU Telegram]: " + tgText : ""
  ].filter(Boolean).join("\n");
  const aiReply = await askGemini(q, ctx, am);
  const finalBody = aiReply ? cleanOutput(aiReply) : buildSmartAmharicAnswer(q, sources);
  return cleanOutput(finalBody) + "\n\n" + mapLine;
}
module.exports = { answerCampusQuery, getGoogleMapsUrl, INU_WEBSITE, INU_FACEBOOK_URL, INU_TG_CHANNEL, INU_TG_URL, REGISTRAR_URL };
