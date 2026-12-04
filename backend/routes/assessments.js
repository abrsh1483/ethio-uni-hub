import express from "express";

const router = express.Router();
// Keyed by `${courseCode}::${studentId || "*"}`
const assessmentStore = new Map();

router.post("/", (req, res) => {
  const {
    course_code,
    course_title,
    teacher_name,
    institution_student_id,
    student_id,
    mid_exam,
    final_exam,
    assignment,
  } = req.body || {};

  const code = String(course_code || "").trim().toUpperCase();
  if (!code) {
    return res.status(400).json({ error: "course_code is required" });
  }

  const sid = String(institution_student_id || student_id || "").trim().toUpperCase();
  const mid = Number(mid_exam ?? 0);
  const finalScore = Number(final_exam ?? 0);
  const assignScore = Number(assignment ?? 0);
  const total = mid + finalScore + assignScore;

  const record = {
    course_code: code,
    course_title: String(course_title || `${code} Course`).trim(),
    teacher_name: String(teacher_name || "Course Instructor").trim(),
    institution_student_id: sid,
    mid_exam: mid,
    final_exam: finalScore,
    assignment: assignScore,
    total,
    updated_at: new Date().toISOString(),
  };

  assessmentStore.set(`${code}::${sid || "*"}`, record);
  return res.json({ ok: true, assessment: record });
});

router.get("/course/:courseCode", (req, res) => {
  const code = String(req.params.courseCode || "").trim().toUpperCase();
  const sid = String(req.query.studentId || "").trim().toUpperCase();

  const exact = sid ? assessmentStore.get(`${code}::${sid}`) : null;
  const general = assessmentStore.get(`${code}::*`);
  const found = exact || general;

  if (found) {
    return res.json({ ok: true, assessment: found });
  }

  return res.json({
    ok: true,
    assessment: {
      course_code: code,
      course_title: `${code} Course`,
      teacher_name: "Course Instructor",
      institution_student_id: sid,
      mid_exam: "?",
      final_exam: "?",
      assignment: "?",
      total: "?",
    },
  });
});

export default router;
