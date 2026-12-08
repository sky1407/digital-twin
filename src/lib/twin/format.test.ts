import { describe, expect, it } from "vitest";
import { formatAnswer } from "./format";

describe("formatAnswer", () => {
  it("turns markdown bold into bold segments without asterisks", () => {
    expect(formatAnswer("Built **Signal Engine** jobs")).toEqual([
      { type: "text", text: "Built " },
      { type: "bold", text: "Signal Engine" },
      { type: "text", text: " jobs" },
    ]);
  });

  it("keeps sentence punctuation out of links", () => {
    expect(formatAnswer("See https://github.com/sky1407/financetrack.")).toEqual([
      { type: "text", text: "See " },
      { type: "link", text: "https://github.com/sky1407/financetrack", href: "https://github.com/sky1407/financetrack" },
      { type: "text", text: "." },
    ]);
  });

  it("links email addresses with mailto", () => {
    expect(formatAnswer("Email drblikfilip@gmail.com, please")).toEqual([
      { type: "text", text: "Email " },
      { type: "link", text: "drblikfilip@gmail.com", href: "mailto:drblikfilip@gmail.com" },
      { type: "text", text: ", please" },
    ]);
  });

  it("leaves a lone asterisk pair-less text untouched", () => {
    expect(formatAnswer("a * b")).toEqual([{ type: "text", text: "a * b" }]);
  });
});
