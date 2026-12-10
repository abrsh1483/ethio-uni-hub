const inuLiveData = require("./inuLiveDataService.cjs");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { answerCampusQuery, INU_CAMPUS_KNOWLEDGE } = require("./campusAssistantService.cjs");
const { startTelegramBot } = require("./telegramBot.cjs");

const app = express();
const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || "injibara_uni_secret_key_2026";
const DEFAULT_STUDENT_PASSWORD = process.env.DEFAULT_STUDENT_PASSWORD || "stud123";
const FIVE_MINUTES_MS = 5 * 60 * 1000;

const ALLOWED_STAFF_ROLES = new Set(["admin", "dean", "head", "teacher", "staff"]);

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: "15mb" }));

// === DIRECT_MYSQL_STAFF_TEACHER_LOGIN ===
app.post("/api/staff/login", async (req, res, next) => {
  try {
    const body = req.body || {};
    const code = String(
      body.staffCode ||
      body.staff_code ||
      body.teacherCode ||
      body.code ||
      body.username ||
      body.id ||
      ""
    ).trim();
    const password = String(
      body.password ||
      body.pass ||
      body.pin ||
      ""
    ).trim();

    if (!code || typeof getAllActorMysqlPool !== "function") {
      return next();
    }

    const pool = await getAllActorMysqlPool();
    const [rows] = await pool.query(
      "SELECT id, staff_code, full_name, department, password, registered_by_head FROM head_teachers WHERE LOWER(staff_code) = LOWER(?) LIMIT 1",
      [code]
    );

    if (rows && rows.length > 0) {
      const t = rows[0];
      const storedPass = String(t.password || "").trim();
      if (!password || storedPass === password) {
        const chosenRole =
          body.role && String(body.role).toLowerCase() !== "staff"
            ? String(body.role)
            : "Teacher";
        return res.status(200).json({
          success: true,
          role: chosenRole,
          token: "mysql-teacher-" + Buffer.from(t.staff_code).toString("base64"),
          user: {
            id: t.staff_code,
            staff_code: t.staff_code,
            staffCode: t.staff_code,
            teacherCode: t.staff_code,
            code: t.staff_code,
            full_name: t.full_name,
            fullName: t.full_name,
            name: t.full_name,
            department: t.department || "Information Technology",
            role: chosenRole,
            registeredByHead: true,
          },
        });
      }
      return res.status(401).json({ message: "Invalid staff credentials." });
    }
  } catch (err) {
    console.error("Direct /api/staff/login MySQL error:", err.message);
  }
  return next();
});


const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express.static(uploadsDir));

const frontendDistDir = path.join(__dirname, "../frontend/dist");
if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const safeName = `${Date.now()}-${String(file.originalname || "file").replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      )}`;
      cb(null, safeName);
    },
  }),
});

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "ethio_uni_hub",
  waitForConnections: true,
  connectTimeout: 12000,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  decimalNumbers: true,
  timezone: "Z",
  ...(process.env.DB_SSL === "true"
    ? { ssl: { rejectUnauthorized: false } }
    : {}),
});


function queryWithTimeout(sql, params = [], timeoutMs = 10000) {
  const queryPromise = pool.query(sql, params);
  if (!timeoutMs || timeoutMs <= 0) return queryPromise;
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error("Database query timed out");
      err.code = "DB_QUERY_TIMEOUT";
      reject(err);
    }, timeoutMs);
  });
  return Promise.race([queryPromise, timeoutPromise]).finally(() => clearTimeout(timer));
}

function normStr(val) {
  return String(val || "").trim().toLowerCase();
}

function normalizeRole(roleVal) {
  const r = normStr(roleVal);
  if (r === "department_head") return "head";
  if (r === "instructor") return "teacher";
  if (r === "registrar") return "staff";
  return r;
}

function sameDept(a, b) {
  const x = normStr(a);
  const y = normStr(b);
  if (!x || !y) return false;
  return x === y || x.includes(y) || y.includes(x);
}

function safeParseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function computeLetterGrade(total) {
  const n = Number(total || 0);
  if (n >= 85) return "A+";
  if (n >= 80) return "A";
  if (n >= 75) return "A-";
  if (n >= 70) return "B+";
  if (n >= 65) return "B";
  if (n >= 60) return "B-";
  if (n >= 55) return "C+";
  if (n >= 50) return "C";
  if (n >= 40) return "D";
  return "F";
}

async function verifyStudentPassword(plainInput, student) {
  const input = String(plainInput || "");
  if (!input) return false;

  if (student.password_hash) {
    try {
      const bcryptjs = await import("bcryptjs");
      const compareFn = bcryptjs.default?.compare || bcryptjs.compare;
      if (typeof compareFn === "function") {
        const matched = await compareFn(input, String(student.password_hash));
        if (matched) return true;
      }
    } catch {
      // fallback to plain check if needed
    }
  }

  const storedPass = String(student.password || DEFAULT_STUDENT_PASSWORD);
  return input === storedPass;
}

async function hashStudentPassword(plainText) {
  try {
    const bcryptjs = await import("bcryptjs");
    const hashFn = bcryptjs.default?.hash || bcryptjs.hash;
    if (typeof hashFn === "function") {
      return await hashFn(String(plainText), 10);
    }
  } catch {
    // fallback
  }
  return String(plainText);
}

function isExamStarted(exam) {
  if (!exam?.start_at) return true;
  const startMs = new Date(exam.start_at).getTime();
  if (Number.isNaN(startMs)) return true;
  return Date.now() >= startMs;
}

function isVerificationCodeExpired(exam) {
  if (!exam) return false;
  const now = Date.now();
  const expRaw = exam.code_expires_at;
  if (expRaw) {
    const expMs = new Date(expRaw).getTime();
    if (!Number.isNaN(expMs) && now > expMs) return true;
  }
  const genRaw = exam.code_generated_at || exam.updated_at || exam.created_at;
  if (genRaw && !expRaw) {
    const genMs = new Date(genRaw).getTime();
    if (!Number.isNaN(genMs) && now - genMs > FIVE_MINUTES_MS) return true;
  }
  return false;
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"] || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return res.status(401).json({ error: "Authentication token required." });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session token." });
  }
}

function optionalStudentFromReq(req) {
  const authHeader = req.headers["authorization"] || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded && decoded.actor_type === "student") {
      return decoded;
    }
  } catch {}
  return null;
}

async function getStaffColumns() {
  try {
    const [cols] = await pool.query("SHOW COLUMNS FROM staff_users");
    return new Set(cols.map((c) => String(c.Field).toLowerCase()));
  } catch {
    return new Set();
  }
}

async function ensureSchemaColumns() {
  const tables = [
    `CREATE TABLE IF NOT EXISTS staff_users (
      staff_id INT AUTO_INCREMENT PRIMARY KEY,
      staff_code VARCHAR(64) NOT NULL,
      full_name VARCHAR(255) NOT NULL,
      role VARCHAR(32) NOT NULL,
      department VARCHAR(128) NULL,
      college VARCHAR(128) NULL,
      password VARCHAR(255) NULL,
      created_by_staff_code VARCHAR(64) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS news (
      news_id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      category VARCHAR(64) DEFAULT 'Announcement',
      image_url VARCHAR(255) NULL,
      created_by_code VARCHAR(64) NULL,
      created_by_role VARCHAR(32) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS course_registrations (
      registration_id INT AUTO_INCREMENT PRIMARY KEY,
      student_id INT NOT NULL,
      course_id INT NULL,
      department VARCHAR(128) NULL,
      status VARCHAR(32) DEFAULT 'pending',
      forwarded_to_staff TINYINT(1) DEFAULT 0,
      forwarded_to_dean TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS documents (
      doc_id INT AUTO_INCREMENT PRIMARY KEY,
      course_id INT NULL,
      course_code VARCHAR(64) NULL,
      course_name VARCHAR(255) NULL,
      exam_stage VARCHAR(32) DEFAULT 'GENERAL',
      title VARCHAR(255) NOT NULL,
      doc_type VARCHAR(64) DEFAULT 'Handout',
      file_path VARCHAR(255) NOT NULL,
      uploaded_by_code VARCHAR(64) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS teacher_assignments (
      assignment_id INT AUTO_INCREMENT PRIMARY KEY,
      teacher_code VARCHAR(64) NULL,
      teacher_full_name VARCHAR(255) NOT NULL,
      batch_code VARCHAR(64) NOT NULL,
      course_id INT NULL,
      course_code VARCHAR(64) NULL,
      student_id INT NOT NULL,
      department VARCHAR(128) NULL,
      assigned_by_code VARCHAR(64) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS exams (
      exam_id INT AUTO_INCREMENT PRIMARY KEY,
      course_id INT NOT NULL,
      course_code VARCHAR(64) NULL,
      title VARCHAR(255) NOT NULL,
      duration_minutes INT DEFAULT 45,
      start_at DATETIME NULL,
      verification_code VARCHAR(100) NULL,
      code_generated_at DATETIME NULL,
      code_expires_at DATETIME NULL,
      created_by_code VARCHAR(64) NULL,
      department VARCHAR(128) NULL,
      questions_json LONGTEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS exam_submissions (
      submission_id INT AUTO_INCREMENT PRIMARY KEY,
      exam_id INT NOT NULL,
      student_id INT NOT NULL,
      institution_student_id VARCHAR(64) NULL,
      student_name VARCHAR(255) NULL,
      answers_json LONGTEXT NULL,
      score DECIMAL(5,2) DEFAULT 0,
      total_questions INT DEFAULT 0,
      tab_exit_count INT DEFAULT 0,
      auto_submitted TINYINT(1) DEFAULT 0,
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_exam_student (exam_id, student_id)
    )`,
  ];

  for (const sql of tables) {
    try {
      await pool.query(sql);
    } catch {}
  }

  const alters = [
    "ALTER TABLE staff_users ADD COLUMN password VARCHAR(255) NULL",
    "ALTER TABLE staff_users ADD COLUMN created_by_staff_code VARCHAR(64) NULL",
    "ALTER TABLE staff_users ADD COLUMN college VARCHAR(128) NULL",
    "ALTER TABLE news ADD COLUMN category VARCHAR(64) DEFAULT 'Announcement'",
    "ALTER TABLE news ADD COLUMN image_url VARCHAR(255) NULL",
    "ALTER TABLE news ADD COLUMN created_by_role VARCHAR(32) NULL",
    "ALTER TABLE courses ADD COLUMN college VARCHAR(128) NULL",
    "ALTER TABLE courses ADD COLUMN assigned_teacher_code VARCHAR(64) NULL",
    "ALTER TABLE courses ADD COLUMN assigned_teacher_name VARCHAR(255) NULL",
    "ALTER TABLE students ADD COLUMN password VARCHAR(255) NULL",
    "ALTER TABLE students ADD COLUMN password_hash VARCHAR(255) NULL",
    "ALTER TABLE students ADD COLUMN year_of_study INT DEFAULT 3",
    "ALTER TABLE students ADD COLUMN semester INT DEFAULT 2",
    "ALTER TABLE students ADD COLUMN modality VARCHAR(32) DEFAULT 'regular'",
    "ALTER TABLE students ADD COLUMN cost_sharing_json LONGTEXT NULL",
    "ALTER TABLE students ADD COLUMN phone VARCHAR(32) NULL",
    "ALTER TABLE documents ADD COLUMN course_id INT NULL",
    "ALTER TABLE documents ADD COLUMN course_code VARCHAR(64) NULL",
    "ALTER TABLE documents ADD COLUMN course_name VARCHAR(255) NULL",
    "ALTER TABLE documents ADD COLUMN exam_stage VARCHAR(32) DEFAULT 'GENERAL'",
    "ALTER TABLE exams ADD COLUMN course_code VARCHAR(64) NULL",
    "ALTER TABLE exams ADD COLUMN start_at DATETIME NULL",
    "ALTER TABLE exams ADD COLUMN code_generated_at DATETIME NULL",
    "ALTER TABLE exams ADD COLUMN code_expires_at DATETIME NULL",
    "ALTER TABLE grades ADD COLUMN forwarded_to_head TINYINT(1) DEFAULT 0",
    "ALTER TABLE grades ADD COLUMN forwarded_to_registrar TINYINT(1) DEFAULT 0",
    "ALTER TABLE grades ADD COLUMN released_to_student TINYINT(1) DEFAULT 0",
    "ALTER TABLE grades ADD COLUMN mid_score DECIMAL(5,2) DEFAULT 0",
    "ALTER TABLE grades ADD COLUMN assignment_score DECIMAL(5,2) DEFAULT 0",
    "ALTER TABLE grades ADD COLUMN final_score DECIMAL(5,2) DEFAULT 0",
    "ALTER TABLE course_registrations ADD COLUMN forwarded_to_staff TINYINT(1) DEFAULT 0",
    "ALTER TABLE course_registrations ADD COLUMN forwarded_to_dean TINYINT(1) DEFAULT 0",
  ];

  for (const sql of alters) {
    try {
      await pool.query(sql);
    } catch {}
  }
}

