const INU_WEBSITE = process.env.INU_WEBSITE_URL || "https://www.inu.edu.et";

const INU_CAMPUS_KNOWLEDGE = `
እንጅባራ ዩኒቨርሲቲ (Injibara University) - ዝርዝር የግቢ መረጃ እና ሊንክ:
- ኦፊሴላዊ ድረ-ገጽ (Official Website): ${INU_WEBSITE} (www.inu.edu.et)
- ፖስታ ሳጥን ቁጥር (P.O. Box): 40, እንጅባራ, ኢትዮጵያ
- መገኛ: በአማራ ብሔራዊ ክልላዊ መንግሥት፣ በአዊ ብሔረሰብ አስተዳደር ዞን ዋና ከተማ እንጅባራ (ከከተማው መሀል በስተደቡብ 2-3 ኪ.ሜ ርቀት በአዲስ አበባ - ባህር ዳር ዋና መንገድ ዳር)።
- የተመሰረተበት ዘመን እና መሪ ቃል: በ2007 ዓ.ም (2015 እ.ኤ.አ.) የተመሰረተ 4ኛ ትውልድ ዩኒቨርሲቲ፤ መደበኛ ትምህርት በ2010 ዓ.ም ጀመረ። መሪ ቃል: "Explore Your Potential!" (አቅምዎን ይፈትሹ / ይጠቀሙ!)

1. መግቢያ በሮች (4 ዋና በሮች) እና የመግቢያ/መውጫ ሰዓት:
- ዋናው በር (Main Gate): በሰሜን አቅጣጫ — መደበኛ ተማሪዎችን ያስተናግዳል።
- አቡነ ገ/መንፈስ ቅዱስ በር: በምዕራብ አቅጣጫ — መደበኛ ተማሪዎችን ያስተናግዳል።
- የኪዳነ ምህረት በር: በምስራቅ አቅጣጫ — መደበኛ ተማሪዎችን ያስተናግዳል።
- ሎጅ በር (Lodge Gate): ከመደበኛ ተማሪዎች ውጪ የኤክስቴንሽን (Extension) እና የስታፍ አባላትን ያስተናግዳል።
- የመግቢያ እና መውጫ ሰዓት: መደበኛ ተማሪዎች ከጠዋት 12:00 ሰዓት እስከ ምሽት 12:00 ሰዓት መውጣትና መግባት ይችላሉ።

2. ዶርሚተሪዎች፣ የልብስ ማጠቢያ እና ሊስትሮ:
- 8 የወንዶች ዶርሚተሪ እና 5 የሴቶች ዶርሚተሪ አሉ።
- 4 የልብስ ማጠቢያ ህንጻዎች አሉ (2 የሴት፣ 2 የወንድ)፤ ከመካከላቸው 1ዱ ከወንዶች ዶርሚተሪ መሃል በህንጻ 205 እና 203 መሃል (ከህንጻ 208 ቁጥር ከፍ ብሎ) ይገኛል።
- በሴቶች እና በወንዶች ዶርሚተሪ መካከል አንድ ሊስትሮ አለ።

3. ላውንቾች፣ ቁርስ ቤቶች እና ካፊ (Cafeteria):
- 2 መደበኛ የተማሪ ላውንቾች:
  * ቴዲ ላውንች: በህንጻ 201፣ 203 እና 2010 የወንዶች ተማሪ ዶርሚተሪ መሃል ይገኛል።
  * 2ኛው ላውንች: በመሠራት ላይ ካለው አዳራሽ ፊት ለፊት (በመማሪያ ክላስ እና በክሊኒክ መሃል) ይገኛል።
- ትንንሽ ቁርስ ቤቶችም ይገኛሉ።
- 2 ካፊዎች: ከዋናው አደባባይ ፊት ለፊት በሰሜን አቅጣጫ ይገኛሉ።
- የካፊ ሰዓት: ቁርስ 1:00–2:30፣ ምሳ 5:30–7:30፣ እራት 10:30–12:30 ክፍት ነው።

4. ክሊኒክ፣ ቤተ-መጻሕፍት (Library) እና ላብራቶሪዎች:
- የተማሪ ክሊኒክ: ከላይብረሪ በስተደቡብ ይገኛል። 1ኛ ፎቅ ላይ ሱቅ እና የሴቶችና የወንዶች የውበት ሳሎን አሉ። ሰዓት: 2:00፣ 6:00 እና 8:00–11:00፤ ለድንገተኛ 24 ሰዓት ክፍት ነው።
- ቤተ-መጻሕፍት (Library): ከክሊኒኩ በስተሰሜን ይገኛል። የማስተርስ እና የኮምፒውተር ክፍል አለው። ከጥዋት 2:00 እስከ ንጋት 10:00 ክፍት ነው።
- ላብራቶሪዎች: አብዛኞቹ ዲፓርትመንቶች የራሳቸው ላብ አላቸው፤ ተማሪዎች ከ18 ሰዓት በላይ ይጠቀማሉ።

5. መማሪያ ክላሶች፣ ዋና አስተዳደር፣ የመምህራን ቢሮዎች፣ ፓርኪንግ እና ATM:
- 4 መማሪያ ክላሶች: ከአስተዳደር ህንጻ ጀርባ (ምስራቅ-ሰሜን አቅጣጫ) ይገኛሉ።
- ዋና አስተዳደር: ከሚሠራው አዳራሽ ጎን በምስራቅ ይገኛል፤ 4ኛ ፎቅ ላይ መለስተኛ የመሰብሰቢያ አዳራሽ አለው።
- የመምህራን ቢሮዎች፣ ፓርኪንግ እና የመኪና ማጠቢያ: 2 የመምህራን ቢሮ ህንጻዎች በኪዳነ ምህረት መውጫ አሉ፤ በዚሁ አቅጣጫ ፓርኪንግ እና ትንሽ ከፍ ብሎ የመኪና ማጠቢያ አለ።
- ATM አገልግሎት: ከላይብረሪ ፊት ለፊት እና ከሬጅስትራር ህንጻ በስተምስራቅ በሚገኘው ICT ህንጻ መሬት ላይ ይገኛል።
`;

