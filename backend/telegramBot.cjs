const { answerCampusQuery, INU_WEBSITE } = require("./campusAssistantService.cjs");

// chatId -> { studentId, institutionStudentId, fullName }
const linkedSessions = new Map();

function getBotToken() {
  return String(
    process.env.TELEGRAM_BOT_TOKEN ||
      process.env.BOT_TOKEN ||
      process.env.TELEGRAM_TOKEN ||
      ""
  ).trim();
}

async function telegramApi(token, method, payload = {}) {
  const url = `https://api.telegram.org/bot${token}/${method}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    throw new Error(data.description || `Telegram API ${method} failed (${res.status})`);
  }
  return data.result;
}

async function sendMessage(token, chatId, text) {
  const cleanText =
    String(text || "").trim() || `ምላሽ ማዘጋጀት አልተቻለም። ድረ-ገጽ፦ ${INU_WEBSITE}`;
  const chunkSize = 3800;
  for (let i = 0; i < cleanText.length; i += chunkSize) {
    await telegramApi(token, "sendMessage", {
      chat_id: chatId,
      text: cleanText.slice(i, i + chunkSize),
    });
  }
}

async function verifyPassword(plainInput, studentRow, defaultPassword) {
  const input = String(plainInput || "").trim();
  if (!input) return false;

  if (studentRow.password_hash) {
    try {
      const bcryptjs = await import("bcryptjs");
      const compareFn = bcryptjs.default?.compare || bcryptjs.compare;
      if (typeof compareFn === "function") {
        const ok = await compareFn(input, String(studentRow.password_hash));
        if (ok) return true;
      }
    } catch {
      // fallback if hash check is unavailable
    }
  }

  const fallbackPass = String(studentRow.password || defaultPassword || "stud123");
  return input === fallbackPass;
}

function normalizeName(str) {
  return String(str || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

async function fetchFreshStudent(pool, studentIdOrCode) {
  const isNumericId = /^\d+$/.test(String(studentIdOrCode || "").trim());
  const sql = isNumericId
    ? "SELECT * FROM students WHERE student_id = ? LIMIT 1"
    : "SELECT * FROM students WHERE LOWER(TRIM(institution_student_id)) = LOWER(TRIM(?)) LIMIT 1";
  const param = isNumericId ? Number(studentIdOrCode) : String(studentIdOrCode || "").trim();
  const [rows] = await pool.query(sql, [param]);
  return rows[0] || null;
}

// /login <Student_ID> <Password> | <Full_Name>
// ምሳሌ፦ /login INU1600702 stud123 | ABRHAM MINALE BELETE
async function handleLoginCommand(pool, defaultPassword, chatId, rawArgsText) {
  const trimmed = String(rawArgsText || "").trim();
  if (!trimmed || !trimmed.includes("|")) {
    return (
      "አጠቃቀም፦\n/login <Student_ID> <Password> | <Full_Name>\n" +
      "ምሳሌ፦\n/login INU1600702 stud123 | ABRHAM MINALE BELETE"
    );
  }

  const [leftPart, fullNamePart] = trimmed.split("|").map((s) => s.trim());
  const credentials = leftPart.split(/\s+/).filter(Boolean);
  const studentCode = credentials[0];
  const passInput = credentials.slice(1).join(" ");

  if (!studentCode || !passInput || !fullNamePart) {
    return (
      "እባክዎ Student ID፣ Password እና Full Name በትክክል ያስገቡ።\n" +
      "ምሳሌ፦ /login INU1600702 stud123 | ABRHAM MINALE BELETE"
    );
  }

  const student = await fetchFreshStudent(pool, studentCode);
  if (!student) {
    return "የተማሪ መታወቂያ (Student ID) አልተገኘም።";
  }

  if (normalizeName(student.full_name) !== normalizeName(fullNamePart)) {
    return "ሙሉ ስም (Full Name) ከመታወቂያው ጋር አልተጣጣመም። እባክዎ በዳታቤዙ ያለውን ሙሉ ስም በትክክል ያስገቡ።";
  }

  const passwordValid = await verifyPassword(passInput, student, defaultPassword);
  if (!passwordValid) {
    return "የይለፍ ቃሉ (Password) የተሳሳተ ነው።";
  }

  linkedSessions.set(String(chatId), {
    studentId: Number(student.student_id),
    institutionStudentId: student.institution_student_id,
  });

  return (
    `እንኳን ደህና መጡ ${student.full_name}!\n` +
    `መታወቂያ፦ ${student.institution_student_id}\n` +
    `ዓመት/ሞዳሊቲ፦ Year ${student.year_of_study || "N/A"} (${student.modality || "regular"})\n` +
    `ድረ-ገጽ፦ ${INU_WEBSITE}\n\n` +
    "የዘመነ መረጃ ለማግኘት፦\n" +
    "• /results — ሁሉንም የተለቀቁ ውጤቶችና ደረጃዎች\n" +
    "• /results <Course_Code_or_Name> — የአንድ ኮርስ ውጤትና ደረጃ\n" +
    "• /dates — የINU ምዝገባ፣ Mid እና Final ቀናት\n" +
    "• /courses — የተመዘገቡባቸው ኮርሶች\n" +
    "• ወይም የካምፓስ ጥያቄ በቀጥታ ይጻፉ።"
  );
}

async function getAuthenticatedStudent(pool, chatId) {
  const session = linkedSessions.get(String(chatId));
  if (!session) return null;
  const fresh = await fetchFreshStudent(pool, session.studentId);
  if (!fresh) {
    linkedSessions.delete(String(chatId));
    return null;
  }
  return fresh;
}

// ሁሉንም ወይም የአንድ ኮርስ ውጤትና ደረጃ (live DB)
async function handleResultsCommand(pool, chatId, filterQuery = "") {
  const student = await getAuthenticatedStudent(pool, chatId);
  if (!student) {
    return (
      "ውጤት ለማየት መጀመሪያ በ ID፣ Full Name እና Password ይግቡ፦\n" +
      "/login <Student_ID> <Password> | <Full_Name>"
    );
  }

  const [rows] = await pool.query(
    `SELECT g.mid_score, g.assignment_score, g.final_score, g.score, g.grade,
            c.code, c.title, c.credit_hours
     FROM grades g
     LEFT JOIN courses c ON g.course_id = c.course_id
     WHERE g.student_id = ? AND g.released_to_student = 1
     ORDER BY g.grade_id DESC`,
    [Number(student.student_id)]
  );

  if (!rows.length) {
    return "በአሁኑ ጊዜ የተለቀቁ ውጤቶች የሉም።";
  }

  const q = String(filterQuery || "").trim().toLowerCase();
  const matched = q
    ? rows.filter(
        (r) =>
          String(r.code || "").toLowerCase().includes(q) ||
          String(r.title || "").toLowerCase().includes(q)
      )
    : rows;

  if (!matched.length) {
    return `ለ "${filterQuery}" የተገኘ የተለቀቀ ውጤት የለም። ሁሉንም ለማየት /results ይጠቀሙ።`;
  }

  const lines = matched.map((r, i) => {
    const courseLabel = `${r.code || "COURSE"} - ${r.title || ""}`.trim();
    return (
      `${i + 1}. ${courseLabel}\n` +
      `   Mid: ${r.mid_score ?? "-"} | Asg: ${r.assignment_score ?? "-"} | Final: ${r.final_score ?? "-"}\n` +
      `   Total Mark: ${r.score ?? "-"} | Grade: ${r.grade || "-"}`
    );
  });

  const heading = q
    ? `የኮርስ ውጤት (${student.full_name} — "${filterQuery}")፦`
    : `ሁሉም የተለቀቁ ውጤቶች (${student.full_name})፦`;

  return `${heading}\n\n${lines.join("\n\n")}\n\n(የዘመነ የዳታቤዝ መረጃ)`;
}

// የINU ምዝገባ ቀን፣ Mid ቀን እና Final ቀን (ከዳታቤዝ ሠንጠረዦች live ማንበብ)
async function handleDatesCommand(pool, chatId) {
  const student = await getAuthenticatedStudent(pool, chatId);
  if (!student) {
    return (
      "የምዝገባ፣ Mid እና Final ቀናትን ለማየት መጀመሪያ ይግቡ፦\n" +
      "/login <Student_ID> <Password> | <Full_Name>"
    );
  }

  const sections = [];

  // 1. የኮርስ ምዝገባ ቀናት (የተማሪው የቅርብ ጊዜ ምዝገባዎች)
  const [regs] = await pool.query(
    `SELECT cr.status, cr.registered_at, cr.updated_at, c.code, c.title
     FROM course_registrations cr
     LEFT JOIN courses c ON cr.course_id = c.course_id
     WHERE cr.student_id = ?
     ORDER BY cr.registration_id DESC
     LIMIT 15`,
    [Number(student.student_id)]
  );

  if (regs.length) {
    sections.push(
      "📌 የምዝገባ ቀናት (Registration Dates)፦\n" +
        regs
          .map((r) => {
            const dt = r.registered_at
              ? new Date(r.registered_at).toISOString().slice(0, 10)
              : "በዳታቤዝ አልተመዘገበም";
            return `• ${r.code || "Course"} (${r.title || ""}): ${dt} [${r.status || "N/A"}]`;
          })
          .join("\n")
    );
  } else {
    sections.push("📌 የምዝገባ ቀናት፦ በዳታቤዝ የተመዘገበ የምዝገባ ቀን አልተገኘም።");
  }

  // 2. የፈተና (Mid / Final) ወይም የአካዳሚክ ቀናት ሠንጠረዥ ካለ በቀጥታ ማንበብ
  try {
    const [examRows] = await pool.query(
      `SELECT e.exam_type, e.exam_date, e.start_time, e.room, c.code, c.title
       FROM exams e
       LEFT JOIN courses c ON e.course_id = c.course_id
       ORDER BY e.exam_date ASC
       LIMIT 25`
    );

    if (examRows.length) {
      const midList = examRows.filter((x) =>
        String(x.exam_type || "").toLowerCase().includes("mid")
      );
      const finalList = examRows.filter((x) =>
        String(x.exam_type || "").toLowerCase().includes("final")
      );

      if (midList.length) {
        sections.push(
          "📝 የMid ፈተና ቀናት፦\n" +
            midList
              .map((m) => {
                const d = m.exam_date
                  ? new Date(m.exam_date).toISOString().slice(0, 10)
                  : "TBD";
                return `• ${m.code || "Course"}: ${d}${m.start_time ? ` (${m.start_time})` : ""}${m.room ? ` — ${m.room}` : ""}`;
              })
              .join("\n")
        );
      }

      if (finalList.length) {
        sections.push(
          "🎓 የFinal ፈተና ቀናት፦\n" +
            finalList
              .map((f) => {
                const d = f.exam_date
                  ? new Date(f.exam_date).toISOString().slice(0, 10)
                  : "TBD";
                return `• ${f.code || "Course"}: ${d}${f.start_time ? ` (${f.start_time})` : ""}${f.room ? ` — ${f.room}` : ""}`;
              })
              .join("\n")
        );
      }
    } else {
      sections.push(
        "📝/🎓 የMid እና Final ቀናት፦ በዳታቤዝ ውስጥ የፈተና ቀናት ገና አልተሞሉም።"
      );
    }
  } catch {
    sections.push(
      "📝/🎓 የMid እና Final ቀናት፦ የፈተና መርሐ-ግብር ሠንጠረዥ በዳታቤዝ ሲዘጋጅ በቀጥታ ይታያል።"
    );
  }

  return `የአካዳሚክ ቀናት (${student.full_name} — ${student.institution_student_id})፦\n\n${sections.join("\n\n")}`;
}

async function handleCoursesCommand(pool, chatId) {
  const student = await getAuthenticatedStudent(pool, chatId);
  if (!student) {
    return (
      "የተመዘገቡባቸውን ኮርሶች ለማየት መጀመሪያ ይግቡ፦\n" +
      "/login <Student_ID> <Password> | <Full_Name>"
    );
  }

  const [regs] = await pool.query(
    `SELECT cr.status, cr.registered_at, c.code, c.title, c.credit_hours
     FROM course_registrations cr
     LEFT JOIN courses c ON cr.course_id = c.course_id
     WHERE cr.student_id = ?
     ORDER BY cr.registration_id DESC`,
    [Number(student.student_id)]
  );

  if (!regs.length) {
    return `${student.full_name} እስካሁን የተመዘገቡባቸው ኮርሶች በዳታቤዝ አልተገኙም።`;
  }

  const list = regs
    .map(
      (r, idx) =>
        `${idx + 1}. ${r.code || "Course"}: ${r.title || ""} (${r.credit_hours ?? "-"} Cr.Hr) — ${r.status || "N/A"}`
    )
    .join("\n");

  return `የተመዘገቡባቸው ኮርሶች (${student.full_name})፦\n\n${list}\n\nኦፊሴላዊ ድረ-ገጽ፦ ${INU_WEBSITE}`;
}

function isCampusOnlyQuery(text) {
  const q = String(text || "").toLowerCase();
  const campusKeywords = [
    "injibara",
    "inu",
    "campus",
    "ካምፓስ",
    "እንጅባራ",
    "ዩኒቨርሲቲ",
    "dorm",
    "ዶርም",
    "library",
    "ላይብረሪ",
    "clinic",
    "ክሊኒክ",
    "cafe",
    "ካፊ",
    "gate",
    "በር",
    "atm",
    "exam",
    "ፈተና",
    "mid",
    "final",
    "registration",
    "ምዝገባ",
    "grade",
    "ደረጃ",
    "mark",
    "ውጤት",
    "course",
    "ኮርስ",
    "department",
    "ዲፓርትመንት",
    "registrar",
    "ሬጅስትራር",
  ];
  return campusKeywords.some((kw) => q.includes(kw));
}

async function processIncomingMessage(pool, defaultPassword, token, message) {
  const chatId = message?.chat?.id;
  const text = String(message?.text || "").trim();
  if (!chatId || !text) return;

  if (text.startsWith("/start") || text.startsWith("/help")) {
    await sendMessage(
      token,
      chatId,
      "እንኳን ወደ Injibara University Campus Bot በደህና መጡ!\n" +
        `ኦፊሴላዊ ድረ-ገጽ፦ ${INU_WEBSITE}\n\n` +
        "ትዕዛዞች፦\n" +
        "• /login <Student_ID> <Password> | <Full_Name> — መግባት\n" +
        "• /results — ሁሉንም የተለቀቁ ውጤቶችና ደረጃዎች ማየት\n" +
        "• /results <Course_Code> — የአንድ ኮርስ ውጤትና ደረጃ ማየት\n" +
        "• /dates — የምዝገባ፣ Mid እና Final ቀናት ማየት\n" +
        "• /courses — የተመዘገቡባቸው ኮርሶች ማየት\n" +
        "• /logout — መውጣት\n\n" +
        "ከገቡ በኋላ የካምፓስ ጥያቄዎችን ብቻ በቀጥታ መጠየቅ ይችላሉ (ሁልጊዜ የዘመነ መረጃ ይቀርባል)።"
    );
    return;
  }

  if (text.startsWith("/website") || text.startsWith("/link")) {
    await sendMessage(
      token,
      chatId,
      `የእንጅባራ ዩኒቨርሲቲ ኦፊሴላዊ ድረ-ገጽ፦\n${INU_WEBSITE}`
    );
    return;
  }

  if (text.startsWith("/login")) {
    const rawArgs = text.replace(/^\/login\s*/i, "");
    const reply = await handleLoginCommand(pool, defaultPassword, chatId, rawArgs);
    await sendMessage(token, chatId, reply);
    return;
  }

  if (text.startsWith("/logout")) {
    linkedSessions.delete(String(chatId));
    await sendMessage(token, chatId, "ከአካውንትዎ ወጥተዋል።");
    return;
  }

  if (text.startsWith("/results")) {
    const courseFilter = text.replace(/^\/results\s*/i, "").trim();
    const reply = await handleResultsCommand(pool, chatId, courseFilter);
    await sendMessage(token, chatId, reply);
    return;
  }

  if (text.startsWith("/dates")) {
    const reply = await handleDatesCommand(pool, chatId);
    await sendMessage(token, chatId, reply);
    return;
  }

  if (text.startsWith("/courses")) {
    const reply = await handleCoursesCommand(pool, chatId);
    await sendMessage(token, chatId, reply);
    return;
  }

  // ተማሪው መግባቱን ማረጋገጥ እና የዘመነ የዳታቤዝ መረጃ መውሰድ
  const freshStudent = await getAuthenticatedStudent(pool, chatId);
  if (!freshStudent) {
    await sendMessage(
      token,
      chatId,
      "እባክዎ መጀመሪያ በ Student ID፣ Password እና Full Name ይግቡ፦\n" +
        "/login <Student_ID> <Password> | <Full_Name>"
    );
    return;
  }

  if (!isCampusOnlyQuery(text)) {
    await sendMessage(
      token,
      chatId,
      "ይህ ቦት ከInjibara University ካምፓስ፣ ከምዝገባ/ፈተና ቀናት እና ከውጤቶችዎ ጋር የተያያዙ የዘመነ መረጃዎችን ብቻ ይመልሳል።"
    );
    return;
  }

  const aiReply = await answerCampusQuery({
    pool,
    prompt: text,
    student: freshStudent,
    forcedLang: null,
  });
  await sendMessage(token, chatId, aiReply);
}

async function pollLoop(pool, defaultPassword, token, offset = 0) {
  let nextOffset = offset;
  while (true) {
    try {
      const updates = await telegramApi(token, "getUpdates", {
        offset: nextOffset,
        timeout: 25,
        allowed_updates: ["message"],
      });

      if (Array.isArray(updates)) {
        for (const upd of updates) {
          nextOffset = Number(upd.update_id) + 1;
          if (upd.message) {
            await processIncomingMessage(pool, defaultPassword, token, upd.message);
          }
        }
      }
    } catch (err) {
      console.error("Telegram bot polling error:", err.message);
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
}

function normalizeBotOptions(poolOrOptions, defaultPassword = "stud123") {
  if (poolOrOptions && typeof poolOrOptions.query === "function") {
    return { pool: poolOrOptions, defaultPassword };
  }
  if (poolOrOptions && typeof poolOrOptions === "object") {
    return {
      pool: poolOrOptions.pool,
      defaultPassword: poolOrOptions.defaultPassword || defaultPassword,
    };
  }
  return { pool: null, defaultPassword };
}

function startTelegramBot(poolOrOptions, defaultPassword = "stud123") {
  const token = getBotToken();
  if (!token) {
    console.warn("TELEGRAM_BOT_TOKEN not set in .env — Telegram bot disabled.");
    return;
  }

  const { pool, defaultPassword: resolvedDefaultPassword } = normalizeBotOptions(
    poolOrOptions,
    defaultPassword
  );

  if (!pool || typeof pool.query !== "function") {
    console.warn("Telegram bot skipped: valid MySQL pool was not provided.");
    return;
  }

  console.log("Starting Injibara University Telegram Bot...");
  pollLoop(pool, resolvedDefaultPassword, token, 0).catch((err) => {
    console.error("Telegram bot fatal error:", err.message);
  });
}

module.exports = { startTelegramBot };