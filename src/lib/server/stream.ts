export const INTERRUPTED_NOTICE = "\n\n[The answer was interrupted because the AI service is busy. Please ask again.]";

export function withInterruptionNotice(
  source: ReadableStream<string>,
  onError: (error: unknown) => void,
  notice = INTERRUPTED_NOTICE,
): ReadableStream<string> {
  const reader = source.getReader();
  return new ReadableStream<string>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) controller.close();
        else controller.enqueue(value);
      } catch (error) {
        onError(error);
        controller.enqueue(notice);
        controller.close();
      }
    },
    async cancel(reason) {
      await reader.cancel(reason);
    },
  });
}
