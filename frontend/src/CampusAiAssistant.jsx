// === SAFE_FETCH_LOCAL_FALLBACK ===
async function safeApiFetch(url, options = {}, fallbackData = null) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return fallbackData;
    const text = await res.text();
    if (!text) return fallbackData;
    try {
      return JSON.parse(text);
    } catch (_) {
      return fallbackData;
    }
  } catch (_) {
    return fallbackData;
  }
}

import { useState, useEffect, useRef } from "react";

function __enforceNumbersOnly(val, allowDecimal = true) {
  const raw = String(val ?? "");
  if (!allowDecimal) return raw.replace(/[^0-9]/g, "");
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  return parts.length > 1 ? parts[0] + "." + parts.slice(1).join("") : cleaned;
}

function __enforceLettersOnly(val) {
  const raw = String(val ?? "");
  // Allow Latin letters, Ethiopic letters, spaces, apostrophes, and hyphens; block digits
  return raw.replace(/[0-9]/g, "").replace(/[^A-Za-zሀ-፿s'-]/g, "");
}

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = (ENV_ORIGIN || "https://ethio-uni-hub.onrender.com").replace(/\/+$/, "");

export const INU_CAMPUS_KNOWLEDGE = `
እንጅባራ ዩኒቨርሲቲ (Injibara University) - ዝርዝር የግቢ መረጃ እና መመሪያዎች:
1. ጠቅላላ መረጃ:
- በአማራ ብሔራዊ ክልላዊ መንግሥት፣ በአዊ ብሔረሰብ አስተዳደር ዞን ዋና ከተማ በሆነችው እንጅባራ (ከመሀል ከተማ በስተደቡብ 2-3 ኪ.ሜ ርቀት በአዲስ አበባ - ባህር ዳር ዋና መንገድ ዳር) ይገኛል።
- በ2007 ዓ.ም (2015 እ.ኤ.አ.) የተመሰረተ 4ኛ ትውልድ ዩኒቨርሲቲ ሲሆን በ2010 ዓ.ም መደበኛ ትምህርት ጀመረ።
- መሪ ቃል (Motto): "Explore Your Potential!" (አቅምዎን ይፈትሹ / ይጠቀሙ!)
- P.O. Box: 40, እንጅባራ, ኢትዮጵያ | Website: www.inu.edu.et

2. መግቢያ በሮች (4 ዋና መግቢያ በሮች) እና የመግቢያ/መውጫ ሰዓት:
- በአጠቃላይ 4 ዋና መግቢያ በሮች አሉ፦
  * ዋናው በር (Main Gate): በሰሜን አቅጣጫ ይገኛል — መደበኛ ተማሪዎችን ያስተናግዳል።
  * አቡነ ገ/መንፈስ ቅዱስ በር: በምዕራብ አቅጣጫ ይገኛል — መደበኛ ተማሪዎችን ያስተናግዳል።
  * የኪዳነ ምህረት በር: በምስራቅ አቅጣጫ ይገኛል — መደበኛ ተማሪዎችን ያስተናግዳል።
  * ሎጅ በር (Lodge Gate): ከመደበኛ ተማሪዎች ውጪ የኤክስቴንሽን (Extension) እና የስታፍ አባላትን የሚያስተናግድ በር ነው።
- የግቢ መግቢያ እና መውጫ ሰዓት: መደበኛ ተማሪዎች ከጠዋት 12:00 ሰዓት እስከ ምሽት 12:00 ሰዓት መውጣትና መግባት ይችላሉ።

3. ዶርሚተሪዎች፣ የልብስ ማጠቢያ እና ሊስትሮ:
- 8 የወንዶች ዶርሚተሪ እና 5 የሴቶች ዶርሚተሪ አሉ።
- 4 የልብስ ማጠቢያ ህንጻዎች አሉ (2 የሴት፣ 2 የወንድ)፤ ከመካከላቸው 1ዱ ከወንዶች ዶርሚተሪ መሃል በህንጻ 205 እና 203 መሃል (ከህንጻ 208 ቁጥር ከፍ ብሎ) ይገኛል።
- በሴቶች እና በወንዶች ዶርሚተሪ መካከል አንድ ሊስትሮ አለ።

4. ላውንቾች፣ ቁርስ ቤቶች እና ካፊ (Cafeteria):
- 2 መደበኛ የተማሪ ላውንቾች አሉ፦
  * ቴዲ ላውንች: በህንጻ 201፣ 203 እና 2010 የወንዶች ተማሪ ዶርሚተሪ መሃል ይገኛል።
  * 2ኛው ላውንች: በመሠራት ላይ ካለው አዳራሽ ፊት ለፊት ማለትም በመማሪያ ክላስ እና በክሊኒክ መሃል ይገኛል።
- ትንንሽ ቁርስ ቤቶችም ይገኛሉ።
- 2 ካፊዎች (Cafeterias): ከዋናው አደባባይ ፊት ለፊት በሰሜን አቅጣጫ ይገኛሉ።
- የካፊ አገልግሎት ሰዓት: ቁርስ 1:00 እስከ 2:30፣ ምሳ 5:30 እስከ 7:30፣ እራት 10:30 እስከ 12:30 ክፍት ነው።

5. ክሊኒክ፣ ቤተ-መጻሕፍት (Library) እና ላብራቶሪዎች:
- የተማሪ ክሊኒክ: ከላይብረሪ በስተደቡብ ይገኛል። 1ኛ ፎቅ ላይ ሱቅ እና የሴቶችና የወንዶች የውበት ሳሎን ይገኛል። ክሊኒኩ 2:00፣ 6:00 እንዲሁም 8:00 እስከ 11:00 አገልግሎት ይሰጣል፤ ለድንገተኛ 24 ሰዓት ክፍት ነው።
- ቤተ-መጻሕፍት (Library): ከክሊኒኩ በስተሰሜን አቅጣጫ ይገኛል። በውስጡ የማስተርስ እና የኮምፒውተር ክፍል አለው። ከጥዋት 2:00 እስከ ንጋት 10:00 ክፍት ነው።
- ላብራቶሪዎች: አብዛኞቹ ዲፓርትመንቶች የራሳቸው ላብራቶሪ አላቸው፤ ተማሪዎች ከ18 ሰዓት በላይ ይጠቀማሉ።

6. መማሪያ ክላሶች፣ ዋና አስተዳደር፣ የመምህራን ቢሮዎች፣ ፓርኪንግ እና ATM:
- 4 መማሪያ ክላሶች: ሁሉም ከአስተዳደር ህንጻ ጀርባ ማለትም በምስራቅ-ሰሜን አቅጣጫ ላይ ይገኛሉ።
- ዋና አስተዳደር: ከሚሠራው አዳራሽ ጎን በምስራቅ ላይ ሲገኝ 4ኛ ፎቅ ላይ መለስተኛ የመሰብሰቢያ አዳራሽ አለው።
- የመምህራን ቢሮዎች፣ ፓርኪንግ እና የመኪና ማጠቢያ: ከጎኑ የመምህራን ቢሮዎች የያዙ 2 ህንጻዎች በኪዳነ ምህረት መውጫ አሉ፤ በዚሁ አቅጣጫ ፓርኪንግ አገልግሎት እና ትንሽ ከፍ ብሎ የመኪና ማጠቢያ አለ።
- ATM አገልግሎት: ከላይብረሪ ፊት ለፊት እና ከሬጅስትራር ህንጻ በስተምስራቅ በሚገኘው ICT ህንጻ መሬት ላይ ይገኛል።

7. የተማሪዎች ህግ እና መመሪያዎች (Code of Conduct):
- መታወቂያ (ID Card) መያዝ እና ለጥበቃ ማሳየት ግዴታ ነው።
- ቢያንስ 85% የክፍል ክትትል (Attendance) ያስፈልጋል፤ በፈተና ማጭበርበር (Cheating/Plagiarism) እስከ መባረር ያስቀጣል።
- በዶርም ውስጥ ምግብ ማብሰል፣ ማሞቂያ/Stove መጠቀም፣ ድምፅ መጨመር፣ ያለ ፈቃድ ክፍል መቀየር እና እንግዳ ማስገባት የተከለከለ ነው።
- የካፌ ዕቃዎችን (ሳህን፣ ማንኪያ፣ ኩባያ) ይዞ መውጣት የተከለከለ ነው።
- አልኮል፣ ጫት፣ ሲጋራ፣ አደንዛዥ ዕፅ፣ ስለት/ጦር መሣሪያ እና በብሔር/ሃይማኖት/ጾታ/ፖለቲካ ግጭት መቀስቀስ ፍጹም የተከለከለ ነው።
`;

function getLocalCampusAnswer(question, isAm) {
  const q = question.toLowerCase();

  // Gates & entry/exit hours
  if (
    q.includes("በር") ||
    q.includes("gate") ||
    q.includes("ኪዳነ") ||
    q.includes("አቡነ") ||
    q.includes("ሎጅ") ||
    q.includes("lodge") ||
    q.includes("መውጫ") ||
    q.includes("መግቢያ")
  ) {
    return isAm
      ? "እንጅባራ ዩኒቨርሲቲ 4 ዋና መግቢያ በሮች አሉት፦\n• ዋናው በር (Main Gate)፦ በሰሜን አቅጣጫ (ለመደበኛ ተማሪዎች)\n• አቡነ ገ/መንፈስ ቅዱስ በር፦ በምዕራብ አቅጣጫ (ለመደበኛ ተማሪዎች)\n• የኪዳነ ምህረት በር፦ በምስራቅ አቅጣጫ (ለመደበኛ ተማሪዎች)\n• ሎጅ በር (Lodge Gate)፦ ከመደበኛ ተማሪዎች ውጪ የኤክስቴንሽን እና የስታፍ አባላትን ያስተናግዳል።\n• የመግቢያ/መውጫ ሰዓት፦ መደበኛ ተማሪዎች ከጠዋት 12:00 እስከ ምሽት 12:00 መውጣትና መግባት ይችላሉ።"
      : "Injibara University has 4 main gates:\n• Main Gate (North) – Regular students\n• Abune Gebre Menfes Kidus Gate (West) – Regular students\n• Kidane Mihret Gate (East) – Regular students\n• Lodge Gate – Extension students & Staff only.\n• Gate Hours: Regular students can enter/exit from 12:00 AM (Morning) to 12:00 PM (Evening) local time.";
  }

  // Cafeteria & Lounges
  if (
    q.includes("ካፊ") ||
    q.includes("cafe") ||
    q.includes("cafeteria") ||
    q.includes("ቁርስ") ||
    q.includes("ምሳ") ||
    q.includes("እራት") ||
    q.includes("ላውንች") ||
    q.includes("lounge") ||
    q.includes("ቴዲ")
  ) {
    return isAm
      ? "የካፊ እና ላውንች መረጃ፦\n• 2 ካፊዎች ከዋናው አደባባይ ፊት ለፊት በሰሜን አቅጣጫ ይገኛሉ።\n• የካፊ ሰዓት፦ ቁርስ 1:00–2:30፣ ምሳ 5:30–7:30፣ እራት 10:30–12:30 ክፍት ነው።\n• 2 መደበኛ የተማሪ ላውንቾች አሉ፦ ቴዲ ላውንች (በህንጻ 201፣ 203 እና 2010 የወንዶች ዶርሚተሪ መሃል) እና 2ኛው ላውንች (በመሠራት ላይ ካለው አዳራሽ ፊት ለፊት በመማሪያ ክላስና ክሊኒክ መሃል)። ትንንሽ ቁርስ ቤቶችም አሉ።"
      : "Cafeteria & Lounges:\n• 2 Cafeterias are located North in front of the main roundabout.\n• Meal Hours: Breakfast 1:00–2:30, Lunch 5:30–7:30, Dinner 10:30–12:30 (Local Time).\n• 2 Regular Student Lounges: Teddy Lounge (between Male Dorms 201, 203 & 2010) and the 2nd Lounge (in front of the hall under construction, between classrooms and the clinic), plus small breakfast spots.";
  }

  // Clinic & Salon/Shop
  if (
    q.includes("ክሊኒክ") ||
    q.includes("clinic") ||
    q.includes("ህክምና") ||
    q.includes("ሳሎን") ||
    q.includes("ሱቅ")
  ) {
    return isAm
      ? "የተማሪ ክሊኒክ መረጃ፦\n• አድራሻ፦ ከላይብረሪ በስተደቡብ ይገኛል።\n• 1ኛ ፎቅ ላይ ሱቅ እና የሴቶችና የወንዶች የውበት ሳሎን አሉ።\n• የአገልግሎት ሰዓት፦ 2:00፣ 6:00 እና 8:00–11:00 ሲሆን ለድንገተኛ ህክምና 24 ሰዓት ክፍት ነው።"
      : "Student Clinic:\n• Location: South of the Library.\n• 1st Floor houses a shop and men's & women's beauty salons.\n• Hours: 2:00, 6:00, and 8:00–11:00 (Local Time), and open 24 hours for emergencies.";
  }

  // Library & Labs
  if (
    q.includes("ላይብረሪ") ||
    q.includes("ላይበራሪ") ||
    q.includes("ልበራሪ") ||
    q.includes("library") ||
    q.includes("ላብ") ||
    q.includes("lab")
  ) {
    return isAm
      ? "ቤተ-መጻሕፍት (Library) እና ላብራቶሪዎች፦\n• ላይብረሪ፦ ከክሊኒኩ በስተሰሜን ይገኛል። በውስጡ የማስተርስ እና የኮምፒውተር ክፍል አለው። ከጥዋት 2:00 እስከ ንጋት 10:00 ክፍት ነው።\n• ላብራቶሪዎች፦ አብዛኞቹ ዲፓርትመንቶች የራሳቸው ላብራቶሪ ያላቸው ሲሆን ተማሪዎች ከ18 ሰዓት በላይ ይጠቀማሉ።"
      : "Library & Labs:\n• Library: Located North of the Clinic. Includes Masters & Computer rooms. Open from 2:00 AM (Morning) to 10:00 (Dawn) Local Time.\n• Labs: Most departments have their own laboratories used by students for over 18 hours.";
  }

  // Dormitory, Laundry, Listro
  if (
    q.includes("ዶርም") ||
    q.includes("dorm") ||
    q.includes("ልብስ") ||
    q.includes("ማጠቢያ") ||
    q.includes("laundry") ||
    q.includes("ሊስትሮ")
  ) {
    return isAm
      ? "ዶርሚተሪ እና የልብስ ማጠቢያ፦\n• 8 የወንዶች ዶርሚተሪ እና 5 የሴቶች ዶርሚተሪ አሉ።\n• 4 የልብስ ማጠቢያ ህንጻዎች አሉ (2 የሴት፣ 2 የወንድ)፤ 1ዱ ከወንዶች ዶርሚተሪ መሃል በህንጻ 205 እና 203 መሃል (ከህንጻ 208 ቁጥር ከፍ ብሎ) ይገኛል።\n• በሴቶች እና በወንዶች ዶርሚተሪ መካከል አንድ ሊስትሮ አለ።"
      : "Dormitories & Laundry:\n• 8 Male Dormitories and 5 Female Dormitories.\n• 4 Laundry buildings (2 Female, 2 Male); one is between Male Dorms 205 & 203 (just above Block 208).\n• There is 1 shoe-shine (Listro) spot between the female and male dormitories.";
  }

  // ATM, Admin, Classrooms, Teacher Offices, Parking
  if (
    q.includes("atm") ||
    q.includes("ባንክ") ||
    q.includes("ict") ||
    q.includes("አስተዳደር") ||
    q.includes("admin") ||
    q.includes("ክላስ") ||
    q.includes("ቢሮ") ||
    q.includes("ፓርኪንግ") ||
    q.includes("መኪና")
  ) {
    return isAm
      ? "ህንጻዎች፣ ቢሮዎች እና ATM፦\n• ATM አገልግሎት፦ ከላይብረሪ ፊት ለፊት እና ከሬጅስትራር ህንጻ በስተምስራቅ በሚገኘው ICT ህንጻ መሬት ላይ ይገኛል።\n• 4 መማሪያ ክላሶች፦ ከአስተዳደር ህንጻ ጀርባ (ምስራቅ-ሰሜን አቅጣጫ) ይገኛሉ።\n• ዋና አስተዳደር፦ ከሚሠራው አዳራሽ ጎን በምስራቅ ይገኛል፤ 4ኛ ፎቅ ላይ መለስተኛ የመሰብሰቢያ አዳራሽ አለው።\n• የመምህራን ቢሮዎች እና ፓርኪንግ፦ 2 የመምህራን ቢሮ ህንጻዎች በኪዳነ ምህረት መውጫ አሉ፤ በዚሁ አቅጣጫ ፓርኪንግ እና ትንሽ ከፍ ብሎ የመኪና ማጠቢያ አለ።"
      : "Campus Buildings, Offices & ATM:\n• ATM: Ground floor of the ICT Building (in front of the Library and East of the Registrar Building).\n• 4 Classroom Blocks: North-East behind the Admin Building.\n• Main Admin Building: East next to the hall under construction; has a mini conference hall on the 4th floor.\n• Teacher Offices & Parking: 2 teacher office buildings near Kidane Mihret exit, with parking and a car wash slightly uphill.";
  }

  return null;
}

function getAiStorageKey(student) {
  const id = String(student?.institution_student_id || student?.student_id || student?.id || "guest").trim().toUpperCase();
  return `ethio_uni_campus_ai_history_${id}`;
}

function loadSavedMessages(student) {
  try {
    const raw = localStorage.getItem(getAiStorageKey(student));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CampusAiAssistant({ isAm = false, student = null }) {
  const [prompt, setPrompt] = useState("");
  const promptRef = useRef(null);
  const [messages, setMessages] = useState(() => loadSavedMessages(student));
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  useEffect(() => {
    setMessages(loadSavedMessages(student));
  }, [student?.institution_student_id, student?.student_id, student?.id]);

  useEffect(() => {
    try {
      localStorage.setItem(getAiStorageKey(student), JSON.stringify(messages));
    } catch {}
  }, [messages, student?.institution_student_id, student?.student_id, student?.id]);

  const clearChatHistory = () => {
    setMessages([]);
    try {
      localStorage.removeItem(getAiStorageKey(student));
    } catch {}
  };

  const token =
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("token") ||
    "";

  const speakText = (text) => {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const cleanSpoken = String(text || "").replace(/[*_`#]+/g, "");
    const utter = new SpeechSynthesisUtterance(cleanSpoken);
    utter.lang = isAm ? "am-ET" : "en-US";
    utter.lang = /[\u1200-\u137F]/.test(text) ? "am-ET" : "en-US";
    window.speechSynthesis.speak(utter);
  };

  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(
        isAm
          ? "ይህ Browser የድምጽ ማስገቢያ (Speech Recognition) አይደግፍም።"
          : "Speech Recognition is not supported in this browser."
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = isAm ? "am-ET" : "en-US";
    recognition.lang = "am-ET";
    recognition.lang = "am-ET";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || "";
      if (spoken) {
        setPrompt(spoken);
        sendQuery(spoken);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

    const sendQuery = async (customText) => {
    const q = String(customText ?? prompt).trim();
    if (!q || loading) return;

    setLoading(true);
    setPrompt("");

    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const endpoints = [`${API_BASE}/api/ai/chat`, "/api/ai/chat"];
      const uniqueEndpoints = [...new Set(endpoints)];
      let data = null;
      let lastErr = null;

      for (const ep of uniqueEndpoints) {
        try {
          const res = await fetch(ep, {
            method: "POST",
            headers,
            body: JSON.stringify({
              message: q,
              question: q,
              lang: isAm ? "am" : "en",
              student_id: student?.institution_student_id || student?.student_id || null,
              campus_context: typeof INU_CAMPUS_KNOWLEDGE !== "undefined" ? INU_CAMPUS_KNOWLEDGE : "",
            }),
          });
          const json = await res.json().catch(() => ({}));
          if (res.ok && (json.reply || json.answer || json.response || json.message)) {
            data = json;
            break;
          }
          lastErr = new Error(json.error || json.message || `HTTP ${res.status}`);
        } catch (err) {
          lastErr = err;
        }
      }

      if (!data) {
        throw lastErr || new Error("No response from AI server");
      }

      const replyText =
        data.reply ||
        data.answer ||
        data.response ||
        data.message ||
        (isAm ? "\u1218\u120d\u1235 \u1218\u1323\u1270\u1275 \u12a0\u1208\u1270\u1278\u1200\u121d\u1361" : "No answer returned.");

      setMessages((prev) => [...prev, { question: q, answer: replyText, time: new Date().toLocaleTimeString() }]);
      speakText(replyText);
    } catch (err) {
      const fallbackMsg = isAm
        ? `\u12e8\u12a0\u1202\u1291 \u1218\u1228\u1303 \u1218\u1218\u120d\u1230\u1275 \u12a0\u120d\u1270\u1278\u1200\u121d (${err?.message || "Connection error"})\u1361 \u12a5\u1263\u12ad\u12ce \u12f5\u130d\u1218\u1293 \u12ed\u121e\u12a8\u1229\u1361`
        : `Unable to fetch live INU answer right now (${err?.message || "Connection error"}). Please try again.`;
      setMessages((prev) => [...prev, { question: q, answer: fallbackMsg, time: new Date().toLocaleTimeString() }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery();
  };

  return (
    <div
      className="rounded-4 p-4 shadow"
      style={{
        backgroundColor: "#0e274b",
        border: "1px solid rgba(56, 189, 248, 0.25)",
        color: "#ffffff",
        backdropFilter: "none",
      }}
    >
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div>
          <h4 className="fw-bold text-info mb-1">
            {isAm
              ? "የግቢ AI ረዳት (ድምጽ እና ጽሁፍ)"
              : "Campus AI Assistant (Voice & Text)"}
          </h4>
          
        </div>

        <button
          type="button"
          className={`btn px-3 py-2 fw-bold ${
            listening ? "btn-danger" : "btn-outline-info"
          }`}
          onClick={handleVoiceInput}
        >
          {listening
            ? isAm
              ? "በማዳመጥ ላይ..."
              : "Listening..."
            : isAm
            ? "🎤 ድምጽ (Voice)"
            : "🎤 Voice"}
        </button>
      </div>

      {messages.length > 0 && (
        <div className="mb-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
  <small style={{ opacity: 0.8 }}>{isAm ? "\u12e8\u1270\u1240\u1218\u1321 \u1295\u130d\u130d\u122d (Saved)" : "Saved Chat History"} ({messages.length})</small>
  <button type="button" onClick={clearChatHistory} style={{ fontSize: 12, padding: "3px 10px", borderRadius: 6, border: "1px solid #ef4444", background: "transparent", color: "#fca5a5", cursor: "pointer" }}>
    {isAm ? "\u1273\u122a\u12ae \u12a0\u1325\u12f3" : "Clear History"}
  </button>
</div>
<div className="d-flex justify-content-between align-items-center mb-2">
  <small style={{ opacity: 0.8 }}>{isAm ? "\u12e8\u1270\u1240\u1218\u1321 \u1295\u130d\u130d\u122d (Saved)" : "Saved Chat History"} ({messages.length})</small>
  <button type="button" onClick={clearChatHistory} style={{ fontSize: 12, padding: "3px 10px", borderRadius: 6, border: "1px solid #ef4444", background: "transparent", color: "#fca5a5", cursor: "pointer" }}>
    {isAm ? "\u1273\u122a\u12ae \u12a0\u1325\u12f3" : "Clear History"}
  </button>
</div>
{messages.map((m, idx) => (
            <div
              key={idx}
              className="p-3 rounded-3"
              style={{
                backgroundColor: "#081931",
                border: "1px solid rgba(56, 189, 248, 0.2)",
              }}
            >
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
  <div className="fw-bold text-warning">{m.question}</div>
  <button type="button" onClick={() => speakText(m.answer)} style={{ fontSize: 12, padding: "2px 8px", borderRadius: 6, border: "1px solid #38bdf8", background: "transparent", color: "#7dd3fc", cursor: "pointer" }}>
    {isAm ? "\ud83d\udd0a \u12a0\u12f3\u1218\u1325" : "\ud83d\udd0a Speak"}
  </button>
</div>
              <div
                style={{
                  whiteSpace: "pre-line",
                  lineHeight: 1.65,
                  fontSize: "0.98rem",
                  color: "#f8fafc",
                }}
              >
                {m.answer}
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="d-flex flex-column flex-sm-row gap-2">
        <textarea
          ref={promptRef}
          rows={2}
          className="form-control py-2 px-3"
          style={{
            flex: 1,
            minHeight: "52px",
            maxHeight: "240px",
            resize: "vertical",
            overflowY: "auto",
            backgroundColor: "#061529",
            color: "#ffffff",
            border: "1px solid #38bdf8",
            fontSize: "1rem",
            lineHeight: 1.45,
          }}
          placeholder={
            isAm
              ? "\u1235\u1208 \u12a5\u1295\u1305\u1263\u122b \u12e9\u1292\u1268\u122d\u1232\u1272 (INU) \u121b\u1295\u129b\u12cd\u1295\u121d \u1325\u12eb\u1244 \u12a8\u12dd\u1202 \u12ed\u1320\u1242\u1241..."
              : "Ask anything about Injibara University (INU)..."
          }
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (!loading && prompt.trim()) sendQuery(prompt);
            }
          }}
        />
        <button
          type="submit"
          className="btn btn-info text-dark fw-bold px-4 py-3"
          disabled={loading}
        >
          {loading ? "..." : isAm ? "ላክ" : "Ask"}
        </button>
      </form>
    </div>
  );
}