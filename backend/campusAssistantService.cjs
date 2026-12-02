const INU_WEBSITE = process.env.INU_WEBSITE_URL || "https://www.inu.edu.et";

const INU_CAMPUS_KNOWLEDGE = `
Injibara University (እንጅባራ ዩኒቨርሲቲ) - Amhara Region, Awi Zone, Injibara, Ethiopia.
Official Website: ${INU_WEBSITE}
P.O. Box: 40, Injibara, Ethiopia.
`;

function needsLocationOrLiveLookup(promptText) {
  const q = String(promptText || "").toLowerCase();
  return (
    q.includes("map") ||
    q.includes("maps") ||
    q.includes("location") ||
    q.includes("where") ||
    q.includes("distance") ||
    q.includes("near") ||
    q.includes("hospital") ||
    q.includes("bank") ||
    q.includes("atm") ||
    q.includes("news") ||
    q.includes("latest") ||
    q.includes("update") ||
    q.includes("መገኛ") ||
    q.includes("ቦታ") ||
    q.includes("ካርታ") ||
    q.includes("ርቀት") ||
    q.includes("ሰዓት") ||
    q.includes("ዜና") ||
    q.includes("ማስታወቂያ") ||
    q.includes("አዲስ") ||
    q.includes("ሆስፒታል") ||
    q.includes("ባንክ")
  );
}

// 100% Free OpenStreetMap (Nominatim) lookup - no card or API key required
async function searchFreeMapPlaces(promptText) {
  try {
    const cleaned = String(promptText || "")
      .replace(/\b(where is|location of|map of|near|distance to)\b/gi, "")
      .trim();
    const query = `${cleaned || promptText} Injibara Ethiopia`;
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=4&q=${encodeURIComponent(
      query
    )}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "EthioUniHubCampusAssistant/1.0 (injibara.uni.portal@example.com)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout ? AbortSignal.timeout(7000) : undefined,
    });

    const data = await res.json().catch(() => []);
    if (!res.ok || !Array.isArray(data) || data.length === 0) {
      return "";
    }

    const lines = data.map((item, idx) => {
      const name = item.display_name || "Location";
      const lat = item.lat;
      const lon = item.lon;
      const osmLink =
        lat && lon
          ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`
          : "";
      return `${idx + 1}. ${name}${osmLink ? `\n   Map: ${osmLink}` : ""}`;
    });

    return `\n[Free Map / Location Data (OpenStreetMap)]:\n${lines.join("\n")}`;
  } catch (err) {
    console.error("Free map lookup error:", err.message);
    return "";
  }
}

async function fetchPersonalStudentDbData(pool, student, qLower) {
  if (!pool || !student?.student_id) return "";
  const asksPersonal =
    qLower.includes("my grade") ||
    qLower.includes("my result") ||
    qLower.includes("my score") ||
    qLower.includes("የእኔ ውጤት") ||
    qLower.includes("ውጤቴ") ||
    qLower.includes("የተመዘገብኩ") ||
    qLower.includes("registration");

  if (!asksPersonal) return "";

  try {
    const studentIdNum = Number(student.student_id);
    if (!Number.isInteger(studentIdNum) || studentIdNum <= 0) return "";

    const [gradeRows] = await pool.query(
      `SELECT g.mid_score, g.assignment_score, g.final_score, g.score, g.grade, c.code, c.title
       FROM grades g
       LEFT JOIN courses c ON g.course_id = c.course_id
       WHERE g.student_id = ? AND g.released_to_student = 1
       ORDER BY g.grade_id DESC`,
      [studentIdNum]
    );

    const [regRows] = await pool.query(
      `SELECT cr.status, c.code, c.title
       FROM course_registrations cr
       LEFT JOIN courses c ON cr.course_id = c.course_id
       WHERE cr.student_id = ?
       ORDER BY cr.registration_id DESC`,
      [studentIdNum]
    );

    const gradesText = Array.isArray(gradeRows) && gradeRows.length
      ? gradeRows
          .map(
            (r) =>
              `${r.code || "COURSE"} (${r.title || ""}): Mid ${r.mid_score ?? "-"}, Asg ${
                r.assignment_score ?? "-"
              }, Final ${r.final_score ?? "-"}, Total ${r.score ?? "-"} (${r.grade || "-"})`
          )
          .join(" | ")
      : "No released grades in database.";

    const regsText = Array.isArray(regRows) && regRows.length
      ? regRows.map((r) => `${r.code || "COURSE"} (${r.status})`).join(", ")
      : "No registrations in database.";

    const safeName = student.full_name || student.institution_student_id || "Student";
    return `\n[Personal Student DB Record (${safeName})]: Grades: ${gradesText} | Registrations: ${regsText}`;
  } catch (err) {
    console.error("Personal DB lookup error:", err.message);
    return "";
  }
}

async function callGeminiWithSearch(promptText, contextBlock) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const makePayload = (useSearch) => ({ contents: [{ role: "user", parts: [{ text: `You are an up-to-date AI assistant for Injibara University (${INU_WEBSITE}). Use the campus and free map/location data below to answer accurately in the user's language (Amharic or English). Include map links or sources when available.\n\n${INU_CAMPUS_KNOWLEDGE}\n${contextBlock}\n\nQuestion: ${promptText}` }] }], ...(useSearch ? { tools: [{ google_search: {} }] } : {}) });

  const attempts = [true, false].flatMap((useSearch) => [
    {
      url: `${endpoint}?key=${encodeURIComponent(apiKey)}`,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
    },
    {
      url: endpoint,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
    },
  ].map((a) => ({ ...a, bodyPayload: makePayload(useSearch) })));

  for (const attempt of attempts) {
    try {
      const res = await fetch(attempt.url, {
        method: "POST",
        headers: attempt.headers,
        body: JSON.stringify(attempt.bodyPayload),
        signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
      });

      const data = await res.json().catch(() => ({}));
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!res.ok || !text) { console.error("Gemini attempt failed:", res.status, data?.error?.message || JSON.stringify(data).slice(0, 200)); }
      if (res.ok && text) {
        const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const webLinks = chunks
          .map((c) => c?.web?.uri)
          .filter(Boolean)
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .slice(0, 3);

        const sourceNote = webLinks.length
          ? `\n\nSources:\n${webLinks.map((u) => `• ${u}`).join("\n")}`
          : "";
        return `${String(text).trim()}${sourceNote}`;
      }
    } catch (err) {
      console.error("Gemini request failed:", err.message);
    }
  }

  return null;
}

