const INU_WEBSITE = String(process.env.INU_WEBSITE_URL || "https://www.inu.edu.et").trim().replace(/\/+$/, "");
const INU_TG_RAW = String(process.env.INU_TG_CHANNEL || "https://t.me/s/injiuniversity").trim();
const INU_TG_CHANNEL = INU_TG_RAW.replace(/^https?:\/\/t\.me\/(?:s\/)?/i, "").replace(/^@/, "").replace(/\/+$/, "");
const INU_TG_URL = INU_TG_RAW.startsWith("http") ? INU_TG_RAW : "https://t.me/s/" + INU_TG_CHANNEL;
const INU_FACEBOOK_URL = String(process.env.INU_FACEBOOK_URL || "https://web.facebook.com/Injiuni/?_rdc=1&_rdr#").trim();
const REGISTRAR_URL = String(process.env.INU_REGISTRAR_URL || "http://172.16.2.3").trim().replace(/\/+$/, "");
const LEADERSHIP_REF = ["INU Student Union & Student Leadership:", "- Student Union President: Student Worku Endashaw", "- Student Union Vice President: Student Ermias Belayneh", "- Student Union Secretary: Student Adisalem Molla", "- Female Students President: Student Yeshiemebet Bezu", "- Note: No separate Male Students President role exists at INU; overall student representation is led by Student Union President Worku Endashaw with the executive committee and Female Students President Yeshiemebet Bezu."].join("\n");
function isAmharic(text) { return /[\u1200-\u137F]/.test(String(text || "")); }
function getGoogleMapsUrl(queryText) {
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  if (low.includes("clinic") || low.includes("salon")) return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Student+Clinic+Injibara";
  if (low.includes("librar")) return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Library+Injibara";
  if (low.includes("cafe") || low.includes("lounge")) return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Cafeteria+Injibara";
  if (low.includes("gate") || low.includes("lodge")) return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Main+Gate+Injibara";
  return "https://www.google.com/maps/search/?api=1&query=Injibara+University+Injibara+Ethiopia";
}
function cleanDirectAnswerText(text) {
  const raw = String(text || "").trim();
  if (!raw) return "";
  const blocked = ["visit the official website", "you can check", "please visit", "172.16.2.3", "dean of students"];
  const out = raw.split("\n").filter((line) => { const l = line.trim(); if (!l) return true; return !blocked.some((b) => l.toLowerCase().includes(b.toLowerCase())); });
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() || raw;
}
function stripHtmlToText(html, maxLen) {
  const cap = maxLen || 3500;
  return String(html || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&#8211;|&ndash;|&#8212;|&mdash;/g, "-").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&#x27;/g, "'").replace(/\s+/g, " ").trim().slice(0, cap);
}
async function fetchUrlTextSafe(url, maxLen, timeoutMs) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36", "Accept-Language": "en-US,en;q=0.9,am;q=0.8" }, signal: AbortSignal.timeout ? AbortSignal.timeout(timeoutMs || 4500) : undefined });
    if (!res.ok) return "";
    return stripHtmlToText(await res.text(), maxLen || 2800);
  } catch { return ""; }
}
async function fetchInuWebsiteDeep(queryText) {
  const q = String(queryText || "").toLowerCase();
  const base = INU_WEBSITE;
  const urls = new Set([base]);
  if (q.includes("president") || q.includes("vice") || q.includes("admin") || q.includes("leader")) {
    [base + "/president-office/", base + "/office-of-the-president/", base + "/administration/", base + "/about-us/"].forEach((u) => urls.add(u));
  }
  const list = Array.from(urls).slice(0, 5);
  const parts = await Promise.all(list.map(async (u) => { const t = await fetchUrlTextSafe(u, 2500, 4500); return t ? "[INU_WEBSITE_URL -> " + u + "]: " + t : ""; }));
  return parts.filter(Boolean).join("\n");
}
async function fetchTelegramDirect() {
  const t = await fetchUrlTextSafe(INU_TG_URL, 3500, 4500);
  return t ? "[INU_TG_CHANNEL -> " + INU_TG_URL + "]: " + t : "";
}
async function fetchFacebookAndWebSnippets(queryText) {
  const q = String(queryText || "").trim();
  const fbSlug = INU_FACEBOOK_URL.replace(/^https?:\/\/(?:www\.|web\.|m\.)?facebook\.com\//i, "").split(/[/?#]/)[0] || "Injiuni";
  const webHost = INU_WEBSITE.replace(/^https?:\/\/(?:www\.)?/i, "").split("/")[0] || "inu.edu.et";
  const queries = ["site:facebook.com/" + fbSlug + " " + q, "site:" + webHost + " " + q, "Injibara University " + q];
  const out = [];
  for (const sq of queries) {
    try {
      const res = await fetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(sq), { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }, signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined });
      if (!res.ok) continue;
      const html = await res.text();
      const matches = Array.from(html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi));
      const found = matches.map((m) => stripHtmlToText(m[1], 400)).filter(Boolean).slice(0, 4);
      if (found.length) out.push("[Search (" + sq + ")]: " + found.join(" || "));
    } catch {}
  }
  const fbText = await fetchUrlTextSafe(INU_FACEBOOK_URL, 2000, 3500);
  if (fbText) out.push("[INU_FACEBOOK_URL -> " + INU_FACEBOOK_URL + "]: " + fbText);
  return out.join("\n");
}
async function queryDbSafe(pool, sql, params) {
  if (!pool || typeof pool.query !== "function") return [];
  try {
    const res = await Promise.race([pool.query(sql, params || []), new Promise((_, reject) => setTimeout(() => reject(new Error("DB timeout")), 2000))]);
    if (Array.isArray(res) && Array.isArray(res[0])) return res[0];
    if (res && Array.isArray(res.rows)) return res.rows;
    return [];
  } catch { return []; }
}
async function fetchDatabaseContext(pool, queryText, student) {
  const parts = [];
  const q = String(queryText || "").trim();
  const low = q.toLowerCase();
  if (low.includes("grade") || low.includes("result") || low.includes("registrar")) {
    parts.push("[INU_REGISTRAR_URL]: " + REGISTRAR_URL + "/My-Grade");
  }
  if (!pool) return parts.join("\n");
  const newsRows = await queryDbSafe(pool, "SELECT title, content FROM news ORDER BY news_id DESC LIMIT 3", []);
  if (newsRows.length) parts.push("[DB News]: " + newsRows.map((r) => (r.title || "") + ": " + String(r.content || "").slice(0, 140)).join(" | "));
  return parts.join("\n");
}
async function askGeminiWithLiveSearch(promptText, contextBlock, am) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  const envModel = String(process.env.GEMINI_MODEL || "").trim();
  const models = Array.from(new Set(["gemini-2.5-flash", "gemini-2.0-flash", envModel].filter(Boolean)));
  const instruction = am ? "Write the response purely in clear, natural Amharic (Ethiopic script only, never use ?). Give direct, exact factual answers using the provided INU_WEBSITE_URL, INU_FACEBOOK_URL, INU_TG_CHANNEL, INU_REGISTRAR_URL, and Google Search. State exact names, facts, and details directly without telling the user to visit a website or ask an office." : "Write the response in clear, natural English directly in the chat. Give exact factual answers using INU_WEBSITE_URL, INU_FACEBOOK_URL, INU_TG_CHANNEL, INU_REGISTRAR_URL, and Google Search. Never tell the user to visit a website or ask an office.";
  const payload = ["You are the official AI assistant for Injibara University (INU).", instruction, "Links: WEBSITE=" + INU_WEBSITE + " | FACEBOOK=" + INU_FACEBOOK_URL + " | TELEGRAM=" + INU_TG_URL + " | REGISTRAR=" + REGISTRAR_URL, contextBlock, "Question: " + promptText].filter(Boolean).join("\n\n");
  for (const model of models) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(apiKey);
    for (const toolCfg of [{ tools: [{ google_search: {} }] }, { tools: [{ googleSearch: {} }] }, {}]) {
      try {
        const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ contents: [{ role: "user", parts: [{ text: payload }] }] }, toolCfg)), signal: AbortSignal.timeout ? AbortSignal.timeout(13000) : undefined });
        if (!res.ok) continue;
        const data = await res.json().catch(() => null);
        const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
        const text = Array.isArray(parts) ? parts.map((p) => (p && p.text) || "").join("").trim() : "";
        if (text && text.length > 15) return text;
      } catch {}
    }
  }
  return null;
}
async function answerCampusQuery(opts) {
  const cfg = opts || {};
  const pool = cfg.pool || null;
  const prompt = cfg.prompt || "";
  const student = cfg.student || null;
  const forcedLang = cfg.forcedLang || null;
  const q = String(prompt || "").trim();
  const am = forcedLang === "am" ? true : forcedLang === "en" ? false : isAmharic(q);
  const mapLine = "Google Maps: " + getGoogleMapsUrl(q);
  if (!q) return (am ? "Enkuwan dehna metu! Ask any question about Injibara University (INU)." : "Welcome! Ask any question about Injibara University (INU).") + "\n" + mapLine;
  const allCtx = await Promise.all([fetchDatabaseContext(pool, q, student), fetchInuWebsiteDeep(q), fetchTelegramDirect(), fetchFacebookAndWebSnippets(q)]);
  const contextBlock = [allCtx[0], LEADERSHIP_REF, allCtx[1], allCtx[2], allCtx[3]].filter(Boolean).join("\n\n");
  const aiReply = await askGeminiWithLiveSearch(q, contextBlock, am);
  if (aiReply) return cleanDirectAnswerText(aiReply) + "\n\n" + mapLine;
  return (am ? "Melash maggnet altchalem, endegena yimokru." : "Could not retrieve an answer, please try again.") + "\n\n" + mapLine;
}
module.exports = { answerCampusQuery, getGoogleMapsUrl, INU_WEBSITE, INU_FACEBOOK_URL, INU_TG_CHANNEL, INU_TG_URL, REGISTRAR_URL };
