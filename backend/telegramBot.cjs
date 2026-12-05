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
  const q = String(text || "").trim();
  if (!q) return false;
  // Reject clearly off-topic entertainment/coding trivia if needed, while allowing all INU & study queries
  const blocked = /(football transfer|premier league|world cup|movie|tiktok|capcut)/i;
  return !blocked.test(q);
}


const REGISTRAR_BASE_URL = process.env.INU_REGISTRAR_URL || "http://172.16.2.3";
const pendingGradeSessions = new Map(); // chatId -> { step: "await_user" | "await_pass", username?: string, expiresAt: number }

function setPendingGrade(chatId, data) {
  pendingGradeSessions.set(String(chatId), { ...data, expiresAt: Date.now() + 3 * 60 * 1000 });
}

function getPendingGrade(chatId) {
  const key = String(chatId);
  const item = pendingGradeSessions.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    pendingGradeSessions.delete(key);
    return null;
  }
  return item;
}

function clearPendingGrade(chatId) {
  pendingGradeSessions.delete(String(chatId));
}

function extractCookies(res) {
  if (typeof res.headers.getSetCookie === "function") {
    return res.headers.getSetCookie().map((c) => c.split(";")[0]).filter(Boolean);
  }
  const raw = res.headers.get("set-cookie");
  if (!raw) return [];
  return raw.split(/,(?=[^ ;]+=[^ ;]+)/).map((c) => c.split(";")[0]).filter(Boolean);
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(tr|p|div|li|h[1-6]|br)>/gi, "\n")
    .replace(/<\/(td|th)>/gi, " | ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

async function fetchRegistrarGradeFrom172(username, password) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const landingRes = await fetch(REGISTRAR_BASE_URL, {
      method: "GET",
      redirect: "manual",
      signal: controller.signal,
    });
    let cookies = extractCookies(landingRes);
    let targetUrl = REGISTRAR_BASE_URL;
    const loc = landingRes.headers.get("location");
    if (loc) {
      targetUrl = new URL(loc, REGISTRAR_BASE_URL).toString();
    }

    const pageRes = await fetch(targetUrl, {
      method: "GET",
      headers: cookies.length ? { Cookie: cookies.join("; ") } : {},
      redirect: "follow",
      signal: controller.signal,
    });
    cookies = [...new Set([...cookies, ...extractCookies(pageRes)])];
    const loginHtml = await pageRes.text();

    // Extract hidden form inputs if any (e.g. CSRF / __VIEWSTATE)
    const params = new URLSearchParams();
    const inputRegex = /<input[^>]*name=["']([^"']+)["'][^>]*value=["']([^"']*)["'][^>]*>/gi;
    let m;
    while ((m = inputRegex.exec(loginHtml)) !== null) {
      params.set(m[1], m[2]);
    }

    // Common Registrar login field names
    const userFields = ["username", "user", "student_id", "id", "login", "txtUsername", "UserName"];
    const passFields = ["password", "pass", "pwd", "txtPassword", "Password"];
    let matchedUser = false;
    let matchedPass = false;
    for (const f of userFields) {
      if (new RegExp(`name=["']${f}["']`, "i").test(loginHtml)) {
        params.set(f, username);
        matchedUser = true;
      }
    }
    for (const f of passFields) {
      if (new RegExp(`name=["']${f}["']`, "i").test(loginHtml)) {
        params.set(f, password);
        matchedPass = true;
      }
    }
    if (!matchedUser) params.set("username", username);
    if (!matchedPass) params.set("password", password);

    const formActionMatch = loginHtml.match(/<form[^>]*action=["']([^"']*)["'][^>]*>/i);
    const postUrl = formActionMatch && formActionMatch[1]
      ? new URL(formActionMatch[1], pageRes.url || targetUrl).toString()
      : (pageRes.url || targetUrl);

    const authRes = await fetch(postUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        ...(cookies.length ? { Cookie: cookies.join("; ") } : {}),
      },
      body: params.toString(),
      redirect: "follow",
      signal: controller.signal,
    });
    cookies = [...new Set([...cookies, ...extractCookies(authRes)])];
    const afterHtml = await authRes.text();

    // Detect if still on login page or invalid credentials
    const stillLogin = /login|sign in|password/i.test(afterHtml) && !/grade|gpa|cgpa|course|semester|transcript|???/i.test(afterHtml);
    if (stillLogin) {
      return {
        ok: false,
        reason: "INVALID_CREDENTIALS",
      };
    }

    // Try common grade/result endpoints on 172.16.2.3 if main post page doesn't show grade table yet
    let combinedText = stripHtml(afterHtml);
    const candidatePaths = ["/grades", "/grade", "/result", "/results", "/semester", "/transcript", "/student/grades", "/student/results"];
    if (!/(A\+|A-|A|B\+|B-|B|C\+|C-|C|D|F|GPA|CGPA|???)/i.test(combinedText)) {
      for (const sub of candidatePaths) {
        try {
          const subUrl = new URL(sub, REGISTRAR_BASE_URL).toString();
          const subRes = await fetch(subUrl, {
            method: "GET",
            headers: cookies.length ? { Cookie: cookies.join("; ") } : {},
            redirect: "follow",
            signal: controller.signal,
          });
          if (subRes.ok) {
            const subTxt = stripHtml(await subRes.text());
            if (/(A\+|A-|A|B\+|B-|B|C\+|C-|C|D|F|GPA|CGPA|???)/i.test(subTxt)) {
              combinedText = subTxt;
              break;
            }
          }
        } catch (_) {}
      }
    }

    const lines = combinedText
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 1)
      .slice(0, 45);

    return {
      ok: true,
      summary: lines.join("\n") || "????? ??? ?? ?????? ?? ???? ??? ???????",
    };
  } catch (err) {
    return {
      ok: false,
      reason: "NETWORK_UNREACHABLE",
      error: err && err.message ? err.message : "Connection failed",
    };
  } finally {
    clearTimeout(timer);
  }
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

  const pending = getPendingGrade(chatId);
  if (text === "/cancel") {
    clearPendingGrade(chatId);
    await sendMessage(token, chatId, "???? ??? ?????? ?????? ?? /grade ??? ????? ???? ?????");
    return;
  }

  if (pending) {
    if (pending.step === "await_user") {
      const regUser = text.trim();
      if (!regUser) {
        await sendMessage(token, chatId, "???? ??????? ?Registrar Username ???? (???? INU1600702)?");
        return;
      }
      setPendingGrade(chatId, { step: "await_pass", username: regUser });
      await sendMessage(
        token,
        chatId,
        "??? ?Registrar Password ???? (?????? ??? password ??????? ???? ??? ?? ??? ?? ????? ????? /cancel ???)?"
      );
      return;
    }

    if (pending.step === "await_pass") {
      const regUser = pending.username;
      const regPass = text.trim();
      clearPendingGrade(chatId);
      await sendMessage(token, chatId, "? http://172.16.2.3 (INU Registrar) ????? ?????? ????? ?????? ?? ??...");
      const result = await fetchRegistrarGradeFrom172(regUser, regPass);
      if (result.ok) {
        await sendMessage(
          token,
          chatId,
          `?? ?????? ??? (${regUser}) ? 172.16.2.3:\n\n${result.summary.slice(0, 3200)}`
        );
      } else if (result.reason === "INVALID_CREDENTIALS") {
        await sendMessage(
          token,
          chatId,
          "?? ? http://172.16.2.3 ???? ??????? ???? ?Registrar Username ?? Password ???? ?????? ?????? /grade ???? ????? ?????"
        );
      } else {
        await sendMessage(
          token,
          chatId,
          "?? ? http://172.16.2.3 (INU Student Link) ?? ????? ??????? ?? ???? ?Injibara University ???? ???? ??? (Campus LAN/VPN) ??? ?? ???? ???? botu ?????? ???? ?? 172.16.2.3 ???? ???? ??????"
        );
      }
      return;
    }
  }

  if (text.startsWith("/grade") || /?????? ???|??? ???|semester grade|my grade/i.test(text)) {
    const parts = text.trim().split(/\s+/);
    if (parts.length >= 3 && parts[0] === "/grade") {
      const regUser = parts[1];
      const regPass = parts.slice(2).join(" ");
      await sendMessage(token, chatId, "? http://172.16.2.3 ????? ????? ?????? ?? ??...");
      const result = await fetchRegistrarGradeFrom172(regUser, regPass);
      if (result.ok) {
        await sendMessage(token, chatId, `?? ?????? ??? (${regUser}):\n\n${result.summary.slice(0, 3200)}`);
      } else {
        await sendMessage(
          token,
          chatId,
          result.reason === "INVALID_CREDENTIALS"
            ? "?? ?Registrar Username ??? Password ????? ???"
            : "?? http://172.16.2.3 ?????? (????? ???? ???/VPN ???????)?"
        );
      }
      return;
    }
    setPendingGrade(chatId, { step: "await_user" });
    await sendMessage(
      token,
      chatId,
      "?? ?????? ????? ? http://172.16.2.3 (INU Registrar) ????? ???? ?Registrar Username ???? (????? /cancel):"
    );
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