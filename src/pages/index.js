// src/pages/index.js
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MODELS = [
  { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B (ultrarrápido)" },
  { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B (versátil)" },
  { id: "openai/gpt-oss-120b", label: "openai/gpt-oss-120b (potente)" },
  { id: "openai/gpt-oss-20b", label: "openai/gpt-oss-20b (balance)" }
];

const PROVIDER_INFO = {
  name: "Groq",
  url: "https://groq.com"
};

export default function Home() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: `¡Hola! Soy tu agente de IA potenciado por **${PROVIDER_INFO.name}**. ¿En qué puedo ayudarte hoy?` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState("llama-3.1-8b-instant");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("jarc:model");
      if (saved && MODELS.some(m => m.id === saved)) {
        setModel(saved);
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("jarc:model", model);
    } catch (e) {}
  }, [model]);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, model }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...next, { role: "assistant", content: data.reply || "Sin respuesta" }]);
      } else {
        const errMsg = data?.error || "Error hablando con la IA.";
        setMessages(prev => [...next, { role: "assistant", content: `❌ **Error**: ${errMsg}` }]);
      }
    } catch (err) {
      setMessages(prev => [...next, { role: "assistant", content: "❌ **Error**: No se pudo conectar con la IA." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-container">
      <header className="chat-header">
        <h1>🤖 {projectName} IA</h1>
        <p className="subtitle">
          Potenciado por <strong>{PROVIDER_INFO.name}</strong> • 
          <a href={PROVIDER_INFO.url} target="_blank" rel="noopener noreferrer">
            Más info
          </a>
        </p>
      </header>

      <div className="model-selector">
        <label>🧠 Modelo:</label>
        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          disabled={loading}
        >
          {MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
        <div className="current-model">
          {MODELS.find(m => m.id === model)?.label || model}
        </div>
      </div>

      <div className="chat-box">
        {messages.map((m, i) => {
          const isUser = m.role === "user";
          return (
            <div key={i} className={"message-row " + (isUser ? "user" : "assistant")}>
              <div className={"message " + (isUser ? "user-msg" : "assistant-msg")}>
                {isUser ? (
                  <span>{m.content}</span>
                ) : (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                )}
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="message-row assistant">
            <div className="message assistant-msg loading">
              <span>Pensando...</span>
              <div className="typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={send} className="chat-form">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={loading ? "Esperando respuesta..." : "Escribe tu mensaje…"}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          {loading ? "⏳" : "🚀"}
        </button>
      </form>

      <div className="footer">
        <span>Creado con ❤️ por <strong>JARC-AI</strong></span>
      </div>
    </div>
  );
}
