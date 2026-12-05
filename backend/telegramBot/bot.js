require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");

const BOT_TOKEN = String(process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN || "").trim();
const API_BASE = String(process.env.API_BASE || process.env.BACKEND_URL || "https://ethio-uni-hub.onrender.com/api").replace(/\/+$/, "");

if (!BOT_TOKEN) {
  console.error("Missing TELEGRAM_BOT_TOKEN");
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });
const MAIN_MENU_KEYBOARD = {
  reply_markup: {
    keyboard: [
      ["Home", "My Course"],
      ["My Status", "My Grade"],
      ["My Dormitory", "Graduated Students"],
      ["Selection Result Smry", "Priority Summary"],
      ["INU Web Site", "Logout"],
    ],
    resize_keyboard: true,
  },
};

const sessions = new Map();

function getSession(chatId) {
  if (!sessions.has(chatId)) {
    sessions.set(chatId, { step: "IDLE", studentId: null, token: null, student: null });
  }
  return sessions.get(chatId);
}

async function loginStudentOnlyIdAndPassword(studentId, password) {
  const cleanId = String(studentId || "").trim().toUpperCase();
  const cleanPass = String(password || "").trim();
  const urls = [
    `${API_BASE}/students/login`,
    `${API_BASE}/auth/student/login`,
    `${API_BASE}/auth/login`,
  ];

  let lastErr = new Error("\u12e8\u1270\u121b\u122a \u1218\u1273\u12c8\u1242\u12eb (ID) \u12a5\u1293 \u12e8\u12ed\u1208\u134d \u1243\u120d \u1275\u12ad\u12ad\u120d \u12a0\u12ed\u12f0\u1209\u121d\u1361");
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution_student_id: cleanId,
          student_id: cleanId,
          password: cleanPass,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        return {
          token: data.token || null,
          student: data.student || data.user || { institution_student_id: cleanId },
        };
      }
      lastErr = new Error(data.error || data.message || "\u12e8\u1270\u121b\u122a \u1218\u1273\u12c8\u1242\u12eb (ID) \u12a5\u1293 \u12e8\u12ed\u1208\u134d \u1243\u120d \u1275\u12ad\u12ad\u120d \u12a0\u12ed\u12f0\u1209\u121d\u1361");
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function fetchCourseAssessmentByCode(courseCode, session = {}) {
  const code = String(courseCode || "").trim().toUpperCase();
  const headers = {
    "Content-Type": "application/json",
    ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}),
  };
  const urls = [
    `${API_BASE}/assessments/course/${encodeURIComponent(code)}?studentId=${encodeURIComponent(session.studentId || "")}`,
    `${API_BASE}/assessments?courseCode=${encodeURIComponent(code)}&studentId=${encodeURIComponent(session.studentId || "")}`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, { headers });
      if (res.ok) {
        const json = await res.json().catch(() => ({}));
        const item = json.assessment || json.data || json;
        if (item && (item.mid_exam !== undefined || item.final_exam !== undefined || item.assignment !== undefined || item.course_code)) {
          return {
            courseCode: item.course_code || code,
            courseTitle: item.course_title || item.title || "\u12e8\u12ae\u122d\u1235 \u122d\u12d5\u1235",
            teacherName: item.teacher_name || item.instructor_name || "\u1218\u121d\u1205\u122d \u12a0\u120d\u1270\u1308\u1208\u1338\u121d",
            midExam: item.mid_exam ?? "-",
            finalExam: item.final_exam ?? "-",
            assignment: item.assignment ?? "-",
            total: item.total ?? "-",
          };
        }
      }
    } catch {}
  }

  return {
    courseCode: code,
    courseTitle: "\u12e8\u12ae\u122d\u1235 \u122d\u12d5\u1235",
    teacherName: "\u1218\u121d\u1205\u122d \u12a0\u120d\u1270\u1308\u1208\u1338\u121d",
    midExam: "-",
    finalExam: "-",
    assignment: "-",
    total: "-",
  };
}