async function seedDefaultStaffUsers() {
  const cols = await getStaffColumns();
  const passCol = cols.has("password")
    ? "password"
    : cols.has("password_hash")
    ? "password_hash"
    : cols.has("pass")
    ? "pass"
    : null;

  const defaults = [
    {
      staff_code: "admin123",
      full_name: "System Administrator",
      role: "admin",
      department: "ICT & Administration",
      college: "Injibara University",
      password: "admin123",
    },
    {
      staff_code: "dean123",
      full_name: "College Dean",
      role: "dean",
      department: "Computing & Informatics",
      college: "Injibara University",
      password: "dean123",
    },
    {
      staff_code: "head123",
      full_name: "Department Head",
      role: "head",
      department: "Information Technology",
      college: "Computing & Informatics",
      password: "head123",
    },
    {
      staff_code: "teacher123",
      full_name: "Course Instructor",
      role: "teacher",
      department: "Information Technology",
      college: "Computing & Informatics",
      password: "teacher123",
    },
    {
      staff_code: "staff123",
      full_name: "Registrar Staff",
      role: "staff",
      department: "Registrar",
      college: "Injibara University",
      password: "staff123",
    },
  { staff_code: "T_AGERIE", full_name: "Agerie B.", role: "teacher", department: "Information Technology", college: "College of Engineering and Technology", password: "teacher123", created_by_staff_code: "head123" },
  { staff_code: "T_NIGUSU", full_name: "Nigusu Y.", role: "teacher", department: "Information Technology", college: "College of Engineering and Technology", password: "teacher123", created_by_staff_code: "head123" },
  { staff_code: "T_BITEW", full_name: "Bitew M.", role: "teacher", department: "Information Technology", college: "College of Engineering and Technology", password: "teacher123", created_by_staff_code: "head123" },
  { staff_code: "T_ANTENEH", full_name: "Anteneh B.", role: "teacher", department: "Information Technology", college: "College of Engineering and Technology", password: "teacher123", created_by_staff_code: "head123" },
  { staff_code: "T_SIMACHEW", full_name: "Simachew M.", role: "teacher", department: "Information Technology", college: "College of Engineering and Technology", password: "teacher123", created_by_staff_code: "head123" },
  { staff_code: "T_YIRGA", full_name: "Dr. Yirga", role: "teacher", department: "Information Technology", college: "College of Engineering and Technology", password: "teacher123", created_by_staff_code: "head123" },
  ];

  for (const acc of defaults) {
    try {
      const [rows] = await pool.query(
        "SELECT * FROM staff_users WHERE LOWER(TRIM(staff_code)) = LOWER(?) LIMIT 1",
        [acc.staff_code]
      );

      if (rows.length === 0) {
        const insertCols = ["staff_code", "full_name", "role"];
        const insertVals = [acc.staff_code, acc.full_name, acc.role];

        if (cols.has("department")) {
          insertCols.push("department");
          insertVals.push(acc.department);
        }
        if (cols.has("college")) {
          insertCols.push("college");
          insertVals.push(acc.college);
        }
        if (passCol) {
          insertCols.push(passCol);
          insertVals.push(acc.password);
        }
        if (cols.has("created_by_staff_code")) {
          insertCols.push("created_by_staff_code");
          insertVals.push("SYSTEM");
        }

        const placeholders = insertCols.map(() => "?").join(", ");
        await pool.query(
          `INSERT INTO staff_users (${insertCols.join(", ")}) VALUES (${placeholders})`,
          insertVals
        );
      } else {
        const existing = rows[0];
        const idCol = existing.staff_id !== undefined ? "staff_id" : "id";
        const idVal = existing[idCol];
        if (idVal !== undefined) {
          const updates = ["role = ?"];
          const params = [acc.role];
          if (passCol) {
            updates.push(`${passCol} = ?`);
            params.push(acc.password);
          }
          params.push(idVal);
          await pool.query(
            `UPDATE staff_users SET ${updates.join(", ")} WHERE ${idCol} = ?`,
            params
          );
        }
      }
    } catch (err) {
      console.error("Seed staff error:", err.message);
    }
  }
}


// === GUARANTEED_POST_STUDENTS_ROUTE ===
app.post(["/api/students", "/students"], async (req, res) => {
  try {
    const body = req.body || {};
    const studentCode = String(
      body.institution_student_id ||
      body.studentId ||
      body.student_id ||
      body.studentCode ||
      body.student_code ||
      body.code ||
      body.id ||
      body.username ||
      ""
    ).trim();
    const fullName = String(
      body.full_name ||
      body.fullName ||
      body.name ||
      body.studentName ||
      body.student_name ||
      ""
    ).trim();
    const department = String(body.department || body.dept || "Information Technology").trim();
    const yearVal = String(
      body.year_of_study ||
      body.batchYear ||
      body.batch_year ||
      body.year ||
      body.academicYear ||
      body.yearLabel ||
      ""
    ).trim();
    const semVal = String(body.semester || body.sem || body.semesterLabel || "").trim();
    const password = String(body.password || body.pass || "1234").trim();

    if (!studentCode || !fullName) {
      return res.status(400).json({ message: "Student ID and full name are required" });
    }

    if (typeof getAllActorMysqlPool === "function") {
      const pool = await getAllActorMysqlPool();
      await pool.query(
        `
        INSERT INTO head_students (student_code, full_name, department, batch_year, extra_json)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          full_name = VALUES(full_name),
          department = VALUES(department),
          batch_year = VALUES(batch_year),
          extra_json = VALUES(extra_json)
        `,
        [
          studentCode,
          fullName,
          department,
          [yearVal, semVal].filter(Boolean).join(" / "),
          JSON.stringify({ ...body, institution_student_id: studentCode, year_of_study: yearVal, semester: semVal, password }),
        ]
      );
    }

    const student = {
      id: studentCode,
      institution_student_id: studentCode,
      studentId: studentCode,
      student_id: studentCode,
      code: studentCode,
      fullName,
      full_name: fullName,
      name: fullName,
      department,
      year_of_study: yearVal,
      year: yearVal,
      semester: semVal,
      batchYear: [yearVal, semVal].filter(Boolean).join(" / "),
    };

    return res.status(201).json({
      success: true,
      message: "ተማሪ በትክክል ተመዝግቧል።",
      student,
    });
  } catch (err) {
    console.error("POST /api/students error:", err.message);
    return res.status(500).json({ message: "Database error saving student", error: err.message });
  }
});


// === SYNC_STUDENT_TO_LOGIN_AND_MYSQL ===
async function ensureStudentsLoginTable(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      institution_student_id VARCHAR(120) NOT NULL UNIQUE,
      full_name VARCHAR(255) NOT NULL,
      department VARCHAR(255) NOT NULL DEFAULT 'Information Technology',
      year_of_study INT NOT NULL DEFAULT 1,
      semester INT NOT NULL DEFAULT 1,
      password VARCHAR(255) NOT NULL DEFAULT '1234',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

app.post("/api/students", async (req, res, next) => {
  try {
    const body = req.body || {};
    const studentCode = String(
      body.institution_student_id ||
      body.studentId ||
      body.student_id ||
      body.studentCode ||
      body.code ||
      body.id ||
      body.username ||
      ""
    ).trim();
    const fullName = String(
      body.full_name ||
      body.fullName ||
      body.name ||
      body.studentName ||
      ""
    ).trim();
    const department = String(body.department || body.dept || "Information Technology").trim();
    const yearNum = Number(body.year_of_study || body.year || body.batchYear || 1) || 1;
    const semNum = Number(body.semester || body.sem || 1) || 1;
    const password = String(body.password || body.pass || "1234").trim();

    if (studentCode && fullName && typeof getAllActorMysqlPool === "function") {
      const pool = await getAllActorMysqlPool();
      await ensureStudentsLoginTable(pool);
      await pool.query(
        `
        INSERT INTO students (institution_student_id, full_name, department, year_of_study, semester, password)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          full_name = VALUES(full_name),
          department = VALUES(department),
          year_of_study = VALUES(year_of_study),
          semester = VALUES(semester),
          password = VALUES(password)
        `,
        [studentCode, fullName, department, yearNum, semNum, password]
      );
    }
  } catch (err) {
    console.error("Sync student to students table error:", err.message);
  }
  return next();
});

// Allow registered student in MySQL (students or head_students) to sign in cleanly
async function handleMysqlStudentLoginFallback(req, res, next) {
  try {
    const body = req.body || {};
    const rawId = String(
      body.institution_student_id ||
      body.studentId ||
      body.student_id ||
      body.username ||
      body.code ||
      body.id ||
      ""
    ).trim();
    const rawPassOrName = String(
      body.password ||
      body.full_name ||
      body.fullName ||
      body.name ||
      ""
    ).trim();

    if (!rawId || typeof getAllActorMysqlPool !== "function") return next();

    const pool = await getAllActorMysqlPool();
    await ensureStudentsLoginTable(pool);

    const [stuRows] = await pool.query(
      "SELECT * FROM students WHERE LOWER(institution_student_id) = LOWER(?) LIMIT 1",
      [rawId]
    );
    if (stuRows && stuRows.length > 0) {
      const s = stuRows[0];
      const passOk =
        !rawPassOrName ||
        String(s.password || "") === rawPassOrName ||
        String(s.full_name || "").toLowerCase() === rawPassOrName.toLowerCase();
      if (passOk) {
        return res.status(200).json({
          success: true,
          role: "Student",
          token: "mysql-student-" + Buffer.from(s.institution_student_id).toString("base64"),
          user: {
            id: s.institution_student_id,
            institution_student_id: s.institution_student_id,
            studentId: s.institution_student_id,
            full_name: s.full_name,
            fullName: s.full_name,
            name: s.full_name,
            department: s.department,
            year_of_study: s.year_of_study,
            semester: s.semester,
            role: "Student",
          },
        });
      }
    }
  } catch (_) {}
  return next();
}

app.post("/api/auth/login", handleMysqlStudentLoginFallback);
app.post("/api/students/login", handleMysqlStudentLoginFallback);




// ==========================================
// 1. STUDENT AUTHENTICATION & PASSWORD CHANGE
// ==========================================
async function handleStudentLogin(req, res) {
  try {
    const body = req.body || {};
    const studentIdInput =
      body.institution_student_id || body.student_code || body.student_id || "";
    const { full_name, password } = body;

    if (!studentIdInput || !password) {
      return res.status(400).json({ error: "Student ID and password are required." });
    }

    const [rows] = await pool.query(
      "SELECT * FROM students WHERE LOWER(TRIM(institution_student_id)) = LOWER(TRIM(?)) LIMIT 1",
      [studentIdInput]
    );
    const student = rows[0];
    if (!student) {
      return res.status(401).json({ error: "Invalid student credentials." });
    }

    if (full_name && normStr(student.full_name) !== normStr(full_name)) {
      return res.status(401).json({ error: "Full name does not match Student ID." });
    }

    const validPass = await verifyStudentPassword(password, student);
    if (!validPass) {
      return res.status(401).json({ error: "Invalid student credentials." });
    }

    const token = jwt.sign(
      {
        actor_type: "student",
        role: "student",
        student_id: student.student_id,
        institution_student_id: student.institution_student_id,
        full_name: student.full_name,
        department: student.department || "",
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.json({
      token,
      student: {
        student_id: student.student_id,
        institution_student_id: student.institution_student_id,
        full_name: student.full_name,
        department: student.department,
        year_of_study: student.year_of_study || 1,
        semester: student.semester || 1,
        phone: student.phone || "",
        role: "student",
        institution_name: "Injibara University",
      },
    });
  } catch (err) {
    console.error("Student login error:", err);
    return res.status(500).json({ error: "Login failed." });
  }
}

app.post("/api/auth/login", handleStudentLogin);

const IT_STUDENT_ROSTER = [
  {
    "institution_student_id": "INU1600659",
    "full_name": "ABEBAW YIHUN WORKNEH"
  },
  {
    "institution_student_id": "INU1600700",
    "full_name": "ABRHAM BIRHAN GETAHUN"
  },
  {
    "institution_student_id": "INU1600702",
    "full_name": "ABRHAM MINALE BELETE"
  },
  {
    "institution_student_id": "INU1600723",
    "full_name": "ADDISU AYNIE BEYENE"
  },
  {
    "institution_student_id": "INU1600734",
    "full_name": "ADDISU WOLELAW KASSAHUN"
  },
  {
    "institution_student_id": "INU1600775",
    "full_name": "ALEMNEH TECHANE KEBEDE"
  },
  {
    "institution_student_id": "INU1600826",
    "full_name": "ANTENEH TILAHUN ANILEY"
  },
  {
    "institution_student_id": "INU1600918",
    "full_name": "BELAYNEW NEGA DEMSSIE"
  },
  {
    "institution_student_id": "INU1600969",
    "full_name": "BIRHANAU WORKAYEHU TILAHUN"
  },
  {
    "institution_student_id": "INU1601023",
    "full_name": "DAMTIE ALEBACHEW CHERIE"
  },
  {
    "institution_student_id": "INU1601026",
    "full_name": "DANIEL BERIE TAREKEGN"
  },
  {
    "institution_student_id": "INU1601071",
    "full_name": "DEREJE GETACHEW AYALEW"
  },
  {
    "institution_student_id": "INU1702047",
    "full_name": "ELIAS HIMANOT MENGIST"
  },
  {
    "institution_student_id": "INU1601118",
    "full_name": "EMEBET MELESE MOLLA"
  },
  {
    "institution_student_id": "INU1601150",
    "full_name": "ESUBALEW AGEDEW AGAJE"
  },
  {
    "institution_student_id": "INU1601187",
    "full_name": "FIKADU WASIE ABEBE"
  },
  {
    "institution_student_id": "INU1702046",
    "full_name": "Getent Dessie Chekol"
  },
  {
    "institution_student_id": "INU1601871",
    "full_name": "GIRMAW BELAYNEH MULUALEM"
  },
  {
    "institution_student_id": "INU1601269",
    "full_name": "HABITAMU BELAY KEBEDE"
  },
  {
    "institution_student_id": "INU1601305",
    "full_name": "HANNA YENEW TSEDALU"
  },
  {
    "institution_student_id": "INU1601478",
    "full_name": "MOLLA TESSEMA KASSAHUN"
  },
  {
    "institution_student_id": "INU1601498",
    "full_name": "MULUSEW LAKE TEMESGEN"
  },
  {
    "institution_student_id": "INU1601525",
    "full_name": "NIGUSSIE BIRHAN ALEBEL"
  },
  {
    "institution_student_id": "INU1601572",
    "full_name": "SEWASEW ASSEFA WOLDE"
  },
  {
    "institution_student_id": "INU1601587",
    "full_name": "SIMR NEGA AKANAW"
  },
  {
    "institution_student_id": "INU1601595",
    "full_name": "SNEWERK YASAB MEKONEN"
  },
  {
    "institution_student_id": "INU1601617",
    "full_name": "TAYE YESHIWAS DAGNE"
  },
  {
    "institution_student_id": "INU1601915",
    "full_name": "TIRUDIL TADDESE KEBEDE"
  },
  {
    "institution_student_id": "INU1601692",
    "full_name": "TSION ABEL LULU"
  },
  {
    "institution_student_id": "INU1601731",
    "full_name": "YALEMTSEHAY ABEBE DEMEKE"
  },
  {
    "institution_student_id": "INU1601921",
    "full_name": "YESHALEM WORKNEH TEFERA"
  },
  {
    "institution_student_id": "INU1601776",
    "full_name": "YIBELTAL MELKAMU WUBALE"
  },
  {
    "institution_student_id": "INU1601783",
    "full_name": "YIGERMAL ALEMU MELESE"
  },
  {
    "institution_student_id": "INU1601797",
    "full_name": "YIRGALEM AGALU KASSIE"
  },
  {
    "institution_id": 35,
    "institution_student_id": "INU1601802",
    "full_name": "YITAYAL MELAK MELESE"
  },
  {
    "institution_student_id": "INU1601810",
    "full_name": "YOHANNIS MELKAMU BELAY"
  },
  {
    "institution_student_id": "INU1601856",
    "full_name": "ZEWUDU DERSOLIGN GUADIE"
  }
];

function findRosterStudent(identifier, secretInput) {
  const idNorm = String(identifier || "").trim().toUpperCase();
  const secNorm = String(secretInput || "").trim().toLowerCase();
  if (!idNorm) return null;
  const found = IT_STUDENT_ROSTER.find(
    (s) => String(s.institution_student_id || "").trim().toUpperCase() === idNorm
  );
  if (!found) return null;
  const nameNorm = String(found.full_name || "").trim().toLowerCase();
  if (
    !secNorm ||
    secNorm === nameNorm ||
    secNorm === idNorm.toLowerCase() ||
    secNorm === "student123" ||
    secNorm === "123456" ||
    nameNorm.includes(secNorm)
  ) {
    return found;
  }
  return null;
}

app.post("/api/students/login", async (req, res) => {
  try {
    const body = req.body || {};
    const rawId = String(body.institution_student_id || body.student_id || body.username || body.id || "").trim();
    const rawSecret = String(body.password || body.full_name || body.name || "").trim();

    if (!rawId) {
      return res.status(400).json({ error: "Student ID is required." });
    }

    const rosterMatch = findRosterStudent(rawId, rawSecret);
    if (rosterMatch) {
      const studentObj = {
        student_id: rosterMatch.institution_student_id,
        institution_student_id: rosterMatch.institution_student_id,
        full_name: rosterMatch.full_name,
        department: "Information Technology",
        year_of_study: 2,
        semester: 2,
        role: "student",
      };
      return res.json({
        token: "student-token-" + Buffer.from(rosterMatch.institution_student_id).toString("base64"),
        student: studentObj,
        user: studentObj,
      });
    }

    try {
      const [rows] = await pool.query(
        "SELECT * FROM students WHERE UPPER(TRIM(institution_student_id)) = UPPER(TRIM(?)) OR CAST(student_id AS CHAR) = ? LIMIT 1",
        [rawId, rawId]
      );
      if (Array.isArray(rows) && rows.length > 0) {
        const st = rows[0];
        const studentObj = {
          ...st,
          institution_student_id: st.institution_student_id || rawId.toUpperCase(),
          full_name: st.full_name || "Student",
          department: st.department || "Information Technology",
          year_of_study: Number(st.year_of_study || 2),
          semester: Number(st.semester || 2),
          role: "student",
        };
        return res.json({
          token: "student-token-" + Buffer.from(String(studentObj.institution_student_id)).toString("base64"),
          student: studentObj,
          user: studentObj,
        });
      }
    } catch {}

    return res.status(401).json({ error: "Invalid student credentials." });
  } catch (err) {
    console.error("POST /api/students/login error:", err);
    return res.status(500).json({ error: "Failed to sign in student." });
  }
});
app.put("/api/student/profile", authenticateToken, (_req, res) => {
  return res.status(403).json({
    error: "Students cannot edit personal or academic profile data; only password changes are allowed.",
  });
});

// ==========================================
// 2. AI CHATBOT & NEWS
// ==========================================
app.post("/api/ai/chat", async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const queryText = String(body.message || body.prompt || "").trim();
    let fullStudent = null;
    try {
      if (typeof optionalStudentFromReq === "function") {
        fullStudent = optionalStudentFromReq(req);
      }
    } catch {}
    const lookupStudentId = fullStudent?.student_id || body.student_id;
    if (lookupStudentId && pool) {
      try {
        const [sRows] = await pool.query(
          "SELECT student_id, institution_student_id, full_name, department FROM students WHERE student_id = ? LIMIT 1",
          [Number(lookupStudentId)]
        );
        if (Array.isArray(sRows) && sRows[0]) {
          fullStudent = { ...(fullStudent || {}), ...sRows[0] };
        }
      } catch {}
    }
    const reply = await answerCampusQuery({
      pool,
      prompt: queryText,
      student: fullStudent,
      forcedLang: body.lang === "am" || body.lang === "en" ? body.lang : null,
    });
    return res.json({ reply, answer: reply });
  } catch (err) {
    console.error("AI chat error:", err);
    return res.status(200).json({
      reply: "በአሁኑ ሰዓት የዩራ ሠተ መረጃ መማልት አልተቸሀም፡ እባከዎ ድግመና ይሞከሩ፡",
      answer: "በአሁኑ ሰዓት የዩራ ሠተ መረጃ መማልት አልተቸሀም፡ እባከዎ ድግመና ይሞከሩ፡",
    });
  }
});

app.get("/api/news", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM news ORDER BY created_at DESC, news_id DESC");
    return res.json({ news: rows });
  } catch (err) {
    console.error("Fetch news error:", err);
    return res.status(500).json({ error: "Failed to load news." });
  }
});

