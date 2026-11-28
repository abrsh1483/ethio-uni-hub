require("dotenv").config();
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { answerCampusQuery } = require("./campusAssistantService.cjs");
const { startTelegramBot } = require("./telegramBot.cjs");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "injibara_uni_secret_key_2026";
const DEFAULT_STUDENT_PASSWORD = "stud123";

app.use(cors());
app.use(express.json({ limit: "15mb" }));

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express.static(uploadsDir));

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
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "ethio_uni_hub",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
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
app.post("/api/auth/login", async (req, res) => {
  try {
    const { institution_student_id, full_name, password } = req.body || {};
    if (!institution_student_id || !password) {
      return res.status(400).json({ error: "Student ID and password are required." });
    }

    const [rows] = await pool.query(
      "SELECT * FROM students WHERE LOWER(TRIM(institution_student_id)) = LOWER(TRIM(?)) LIMIT 1",
      [institution_student_id]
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
});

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
    const { message, prompt, lang, student_id } = req.body || {};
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
      return res.json(rows.filter((s) => sameDept(s.department, myDept)));
    }

    return res.status(403).json({ error: "Forbidden." });
  } catch (err) {
    console.error("Students fetch error:", err);
    return res.status(500).json({ error: "Failed to fetch students." });
  }
});

app.get("/api/head/teacher-assignments", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff") return res.status(403).json({ error: "Unauthorized." });

    const role = normStr(u.role);
    const myCode = normStr(u.staff_code);
    const myName = normStr(u.full_name);
    const myDept = String(u.department || "").trim();

    const [rows] = await pool.query(`
      SELECT ta.*, s.institution_student_id, s.full_name AS student_full_name, c.code AS course_code_join, c.title AS course_title
      FROM teacher_assignments ta
      LEFT JOIN students s ON ta.student_id = s.student_id
      LEFT JOIN courses c ON ta.course_id = c.course_id
      ORDER BY ta.assignment_id DESC
    `);

    if (role === "admin") return res.json(rows);
    if (role === "head") {
      return res.json(
        rows.filter(
          (r) =>
            normStr(r.assigned_by_code) === myCode ||
            (myDept && sameDept(r.department, myDept))
        )
      );
    }
    if (role === "teacher") {
      return res.json(
        rows.filter(
          (r) =>
            (r.teacher_code && normStr(r.teacher_code) === myCode) ||
            (r.teacher_full_name && normStr(r.teacher_full_name) === myName)
        )
      );
    }
    return res.json([]);
  } catch (err) {
    console.error("Teacher assignments fetch error:", err);
    return res.status(500).json({ error: "Failed to fetch assignments." });
  }
});

