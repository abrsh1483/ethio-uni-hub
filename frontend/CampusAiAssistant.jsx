const CAMPUS_KNOWLEDGE = {
  schedule: {
    am: [
      "📅 የእንጅባራ ዩኒቨርሲቲ 2026/2027 አጠቃላይ ስኬጁል፦",
      "• መደበኛ ትምህርት (Regular Classes): ሰኞ – ዓርብ፣ ከጠዋቱ 2:00 – 11:00 (8:00 AM – 5:00 PM local/standard campus hours)",
      "• የተማሪዎች መመገቢያ (Cafeteria): ቁርስ 1:00–2:30 | ምሳ 6:00–8:00 | እራት 12:00–2:00",
      "• የቤተ-መጻሕፍት አገልግሎት (Library): ሰኞ – እሁድ፣ ከጠዋቱ 2:00 እስከ ማታ 3:30 (24/7 በፈተና ወቅት)",
      "• ኮርስ ማስገባትና መሰረዝ (Add/Drop) እና Mid/Final Exam ወቅቶች በ Registrar ማስታወቂያ መሠረት ይከናወናሉ።",
    ].join("\n"),
    en: [
      "📅 Injibara University (2026/2027) Campus Schedule:",
      "• Regular Classes: Monday – Friday (8:00 AM – 5:00 PM)",
      "• Student Cafeteria: Breakfast (7:00–8:30 AM), Lunch (12:00–2:00 PM), Dinner (6:00–8:00 PM)",
      "• Library Hours: Monday – Sunday (8:00 AM – 9:30 PM; extended during exam periods)",
      "• Add/Drop, Midterms, and Finals follow the Registrar academic calendar.",
    ].join("\n"),
  },
  buildings: {
    am: [
      "🏢 የእንጅባራ ዩኒቨርሲቲ ዋና ሕንጻዎችና መገኛ (Campus Buildings & Locations):",
      "• የአስተዳደርና Registrar ሕንጻ (Admin & Registrar Block): ዋና መግቢያ በር (Main Gate) አቅራቢያ — ለ ID፣ transcript፣ እና cost-sharing አገልግሎቶች",
      "• የኮምፒውተርና IT Labs ሕንጻ (ICT / Computing Labs): በአካዳሚክ ክላስተር ውስጥ — ለ practical sessions እና programming labs",
      "• ዋና ቤተ-መጻሕፍት (Main Library): ከአካዳሚክ ሕንጻዎች መካከል — ለንባብ፣ research እና digital resources",
      "• የተማሪዎች ክሊኒክ (Student Clinic): በግቢው ጤና ክፍል ግቢ ውስጥ — ለመጀመሪያ ህክምናና የጤና አገልግሎት",
      "• የተማሪዎች መኝታና መመገቢያ (Dormitories & Cafeteria): በተለዩ የ Dorm እና Cafeteria ብሎኮች ውስጥ ይገኛሉ",
    ].join("\n"),
    en: [
      "🏢 Injibara University Buildings & Locations:",
      "• Administration & Registrar Building: Near Main Gate — Student ID, registration, and academic records",
      "• ICT & Computer Labs: Academic Cluster — Practical coding, networking, and computer labs",
      "• Main Library: Central Academic Zone — Study halls, reference books, and quiet reading",
      "• Student Clinic: Campus Health Unit — Primary medical care and student health services",
      "• Dormitories & Cafeteria: Designated student residential and dining blocks",
    ].join("\n"),
  },
  rules: {
    am: [
      "⚖️ የዩኒቨርሲቲ ተማሪዎች ሕግና ደንብ (Student Code of Conduct & Exam Rules):",
      "• የፈተና ስነ-ምግባር (Exam Integrity): ማንኛውም ኩረጃ፣ መገልበጥ ወይም ከመፈተኛ ገጽ 3 ጊዜ መውጣት በራስ-ሰር የፈተና ማስረከብና የዲሲፕሊን እርምጃ ያስከትላል።",
      "• የተማሪ መታወቂያ (Student ID): በግቢ ውስጥ በሚንቀሳቀሱበትና በፈተና ወቅት Student ID መያዝ ግዴታ ነው።",
      "• የክፍልና የላብራቶሪ አጠቃቀም: ኮምፒውተሮችን፣ ፕሮጀክቶችንና ንብረቶችን በጥንቃቄ መጠቀም፤ ጉዳት ቢደርስ ተጠያቂነት አለ።",
      "• የመኝታና የግቢ ሰላም: የግቢውን ሰላም፣ ንጽሕና እና የሰዓት ገደቦችን ማክበር የሁሉም ተማሪ ግዴታ ነው።",
    ].join("\n"),
    en: [
      "⚖️ Student Rules & Regulations (Injibara University):",
      "• Exam Integrity: Cheating, unauthorized aids, or 3 tab/screen exits during online exams triggers automatic submission and disciplinary review.",
      "• Student ID Requirement: Carry your Student ID during exams and when requested on campus.",
      "• Lab & Campus Property: Handle lab computers, equipment, and dorm facilities responsibly; damage may incur liability.",
      "• Campus Conduct & Hours: Respect quiet hours, cleanliness, cafeteria/library schedules, and university regulations.",
    ].join("\n"),
  },
};

