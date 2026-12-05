const INU_WEBSITE = process.env.INU_WEBSITE_URL || "https://www.inu.edu.et";

const INU_CAMPUS_KNOWLEDGE = `
Injibara University (\u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272) - Public University in Injibara, Awi Zone, Amhara Region, Ethiopia.
Official Website: ${INU_WEBSITE}
`;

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
    return cleaned ? `\n[Live INU Web]: ${cleaned}` : "";
  } catch {
    return "";
  }
}

async function fetchLiveCampusDbData(pool, student) {
  const parts = [];

  if (student && typeof student === "object") {
    const profileBits = [
      student.full_name ? `Name: ${student.full_name}` : "",
      student.institution_student_id ? `Student ID: ${student.institution_student_id}` : "",
      student.student_id ? `DB ID: ${student.student_id}` : "",
      student.department ? `Department: ${student.department}` : "",
      student.year ? `Year: ${student.year}` : "",
      student.semester ? `Semester: ${student.semester}` : "",
      student.role ? `Role: ${student.role}` : "Role: Student",
    ].filter(Boolean);
    if (profileBits.length) {
      parts.push(`[Logged-in User Info]: ${profileBits.join(", ")}`);
    }
  }

  if (!pool) return parts.length ? `\n${parts.join("\n")}` : "";

  try {
    const [newsRows] = await Promise.race([
      pool.query("SELECT title, content FROM news ORDER BY news_id DESC LIMIT 3"),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 1500)),
    ]).catch(() => [[]]);

    if (Array.isArray(newsRows) && newsRows.length > 0) {
      parts.push(
        "[Latest Campus News]: " +
          newsRows.map((n) => `${n.title}: ${String(n.content || "").slice(0, 120)}`).join(" | ")
      );
    }

    const sid = Number(student?.student_id);
    if (Number.isInteger(sid) && sid > 0) {
      const [gradeRows] = await Promise.race([
        pool.query(
          `SELECT g.mid_score, g.assignment_score, g.final_score, g.score, g.grade, c.code, c.title
           FROM grades g
           LEFT JOIN courses c ON g.course_id = c.course_id
           WHERE g.student_id = ? AND g.released_to_student = 1
           ORDER BY g.grade_id DESC`,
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
                  `${r.code || "COURSE"}: Mid ${r.mid_score ?? "-"}, Asg ${r.assignment_score ?? "-"}, Final ${r.final_score ?? "-"}, Total ${r.score ?? "-"} (${r.grade || "-"})`
              )
              .join(" | ")
        );
      }
    }
  } catch (err) {
    console.error("DB lookup error:", err.message);
  }

  return parts.length ? `\n${parts.join("\n")}` : "";
}

async function callGeminiFast(promptText, contextBlock, isAm) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const model = String(process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const langInstruction = isAm
    ? "Always reply clearly, accurately, and concisely in Amharic (\u12a0\u121b\u122d\u129b)."
    : "Reply clearly, accurately, and concisely in English.";

  const promptBody = [
    `You are the fast, accurate AI assistant for Injibara University (INU, ${INU_WEBSITE}).`,
    "Answer any question about Injibara University (academics, dorms, library, cafeteria, clinic, gates, news, admissions, rules, or the logged-in student's profile/ID/grades from context) accurately and without delay.",
    langInstruction,
    contextBlock,
    `Question: ${promptText}`,
  ]
    .filter(Boolean)
    .join("\n");

  for (const useSearch of [true, false]) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: promptBody }] }],
          ...(useSearch ? { tools: [{ google_search: {} }] } : {}),
        }),
        signal: AbortSignal.timeout ? AbortSignal.timeout(6500) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p?.text || "")
        .join("")
        .trim();

      if (res.ok && text) {
        return text;
      }
    } catch (err) {
      console.error("Gemini fast attempt failed:", err.message);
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
  const isAm = forcedLang === "am" || /[\u1200-\u137F]/.test(cleanPrompt) || true;

  if (!cleanPrompt) {
    return isAm
      ? `\u12a5\u1295\u12b3\u1295 \u12f0\u1205\u1293 \u1218\u1321! \u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u121b\u1295\u129b\u12cd\u1295\u121d \u1325\u12eb\u1244 \u12ed\u1320\u12ed\u1241\u1361 (${INU_WEBSITE})`
      : `Welcome! Ask any question about Injibara University (INU). (${INU_WEBSITE})`;
  }

  const [liveWebInfo, liveDbInfo] = await Promise.all([
    fetchLiveInuWebsiteSnippet(),
    fetchLiveCampusDbData(pool, student),
  ]);

  const combinedContext = `${INU_CAMPUS_KNOWLEDGE}${liveWebInfo}${liveDbInfo}`.trim();

  const aiReply = await callGeminiFast(cleanPrompt, combinedContext, isAm);
  if (aiReply) return aiReply;

  if (liveDbInfo) {
    return `${liveDbInfo.trim()}\n\n\u12e8\u12e9\u1292\u1268\u122d\u1232\u1272\u12cd \u12f5\u1228-\u1308\u133d\u1365 ${INU_WEBSITE}`;
  }

  return isAm
    ? `\u1260\u12a0\u1201\u1291 \u1230\u12d3\u1275 \u1218\u120d\u1235 \u121b\u121d\u1323\u1275 \u12a0\u120d\u1270\u1278\u1200\u121d\u1361 \u12a5\u1263\u12ad\u12ce \u12f5\u130d\u1218\u1293 \u12ed\u121e\u12a8\u1229\u1361\n${INU_WEBSITE}`
    : `Unable to fetch a live response right now. Please try again.\n${INU_WEBSITE}`;
}

module.exports = {
  answerCampusQuery,
  INU_CAMPUS_KNOWLEDGE,
  INU_WEBSITE,
};
