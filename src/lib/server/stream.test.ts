import { describe, expect, it, vi } from "vitest";
import { INTERRUPTED_NOTICE, withInterruptionNotice } from "./stream";

async function collect(stream: ReadableStream<string>): Promise<string> {
  const reader = stream.getReader();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text;
    text += value;
  }
}

describe("withInterruptionNotice", () => {
  it("passes a healthy stream through unchanged", async () => {
    const source = new ReadableStream<string>({
      start(controller) {
        controller.enqueue("Hello ");
        controller.enqueue("world");
        controller.close();
      },
    });
    const onError = vi.fn();
    expect(await collect(withInterruptionNotice(source, onError))).toBe("Hello world");
    expect(onError).not.toHaveBeenCalled();
  });

  it("keeps the partial answer and appends a notice when the source fails", async () => {
    let sent = false;
    const source = new ReadableStream<string>({
      pull(controller) {
        if (sent) throw new Error("503 high demand");
        sent = true;
        controller.enqueue("Filip worked at");
      },
    });
    const onError = vi.fn();
    expect(await collect(withInterruptionNotice(source, onError))).toBe(`Filip worked at${INTERRUPTED_NOTICE}`);
    expect(onError).toHaveBeenCalledOnce();
  });
});