function detectLanguage(text) {
  const s = String(text || "");
  if (/[\u1200-\u137F]/.test(s)) return "am";
  return "en";
}

async function getReleasedStudentGrades(pool, studentId) {
  const [rows] = await pool.query(
    `SELECT g.grade_id, g.mid_score, g.assignment_score, g.final_score,
            g.score, g.grade, g.released_to_student,
            c.code, c.title
     FROM grades g
     LEFT JOIN courses c ON g.course_id = c.course_id
     WHERE g.student_id = ? AND g.released_to_student = 1
     ORDER BY g.grade_id DESC`,
    [Number(studentId)]
  );
  return rows;
}

function formatGradesReply(student, grades, lang) {
  const labelName = student.full_name || "Student";
  const labelId = student.institution_student_id || "";

  if (!grades || grades.length === 0) {
    return lang === "am"
      ? `📊 ${labelName} (${labelId})፦ እስካሁን ለተማሪ የተለቀቁ (Released) የ Mid፣ Assignment ወይም Final ውጤቶች የሉም።`
      : `📊 ${labelName} (${labelId}): No released Mid, Assignment, or Final scores are available yet.`;
  }

  const lines = grades.map((g) => {
    const courseLabel = `${g.code || "COURSE"} (${g.title || "Subject"})`;
    const mid = g.mid_score ?? "-";
    const asg = g.assignment_score ?? "-";
    const fin = g.final_score ?? "-";
    const total = g.score ?? "-";
    const letter = g.grade ?? "-";
    if (lang === "am") {
      return `• ${courseLabel}: Mid=${mid} | Assignment=${asg} | Final=${fin} | ድምር=${total} | Grade=${letter}`;
    }
    return `• ${courseLabel}: Mid=${mid} | Assignment=${asg} | Final=${fin} | Total=${total} | Grade=${letter}`;
  });

  const header =
    lang === "am"
      ? `📊 የተለቀቁ ውጤቶች — ${labelName} (${labelId}):`
      : `📊 Released Scores — ${labelName} (${labelId}):`;

  return `${header}\n${lines.join("\n")}`;
}