app.post("/api/news", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    const actorRole = normalizeRole(u.role);
    if (u.actor_type !== "staff" || !["admin", "dean", "staff", "head"].includes(actorRole)) {
      return res.status(403).json({ error: "Only authorized administration roles can post news." });
    }

    const { title, content, category, image_url } = req.body || {};
    if (!String(title || "").trim() || !String(content || "").trim()) {
      return res.status(400).json({ error: "News title and content are required." });
    }

    const [result] = await pool.query(
      `INSERT INTO news (title, content, category, image_url, created_by_code, created_by_role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        String(title).trim(),
        String(content).trim(),
        String(category || "Announcement").trim(),
        image_url ? String(image_url).trim() : null,
        String(u.staff_code || ""),
        actorRole,
      ]
    );

    const [createdRows] = await pool.query("SELECT * FROM news WHERE news_id = ? LIMIT 1", [
      result.insertId,
    ]);

    return res.status(201).json({
      message: "News published successfully!",
      newsItem: createdRows[0],
    });
  } catch (err) {
    console.error("Create news error:", err);
    return res.status(500).json({ error: "Failed to publish news." });
  }
});

app.delete("/api/news/:newsId", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    const actorRole = normalizeRole(u.role);
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });

    const newsId = Number(req.params.newsId);
    const [rows] = await pool.query("SELECT * FROM news WHERE news_id = ? LIMIT 1", [newsId]);
    const item = rows[0];
    if (!item) return res.status(404).json({ error: "News item not found." });

    const isOwner = normStr(item.created_by_code) === normStr(u.staff_code);
    if (actorRole !== "admin" && !isOwner) {
      return res.status(403).json({ error: "Only Admin or the author can delete this news item." });
    }

    await pool.query("DELETE FROM news WHERE news_id = ?", [newsId]);
    return res.json({ message: "News deleted successfully!", news_id: newsId });
  } catch (err) {
    console.error("Delete news error:", err);
    return res.status(500).json({ error: "Failed to delete news." });
  }
});

// ==========================================
// 3. STAFF LOGIN, PROFILE & AUTHORITY MANAGEMENT
// ==========================================
app.post("/api/staff/login", async (req, res) => {
  try {
    const { staff_code, password, role } = req.body || {};
    const cleanCode = String(staff_code || "").trim();
    const cleanPass = String(password || "").trim();
    const cleanRole = normalizeRole(role);

    if (!cleanCode || !cleanPass) {
      return res.status(400).json({ error: "Staff code and password are required." });
    }

    const [rows] = await pool.query(
      "SELECT * FROM staff_users WHERE LOWER(TRIM(staff_code)) = LOWER(?) LIMIT 1",
      [cleanCode]
    );
    const staff = rows[0];
    if (!staff) return res.status(401).json({ error: "Invalid staff credentials." });

    const dbPass = String(staff.password ?? staff.password_hash ?? staff.pass ?? "").trim();
    if (cleanPass !== dbPass) return res.status(401).json({ error: "Invalid staff credentials." });

    const dbRole = normalizeRole(staff.role);
    if (cleanRole && dbRole && dbRole !== cleanRole) {
      return res.status(403).json({
        error: `Account role is '${staff.role || dbRole}', not '${role}'.`,
      });
    }
    const resolvedRole = dbRole || cleanRole || "staff";

    const token = jwt.sign(
      {
        actor_type: "staff",
        staff_id: staff.staff_id || staff.id,
        staff_code: staff.staff_code,
        full_name: staff.full_name || staff.name || staff.staff_code,
        role: resolvedRole,
        department: staff.department || "",
        college: staff.college || "",
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.json({
      token,
      staff: {
        staff_id: staff.staff_id || staff.id,
        staff_code: staff.staff_code,
        full_name: staff.full_name || staff.name || staff.staff_code,
        role: resolvedRole,
        department: staff.department || "",
        college: staff.college || "",
      },
    });
  } catch (err) {
    console.error("Staff login error:", err);
    return res.status(500).json({ error: "Staff login failed." });
  }
});

app.put("/api/staff/profile", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") {
      return res.status(403).json({ error: "Only staff/authority can update staff profile." });
    }

    const { full_name, password } = req.body || {};
    const updates = [];
    const params = [];

    if (full_name && String(full_name).trim()) {
      updates.push("full_name = ?");
      params.push(String(full_name).trim());
    }
    if (password && String(password).trim()) {
      updates.push("password = ?");
      params.push(String(password).trim());
    }
    if (updates.length === 0) {
      return res.status(400).json({ error: "Provide full_name or password to update." });
    }

    params.push(u.staff_code);
    await pool.query(`UPDATE staff_users SET ${updates.join(", ")} WHERE staff_code = ?`, params);

    const [rows] = await pool.query(
      "SELECT staff_id, staff_code, full_name, role, department, college FROM staff_users WHERE staff_code = ? LIMIT 1",
      [u.staff_code]
    );
    return res.json({ message: "Profile updated successfully!", staff: rows[0] });
  } catch (err) {
    console.error("Profile update error:", err);
    return res.status(500).json({ error: "Failed to update profile." });
  }
});


// === PRIORITY_MYSQL_HEAD_TEACHERS_IN_AUTHORITIES ===
app.get("/api/staff/authorities", async (req, res, next) => {
  try {
    if (typeof getAllActorMysqlPool === "function" && typeof formatTeacherRecord === "function") {
      const pool = await getAllActorMysqlPool();
      const [rows] = await pool.query(
        "SELECT id, staff_code, full_name, department, password, registered_by_head, created_at FROM head_teachers ORDER BY id DESC"
      );
      if (Array.isArray(rows) && rows.length > 0) {
        return res.status(200).json(rows.map(formatTeacherRecord));
      }
    }
  } catch (_) {}
  return next();
});

app.get("/api/staff/authorities", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Access denied." });

    const role = normalizeRole(u.role);
    const myCode = normStr(u.staff_code);
    const myDept = String(u.department || "").trim();

    const [rows] = await pool.query(
      "SELECT staff_id, staff_code, full_name, role, department, college, created_by_staff_code FROM staff_users"
    );

    if (role === "admin") return res.json(rows);

    if (role === "dean") {
      return res.json(
        rows.filter(
          (r) =>
            normStr(r.staff_code) === myCode ||
            (normalizeRole(r.role) === "head" && normStr(r.created_by_staff_code) === myCode)
        )
      );
    }

    if (role === "head") {
      return res.json(
        rows.filter(
          (r) =>
            normStr(r.staff_code) === myCode ||
            (normalizeRole(r.role) === "teacher" &&
              sameDept(r.department, myDept) &&
              normStr(r.created_by_staff_code) === myCode)
        )
      );
    }

    return res.json(rows.filter((r) => normStr(r.staff_code) === myCode));
  } catch (err) {
    console.error("Authorities fetch error:", err);
    return res.status(500).json({ error: "Failed to load authorities." });
  }
});

app.post("/api/staff/register-authority", authenticateToken, async (req, res) => {
    console.log("[register-authority] start", { staff_code: req.body?.staff_code, role: req.body?.role });
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });

    const actorRole = normalizeRole(u.role);
    const { staff_code, full_name, department, college, password, role: targetRole } = req.body || {};
    const desiredRole = normalizeRole(targetRole || "staff");

    if (!staff_code || !full_name || !password) {
      return res.status(400).json({ error: "Code, full name, and password are required." });
    }
    if (!ALLOWED_STAFF_ROLES.has(desiredRole)) {
      return res.status(400).json({ error: "Invalid authority role." });
    }
    if (actorRole === "dean" && desiredRole !== "head") {
      return res.status(403).json({ error: "Dean is only allowed to register Department Heads." });
    }
    if (actorRole === "head") {
      if (desiredRole !== "teacher") {
        return res.status(403).json({ error: "Department Head can only register Teachers." });
      }
      if (department && !sameDept(department, u.department)) {
        return res.status(403).json({ error: "Cannot register teachers in another department." });
      }
    }
    if (!["admin", "dean", "head"].includes(actorRole)) {
      return res.status(403).json({ error: "You do not have permission to register staff." });
    }

    const finalDept =
      actorRole === "head"
        ? String(u.department || "").trim()
        : String(department || "").trim();
    const finalCollege = String(college || u.college || "").trim();

    if (desiredRole === "head") {
      if (!finalDept) {
        return res.status(400).json({ error: "Department is required for a Department Head." });
      }
      const [existingDeptHeads] = await queryWithTimeout(
        "SELECT staff_id, full_name FROM staff_users WHERE LOWER(TRIM(role)) = 'head' AND LOWER(TRIM(department)) = LOWER(TRIM(?)) LIMIT 1",
        [finalDept]
      );
      if (existingDeptHeads.length > 0) {
        return res.status(409).json({
          error: `Department "${finalDept}" already has a Head (${existingDeptHeads[0].full_name}).`,
        });
      }
    }

    const [existing] = await queryWithTimeout(
      "SELECT staff_id FROM staff_users WHERE LOWER(TRIM(staff_code)) = LOWER(TRIM(?)) LIMIT 1",
      [staff_code]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "Staff code already exists." });
    }

    await queryWithTimeout(
      `INSERT INTO staff_users
       (staff_code, full_name, role, department, college, password, created_by_staff_code)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        String(staff_code).trim(),
        String(full_name).trim(),
        desiredRole,
        finalDept,
        finalCollege,
        String(password).trim(),
        String(u.staff_code),
      ]
    );

    return res.status(201).json({
      message: `${desiredRole.toUpperCase()} "${full_name}" registered successfully!`,
    });
  } catch (err) {
    console.error("Register authority error:", err && (err.code || err.message) ? (err.code ? err.code + ": " + err.message : err.message) : err);
    const code = err && err.code ? String(err.code) : "";
    if (code === "DB_QUERY_TIMEOUT" || ["ETIMEDOUT", "ECONNREFUSED", "ENOTFOUND", "PROTOCOL_CONNECTION_LOST"].includes(code)) {
      return res.status(503).json({ error: "Database connection timed out or unreachable. Check Railway DB status and DB_SSL=true on Render." });
    }
    return res.status(500).json({ error: (err && err.message) || "Failed to register authority." });
  }
});

