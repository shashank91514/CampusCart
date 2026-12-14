import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, User as UserIcon } from "lucide-react";
import { generateAIResponse } from "../services/aiService";
import { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";

const STARTER_PROMPTS = [
  "Books",
  "Electronics",
  "Furniture",
  "What calculators or study items are available?"
];

const AIAssistant = () => {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hi ${
        user?.name?.split(" ")[0] || "there"
      }! I'm CampusCart's AI Shopping Assistant powered by Gemini. Ask me about available textbooks, electronics, furniture, or campus essentials currently listed on CampusCart.`
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendPrompt = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed) {
      setError("Please enter a question.");
      return;
    }
    if (trimmed.length > 2000) {
      setError("Prompt cannot exceed 2000 characters.");
      return;
    }

    setError("");
    setPrompt("");
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);

    try {
      setLoading(true);
      const data = await generateAIResponse(trimmed);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.response }
      ]);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to generate AI response right now."));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(prompt);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      {/* Header */}
      <div className="mb-6 border-b border-[#E4DDD0] pb-6">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#C66B4E] font-semibold mb-1.5 inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Gemini Shopping Guide
        </p>
        <h1 className="font-serif text-4xl font-medium text-[#2C2520]">
          CampusCart AI Assistant
        </h1>
        <p className="text-sm text-[#6E6359] mt-1">
          Ask questions about available CampusCart listings. Responses are grounded in live
          marketplace inventory.
        </p>
      </div>

      {/* Chat Container */}
      <div className="bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm flex flex-col h-[560px]">
        {/* Starter Chips */}
        <div className="px-5 py-3 bg-[#F2ECE1]/70 border-b border-[#E4DDD0] flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] uppercase tracking-[0.1em] text-[#7C7065] shrink-0 mr-1">
            Try:
          </span>
          {STARTER_PROMPTS.map((item) => (
            <button
              key={item}
              type="button"
              disabled={loading}
              onClick={() => sendPrompt(item)}
              className="px-3 py-1 bg-[#FDFBF7] border border-[#D8CEBE] hover:border-[#C66B4E] text-xs text-[#4A4038] rounded-sm shrink-0 transition-colors cursor-pointer disabled:opacity-50"
            >
              {item}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {messages.map((msg, idx) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-[#C66B4E]/15 border border-[#C66B4E]/30 flex items-center justify-center text-[#C66B4E] shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? "bg-[#2C2520] text-[#FAF7F2]"
                      : "bg-[#F2ECE1] border border-[#E2D9CB] text-[#2C2520]"
                  }`}
                >
                  {msg.text}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-[#E4DDD0] flex items-center justify-center text-[#5C5147] shrink-0 mt-0.5">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#C66B4E]/15 border border-[#C66B4E]/30 flex items-center justify-center text-[#C66B4E] shrink-0">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-[#F2ECE1] border border-[#E2D9CB] rounded-sm px-4 py-3 text-xs uppercase tracking-[0.1em] text-[#6E6359]">
                Checking campus listings & generating answer...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Error Banner */}
        {error && (
          <div className="px-5 pb-2">
            <ErrorMessage message={error} />
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-[#E4DDD0] bg-[#FAF7F2] flex items-center gap-3"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={2000}
            disabled={loading}
            placeholder="Ask about books, electronics, furniture, or item prices..."
            className="flex-1 bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-4 py-2.5 text-sm text-[#2C2520] placeholder-[#9C9083] focus:outline-none focus:border-[#C66B4E] focus:bg-white"
          />
          <Button type="submit" loading={loading} disabled={!prompt.trim()}>
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AIAssistant;
