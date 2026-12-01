import "dotenv/config";
import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const DB_HOST = process.env.DB_HOST || "localhost";
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_NAME = process.env.DB_NAME || "ethio_uni_hub";
const CSV_PATH = process.env.STUDENTS_CSV_PATH || path.resolve("students.csv");

async function importStudents() {
  const pool = mysql.createPool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    ...(process.env.DB_SSL === "true"
      ? { ssl: { rejectUnauthorized: false } }
      : {}),
  });

  try {
    // 1. CSV ፋይሉን አንብብ
    const csvData = fs.readFileSync(CSV_PATH, "utf-8").replace(/^\uFEFF/, "");
    const lines = csvData
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line !== "");

    if (lines.length <= 1) {
      console.log("⚠️ No student rows found in CSV file.");
      return;
    }

    // 2. የይለፍ ቃል ሃሽ አዘጋጅ (ለሁሉም ተማሪዎች "stud123" ይሆናል)
    const defaultPasswordHash = await bcrypt.hash("stud123", 10);

    let successCount = 0;
    let skipCount = 0;

    // 3. መጀመሪያውን መስመር (Header) ዝለል
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(",").map((cell) => cell.trim());
      if (row.length < 4) continue;

      const studentId = row[0] || "";
      const firstName = row[1] || "";
      const fatherName = row[2] || "";
      const gFatherName = row[3] || "";
      const gender = (row[4] || "").toUpperCase();

      if (!studentId || !firstName) continue;

      const fullName = [firstName, fatherName, gFatherName]
        .filter(Boolean)
        .join(" ");

      // 4. ተማሪው ቀድሞ መኖሩን አረጋግጥ
      const [existing] = await pool.query(
        "SELECT student_id FROM students WHERE institution_student_id = ? LIMIT 1",
        [studentId]
      );

      if (Array.isArray(existing) && existing.length > 0) {
        console.log(`⏩ Skipped: ${studentId} (${fullName}) - Already exists.`);
        skipCount++;
        continue;
      }

      // 5. ወደ ዳታቤዝ አስገባ (department አምድ ሳይጨምር)
      await pool.query(
        `INSERT INTO students
         (institution_id, institution_student_id, full_name, password_hash, year_of_study, modality)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [1, studentId, fullName, defaultPasswordHash, 1, "regular"]
      );

      console.log(
        `✅ Added: ${studentId} - ${fullName}${gender ? ` (${gender})` : ""}`
      );
      successCount++;
    }

    console.log("\n🎉 Import Finished!");
    console.log(`Total Added: ${successCount}`);
    console.log(`Total Skipped: ${skipCount}`);
  } catch (err) {
    console.error("❌ Error during import:", err.message);
  } finally {
    await pool.end();
  }
}

importStudents();
