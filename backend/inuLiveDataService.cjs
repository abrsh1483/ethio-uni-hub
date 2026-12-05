
const cheerio = (() => {
  try {
    return require("cheerio");
  } catch {
    return null;
  }
})();

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function getDataCenterBaseUrl() {
  const custom = String(process.env.INU_DATACENTER_BASE_URL || "").trim();
  if (custom) return custom.replace(/\/+$/, "");
  const gradeUrl = String(process.env.INU_GRADE_ENDPOINT_URL || "http://172.16.2.3/My-Grade").trim();
  try {
    const parsed = new URL(gradeUrl);
    return parsed.protocol + "//" + parsed.host;
  } catch {
    return "http://172.16.2.3";
  }
}

async function fetchInuWebsiteSnapshot() {
  const targetUrls = [
    "https://www.inu.edu.et/",
    "https://www.inu.edu.et/news",
    "https://www.inu.edu.et/announcements",
  ];
  const collected = [];

  for (const url of targetUrls) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; EthioUniHubBot/1.0; +https://www.inu.edu.et)",
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      const html = await res.text();
      let snippet = "";

      if (cheerio) {
        const $ = cheerio.load(html);
        const title = $("title").first().text().trim();
        const items = [];
        $("h1, h2, h3, article, .news-item, .views-row, li a").each((_, el) => {
          const t = $(el).text().replace(/\s+/g, " ").trim();
          if (t.length >= 15 && t.length <= 180 && !items.includes(t)) {
            items.push(t);
          }
        });
        snippet = [title ? "Page: " + title : "", ...items.slice(0, 8)].filter(Boolean).join(" | ");
      } else {
        snippet = stripHtml(html).slice(0, 900);
      }

      if (snippet) {
        collected.push("[" + url + "] " + snippet.slice(0, 750));
      }
      if (collected.length >= 2) break;
    } catch {}
  }

  return collected.join("\n");
}

function collectLinesMatching(lines, keywords) {
  const out = [];
  for (const line of lines) {
    const low = line.toLowerCase();
    if (keywords.some((k) => low.includes(k))) {
      out.push(line.slice(0, 140));
    }
  }
  return [...new Set(out)];
}

async function queryGoogleAndInuLive(queryText, nowEat) {
  const q = String(queryText || "").trim();
  const websiteContext = await fetchInuWebsiteSnapshot();
  const geminiKey = String(process.env.GEMINI_API_KEY || "").trim();

  if (geminiKey) {
    try {
      const model = String(process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
      const prompt = [
        "You are the official AI assistant for Injibara University (INU) and Ethio Uni Hub.",
        "Use live Google Search and the provided INU website snapshot to answer accurately and up to date.",
        "Support English and Amharic, and gracefully handle typos (e.g., 'librar' -> library, 'whre' -> where, 'inu' -> Injibara University, 'schedul' -> schedule).",
        "If asked about personal grades, registration date, or midterm/final exam schedule, explain how INU Data Center / /My-Grade provides personal records.",
        "Current Date & Time (EAT): " + nowEat,
        websiteContext ? "INU Website Live Snapshot:\n" + websiteContext : "INU Website Snapshot: unavailable or timed out.",
        "Student Question: " + q,
      ].join("\n\n");

      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
          encodeURIComponent(model) +
          ":generateContent?key=" +
          encodeURIComponent(geminiKey),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
          }),
          signal: AbortSignal.timeout(18000),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("")
            .trim() || "";
        if (text) {
          return text + "\n\nDate & Time (EAT): " + nowEat;
        }
      }
    } catch {}
  }

  if (websiteContext) {
    return [
      "Live INU Website Info (https://www.inu.edu.et):",
      websiteContext,
      "Date & Time (EAT): " + nowEat,
    ].join("\n\n");
  }

  return [
    "Injibara University (INU) Live Assistant",
    "Query: " + q,
    "- Official Website: https://www.inu.edu.et",
    "- Personal Data / Grade / Registration Date / Mid & Final Schedule: Use /grade or 'My Grade' connected to INU Data Center.",
    "Date & Time (EAT): " + nowEat,
  ].join("\n");
}

function parseTablesAndRecords(html, studentId) {
  const text = stripHtml(html);
  const rows = [];
  const lines = text.split(/(?<=[.!?])\s+|\s{2,}/).map((s) => s.trim()).filter(Boolean);

  if (cheerio) {
    const $ = cheerio.load(html);
    $("table tr").each((_, tr) => {
      const cells = $(tr)
        .find("th, td")
        .map((__, cell) => $(cell).text().replace(/\s+/g, " ").trim())
        .get()
        .filter(Boolean);
      if (cells.length >= 2) {
        rows.push(cells.join(" | "));
      }
    });
  }

  return {
    studentId,
    personalSummary: collectLinesMatching(lines, ["student name", "full name", "student id", "college", "department", "program", "year", "section", "cgpa", "sgpa"]).slice(0, 8),
    registrationSummary: collectLinesMatching(lines, ["registration date", "registered on", "registration", "academic year", "semester"]).slice(0, 6),
    midtermSummary: collectLinesMatching(lines, ["midterm", "mid-term", "mid term"]).slice(0, 6),
    finalSummary: collectLinesMatching(lines, ["final exam", "final schedule", "final"]).slice(0, 6),
    tableRows: rows.slice(0, 25),
    rawExcerpt: text.slice(0, 1200),
  };
}