app.post("/api/head/assign-students-to-teacher", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || normStr(u.role) !== "head") {
      return res.status(403).json({ error: "Only Department Head can assign courses & students." });
    }

    const { teacher_full_name, teacher_code, batch_code, course_id, student_ids, department } =
      req.body || {};

    if (!teacher_full_name || !Array.isArray(student_ids) || student_ids.length === 0) {
      return res
        .status(400)
        .json({ error: "Teacher full name and at least one student are required." });
    }

    const [teacherRows] = await pool.query(
      "SELECT staff_code, full_name, role, department FROM staff_users WHERE LOWER(TRIM(role)) = 'teacher' AND ((? <> '' AND LOWER(TRIM(staff_code)) = LOWER(TRIM(?))) OR LOWER(TRIM(full_name)) = LOWER(TRIM(?))) LIMIT 1",
      [String(teacher_code || ""), String(teacher_code || ""), String(teacher_full_name || "")]
    );
    const teacherObj = teacherRows[0];
    if (!teacherObj) {
      return res.status(404).json({ error: "Selected teacher not found." });
    }

    const resolvedTeacherCode = teacherObj.staff_code;
    const resolvedTeacherName = teacherObj.full_name;
    const cleanBatch = String(batch_code || "BATCH-1").trim().toUpperCase();
    const cleanDept = String(u.department || department || teacherObj.department || "").trim();

    let courseObj = null;
    if (course_id) {
      const [cRows] = await pool.query("SELECT * FROM courses WHERE course_id = ? LIMIT 1", [
        Number(course_id),
      ]);
      courseObj = cRows[0];
      if (!courseObj) {
        return res.status(404).json({ error: "Selected course not found." });
      }

      if (!isFreshmanCourse(courseObj)) {
        if (
          courseObj.assigned_teacher_code &&
          normStr(courseObj.assigned_teacher_code) !== normStr(resolvedTeacherCode)
        ) {
          return res.status(409).json({
            error: `Course "${courseObj.code}" is already assigned to another teacher (${courseObj.assigned_teacher_name || courseObj.assigned_teacher_code}). Only 1 teacher is allowed per course.`,
          });
        }

        const [otherAssignedCourses] = await pool.query(
          "SELECT course_id, code, title FROM courses WHERE course_id <> ? AND LOWER(TRIM(assigned_teacher_code)) = LOWER(TRIM(?)) LIMIT 1",
          [Number(course_id), resolvedTeacherCode]
        );
        if (otherAssignedCourses.length > 0) {
          return res.status(409).json({
            error: `Teacher "${resolvedTeacherName}" is already assigned to course "${otherAssignedCourses[0].code}". Only 1 teacher per 1 course is allowed (except Freshman courses).`,
          });
        }

        await pool.query(
          "UPDATE courses SET assigned_teacher_code = ?, assigned_teacher_name = ? WHERE course_id = ?",
          [resolvedTeacherCode, resolvedTeacherName, Number(course_id)]
        );
      }
    }

    for (const sid of student_ids) {
      await pool.query(
        `INSERT INTO teacher_assignments
         (teacher_code, teacher_full_name, batch_code, course_id, course_code, student_id, department, assigned_by_code)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          resolvedTeacherCode,
          resolvedTeacherName,
          cleanBatch,
          course_id ? Number(course_id) : null,
          courseObj?.code || null,
          Number(sid),
          cleanDept,
          String(u.staff_code),
        ]
      );
    }

    return res.json({
      message: `Assigned ${student_ids.length} student(s) in ${cleanBatch} to ${resolvedTeacherName}${
        courseObj ? ` for ${courseObj.code}` : ""
      }!`,
    });
  } catch (err) {
    console.error("Assign students error:", err);
    return res.status(500).json({ error: "Failed to assign students to teacher." });
  }
});

// ==========================================
// 5. FRESHMAN REGISTRATION & GRADES
// ==========================================
app.post("/api/head/register-freshman", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || normStr(u.role) !== "head") {
      return res.status(403).json({ error: "Only Department Head can register freshmen." });
    }

    const {
      institution_student_id,
      full_name,
      department,
      year_of_study,
      semester,
      modality,
      cost_sharing,
    } = req.body || {};

    if (!institution_student_id || !full_name) {
      return res.status(400).json({ error: "Student ID and full name are required." });
    }

    const [existing] = await pool.query(
      "SELECT student_id FROM students WHERE LOWER(TRIM(institution_student_id)) = LOWER(TRIM(?)) LIMIT 1",
      [institution_student_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "Student ID already exists." });
    }

    await pool.query(
      `INSERT INTO students
       (institution_student_id, full_name, password, department, year_of_study, semester, modality, cost_sharing_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(institution_student_id).trim(),
        String(full_name).trim(),
        DEFAULT_STUDENT_PASSWORD,
        String(u.department || department || "").trim(),
        Number(year_of_study || 1),
        Number(semester || 1),
        String(modality || "regular"),
        cost_sharing ? JSON.stringify(cost_sharing) : null,
      ]
    );

    return res.status(201).json({
      message: `Freshman "${full_name}" registered with default password "${DEFAULT_STUDENT_PASSWORD}"!`,
    });
  } catch (err) {
    console.error("Freshman registration error:", err);
    return res.status(500).json({ error: "Failed to register freshman." });
  }
});

