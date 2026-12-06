const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").trim().replace(/\/+$/, "");
const INU_TG_RAW = String(process.env.INU_TG_CHANNEL || "https://t.me/s/injiuniversity").trim();
const INU_TG_CHANNEL = INU_TG_RAW.replace(/^https?:\/\/t\.me\/(?:s\/)?/i, "").replace(/^@/, "").replace(/\/+$/, "");
const INU_TG_URL = INU_TG_RAW.startsWith("http") ? INU_TG_RAW : "https://t.me/s/" + INU_TG_CHANNEL;
const INU_FACEBOOK_URL = String(process.env.INU_FACEBOOK_URL || "https://web.facebook.com/Injiuni/?_rdc=1&_rdr#").trim();
const REGISTRAR_URL = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").trim().replace(/\/+$/, "");
function isAmharic(text) { return /[\u1200-\u137F]/.test(String(text || "")); }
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
  if (low.includes("gate") || low.includes("lodge") || q.includes("በር") || q.includes("ሎጅ")) {
    return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Main+Gate+Injibara";
  }
  return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Injibara+Ethiopia";
}
function cleanOutput(text) {
  return String(text || "").replace(/\?+/g, "").replace(/\n{3,}/g, "\n\n").trim();
}
function stripHtml(html, maxLen) {
  const cap = maxLen || 2200;
  return String(html || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&#8211;|&ndash;|&#8212;|&mdash;/g, "-").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&#x27;/g, "'").replace(/\s+/g, " ").trim().slice(0, cap);
}
async function fetchText(url, maxLen, ms) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9,am;q=0.8" }, signal: AbortSignal.timeout ? AbortSignal.timeout(ms || 2500) : undefined });
    if (!res.ok) return "";
    return stripHtml(await res.text(), maxLen || 2000);
  } catch { return ""; }
}
async function queryDbSafe(pool, sql, params) {
  if (!pool || typeof pool.query !== "function") return [];
  try {
    const res = await Promise.race([pool.query(sql, params || []), new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 1500))]);
    if (Array.isArray(res) && Array.isArray(res[0])) return res[0];
    if (res && Array.isArray(res.rows)) return res.rows;
    return [];
  } catch { return []; }
}
async function gatherLiveSources(pool, q, student) {
  const low = q.toLowerCase();
  const urls = [INU_WEBSITE];
  if (low.includes("president") || low.includes("vice") || low.includes("admin") || q.includes("ፕሬዝዳንት") || q.includes("ምክትል")) {
    urls.push(INU_WEBSITE + "/president-office/", INU_WEBSITE + "/administration/", INU_WEBSITE + "/about-us/");
  }
  const [webList, tgText, newsRows] = await Promise.all([
    Promise.all(urls.slice(0, 4).map(async (u) => { const t = await fetchText(u, 1800, 2500); return t ? "[INU Web " + u + "]: " + t : ""; })),
    fetchText(INU_TG_URL, 2200, 2500),
    queryDbSafe(pool, "SELECT title, content FROM news ORDER BY news_id DESC LIMIT 3", [])
  ]);
  const parts = [];
  if (newsRows.length) parts.push("[DB News]: " + newsRows.map((r) => (r.title || "") + ": " + String(r.content || "").slice(0, 120)).join(" | "));
  parts.push.apply(parts, webList.filter(Boolean));
  if (tgText) parts.push("[INU Telegram]: " + tgText);
  parts.push("[Official Channels]: Website=" + INU_WEBSITE + " | Facebook=" + INU_FACEBOOK_URL + " | Telegram=" + INU_TG_URL + " | Registrar=" + REGISTRAR_URL + "/My-Grade");
  return parts.join("\n");
}
async function askGemini(q, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = Array.from(new Set(["gemini-2.5-flash", "gemini-2.0-flash", envModel].filter(Boolean)));
  const rule = am ? "Write purely in clear, natural Amharic (Ethiopic script only). Answer directly and accurately with full facts and names without telling the user to visit a website or ask an office." : "Write clearly in natural English. Answer directly and accurately with full facts and names without telling the user to visit a website or ask an office.";
  const prompt = ["Official AI Assistant for Injibara University (INU).", rule, contextBlock, "Question: " + q].filter(Boolean).join("\n\n");
  for (const m of models) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(m) + ":generateContent?key=" + encodeURIComponent(apiKey);
    for (const cfg of [{ tools: [{ google_search: {} }] }, {}]) {
      try {
        const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ contents: [{ role: "user", parts: [{ text: prompt }] }] }, cfg)), signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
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
function buildSmartAmharicFallback(q, liveCtx) {
  const low = q.toLowerCase();
  if (q.includes("ተማሪ") || q.includes("ህብረት") || low.includes("union") || low.includes("student")) {
    return "በእንጅባራ ዩኒበርሲቲ የተማሪዎች ኅብረት ብሮኤድናንት ተማሪ ወርቁ እንዳሻውልላል። ምክትል ብሮኤዳንት ተማሪ ኤርሚዧሳስ በላየነህልላ ጸሐፊ ተማሪ አዲስዓለም ሞላ ናተው። የሴት ተማሪዎች ብሮኤዳንት ተማሪ የሺእመቤት በዙ ናተው።";
  }
  if (q.includes("ፕሬዝዳንት") || q.includes("ምክትል") || low.includes("president")) {
    const snippet = liveCtx ? liveCtx.replace(/\[[^\]]+\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 550) : "";
    return "በእንጅባራ ዩኒበርሲቲ የዩኒበርሲቲው ብሮኤዳንት ቭርሰታቅ አሳሳቦች በአካዳሚክ፭ ብርምርርና ማህበረሰብ አገልግሎት እና በአስተዳደርና ተማሪዎች ጉዳየ ምክትል ብሮኤዳንት የሚመራ መዋቅሪአዊ ተቋም ነው።" + (snippet ? "\n\n" + snippet : "");
  }
  const cleanCtx = liveCtx ? liveCtx.replace(/\[[^\]]+\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 700) : "";
  return "እንጅባራ ዩኒበርሲቲ መረጃ፡ " + (cleanCtx || "በእንጅባራ ከተማ የሚገኝ የመንበርርሥቲ ተቋም ነው።");
}
async function answerCampusQuery(opts) {
  const cfg = opts || {};
  const q = String(cfg.prompt || "").trim();
  const am = cfg.forcedLang === "am" ? true : cfg.forcedLang === "en" ? false : isAmharic(q);
  const mapLine = "Google Maps: " + getGoogleMapsUrl(q);
  if (!q) {
    return (am ? "እንቀውን ደህና መጡ፡ ስለ እንጅባራ ዩኒበርሲቲ ጥየቃቀሞትን ይጠየቀቅ፡" : "Welcome! Ask any question about Injibara University (INU).") + "\n" + mapLine;
  }
  const liveCtx = await gatherLiveSources(cfg.pool || null, q, cfg.student || null);
  const aiReply = await askGemini(q, liveCtx, am);
  const finalBody = aiReply ? cleanOutput(aiReply) : (am ? buildSmartAmharicFallback(q, liveCtx) : (liveCtx || "Injibara University (INU) information retrieved."));
  return cleanOutput(finalBody) + "\n\n" + mapLine;
}
module.exports = { answerCampusQuery, getGoogleMapsUrl, INU_WEBSITE, INU_FACEBOOK_URL, INU_TG_CHANNEL, INU_TG_URL, REGISTRAR_URL };
