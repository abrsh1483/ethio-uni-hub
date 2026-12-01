const { answerCampusQuery, INU_WEBSITE } = require("./campusAssistantService.cjs");

const linkedStudents = new Map(); // chatId -> student row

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

async function findStudentById(pool, studentCode) {
  const [rows] = await pool.query(
    "SELECT * FROM students WHERE LOWER(TRIM(institution_student_id)) = LOWER(TRIM(?)) LIMIT 1",
    [String(studentCode || "").trim()]
  );
  return rows[0] || null;
}

async function handleLoginCommand(pool, defaultPassword, chatId, args) {
  const [studentCode, passInput] = args;
  if (!studentCode || !passInput) {
    return "አጠቃቀም፦ /login <Student_ID> <Password>\nለምሳሌ፦ /login INU1600702 stud123";
  }

  const student = await findStudentById(pool, studentCode);
  if (!student) {
    return "የተማሪ መታወቂያ አልተገኘም። እባክዎ ትክክለኛውን Student ID ያስገቡ።";
  }

  const expectedPass = String(student.password || defaultPassword || "stud123");
  if (String(passInput).trim() !== expectedPass) {
    return "የይለፍ ቃሉ የተሳሳተ ነው።";
  }

  linkedStudents.set(String(chatId), student);
  return `እንኳን ደህና መጡ ${student.full_name}!\nመታወቂያ፦ ${student.institution_student_id}\nዲፓርትመንት፦ ${student.department || "N/A"}\nድረ-ገጽ፦ ${INU_WEBSITE}\n\nአሁን /results ፣ /courses ወይም ማንኛውንም የካምፓስ ጥያቄ መጠየቅ ይችላሉ።`;
}

async function handleResultsCommand(pool, chatId) {
  const student = linkedStudents.get(String(chatId));
  if (!student) {
    return "ውጤት ለማየት መጀመሪያ ይግቡ፦\n/login <Student_ID> <Password>";
  }

  const [rows] = await pool.query(
    `SELECT g.mid_score, g.assignment_score, g.final_score, g.score, g.grade, c.code, c.title
     FROM grades g
     LEFT JOIN courses c ON g.course_id = c.course_id
     WHERE g.student_id = ? AND g.released_to_student = 1
     ORDER BY g.grade_id DESC`,
    [Number(student.student_id)]
  );

  if (!rows.length) {
    return "ውጤቶች ገና አልተለቀቁም ወይም አልተመዘገቡም።";
  }

  const lines = rows.map(
    (r, i) =>
      `${i + 1}. ${r.code || "COURSE"} - ${r.title || ""}\n   Mid: ${r.mid_score} | Asg: ${r.assignment_score} | Final: ${r.final_score} | Total: ${r.score} (${r.grade})`
  );
  return `የተለቀቁ ውጤቶች (${student.full_name})፦\n\n${lines.join("\n\n")}`;
}

async function handleCoursesCommand(pool, chatId) {
  const student = linkedStudents.get(String(chatId));
  const [courses] = await pool.query(
    "SELECT code, title, credit_hours, department FROM courses LIMIT 20"
  );

  let regText = "";
  if (student) {
    const [regs] = await pool.query(
      `SELECT cr.status, c.code, c.title
       FROM course_registrations cr
       LEFT JOIN courses c ON cr.course_id = c.course_id
       WHERE cr.student_id = ?`,
      [Number(student.student_id)]
    );
    regText = regs.length
      ? "\n\nየተመዘገቡባቸው ኮርሶች፦\n" +
        regs.map((r) => `• ${r.code || "Course"} (${r.title || ""}) — ${r.status}`).join("\n")
      : "\n\nእስካሁን የተመዘገቡ ኮርሶች የሉም።";
  }

  const listText = courses.length
    ? courses.map((c) => `• ${c.code}: ${c.title} (${c.credit_hours} Cr.Hr)`).join("\n")
    : "ምንም ኮርስ አልተገኘም።";

  return `የሚሰጡ ኮርሶች፦\n${listText}${regText}\n\nኦፊሴላዊ ድረ-ገጽ፦ ${INU_WEBSITE}`;
}

async function processIncomingMessage(pool, defaultPassword, token, message) {
  const chatId = message?.chat?.id;
  const text = String(message?.text || "").trim();
  if (!chatId || !text) return;

  if (text.startsWith("/start") || text.startsWith("/help")) {
    await sendMessage(
      token,
      chatId,
      "እንኳን ወደ Injibara University Portal Telegram Bot በደህና መጡ!\n" +
        `ኦፊሴላዊ ድረ-ገጽ፦ ${INU_WEBSITE}\n\n` +
        "ትዕዛዞች፦\n" +
        "• /login <Student_ID> <Password> — ከአካውንትዎ ጋር ለመገናኘት\n" +
        "• /results — የተለቀቁ ውጤቶችን ለማየት\n" +
        "• /courses — ኮርሶችን እና የምዝገባ ሁኔታን ለማየት\n" +
        "• /website — የዩኒቨርሲቲውን ሊንክ ለማግኘት\n" +
        "• /logout — ከአካውንት ለመውጣት\n\n" +
        "ወይም ማንኛውንም የካምፓስ ጥያቄ (በሮች፣ ካፊ፣ ክሊኒክ፣ ላይብረሪ፣ ዶርም፣ ATM፣ ኮርስ፣ ውጤት) በቀጥታ ይጻፉ!"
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
    const parts = text.split(/\s+/).slice(1);
    const reply = await handleLoginCommand(pool, defaultPassword, chatId, parts);
    await sendMessage(token, chatId, reply);
    return;
  }

  if (text.startsWith("/logout")) {
    linkedStudents.delete(String(chatId));
    await sendMessage(token, chatId, "ከአካውንትዎ ወጥተዋል።");
    return;
  }

  if (text.startsWith("/results")) {
    const reply = await handleResultsCommand(pool, chatId);
    await sendMessage(token, chatId, reply);
    return;
  }

  if (text.startsWith("/courses")) {
    const reply = await handleCoursesCommand(pool, chatId);
    await sendMessage(token, chatId, reply);
    return;
  }

  const student = linkedStudents.get(String(chatId)) || null;
  const aiReply = await answerCampusQuery({
    pool,
    prompt: text,
    student,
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