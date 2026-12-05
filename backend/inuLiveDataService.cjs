
const fs = require("fs");
const path = require("path");

const cheerio = (() => {
  try {
    return require("cheerio");
  } catch {
    return null;
  }
})();

const campusService = (() => {
  try {
    return require("./campusAssistantService.cjs");
  } catch {
    return null;
  }
})();

const INU_CAMPUS_MASTER_KB = [
  "=== INU (INJIBARA UNIVERSITY) OFFICIAL CAMPUS MASTER GUIDE ===",
  "1. GATES & ENTRY/EXIT HOURS:",
  "   - Total Main Gates: 4 main gates (Note: Lodge Gate / ?? ?? is restricted and not for regular students).",
  "   - Regular Student Entry/Exit Hours: 12:00 morning (6:00 AM) to 12:00 evening (6:00 PM) local Ethiopian time.",
  "2. DORMITORIES & LAUNDRY FACILITIES:",
  "   - Dormitories: 8 Male Dormitory buildings and 5 Female Dormitory buildings.",
  "   - Laundry Buildings (???? ????): 4 laundry facilities total (2 for Female students, 2 for Male students).",
  "     * One male laundry is located inside the Male Dormitory area, slightly above Building 208 between Building 205 and Building 203.",
  "     * Two laundries are located right next to the shoe-shine stand (????) between the Female and Male Dormitories.",
  "3. STUDENT LOUNGES & CAFETERIAS:",
  "   - Student Lounges (???? ????): 2 regular student lounges:",
  "     * Tedy Lounge (?? ????): Located in the center of Male Dormitory Buildings 201, 203, and 2010.",
  "     * 2nd Lounge: Located in front of the hall under construction, between the Classrooms and the Student Clinic (small breakfast houses / ???? ??? ??? are also nearby).",
  "   - Cafeterias (??): 2 student cafeterias located North in front of the main roundabout (???? ????? ?? ??? ???? ????).",
  "   - Cafeteria Meal Hours (Ethiopian Local Time):",
  "     * Breakfast (???): 1:00 - 2:30",
  "     * Lunch (??): 5:30 - 7:30",
  "     * Dinner (???): 10:30 - 12:30",
  "4. STUDENT CLINIC, SHOP & BEAUTY SALONS:",
  "   - Student Clinic Location: Located South of the Library (?????? ??????).",
  "   - 1st Floor of the Clinic Building: Houses a convenience shop (??), Women's Beauty Salon (???? ???? ???), and Men's Barber/Beauty Salon (????? ???? ???).",
  "   - Clinic Service Hours: Regular hours 2:00 - 6:00 and 8:00 - 11:00; Emergency services open 24 hours.",
  "5. LIBRARY & DEPARTMENT LABORATORIES:",
  "   - Library Location: North of the Student Clinic (????? ?????? ????). Includes a Masters reading room and a Computer room.",
  "   - Library Opening Hours: 2:00 morning (8:00 AM) until 10:00 dawn (4:00 AM) ? 20 hours daily.",
  "   - Department Labs: Most departments have their own dedicated laboratories, open for student use more than 18 hours a day.",
  "6. CLASSROOMS, ADMINISTRATION, LECTURER OFFICES & PARKING:",
  "   - Classrooms: 4 main classroom blocks located Northeast behind the Administration building (??????? ??? ??? ?????-??? ????).",
  "   - Main Administration Building: Located East next to the hall under construction; 4th floor contains a medium-sized meeting hall (????? ?????? ????).",
  "   - Lecturer Offices & Parking: Next to the Administration building toward the Kidanemihret exit (??????? ???), there are 2 buildings housing lecturers' offices, a parking area, and a car wash slightly uphill.",
  "7. ATM, ICT BUILDING, REGISTRAR & SHOE-SHINE (????):",
  "   - ATM Service: 1 ATM located on the ground floor of the ICT Building, directly in front of the Library and East of the Registrar building.",
  "   - Shoe-Shine (????): Located between the Female and Male Dormitories, right beside the two laundry facilities.",
  "8. ACADEMICS, EXAMS, GRADES, REGISTRATION, PAYMENTS & CALENDAR:",
  "   - Programs & Courses, Academic Calendar, Registration & Payment info are available via the Registrar Office (West of ICT Building) and https://www.inu.edu.et.",
  "   - Personal Grades & Registrar Data: Accessible via 'My Grade' / /grade (http://172.16.2.3/My-Grade) using INU Registrar credentials.",
  "   - Instructor-Published Mid, Assignment & Final Results + Practice Quizzes: Students can check Mid, Assignment, and Final scores by providing their Student ID and Course Code (e.g., 'INU1600702 CS302') or take practice quizzes via /quiz."
].join("\n");

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function getDataCenterBaseUrl() {
  const custom = String(process.env.INU_DATACENTER_BASE_URL || "").trim();
  if (custom) return custom.replace(/\/+$/, "");
  const gradeUrl = String(process.env.INU_GRADE_ENDPOINT_URL || "http://172.16.2.3/My-Grade").trim();
  try {
    const parsed = new URL(gradeUrl);
    return parsed.protocol + "//" + parsed.host;
  } catch {
    return "http://172.16.2.3";
  }
}

