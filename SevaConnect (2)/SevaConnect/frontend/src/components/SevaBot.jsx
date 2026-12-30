import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Bot, X, Send, Sparkles } from "lucide-react";
import "./SevaBot.css";

// Rule-based demo assistant: matches keywords in the user's message to a
// service category and suggests it. Swap `getBotReply` for a real AI API
// call later (see the "connect a real AI" note below) - the rest of the
// chat UI (state, scrolling, message list) stays the same.
const RULES = [
  { keywords: ["fan", "wiring", "switch", "socket", "short circuit", "light", "electric"], category: "electrician", label: "an electrician" },
  { keywords: ["tap", "leak", "pipe", "bathroom", "toilet", "water"], category: "plumber", label: "a plumber" },
  { keywords: ["bike", "scooter", "car", "engine", "noise", "vehicle"], category: "mechanic", label: "a mechanic" },
  { keywords: ["furniture", "wood", "door", "chair", "table"], category: "carpenter", label: "a carpenter" },
  { keywords: ["laptop", "computer", "pc", "software", "virus"], category: "computer-repair", label: "computer repair" },
  { keywords: ["phone", "mobile", "screen crack", "battery"], category: "mobile-repair", label: "mobile repair" },
  { keywords: ["study", "tuition", "tutor", "maths", "exam", "homework"], category: "home-tutor", label: "a home tutor" },
  { keywords: ["clean", "dust", "sofa", "house cleaning"], category: "cleaning", label: "a cleaning service" },
  { keywords: ["ac", "air conditioner", "cooling", "gas refill"], category: "ac-repair", label: "AC repair" },
];

const getBotReply = (text) => {
  const lower = text.toLowerCase();
  const match = RULES.find((rule) => rule.keywords.some((k) => lower.includes(k)));

  if (match) {
    return {
      text: `You may need ${match.label}. Would you like to find ${match.label} near you?`,
      category: match.category,
    };
  }

  return {
    text: "I couldn't quite place that. Try describing the problem — e.g. \"my fan isn't working\" or \"leaking tap\" — and I'll point you to the right service.",
    category: null,
  };
};

const INITIAL_MESSAGE = {
  from: "bot",
  text: "Hi, I'm SevaBot 🤖 — tell me what's wrong (e.g. \"my fan is not working\") and I'll suggest who can help.",
  category: null,
};

const SevaBot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const handleSend = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    const userMessage = { from: "user", text };
    const reply = getBotReply(text);
    const botMessage = { from: "bot", text: reply.text, category: reply.category };

    setMessages((prev) => [...prev, userMessage, botMessage]);
    setInput("");
  };

  return (
    <>
      <button
        className="sevabot-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close SevaBot" : "Open SevaBot"}
      >
        {open ? <X size={22} /> : <Bot size={22} />}
      </button>

      {open && (
        <div className="sevabot-panel">
          <div className="sevabot-panel__head">
            <span className="sevabot-panel__icon">
              <Sparkles size={16} />
            </span>
            <div>
              <strong>SevaBot</strong>
              <p>Demo assistant · not connected to a live AI yet</p>
            </div>
          </div>

          <div className="sevabot-panel__messages" ref={scrollRef}>
            {messages.map((m, i) => (
              <div key={i} className={`sevabot-msg sevabot-msg--${m.from}`}>
                <p>{m.text}</p>
                {m.category && (
                  <Link
                    to={`/services?category=${m.category}`}
                    className="btn btn-primary sevabot-msg__cta"
                    onClick={() => setOpen(false)}
                  >
                    Find nearby
                  </Link>
                )}
              </div>
            ))}
          </div>

          <form className="sevabot-panel__input" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Describe your problem..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" aria-label="Send">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default SevaBot;