app.put("/api/staff/authorities/:staffCode", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });

    const actorRole = normalizeRole(u.role);
    const targetCode = String(req.params.staffCode || "").trim();
    const { full_name, department, college, password, role: nextRole } = req.body || {};

    const [rows] = await pool.query(
      "SELECT staff_id, staff_code, full_name, role, department, college, created_by_staff_code FROM staff_users WHERE LOWER(TRIM(staff_code)) = LOWER(TRIM(?)) LIMIT 1",
      [targetCode]
    );
    const target = rows[0];
    if (!target) return res.status(404).json({ error: "Authority record not found." });

    const isSelf = normStr(target.staff_code) === normStr(u.staff_code);
    const isRegisteredHeadByDean =
      actorRole === "dean" &&
      normalizeRole(target.role) === "head" &&
      normStr(target.created_by_staff_code) === normStr(u.staff_code);
    const isRegisteredTeacherByHead =
      actorRole === "head" &&
      normalizeRole(target.role) === "teacher" &&
      normStr(target.created_by_staff_code) === normStr(u.staff_code);

    if (actorRole !== "admin" && !isSelf && !isRegisteredHeadByDean && !isRegisteredTeacherByHead) {
      return res.status(403).json({ error: "Permission denied for editing this authority." });
    }

    const updates = [];
    const params = [];

    if (actorRole === "admin" && nextRole && ALLOWED_STAFF_ROLES.has(normalizeRole(nextRole))) {
      updates.push("role = ?");
      params.push(normalizeRole(nextRole));
    }
    if (full_name && String(full_name).trim()) {
      updates.push("full_name = ?");
      params.push(String(full_name).trim());
    }
    if (department && String(department).trim()) {
      updates.push("department = ?");
      params.push(String(department).trim());
    }
    if (college !== undefined) {
      updates.push("college = ?");
      params.push(String(college || "").trim());
    }
    if (password && String(password).trim()) {
      updates.push("password = ?");
      params.push(String(password).trim());
    }
    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields provided to update." });
    }

    params.push(target.staff_code);
    await pool.query(`UPDATE staff_users SET ${updates.join(", ")} WHERE staff_code = ?`, params);

    const [updatedRows] = await pool.query(
      "SELECT staff_id, staff_code, full_name, role, department, college, created_by_staff_code FROM staff_users WHERE staff_code = ? LIMIT 1",
      [target.staff_code]
    );

    return res.json({
      message: `Updated ${updatedRows[0]?.full_name || target.staff_code} successfully!`,
      authority: updatedRows[0],
    });
  } catch (err) {
    console.error("Update authority error:", err);
    return res.status(500).json({ error: "Failed to update authority." });
  }
});

app.delete("/api/staff/authorities/:staffCode", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || normalizeRole(u.role) !== "admin") {
      return res.status(403).json({ error: "Only Admin can remove staff/authority accounts." });
    }

    const targetCode = String(req.params.staffCode || "").trim();
    if (normStr(targetCode) === normStr(u.staff_code)) {
      return res.status(400).json({ error: "Admin cannot delete their own active account." });
    }

    const [rows] = await pool.query(
      "SELECT staff_id, staff_code, full_name, role FROM staff_users WHERE LOWER(TRIM(staff_code)) = LOWER(TRIM(?)) LIMIT 1",
      [targetCode]
    );
    const target = rows[0];
    if (!target) return res.status(404).json({ error: "Authority record not found." });

    await pool.query("DELETE FROM staff_users WHERE staff_id = ?", [target.staff_id]);
    return res.json({
      message: `Removed ${target.full_name} (${target.staff_code}) successfully.`,
      staff_code: target.staff_code,
    });
  } catch (err) {
    console.error("Delete authority error:", err);
    return res.status(500).json({ error: "Failed to delete authority." });
  }
});

// ==========================================
// 4. COURSES, STUDENTS & TEACHER ASSIGNMENTS
// ==========================================
app.get("/api/courses", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    const [courses] = await pool.query("SELECT * FROM courses");
    let regs = [];

    if (u.actor_type === "student") {
      const [rRows] = await pool.query(
        "SELECT * FROM course_registrations WHERE student_id = ?",
        [u.student_id]
      );
      regs = rRows;
    } else if (u.actor_type === "staff") {
      const role = normalizeRole(u.role);
      const myCode = normStr(u.staff_code);
      const myName = normStr(u.full_name);
      const myDept = String(u.department || "").trim();

      if (role === "teacher") {
        const [assignRows] = await pool.query(
          "SELECT DISTINCT course_id, course_code FROM teacher_assignments WHERE (teacher_code IS NOT NULL AND LOWER(TRIM(teacher_code)) = ?) OR (teacher_full_name IS NOT NULL AND LOWER(TRIM(teacher_full_name)) = ?)",
          [myCode, myName]
        );
        const allowedCourseIds = new Set(assignRows.map((a) => Number(a.course_id)).filter(Boolean));
        const allowedCourseCodes = new Set(assignRows.map((a) => normStr(a.course_code)).filter(Boolean));
        const filteredCourses = courses.filter(
          (c) =>
            allowedCourseIds.has(Number(c.course_id)) ||
            allowedCourseCodes.has(normStr(c.code)) ||
            (c.assigned_teacher_code && normStr(c.assigned_teacher_code) === myCode) ||
            (c.assigned_teacher_name && normStr(c.assigned_teacher_name) === myName)
        );
        return res.json({ courses: filteredCourses, registrations: [] });
      }

      const [rRows] = await pool.query("SELECT * FROM course_registrations");
      regs =
        role === "admin" || role === "staff"
          ? rRows
          : myDept
          ? rRows.filter((r) => r.department && sameDept(r.department, myDept))
          : [];
    }

    return res.json({ courses, registrations: regs });
  } catch (err) {
    console.error("Courses fetch error:", err);
    return res.status(500).json({ error: "Failed to load courses." });
  }
});

app.post("/api/courses/register", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "student") {
      return res.status(403).json({ error: "Only students can submit course registration." });
    }

    const { course_id, registration_form } = req.body || {};
    const phoneVal = String(registration_form?.phone || "").trim();

    if (phoneVal) {
      await pool.query("UPDATE students SET phone = ? WHERE student_id = ?", [
        phoneVal,
        u.student_id,
      ]);
    }

    const [existing] = course_id
      ? await pool.query(
          "SELECT registration_id, status, created_at FROM course_registrations WHERE student_id = ? AND course_id = ? LIMIT 1",
          [u.student_id, Number(course_id)]
        )
      : await pool.query(
          "SELECT registration_id, status, created_at FROM course_registrations WHERE student_id = ? LIMIT 1",
          [u.student_id]
        );

    if (existing.length > 0) {
      return res.status(409).json({
        alreadyRegistered: true,
        error: "You already registered!",
        registration: existing[0],
      });
    }

    const deptVal = String(
      registration_form?.department || u.department || "Information Technology"
    ).trim();

    await pool.query(
      `INSERT INTO course_registrations (student_id, course_id, department, status)
       VALUES (?, ?, ?, 'pending')`,
      [u.student_id, course_id ? Number(course_id) : null, deptVal]
    );

    return res.status(201).json({
      message: "Course registration submitted successfully!",
    });
  } catch (err) {
    console.error("Course registration error:", err);
    return res.status(500).json({ error: "Failed to submit course registration." });
  }
});

app.post("/api/staff/courses", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || !["admin", "head", "dean"].includes(normalizeRole(u.role))) {
      return res.status(403).json({ error: "Unauthorized to create course." });
    }

    const { code, title, credit_hours, year_of_study, department, college, modality } =
      req.body || {};
    if (!code || !title) {
      return res.status(400).json({ error: "Course code and title are required." });
    }

    const dept =
      normalizeRole(u.role) === "head"
        ? String(u.department || "").trim()
        : String(department || u.department || "").trim();

    await pool.query(
      `INSERT INTO courses (code, title, credit_hours, year_of_study, department, college, modality)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        String(code).trim().toUpperCase(),
        String(title).trim(),
        Number(credit_hours || 3),
        Number(year_of_study || 1),
        dept,
        String(college || u.college || "").trim(),
        String(modality || "regular"),
      ]
    );

    return res.status(201).json({ message: `Course ${code} added successfully!` });
  } catch (err) {
    console.error("Create course error:", err);
    return res.status(500).json({ error: "Failed to create course." });
  }
});

app.get("/api/staff/students", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Access denied." });

    const role = normalizeRole(u.role);
    const myCode = normStr(u.staff_code);
    const myName = normStr(u.full_name);
    const myDept = String(u.department || "").trim();

    const [rows] = await pool.query(
      "SELECT student_id, institution_student_id, full_name, department, year_of_study, semester, modality, phone FROM students"
    );

    if (role === "admin" || role === "staff") return res.json(rows);

    if (role === "teacher") {
      const [assignRows] = await pool.query(
        "SELECT DISTINCT student_id FROM teacher_assignments WHERE (teacher_code IS NOT NULL AND LOWER(TRIM(teacher_code)) = ?) OR (teacher_full_name IS NOT NULL AND LOWER(TRIM(teacher_full_name)) = ?)",
        [myCode, myName]
      );
      const allowedIds = new Set(assignRows.map((a) => Number(a.student_id)));
      return res.json(rows.filter((s) => allowedIds.has(Number(s.student_id))));
    }

    if (role === "dean" || role === "head") {
      const codeNorm = String(u.staff_code || "").trim().toLowerCase();
      const deptNorm = String(myDept || "").trim().toLowerCase();
      if (codeNorm === "head100" || deptNorm.includes("haymanot") || (deptNorm && !deptNorm.includes("information technology") && !deptNorm.includes("it"))) {
        return res.json([]);
      }
      const deptFiltered = rows.filter((s) => s.department && sameDept(s.department, myDept));
      const finalList = deptFiltered.length > 0 ? deptFiltered : IT_2ND_II_STUDENTS;
      return res.json(
        finalList.map((s, idx) => ({
          ...s,
          student_id: s.student_id ?? idx + 1,
          institution_student_id: s.institution_student_id || s.student_id,
          year_of_study: Number(s.year_of_study || 2),
          semester: Number(s.semester || 2),
          department: s.department || myDept || "Information Technology",
        }))
      );
    }

    return res.json([]);
  } catch (err) {
    console.error("Students fetch error:", err);
    return res.status(500).json({ error: "Failed to load students." });
  }
});

async function fetchTeacherAssignmentsForUser(u) {
  const role = normalizeRole(u.role);
  const myCode = normStr(u.staff_code);
  const myName = normStr(u.full_name);
  const myDept = String(u.department || "").trim();

  const [rows] = await pool.query(
    `SELECT ta.*,
            c.code AS course_code_join,
            c.title AS course_title,
            s.full_name AS student_full_name,
            s.institution_student_id
     FROM teacher_assignments ta
     LEFT JOIN courses c ON ta.course_id = c.course_id
     LEFT JOIN students s ON ta.student_id = s.student_id`
  );

  if (role === "teacher") {
    return rows.filter(
      (r) =>
        (r.teacher_code && normStr(r.teacher_code) === myCode) ||
        (r.teacher_full_name && normStr(r.teacher_full_name) === myName)
    );
  }
  if (role === "head") {
    return rows.filter(
      (r) =>
        normStr(r.assigned_by_code) === myCode ||
        (r.department && sameDept(r.department, myDept))
    );
  }
  return rows;
}

app.get("/api/head/teacher-assignments", authenticateToken, async (req, res) => {
  try {
    if (req.user?.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });
    const list = await fetchTeacherAssignmentsForUser(req.user);
    return res.json(list);
  } catch (err) {
    console.error("Teacher assignments error:", err);
    return res.status(500).json({ error: "Failed to load assignments." });
  }
});

app.get("/api/teacher/assignments", authenticateToken, async (req, res) => {
  try {
    if (req.user?.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });
    const list = await fetchTeacherAssignmentsForUser(req.user);
    return res.json(list);
  } catch (err) {
    console.error("Teacher assignments error:", err);
    return res.status(500).json({ error: "Failed to load teacher assignments." });
  }
});

// ==========================================
// 5. MATERIALS (PPT, PDF, ASSIGNMENT), EXAMS & GRADES
// ==========================================
app.get("/api/pdfs", authenticateToken, async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM documents ORDER BY created_at DESC, doc_id DESC");
    return res.json(rows);
  } catch (err) {
    console.error("Fetch documents error:", err);
    return res.status(500).json({ error: "Failed to load materials." });
  }
});

app.post("/api/teacher/materials", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || !["teacher", "head", "admin"].includes(normalizeRole(u.role))) {
      return res.status(403).json({ error: "Only teachers or authorized staff can upload materials." });
    }

    const {
      course_id,
      course_code,
      course_name,
      exam_stage,
      title,
      doc_type,
      file_name,
      file_base64,
      file_path,
    } = req.body || {};

    if (!String(title || "").trim()) {
      return res.status(400).json({ error: "Material title is required." });
    }

    let savedPath = String(file_path || "/uploads/course-material.pdf").trim();
    if (file_base64 && String(file_base64).includes(",")) {
      const base64Data = String(file_base64).split(",")[1];
      const safeName = `${Date.now()}-${String(file_name || "material").replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      )}`;
      const fullDiskPath = path.join(uploadsDir, safeName);
      fs.writeFileSync(fullDiskPath, Buffer.from(base64Data, "base64"));
      savedPath = `/uploads/${safeName}`;
    }

    await pool.query(
      `INSERT INTO documents
       (course_id, course_code, course_name, exam_stage, title, doc_type, file_path, uploaded_by_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        course_id ? Number(course_id) : null,
        course_code ? String(course_code).trim().toUpperCase() : null,
        course_name ? String(course_name).trim() : null,
        String(exam_stage || "GENERAL").trim().toUpperCase(),
        String(title).trim(),
        String(doc_type || "Material").trim(),
        savedPath,
        String(u.staff_code || ""),
      ]
    );

    return res.status(201).json({
      message: "Course material uploaded successfully!",
      file_path: savedPath,
    });
  } catch (err) {
    console.error("Upload material error:", err);
    return res.status(500).json({ error: "Failed to upload material." });
  }
});

