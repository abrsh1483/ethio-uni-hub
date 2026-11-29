import { useEffect, useState } from "react";
import "./index.css";

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN || "";

const COLLEGES = [
  "የግብርና፣ ምግብ፣ የአየር ንብረት እና ሳይንስ ኮሌጅ (College of Agriculture, Food, Climate and Science)",
  "የኢንጂነሪንግ እና ቴክኖሎጂ ኮሌጅ (College of Engineering and Technology - ኮምፒውተር ሳይንስ እና ኢንፎርሜሽን ቴክኖሎጂን ጨምሮ)",
  "የቢዝነስ እና ኢኮኖሚክስ ኮሌጅ (College of Business and Economics)",
  "የተፈጥሮ እና ቀመር ሳይንስ ኮሌጅ (College of Natural and Computational Sciences)",
  "የማህበራዊ ሳይንስ እና ስነ-ሰብ ኮሌጅ (College of Social Sciences and Humanities)",
  "የትምህርት እና ባህሪ ጥናት ኮሌጅ (College of Education and Behavioral Studies)",
  "የህግ ትምህርት ቤት (School of Law) እና የጤና ሳይንስ ኮሌጅ",
];

const CAMPUS_BUILDINGS = [
  {
    name: "ዋናው በር (Main Gate)",
    detail:
      "በአዲስ አበባ - ባህር ዳር ዋናው አስፋልት መንገድ ፊት ለፊት ይገኛል። የጥበቃ ቢሮ እና የእንግዳ መቀበያ እዚህ አሉ።",
  },
  {
    name: "የአስተዳደር ህንጻ (Admin Building)",
    detail:
      "ከዋናው በር እንደገቡ በቀጥታ ፊት ለፊት የሚገኝ ትልቅ ህንጻ ሲሆን፣ የፕሬዝዳንት ቢሮ፣ የሬጅስትራር (Registrar) ዋና ቢሮ እና የፋይናንስ ክፍሎችን ይይዛል።",
  },
  {
    name: "የመማሪያ ክፍሎች (Academic Blocks)",
    detail:
      "ከአስተዳደር ህንጻው በስተግራ እና በስተቀኝ ተከታትለው የተገነቡ ባለ 3 እና ባለ 4 ፎቅ ህንጻዎች (Block 01 - Block 20+) ናቸው። የኮሌጅ ዲኖች እና የትምህርት ክፍል ቢሮዎች እዚሁ ይገኛሉ።",
  },
  {
    name: "ቤተ-መጻሕፍት (Main Library)",
    detail:
      "በመማሪያ ክፍሎቹ መካከል ለተማሪዎች ቅርብ በሆነ ቦታ የሚገኝ ሲሆን፣ የንባብ አዳራሾች እና የዲጂታል ላይብረሪ (E-Library) አገልግሎት ይሰጣል።",
  },
  {
    name: "የተማሪዎች መመገቢያ (Students' Cafeteria)",
    detail:
      "በግቢው መካከለኛ ክፍል (በመማሪያ ክፍሎች እና በዶርሚተሪዎች መካከል) የሚገኝ ሰፊ አዳራሽ ነው።",
  },
  {
    name: "የተማሪዎች መኖሪያ (Dormitories)",
    detail:
      "ከመመገቢያ አዳራሹ ጀርባ ወደ ግቢው የኋላ/ላይኛው ክፍል ሲወጡ ይገኛሉ። የወንዶች እና የሴቶች መኖሪያ ህንጻዎች በተለያየ አጥር/ቀጠና የተከፈሉ ናቸው።",
  },
  {
    name: "የተማሪዎች ክሊኒክ (Student Clinic)",
    detail:
      "ከተማሪዎች መኖሪያ ህንጻዎች (ዶርም) አቅራቢያ የሚገኝ ሲሆን፣ ለተማሪዎች የ24 ሰዓት የመጀመሪያ ደረጃ ህክምና አገልግሎት ይሰጣል።",
  },
  {
    name: "መሰብሰቢያ አዳራሽ (Graduation / Multipurpose Hall)",
    detail: "በግቢው ፊት ለፊት አካባቢ የሚገኝ ትልቅ የስብሰባ እና የምረቃ አዳራሽ ነው።",
  },
];

