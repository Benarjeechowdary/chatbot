"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const LEGACY_STORAGE_KEY = "chatbot-conversation-v1";
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://chatbot-benarjee.vercel.app/"
).replace(/\/+$/, "");

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "role" in value &&
    (value.role === "user" || value.role === "assistant") &&
    "content" in value &&
    typeof value.content === "string"
  );
}

function getConversation(payload: unknown): ChatMessage[] {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("conversation" in payload) ||
    !Array.isArray(payload.conversation) ||
    !payload.conversation.every(isChatMessage)
  ) {
    throw new Error("The server returned an invalid conversation.");
  }

  return payload.conversation;
}

function getServerError(payload: unknown): string | null {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "detail" in payload &&
    typeof payload.detail === "string"
  ) {
    return payload.detail;
  }

  return null;
}

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path
          d="M16 3.5 27 9.75v12.5L16 28.5 5 22.25V9.75L16 3.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M11 13.2c1.2-1.5 2.8-2.2 5-2.2s3.8.7 5 2.2M11 18.8c1.2 1.5 2.8 2.2 5 2.2s3.8-.7 5-2.2"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
        <circle cx="12" cy="16" r="1" fill="currentColor" />
        <circle cx="20" cy="16" r="1" fill="currentColor" />
      </svg>
    </div>
  );
}

function AssistantAvatar() {
  return (
    <div className="message-avatar assistant-avatar" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.5v3M8.5 5h7M5 10.5h14v8H5v-8Z"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
        <circle cx="9" cy="14.5" r="1" fill="currentColor" />
        <circle cx="15" cy="14.5" r="1" fill="currentColor" />
        <path d="M9 18.5v2m6-2v2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </div>
  );
}

function UserAvatar() {
  return (
    <div className="message-avatar user-avatar" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="8"
          r="3.2"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M5.5 20c.7-3.3 3-5 6.5-5s5.8 1.7 6.5 5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
      </svg>
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const conversationIdRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch (storageError) {
      console.error(
        "Could not clear previously saved chat history.",
        storageError,
      );
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  async function sendMessage() {
    const userInput = draft.trim();
    if (!userInput || isLoading) {
      return;
    }

    const previousMessages = messages;
    conversationIdRef.current ??= crypto.randomUUID();
    setMessages([...messages, { role: "user", content: userInput }]);
    setDraft("");
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_input: userInput,
          conversation_id: conversationIdRef.current,
        }),
      });
      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          getServerError(payload) ??
            `The chat request failed (${response.status}).`,
        );
      }

      setMessages(getConversation(payload));
    } catch (sendError) {
      setMessages(previousMessages);
      setDraft(userInput);
      setError(
        sendError instanceof Error
          ? sendError.message
          : "Unable to reach the chat server. Please try again.",
      );
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Chatbot home">
          <BrandMark />
          <span className="brand-name">
            chat<span>mate</span>
          </span>
        </Link>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>
          <div className="current-chat">
            <span className="current-chat-icon" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M4 4.5h12v9H9l-4 3v-3H4v-9Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
            <span>Current chat</span>
            <span className="active-indicator" />
          </div>
        </div>

        <div className="sidebar-note">
          <div className="note-icon" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path
                d="M10 2.5 16 5v4.3c0 3.8-2.5 6.6-6 8.2-3.5-1.6-6-4.4-6-8.2V5l6-2.5Z"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="1.4"
              />
              <path
                d="m7.5 10 1.7 1.7 3.4-3.5"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.4"
              />
            </svg>
          </div>
          <p>Your chat resets when you refresh this page.</p>
        </div>

        <div className="sidebar-footer">
          <span className="status-dot" />
          <span>Ready to chat</span>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand">
            <BrandMark />
            <span className="brand-name">
              chat<span>mate</span>
            </span>
          </div>
          <div className="topbar-title">
            <span>Personal assistant</span>
            <span className="topbar-subtitle">A little help with anything</span>
          </div>
          <div className="topbar-status">
            <span className="status-dot" />
            <span>Ready</span>
          </div>
        </header>

        <section className="chat-scroll-area" aria-label="Conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-sparkle" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none">
                  <path
                    d="M24 5c1.9 10.1 8.9 17.1 19 19-10.1 1.9-17.1 8.9-19 19C22.1 32.9 15.1 25.9 5 24 15.1 22.1 22.1 15.1 24 5Z"
                    fill="currentColor"
                  />
                  <circle
                    cx="39"
                    cy="9"
                    r="3"
                    fill="currentColor"
                    opacity=".55"
                  />
                  <circle
                    cx="9"
                    cy="39"
                    r="2"
                    fill="currentColor"
                    opacity=".55"
                  />
                </svg>
              </div>
              <p className="eyebrow">YOUR AI ASSISTANT</p>
              <h1>
                A good question
                <br />
                is all it takes.
              </h1>
              <p className="welcome-copy">
                Ask anything, explore an idea, or get a hand with your next
                task.
              </p>
              <div className="suggestions" aria-label="Try asking">
                {[
                  "Explain a tricky idea simply",
                  "Help me brainstorm",
                  "Share a fun fact",
                ].map((suggestion) => (
                  <button
                    className="suggestion"
                    key={suggestion}
                    onClick={() => {
                      setDraft(suggestion);
                      textareaRef.current?.focus();
                    }}
                    type="button"
                  >
                    <span aria-hidden="true">✳</span>
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message, index) => (
                <article
                  className={`message-row ${message.role === "user" ? "user-row" : ""}`}
                  key={`${index}-${message.role}`}
                >
                  {message.role === "assistant" ? <AssistantAvatar /> : null}
                  <div className="message-content">
                    <p className="message-author">
                      {message.role === "user" ? "You" : "Assistant"}
                    </p>
                    <div className="message-text">{message.content}</div>
                  </div>
                  {message.role === "user" ? <UserAvatar /> : null}
                </article>
              ))}
              {isLoading ? (
                <div className="message-row" aria-label="Assistant is thinking">
                  <AssistantAvatar />
                  <div className="message-content">
                    <p className="message-author">Assistant</p>
                    <div className="typing-indicator" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              ) : null}
              <div ref={bottomRef} />
            </div>
          )}
        </section>

        <div className="composer-area">
          {error ? (
            <p className="error-message" role="alert">
              <span aria-hidden="true">!</span>
              {error}
            </p>
          ) : null}
          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              ref={textareaRef}
              aria-label="Your message"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message your assistant..."
              rows={1}
              value={draft}
            />
            <div className="composer-bottom">
              <span className="input-hint">
                <kbd>Enter</kbd> to send <span className="hint-divider">·</span>{" "}
                <kbd>Shift + Enter</kbd> for a new line
              </span>
              <button
                className="send-button"
                type="submit"
                disabled={!draft.trim() || isLoading}
                aria-label="Send message"
              >
                {isLoading ? (
                  <span className="send-spinner" aria-hidden="true" />
                ) : (
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M3.5 10h13m-5-5 5 5-5 5"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                  </svg>
                )}
              </button>
            </div>
          </form>
          <p className="disclaimer">
            AI can make mistakes. Check important information.
          </p>
        </div>
      </main>
    </div>
  );
}