async function ensureAssessmentTables(pool) {
  if (!pool || typeof pool.query !== "function") return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS inu_course_assessments (
        id SERIAL PRIMARY KEY,
        student_id VARCHAR(64) NOT NULL,
        student_name VARCHAR(160) DEFAULT '',
        course_code VARCHAR(64) NOT NULL,
        course_title VARCHAR(180) DEFAULT '',
        mid_score VARCHAR(32) DEFAULT 'Pending',
        assignment_score VARCHAR(32) DEFAULT 'Pending',
        final_score VARCHAR(32) DEFAULT 'Pending',
        total_score VARCHAR(32) DEFAULT 'Pending',
        letter_grade VARCHAR(16) DEFAULT '-',
        instructor_name VARCHAR(120) DEFAULT '',
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE (student_id, course_code)
      )
    `);
  } catch {}
}

function extractStudentIdAndCourseCode(text) {
  const raw = String(text || "").trim();
  const idMatch = raw.match(/\b(?:INU)?\d{6,9}\b/i);
  const codeMatch = raw.match(/\b[A-Za-z]{2,5}[-\s]?\d{3,4}\b/);
  if (!idMatch || !codeMatch) return null;
  const studentId = idMatch[0].toUpperCase().startsWith("INU")
    ? idMatch[0].toUpperCase()
    : "INU" + idMatch[0];
  const courseCode = codeMatch[0].replace(/[-\s]+/g, "").toUpperCase();
  return { studentId, courseCode, rawId: idMatch[0].toUpperCase() };
}

async function lookupStudentCourseAssessment(pool, parsed) {
  if (!parsed) return null;
  if (!pool || typeof pool.query !== "function") {
    return [
      "INU Course Assessment Lookup (" + parsed.studentId + " | " + parsed.courseCode + ")",
      "- Database connection is not active on this instance yet.",
      "- Once instructors publish Mid, Assignment, and Final scores via /api/assessments/publish, your scores appear here automatically.",
    ].join("\n");
  }

  await ensureAssessmentTables(pool);
  try {
    const res = await pool.query(
      `SELECT * FROM inu_course_assessments
       WHERE (UPPER(student_id) = $1 OR UPPER(student_id) = $2)
         AND REPLACE(UPPER(course_code), ' ', '') = $3
       LIMIT 1`,
      [parsed.studentId, parsed.rawId, parsed.courseCode]
    );
    if (!res.rows || res.rows.length === 0) {
      return [
        "INU Assessment Result (" + parsed.studentId + " ? " + parsed.courseCode + ")",
        "- No published Mid, Assignment, or Final score found yet for this Student ID and Course Code.",
        "- Please verify your Student ID & Course Code or check with your course instructor.",
      ].join("\n");
    }
    const r = res.rows[0];
    return [
      "INU Student Course Assessment Result",
      "- Student ID: " + r.student_id + (r.student_name ? " (" + r.student_name + ")" : ""),
      "- Course: " + r.course_code + (r.course_title ? " - " + r.course_title : ""),
      "- Mid Exam: " + (r.mid_score || "Pending"),
      "- Assignment: " + (r.assignment_score || "Pending"),
      "- Final Exam: " + (r.final_score || "Pending"),
      "- Total / Grade: " + (r.total_score || "Pending") + " (" + (r.letter_grade || "-") + ")",
      r.instructor_name ? "- Instructor: " + r.instructor_name : "",
    ]
      .filter(Boolean)
      .join("\n");
  } catch (err) {
    return "Assessment lookup error: " + (err && err.message ? err.message : "unknown error");
  }
}

function getPracticeQuizResponse(queryText) {
  const lower = String(queryText || "").toLowerCase();
  const isQuiz = ["quiz", "practice", "exam test", "test me"].some((k) => lower.includes(k));
  if (!isQuiz) return null;
  return [
    "INU Quick Practice Quiz (IT / General Academic):",
    "Q1. Which protocol guarantees reliable, ordered delivery of packets over the Internet?",
    "   A) UDP   B) TCP   C) ICMP   D) ARP",
    "Q2. In SQL, which command is used to retrieve records from a database table?",
    "   A) INSERT   B) UPDATE   C) SELECT   D) DROP",
    "Q3. What is the main purpose of an Operating System kernel?",
    "   A) Manage hardware resources & processes   B) Design web pages   C) Compile HTML   D) Edit videos",
    "Answers: 1-B (TCP), 2-C (SELECT), 3-A (Manage hardware resources & processes).",
    "Tip: Send a topic like 'quiz database', 'quiz networking', or 'quiz java' for more questions!",
  ].join("\n");
}

async function fetchInuWebsiteSnapshot() {
  const targetUrls = [
    "https://www.inu.edu.et/",
    "https://www.inu.edu.et/news",
    "https://www.inu.edu.et/announcements",
  ];
  const collected = [];

  for (const url of targetUrls) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; EthioUniHubBot/1.0; +https://www.inu.edu.et)",
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      const html = await res.text();
      let snippet = "";

      if (cheerio) {
        const $ = cheerio.load(html);
        const title = $("title").first().text().trim();
        const items = [];
        $("h1, h2, h3, article, .news-item, .views-row, li a").each((_, el) => {
          const t = $(el).text().replace(/\s+/g, " ").trim();
          if (t.length >= 15 && t.length <= 180 && !items.includes(t)) {
            items.push(t);
          }
        });
        snippet = [title ? "Page: " + title : "", ...items.slice(0, 8)].filter(Boolean).join(" | ");
      } else {
        snippet = stripHtml(html).slice(0, 900);
      }

      if (snippet) {
        collected.push("[" + url + "] " + snippet.slice(0, 750));
      }
      if (collected.length >= 2) break;
    } catch {}
  }

  return collected.join("\n");
}

async function queryGoogleAndInuLive(queryText, nowEat, pool = null) {
  const q = String(queryText || "").trim();

  // 1. Check if student entered Student ID + Course Code for Mid/Assignment/Final score
  const parsedAssessment = extractStudentIdAndCourseCode(q);
  if (parsedAssessment) {
    const scoreReport = await lookupStudentCourseAssessment(pool, parsedAssessment);
    if (scoreReport) {
      return scoreReport + "\n\nDate & Time (EAT): " + nowEat;
    }
  }

  // 2. Check if student requested a practice quiz
  const quizText = getPracticeQuizResponse(q);
  if (quizText) {
    return quizText + "\n\nDate & Time (EAT): " + nowEat;
  }

  // 3. Query Web AI Chatbot service if available
  let webChatbotAnswer = "";
  if (campusService && typeof campusService.answerCampusQuery === "function") {
    try {
      const raw = await campusService.answerCampusQuery(q, pool);
      const text =
        typeof raw === "object" && raw !== null
          ? raw.reply || raw.answer || raw.text || raw.message || ""
          : String(raw || "");
      const cleaned = text.trim();
      if (
        cleaned &&
        cleaned !== "[object Promise]" &&
        !/^welcome!\s*ask any question about injibara university/i.test(cleaned)
      ) {
        webChatbotAnswer = cleaned;
      }
    } catch {}
  }

  // 4. Use Gemini with full INU Campus Master KB + Live INU Website + Google Search
  const websiteContext = await fetchInuWebsiteSnapshot();
  const geminiKey = String(process.env.GEMINI_API_KEY || "").trim();

  if (geminiKey) {
    try {
      const model = String(process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
      const prompt = [
        "You are the official AI Assistant for Injibara University (INU) and Ethio Uni Hub (serving both the Web AI Chatbot and Telegram Bot).",
        "CRITICAL RULES:",
        "1. Always answer in the exact same language as the user's question (Amharic if asked in Amharic, English if asked in English).",
        "2. Gracefully understand Amharic and English spelling variations/typos (e.g., '?????' = '?????', '????/????' = '?????/library', 'registral' = 'registrar', 'librar' = 'library', 'whre' = 'where').",
        "3. For ANY question about INU campus gates, entry/exit hours, dormitories, laundry buildings, lounges (Tedy Lounge & 2nd Lounge), cafeterias and meal hours, student clinic & 24h emergency, men's & women's beauty salons & shop on clinic 1st floor, library & hours, department labs (>18h), classrooms, administration building, lecturer offices, parking, car wash, ATM at ICT building, or shoe-shine (????), answer DIRECTLY and ACCURATELY using the INU OFFICIAL CAMPUS MASTER GUIDE below.",
        "4. For questions outside the campus master guide (general knowledge, world news, latest INU announcements, academic programs, calendar), use the INU Website Live Snapshot and Google Search to give an accurate, helpful answer.",
        "5. Never say '????? ??? ?? ??' or '??? ??????'.",
        "Current Date & Time (EAT): " + nowEat,
        INU_CAMPUS_MASTER_KB,
        webChatbotAnswer ? "Additional Local System Context:\n" + webChatbotAnswer : "",
        websiteContext ? "INU Website Live Snapshot (https://www.inu.edu.et):\n" + websiteContext : "",
        "Student Question: " + q,
      ]
        .filter(Boolean)
        .join("\n\n");

      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
          encodeURIComponent(model) +
          ":generateContent?key=" +
          encodeURIComponent(geminiKey),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
          }),
          signal: AbortSignal.timeout(18000),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("")
            .trim() || "";
        if (text) {
          return text + "\n\nDate & Time (EAT): " + nowEat;
        }
      }
    } catch {}
  }

  // 5. Fallback if GEMINI_API_KEY is temporarily unreachable
  if (webChatbotAnswer) {
    return webChatbotAnswer + "\n\nDate & Time (EAT): " + nowEat;
  }

  return [
    INU_CAMPUS_MASTER_KB,
    websiteContext ? "\nLive INU Website Info:\n" + websiteContext : "",
    "\nDate & Time (EAT): " + nowEat,
  ]
    .filter(Boolean)
    .join("\n");
}

function collectLinesMatching(lines, keywords) {
  const out = [];
  for (const line of lines) {
    const low = line.toLowerCase();
    if (keywords.some((k) => low.includes(k))) {
      out.push(line.slice(0, 140));
    }
  }
  return [...new Set(out)];
}

function parseTablesAndRecords(html, studentId) {
  const text = stripHtml(html);
  const rows = [];
  const lines = text.split(/(?<=[.!?])\s+|\s{2,}/).map((s) => s.trim()).filter(Boolean);

  if (cheerio) {
    const $ = cheerio.load(html);
    $("table tr").each((_, tr) => {
      const cells = $(tr)
        .find("th, td")
        .map((__, cell) => $(cell).text().replace(/\s+/g, " ").trim())
        .get()
        .filter(Boolean);
      if (cells.length >= 2) {
        rows.push(cells.join(" | "));
      }
    });
  }

  return {
    studentId,
    personalSummary: collectLinesMatching(lines, ["student name", "full name", "student id", "college", "department", "program", "year", "section", "cgpa", "sgpa"]).slice(0, 8),
    registrationSummary: collectLinesMatching(lines, ["registration date", "registered on", "registration", "academic year", "semester"]).slice(0, 6),
    midtermSummary: collectLinesMatching(lines, ["midterm", "mid-term", "mid term"]).slice(0, 6),
    finalSummary: collectLinesMatching(lines, ["final exam", "final schedule", "final"]).slice(0, 6),
    tableRows: rows.slice(0, 25),
    rawExcerpt: text.slice(0, 1200),
  };
}

async function fetchInuDataCenterRecords({ username, password, nowEat }) {
  const baseUrl = getDataCenterBaseUrl();
  const gradeUrl = String(process.env.INU_GRADE_ENDPOINT_URL || baseUrl + "/My-Grade").trim();
  const uniqueUrls = [
    ...new Set([
      gradeUrl,
      baseUrl + "/My-Grade",
      baseUrl + "/Registration",
      baseUrl + "/Exam-Schedule",
      baseUrl + "/Schedule",
      baseUrl + "/Profile",
      baseUrl + "/Student",
    ]),
  ];
  const cookies = [];
  const findings = [];
  const errors = [];

  for (const url of uniqueUrls) {
    try {
      const headers = {
        "User-Agent": "Mozilla/5.0 (EthioUniHub-INU-DataCenter/1.0)",
        Accept: "text/html,application/xhtml+xml,application/json",
      };
      if (username && password) {
        headers.Authorization = "Basic " + Buffer.from(username + ":" + password).toString("base64");
      }
      if (cookies.length > 0) {
        headers.Cookie = cookies.join("; ");
      }

      let res = await fetch(url, {
        method: "GET",
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(9000),
      });

      const setCookie = res.headers.get("set-cookie");
      if (setCookie) {
        cookies.push(setCookie.split(";")[0]);
      }

      if ((res.status === 401 || res.status === 403 || /login/i.test(res.url || "")) && username && password) {
        const formBody = new URLSearchParams({
          username,
          user: username,
          student_id: username,
          id: username,
          password,
          pass: password,
        });
        res = await fetch(url, {
          method: "POST",
          headers: {
            ...headers,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formBody.toString(),
          redirect: "follow",
          signal: AbortSignal.timeout(9000),
        });
      }

      if (!res.ok) {
        errors.push(url + " -> HTTP " + res.status);
        continue;
      }

      const contentType = res.headers.get("content-type") || "";
      const bodyText = await res.text();
      if (contentType.includes("application/json")) {
        findings.push("[" + url + "] JSON: " + bodyText.slice(0, 1200));
      } else {
        const parsed = parseTablesAndRecords(bodyText, username);
        findings.push(JSON.stringify({ url, ...parsed }));
      }
    } catch (err) {
      errors.push(url + " -> " + (err && err.message ? err.message : "fetch failed"));
    }
  }

  if (findings.length === 0) {
    return {
      ok: false,
      message: [
        "INU Data Center (" + baseUrl + ") ?? ????? ???????",
        "- ??? ??? (Personal Data)? Grade? Registration Date ?? Mid/Final Schedule ?INU Data Center/Intranet (http://172.16.2.3/My-Grade) ???? ???? ?INU Campus Network/LAN/VPN ?? ??? ??? local server ????? ?????",
        errors.length ? "- ????: " + errors.slice(0, 3).join(" | ") : "",
        "Date & Time (EAT): " + nowEat,
      ]
        .filter(Boolean)
        .join("\n"),
    };
  }

  const formattedSections = [
    "INU Data Center Student Records (ID: " + (username || "N/A") + ")",
    "Date & Time (EAT): " + nowEat,
    "",
  ];

  for (const item of findings) {
    try {
      const obj = JSON.parse(item);
      formattedSections.push("Source: " + obj.url);
      if (obj.personalSummary && obj.personalSummary.length) {
        formattedSections.push("Personal Data: " + obj.personalSummary.join(" | "));
      }
      if (obj.registrationSummary && obj.registrationSummary.length) {
        formattedSections.push("Registration Date: " + obj.registrationSummary.join(" | "));
      }
      if (obj.midtermSummary && obj.midtermSummary.length) {
        formattedSections.push("Midterm Schedule: " + obj.midtermSummary.join(" | "));
      }
      if (obj.finalSummary && obj.finalSummary.length) {
        formattedSections.push("Final Schedule: " + obj.finalSummary.join(" | "));
      }
      if (obj.tableRows && obj.tableRows.length) {
        formattedSections.push("Grades & Courses Table:");
        formattedSections.push(...obj.tableRows.slice(0, 18));
      } else if (obj.rawExcerpt) {
        formattedSections.push("Record Excerpt: " + obj.rawExcerpt.slice(0, 600));
      }
      formattedSections.push("");
    } catch {
      formattedSections.push(item);
      formattedSections.push("");
    }
  }

  return {
    ok: true,
    message: formattedSections.join("\n").trim(),
  };
}

module.exports = {
  INU_CAMPUS_MASTER_KB,
  getDataCenterBaseUrl,
  ensureAssessmentTables,
  lookupStudentCourseAssessment,
  fetchInuWebsiteSnapshot,
  queryGoogleAndInuLive,
  fetchInuDataCenterRecords,
};
