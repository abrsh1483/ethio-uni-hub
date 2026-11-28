import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcrypt";
import pool from "./db.js";
const CSV_FILE = "2nd II.csv"; // ፋይሉ 2nd II_2.csv ከሆነ እዚህ ይቀይሩት

async function runSeed() {
  const csvText = fs.readFileSync(CSV_FILE, "utf8");
  const lines = csvText.trim().split(/\r?\n/).slice(1);
  const passwordHash = await bcrypt.hash("123456", 10);

  let inserted = 0;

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

    await pool.query(
      `INSERT IGNORE INTO students
        (institution_id, institution_student_id, full_name, modality, program_level, year_of_study, password_hash)
       VALUES (?, ?, ?, 'regular', 'BSc', 3, ?)`,
      [1, studentId, fullName, passwordHash]
    );
    inserted++;
  }

  console.log(`Done! Processed ${inserted} students with default password: 123456`);
  process.exit(0);
}

runSeed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});