async function answerCampusQuery({
  pool = null,
  prompt = "",
  student = null,
  forcedLang = null,
  campusContext = "",
} = {}) {
  const cleanPrompt = String(prompt || "").trim();
  const isAm = forcedLang === "am" || /[\u1200-\u137F]/.test(cleanPrompt);

  if (!cleanPrompt) {
    return isAm
      ? `እንኳን ደህና መጡ! ስለ እንጅባራ ዩኒቨርሲቲ፣ ቦታዎች ወይም ወቅታዊ መረጃ ይጠይቁ። (${INU_WEBSITE})`
      : `Welcome! Ask about Injibara University, locations, or up-to-date info. (${INU_WEBSITE})`;
  }

  const qLower = cleanPrompt.toLowerCase();
  const [freeMapInfo, personalDbInfo] = await Promise.all([
    needsLocationOrLiveLookup(cleanPrompt)
      ? searchFreeMapPlaces(cleanPrompt)
      : Promise.resolve(""),
    fetchPersonalStudentDbData(pool, student, qLower),
  ]);

  const combinedContext = `${campusContext}\n${freeMapInfo}\n${personalDbInfo}`.trim();

  const aiReply = await callGeminiWithSearch(cleanPrompt, combinedContext);
  if (aiReply) return aiReply;

  if (freeMapInfo) {
    return `${isAm ? "ከነጻ የካርታ አገልግሎት የተገኘ መረጃ፦" : "Free Map Info:"}\n${freeMapInfo}\n\nWebsite: ${INU_WEBSITE}`;
  }

  if (personalDbInfo) {
    return `${personalDbInfo.trim()}\n\nWebsite: ${INU_WEBSITE}`;
  }

  return isAm
    ? `በአሁኑ ጊዜ መልስ ማምጣት አልተቻለም። እባክዎ የበይነመረብ ግንኙነትዎን እና GEMINI_API_KEY ን ያረጋግጡ።\nኦፊሴላዊ ድረ-ገጽ፦ ${INU_WEBSITE}`
    : `Unable to fetch answer right now. Please check your internet connection and GEMINI_API_KEY.\nOfficial Website: ${INU_WEBSITE}`;
}

module.exports = {
  answerCampusQuery,
  INU_CAMPUS_KNOWLEDGE,
  INU_WEBSITE,
};
