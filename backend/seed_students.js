import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import pool from "./db.js";

const CSV_FILE = process.env.STUDENTS_CSV_FILE || "2nd II.csv";

async function runSeed() {
  const resolvedPath = path.resolve(CSV_FILE);
  const csvText = fs.readFileSync(resolvedPath, "utf8").replace(/^\uFEFF/, "");
  const lines = csvText.trim().split(/\r?\n/).slice(1);
  const passwordHash = await bcrypt.hash("123456", 10);

  let inserted = 0;
  let skipped = 0;

  for (const line of lines) {
    if (!line.trim()) continue;
    const cols = line.split(",");
    const studentId = (cols[0] || "").trim();
    const firstName = (cols[1] || "").trim();
    const fatherName = (cols[2] || "").trim();
    const gFatherName = (cols[3] || "").trim();

    const fullName = [firstName, fatherName, gFatherName]
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ");

    if (!studentId || !fullName) continue;

    const [result] = await pool.query(
      `INSERT IGNORE INTO students
        (institution_id, institution_student_id, full_name, modality, program_level, year_of_study, password_hash)
       VALUES (?, ?, ?, 'regular', 'BSc', 3, ?)`,
      [1, studentId, fullName, passwordHash]
    );

    if (result?.affectedRows > 0) {
      inserted++;
    } else {
      skipped++;
    }
  }

  console.log(
    `Done! Inserted ${inserted} new students (skipped ${skipped} existing) with default password: 123456`
  );
  await pool.end();
  process.exit(0);
}

runSeed().catch(async (err) => {
  console.error("Seed error:", err);
  try {
    await pool.end();
  } catch {
    // ignore close error
  }
  process.exit(1);
});
