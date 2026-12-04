import "dotenv/config";
import TelegramBot from "node-telegram-bot-api";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_BASE = String(process.env.API_BASE_URL || "https://ethio-uni-hub.onrender.com/api").replace(/\/+$/, "");

if (!BOT_TOKEN) {
  console.error("TELEGRAM_BOT_TOKEN is missing in .env");
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });
const sessions = new Map();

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

function getSession(chatId) {
  if (!sessions.has(chatId)) {
    sessions.set(chatId, { step: "IDLE", studentId: null, token: null, student: null });
  }
  return sessions.get(chatId);
}

async function loginStudentOnlyIdAndPassword(studentId, password) {
  const cleanId = String(studentId || "").trim().toUpperCase();
  const cleanPass = String(password || "").trim();

  const res = await fetch(`${API_BASE}/students/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      institution_student_id: cleanId,
      password: cleanPass,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || "???? ID ??? Password ???? ??????");
  }

  return {
    token: data.token || "",
    student: data.student || data.user || { institution_student_id: cleanId },
  };
}

async function fetchCourseAssessmentByCode(courseCode, session) {
  const code = String(courseCode || "").trim().toUpperCase();
  const headers = {
    "Content-Type": "application/json",
    ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}),
  };

  const urls = [
    `${API_BASE}/assessments/course/${encodeURIComponent(code)}?studentId=${encodeURIComponent(session.studentId || "")}`,
    `${API_BASE}/students/${encodeURIComponent(session.studentId || "")}/assessments?courseCode=${encodeURIComponent(code)}`,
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
            courseTitle: item.course_title || item.title || "?????? ???",
            teacherName: item.teacher_name || item.instructor_name || "???? ????",
            midExam: item.mid_exam ?? "?",
            finalExam: item.final_exam ?? "?",
            assignment: item.assignment ?? "?",
            total: item.total ?? "?",
          };
        }
      }
    } catch {}
  }

  return {
    courseCode: code,
    courseTitle: "?????? ???",
    teacherName: "???? ????",
    midExam: "?",
    finalExam: "?",
    assignment: "?",
    total: "?",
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
    "???? ?? Injibara University (Ethio Uni Hub) Telegram Bot ???? ??!\n\n????? **Student ID** ?? ???? (?? ?? ???????)?\n???? `INU1600723`",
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
        `???? ??? ?????! (ID: *${s.studentId}*)\n??? ??? **Main Menu** ??????? ?????`,
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
    } catch (err) {
      await bot.sendMessage(chatId, `???? ??????? ${err.message}`);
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
    await bot.sendMessage(chatId, `ID *${s.studentId}* ??????? ??? **Password** ?????`, {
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
        `???? ??? ??! (ID: *${s.studentId}*)\n**Main Menu**?`,
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
    } catch (err) {
      s.step = "WAIT_ID";
      await bot.sendMessage(
        chatId,
        `????? ${err.message}\n???? **Student ID** ????? ?????`,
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
        `?? *Course Code:* \`${result.courseCode}\``,
        `*Course:* ${result.courseTitle}`,
        `*Instructor:* ${result.teacherName}`,
        `????????????????????`,
        `? *Mid Exam:* ${result.midExam}`,
        `? *Final Exam:* ${result.finalExam}`,
        `? *Assignment:* ${result.assignment}`,
        `? *Total:* ${result.total}`,
      ].join("\n"),
      { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
    );
    return;
  }

  switch (text) {
    case "Home":
      await bot.sendMessage(
        chatId,
        "?? *Home ? Injibara University*\nExplore Your Creative Potentials! (????? ????!)\n???? ??? ???? *My Course* ????",
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
      break;

    case "My Course":
      s.step = "WAIT_COURSE_CODE";
      await bot.sendMessage(
        chatId,
        "?? *My Course*\n???? ?????? **Course Code** ???? (???? `CS201`) ?*Mid Exam*? *Final* ?? *Assignment* ????? ?????",
        { parse_mode: "Markdown" }
      );
      break;

    case "My Status":
      await bot.sendMessage(chatId, `?? *My Status*\nStudent ID: *${s.studentId}*\nStatus: Active`, {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "My Grade":
      await bot.sendMessage(
        chatId,
        `?? *My Grade*\nStudent ID: *${s.studentId}*\n???? Mid/Final/Assignment ?Course Code ???? *My Course* ????`,
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
      break;

    case "My Dormitory":
      await bot.sendMessage(chatId, `??? *My Dormitory*\nStudent ID: *${s.studentId}*`, {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "Graduated Students":
      await bot.sendMessage(chatId, "?? *Graduated Students* ? Registrar Records", {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "Selection Result Smry":
      await bot.sendMessage(chatId, "?? *Selection Result Smry*", {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "Priority Summary":
      await bot.sendMessage(chatId, "? *Priority Summary*", {
        parse_mode: "Markdown",
        ...MAIN_MENU_KEYBOARD,
      });
      break;

    case "INU Web Site":
      await bot.sendMessage(
        chatId,
        "?? *INU Web Site*\nhttps://www.inu.edu.et\nhttps://ethio-uni-hub.onrender.com",
        { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
      );
      break;

    case "Logout":
      await bot.sendMessage(chatId, "????? ?????? ????? ????? /start ????", {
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
            `?? *Course Code:* \`${result.courseCode}\``,
            `? *Mid Exam:* ${result.midExam}`,
            `? *Final Exam:* ${result.finalExam}`,
            `? *Assignment:* ${result.assignment}`,
          ].join("\n"),
          { parse_mode: "Markdown", ...MAIN_MENU_KEYBOARD }
        );
      } else {
        await bot.sendMessage(chatId, "?**Main Menu** ???? ??? **My Course** ????", {
          parse_mode: "Markdown",
          ...MAIN_MENU_KEYBOARD,
        });
      }
    }
  }
});