const STUDENT_RULES = [
  {
    title: "1. መታወቂያ እና መግቢያ/መውጫ",
    points: [
      "ማንኛውም ተማሪ ወደ ግቢ ሲገባም ሆነ በግቢ ውስጥ ሲንቀሳቀስ የዩኒቨርሲቲውን መታወቂያ (ID Card) መያዝ እና ለጥበቃ አካላት ሲጠየቅ ማሳየት አለበት።",
      "የግቢ መግቢያ እና መውጫ ሰዓታትን (በተለይም የምሽት ሰዓት ገደቦችን) ማክበር ግዴታ ነው።",
    ],
  },
  {
    title: "2. የአካዳሚክ ዲሲፕሊን እና ክትትል",
    points: [
      "በትምህርት ክፍለ ጊዜያት ቢያንስ 85% የክፍል ክትትል (Attendance) መኖር አለበት።",
      "በፈተና ወቅት ማጭበርበር (Cheating)፣ የሌላ ሰው ሥራ መኮረጅ (Plagiarism) ወይም ፈተናን ማወክ እስከ ትምህርት መባረር የሚያደርስ ከባድ ቅጣት ያስከትላል።",
    ],
  },
  {
    title: "3. የመኖሪያ ቤት (Dormitory) ህጎች",
    points: [
      "የተመደበበትን ክፍል ንጽህና መጠበቅ እና የመንግሥት ንብረቶችን (አልጋ፣ ፍራሽ፣ መስታወት፣ ቁምሳጥን) በጥንቃቄ መያዝ።",
      "በዶርም ውስጥ ምግብ ማብሰል፣ ከፍተኛ ኃይል የሚጠቀሙ የኤሌክትሪክ ዕቃዎችን (ማሞቂያ/Stove) መጠቀም እና ድምፅ በመጨመር ሌሎችን ማወክ የተከለከለ ነው።",
      "ያለ ፈቃድ ክፍል መቀየር ወይም የውጭ ሰው (እንግዳ) ወደ መኝታ ክፍል ማስገባት አይፈቀድም።",
    ],
  },
  {
    title: "4. የምግብ አዳራሽ (Cafeteria) አጠቃቀም",
    points: [
      "የምግብ ካርድ (Meal Card) ወይም የዲጂታል መታወቂያ በመጠቀም በተወሰነው ሰዓት ብቻ መመገብ።",
      "የምግብ ዕቃዎችን (ሳህን፣ ማንኪያ፣ ኩባያ) ከካፌ ይዞ መውጣት የተከለከለ ነው።",
    ],
  },
  {
    title: "5. ፍጹም የተከለከሉ ተግባራት",
    points: [
      "በግቢ ውስጥ አልኮል መጠጣት፣ ጫት መቃም፣ ሲጋራ ማጨስ ወይም ማንኛውንም አደንዛዥ ዕፅ ይዞ መገኘት።",
      "ማንኛውንም ዓይነት ስለት ወይም ጦር መሣሪያ ይዞ መግባት።",
      "በብሔር፣ በሃይማኖት፣ በጾታ ወይም በፖለቲካ ልዩነት ምክንያት ግጭት መቀስቀስ፣ መደባደብ ወይም ጥላቻን መንዛት።",
    ],
  },
];