function buildStaticCampusReply(promptText) {
  const q = String(promptText || "").toLowerCase();

  if (
    q.includes("website") ||
    q.includes("link") ||
    q.includes("ሊንክ") ||
    q.includes("ድረ-ገጽ") ||
    q.includes("ድረገጽ") ||
    q.includes("url") ||
    q.includes("inu")
  ) {
    return `የእንጅባራ ዩኒቨርሲቲ (Injibara University) ኦፊሴላዊ ድረ-ገጽ ሊንክ፦\n${INU_WEBSITE}\n\n• ፖስታ ሳጥን፦ 40, እንጅባራ, ኢትዮጵያ\n• መሪ ቃል፦ "Explore Your Potential!"`;
  }

  if (
    q.includes("በር") ||
    q.includes("gate") ||
    q.includes("ኪዳነ") ||
    q.includes("አቡነ") ||
    q.includes("ሎጅ") ||
    q.includes("lodge") ||
    q.includes("መውጫ") ||
    q.includes("መግቢያ")
  ) {
    return (
      "እንጅባራ ዩኒቨርሲቲ 4 ዋና መግቢያ በሮች አሉት፦\n" +
      "• ዋናው በር (Main Gate)፦ በሰሜን አቅጣጫ (መደበኛ ተማሪዎችን ያስተናግዳል)\n" +
      "• አቡነ ገ/መንፈስ ቅዱስ በር፦ በምዕራብ አቅጣጫ (መደበኛ ተማሪዎችን ያስተናግዳል)\n" +
      "• የኪዳነ ምህረት በር፦ በምስራቅ አቅጣጫ (መደበኛ ተማሪዎችን ያስተናግዳል)\n" +
      "• ሎጅ በር (Lodge Gate)፦ ከመደበኛ ተማሪዎች ውጪ የኤክስቴንሽን እና የስታፍ አባላትን ያስተናግዳል።\n" +
      "• የመግቢያ/መውጫ ሰዓት፦ መደበኛ ተማሪዎች ከጠዋት 12:00 እስከ ምሽት 12:00 መውጣትና መግባት ይችላሉ።\n" +
      `ተጨማሪ መረጃ፦ ${INU_WEBSITE}`
    );
  }

  if (
    q.includes("ካፊ") ||
    q.includes("cafe") ||
    q.includes("cafeteria") ||
    q.includes("ቁርስ") ||
    q.includes("ምሳ") ||
    q.includes("እራት") ||
    q.includes("ላውንች") ||
    q.includes("lounge") ||
    q.includes("ቴዲ")
  ) {
    return (
      "የካፊ እና ላውንች መረጃ፦\n" +
      "• 2 ካፊዎች ከዋናው አደባባይ ፊት ለፊት በሰሜን አቅጣጫ ይገኛሉ።\n" +
      "• የካፊ ሰዓት፦ ቁርስ 1:00–2:30፣ ምሳ 5:30–7:30፣ እራት 10:30–12:30 ክፍት ነው።\n" +
      "• 2 መደበኛ የተማሪ ላውንቾች፦ ቴዲ ላውንች (በህንጻ 201፣ 203 እና 2010 የወንዶች ዶርሚተሪ መሃል) እና 2ኛው ላውንች (በመሠራት ላይ ካለው አዳራሽ ፊት ለፊት በመማሪያ ክላስና ክሊኒክ መሃል)። ትንንሽ ቁርስ ቤቶችም አሉ።\n" +
      `ተጨማሪ መረጃ፦ ${INU_WEBSITE}`
    );
  }

  if (
    q.includes("ክሊኒክ") ||
    q.includes("clinic") ||
    q.includes("ህክምና") ||
    q.includes("ሳሎን") ||
    q.includes("ሱቅ")
  ) {
    return (
      "የተማሪ ክሊኒክ መረጃ፦\n" +
      "• አድራሻ፦ ከላይብረሪ በስተደቡብ ይገኛል።\n" +
      "• 1ኛ ፎቅ ላይ ሱቅ እና የሴቶችና የወንዶች የውበት ሳሎን አሉ።\n" +
      "• የአገልግሎት ሰዓት፦ 2:00፣ 6:00 እና 8:00–11:00 ሲሆን ለድንገተኛ ህክምና 24 ሰዓት ክፍት ነው።\n" +
      `ተጨማሪ መረጃ፦ ${INU_WEBSITE}`
    );
  }

  if (
    q.includes("ላይብረሪ") ||
    q.includes("ላይበራሪ") ||
    q.includes("ልበራሪ") ||
    q.includes("library") ||
    q.includes("ላብ") ||
    q.includes("lab")
  ) {
    return (
      "ቤተ-መጻሕፍት (Library) እና ላብራቶሪዎች፦\n" +
      "• ላይብረሪ፦ ከክሊኒኩ በስተሰሜን ይገኛል። በውስጡ የማስተርስ እና የኮምፒውተር ክፍል አለው። ከጥዋት 2:00 እስከ ንጋት 10:00 ክፍት ነው።\n" +
      "• ላብራቶሪዎች፦ አብዛኞቹ ዲፓርትመንቶች የራሳቸው ላብራቶሪ ያላቸው ሲሆን ተማሪዎች ከ18 ሰዓት በላይ ይጠቀማሉ።\n" +
      `ተጨማሪ መረጃ፦ ${INU_WEBSITE}`
    );
  }

  if (
    q.includes("ዶርም") ||
    q.includes("dorm") ||
    q.includes("ልብስ") ||
    q.includes("ማጠቢያ") ||
    q.includes("laundry") ||
    q.includes("ሊስትሮ")
  ) {
    return (
      "ዶርሚተሪ እና የልብስ ማጠቢያ፦\n" +
      "• 8 የወንዶች ዶርሚተሪ እና 5 የሴቶች ዶርሚተሪ አሉ።\n" +
      "• 4 የልብስ ማጠቢያ ህንጻዎች አሉ (2 የሴት፣ 2 የወንድ)፤ 1ዱ ከወንዶች ዶርሚተሪ መሃል በህንጻ 205 እና 203 መሃል (ከህንጻ 208 ቁጥር ከፍ ብሎ) ይገኛል።\n" +
      "• በሴቶች እና በወንዶች ዶርሚተሪ መካከል አንድ ሊስትሮ አለ።\n" +
      `ተጨማሪ መረጃ፦ ${INU_WEBSITE}`
    );
  }

  if (
    q.includes("atm") ||
    q.includes("ባንክ") ||
    q.includes("ict") ||
    q.includes("አስተዳደር") ||
    q.includes("admin") ||
    q.includes("ክላስ") ||
    q.includes("ቢሮ") ||
    q.includes("ፓርኪንግ") ||
    q.includes("መኪና")
  ) {
    return (
      "ህንጻዎች፣ ቢሮዎች እና ATM፦\n" +
      "• ATM አገልግሎት፦ ከላይብረሪ ፊት ለፊት እና ከሬጅስትራር ህንጻ በስተምስራቅ በሚገኘው ICT ህንጻ መሬት ላይ ይገኛል።\n" +
      "• 4 መማሪያ ክላሶች፦ ከአስተዳደር ህንጻ ጀርባ (ምስራቅ-ሰሜን አቅጣጫ) ይገኛሉ።\n" +
      "• ዋና አስተዳደር፦ ከሚሠራው አዳራሽ ጎን በምስራቅ ይገኛል፤ 4ኛ ፎቅ ላይ መለስተኛ የመሰብሰቢያ አዳራሽ አለው።\n" +
      "• የመምህራን ቢሮዎች እና ፓርኪንግ፦ 2 የመምህራን ቢሮ ህንጻዎች በኪዳነ ምህረት መውጫ አሉ፤ በዚሁ አቅጣጫ ፓርኪንግ እና ትንሽ ከፍ ብሎ የመኪና ማጠቢያ አለ።\n" +
      `ተጨማሪ መረጃ፦ ${INU_WEBSITE}`
    );
  }

  return null;
}