async function fetchInuDataCenterRecords({ username, password, nowEat }) {
  const baseUrl = getDataCenterBaseUrl();
  const gradeUrl = String(process.env.INU_GRADE_ENDPOINT_URL || baseUrl + "/My-Grade").trim();
  const uniqueUrls = [
    ...new Set([
      gradeUrl,
      baseUrl + "/My-Grade",
      baseUrl + "/Registration",
      baseUrl + "/Exam-Schedule",
      baseUrl + "/Schedule",
      baseUrl + "/Profile",
      baseUrl + "/Student",
    ]),
  ];
  const cookies = [];
  const findings = [];
  const errors = [];

  for (const url of uniqueUrls) {
    try {
      const headers = {
        "User-Agent": "Mozilla/5.0 (EthioUniHub-INU-DataCenter/1.0)",
        Accept: "text/html,application/xhtml+xml,application/json",
      };
      if (username && password) {
        headers.Authorization = "Basic " + Buffer.from(username + ":" + password).toString("base64");
      }
      if (cookies.length > 0) {
        headers.Cookie = cookies.join("; ");
      }

      let res = await fetch(url, {
        method: "GET",
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(9000),
      });

      const setCookie = res.headers.get("set-cookie");
      if (setCookie) {
        cookies.push(setCookie.split(";")[0]);
      }

      if ((res.status === 401 || res.status === 403 || /login/i.test(res.url || "")) && username && password) {
        const formBody = new URLSearchParams({
          username,
          user: username,
          student_id: username,
          id: username,
          password,
          pass: password,
        });
        res = await fetch(url, {
          method: "POST",
          headers: {
            ...headers,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formBody.toString(),
          redirect: "follow",
          signal: AbortSignal.timeout(9000),
        });
      }

      if (!res.ok) {
        errors.push(url + " -> HTTP " + res.status);
        continue;
      }

      const contentType = res.headers.get("content-type") || "";
      const bodyText = await res.text();
      if (contentType.includes("application/json")) {
        findings.push("[" + url + "] JSON: " + bodyText.slice(0, 1200));
      } else {
        const parsed = parseTablesAndRecords(bodyText, username);
        findings.push(JSON.stringify({ url, ...parsed }));
      }
    } catch (err) {
      errors.push(url + " -> " + (err && err.message ? err.message : "fetch failed"));
    }
  }

  if (findings.length === 0) {
    return {
      ok: false,
      message: [
        "INU Data Center (" + baseUrl + ") ?? ????? ???????",
        "- ??? ??? (Personal Data)? Grade? Registration Date ?? Mid/Final Schedule ?INU Data Center/Intranet (http://172.16.2.3/My-Grade) ???? ???? ?INU Campus Network/LAN/VPN ?? ??? ??? local server ????? ?????",
        errors.length ? "- ????: " + errors.slice(0, 3).join(" | ") : "",
        "Date & Time (EAT): " + nowEat,
      ]
        .filter(Boolean)
        .join("\n"),
    };
  }

  const formattedSections = [
    "INU Data Center Student Records (ID: " + (username || "N/A") + ")",
    "Date & Time (EAT): " + nowEat,
    "",
  ];

  for (const item of findings) {
    try {
      const obj = JSON.parse(item);
      formattedSections.push("Source: " + obj.url);
      if (obj.personalSummary && obj.personalSummary.length) {
        formattedSections.push("Personal Data: " + obj.personalSummary.join(" | "));
      }
      if (obj.registrationSummary && obj.registrationSummary.length) {
        formattedSections.push("Registration Date: " + obj.registrationSummary.join(" | "));
      }
      if (obj.midtermSummary && obj.midtermSummary.length) {
        formattedSections.push("Midterm Schedule: " + obj.midtermSummary.join(" | "));
      }
      if (obj.finalSummary && obj.finalSummary.length) {
        formattedSections.push("Final Schedule: " + obj.finalSummary.join(" | "));
      }
      if (obj.tableRows && obj.tableRows.length) {
        formattedSections.push("Grades & Courses Table:");
        formattedSections.push(...obj.tableRows.slice(0, 18));
      } else if (obj.rawExcerpt) {
        formattedSections.push("Record Excerpt: " + obj.rawExcerpt.slice(0, 600));
      }
      formattedSections.push("");
    } catch {
      formattedSections.push(item);
      formattedSections.push("");
    }
  }

  return {
    ok: true,
    message: formattedSections.join("\n").trim(),
  };
}

module.exports = {
  getDataCenterBaseUrl,
  fetchInuWebsiteSnapshot,
  queryGoogleAndInuLive,
  fetchInuDataCenterRecords,
};