export default function App() {
  const [activePage, setActivePage] = useState("home"); // home | about | student-login | staff-login | dashboard
  const [studentUser, setStudentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ethio_uni_student") || "null");
    } catch {
      return null;
    }
  });
  const [staffUser, setStaffUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ethio_uni_staff") || "null");
    } catch {
      return null;
    }
  });

  // Student login form
  const [studentIdInput, setStudentIdInput] = useState("");
  const [studentPassInput, setStudentPassInput] = useState("");
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentErr, setStudentErr] = useState("");

  // Staff / Authorities login form
  const [staffRoleInput, setStaffRoleInput] = useState("head");
  const [staffCodeInput, setStaffCodeInput] = useState("");
  const [staffPassInput, setStaffPassInput] = useState("");
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffErr, setStaffErr] = useState("");

  useEffect(() => {
    if (studentUser || staffUser) {
      setActivePage("dashboard");
    }
  }, []);

  async function handleStudentLogin(e) {
    e.preventDefault();
    setStudentErr("");
    setStudentLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/students/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution_student_id: studentIdInput.trim(),
          password: studentPassInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStudentErr(data.error || "የተማሪ መለያ ወይም የይለፍ ቃል ትክክል አይደለም።");
        return;
      }
      if (data.token) {
        localStorage.setItem("ethio_uni_token", data.token);
        localStorage.setItem("token", data.token);
      }
      const userObj = data.student || data.user || {
        institution_student_id: studentIdInput.trim(),
        full_name: data.full_name || "Student",
      };
      localStorage.setItem("ethio_uni_student", JSON.stringify(userObj));
      localStorage.removeItem("ethio_uni_staff");
      setStaffUser(null);
      setStudentUser(userObj);
      setActivePage("dashboard");
    } catch {
      setStudentErr("ከሰርቨር ጋር መገናኘት አልተቻለም። እባክዎ ኢንተርኔትዎን ያረጋግጡ።");
    } finally {
      setStudentLoading(false);
    }
  }

  async function handleStaffLogin(e) {
    e.preventDefault();
    setStaffErr("");
    setStaffLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/staff/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staff_code: staffCodeInput.trim(),
          password: staffPassInput.trim(),
          role: staffRoleInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStaffErr(data.error || "የሰራተኛ ኮድ ወይም የይለፍ ቃል ትክክል አይደለም።");
        return;
      }
      if (data.token) {
        localStorage.setItem("ethio_uni_token", data.token);
        localStorage.setItem("token", data.token);
      }
      const staffObj = data.staff || data.user || {
        staff_code: staffCodeInput.trim(),
        full_name: data.full_name || "Staff Member",
        role: staffRoleInput,
      };
      localStorage.setItem("ethio_uni_staff", JSON.stringify(staffObj));
      localStorage.removeItem("ethio_uni_student");
      setStudentUser(null);
      setStaffUser(staffObj);
      setActivePage("dashboard");
    } catch {
      setStaffErr("ከሰርቨር ጋር መገናኘት አልተቻለም። እባክዎ ኢንተርኔትዎን ያረጋግጡ።");
    } finally {
      setStaffLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("ethio_uni_token");
    localStorage.removeItem("token");
    localStorage.removeItem("ethio_uni_student");
    localStorage.removeItem("ethio_uni_staff");
    setStudentUser(null);
    setStaffUser(null);
    setActivePage("home");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#061529", color: "#f8fafc", textAlign: "left" }}>
      {/* Top Navigation Bar */}
      <nav
        style={{
          background: "#0a2240",
          borderBottom: "1px solid #1e3a5f",
          padding: "14px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          onClick={() => setActivePage("home")}
          style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}
        >
          <span
            style={{
              background: "#eab308",
              color: "#061529",
              fontWeight: 800,
              padding: "6px 12px",
              borderRadius: 8,
              fontSize: 15,
            }}
          >
            INU
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17, color: "#fff" }}>
              እንጅባራ ዩኒቨርሲቲ (Injibara University)
            </div>
            <div style={{ fontSize: 12, color: "#cbd5e1" }}>
              Explore Your Potential! • አቅምዎን ይፈትሹ!
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            onClick={() => setActivePage("home")}
            style={navBtnStyle(activePage === "home")}
          >
            መነሻ (Home)
          </button>
          <button
            type="button"
            onClick={() => setActivePage("about")}
            style={navBtnStyle(activePage === "about")}
          >
            ስለ ዩኒቨርሲቲው (About)
          </button>

          {!studentUser && !staffUser ? (
            <>
              <button
                type="button"
                onClick={() => setActivePage("student-login")}
                style={navBtnStyle(activePage === "student-login", "#0284c7")}
              >
                የተማሪ መግቢያ (Student Login)
              </button>
              <button
                type="button"
                onClick={() => setActivePage("staff-login")}
                style={navBtnStyle(activePage === "staff-login", "#ca8a04")}
              >
                የሰራተኞች እና አመራሮች መግቢያ (Staff Login)
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setActivePage("dashboard")}
                style={navBtnStyle(activePage === "dashboard", "#16a34a")}
              >
                ዳሽቦርድ (Dashboard)
              </button>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  padding: "8px 14px",
                  borderRadius: 8,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                ውጣ (Logout)
              </button>
            </>
          )}
        </div>
      </nav>

      {/* PAGE 1: HOME */}
      {activePage === "home" && (
        <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 20px" }}>
          <section
            style={{
              background: "linear-gradient(135deg, #0f294a 0%, #163a66 100%)",
              border: "1px solid #1e40af",
              borderRadius: 16,
              padding: "36px 28px",
              marginBottom: 28,
            }}
          >
            <span
              style={{
                background: "#eab308",
                color: "#061529",
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: 20,
                fontSize: 13,
              }}
            >
              4ኛ ትውልድ ዩኒቨርሲቲ • በ2007 ዓ.ም የተመሰረተ
            </span>
            <h1 style={{ fontSize: 34, fontWeight: 800, color: "#fff", margin: "14px 0 10px" }}>
              እንኳን ወደ እንጅባራ ዩኒቨርሲቲ ዲጂታል ፖርታል በደህና መጡ
            </h1>
            <p style={{ color: "#e2e8f0", fontSize: 16, lineHeight: 1.7, maxWidth: 820 }}>
              እንጅባራ ዩኒቨርሲቲ (Injibara University) በአማራ ብሔራዊ ክልላዊ መንግሥት፣ በአዊ ብሔረሰብ አስተዳደር ዞን ዋና ከተማ በሆነችው እንጅባራ የሚገኝ ከፍተኛ የትምህርት ተቋም ነው።
              <br />
              <strong>መሪ ቃል (Motto)፦</strong> &quot;Explore Your Potential!&quot; (አቅምዎን ይፈትሹ / ይጠቀሙ!)
            </p>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 22 }}>
              <button
                type="button"
                onClick={() => setActivePage("student-login")}
                style={{
                  background: "#0284c7",
                  color: "#fff",
                  border: "none",
                  padding: "12px 20px",
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                የተማሪዎች መግቢያ ገጽ (Student Portal Login)
              </button>
              <button
                type="button"
                onClick={() => setActivePage("staff-login")}
                style={{
                  background: "#eab308",
                  color: "#061529",
                  border: "none",
                  padding: "12px 20px",
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                የሌሎች አካላት መግቢያ (Dean / Head / Teacher / Staff)
              </button>
              <button
                type="button"
                onClick={() => setActivePage("about")}
                style={{
                  background: "transparent",
                  color: "#fff",
                  border: "1px solid #94a3b8",
                  padding: "12px 20px",
                  borderRadius: 10,
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                ስለ ዩኒቨርሲቲው እና ህጎች ዝርዝር (About & Rules)
              </button>
            </div>
          </section>

          {/* Quick Overview Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 18,
              marginBottom: 28,
            }}
          >
            <div style={cardStyle}>
              <h3 style={cardTitleStyle}>የትኩረት መስክ እና ራዕይ</h3>
              <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.65 }}>
                ዩኒቨርሲቲው የአካባቢውን ሥነ-ምህዳር እና ሀብት መሠረት በማድረግ በ<strong>ግብርና</strong>፣ በ<strong>ደን ልማት</strong>፣ በ<strong>ቱሪዝም</strong> እና በ<strong>ተፈጥሮ ሀብት አያያዝ</strong> ዘርፎች የልህቀት ማዕከል የመሆን ራዕይ አለው።
              </p>
            </div>

            <div style={cardStyle}>
              <h3 style={cardTitleStyle}>መገኛ አድራሻ</h3>
              <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.65 }}>
                በአዲስ አበባ - ባህር ዳር ዋናው አስፋልት መንገድ ዳር (ከእንጅባራ ከተማ መሀል በስተደቡብ አቅጣጫ በግምት 2-3 ኪሎ ሜትር ርቀት ላይ) ይገኛል።
              </p>
            </div>

            <div style={cardStyle}>
              <h3 style={cardTitleStyle}>የመገናኛ አድራሻዎች</h3>
              <ul style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.7, paddingLeft: 18, margin: 0 }}>
                <li>ፖስታ ሳጥን ቁጥር (P.O. Box): 40, እንጅባራ, ኢትዮጵያ</li>
                <li>
                  ድረ-ገጽ (Website):{" "}
                  <a href="https://www.inu.edu.et" target="_blank" rel="noreferrer" style={{ color: "#38bdf8" }}>
                    www.inu.edu.et
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Colleges Summary */}
          <section style={cardStyle}>
            <h3 style={cardTitleStyle}>ኮሌጆች እና ትምህርት ቤቶች (Colleges & Schools)</h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                gap: 10,
                marginTop: 12,
              }}
            >
              {COLLEGES.map((col, i) => (
                <div
                  key={i}
                  style={{
                    background: "#061529",
                    border: "1px solid #1e3a5f",
                    borderRadius: 10,
                    padding: "12px 14px",
                    fontSize: 14,
                    color: "#e2e8f0",
                  }}
                >
                  • {col}
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* PAGE 2: ABOUT INU (General Info, Code of Conduct, Campus Layout) */}
      {activePage === "about" && (
        <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 20px" }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 6 }}>
            ስለ እንጅባራ ዩኒቨርሲቲ (About Injibara University)
          </h2>
          <p style={{ color: "#cbd5e1", marginBottom: 24 }}>
            ጠቅላላ መረጃ፣ የተማሪዎች ህግ እና መመሪያዎች እንዲሁም የግቢው ህንጻዎች አቀማመጥ።
          </p>

          {/* 1. General Information */}
          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>1. ጠቅላላ መረጃ (General Information)</h3>
            <ul style={{ color: "#e2e8f0", lineHeight: 1.8, fontSize: 15, paddingLeft: 20 }}>
              <li>
                <strong>የተመሰረተበት ዘመን፦</strong> በ2007 ዓ.ም (2015 እ.ኤ.አ.) በኢትዮጵያ መንግሥት ከተቋቋሙት 4ኛ ትውልድ (4th Generation) ዩኒቨርሲቲዎች አንዱ ሲሆን፣ መደበኛ የመማር ማስተማር ሥራውን በ2010 ዓ.ም ጀምሯል።
              </li>
              <li>
                <strong>መሪ ቃል (Motto)፦</strong> &quot;Explore Your Potential!&quot; (አቅምዎን ይፈትሹ / ይጠቀሙ!)
              </li>
              <li>
                <strong>የትኩረት መስክ፦</strong> ዩኒቨርሲቲው የአካባቢውን ሥነ-ምህዳር እና ሀብት መሠረት በማድረግ በግብርና፣ በደን ልማት፣ በቱሪዝም እና በተፈጥሮ ሀብት አያያዝ ዘርፎች የልህቀት ማዕከል የመሆን ራዕይ አለው።
              </li>
              <li>
                <strong>ኮሌጆች እና ትምህርት ቤቶች፦</strong>
                <ul style={{ marginTop: 6 }}>
                  {COLLEGES.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </li>
            </ul>
          </section>

          {/* 2. Students' Code of Conduct */}
          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>2. የተማሪዎች ህግ እና መመሪያዎች (Students&apos; Code of Conduct)</h3>
            <p style={{ color: "#cbd5e1", fontSize: 14, marginBottom: 14 }}>
              በዩኒቨርሲቲው ሴኔት ህግ (Senate Legislation) እና በተማሪዎች አገልግሎት ዳይሬክቶሬት መመሪያ መሠረት ተማሪዎች ሊያከብሯቸው የሚገቡ ዋና ዋና ህጎች፦
            </p>
            <div style={{ display: "grid", gap: 14 }}>
              {STUDENT_RULES.map((rule, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "#061529",
                    border: "1px solid #1e3a5f",
                    borderRadius: 10,
                    padding: 14,
                  }}
                >
                  <div style={{ fontWeight: 700, color: "#facc15", marginBottom: 6 }}>
                    {rule.title}
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, color: "#e2e8f0", fontSize: 14, lineHeight: 1.7 }}>
                    {rule.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Campus Layout & Buildings */}
          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>3. የህንጻዎች አድራሻ እና የግቢው አቀማመጥ (Campus Layout & Buildings)</h3>
            <p style={{ color: "#cbd5e1", fontSize: 14, marginBottom: 14 }}>
              እንጅባራ ዩኒቨርሲቲ በአዲስ አበባ - ባህር ዳር ዋናው አስፋልት መንገድ ዳር (ከእንጅባራ ከተማ መሀል በስተደቡብ አቅጣጫ በግምት 2-3 ኪሎ ሜትር ርቀት ላይ) ይገኛል። የግቢው የውስጥ አደረጃጀት በዋናነት በሚከተሉት ቀጠናዎች የተከፈለ ነው፦
            </p>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ background: "#061529", color: "#facc15" }}>
                    <th style={thStyle}>የህንጻ / ቦታ ስም</th>
                    <th style={thStyle}>የሚገኝበት አቅጣጫ እና ዝርዝር መረጃ</th>
                  </tr>
                </thead>
                <tbody>
                  {CAMPUS_BUILDINGS.map((b, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #1e3a5f" }}>
                      <td style={{ ...tdStyle, fontWeight: 700, color: "#fff", width: "30%" }}>
                        {b.name}
                      </td>
                      <td style={{ ...tdStyle, color: "#e2e8f0" }}>{b.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid #1e3a5f", fontSize: 14 }}>
              <strong style={{ color: "#facc15" }}>የመገናኛ አድራሻዎች፦</strong>
              <span style={{ marginLeft: 10 }}>
                ፖስታ ሳጥን ቁጥር (P.O. Box): 40, እንጅባራ, ኢትዮጵያ • ድረ-ገጽ (Website): www.inu.edu.et
              </span>
            </div>
          </section>
        </main>
      )}

      {/* PAGE 3: SEPARATE STUDENT LOGIN PAGE */}
      {activePage === "student-login" && (
        <main style={{ maxWidth: 460, margin: "44px auto", padding: "0 20px" }}>
          <div style={cardStyle}>
            <span
              style={{
                background: "#0284c7",
                color: "#fff",
                padding: "4px 10px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              STUDENT PORTAL • የተማሪዎች መግቢያ
            </span>
            <h2 style={{ color: "#fff", marginTop: 10, marginBottom: 6 }}>የተማሪዎች መግቢያ ገጽ</h2>
            <p style={{ color: "#cbd5e1", fontSize: 13, marginBottom: 18 }}>
              የኮርስ ምዝገባ፣ ውጤት (Grades) እና የፈተና አገልግሎቶችን ለማግኘት በተማሪ መታወቂያ ቁጥርዎ ይግቡ።
            </p>

            {studentErr && (
              <div style={{ background: "#991b1b", color: "#fff", padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>
                {studentErr}
              </div>
            )}

            <form onSubmit={handleStudentLogin} style={{ display: "grid", gap: 12 }}>
              <div>
                <label style={labelStyle}>የተማሪ መታወቂያ ቁጥር (Student ID)</label>
                <input
                  type="text"
                  placeholder="ለምሳሌ: 1600702 ወይም INU1600702"
                  value={studentIdInput}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>የይለፍ ቃል (Password)</label>
                <input
                  type="password"
                  placeholder="የይለፍ ቃልዎን ያስገቡ"
                  value={studentPassInput}
                  onChange={(e) => setStudentPassInput(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={studentLoading}
                style={{
                  background: "#0284c7",
                  color: "#fff",
                  border: "none",
                  padding: "12px",
                  borderRadius: 8,
                  fontWeight: 700,
                  cursor: "pointer",
                  marginTop: 4,
                }}
              >
                {studentLoading ? "በመግባት ላይ..." : "ወደ ተማሪ ፖርታል ግባ (Login as Student)"}
              </button>
            </form>

            <div style={{ marginTop: 18, paddingTop: 12, borderTop: "1px solid #1e3a5f", fontSize: 13, color: "#cbd5e1" }}>
              መምህር፣ ዲፓርትመንት ሄድ፣ ዲን ወይም ሬጅስትራር ነዎት?{" "}
              <button
                type="button"
                onClick={() => setActivePage("staff-login")}
                style={{ background: "none", border: "none", color: "#facc15", fontWeight: 700, cursor: "pointer", padding: 0 }}
              >
                ወደ ሰራተኞች መግቢያ ገጽ ይሂዱ →
              </button>
            </div>
          </div>
        </main>
      )}

      {/* PAGE 4: SEPARATE STAFF / AUTHORITIES LOGIN PAGE */}
      {activePage === "staff-login" && (
        <main style={{ maxWidth: 480, margin: "44px auto", padding: "0 20px" }}>
          <div style={cardStyle}>
            <span
              style={{
                background: "#eab308",
                color: "#061529",
                padding: "4px 10px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              STAFF & AUTHORITIES PORTAL • የስራ ኃላፊዎች መግቢያ
            </span>
            <h2 style={{ color: "#fff", marginTop: 10, marginBottom: 6 }}>
              የመምህራን፣ አመራሮች እና ሰራተኞች መግቢያ ገጽ
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: 13, marginBottom: 18 }}>
              የስራ ድርሻዎን (Role) በመምረጥ በመለያ ኮድዎ እና በይለፍ ቃልዎ ይግቡ።
            </p>

            {staffErr && (
              <div style={{ background: "#991b1b", color: "#fff", padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>
                {staffErr}
              </div>
            )}

            <form onSubmit={handleStaffLogin} style={{ display: "grid", gap: 12 }}>
              <div>
                <label style={labelStyle}>የስራ ድርሻ (Select Role)</label>
                <select
                  value={staffRoleInput}
                  onChange={(e) => setStaffRoleInput(e.target.value)}
                  style={inputStyle}
                >
                  <option value="teacher">መምህር (Teacher)</option>
                  <option value="head">የዲፓርትመንት ኃላፊ (Department Head)</option>
                  <option value="dean">የኮሌጅ ዲን (College Dean)</option>
                  <option value="staff">ሬጅስትራር ሰራተኛ (Registrar Staff)</option>
                  <option value="admin">ሲስተም አስተዳዳሪ (System Admin)</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>የመለያ ኮድ (Staff / Authority Code)</label>
                <input
                  type="text"
                  placeholder="ለምሳሌ: head_it, teach101, dean_eng"
                  value={staffCodeInput}
                  onChange={(e) => setStaffCodeInput(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>የይለፍ ቃል (Password)</label>
                <input
                  type="password"
                  placeholder="የይለፍ ቃልዎን ያስገቡ"
                  value={staffPassInput}
                  onChange={(e) => setStaffPassInput(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={staffLoading}
                style={{
                  background: "#eab308",
                  color: "#061529",
                  border: "none",
                  padding: "12px",
                  borderRadius: 8,
                  fontWeight: 700,
                  cursor: "pointer",
                  marginTop: 4,
                }}
              >
                {staffLoading ? "በመግባት ላይ..." : "ወደ ዳሽቦርድ ግባ (Login)"}
              </button>
            </form>

            <div style={{ marginTop: 18, paddingTop: 12, borderTop: "1px solid #1e3a5f", fontSize: 13, color: "#cbd5e1" }}>
              ተማሪ ነዎት?{" "}
              <button
                type="button"
                onClick={() => setActivePage("student-login")}
                style={{ background: "none", border: "none", color: "#38bdf8", fontWeight: 700, cursor: "pointer", padding: 0 }}
              >
                ወደ ተማሪዎች መግቢያ ገጽ ይሂዱ →
              </button>
            </div>
          </div>
        </main>
      )}

      {/* PAGE 5: LOGGED-IN DASHBOARD VIEW */}
      {activePage === "dashboard" && (studentUser || staffUser) && (
        <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 20px" }}>
          {studentUser && (
            <div style={cardStyle}>
              <span style={{ background: "#0284c7", color: "#fff", padding: "4px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                STUDENT DASHBOARD
              </span>
              <h2 style={{ color: "#fff", marginTop: 10 }}>
                እንኳን ደህና መጡ፣ {studentUser.full_name}
              </h2>
              <p style={{ color: "#cbd5e1", fontSize: 14 }}>
                መታወቂያ ቁጥር: {studentUser.institution_student_id} • ዲፓርትመንት: {studentUser.department || "Injibara University"}
              </p>
            </div>
          )}

          {staffUser && (
            <div style={cardStyle}>
              <span style={{ background: "#eab308", color: "#061529", padding: "4px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                {String(staffUser.role || "STAFF").toUpperCase()} DASHBOARD
              </span>
              <h2 style={{ color: "#fff", marginTop: 10 }}>
                እንኳን ደህና መጡ፣ {staffUser.full_name}
              </h2>
              <p style={{ color: "#cbd5e1", fontSize: 14 }}>
                መለያ ኮድ: {staffUser.staff_code} • የስራ ድርሻ: {staffUser.role} • ዲፓርትመንት: {staffUser.department || "All"}
              </p>
            </div>
          )}
        </main>
      )}
    </div>
  );
}

function navBtnStyle(isActive, activeBg = "#1d4ed8") {
  return {
    background: isActive ? activeBg : "transparent",
    color: isActive && activeBg === "#ca8a04" ? "#061529" : "#fff",
    border: isActive ? "none" : "1px solid #334155",
    padding: "8px 14px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
  };
}

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 14,
  padding: 24,
};

const cardTitleStyle = {
  color: "#facc15",
  fontSize: 19,
  fontWeight: 700,
  marginTop: 0,
  marginBottom: 10,
};

const labelStyle = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "#e2e8f0",
  marginBottom: 5,
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid #334155",
  background: "#061529",
  color: "#fff",
  fontSize: 14,
};

const thStyle = {
  textAlign: "left",
  padding: "10px 12px",
  borderBottom: "1px solid #1e3a5f",
};

const tdStyle = {
  padding: "10px 12px",
  verticalAlign: "top",
};