async function answerCampusQuery({ pool, prompt, student = null, forcedLang = null }) {
  const text = String(prompt || "").trim();
  const lower = text.toLowerCase();
  const lang = forcedLang || detectLanguage(text);

  if (!text) {
    return lang === "am"
      ? "እባክዎ ጥያቄዎን ይጻፉ (ለምሳሌ፦ ውጤቴን አሳየኝ፣ ስኬጁል፣ የሕንጻ መገኛ፣ ወይም ሕግና ደንብ)።"
      : "Please enter a question (e.g., my grades, schedule, building locations, or rules).";
  }

  // 1. Full name / profile query
  if (
    lower.includes("full name") ||
    lower.includes("my name") ||
    lower.includes("who am i") ||
    text.includes("ስሜ") ||
    text.includes("ማን ነኝ")
  ) {
    if (!student) {
      return lang === "am"
        ? "የተማሪ መረጃዎን ለማየት እባክዎ በ Student ID እና Password ይግቡ (ለምሳሌ: /login INU1600702 stud123)።"
        : "Please log in with your Student ID and Password first to view your personal info.";
    }
    return lang === "am"
      ? `👤 ሙሉ ስም: ${student.full_name}\n🆔 Student ID: ${student.institution_student_id}\n🏛️ Department: ${student.department || "N/A"}`
      : `👤 Full Name: ${student.full_name}\n🆔 Student ID: ${student.institution_student_id}\n🏛️ Department: ${student.department || "N/A"}`;
  }

  // 2. Grades / Mid / Assignment / Final score query
  if (
    lower.includes("grade") ||
    lower.includes("score") ||
    lower.includes("mid") ||
    lower.includes("assignment") ||
    lower.includes("final") ||
    lower.includes("result") ||
    text.includes("ውጤት") ||
    text.includes("ሚድ") ||
    text.includes("ፋይናል") ||
    text.includes("አሳይንመንት")
  ) {
    if (!student) {
      return lang === "am"
        ? "🔒 የተለቀቁትን Mid፣ Assignment እና Final ውጤቶች ለማየት እባክዎ በ ID እና Password ይግቡ (ምሳሌ፦ /login INU1600702 የይለፍ_ቃል)።"
        : "🔒 Please sign in with your Student ID and Password to view released Mid, Assignment, and Final scores.";
    }
    const releasedGrades = await getReleasedStudentGrades(pool, student.student_id);
    return formatGradesReply(student, releasedGrades, lang);
  }

  // 3. Campus schedule query
  if (
    lower.includes("schedule") ||
    lower.includes("timetable") ||
    lower.includes("hour") ||
    lower.includes("cafeteria") ||
    lower.includes("library") ||
    text.includes("ስኬጁል") ||
    text.includes("እስኬጁል") ||
    text.includes("ሰዓት") ||
    text.includes("መርሃ ግብር") ||
    text.includes("መርሀ ግብር")
  ) {
    return CAMPUS_KNOWLEDGE.schedule[lang];
  }

  // 4. Buildings & campus locations query
  if (
    lower.includes("building") ||
    lower.includes("location") ||
    lower.includes("where") ||
    lower.includes("block") ||
    lower.includes("lab") ||
    lower.includes("clinic") ||
    lower.includes("gate") ||
    text.includes("ሕንጻ") ||
    text.includes("ህንጻ") ||
    text.includes("መገኛ") ||
    text.includes("የት ነው") ||
    text.includes("ብሎክ")
  ) {
    return CAMPUS_KNOWLEDGE.buildings[lang];
  }

  // 5. University rules & regulations query
  if (
    lower.includes("rule") ||
    lower.includes("regulation") ||
    lower.includes("policy") ||
    lower.includes("cheat") ||
    lower.includes("conduct") ||
    lower.includes("discipline") ||
    text.includes("ሕግ") ||
    text.includes("ህግ") ||
    text.includes("ደንብ") ||
    text.includes("መመሪያ") ||
    text.includes("ኩረጃ")
  ) {
    return CAMPUS_KNOWLEDGE.rules[lang];
  }

  // 6. General campus summary fallback
  return lang === "am"
    ? [
        "🎓 የእንጅባራ ዩኒቨርሲቲ ረዳት — የሚከተሉትን መረጃዎች መጠየቅ ይችላሉ፦",
        "• ውጤት (Mid, Assignment, Final): በ ID እና Password ከገቡ በኋላ «ውጤቴን አሳየኝ» ወይም «my grade» ይበሉ።",
        "• የግቢ ስኬጁል: «ስኬጁል» ወይም «schedule» ይበሉ።",
        "• የሕንጻ መገኛ: «የሕንጻ መገኛ» ወይም «buildings» ይበሉ።",
        "• ሕግና ደንብ: «ሕግና ደንብ» ወይም «rules» ይበሉ።",
      ].join("\n")
    : [
        "🎓 Injibara University Assistant — You can ask about:",
        "• Released Scores (Mid, Assignment, Final): Log in with Student ID & Password, then ask 'my grades'.",
        "• Campus Schedule: Ask 'schedule'.",
        "• Building Locations: Ask 'buildings'.",
        "• Rules & Regulations: Ask 'rules'.",
      ].join("\n");
}

module.exports = {
  CAMPUS_KNOWLEDGE,
  detectLanguage,
  getReleasedStudentGrades,
  formatGradesReply,
  answerCampusQuery,
};