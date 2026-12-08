import { AI_ERROR_RESPONSES, AiError } from "@/lib/server/ai-common";
import { streamChat } from "@/lib/server/llm";
import { clientIp, createRateLimiter } from "@/lib/server/rate-limit";
import { withInterruptionNotice } from "@/lib/server/stream";
import { ChatRequestSchema, recentTurns } from "@/lib/twin/chat-request";
import { SYSTEM_INSTRUCTION } from "@/lib/twin/prompt";

const MAX_BODY_BYTES = 200_000;
const perVisitor = createRateLimiter(20, 10 * 60_000);
const global = createRateLimiter(500, 24 * 60 * 60_000);

function jsonError(status: number, message: string, headers: Record<string, string> = {}): Response {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export async function POST(request: Request): Promise<Response> {
  const visitor = perVisitor(clientIp(request.headers));
  if (!visitor.allowed) {
    return jsonError(429, "Too many messages. Please wait a few minutes.", {
      "Retry-After": String(visitor.retryAfterSeconds),
    });
  }
  if (!global("all").allowed) {
    return jsonError(429, "The daily message limit is reached. Please email Filip at drblikfilip@gmail.com.");
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return jsonError(413, "The conversation is too long. Please reload the page.");
  const raw = await request.text().catch(() => "");
  if (raw.length > MAX_BODY_BYTES) return jsonError(413, "The conversation is too long. Please reload the page.");

  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    body = null;
  }
  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) return jsonError(400, "Invalid request. Messages can be up to 1000 characters.");

  try {
    const { stream, provider } = await streamChat(SYSTEM_INSTRUCTION, recentTurns(parsed.data.messages), request.signal);
    const safeStream = withInterruptionNotice(stream, (error) => {
      console.error(`AI stream from ${provider} failed:`, error instanceof Error ? error.message : error);
    });
    return new Response(safeStream.pipeThrough(new TextEncoderStream()), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-AI-Provider": provider,
      },
    });
  } catch (error) {
    if (error instanceof AiError) {
      console.error("AI error:", error.message);
      const { status, message } = AI_ERROR_RESPONSES[error.kind];
      return jsonError(status, message);
    }
    if (request.signal.aborted) return jsonError(499, "Request cancelled.");
    console.error("Chat request failed:", error);
    return jsonError(500, "Something went wrong. Please try again.");
  }
}