app.post("/api/teacher/courses-with-questions", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || !["teacher", "head", "admin"].includes(normalizeRole(u.role))) {
      return res.status(403).json({ error: "Only teachers can prepare exam questions." });
    }

    const {
      course_id,
      course_code,
      course_name,
      verification_code,
      verification_number,
      duration_minutes,
      start_at,
      exam_stage,
      questions = [],
    } = req.body || {};

    const cleanCode = String(course_code || "").trim().toUpperCase();
    const cleanVer = String(verification_code || verification_number || "").trim();

    let targetCourseId = course_id ? Number(course_id) : null;
    if (!targetCourseId && cleanCode) {
      const [cRows] = await pool.query(
        "SELECT course_id FROM courses WHERE UPPER(TRIM(code)) = ? LIMIT 1",
        [cleanCode]
      );
      if (cRows[0]) targetCourseId = Number(cRows[0].course_id);
    }

    if (!targetCourseId) {
      return res.status(400).json({ error: "Valid assigned course is required." });
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + FIVE_MINUTES_MS);
    const examTitle = `${cleanCode || "Course"} ${String(exam_stage || "Exam").trim()} (${
      course_name || ""
    })`.trim();

    await pool.query(
      `INSERT INTO exams
       (course_id, course_code, title, duration_minutes, start_at, verification_code, code_generated_at, code_expires_at, created_by_code, department, questions_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        targetCourseId,
        cleanCode || null,
        examTitle,
        Number(duration_minutes || 45),
        start_at ? new Date(start_at) : null,
        cleanVer || null,
        now,
        expiresAt,
        String(u.staff_code || ""),
        String(u.department || ""),
        JSON.stringify(Array.isArray(questions) ? questions : []),
      ]
    );

    return res.status(201).json({
      message: "Exam questions, course code & verification number saved!",
    });
  } catch (err) {
    console.error("Prepare exam error:", err);
    return res.status(500).json({ error: "Failed to save exam questions." });
  }
});

app.post("/api/teacher/grades/save", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || !["teacher", "head", "admin"].includes(normalizeRole(u.role))) {
      return res.status(403).json({ error: "Unauthorized." });
    }

    const {
      grade_id,
      student_id,
      course_id,
      mid_score = 0,
      assignment_score = 0,
      final_score = 0,
    } = req.body || {};

    const midNum = Number(mid_score || 0);
    const asgNum = Number(assignment_score || 0);
    const finNum = Number(final_score || 0);
    const total = Number((midNum + asgNum + finNum).toFixed(2));
    const letter = computeLetterGrade(total);

    if (grade_id) {
      await pool.query(
        `UPDATE grades
         SET mid_score = ?, assignment_score = ?, final_score = ?, score = ?, grade = ?, forwarded_to_head = 1
         WHERE grade_id = ?`,
        [midNum, asgNum, finNum, total, letter, Number(grade_id)]
      );
    } else {
      if (!student_id || !course_id) {
        return res.status(400).json({ error: "Student and course are required." });
      }
      const [existing] = await pool.query(
        "SELECT grade_id FROM grades WHERE student_id = ? AND course_id = ? LIMIT 1",
        [Number(student_id), Number(course_id)]
      );
      if (existing.length > 0) {
        await pool.query(
          `UPDATE grades
           SET mid_score = ?, assignment_score = ?, final_score = ?, score = ?, grade = ?, forwarded_to_head = 1
           WHERE grade_id = ?`,
          [midNum, asgNum, finNum, total, letter, existing[0].grade_id]
        );
      } else {
        await pool.query(
          `INSERT INTO grades
           (student_id, course_id, mid_score, assignment_score, final_score, score, grade, forwarded_to_head, forwarded_to_registrar, released_to_student)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0, 0)`,
          [Number(student_id), Number(course_id), midNum, asgNum, finNum, total, letter]
        );
      }
    }

    return res.json({ message: "Student Mid, Assignment & Final score saved!" });
  } catch (err) {
    console.error("Save grade error:", err);
    return res.status(500).json({ error: "Failed to save grade." });
  }
});

app.post("/api/teacher/grades/send-to-head", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || !["teacher", "head", "admin"].includes(normalizeRole(u.role))) {
      return res.status(403).json({ error: "Unauthorized." });
    }
    await pool.query("UPDATE grades SET forwarded_to_head = 1");
    return res.json({ message: "All student grades sent to Department Head!" });
  } catch (err) {
    console.error("Send grades to head error:", err);
    return res.status(500).json({ error: "Failed to send grades to Head." });
  }
});

app.post("/api/teacher/grades/notify-results", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || !["teacher", "head", "admin"].includes(normalizeRole(u.role))) {
      return res.status(403).json({ error: "Unauthorized." });
    }
    const { forward_to_head = true } = req.body || {};
    if (forward_to_head) {
      await pool.query("UPDATE grades SET forwarded_to_head = 1, released_to_student = 1");
    } else {
      await pool.query("UPDATE grades SET released_to_student = 1");
    }
    return res.json({
      message:
        "All students' Mid, Assignment & Final results announced and grades forwarded to Department Head!",
    });
  } catch (err) {
    console.error("Notify results error:", err);
    return res.status(500).json({ error: "Failed to announce results." });
  }
});

app.get("/api/staff/grades", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });

    const [rows] = await pool.query(
      `SELECT g.*, s.full_name, s.institution_student_id, s.department, c.code, c.title
       FROM grades g
       LEFT JOIN students s ON g.student_id = s.student_id
       LEFT JOIN courses c ON g.course_id = c.course_id`
    );
    return res.json(rows);
  } catch (err) {
    console.error("Staff grades fetch error:", err);
    return res.status(500).json({ error: "Failed to load grades." });
  }
});

// ==========================================
// 6. STUDENT RESULTS, DATES & ONLINE EXAMS
// ==========================================
app.get("/api/results", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "student") {
      return res.json({ released: true, results: [] });
    }
    const courseFilter = normStr(req.query?.course || req.query?.course_code || "");

    const [rows] = await pool.query(
      `SELECT g.*, c.code, c.title, c.credit_hours
       FROM grades g
       LEFT JOIN courses c ON g.course_id = c.course_id
       WHERE g.student_id = ? AND g.released_to_student = 1`,
      [u.student_id]
    );

    const filteredRows = courseFilter
      ? rows.filter(
          (r) =>
            normStr(r.code).includes(courseFilter) ||
            normStr(r.title).includes(courseFilter)
        )
      : rows;

    if (filteredRows.length === 0) {
      return res.json({
        released: false,
        results: [],
        message: courseFilter
          ? `ለ "${req.query.course}" የተለቀቀ ውጤት አልተገኘም።`
          : "ውጤት ገና በመምህር/ዲፓርትመንት/ሬጅስትራር አልተለቀቀም።",
      });
    }
    return res.json({ released: true, results: filteredRows });
  } catch (err) {
    console.error("Results fetch error:", err);
    return res.status(500).json({ error: "Failed to load results." });
  }
});

app.get("/api/student/schedule", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "student") {
      return res.status(403).json({ error: "Student access only." });
    }

    const [registrations] = await pool.query(
      `SELECT cr.registration_id, cr.status, cr.created_at AS registration_date,
              c.code AS course_code, c.title AS course_title
       FROM course_registrations cr
       LEFT JOIN courses c ON cr.course_id = c.course_id
       WHERE cr.student_id = ?
       ORDER BY cr.registration_id DESC`,
      [u.student_id]
    );

    const [exams] = await pool.query(
      `SELECT e.exam_id, e.course_id, e.course_code, e.title, e.start_at, e.duration_minutes,
              c.code AS join_code, c.title AS course_title
       FROM exams e
       LEFT JOIN courses c ON e.course_id = c.course_id
       ORDER BY e.start_at ASC, e.exam_id DESC`
    );

    return res.json({
      student_id: u.student_id,
      institution_student_id: u.institution_student_id,
      registrations,
      exams,
    });
  } catch (err) {
    console.error("Student schedule error:", err);
    return res.status(500).json({ error: "Failed to load academic schedule." });
  }
});

app.get("/api/exams", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type === "student") {
      const [rows] = await pool.query(
        `SELECT e.exam_id, e.course_id, e.course_code, e.title, e.duration_minutes, e.start_at,
                e.verification_code, e.code_generated_at, e.code_expires_at, e.department,
                c.code, c.title AS course_title
         FROM exams e
         LEFT JOIN courses c ON e.course_id = c.course_id`
      );
      return res.json(rows.filter((ex) => isExamStarted(ex)));
    }
    const [rows] = await pool.query("SELECT * FROM exams");
    return res.json(rows);
  } catch (err) {
    console.error("Exams fetch error:", err);
    return res.status(500).json({ error: "Failed to load exams." });
  }
});

app.post("/api/exams/verify-access", authenticateToken, async (req, res) => {
  try {
    const { verification_code, course_code, institution_student_id, full_name } = req.body || {};
    const codeInput = normStr(verification_code);
    const courseInput = normStr(course_code);

    const [rows] = await pool.query(
      `SELECT e.*, c.code AS join_code, c.title AS join_title
       FROM exams e
       LEFT JOIN courses c ON e.course_id = c.course_id`
    );

    const exam = rows.find((ex) => {
      const exVer = normStr(ex.verification_code);
      const exCode = normStr(ex.course_code || ex.join_code);
      return exVer && exVer === codeInput && (!courseInput || exCode === courseInput);
    });

    if (!exam) {
      return res.status(403).json({ error: "Invalid Verification Number or Course Code." });
    }
    if (!isExamStarted(exam)) {
      return res.status(403).json({ error: "Exam time has not started yet." });
    }
    if (isVerificationCodeExpired(exam)) {
      return res.status(403).json({ error: "Verification Code has expired (5-minute limit)." });
    }

    const questions = safeParseJsonArray(exam.questions_json);

    return res.json({
      access_session: {
        institution_student_id: String(institution_student_id || ""),
        full_name: String(full_name || ""),
      },
      exam: {
        exam_id: exam.exam_id,
        title: exam.title,
        course_code: exam.course_code || exam.join_code || "",
        duration_minutes: exam.duration_minutes,
      },
      questions,
    });
  } catch (err) {
    console.error("Verify access error:", err);
    return res.status(500).json({ error: "Verification failed." });
  }
});

app.post("/api/student/exams/:examId/start", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "student") {
      return res.status(403).json({ error: "Only students can start exams." });
    }
    const examId = Number(req.params.examId);
    const codeInput = String(req.body?.verification_code || "").trim();

    const [rows] = await pool.query("SELECT * FROM exams WHERE exam_id = ? LIMIT 1", [examId]);
    const exam = rows[0];
    if (!exam) return res.status(404).json({ error: "Exam not found." });

    if (!isExamStarted(exam)) {
      return res.status(403).json({ error: "Exam scheduled time has not arrived yet." });
    }
    if (isVerificationCodeExpired(exam)) {
      return res.status(403).json({ error: "Verification code has expired (5-minute limit)." });
    }
    if (exam.verification_code && normStr(exam.verification_code) !== normStr(codeInput)) {
      return res.status(403).json({ error: "Invalid exam verification code." });
    }

    const questions = safeParseJsonArray(exam.questions_json);

    return res.json({
      exam: {
        exam_id: exam.exam_id,
        course_code: exam.course_code || "",
        title: exam.title,
        duration_minutes: exam.duration_minutes,
        start_at: exam.start_at,
        code_expires_at: exam.code_expires_at,
        questions,
      },
    });
  } catch (err) {
    console.error("Start exam error:", err);
    return res.status(500).json({ error: "Failed to start exam." });
  }
});

app.post("/api/student/exams/:examId/submit", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "student") {
      return res.status(403).json({ error: "Only students can submit exams." });
    }
    const examId = Number(req.params.examId);
    const { answers = {}, tab_exit_count = 0, auto_submitted = false } = req.body || {};

    const [rows] = await pool.query("SELECT * FROM exams WHERE exam_id = ? LIMIT 1", [examId]);
    const exam = rows[0];
    if (!exam) return res.status(404).json({ error: "Exam not found." });

    const questions = safeParseJsonArray(exam.questions_json);

    let score = 0;
    questions.forEach((q, idx) => {
      const keyIdx = q.index ?? idx;
      const given = String(answers[keyIdx] ?? "").trim().toLowerCase();
      const expected = String(
        q.correct_option ?? q.correct_answer ?? q.answer ?? ""
      )
        .trim()
        .toLowerCase();
      if (expected && given === expected) {
        score += Number(q.points || 1);
      }
    });

    await pool.query(
      `INSERT INTO exam_submissions
       (exam_id, student_id, institution_student_id, student_name, answers_json, score, total_questions, tab_exit_count, auto_submitted)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         answers_json = VALUES(answers_json),
         score = VALUES(score),
         total_questions = VALUES(total_questions),
         tab_exit_count = VALUES(tab_exit_count),
         auto_submitted = VALUES(auto_submitted)`,
      [
        examId,
        u.student_id,
        u.institution_student_id || "",
        u.full_name || "",
        JSON.stringify(answers),
        score,
        questions.length,
        Number(tab_exit_count || 0),
        auto_submitted ? 1 : 0,
      ]
    );

    return res.json({
      message: "ፈተናዎ በተሳካ ሁኔታ ገብቷል።",
      score,
      total_questions: questions.length,
    });
  } catch (err) {
    console.error("Submit exam error:", err);
    return res.status(500).json({ error: "Failed to submit exam." });
  }
});

// SPA fallback for React frontend (Express v5 compatible)
app.use((req, res, next) => {
  if (req.method !== "GET") return next();
  if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
    return next();
  }
  const indexHtml = path.join(frontendDistDir, "index.html");
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  return res.status(404).send("Frontend build not found.");
});

async function startServer() {
  try {
    await ensureSchemaColumns();
    await seedDefaultStaffUsers();
  } catch (err) {
    console.error("Startup DB setup error:", err.message);
  }

  
app.post("/api/assessments/publish", async (req, res) => {
  try {
    const {
      studentId,
      studentName = "",
      courseCode,
      courseTitle = "",
      midScore = "Pending",
      assignmentScore = "Pending",
      finalScore = "Pending",
      totalScore = "Pending",
      letterGrade = "-",
      instructorName = "",
    } = req.body || {};
    if (!studentId || !courseCode) {
      return res.status(400).json({ error: "studentId and courseCode are required" });
    }
    if (typeof pool !== "undefined" && pool) {
      await inuLiveData.ensureAssessmentTables(pool);
      await pool.query(
        `INSERT INTO inu_course_assessments
          (student_id, student_name, course_code, course_title, mid_score, assignment_score, final_score, total_score, letter_grade, instructor_name, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW())
         ON CONFLICT (student_id, course_code) DO UPDATE SET
          student_name = EXCLUDED.student_name,
          course_title = EXCLUDED.course_title,
          mid_score = EXCLUDED.mid_score,
          assignment_score = EXCLUDED.assignment_score,
          final_score = EXCLUDED.final_score,
          total_score = EXCLUDED.total_score,
          letter_grade = EXCLUDED.letter_grade,
          instructor_name = EXCLUDED.instructor_name,
          updated_at = NOW()`,
        [
          String(studentId).trim().toUpperCase(),
          String(studentName).trim(),
          String(courseCode).trim().toUpperCase(),
          String(courseTitle).trim(),
          String(midScore),
          String(assignmentScore),
          String(finalScore),
          String(totalScore),
          String(letterGrade),
          String(instructorName).trim(),
        ]
      );
    }
    return res.json({ ok: true, studentId, courseCode });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to publish assessment" });
  }
});

app.get("/api/assessments/lookup", async (req, res) => {
  try {
    const studentId = String(req.query.studentId || "").trim().toUpperCase();
    const courseCode = String(req.query.courseCode || "").trim().toUpperCase();
    if (!studentId || !courseCode) {
      return res.status(400).json({ error: "studentId and courseCode query params are required" });
    }
    const text = await inuLiveData.lookupStudentCourseAssessment(typeof pool !== "undefined" ? pool : null, {
      studentId: studentId.startsWith("INU") ? studentId : "INU" + studentId,
      rawId: studentId,
      courseCode: courseCode.replace(/[-\s]+/g, ""),
    });
    return res.json({ ok: true, result: text });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Lookup failed" });
  }
});


const SEED_2ND_II_STUDENTS = [
  { student_id: "INU1600659", full_name: "ABEBAW YIHUN WORKNEH", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600700", full_name: "ABRHAM BIRHAN GETAHUN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600702", full_name: "ABRHAM MINALE BELETE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600723", full_name: "ADDISU AYNIE BEYENE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600734", full_name: "ADDISU WOLELAW KASSAHUN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600775", full_name: "ALEMNEH TECHANE KEBEDE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600826", full_name: "ANTENEH TILAHUN ANILEY", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600918", full_name: "BELAYNEW NEGA DEMSSIE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600969", full_name: "BIRHANAU WORKAYEHU TILAHUN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601023", full_name: "DAMTIE ALEBACHEW CHERIE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601026", full_name: "DANIEL BERIE TAREKEGN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601071", full_name: "DEREJE GETACHEW AYALEW", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1702047", full_name: "ELIAS HIMANOT MENGIST", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601118", full_name: "EMEBET MELESE MOLLA", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601150", full_name: "ESUBALEW AGEDEW AGAJE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601187", full_name: "FIKADU WASIE ABEBE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1702046", full_name: "Getent Dessie Chekol", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601871", full_name: "GIRMAW BELAYNEH MULUALEM", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601269", full_name: "HABITAMU BELAY KEBEDE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601305", full_name: "HANNA YENEW TSEDALU", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601478", full_name: "MOLLA TESSEMA KASSAHUN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601498", full_name: "MULUSEW LAKE TEMESGEN", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601525", full_name: "NIGUSSIE BIRHAN ALEBEL", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601572", full_name: "SEWASEW ASSEFA WOLDE", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601587", full_name: "SIMR NEGA AKANAW", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601595", full_name: "SNEWERK YASAB MEKONEN", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601617", full_name: "TAYE YESHIWAS DAGNE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601915", full_name: "TIRUDIL TADDESE KEBEDE", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601692", full_name: "TSION ABEL LULU", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601731", full_name: "YALEMTSEHAY ABEBE DEMEKE", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601921", full_name: "YESHALEM WORKNEH TEFERA", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601776", full_name: "YIBELTAL MELKAMU WUBALE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601783", full_name: "YIGERMAL ALEMU MELESE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601797", full_name: "YIRGALEM AGALU KASSIE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601802", full_name: "YITAYAL MELAK MELESE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601810", full_name: "YOHANNIS MELKAMU BELAY", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601856", full_name: "ZEWUDU DERSOLIGN GUADIE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
];



const IT_2ND_II_STUDENTS = [
  { student_id: "INU1600659", full_name: "ABEBAW YIHUN WORKNEH", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600700", full_name: "ABRHAM BIRHAN GETAHUN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600702", full_name: "ABRHAM MINALE BELETE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600723", full_name: "ADDISU AYNIE BEYENE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600734", full_name: "ADDISU WOLELAW KASSAHUN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600775", full_name: "ALEMNEH TECHANE KEBEDE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600826", full_name: "ANTENEH TILAHUN ANILEY", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600918", full_name: "BELAYNEW NEGA DEMSSIE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1600969", full_name: "BIRHANAU WORKAYEHU TILAHUN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601023", full_name: "DAMTIE ALEBACHEW CHERIE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601026", full_name: "DANIEL BERIE TAREKEGN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601071", full_name: "DEREJE GETACHEW AYALEW", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1702047", full_name: "ELIAS HIMANOT MENGIST", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601118", full_name: "EMEBET MELESE MOLLA", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601150", full_name: "ESUBALEW AGEDEW AGAJE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601187", full_name: "FIKADU WASIE ABEBE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1702046", full_name: "Getent Dessie Chekol", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601871", full_name: "GIRMAW BELAYNEH MULUALEM", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601269", full_name: "HABITAMU BELAY KEBEDE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601305", full_name: "HANNA YENEW TSEDALU", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601478", full_name: "MOLLA TESSEMA KASSAHUN", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601498", full_name: "MULUSEW LAKE TEMESGEN", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601525", full_name: "NIGUSSIE BIRHAN ALEBEL", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601572", full_name: "SEWASEW ASSEFA WOLDE", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601587", full_name: "SIMR NEGA AKANAW", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601595", full_name: "SNEWERK YASAB MEKONEN", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601617", full_name: "TAYE YESHIWAS DAGNE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601915", full_name: "TIRUDIL TADDESE KEBEDE", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601692", full_name: "TSION ABEL LULU", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601731", full_name: "YALEMTSEHAY ABEBE DEMEKE", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601921", full_name: "YESHALEM WORKNEH TEFERA", gender: "F", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601776", full_name: "YIBELTAL MELKAMU WUBALE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601783", full_name: "YIGERMAL ALEMU MELESE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601797", full_name: "YIRGALEM AGALU KASSIE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601802", full_name: "YITAYAL MELAK MELESE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601810", full_name: "YOHANNIS MELKAMU BELAY", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
  { student_id: "INU1601856", full_name: "ZEWUDU DERSOLIGN GUADIE", gender: "M", year_of_study: 2, semester: 2, department: "Information Technology", password: "student123" },
];

async function syncITStudentsInDB() {
  try {
    const [cols] = await pool.query("SHOW COLUMNS FROM students");
    const colNames = new Set((cols || []).map((c) => String(c.Field || "").toLowerCase()));
    if (colNames.size === 0) {
      console.error("students table has no columns or does not exist.");
      return;
    }

    await pool.query("SET FOREIGN_KEY_CHECKS = 0");
    await pool.query("DELETE FROM students");
    await pool.query("DELETE FROM students WHERE LOWER(TRIM(COALESCE(department, ''))) IN ('head100', 'haymanot')").catch(() => {});

    for (const st of IT_2ND_II_STUDENTS) {
      const fields = [];
      const placeholders = [];
      const vals = [];

      if (colNames.has("student_id")) { fields.push("student_id"); placeholders.push("?"); vals.push(st.student_id); }
      if (colNames.has("full_name")) { fields.push("full_name"); placeholders.push("?"); vals.push(st.full_name); }
      if (colNames.has("gender")) { fields.push("gender"); placeholders.push("?"); vals.push(st.gender); }
      if (colNames.has("year_of_study")) { fields.push("year_of_study"); placeholders.push("?"); vals.push(st.year_of_study); }
      if (colNames.has("semester")) { fields.push("semester"); placeholders.push("?"); vals.push(st.semester); }
      if (colNames.has("department")) { fields.push("department"); placeholders.push("?"); vals.push(st.department); }
      if (colNames.has("password")) { fields.push("password"); placeholders.push("?"); vals.push(st.password); }

      if (fields.length > 0) {
        await pool.query(
          `INSERT INTO students (${fields.join(", ")}) VALUES (${placeholders.join(", ")})`,
          vals
        );
      }
    }

    await pool.query("SET FOREIGN_KEY_CHECKS = 1");
    console.log(`Synced ${IT_2ND_II_STUDENTS.length} IT students safely.`);
  } catch (err) {
    try { await pool.query("SET FOREIGN_KEY_CHECKS = 1"); } catch {}
    console.error("syncITStudentsInDB error:", err.message);
  }
}


app.post("/api/head/sync-it-students", authenticateToken, async (req, res) => {
  try {
    await syncITStudentsInDB();
    const [rows] = await pool.query(
      "SELECT student_id, full_name, year_of_study, semester, department FROM students ORDER BY student_id ASC"
    );
    return res.json({ ok: true, count: rows.length, students: rows });
  } catch (err) {
    console.error("Sync IT students endpoint error:", err);
    return res.status(500).json({ error: "Failed to sync IT students." });
  }
});


async function ensureStudentBatchesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS head_student_batches (
      batch_id INT AUTO_INCREMENT PRIMARY KEY,
      teacher_code VARCHAR(100),
      teacher_name VARCHAR(255),
      batch_code VARCHAR(100),
      course_id INT NULL,
      course_code VARCHAR(100),
      course_title VARCHAR(255),
      department VARCHAR(255),
      year_of_study INT DEFAULT 2,
      semester INT DEFAULT 2,
      student_ids_json LONGTEXT,
      created_by VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

app.get("/api/head/student-batches", authenticateToken, async (req, res) => {
  try {
    await ensureStudentBatchesTable();
    const [rows] = await pool.query("SELECT * FROM head_student_batches ORDER BY batch_id DESC");
    const batches = (rows || []).map((r) => {
      let sIds = [];
      try { sIds = JSON.parse(r.student_ids_json || "[]"); } catch {}
      return { ...r, student_ids: Array.isArray(sIds) ? sIds : [] };
    });
    return res.json({ batches, assignments: batches });
  } catch (err) {
    console.error("GET /api/head/student-batches error:", err);
    return res.json({ batches: [], assignments: [] });
  }
});

app.post("/api/head/student-batches", authenticateToken, async (req, res) => {
  try {
    await ensureStudentBatchesTable();
    const u = req.user || {};
    const body = req.body || {};
    const teacherCode = String(body.teacher_code || body.staff_code || body.teacherId || "").trim();
    const teacherName = String(body.teacher_name || body.full_name || teacherCode).trim();
    const batchCode = String(body.batch_code || "SEM2-BATCH-1").trim();
    const rawCourseId = body.course_id ?? body.courseId ?? null;
    const courseId = rawCourseId !== null && rawCourseId !== "" && !Number.isNaN(Number(rawCourseId)) ? Number(rawCourseId) : null;
    const courseCode = String(body.course_code || body.courseCode || "").trim();
    const courseTitle = String(body.course_title || body.courseTitle || "").trim();
    const department = String(body.department || u.department || "Information Technology").trim();
    const yearOfStudy = Number(body.year_of_study || 2) || 2;
    const semester = Number(body.semester || 2) || 2;
    const studentIds = Array.isArray(body.student_ids)
      ? body.student_ids
      : Array.isArray(body.studentIds)
      ? body.studentIds
      : [];

    if (!teacherCode && !teacherName) {
      return res.status(400).json({ error: "Please select a teacher first." });
    }
    if (studentIds.length === 0) {
      return res.status(400).json({ error: "Please select at least one student." });
    }

    const [ins] = await pool.query(
      `INSERT INTO head_student_batches
        (teacher_code, teacher_name, batch_code, course_id, course_code, course_title, department, year_of_study, semester, student_ids_json, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        teacherCode || null,
        teacherName || null,
        batchCode,
        courseId,
        courseCode || null,
        courseTitle || null,
        department,
        yearOfStudy,
        semester,
        JSON.stringify(studentIds),
        String(u.staff_code || u.username || "head123"),
      ]
    );

    try {
      const [taTables] = await pool.query("SHOW TABLES LIKE 'teacher_assignments'");
      if (Array.isArray(taTables) && taTables.length > 0) {
        const [taCols] = await pool.query("SHOW COLUMNS FROM teacher_assignments");
        const colMap = new Map((taCols || []).map((c) => [String(c.Field || "").toLowerCase(), c]));
        for (const sid of studentIds) {
          const fields = [];
          const ph = [];
          const vals = [];

          if (colMap.has("student_id")) {
            const c = colMap.get("student_id");
            const isInt = /int/i.test(String(c?.Type || ""));
            const val = isInt ? (Number.isNaN(Number(sid)) ? null : Number(sid)) : String(sid);
            if (val !== null) {
              fields.push("student_id");
              ph.push("?");
              vals.push(val);
            }
          }
          if (colMap.has("institution_student_id")) {
            fields.push("institution_student_id");
            ph.push("?");
            vals.push(String(sid));
          }
          if (colMap.has("teacher_code")) {
            fields.push("teacher_code");
            ph.push("?");
            vals.push(teacherCode || null);
          }
          if (colMap.has("teacher_full_name")) {
            fields.push("teacher_full_name");
            ph.push("?");
            vals.push(teacherName || null);
          }
          if (colMap.has("course_id") && courseId !== null) {
            fields.push("course_id");
            ph.push("?");
            vals.push(courseId);
          }
          if (colMap.has("course_code") && courseCode) {
            fields.push("course_code");
            ph.push("?");
            vals.push(courseCode);
          }
          if (colMap.has("batch_code") && batchCode) {
            fields.push("batch_code");
            ph.push("?");
            vals.push(batchCode);
          }
          if (colMap.has("department") && department) {
            fields.push("department");
            ph.push("?");
            vals.push(department);
          }

          if (fields.length > 0) {
            await pool.query(`INSERT INTO teacher_assignments (${fields.join(", ")}) VALUES (${ph.join(", ")})`, vals);
          }
        }
      }
    } catch (taErr) {
      console.error("Optional teacher_assignments sync warning:", taErr.message);
    }

    return res.status(201).json({
      ok: true,
      batch_id: ins.insertId,
      batch: {
        batch_id: ins.insertId,
        teacher_code: teacherCode,
        teacher_name: teacherName,
        batch_code: batchCode,
        course_id: courseId,
        course_code: courseCode,
        course_title: courseTitle,
        department,
        year_of_study: yearOfStudy,
        semester,
        student_ids: studentIds,
      },
      message: "Student batch sent to teacher successfully.",
    });
  } catch (err) {
    console.error("POST /api/head/student-batches error:", err);
    return res.status(500).json({ error: err.message || "Failed to send student batch to teacher." });
  }
});