app.post("/api/teacher/grades", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || normStr(u.role) !== "teacher") {
      return res.status(403).json({ error: "Only teachers can record grades." });
    }

    const { student_id, course_id, mid_score, assignment_score, final_score, forward_to_head } =
      req.body || {};

    const [assigned] = await pool.query(
      "SELECT assignment_id FROM teacher_assignments WHERE student_id = ? AND (course_id = ? OR course_id IS NULL) AND ((teacher_code IS NOT NULL AND LOWER(TRIM(teacher_code)) = ?) OR (teacher_full_name IS NOT NULL AND LOWER(TRIM(teacher_full_name)) = ?)) LIMIT 1",
      [Number(student_id), Number(course_id), normStr(u.staff_code), normStr(u.full_name)]
    );
    if (assigned.length === 0) {
      return res.status(403).json({
        error: "You are not assigned to this student/course. Grades cannot be entered.",
      });
    }

    const mid = Number(mid_score || 0);
    const asg = Number(assignment_score || 0);
    const fin = Number(final_score || 0);
    const total = Number((mid + asg + fin).toFixed(2));
    const letter =
      total >= 85 ? "A" : total >= 75 ? "B+" : total >= 65 ? "B" : total >= 50 ? "C" : "F";

    await pool.query(
      `INSERT INTO grades
       (student_id, course_id, mid_score, assignment_score, final_score, score, grade, forwarded_to_head)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(student_id),
        Number(course_id),
        mid,
        asg,
        fin,
        total,
        letter,
        forward_to_head ? 1 : 0,
      ]
    );

    return res.status(201).json({ message: "Grade recorded successfully!" });
  } catch (err) {
    console.error("Grade insert error:", err);
    return res.status(500).json({ error: "Failed to save grade." });
  }
});

// ==========================================
// 6. ONLINE EXAMS (5-MIN CODE, 1 ATTEMPT, 3-EXIT AUTO SUBMIT)
// ==========================================
app.get("/api/exams", authenticateToken, async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM exams ORDER BY exam_id DESC");
    return res.json(rows);
  } catch (err) {
    console.error("Exams list error:", err);
    return res.status(500).json({ error: "Failed to load exams." });
  }
});

app.post("/api/teacher/exams", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "staff" || normStr(u.role) !== "teacher") {
      return res.status(403).json({ error: "Only teachers can create exams." });
    }

    const { course_id, title, duration_minutes, verification_code, questions } = req.body || {};
    const [assigned] = await pool.query(
      "SELECT assignment_id FROM teacher_assignments WHERE course_id = ? AND ((teacher_code IS NOT NULL AND LOWER(TRIM(teacher_code)) = ?) OR (teacher_full_name IS NOT NULL AND LOWER(TRIM(teacher_full_name)) = ?)) LIMIT 1",
      [Number(course_id), normStr(u.staff_code), normStr(u.full_name)]
    );
    if (assigned.length === 0) {
      return res.status(403).json({
        error: "You are not assigned to this course. You cannot create an exam for it.",
      });
    }

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await pool.query(
      `INSERT INTO exams
       (course_id, title, duration_minutes, verification_code, code_expires_at, created_by_code, department, questions_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(course_id),
        String(title || "Online Exam").trim(),
        Number(duration_minutes || 45),
        String(verification_code || "INU-2026").trim(),
        expiresAt,
        String(u.staff_code),
        String(u.department || ""),
        JSON.stringify(Array.isArray(questions) ? questions : []),
      ]
    );

    return res.status(201).json({
      message: "Online exam published! Verification code is valid for 5 minutes.",
    });
  } catch (err) {
    console.error("Create exam error:", err);
    return res.status(500).json({ error: "Failed to publish exam." });
  }
});