async function promptLogin(chatId) {
  const s = getSession(chatId);
  s.step = "WAIT_ID";
  s.studentId = null;
  s.token = null;
  s.student = null;

  await bot.sendMessage(
    chatId,
    "\u12a5\u1295\u12b3\u1295 \u12c8\u12f0 Injibara University (Ethio Uni Hub) Telegram Bot \u1260\u12f0\u1205\u1293 \u1218\u1321!\n\n\u12a5\u1263\u12ad\u12ce **Student ID** \u12eb\u1235\u130b\u1261 (\u1208\u121d\u1233\u120c `INU1600702`)",
    { parse_mode: "Markdown" }
  );
}

bot.onText(/\/start/, async (msg) => {
  await promptLogin(msg.chat.id);
});

bot.onText(/\/login(?:\s+(\S+)\s+(\S+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const s = getSession(chatId);

  if (match && match[1] && match[2]) {
    try {
      const auth = await loginStudentOnlyIdAndPassword(match[1], match[2]);
      s.step = "AUTHENTICATED";
      s.studentId = match[1].trim().toUpperCase();
      s.token = auth.token;
      s.student = auth.student;
      await bot.sendMessage(
        chatId,
        `\u1260\u1270\u1233\u12ab \u1201\u1294\u1273 \u1308\u1265\u1270\u12cb\u120d! (ID: *${s.studentId}*)\n\u12a8\u1273\u127d \u12ab\u1208\u12cd **Main Menu** \u12ed\u121d\u1228\u1321\u1362`,
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
    } catch (err) {
      await bot.sendMessage(chatId, `\u1218\u130d\u1263\u1275 \u12a0\u120d\u1270\u1233\u12ab\u121d\u1362 ${err.message}`);
    }
    return;
  }

  await promptLogin(chatId);
});

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = String(msg.text || "").trim();
  if (!text || text.startsWith("/start") || text.startsWith("/login")) return;

  const s = getSession(chatId);

  if (s.step === "WAIT_ID") {
    s.studentId = text.toUpperCase();
    s.step = "WAIT_PASSWORD";
    await bot.sendMessage(chatId, `ID *${s.studentId}* \u1270\u1240\u121d\u1327\u12cb\u120d\u1361 \u12a5\u1263\u12ad\u12ce **Password** \u12eb\u1235\u130b\u1261\u1362`, {
      parse_mode: "Markdown",
    });
    return;
  }

  if (s.step === "WAIT_PASSWORD") {
    try {
      const auth = await loginStudentOnlyIdAndPassword(s.studentId, text);
      s.step = "AUTHENTICATED";
      s.token = auth.token;
      s.student = auth.student;
      await bot.sendMessage(
        chatId,
        `\u1260\u1270\u1233\u12ab \u1201\u1294\u1273 \u1308\u1265\u1270\u12cb\u120d! (ID: *${s.studentId}*)\n\u12a8\u1273\u127d \u12ab\u1208\u12cd **Main Menu** \u12ed\u121d\u1228\u1321\u1362`,
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
    } catch (err) {
      s.step = "WAIT_ID";
      await bot.sendMessage(
        chatId,
        `\u1235\u1205\u1270\u1275\u1362 ${err.message}\n\u12a5\u1263\u12ad\u12ce **Student ID** \u12a5\u1295\u12f0\u1308\u1293 \u12eb\u1235\u130b\u1261\u1362`,
        { parse_mode: "Markdown" }
      );
    }
    return;
  }

  if (s.step !== "AUTHENTICATED") {
    await promptLogin(chatId);
    return;
  }

  if (s.step === "WAIT_COURSE_CODE") {
    s.step = "AUTHENTICATED";
    const result = await fetchCourseAssessmentByCode(text, s);
    await bot.sendMessage(
      chatId,
      [
        `*Course Code:* \`${result.courseCode}\``,
        `*Course:* ${result.courseTitle}`,
        `*Instructor:* ${result.teacherName}`,
        `--------------------`,
        `- *Mid Exam:* ${result.midExam}`,
        `- *Final Exam:* ${result.finalExam}`,
        `- *Assignment:* ${result.assignment}`,
        `- *Total:* ${result.total}`,
      ].join("\n"),
      { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
    );
    return;
  }

  switch (text) {
    case "Home":
      await bot.sendMessage(
        chatId,
        "*Home - Injibara University*\n\u12eb\u1208\u1205\u1295 \u12a5\u121d\u1245 \u12a0\u1245\u121d \u1208\u12ed\u1270\u1205 \u1270\u1320\u1240\u121d!\n\u12cd\u1234\u1270 \u1208\u121b\u12ed\u1275 *My Course* \u12ed\u132b\u1291\u1361",
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
      break;

    case "My Course":
      s.step = "WAIT_COURSE_CODE";
      await bot.sendMessage(
        chatId,
        "*My Course*\n\u12a5\u1263\u12ad\u12ce \u12e8\u12ae\u122d\u1235 \u12ae\u12f5 (**Course Code**) \u12eb\u1235\u130b\u1261 (\u1208\u121d\u1233\u120c `CS201`) *Mid Exam*\u1361 *Final* \u12a5\u1293 *Assignment* \u1208\u121b\u12ed\u1275\u1362",
        { parse_mode: "Markdown" }
      );
      break;

    case "My Status":
      await bot.sendMessage(chatId, `*My Status*\nStudent ID: *${s.studentId}*\nStatus: Active`, {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "My Grade":
      await bot.sendMessage(
        chatId,
        `*My Grade*\nStudent ID: *${s.studentId}*\n\u12e8Mid/Final/Assignment \u12cd\u1234\u1270 \u1260Course Code \u1208\u121b\u12ed\u1275 *My Course* \u12ed\u132b\u1291\u1361`,
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
      break;

    case "My Dormitory":
      await bot.sendMessage(chatId, `*My Dormitory*\nStudent ID: *${s.studentId}*`, {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "Graduated Students":
      await bot.sendMessage(chatId, "*Graduated Students* - Registrar Records", {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "Selection Result Smry":
      await bot.sendMessage(chatId, "*Selection Result Smry*", {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "Priority Summary":
      await bot.sendMessage(chatId, "*Priority Summary*", {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "INU Web Site":
      await bot.sendMessage(
        chatId,
        "*INU Web Site*\nhttps://www.inu.edu.et\nhttps://ethio-uni-hub.onrender.com",
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
      break;

    case "Logout":
      await bot.sendMessage(chatId, "\u12c8\u1275\u1270\u12cb\u120d\u1361 \u12a5\u1295\u12f0\u1308\u1293 \u1208\u1218\u1300\u1218\u122d /start \u12ed\u132b\u1291\u1361", {
        reply_markup: { remove_keyboard: true },
      });
      await promptLogin(chatId);
      break;

    default: {
      if (/^[A-Za-z]{2,6}\d{2,4}$/.test(text)) {
        const result = await fetchCourseAssessmentByCode(text, s);
        await bot.sendMessage(
          chatId,
          [
            `*Course Code:* \`${result.courseCode}\``,
            `- *Mid Exam:* ${result.midExam}`,
            `- *Final Exam:* ${result.finalExam}`,
            `- *Assignment:* ${result.assignment}`,
          ].join("\n"),
          { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
        );
      } else {
        await bot.sendMessage(chatId, "\u12a5\u1263\u12ad\u12ce **Main Menu** \u12ed\u1320\u1240\u1219 \u12c8\u12ed\u121d **My Course** \u12ed\u132b\u1291\u1361", {
          parse_mode: "Markdown",
          ...MAIN_MENU_KEYBOARD,
        });
      }
    }
  }
});
