import { useState } from "react";

const API_BASE = "http://localhost:5000";

export default function CampusAiAssistant({ isAm = false, student = null }) {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const token =
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("token") ||
    "";

  const speakText = (text) => {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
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

      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: q,
          lang: isAm ? "am" : "en",
          student_id: student?.student_id || null,
        }),
      });

      const data = await res.json();
      const replyText =
        data.reply ||
        data.answer ||
        (isAm ? "መልስ ማግኘት አልተቻለም።" : "No answer returned.");

      setMessages([{ question: q, answer: replyText }]);
      speakText(replyText);
    } catch {
      const errMsg = isAm
        ? "የኔትወርክ ስህተት ተከስቷል።"
        : "Network error while contacting Campus AI.";
      setMessages([{ question: q, answer: errMsg }]);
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
          <div className="small text-light opacity-75">
            {isAm
              ? "ውጤት (Mid, Assignment, Final)፣ ስኬጁል፣ የሕንጻ መገኛ፣ እና ሕግና ደንብ"
              : "Scores (Mid, Assignment, Final), schedule, buildings, and rules"}
          </div>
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
          {messages.map((m, idx) => (
            <div
              key={idx}
              className="p-3 rounded-3"
              style={{
                backgroundColor: "#081931",
                border: "1px solid rgba(56, 189, 248, 0.2)",
              }}
            >
              <div className="fw-bold text-warning mb-2">{m.question}</div>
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
        <input
          type="text"
          className="form-control py-3 px-3"
          style={{
            backgroundColor: "#061529",
            color: "#ffffff",
            border: "1px solid #38bdf8",
            fontSize: "1rem",
          }}
          placeholder={
            isAm
              ? "ጥያቄዎን ይጻፉ (ውጤት፣ ስኬጁል፣ ሕንጻ፣ ሕግና ደንብ)..."
              : "Ask about grades, schedule, buildings, or rules..."
          }
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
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