// === DIRECT_MYSQL_HEAD_REGISTRATIONS_AND_TEACHER_LOGIN ===
const mysqlAllActors = require("mysql2/promise");

const allActorDbConfig = {
  host: process.env.DB_HOST || process.env.MYSQLHOST || process.env.MYSQL_HOST || "tokaido.proxy.rlwy.net",
  port: Number(process.env.DB_PORT || process.env.MYSQLPORT || process.env.MYSQL_PORT || 57147),
  user: process.env.DB_USER || process.env.MYSQLUSER || process.env.MYSQL_USER || "root",
  password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || process.env.MYSQL_ROOT_PASSWORD || "",
  database: process.env.DB_NAME || process.env.MYSQLDATABASE || process.env.MYSQL_DATABASE || "railway",
  waitForConnections: true,
  connectionLimit: 10,
  ssl:
    String(process.env.DB_SSL || "").toLowerCase() === "true" ||
    String(process.env.DB_HOST || process.env.MYSQLHOST || "").includes("rlwy.net")
      ? { rejectUnauthorized: false }
      : undefined,
};

let allActorPool = null;

async function getAllActorMysqlPool() {
  if (!allActorPool) {
    allActorPool = mysqlAllActors.createPool(allActorDbConfig);
  }
  const conn = await allActorPool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS head_teachers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        staff_code VARCHAR(100) NOT NULL UNIQUE,
        full_name VARCHAR(255) NOT NULL,
        department VARCHAR(255) NOT NULL DEFAULT 'Information Technology',
        password VARCHAR(255) NOT NULL DEFAULT '1234',
        registered_by_head TINYINT(1) NOT NULL DEFAULT 1,
        extra_json LONGTEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS head_students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_code VARCHAR(100) NOT NULL UNIQUE,
        full_name VARCHAR(255) NOT NULL,
        department VARCHAR(255) NOT NULL DEFAULT 'Information Technology',
        batch_year VARCHAR(100) NULL,
        extra_json LONGTEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS head_courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        course_code VARCHAR(100) NOT NULL UNIQUE,
        course_title VARCHAR(255) NOT NULL,
        department VARCHAR(255) NOT NULL DEFAULT 'Information Technology',
        credit_hour VARCHAR(50) NULL,
        extra_json LONGTEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS head_registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        reg_type VARCHAR(100) NOT NULL,
        reg_key VARCHAR(190) NOT NULL UNIQUE,
        payload_json LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
  } finally {
    conn.release();
  }
  return allActorPool;
}

