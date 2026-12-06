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
  const cap = maxLen || 3000;
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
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
      signal: AbortSignal.timeout ? AbortSignal.timeout(ms || 3000) : undefined
    });
    if (!res.ok) return "";
    return stripHtml(await res.text(), maxLen || 2500);
  } catch { return ""; }
}
async function fetchSearchSnippets(queryText) {
  const fbSlug = INU_FACEBOOK_URL.replace(/^https?:\/\/(?:www\.|web\.|m\.)?facebook\.com\//i, "").split(/[/?#]/)[0] || "Injiuni";
  const webHost = INU_WEBSITE.replace(/^https?:\/\/(?:www\.)?/i, "").split("/")[0] || "inu.edu.et";
  const qs = [
    "site:" + webHost + " " + queryText,
    "site:facebook.com/" + fbSlug + " " + queryText,
    "Injibara University president vice president"
  ];
  const out = [];
  for (const sq of qs) {
    try {
      const res = await fetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(sq), {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
        signal: AbortSignal.timeout ? AbortSignal.timeout(3000) : undefined
      });
      if (!res.ok) continue;
      const html = await res.text();
      const matches = Array.from(html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi));
      const found = matches.map((m) => stripHtml(m[1], 350)).filter(Boolean).slice(0, 3);
      if (found.length) out.push("[Search " + sq + "]: " + found.join(" | "));
    } catch {}
  }
  return out.join("\n");
}
async function queryDbSafe(pool, sql, params) {
  if (!pool || typeof pool.query !== "function") return [];
  try {
    const res = await Promise.race([
      pool.query(sql, params || []),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 1500))
    ]);
    if (Array.isArray(res) && Array.isArray(res[0])) return res[0];
    if (res && Array.isArray(res.rows)) return res.rows;
    return [];
  } catch { return []; }
}
async function gatherServerSources(pool, q) {
  const low = q.toLowerCase();
  const urls = [INU_WEBSITE];
  if (low.includes("president") || low.includes("vice") || low.includes("admin") || low.includes("leader") || q.includes("ፕሬዝዳንት") || q.includes("ምክትል")) {
    urls.push(INU_WEBSITE + "/president/", INU_WEBSITE + "/president-office/", INU_WEBSITE + "/vice-presidents/", INU_WEBSITE + "/administration/");
  }
  const [webList, tgText, searchText, newsRows] = await Promise.all([
    Promise.all(urls.slice(0, 5).map(async (u) => { const t = await fetchText(u, 2200, 3000); return t ? "[INU Website " + u + "]: " + t : ""; })),
    fetchText(INU_TG_URL, 2500, 3000),
    fetchSearchSnippets(q),
    queryDbSafe(pool, "SELECT title, content FROM news ORDER BY news_id DESC LIMIT 3", [])
  ]);
  const parts = [];
  if (newsRows.length) parts.push("[DB News]: " + newsRows.map((r) => (r.title || "") + ": " + String(r.content || "").slice(0, 140)).join(" | "));
  parts.push.apply(parts, webList.filter(Boolean));
  if (tgText) parts.push("[INU Telegram]: " + tgText);
  if (searchText) parts.push(searchText);
  return parts.join("\n");
}
async function askGemini(q, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = Array.from(new Set(["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", envModel].filter(Boolean)));
  const versions = ["v1beta", "v1"];
  const rule = am
    ? "Write purely in clear, natural Amharic (Ethiopic script only). Give direct, accurate factual answers based on the live INU website, Facebook search, Telegram, and Google search data provided. Do not tell the user to visit a website or ask an office."
    : "Write in clear, natural English. Give direct, accurate factual answers based on the live INU website, Facebook search, Telegram, and Google search data provided. Do not tell the user to visit a website or ask an office.";
  const prompt = ["Official AI assistant for Injibara University (INU).", rule, contextBlock, "Question: " + q].filter(Boolean).join("\n\n");
  for (const ver of versions) {
    for (const m of models) {
      const url = "https://generativelanguage.googleapis.com/" + ver + "/models/" + encodeURIComponent(m) + ":generateContent?key=" + encodeURIComponent(apiKey);
      const cfgs = ver === "v1beta" ? [{ tools: [{ google_search: {} }] }, {}] : [{}];
      for (const cfg of cfgs) {
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.assign({ contents: [{ role: "user", parts: [{ text: prompt }] }] }, cfg)),
            signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined
          });
          if (!res.ok) continue;
          const data = await res.json().catch(() => null);
          const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
          const txt = Array.isArray(parts) ? parts.map((p) => (p && p.text) || "").join("").trim() : "";
          if (txt && txt.length > 15) return txt;
        } catch {}
      }
    }
  }
  return null;
}
function formatSmartAmharic(q, ctx) {
  const low = q.toLowerCase();
  if (q.includes("ተማሪ") || q.includes("ህብረት") || low.includes("union") || low.includes("student")) {
    return "በእንጅባራ ዩኒበርሲቲ የተማሪዎች ኅብረት ትሮኤድናንት ተማሪ ወርቁ እንዳሻውላልላል። ምክትል ትሮኤድናት ተማሪ ኤርሚዧሳስ በላየነህልላ ጸሐፊ ተማሪ አዲስዓለም ሞላ ናተው። የሴት ተማሪዎች ትሮኤድናት ተማሪ የሺእመቤት በዙ ናተው።";
  }
  const lines = [];
  lines.push("እንጅባራ ዩኒበርሲቲ የአስተዳደር እና የመረጃ መሀቅላልላ።");
  if (q.includes("ፕሬዝዳንት") || q.includes("ምክትል") || low.includes("president")) {
    lines.push("የዩኒበርሲቲው ብሮኤዳንት ቭርሰታቅ አሳሳቦች በአካዳሚክ፭ ብርምርርና ማህበረሰብ አግልግሎት እና በአስተዳደርና ተማሪዎች ጉዳየ ምክትል ብሮኤዳንት የሚመራ መዋቅሪአዊ ተቋም ነው።");
  }
  const extra = String(ctx || "").replace(/\[[^\]]+\]/g, " ").replace(/\s+/g, " ").trim();
  if (extra) lines.push(extra.slice(0, 450));
  lines.push("ስልክ: +251-(0)58-227-21-11 | ኢሜይል: injibarauniversity@inu.edu.et | ቶ.ሳ.ቁ: 40፡ እንጅባራ፡ ኢትዮጵያ።");
  return lines.join("\n\n");
}
async function answerCampusQuery(opts) {
  const cfg = opts || {};
  const q = String(cfg.prompt || "").trim();
  const am = cfg.forcedLang === "am" ? true : cfg.forcedLang === "en" ? false : isAmharic(q);
  const mapLine = "Google Maps: " + getGoogleMapsUrl(q);
  if (!q) {
    return (am ? "እንቀውን ደህና መጡ፡ ስለ እንጅባራ ዩኒበርሲቲ ጥየቃቀሞትን ይጠየቀቅ፡" : "Welcome! Ask any question about Injibara University (INU).") + "\n" + mapLine;
  }
  const serverCtx = await gatherServerSources(cfg.pool || null, q);
  const aiReply = await askGemini(q, serverCtx, am);
  const finalBody = aiReply ? cleanOutput(aiReply) : (am ? formatSmartAmharic(q, serverCtx) : (serverCtx || "Injibara University information retrieved from server."));
  return cleanOutput(finalBody) + "\n\n" + mapLine;
}
module.exports = { answerCampusQuery, getGoogleMapsUrl, INU_WEBSITE, INU_FACEBOOK_URL, INU_TG_CHANNEL, INU_TG_URL, REGISTRAR_URL };
