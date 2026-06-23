"use client";
import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import api from "@/lib/api";

interface Message {
  role: "user" | "tutor";
  text: string;
  time: string;
}

export default function AIListTutor() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "tutor",
      text: "Hello! I am your EduPilot AI Academic Tutor. How can I help you master your coursework or analyze your GPA prediction today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const suggestionChips = [
    "Why is my prediction low?",
    "How can I improve my DSA score?",
    "Create a 30-day study plan.",
    "Generate notes for DBMS.",
  ];

  useEffect(() => {
    const user = api.getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChatHistory = async () => {
    try {
      const history = await api.getChatHistory();
      if (history && history.length > 0) {
        const formatted = history.flatMap((h) => [
          {
            role: "user" as const,
            text: h.message,
            time: new Date(h.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
          {
            role: "tutor" as const,
            text: h.response,
            time: new Date(h.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        // Keep initial greeting at front
        setMessages((prev) => [prev[0], ...formatted]);
      }
    } catch (err) {
      console.log("No previous chat history found.");
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (msg: string) => {
    if (!msg.trim() || sending) return;
    
    // Add user message
    const userMsg: Message = {
      role: "user",
      text: msg,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    
    setMessages((prev) => [...prev, userMsg]);
    setInputMsg("");
    setSending(true);

    try {
      const res = await api.sendChatMessage(msg);
      const tutorMsg: Message = {
        role: "tutor",
        text: res.response,
        time: new Date(res.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, tutorMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        role: "tutor",
        text: "Sorry, I am having trouble connecting to the Gemini LLM service. Please check your credentials.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setSending(false);
    }
  };

  // Convert double-asterisks or markdown list items to standard structures in a basic way
  const renderMessageText = (text: string) => {
    if (!text) return null;
    return text.split("\n").map((line, i) => {
      let content = line;
      // Bold replacement
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(content)) !== null) {
        parts.push(content.substring(lastIndex, match.index));
        parts.push(<strong key={match.index} className="text-white font-bold">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      parts.push(content.substring(lastIndex));
      
      // Basic bullet points
      if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
        const cleanedLine = line.replace(/^[\s-*]+/, "");
        return (
          <li key={i} className="list-disc ml-4 text-xs leading-relaxed text-white/90 my-1">
            {parts.length > 0 ? parts : cleanedLine}
          </li>
        );
      }
      
      return (
        <p key={i} className="text-xs leading-relaxed text-white/90 my-1">
          {parts.length > 1 ? parts : content}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 flex flex-col h-[calc(100vh-80px)]">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">AI Tutor Chatbot</h1>
            <p className="text-muted text-sm mt-1">Ask questions about GPA prediction, exam materials, or custom roadmaps</p>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-0">
          {/* LEFT Panel: Suggestion Chips */}
          <div className="lg:col-span-3 flex flex-col space-y-6">
            <Card className="border border-white/5">
              <CardHeader>
                <CardTitle className="text-lg">Suggested Queries</CardTitle>
                <CardDescription>Click to instantly query the Tutor Agent</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col space-y-3">
                {suggestionChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(chip)}
                    className="text-left text-xs font-semibold px-4 py-3 rounded-xl border border-white/5 bg-white/[0.01] text-indigo-300 hover:bg-white/5 hover:border-white/10 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="border border-white/5 flex-1 hidden lg:block bg-[#050814]/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-radial from-indigo-500/5 to-transparent" />
              <CardHeader>
                <CardTitle className="text-base">Agent Capabilities</CardTitle>
              </CardHeader>
              <CardContent className="text-2xs text-muted space-y-2 leading-relaxed">
                <p>⚡ **Predictive diagnostics**: The tutor can inspect your dashboard performance profiles dynamically.</p>
                <p>📚 **Interactive summaries**: Generates detailed markdown notes for subjects like DBMS or DSA.</p>
                <p>🧠 **Adaptive Memory**: Keeps context of the past conversation threads during the active session.</p>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT Panel: Chat Dialog */}
          <div className="lg:col-span-9 flex flex-col h-full">
            <div className="glass-panel border border-white/5 rounded-2xl flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Active Header */}
              <div className="px-6 py-4 border-b border-white/5 bg-white/[0.01] flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-sm font-bold text-white">EduPilot AI Tutor Agent</span>
                </div>
                <span className="text-2xs font-semibold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 border border-indigo-500/20 rounded">
                  Active Session
                </span>
              </div>

              {/* Message scroll viewport */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-5 py-3 border ${
                        m.role === "user"
                          ? "bg-indigo-600 border-indigo-500 text-white rounded-br-none"
                          : "bg-white/[0.02] border-white/5 text-gray-200 rounded-bl-none"
                      }`}
                    >
                      <div className="space-y-1">
                        {renderMessageText(m.text)}
                      </div>
                      <span className="block text-[9px] text-right mt-1.5 opacity-60">{m.time}</span>
                    </div>
                  </div>
                ))}
                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl rounded-bl-none px-5 py-4 max-w-[75%] text-muted text-xs flex items-center space-x-2">
                      <span className="h-1.5 w-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="h-1.5 w-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="h-1.5 w-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input text footer */}
              <div className="p-4 border-t border-white/5 bg-white/[0.01]">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage(inputMsg);
                  }}
                  className="flex items-center gap-3"
                >
                  <input
                    type="text"
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    placeholder="Ask a question..."
                    disabled={sending}
                    className="flex-1 rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
                  />
                  <Button type="submit" loading={sending} className="px-6 py-3">
                    Send
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