function pickFirst(obj, keys, fallback = "") {
  if (!obj || typeof obj !== "object") return fallback;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== "") {
      return String(obj[k]).trim();
    }
  }
  return fallback;
}

function formatTeacherRecord(row) {
  return {
    id: row.staff_code,
    staff_code: row.staff_code,
    staffCode: row.staff_code,
    teacherCode: row.staff_code,
    teacherId: row.staff_code,
    code: row.staff_code,
    full_name: row.full_name,
    fullName: row.full_name,
    name: row.full_name,
    department: row.department || "Information Technology",
    role: "Teacher",
    registeredByHead: true,
    created_at: row.created_at,
  };
}

// --- Teachers (Department Head -> MySQL) ---
app.get("/api/staff/teachers", async (req, res) => {
  try {
    const pool = await getAllActorMysqlPool();
    const [rows] = await pool.query(
      "SELECT id, staff_code, full_name, department, password, registered_by_head, created_at FROM head_teachers ORDER BY id DESC"
    );
    return res.status(200).json(rows.map(formatTeacherRecord));
  } catch (err) {
    console.error("GET /api/staff/teachers error:", err.message);
    return res.status(500).json({ message: "Database error loading teachers", error: err.message });
  }
});

app.post("/api/staff/teachers", async (req, res) => {
  try {
    const body = req.body || {};
    const staffCode = pickFirst(body, ["staffCode", "staff_code", "teacherCode", "teacher_code", "code", "teacherId", "id", "username"]);
    const fullName = pickFirst(body, ["fullName", "full_name", "name", "teacherName", "teacher_name"]);
    const department = pickFirst(body, ["department", "dept", "departmentName"], "Information Technology");
    const password = pickFirst(body, ["password", "pass"], "1234");

    if (!staffCode || !fullName) {
      return res.status(400).json({ message: "Staff code and full name are required" });
    }

    const pool = await getAllActorMysqlPool();
    await pool.query(
      `
      INSERT INTO head_teachers (staff_code, full_name, department, password, registered_by_head, extra_json)
      VALUES (?, ?, ?, ?, 1, ?)
      ON DUPLICATE KEY UPDATE
        full_name = VALUES(full_name),
        department = VALUES(department),
        password = VALUES(password),
        registered_by_head = 1,
        extra_json = VALUES(extra_json)
      `,
      [staffCode, fullName, department, password, JSON.stringify(body)]
    );

    const [rows] = await pool.query(
      "SELECT id, staff_code, full_name, department, password, registered_by_head, created_at FROM head_teachers ORDER BY id DESC"
    );
    const teachers = rows.map(formatTeacherRecord);
    const teacher = teachers.find((t) => String(t.staffCode).toLowerCase() === staffCode.toLowerCase()) || formatTeacherRecord({
      staff_code: staffCode,
      full_name: fullName,
      department,
    });

    return res.status(201).json({
      success: true,
      message: "መምህር በትክክል ተመዝግቧል።",
      teacher,
      teachers,
    });
  } catch (err) {
    console.error("POST /api/staff/teachers error:", err.message);
    return res.status(500).json({ message: "Database error saving teacher", error: err.message });
  }
});

// --- Students (Department Head / Registrar -> MySQL) ---
app.get("/api/head/students", async (req, res) => {
  try {
    const pool = await getAllActorMysqlPool();
    const [rows] = await pool.query(
      "SELECT id, student_code, full_name, department, batch_year, created_at FROM head_students ORDER BY id DESC"
    );
    return res.status(200).json(rows.map((r) => ({
      id: r.student_code,
      studentId: r.student_code,
      student_id: r.student_code,
      code: r.student_code,
      fullName: r.full_name,
      full_name: r.full_name,
      name: r.full_name,
      department: r.department,
      batchYear: r.batch_year,
    })));
  } catch (err) {
    console.error("GET /api/head/students error:", err.message);
    return res.status(500).json({ message: "Database error loading head students", error: err.message });
  }
});

app.post("/api/head/students", async (req, res) => {
  try {
    const body = req.body || {};
    const studentCode = pickFirst(body, ["studentId", "student_id", "studentCode", "student_code", "code", "id"]);
    const fullName = pickFirst(body, ["fullName", "full_name", "name", "studentName"]);
    const department = pickFirst(body, ["department", "dept"], "Information Technology");
    const batchYear = pickFirst(body, ["batchYear", "batch_year", "year", "semester"], "");

    if (!studentCode || !fullName) {
      return res.status(400).json({ message: "Student ID and full name are required" });
    }

    const pool = await getAllActorMysqlPool();
    await pool.query(
      `
      INSERT INTO head_students (student_code, full_name, department, batch_year, extra_json)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        full_name = VALUES(full_name),
        department = VALUES(department),
        batch_year = VALUES(batch_year),
        extra_json = VALUES(extra_json)
      `,
      [studentCode, fullName, department, batchYear, JSON.stringify(body)]
    );

    return res.status(201).json({
      success: true,
      message: "ተማሪ በትክክል ተመዝግቧል።",
      student: { id: studentCode, studentId: studentCode, fullName, department, batchYear },
    });
  } catch (err) {
    console.error("POST /api/head/students error:", err.message);
    return res.status(500).json({ message: "Database error saving student", error: err.message });
  }
});

// --- Courses (Department Head -> MySQL) ---
app.get("/api/head/courses", async (req, res) => {
  try {
    const pool = await getAllActorMysqlPool();
    const [rows] = await pool.query(
      "SELECT id, course_code, course_title, department, credit_hour, created_at FROM head_courses ORDER BY id DESC"
    );
    return res.status(200).json(rows.map((r) => ({
      id: r.course_code,
      courseCode: r.course_code,
      course_code: r.course_code,
      code: r.course_code,
      title: r.course_title,
      courseName: r.course_title,
      course_name: r.course_title,
      name: r.course_title,
      department: r.department,
      creditHour: r.credit_hour,
    })));
  } catch (err) {
    console.error("GET /api/head/courses error:", err.message);
    return res.status(500).json({ message: "Database error loading head courses", error: err.message });
  }
});

app.post("/api/head/courses", async (req, res) => {
  try {
    const body = req.body || {};
    const courseCode = pickFirst(body, ["courseCode", "course_code", "code", "id"]);
    const courseTitle = pickFirst(body, ["courseName", "course_name", "title", "name", "courseTitle"]);
    const department = pickFirst(body, ["department", "dept"], "Information Technology");
    const creditHour = pickFirst(body, ["creditHour", "credit_hour", "credits", "credit"], "");

    if (!courseCode || !courseTitle) {
      return res.status(400).json({ message: "Course code and title are required" });
    }

    const pool = await getAllActorMysqlPool();
    await pool.query(
      `
      INSERT INTO head_courses (course_code, course_title, department, credit_hour, extra_json)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        course_title = VALUES(course_title),
        department = VALUES(department),
        credit_hour = VALUES(credit_hour),
        extra_json = VALUES(extra_json)
      `,
      [courseCode, courseTitle, department, creditHour, JSON.stringify(body)]
    );

    return res.status(201).json({
      success: true,
      message: "ኮርስ በትክክል ተመዝግቧል።",
      course: { id: courseCode, courseCode, title: courseTitle, department, creditHour },
    });
  } catch (err) {
    console.error("POST /api/head/courses error:", err.message);
    return res.status(500).json({ message: "Database error saving course", error: err.message });
  }
});

// --- Generic All-Actor / Head Registrations (Assignments, Grades, etc. -> MySQL) ---
app.post("/api/head/registrations", async (req, res) => {
  try {
    const body = req.body || {};
    const regType = pickFirst(body, ["type", "regType", "category", "action"], "general");
    const regKey = pickFirst(
      body,
      ["key", "regKey", "code", "staffCode", "studentId", "courseCode", "id"],
      regType + "_" + Date.now()
    );
    const pool = await getAllActorMysqlPool();
    const payload = body.data && typeof body.data === "object" ? body.data : body;
    await pool.query(
      `
      INSERT INTO head_registrations (reg_type, reg_key, payload_json)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE
        reg_type = VALUES(reg_type),
        payload_json = VALUES(payload_json)
      `,
      [regType, regKey, JSON.stringify(payload)]
    );
    return res.status(201).json({ success: true, regType, regKey, data: payload });
  } catch (err) {
    console.error("POST /api/head/registrations error:", err.message);
    return res.status(500).json({ message: "Database error saving registration", error: err.message });
  }
});

app.get("/api/head/registrations", async (req, res) => {
  try {
    const pool = await getAllActorMysqlPool();
    const typeFilter = String(req.query.type || "").trim();
    const [rows] = typeFilter
      ? await pool.query("SELECT id, reg_type, reg_key, payload_json, updated_at FROM head_registrations WHERE reg_type = ? ORDER BY id DESC", [typeFilter])
      : await pool.query("SELECT id, reg_type, reg_key, payload_json, updated_at FROM head_registrations ORDER BY id DESC");
    return res.status(200).json(rows.map((r) => {
      let data = {};
      try { data = JSON.parse(r.payload_json); } catch (_) {}
      return { id: r.id, type: r.reg_type, key: r.reg_key, data, updatedAt: r.updated_at };
    }));
  } catch (err) {
    console.error("GET /api/head/registrations error:", err.message);
    return res.status(500).json({ message: "Database error loading registrations", error: err.message });
  }
});


// === DIRECT_POST_API_STUDENTS_AND_ALL_ACTORS ===
async function handleCreateStudentFlexible(req, res) {
  try {
    const body = req.body || {};
    const studentCode = typeof pickFirst === "function"
      ? pickFirst(body, ["studentId", "student_id", "studentCode", "student_code", "code", "id", "username"])
      : String(body.studentId || body.student_id || body.code || body.id || "").trim();
    const fullName = typeof pickFirst === "function"
      ? pickFirst(body, ["fullName", "full_name", "name", "studentName", "student_name"])
      : String(body.fullName || body.full_name || body.name || "").trim();
    const department = typeof pickFirst === "function"
      ? pickFirst(body, ["department", "dept"], "Information Technology")
      : String(body.department || "Information Technology").trim();
    const batchYear = typeof pickFirst === "function"
      ? pickFirst(body, ["batchYear", "batch_year", "year", "academicYear", "yearLabel"], "")
      : String(body.batchYear || body.year || "").trim();
    const semester = typeof pickFirst === "function"
      ? pickFirst(body, ["semester", "sem", "semesterLabel"], "")
      : String(body.semester || "").trim();
    const password = typeof pickFirst === "function"
      ? pickFirst(body, ["password", "pass"], "1234")
      : String(body.password || "1234").trim();

    if (!studentCode || !fullName) {
      return res.status(400).json({ message: "Student ID and full name are required" });
    }

    const pool = typeof getAllActorMysqlPool === "function" ? await getAllActorMysqlPool() : null;
    if (pool) {
      await pool.query(
        `
        INSERT INTO head_students (student_code, full_name, department, batch_year, extra_json)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          full_name = VALUES(full_name),
          department = VALUES(department),
          batch_year = VALUES(batch_year),
          extra_json = VALUES(extra_json)
        `,
        [
          studentCode,
          fullName,
          department,
          [batchYear, semester].filter(Boolean).join(" / "),
          JSON.stringify({ ...body, semester, password }),
        ]
      );
    }

    const studentObj = {
      id: studentCode,
      studentId: studentCode,
      student_id: studentCode,
      code: studentCode,
      fullName,
      full_name: fullName,
      name: fullName,
      department,
      batchYear,
      semester,
    };

    return res.status(201).json({
      success: true,
      message: "ተማሪ በትክክል ተመዝግቧል።",
      student: studentObj,
    });
  } catch (err) {
    console.error("POST /api/students error:", err.message);
    return res.status(500).json({ message: "Database error saving student", error: err.message });
  }
}

