"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { MAX_MESSAGE_LENGTH, MAX_TURNS } from "@/lib/twin/chat-request";
import { formatAnswer } from "@/lib/twin/format";

type Message = { role: "user" | "model"; content: string };


const SUGGESTIONS = [
  "What has Filip built with AI?",
  "Tell me about his production experience.",
  "Which project shows his backend skills best?",
  "Is he open to remote work?",
];

function renderAnswer(text: string): ReactNode[] {
  return formatAnswer(text).map((segment, index) => {
    if (segment.type === "bold") return <strong key={index}>{segment.text}</strong>;
    if (segment.type === "text") return segment.text;
    return (
      <a
        key={index}
        href={segment.href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-teal-700 underline"
      >
        {segment.text}
      </a>
    );
  });
}

async function readError(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object" && "error" in body && typeof body.error === "string") return body.error;
  return "Something went wrong. Please try again.";
}

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(text: string) {
    const question = text.trim();
    if (!question || pending) return;

    const history: Message[] = [...messages, { role: "user", content: question }];
    setMessages([...history, { role: "model", content: "" }]);
    setInput("");
    setError(null);
    setPending(true);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-MAX_TURNS) }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error(await readError(response));

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += value;
        setMessages([...history, { role: "model", content: answer }]);
      }
      if (!answer.trim()) throw new Error("The assistant did not answer. Please try again.");
    } catch (caught) {
      if (controller.signal.aborted) return;
      setMessages(history.slice(0, -1));
      setInput(question);
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  return (
    <section className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite">
        {messages.length === 0 ? (
          <div>
            <p className="text-slate-600">Hi! I&apos;m Filip&apos;s digital twin. Try one of these:</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void send(suggestion)}
                  className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-sm text-teal-800 transition hover:bg-teal-100"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={index} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div
                className={
                  message.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-sm bg-teal-700 px-4 py-2.5 whitespace-pre-wrap text-white"
                    : "max-w-[85%] rounded-2xl rounded-bl-sm bg-slate-100 px-4 py-2.5 whitespace-pre-wrap"
                }
              >
                {message.content ? renderAnswer(message.content) : <span className="text-slate-400">Thinking…</span>}
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {error && (
        <p role="alert" className="mx-4 mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:mx-6">
          {error}
        </p>
      )}

      <form onSubmit={onSubmit} className="flex gap-2 border-t border-slate-200 p-3 sm:p-4">
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <input
          id="question"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Ask about Filip's experience, projects or skills…"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
        />
        <button
          type="submit"
          disabled={pending || !input.trim()}
          className="rounded-xl bg-teal-700 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? "…" : "Send"}
        </button>
      </form>
    </section>
  );
}