app.post("/api/student/exams/:examId/start", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    if (u.actor_type !== "student") {
      return res.status(403).json({ error: "Only students can start exams." });
    }

    const examId = Number(req.params.examId);
    const { verification_code } = req.body || {};

    const [existingSub] = await pool.query(
      "SELECT submission_id FROM exam_submissions WHERE exam_id = ? AND student_id = ? LIMIT 1",
      [examId, u.student_id]
    );
    if (existingSub.length > 0) {
      return res.status(409).json({
        error: "አስቀድመው ተፈትነዋል። አንድ ተማሪ አንድ ጊዜ ብቻ መፈተን ይችላል። (1 attempt per student)",
      });
    }

    const [rows] = await pool.query("SELECT * FROM exams WHERE exam_id = ? LIMIT 1", [examId]);
    const exam = rows[0];
    if (!exam) return res.status(404).json({ error: "Exam not found." });

    if (normStr(verification_code) !== normStr(exam.verification_code)) {
      return res.status(401).json({ error: "Invalid exam verification code." });
    }

    if (exam.code_expires_at && new Date() > new Date(exam.code_expires_at)) {
      return res.status(403).json({
        error: "Verification code expired (5-minute validity window passed). Ask your teacher.",
      });
    }

    const rawQuestions = JSON.parse(exam.questions_json || "[]");
    const safeQuestions = rawQuestions.map((q, idx) => ({
      index: idx,
      type: q.type || "choice",
      prompt: q.prompt,
      option_a: q.option_a || "",
      option_b: q.option_b || "",
      option_c: q.option_c || "",
      option_d: q.option_d || "",
    }));

    return res.json({
      exam: {
        exam_id: exam.exam_id,
        course_id: exam.course_id,
        title: exam.title,
        duration_minutes: exam.duration_minutes || 45,
        questions: safeQuestions,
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
    const { answers, tab_exit_count, auto_submitted } = req.body || {};

    const [existingSub] = await pool.query(
      "SELECT submission_id FROM exam_submissions WHERE exam_id = ? AND student_id = ? LIMIT 1",
      [examId, u.student_id]
    );
    if (existingSub.length > 0) {
      return res.status(409).json({
        error: "አስቀድመው ተፈትነዋል። (Already submitted — only 1 attempt allowed)",
      });
    }

    const [rows] = await pool.query("SELECT questions_json FROM exams WHERE exam_id = ? LIMIT 1", [
      examId,
    ]);
    const questions = JSON.parse(rows[0]?.questions_json || "[]");
    const ansMap = answers && typeof answers === "object" ? answers : {};

    let score = 0;
    questions.forEach((q, idx) => {
      const given = normStr(ansMap[idx]);
      if (!given) return;
      if ((q.type || "choice") === "blank") {
        if (given === normStr(q.correct_answer)) score += 1;
      } else {
        if (given === normStr(q.correct_option)) score += 1;
      }
    });

    await pool.query(
      `INSERT INTO exam_submissions
       (exam_id, student_id, institution_student_id, student_name, answers_json, score, total_questions, tab_exit_count, auto_submitted)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        examId,
        u.student_id,
        u.institution_student_id || "",
        u.full_name || "",
        JSON.stringify(ansMap),
        score,
        questions.length,
        Number(tab_exit_count || 0),
        auto_submitted ? 1 : 0,
      ]
    );

    return res.status(201).json({
      message: auto_submitted
        ? "3 screen/tab exits reached — exam automatically submitted!"
        : "Exam submitted successfully!",
      score,
      total_questions: questions.length,
    });
  } catch (err) {
    console.error("Submit exam error:", err);
    return res.status(500).json({ error: "Failed to submit exam." });
  }
});

app.get("/api/student/exam-submissions", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    const [rows] = await pool.query(
      `SELECT es.*, e.title AS exam_title, c.code AS course_code
       FROM exam_submissions es
       LEFT JOIN exams e ON es.exam_id = e.exam_id
       LEFT JOIN courses c ON e.course_id = c.course_id
       WHERE es.student_id = ?
       ORDER BY es.submission_id DESC`,
      [u.student_id]
    );
    return res.json(rows);
  } catch (err) {
    console.error("Student exam submissions error:", err);
    return res.status(500).json({ error: "Failed to load exam submissions." });
  }
});

app.get("/api/teacher/exam-submissions", authenticateToken, async (req, res) => {
  try {
    const u = req.user || {};
    const [rows] = await pool.query(
      `SELECT es.*, e.title AS exam_title, e.created_by_code
       FROM exam_submissions es
       LEFT JOIN exams e ON es.exam_id = e.exam_id
       ORDER BY es.submission_id DESC`
    );
    if (normStr(u.role) === "teacher") {
      return res.json(
        rows.filter((r) => normStr(r.created_by_code) === normStr(u.staff_code))
      );
    }
    return res.json(rows);
  } catch (err) {
    console.error("Teacher exam submissions error:", err);
    return res.status(500).json({ error: "Failed to load exam submissions." });
  }
});

// ==========================================
// 7. WORKFLOW, GRADES & PDF HANDOUTS
// ==========================================
app.post("/api/head/forward-registrations", authenticateToken, async (req, res) => {
  try {
    if (normStr(req.user?.role) !== "head") {
      return res.status(403).json({ error: "Only Department Head can forward registrations." });
    }
    await pool.query(
      "UPDATE course_registrations SET forwarded_to_staff = 1, forwarded_to_dean = 1"
    );
    return res.json({ message: "Course registrations forwarded to Dean & Staff!" });
  } catch {
    return res.status(500).json({ error: "Failed to forward registrations." });
  }
});

app.post("/api/head/forward-grades-to-registrar", authenticateToken, async (req, res) => {
  try {
    if (normStr(req.user?.role) !== "head") {
      return res.status(403).json({ error: "Only Department Head can forward grades." });
    }
    const { release_to_students } = req.body || {};
    await pool.query("UPDATE grades SET forwarded_to_registrar = 1, released_to_student = ?", [
      release_to_students ? 1 : 0,
    ]);
    return res.json({ message: "Grades forwarded to Registrar!" });
  } catch {
    return res.status(500).json({ error: "Failed to forward grades." });
  }
});

app.put("/api/staff/registrations/:id/status", authenticateToken, async (req, res) => {
  try {
    await pool.query("UPDATE course_registrations SET status = ? WHERE registration_id = ?", [
      normStr(req.body?.status),
      Number(req.params.id),
    ]);
    return res.json({ message: "Registration status updated!" });
  } catch {
    return res.status(500).json({ error: "Failed to update status." });
  }
});

app.get("/api/staff/grades", authenticateToken, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT g.*, s.full_name, s.department, c.code, c.title
       FROM grades g
       LEFT JOIN students s ON g.student_id = s.student_id
       LEFT JOIN courses c ON g.course_id = c.course_id
       ORDER BY g.grade_id DESC`
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ error: "Failed to load grades." });
  }
});

