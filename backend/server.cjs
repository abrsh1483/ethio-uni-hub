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

app.use(cors());
app.use(express.json({ limit: "15mb" }));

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
      const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      cb(null, safeName);
    },
  }),
});

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(process.env.DB_SSL === "true"
    ? { ssl: { rejectUnauthorized: false } }
    : {}),
});

function normStr(val) {
  return String(val || "").trim().toLowerCase();
}

function sameDept(a, b) {
  const x = normStr(a);
  const y = normStr(b);
  if (!x || !y) return false;
  return x === y || x.includes(y) || y.includes(x);
}

function isFreshmanCourse(courseRow) {
  if (!courseRow) return false;
  const yr = Number(courseRow.year_of_study || 0);
  const code = normStr(courseRow.code);
  const title = normStr(courseRow.title);
  const dept = normStr(courseRow.department);
  return (
    yr === 1 ||
    code.startsWith("fr") ||
    title.includes("freshman") ||
    dept.includes("freshman")
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"] || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return res.status(401).json({ error: "Authentication token required." });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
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
      title VARCHAR(255) NOT NULL,
      duration_minutes INT DEFAULT 45,
      verification_code VARCHAR(100) NULL,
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
    "ALTER TABLE courses ADD COLUMN college VARCHAR(128) NULL",
    "ALTER TABLE courses ADD COLUMN assigned_teacher_code VARCHAR(64) NULL",
    "ALTER TABLE courses ADD COLUMN assigned_teacher_name VARCHAR(255) NULL",
    "ALTER TABLE students ADD COLUMN year_of_study INT DEFAULT 3",
    "ALTER TABLE students ADD COLUMN semester INT DEFAULT 2",
    "ALTER TABLE students ADD COLUMN modality VARCHAR(32) DEFAULT 'regular'",
    "ALTER TABLE students ADD COLUMN cost_sharing_json LONGTEXT NULL",
    "ALTER TABLE students ADD COLUMN phone VARCHAR(32) NULL",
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

    const storedPass = String(student.password || DEFAULT_STUDENT_PASSWORD);
    if (String(password) !== storedPass) {
      return res.status(401).json({ error: "Invalid student credentials." });
    }

    if (full_name && normStr(student.full_name) !== normStr(full_name)) {
      return res.status(401).json({ error: "Full name does not match Student ID." });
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
        institution_name: "Injibara University",
      },
    });
  } catch (err) {
    console.error("Student login error:", err);
    return res.status(500).json({ error: "Login failed." });
  }
}

app.post("/api/auth/login", handleStudentLogin);
app.post("/api/students/login", handleStudentLogin);

app.put("/api/student/password", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "student") {
      return res.status(403).json({ error: "Only students can change their password here." });
    }

    const { current_password, new_password } = req.body || {};
    if (!new_password || String(new_password).trim().length < 4) {
      return res.status(400).json({ error: "New password must be at least 4 characters." });
    }

    const [rows] = await pool.query(
      "SELECT student_id, password FROM students WHERE student_id = ? LIMIT 1",
      [u.student_id]
    );
    const student = rows[0];
    if (!student) {
      return res.status(404).json({ error: "Student not found." });
    }

    const activePass = String(student.password || DEFAULT_STUDENT_PASSWORD);
    if (current_password && String(current_password) !== activePass) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    await pool.query("UPDATE students SET password = ? WHERE student_id = ?", [
      String(new_password).trim(),
      u.student_id,
    ]);

    return res.json({ message: "Password updated successfully!" });
  } catch (err) {
    console.error("Student password change error:", err);
    return res.status(500).json({ error: "Failed to change password." });
  }
});

app.put("/api/student/profile", authenticateToken, (_req, res) => {
  return res.status(403).json({
    error: "Students cannot edit personal or academic profile data; only password changes are allowed.",
  });
});