async function fetchDynamicDbSummary(pool, student) {
  if (!pool) return "";
  try {
    const [courseRows] = await pool.query(
      "SELECT code, title, credit_hours, department FROM courses ORDER BY course_id DESC LIMIT 20"
    );

    let studentSection = "";
    if (student?.student_id) {
      const [gradeRows] = await pool.query(
        `SELECT g.mid_score, g.assignment_score, g.final_score, g.score, g.grade, c.code, c.title
         FROM grades g
         LEFT JOIN courses c ON g.course_id = c.course_id
         WHERE g.student_id = ? AND g.released_to_student = 1
         ORDER BY g.grade_id DESC LIMIT 15`,
        [Number(student.student_id)]
      );

      const [regRows] = await pool.query(
        `SELECT cr.status, c.code, c.title
         FROM course_registrations cr
         LEFT JOIN courses c ON cr.course_id = c.course_id
         WHERE cr.student_id = ? ORDER BY cr.registration_id DESC LIMIT 15`,
        [Number(student.student_id)]
      );

      const gradesText = gradeRows.length
        ? gradeRows
            .map(
              (r) =>
                `${r.code || "COURSE"} (${r.title || ""}): Mid=${r.mid_score}, Asg=${r.assignment_score}, Final=${r.final_score}, Total=${r.score} (${r.grade})`
            )
            .join(" | ")
        : "No released grades yet.";

      const regsText = regRows.length
        ? regRows.map((r) => `${r.code || "COURSE"} (${r.status})`).join(", ")
        : "No course registrations yet.";

      studentSection = `\n[Student Profile]: Name=${student.full_name}, ID=${student.institution_student_id}, Dept=${student.department || "N/A"}\n[Student Grades]: ${gradesText}\n[Student Registrations]: ${regsText}`;
    }

    const coursesText = courseRows.length
      ? courseRows
          .map((c) => `${c.code} - ${c.title} (${c.credit_hours} Cr.Hr, Dept: ${c.department || "General"})`)
          .join(" | ")
      : "No dynamic courses found.";

    return `\n[Dynamic Database Courses]: ${coursesText}${studentSection}`;
  } catch (err) {
    console.error("Dynamic DB context error:", err.message);
    return "";
  }
}

