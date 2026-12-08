import "server-only";
import * as z from "zod";
import { AiError, REQUEST_TIMEOUT_MS, errorKindFromStatus, type ChatTurn } from "./ai-common";

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-3.5-flash"];
const RETRYABLE_STATUSES = new Set([404, 429, 500, 503]);

const ChunkSchema = z.object({
  candidates: z
    .array(
      z.object({
        content: z
          .object({ parts: z.array(z.object({ text: z.string().optional(), thought: z.boolean().optional() })).optional() })
          .optional(),
      }),
    )
    .optional(),
});

const StreamErrorSchema = z.object({ error: z.object({ code: z.number().optional(), message: z.string().optional() }) });

function thinkingConfig(model: string): Record<string, string | number> {
  return model.startsWith("gemini-2.5") ? { thinkingBudget: 0 } : { thinkingLevel: "low" };
}

function modelOrder(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  return configured ? [configured, ...FALLBACK_MODELS.filter((model) => model !== configured)] : FALLBACK_MODELS;
}

export function createSseTextParser(): (chunk: string) => string[] {
  let buffer = "";
  return (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    const texts: string[] = [];
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      let json: unknown;
      try {
        json = JSON.parse(line.slice(5));
      } catch {
        continue;
      }
      const streamError = StreamErrorSchema.safeParse(json);
      if (streamError.success) {
        const { code = 0, message = "unknown error" } = streamError.data.error;
        throw new AiError(errorKindFromStatus(code), `Gemini stream failed with ${code}: ${message}`);
      }
      const parsed = ChunkSchema.safeParse(json);
      if (!parsed.success) continue;
      for (const part of parsed.data.candidates?.[0]?.content?.parts ?? []) {
        if (part.text && !part.thought) texts.push(part.text);
      }
    }
    return texts;
  };
}

async function requestWithFallback(
  buildBody: (model: string) => object,
  signal: AbortSignal,
): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AiError("config", "GEMINI_API_KEY is not set");
  const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]);

  let lastStatus = 0;
  for (const model of modelOrder()) {
    let response: Response;
    try {
      response = await fetch(`${API_BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(buildBody(model)),
        signal: requestSignal,
      });
    } catch (error) {
      if (signal.aborted) throw error;
      throw new AiError("failed", `Gemini request failed: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (response.ok) return response;

    lastStatus = response.status;
    await response.body?.cancel();
    console.warn(`Gemini model ${model} returned HTTP ${response.status}`);
    if (!RETRYABLE_STATUSES.has(response.status)) break;
  }
  throw new AiError(errorKindFromStatus(lastStatus), `Gemini request failed with HTTP ${lastStatus}`);
}

export async function streamGemini(
  systemInstruction: string,
  history: ChatTurn[],
  signal: AbortSignal,
): Promise<ReadableStream<string>> {
  const contents = history.map((turn) => ({ role: turn.role, parts: [{ text: turn.content }] }));
  const response = await requestWithFallback(
    (model) => ({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: { temperature: 0.4, maxOutputTokens: 1024, thinkingConfig: thinkingConfig(model) },
    }),
    signal,
  );
  if (!response.body) throw new AiError("failed", "Gemini returned an empty body");

  const parse = createSseTextParser();
  return response.body.pipeThrough(new TextDecoderStream()).pipeThrough(
    new TransformStream<string, string>({
      transform(chunk, controller) {
        for (const text of parse(chunk)) controller.enqueue(text);
      },
    }),
  );
}
