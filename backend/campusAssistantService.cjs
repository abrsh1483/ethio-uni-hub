const INU_WEBSITE = process.env.INU_WEBSITE_URL || "https://www.inu.edu.et";

const INU_CAMPUS_KNOWLEDGE = [
  "Injibara University (INU) is a public university in Injibara, Awi Zone, Amhara Region, Ethiopia.",
  "Official Website: " + INU_WEBSITE,
  "Motto: Explore Your Potential!"
].join("\n");

async function fetchLiveInuWebsiteSnippet() {
  try {
    const res = await fetch(INU_WEBSITE, {
      headers: { "User-Agent": "Mozilla/5.0", Accept: "text/html" },
      signal: AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined,
    });
    if (!res.ok) return "";
    const html = await res.text();
    const cleaned = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 1200);
    return cleaned ? "\n[Live INU Web]: " + cleaned : "";
  } catch {
    return "";
  }
}

async function fetchLiveCampusDbData(pool, student) {
  const parts = [];

  if (student && typeof student === "object") {
    const profileBits = [
      student.full_name ? "Name: " + student.full_name : "",
      student.institution_student_id ? "Student ID: " + student.institution_student_id : "",
      student.student_id ? "DB ID: " + student.student_id : "",
      student.department ? "Department: " + student.department : "",
      student.year ? "Year: " + student.year : "",
      student.semester ? "Semester: " + student.semester : "",
      student.role ? "Role: " + student.role : "Role: Student",
    ].filter(Boolean);
    if (profileBits.length) {
      parts.push("[Logged-in User Info]: " + profileBits.join(", "));
    }
  }

  if (!pool) return parts.length ? "\n" + parts.join("\n") : "";

  try {
    const [newsRows] = await Promise.race([
      pool.query("SELECT title, content FROM news ORDER BY news_id DESC LIMIT 3"),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 1500)),
    ]).catch(() => [[]]);

    if (Array.isArray(newsRows) && newsRows.length > 0) {
      parts.push(
        "[Latest Campus News]: " +
          newsRows.map((n) => (n.title || "") + ": " + String(n.content || "").slice(0, 120)).join(" | ")
      );
    }

    const sid = Number(student && student.student_id);
    if (Number.isInteger(sid) && sid > 0) {
      const [gradeRows] = await Promise.race([
        pool.query(
          "SELECT g.mid_score, g.assignment_score, g.final_score, g.score, g.grade, c.code, c.title FROM grades g LEFT JOIN courses c ON g.course_id = c.course_id WHERE g.student_id = ? AND g.released_to_student = 1 ORDER BY g.grade_id DESC",
          [sid]
        ),
        new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 1500)),
      ]).catch(() => [[]]);

      if (Array.isArray(gradeRows) && gradeRows.length > 0) {
        parts.push(
          "[Released Grades]: " +
            gradeRows
              .map(
                (r) =>
                  (r.code || "COURSE") +
                  ": Mid " + (r.mid_score ?? "-") +
                  ", Asg " + (r.assignment_score ?? "-") +
                  ", Final " + (r.final_score ?? "-") +
                  ", Total " + (r.score ?? "-") +
                  " (" + (r.grade || "-") + ")"
              )
              .join(" | ")
        );
      }
    }
  } catch (err) {
    console.error("DB lookup error:", err && err.message ? err.message : err);
  }

  return parts.length ? "\n" + parts.join("\n") : "";
}

async function callGeminiFast(promptText, contextBlock, hasEthiopic) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const preferred = String(process.env.GEMINI_MODEL || "").trim();
  const models = [...new Set([preferred, "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean))];

  const langInstruction = hasEthiopic
    ? "The user wrote in Amharic. Reply strictly in clear, natural Amharic."
    : "The user wrote in English. Reply strictly in clear, natural English. Do NOT write in Amharic.";

  const promptBody = [
    "You are the fast, helpful AI assistant for Injibara University (INU, " + INU_WEBSITE + ").",
    "Answer any question clearly and accurately?including Injibara University facts, campus life, academics, news, general questions, or the logged-in student's profile/ID/grades from context.",
    langInstruction,
    contextBlock,
    "Question: " + promptText,
  ]
    .filter(Boolean)
    .join("\n");

  for (const model of models) {
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(apiKey);
    for (const useSearch of [true, false]) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: promptBody }] }],
            ...(useSearch ? { tools: [{ google_search: {} }] } : {}),
          }),
          signal: AbortSignal.timeout ? AbortSignal.timeout(7000) : undefined,
        });
        const data = await res.json().catch(() => ({}));
        const text =
          data &&
          data.candidates &&
          data.candidates[0] &&
          data.candidates[0].content &&
          Array.isArray(data.candidates[0].content.parts)
            ? data.candidates[0].content.parts.map((p) => (p && p.text) || "").join("").trim()
            : "";

        if (res.ok && text) {
          return text;
        }
      } catch (err) {
        console.error("Gemini attempt failed (" + model + ", search=" + useSearch + "):", err && err.message ? err.message : err);
      }
    }
  }

  return null;
}

async function answerCampusQuery({
  pool = null,
  prompt = "",
  student = null,
  forcedLang = null,
} = {}) {
  const cleanPrompt = String(prompt || "").trim();
  const hasEthiopic = /[\u1200-\u137F]/.test(cleanPrompt);

  if (!cleanPrompt) {
    return hasEthiopic || forcedLang === "am"
      ? "እንኳን ደህና መጠ! ስለ እንጅባራ ዩኒቨርሲቲ (INU) ማንኛውንም ጥያቅ ይጠይቅ፡" + " (" + INU_WEBSITE + ")"
      : "Welcome! Ask any question about Injibara University (INU). (" + INU_WEBSITE + ")";
  }

  const [liveWebInfo, liveDbInfo] = await Promise.all([
    fetchLiveInuWebsiteSnippet(),
    fetchLiveCampusDbData(pool, student),
  ]);

  const combinedContext = (INU_CAMPUS_KNOWLEDGE + liveWebInfo + liveDbInfo).trim();

  const aiReply = await callGeminiFast(cleanPrompt, combinedContext, hasEthiopic);
  if (aiReply) return aiReply;

  if (liveDbInfo) {
    return liveDbInfo.trim() + "\n\n" + INU_WEBSITE;
  }

  return hasEthiopic
    ? "በአሁኑ ሰዓት የዩራ ሠተ መረጃ መማልት አልተቸሀም፡ እባከዎ ድግመና ይሞከሩ፡" + "\n" + INU_WEBSITE
    : "Unable to fetch a live answer right now. Please check GEMINI_API_KEY or try again.\n" + INU_WEBSITE;
}

module.exports = {
  answerCampusQuery,
  INU_CAMPUS_KNOWLEDGE,
  INU_WEBSITE,
};
