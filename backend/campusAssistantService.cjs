const CAMPUS_KNOWLEDGE = {
  schedule: {
    am: [
      "📅 የእንጅባራ ዩኒቨርሲቲ 2026/2027 ስኬጁል፦",
      "• መደበኛ ትምህርት: ሰኞ – ዓርብ፣ ከጠዋቱ 2:00 – 11:00",
      "• መመገቢያ (Cafeteria): ቁርስ 1:00–2:30 | ምሳ 6:00–8:00 | እራት 12:00–2:00",
      "• ቤተ-መጻሕፍት (Library): ሰኞ – እሁድ፣ ከጠዋቱ 2:00 – ማታ 3:30",
    ].join("\n"),
    en: [
      "📅 Injibara University (2026/2027) Schedule:",
      "• Regular Classes: Monday – Friday (8:00 AM – 5:00 PM)",
      "• Cafeteria: Breakfast (7:00–8:30 AM), Lunch (12:00–2:00 PM), Dinner (6:00–8:00 PM)",
      "• Library: Monday – Sunday (8:00 AM – 9:30 PM)",
    ].join("\n"),
  },
  buildings: {
    am: [
      "🏢 የእንጅባራ ዩኒቨርሲቲ ዋና ሕንጻዎች፦",
      "• አስተዳደርና Registrar: በዋና መግቢያ በር (Main Gate) አቅራቢያ",
      "• የኮምፒውተርና IT Labs: በአካዳሚክ ክላስተር ውስጥ",
      "• ዋና ቤተ-መጻሕፍት: ከአካዳሚክ ሕንጻዎች መካከል",
      "• የተማሪዎች ክሊኒክ: በግቢው ጤና ክፍል ውስጥ",
      "• Dormitories & Cafeteria: በተለዩ ብሎኮች ውስጥ",
    ].join("\n"),
    en: [
      "🏢 Injibara University Buildings:",
      "• Admin & Registrar: Near Main Gate",
      "• ICT & Computer Labs: Academic Cluster",
      "• Main Library: Central Academic Zone",
      "• Student Clinic: Campus Health Unit",
      "• Dormitories & Cafeteria: Residential & dining blocks",
    ].join("\n"),
  },
  rules: {
    am: [
      "⚖️ የተማሪዎች ሕግና ደንብ፦",
      "• ከመፈተኛ ገጽ 3 ጊዜ መውጣት በራስ-ሰር የፈተና ማስረከብ ያስከትላል።",
      "• በግቢና በፈተና ወቅት Student ID መያዝ ግዴታ ነው።",
      "• የላብራቶሪና የግቢ ንብረትን በጥንቃቄ መጠቀም ግዴታ ነው።",
    ].join("\n"),
    en: [
      "⚖️ Student Rules & Regulations:",
      "• 3 tab/screen exits during online exams triggers automatic submission.",
      "• Carry your Student ID on campus and during exams.",
      "• Handle lab computers and campus property responsibly.",
    ].join("\n"),
  },
};

function detectLanguage(text) {
  return /[\u1200-\u137F]/.test(String(text || "")) ? "am" : "en";
}

async function getReleasedStudentGrades(pool, studentId) {
  if (!pool || !studentId) return [];
  const [rows] = await pool.query(
    `SELECT g.grade_id, g.mid_score, g.assignment_score, g.final_score, g.score, g.grade, c.code, c.title
     FROM grades g
     LEFT JOIN courses c ON g.course_id = c.course_id
     WHERE g.student_id = ? AND g.released_to_student = 1
     ORDER BY g.grade_id DESC`,
    [Number(studentId)]
  );
  return rows;
}

async function answerCampusQuery({ pool, prompt, student = null, forcedLang = null }) {
  const text = String(prompt || "").trim();
  const lower = text.toLowerCase();
  const lang = forcedLang || detectLanguage(text);

  if (!text) {
    return lang === "am" ? "እባክዎ ጥያቄዎን ይጻፉ።" : "Please enter a question.";
  }

  if (
    lower.includes("grade") ||
    lower.includes("score") ||
    lower.includes("mid") ||
    lower.includes("assignment") ||
    lower.includes("final") ||
    lower.includes("result") ||
    text.includes("ውጤት") ||
    text.includes("ሚድ") ||
    text.includes("ፋይናል")
  ) {
    if (!student) {
      return lang === "am"
        ? "🔒 የተለቀቁ ውጤቶችን ለማየት በ Student ID ይግቡ።"
        : "🔒 Sign in with Student ID to view released scores.";
    }
    const grades = await getReleasedStudentGrades(pool, student.student_id);
    if (!grades.length) {
      return lang === "am"
        ? `📊 ${student.full_name} (${student.institution_student_id})፦ የተለቀቁ ውጤቶች የሉም።`
        : `📊 ${student.full_name} (${student.institution_student_id}): No released scores yet.`;
    }
    const lines = grades.map(
      (g) =>
        `• ${g.code || "COURSE"} (${g.title || ""}): Mid=${g.mid_score ?? "-"} | Assignment=${g.assignment_score ?? "-"} | Final=${g.final_score ?? "-"} | Total=${g.score ?? "-"} | Grade=${g.grade ?? "-"}`
    );
    return `${lang === "am" ? "📊 የተለቀቁ ውጤቶች፦" : "📊 Released Scores:"}\n${lines.join("\n")}`;
  }

  if (
    lower.includes("schedule") ||
    lower.includes("timetable") ||
    lower.includes("cafeteria") ||
    lower.includes("library") ||
    text.includes("ስኬጁል") ||
    text.includes("ሰዓት")
  ) {
    return CAMPUS_KNOWLEDGE.schedule[lang];
  }

  if (
    lower.includes("building") ||
    lower.includes("location") ||
    lower.includes("where") ||
    lower.includes("lab") ||
    lower.includes("clinic") ||
    lower.includes("gate") ||
    text.includes("ሕንጻ") ||
    text.includes("ህንጻ") ||
    text.includes("መገኛ")
  ) {
    return CAMPUS_KNOWLEDGE.buildings[lang];
  }

  if (
    lower.includes("rule") ||
    lower.includes("regulation") ||
    lower.includes("cheat") ||
    text.includes("ሕግ") ||
    text.includes("ህግ") ||
    text.includes("ደንብ")
  ) {
    return CAMPUS_KNOWLEDGE.rules[lang];
  }

  return lang === "am"
    ? "ስለ ውጤት (Mid, Assignment, Final)፣ ስኬጁል፣ የሕንጻ መገኛ፣ ወይም ሕግና ደንብ መጠየቅ ይችላሉ።"
    : "Ask about scores (Mid, Assignment, Final), schedule, building locations, or rules.";
}

module.exports = { answerCampusQuery };