async function callExternalAiIfConfigured(promptText, dynamicContext) {
  const apiKey = String(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || "").trim();
  if (!apiKey) return null;

  try {
    if (process.env.GEMINI_API_KEY) {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text:
                    `You are the official AI assistant for Injibara University (${INU_WEBSITE}). ` +
                    `Answer accurately in the user's language (Amharic or English) using the campus facts and live database data below. Always include ${INU_WEBSITE} when website/info/link is relevant.\n\n` +
                    `${INU_CAMPUS_KNOWLEDGE}\n${dynamicContext}\n\nUser Question: ${promptText}`,
                },
              ],
            },
          ],
        }),
      });
      const data = await res.json().catch(() => ({}));
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (res.ok && text) return String(text).trim();
    }
  } catch (err) {
    console.error("External AI call failed:", err.message);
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
  if (!cleanPrompt) {
    return `እንኳን ወደ እንጅባራ ዩኒቨርሲቲ ረዳት በደህና መጡ! ድረ-ገጽ፦ ${INU_WEBSITE}`;
  }

  const dynamicContext = await fetchDynamicDbSummary(pool, student);
  const fullKnowledge = `${INU_CAMPUS_KNOWLEDGE}\n${campusContext}\n${dynamicContext}`;

  // 1) If external AI key is configured, let it answer any dynamic/flexible question
  const aiAnswer = await callExternalAiIfConfigured(cleanPrompt, `${campusContext}\n${dynamicContext}`);
  if (aiAnswer) return aiAnswer;

  // 2) Check direct student grades/courses/registrations queries from live DB
  const qLower = cleanPrompt.toLowerCase();
  if (
    pool &&
    (qLower.includes("ውጤት") ||
      qLower.includes("grade") ||
      qLower.includes("score") ||
      qLower.includes("mid") ||
      qLower.includes("final"))
  ) {
    if (!student?.student_id) {
      return `የግል ውጤትዎን ለማየት እባክዎ በ Student ID እና Password ይግቡ (/login <Student_ID> <Password>)።\nየዩኒቨርሲቲ ድረ-ገጽ፦ ${INU_WEBSITE}`;
    }
    const [rows] = await pool.query(
      `SELECT g.mid_score, g.assignment_score, g.final_score, g.score, g.grade, c.code, c.title
       FROM grades g
       LEFT JOIN courses c ON g.course_id = c.course_id
       WHERE g.student_id = ? AND g.released_to_student = 1`,
      [Number(student.student_id)]
    );
    if (rows.length) {
      return (
        `የተለቀቁ ውጤቶች (${student.full_name})፦\n` +
        rows
          .map(
            (r) =>
              `• ${r.code || "COURSE"} ${r.title || ""}: Mid ${r.mid_score} | Asg ${r.assignment_score} | Final ${r.final_score} | Total ${r.score} (${r.grade})`
          )
          .join("\n")
      );
    }
  }

  if (
    pool &&
    (qLower.includes("ኮርስ") || qLower.includes("course") || qLower.includes("ምዝገባ"))
  ) {
    const [courses] = await pool.query(
      "SELECT code, title, credit_hours, department FROM courses LIMIT 20"
    );
    if (courses.length) {
      return (
        `የሚሰጡ ኮርሶች፦\n` +
        courses
          .map((c) => `• ${c.code}: ${c.title} (${c.credit_hours} Cr.Hr)`)
          .join("\n") +
        `\n\nኦፊሴላዊ ድረ-ገጽ፦ ${INU_WEBSITE}`
      );
    }
  }

  // 3) Check structured campus layout/rules/link answers
  const staticMatch = buildStaticCampusReply(cleanPrompt);
  if (staticMatch) return staticMatch;

  // 4) General helpful fallback with INU website link & key summary
  const isAm = forcedLang === "am" || /[\u1200-\u137F]/.test(cleanPrompt);
  if (isAm) {
    return (
      `ስለ እንጅባራ ዩኒቨርሲቲ (Injibara University) አጠቃላይ መረጃ እና ሊንክ፦\n` +
      `• ድረ-ገጽ፦ ${INU_WEBSITE}\n` +
      `• መግቢያ በሮች፦ 4 በሮች (ዋናው በሰሜን፣ አቡነ ገ/መንፈስ ቅዱስ በምዕራብ፣ ኪዳነ ምህረት በምስራቅ፣ ሎጅ ለኤክስቴንሽን እና ስታፍ)\n` +
      `• መግቢያ/መውጫ ሰዓት፦ 12:00 – 12:00\n` +
      `• ካፊ ሰዓት፦ ቁርስ 1:00–2:30፣ ምሳ 5:30–7:30፣ እራት 10:30–12:30\n` +
      `• ላይብረሪ፦ ከጥዋት 2:00 እስከ ንጋት 10:00 (ከክሊኒክ በስተሰሜን)\n` +
      `• ክሊኒክ፦ ከላይብረሪ በስተደቡብ (ለድንገተኛ 24 ሰዓት)\n` +
      `• ATM፦ በ ICT ህንጻ መሬት ላይ (ከላይብረሪ ፊት ለፊት)\n` +
      (dynamicContext ? `\nተጨማሪ የሲስተም መረጃ፦${dynamicContext}` : "")
    );
  }

  return (
    `Injibara University (${INU_WEBSITE}) Quick Info:\n` +
    `• Gates: 4 gates (Main North, Abune Gebre Menfes Kidus West, Kidane Mihret East, Lodge for Extension/Staff)\n` +
    `• Gate Hours: 12:00 AM – 12:00 PM\n` +
    `• Cafeteria: Breakfast 1:00–2:30, Lunch 5:30–7:30, Dinner 10:30–12:30\n` +
    `• Library: North of Clinic, open 2:00 AM – 10:00 (Dawn)\n` +
    `• Clinic: South of Library, open 24/7 for emergencies\n` +
    `• ATM: Ground floor of ICT Building (in front of Library)`
  );
}

module.exports = {
  answerCampusQuery,
  INU_CAMPUS_KNOWLEDGE,
  INU_WEBSITE,
};