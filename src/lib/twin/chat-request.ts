import * as z from "zod";

export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_TURNS = 12;

export const ChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH * 4),
      }),
    )
    .min(1)
    .max(40)
    .refine((messages) => messages.at(-1)?.role === "user", "The last message must come from the user")
    .refine((messages) => (messages.at(-1)?.content.length ?? 0) <= MAX_MESSAGE_LENGTH, "Message is too long"),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

export function recentTurns(messages: ChatRequest["messages"]): ChatRequest["messages"] {
  const recent = messages.slice(-MAX_TURNS);
  const firstUser = recent.findIndex((message) => message.role === "user");
  return firstUser === -1 ? recent : recent.slice(firstUser);
}