app.post("/api/students", handleCreateStudentFlexible);
app.get("/api/students", async (req, res) => {
  try {
    if (typeof getAllActorMysqlPool === "function") {
      const pool = await getAllActorMysqlPool();
      const [rows] = await pool.query(
        "SELECT id, student_code, full_name, department, batch_year, created_at FROM head_students ORDER BY id DESC"
      );
      return res.status(200).json(
        rows.map((r) => ({
          id: r.student_code,
          studentId: r.student_code,
          student_id: r.student_code,
          code: r.student_code,
          fullName: r.full_name,
          full_name: r.full_name,
          name: r.full_name,
          department: r.department,
          batchYear: r.batch_year,
        }))
      );
    }
    return res.status(200).json([]);
  } catch (err) {
    console.error("GET /api/students error:", err.message);
    return res.status(500).json({ message: "Database error loading students", error: err.message });
  }
});

}



// === CLEAN_DEAN_HEAD_MYSQL_SCRATCH ===
let __cleanDeanHeadInitialized = false;

async function initCleanDeanHeadTables(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS dean_heads (
      id INT AUTO_INCREMENT PRIMARY KEY,
      staff_code VARCHAR(120) NOT NULL UNIQUE,
      full_name VARCHAR(255) NOT NULL,
      department VARCHAR(255) NOT NULL DEFAULT 'Computer Science',
      college VARCHAR(255) NOT NULL DEFAULT 'College of Engineering and Technology',
      email VARCHAR(255) NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS head_teachers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      staff_code VARCHAR(120) NOT NULL UNIQUE,
      full_name VARCHAR(255) NOT NULL,
      department VARCHAR(255) NOT NULL DEFAULT 'Computer Science',
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS head_students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_code VARCHAR(120) NOT NULL UNIQUE,
      full_name VARCHAR(255) NOT NULL,
      department VARCHAR(255) NOT NULL DEFAULT 'Computer Science',
      batch_year VARCHAR(60) NOT NULL DEFAULT '1',
      semester VARCHAR(60) NOT NULL DEFAULT '1',
      password_hash VARCHAR(255) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS head_courses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      course_code VARCHAR(120) NOT NULL UNIQUE,
      course_title VARCHAR(255) NOT NULL,
      department VARCHAR(255) NOT NULL DEFAULT 'Computer Science',
      year_label VARCHAR(60) NOT NULL DEFAULT '1',
      semester_label VARCHAR(60) NOT NULL DEFAULT '1',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  if (!__cleanDeanHeadInitialized) {
    __cleanDeanHeadInitialized = true;
    await pool.query("DELETE FROM head_courses");
    await pool.query("DELETE FROM head_students");
    await pool.query("DELETE FROM head_teachers");
    await pool.query("DELETE FROM dean_heads");
    try { await pool.query("DELETE FROM courses"); } catch (_) {}
  }
}

function mapHeadRow(r) {
  return {
    id: r.staff_code,
    staffCode: r.staff_code,
    staff_code: r.staff_code,
    code: r.staff_code,
    fullName: r.full_name,
    full_name: r.full_name,
    name: r.full_name,
    department: r.department,
    college: r.college,
    email: r.email || "",
  };
}

function mapTeacherRow(r) {
  return {
    id: r.staff_code,
    staffCode: r.staff_code,
    staff_code: r.staff_code,
    code: r.staff_code,
    fullName: r.full_name,
    full_name: r.full_name,
    name: r.full_name,
    department: r.department,
  };
}

function mapStudentRow(r) {
  return {
    id: r.student_code,
    studentId: r.student_code,
    student_id: r.student_code,
    institution_student_id: r.student_code,
    code: r.student_code,
    fullName: r.full_name,
    full_name: r.full_name,
    name: r.full_name,
    department: r.department,
    year: r.batch_year,
    year_of_study: r.batch_year,
    batchYear: r.batch_year,
    semester: r.semester,
  };
}

function mapCourseRow(r) {
  return {
    id: r.course_code,
    courseCode: r.course_code,
    course_code: r.course_code,
    code: r.course_code,
    title: r.course_title,
    courseTitle: r.course_title,
    course_title: r.course_title,
    name: r.course_title,
    department: r.department,
    year: r.year_label,
    year_of_study: r.year_label,
    semester: r.semester_label,
    yearSemester: r.year_label + " / " + r.semester_label,
  };
}

// Reset all previous Dean/Head/Teacher/Student/Course records cleanly
app.post("/api/dean-head/reset", async (_req, res) => {
  try {
    if (typeof getAllActorMysqlPool !== "function") {
      return res.status(503).json({ message: "MySQL pool not available" });
    }
    const pool = await getAllActorMysqlPool();
    __cleanDeanHeadInitialized = true;
    await initCleanDeanHeadTables(pool);
    await pool.query("DELETE FROM head_courses");
    await pool.query("DELETE FROM head_students");
    await pool.query("DELETE FROM head_teachers");
    await pool.query("DELETE FROM dean_heads");
    try { await pool.query("DELETE FROM courses"); } catch (_) {}
    return res.status(200).json({ success: true, message: "ሁሉም የቀድሞ ሄድ፣ መምህር፣ ተማሪ እና ኮርስ ዳታ ተሰርዟል።" });
  } catch (err) {
    return res.status(500).json({ message: "Reset failed", error: err.message });
  }
});

// DEAN -> HEADS CRUD
app.get("/api/dean/heads", async (_req, res) => {
  try {
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    const [rows] = await pool.query("SELECT * FROM dean_heads ORDER BY id DESC");
    return res.status(200).json(rows.map(mapHeadRow));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post("/api/dean/heads", async (req, res) => {
  try {
    const b = req.body || {};
    const staffCode = String(b.staffCode || b.staff_code || b.code || "").trim();
    const fullName = String(b.fullName || b.full_name || b.name || "").trim();
    const department = String(b.department || b.dept || "Computer Science").trim();
    const college = String(b.college || "College of Engineering and Technology").trim();
    const email = String(b.email || "").trim();
    const password = String(b.password || "123456").trim();
    if (!staffCode || !fullName) {
      return res.status(400).json({ message: "Staff code and full name are required" });
    }
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    await pool.query(
      `INSERT INTO dean_heads (staff_code, full_name, department, college, email, password_hash)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), department = VALUES(department), college = VALUES(college), email = VALUES(email), password_hash = VALUES(password_hash)`,
      [staffCode, fullName, department, college, email, password]
    );
    const [rows] = await pool.query("SELECT * FROM dean_heads ORDER BY id DESC");
    return res.status(201).json({ success: true, heads: rows.map(mapHeadRow) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.put("/api/dean/heads/:staffCode", async (req, res) => {
  try {
    const code = String(req.params.staffCode || "").trim();
    const b = req.body || {};
    const fullName = String(b.fullName || b.full_name || b.name || "").trim();
    const department = String(b.department || b.dept || "Computer Science").trim();
    const college = String(b.college || "College of Engineering and Technology").trim();
    const email = String(b.email || "").trim();
    const password = String(b.password || "").trim();
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    if (password) {
      await pool.query(
        "UPDATE dean_heads SET full_name = ?, department = ?, college = ?, email = ?, password_hash = ? WHERE staff_code = ?",
        [fullName, department, college, email, password, code]
      );
    } else {
      await pool.query(
        "UPDATE dean_heads SET full_name = ?, department = ?, college = ?, email = ? WHERE staff_code = ?",
        [fullName, department, college, email, code]
      );
    }
    const [rows] = await pool.query("SELECT * FROM dean_heads ORDER BY id DESC");
    return res.status(200).json({ success: true, heads: rows.map(mapHeadRow) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.delete("/api/dean/heads/:staffCode", async (req, res) => {
  try {
    const code = String(req.params.staffCode || "").trim();
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    await pool.query("DELETE FROM dean_heads WHERE staff_code = ?", [code]);
    const [rows] = await pool.query("SELECT * FROM dean_heads ORDER BY id DESC");
    return res.status(200).json({ success: true, heads: rows.map(mapHeadRow) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// HEAD -> TEACHERS
app.get("/api/head/teachers", async (_req, res) => {
  try {
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    const [rows] = await pool.query("SELECT * FROM head_teachers ORDER BY id DESC");
    return res.status(200).json(rows.map(mapTeacherRow));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post("/api/head/teachers", async (req, res) => {
  try {
    const b = req.body || {};
    const staffCode = String(b.staffCode || b.staff_code || b.code || b.id || "").trim();
    const fullName = String(b.fullName || b.full_name || b.name || b.teacherName || "").trim();
    const department = String(b.department || b.dept || "Computer Science").trim();
    const password = String(b.password || "123456").trim();
    if (!staffCode || !fullName) {
      return res.status(400).json({ message: "Teacher code and full name are required" });
    }
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    await pool.query(
      `INSERT INTO head_teachers (staff_code, full_name, department, password_hash)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), department = VALUES(department), password_hash = VALUES(password_hash)`,
      [staffCode, fullName, department, password]
    );
    const [rows] = await pool.query("SELECT * FROM head_teachers ORDER BY id DESC");
    return res.status(201).json({ success: true, teachers: rows.map(mapTeacherRow) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// HEAD -> STUDENTS
app.get("/api/head/students", async (_req, res) => {
  try {
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    const [rows] = await pool.query("SELECT * FROM head_students ORDER BY id DESC");
    return res.status(200).json(rows.map(mapStudentRow));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post("/api/head/students", async (req, res) => {
  try {
    const b = req.body || {};
    const studentCode = String(
      b.institution_student_id || b.studentId || b.student_id || b.code || b.id || ""
    ).trim();
    const fullName = String(b.full_name || b.fullName || b.name || b.studentName || "").trim();
    const department = String(b.department || b.dept || "Computer Science").trim();
    const batchYear = String(b.year_of_study || b.year || b.batchYear || "1").trim();
    const semester = String(b.semester || b.sem || "1").trim();
    const password = String(b.password || "123456").trim();
    if (!studentCode || !fullName) {
      return res.status(400).json({ message: "Student ID and full name are required" });
    }
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    await pool.query(
      `INSERT INTO head_students (student_code, full_name, department, batch_year, semester, password_hash)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), department = VALUES(department), batch_year = VALUES(batch_year), semester = VALUES(semester), password_hash = VALUES(password_hash)`,
      [studentCode, fullName, department, batchYear, semester, password]
    );
    const [rows] = await pool.query("SELECT * FROM head_students ORDER BY id DESC");
    return res.status(201).json({ success: true, students: rows.map(mapStudentRow) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// HEAD -> COURSES
app.get("/api/head/courses", async (_req, res) => {
  try {
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    const [rows] = await pool.query("SELECT * FROM head_courses ORDER BY id DESC");
    return res.status(200).json(rows.map(mapCourseRow));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post("/api/head/courses", async (req, res) => {
  try {
    const b = req.body || {};
    const courseCode = String(b.courseCode || b.course_code || b.code || b.id || "").trim();
    const courseTitle = String(
      b.courseTitle || b.course_title || b.title || b.courseName || b.course_name || b.name || ""
    ).trim();
    const department = String(b.department || b.dept || "Computer Science").trim();
    const yearLabel = String(b.year || b.year_of_study || b.yearLabel || "1").trim();
    const semesterLabel = String(b.semester || b.sem || b.semesterLabel || "1").trim();
    if (!courseCode || !courseTitle) {
      return res.status(400).json({ message: "Course code and title are required" });
    }
    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);
    await pool.query(
      `INSERT INTO head_courses (course_code, course_title, department, year_label, semester_label)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE course_title = VALUES(course_title), department = VALUES(department), year_label = VALUES(year_label), semester_label = VALUES(semester_label)`,
      [courseCode, courseTitle, department, yearLabel, semesterLabel]
    );
    const [rows] = await pool.query("SELECT * FROM head_courses ORDER BY id DESC");
    return res.status(201).json({ success: true, courses: rows.map(mapCourseRow) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Clean Staff / Head / Teacher Login against dean_heads and head_teachers
app.post("/api/staff/login", async (req, res, next) => {
  try {
    const b = req.body || {};
    const idInput = String(
      b.staffCode || b.staff_code || b.code || b.username || b.fullName || b.full_name || b.email || ""
    ).trim();
    const passInput = String(b.password || b.pass || "").trim();
    if (!idInput || !passInput) return next();

    const pool = await getAllActorMysqlPool();
    await initCleanDeanHeadTables(pool);

    const [headRows] = await pool.query(
      "SELECT * FROM dean_heads WHERE LOWER(staff_code) = LOWER(?) OR LOWER(full_name) = LOWER(?) LIMIT 3",
      [idInput, idInput]
    );
    for (const r of headRows || []) {
      if (String(r.password_hash) === passInput) {
        const token = typeof signToken === "function"
          ? signToken({ id: r.staff_code, staffCode: r.staff_code, fullName: r.full_name, department: r.department, role: "head" })
          : "head-token-" + Buffer.from(r.staff_code).toString("base64");
        return res.status(200).json({
          success: true,
          token,
          user: { ...mapHeadRow(r), role: "head" },
        });
      }
    }

    const [teachRows] = await pool.query(
      "SELECT * FROM head_teachers WHERE LOWER(staff_code) = LOWER(?) OR LOWER(full_name) = LOWER(?) LIMIT 3",
      [idInput, idInput]
    );
    for (const r of teachRows || []) {
      if (String(r.password_hash) === passInput) {
        const token = typeof signToken === "function"
          ? signToken({ id: r.staff_code, staffCode: r.staff_code, fullName: r.full_name, department: r.department, role: "teacher" })
          : "teacher-token-" + Buffer.from(r.staff_code).toString("base64");
        return res.status(200).json({
          success: true,
          token,
          user: { ...mapTeacherRow(r), role: "teacher" },
        });
      }
    }
  } catch (err) {
    console.error("Clean staff/head/teacher login error:", err.message);
  }
  return next();
});

const RENDER_PORT = Number(process.env.PORT || 10000);
app.listen(RENDER_PORT, "0.0.0.0", () => {
  console.log("Server listening on port " + RENDER_PORT);
});
const FINAL_PORT = Number(process.env.PORT || 10000);
app.listen(FINAL_PORT, "0.0.0.0", () => {
  console.log("ethio-uni-hub backend listening on port " + FINAL_PORT);
});
