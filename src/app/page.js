
"use client";

import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage(e) {
    e.preventDefault();

    if (!input.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: input.trim(),
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: "Sorry! Something went wrong. Please try again.",
        },
      ]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([]);
    setInput("");
  }

  return (
    <main className="app-container">
      <div className="chat-card">

        <header className="chat-header">
          <div className="brand">
            <div className="logo">✦</div>
            <div>
              <h1>Nova AI</h1>
              <p>Your personal AI assistant</p>
            </div>
          </div>

          <button
            className="clear-btn"
            onClick={clearChat}
            disabled={loading || messages.length === 0}
          >
            Clear Chat
          </button>
        </header>

        <section className="chat-body">

          {messages.length === 0 && (
            <div className="welcome">
              <div className="welcome-icon">✧</div>
              <h2>What can I help you with?</h2>
              <p>
                Ask me anything. I'm here to help you learn,
                create and explore.
              </p>

              <div className="suggestions">
                <button onClick={() => setInput("Explain JavaScript simply")}>
                  💻 Learn coding
                </button>

                <button onClick={() => setInput("Give me a study plan")}>
                  📚 Study plan
                </button>

                <button onClick={() => setInput("Tell me something interesting")}>
                  ✨ Explore something
                </button>
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`message-row ${message.role}`}
            >
              {message.role === "assistant" && (
                <div className="avatar">✦</div>
              )}

              <div className="message">
                {message.content}
              </div>

              {message.role === "user" && (
                <div className="user-avatar">You</div>
              )}
            </div>
          ))}

          {loading && (
            <div className="message-row assistant">
              <div className="avatar">✦</div>
              <div className="message typing">
                Thinking...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </section>

        <form className="chat-input-area" onSubmit={sendMessage}>
          <input
            type="text"
            placeholder="Message Nova AI..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
          >
            ➤
          </button>
        </form>

        <p className="footer-text">
          Nova AI can make mistakes. Verify important information.
        </p>

      </div>
    </main>
  );
}