// ==========================================
// 2. AI CHATBOT
// ==========================================
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, prompt, lang, student_id, campus_context } = req.body || {};
    const queryText = String(message || prompt || "").trim();
    const authedStudent = optionalStudentFromReq(req);

    let fullStudent = authedStudent;
    const lookupStudentId = authedStudent?.student_id || student_id;
    if (lookupStudentId) {
      const [sRows] = await pool.query(
        "SELECT student_id, institution_student_id, full_name, department FROM students WHERE student_id = ? LIMIT 1",
        [Number(lookupStudentId)]
      );
      if (sRows[0]) fullStudent = sRows[0];
    }

    const reply = await answerCampusQuery({
      pool,
      prompt: queryText,
      student: fullStudent,
      forcedLang: lang === "am" || lang === "en" ? lang : null,
      campusContext: String(campus_context || INU_CAMPUS_KNOWLEDGE || ""),
    });

    return res.json({ reply, answer: reply });
  } catch (err) {
    console.error("AI chat error:", err);
    return res.status(500).json({ error: "Failed to process AI assistant query." });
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
    const cleanRole = normStr(role);

    if (!cleanCode || !cleanPass) {
      return res.status(400).json({ error: "Staff code and password are required." });
    }

    const [rows] = await pool.query(
      "SELECT * FROM staff_users WHERE LOWER(TRIM(staff_code)) = LOWER(?) LIMIT 1",
      [cleanCode]
    );
    const staff = rows[0];
    if (!staff) {
      return res.status(401).json({ error: "Invalid staff credentials." });
    }

    const dbPass = String(staff.password ?? staff.password_hash ?? staff.pass ?? "").trim();
    if (cleanPass !== dbPass) {
      return res.status(401).json({ error: "Invalid staff credentials." });
    }

    const dbRole = normStr(staff.role);
    if (cleanRole && dbRole && dbRole !== cleanRole) {
      return res.status(403).json({
        error: `Account role is '${dbRole}', not '${cleanRole}'.`,
      });
    }

    const token = jwt.sign(
      {
        actor_type: "staff",
        staff_id: staff.staff_id || staff.id,
        staff_code: staff.staff_code,
        full_name: staff.full_name || staff.name || staff.staff_code,
        role: dbRole || cleanRole || "staff",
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
        role: dbRole || cleanRole || "staff",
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

app.get("/api/staff/authorities", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Access denied." });

    const role = normStr(u.role);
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
            (normStr(r.role) === "head" && normStr(r.created_by_staff_code) === myCode)
        )
      );
    }

    if (role === "head") {
      return res.json(
        rows.filter(
          (r) =>
            normStr(r.staff_code) === myCode ||
            (normStr(r.role) === "teacher" &&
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
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });

    const actorRole = normStr(u.role);
    const { staff_code, full_name, department, college, password, role: targetRole } = req.body || {};
    const desiredRole = normStr(targetRole);

    if (!staff_code || !full_name || !password) {
      return res.status(400).json({ error: "Code, full name, and password are required." });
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
      const [existingDeptHeads] = await pool.query(
        "SELECT staff_id, full_name FROM staff_users WHERE LOWER(TRIM(role)) = 'head' AND LOWER(TRIM(department)) = LOWER(TRIM(?)) LIMIT 1",
        [finalDept]
      );
      if (existingDeptHeads.length > 0) {
        return res.status(409).json({
          error: `Department "${finalDept}" already has a Head (${existingDeptHeads[0].full_name}).`,
        });
      }
    }

    const [existing] = await pool.query(
      "SELECT staff_id FROM staff_users WHERE LOWER(TRIM(staff_code)) = LOWER(TRIM(?)) LIMIT 1",
      [staff_code]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "Staff code already exists." });
    }

    await pool.query(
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
    console.error("Register authority error:", err);
    return res.status(500).json({ error: "Failed to register authority." });
  }
});

app.put("/api/staff/authorities/:staffCode", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });

    const actorRole = normStr(u.role);
    const targetCode = String(req.params.staffCode || "").trim();
    const { full_name, department, college, password } = req.body || {};

    const [rows] = await pool.query(
      "SELECT staff_id, staff_code, full_name, role, department, college, created_by_staff_code FROM staff_users WHERE LOWER(TRIM(staff_code)) = LOWER(TRIM(?)) LIMIT 1",
      [targetCode]
    );
    const target = rows[0];
    if (!target) return res.status(404).json({ error: "Authority record not found." });

    const isSelf = normStr(target.staff_code) === normStr(u.staff_code);
    const isRegisteredHeadByDean =
      actorRole === "dean" &&
      normStr(target.role) === "head" &&
      normStr(target.created_by_staff_code) === normStr(u.staff_code);
    const isRegisteredTeacherByHead =
      actorRole === "head" &&
      normStr(target.role) === "teacher" &&
      normStr(target.created_by_staff_code) === normStr(u.staff_code);

    if (actorRole !== "admin" && !isSelf && !isRegisteredHeadByDean && !isRegisteredTeacherByHead) {
      return res.status(403).json({ error: "Permission denied for editing this authority." });
    }

    const updates = [];
    const params = [];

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

