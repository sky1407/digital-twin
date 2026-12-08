import "server-only";

export type ChatTurn = { role: "user" | "model"; content: string };

export type AiErrorKind = "config" | "overloaded" | "rate_limited" | "failed";

export class AiError extends Error {
  constructor(
    readonly kind: AiErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "AiError";
  }
}

export const AI_ERROR_RESPONSES: Record<AiErrorKind, { status: number; message: string }> = {
  config: { status: 500, message: "The assistant is not configured right now. Please email Filip directly." },
  overloaded: { status: 503, message: "The AI service is busy. Please try again in a moment." },
  rate_limited: { status: 429, message: "The AI quota is used up for now. Please try again later or email Filip directly." },
  failed: { status: 502, message: "The assistant did not answer. Please try again." },
};

export const REQUEST_TIMEOUT_MS = 25_000;

export function errorKindFromStatus(status: number): AiErrorKind {
  if (status === 429) return "rate_limited";
  if (status === 503 || status === 500) return "overloaded";
  if (status === 401 || status === 403) return "config";
  return "failed";
}
