import "dotenv/config";
import fs from "fs";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const DB_HOST = process.env.DB_HOST;
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;

async function importStudents() {
  const pool = mysql.createPool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    ...(process.env.DB_SSL === "true"
      ? { ssl: { rejectUnauthorized: false } }
      : {}),
  });

  try {
    // 1. CSV ፋይሉን አንብብ
    const csvData = fs.readFileSync("students.csv", "utf-8");
    const lines = csvData.split("\n").filter((line) => line.trim() !== "");

    // 2. የይለፍ ቃል ሃሽ አዘጋጅ (ለሁሉም ተማሪዎች "stud123" ይሆናል)
    const defaultPasswordHash = await bcrypt.hash("stud123", 10);

    let successCount = 0;
    let skipCount = 0;

    // 3. መጀመሪያውን መስመር (Header) ዝለል
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(",");
      if (row.length < 5) continue;

      const studentId = row[0].trim();       // INU1600659
      const firstName = row[1].trim();       // ABEBAW
      const fatherName = row[2].trim();      // YIHUN
      const gFatherName = row[3].trim();     // WORKNEH
      const gender = row[4].trim();          // M ወይም F

      const fullName = `${firstName} ${fatherName} ${gFatherName}`;

      // 4. ተማሪው ቀድሞ መኖሩን አረጋግጥ
      const [existing] = await pool.query(
        "SELECT student_id FROM students WHERE institution_student_id = ?",
        [studentId]
      );

      if (existing.length > 0) {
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

      console.log(`✅ Added: ${studentId} - ${fullName} (${gender})`);
      successCount++;
    }

    console.log(`\n🎉 Import Finished!`);
    console.log(`Total Added: ${successCount}`);
    console.log(`Total Skipped: ${skipCount}`);
  } catch (err) {
    console.error("❌ Error during import:", err.message);
  } finally {
    await pool.end();
  }
}

importStudents();