app.post("/api/staff/grades/release", authenticateToken, async (req, res) => {
  try {
    await pool.query("UPDATE grades SET released_to_student = ?", [
      req.body?.release ? 1 : 0,
    ]);
    return res.json({ message: "Grade release state updated!" });
  } catch {
    return res.status(500).json({ error: "Failed to update release state." });
  }
});

app.post("/api/staff/pdfs/upload", authenticateToken, upload.single("pdf"), async (req, res) => {
  try {
    if (!req.body?.title || !req.file) {
      return res.status(400).json({ error: "Title and PDF file are required." });
    }
    const fp = `/uploads/${req.file.filename}`;
    await pool.query(
      "INSERT INTO documents (title, doc_type, file_path, uploaded_by_code) VALUES (?, ?, ?, ?)",
      [req.body.title.trim(), req.body.doc_type || "Handout", fp, req.user.staff_code]
    );
    return res.status(201).json({ message: "PDF uploaded!", file_path: fp });
  } catch {
    return res.status(500).json({ error: "Upload failed." });
  }
});

app.get("/api/results", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT g.grade_id, g.mid_score, g.assignment_score, g.final_score, g.score, g.grade, c.code, c.title
       FROM grades g
       LEFT JOIN courses c ON g.course_id = c.course_id
       WHERE g.student_id = ? AND g.released_to_student = 1
       ORDER BY g.grade_id DESC`,
      [Number(req.user.student_id)]
    );
    if (!rows.length) {
      return res.json({
        released: false,
        message: "Grades are currently hidden until released.",
        results: [],
      });
    }
    return res.json({ released: true, message: "", results: rows });
  } catch {
    return res.status(500).json({ error: "Failed to load results." });
  }
});

ensureSchemaColumns()
  .then(() => seedDefaultStaffUsers())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      if (typeof startTelegramBot === "function") {
        startTelegramBot(pool, DEFAULT_STUDENT_PASSWORD);
      }
    });
  });