// ==========================================
// 4. COURSES, REGISTRATION & ASSIGNMENTS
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
      const role = normStr(u.role);
      const myCode = normStr(u.staff_code);
      const myName = normStr(u.full_name);
      const myDept = String(u.department || "").trim();

      if (role === "teacher") {
        const [assignRows] = await pool.query(
          "SELECT DISTINCT course_id FROM teacher_assignments WHERE (teacher_code IS NOT NULL AND LOWER(TRIM(teacher_code)) = ?) OR (teacher_full_name IS NOT NULL AND LOWER(TRIM(teacher_full_name)) = ?)",
          [myCode, myName]
        );
        const allowedCourseIds = new Set(
          assignRows.map((a) => Number(a.course_id)).filter(Boolean)
        );
        const filteredCourses = courses.filter(
          (c) =>
            allowedCourseIds.has(Number(c.course_id)) ||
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
          "SELECT registration_id, status FROM course_registrations WHERE student_id = ? AND course_id = ? LIMIT 1",
          [u.student_id, Number(course_id)]
        )
      : await pool.query(
          "SELECT registration_id, status FROM course_registrations WHERE student_id = ? LIMIT 1",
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
    if (u.actor_type !== "staff" || !["admin", "head", "dean"].includes(normStr(u.role))) {
      return res.status(403).json({ error: "Unauthorized to create course." });
    }

    const { code, title, credit_hours, year_of_study, department, college, modality } =
      req.body || {};
    if (!code || !title) {
      return res.status(400).json({ error: "Course code and title are required." });
    }

    const dept =
      normStr(u.role) === "head"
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

    const role = normStr(u.role);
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
      if (!myDept) return res.json([]);
      return res.json(rows.filter((s) => s.department && sameDept(s.department, myDept)));
    }

    return res.json([]);
  } catch (err) {
    console.error("Students fetch error:", err);
    return res.status(500).json({ error: "Failed to load students." });
  }
});

// ==========================================
// 5. STUDENT RESULTS & ONLINE EXAMS
// ==========================================
app.get("/api/results", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "student") {
      return res.json({ released: true, results: [] });
    }
    const [rows] = await pool.query(
      `SELECT g.*, c.code, c.title
       FROM grades g
       LEFT JOIN courses c ON g.course_id = c.course_id
       WHERE g.student_id = ?`,
      [u.student_id]
    );
    const releasedRows = rows.filter((r) => Number(r.released_to_student) === 1);
    if (releasedRows.length === 0) {
      return res.json({
        released: false,
        results: [],
        message: "ውጤት ገና በሬጅስትራር/ዲፓርትመንት አልተለቀቀም።",
      });
    }
    return res.json({ released: true, results: releasedRows });
  } catch (err) {
    console.error("Results fetch error:", err);
    return res.status(500).json({ error: "Failed to load results." });
  }
});

app.get("/api/exams", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type === "student") {
      const [rows] = await pool.query(
        `SELECT e.exam_id, e.course_id, e.title, e.duration_minutes, e.department, c.code, c.title AS course_title
         FROM exams e
         LEFT JOIN courses c ON e.course_id = c.course_id`
      );
      return res.json(rows);
    }
    const [rows] = await pool.query("SELECT * FROM exams");
    return res.json(rows);
  } catch (err) {
    console.error("Exams fetch error:", err);
    return res.status(500).json({ error: "Failed to load exams." });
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

    if (exam.verification_code && String(exam.verification_code).trim() !== codeInput) {
      return res.status(403).json({ error: "Invalid exam verification code." });
    }

    let questions = [];
    try {
      questions = JSON.parse(exam.questions_json || "[]");
    } catch {
      questions = [];
    }

    return res.json({
      exam: {
        exam_id: exam.exam_id,
        title: exam.title,
        duration_minutes: exam.duration_minutes,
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

    let questions = [];
    try {
      questions = JSON.parse(exam.questions_json || "[]");
    } catch {
      questions = [];
    }

    let score = 0;
    questions.forEach((q, idx) => {
      const keyIdx = q.index ?? idx;
      const given = String(answers[keyIdx] ?? "").trim().toLowerCase();
      const expected = String(q.correct_answer ?? q.answer ?? "").trim().toLowerCase();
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
    if (process.env.TELEGRAM_BOT_TOKEN && typeof startTelegramBot === "function") {
      console.log("Starting Injibara University Telegram Bot...");
      startTelegramBot({ pool, defaultPassword: DEFAULT_STUDENT_PASSWORD, jwtSecret: JWT_SECRET });
    }
  });
}

startServer();
