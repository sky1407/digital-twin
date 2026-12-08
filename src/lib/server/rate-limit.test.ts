import { describe, expect, it } from "vitest";
import { clientIp, createRateLimiter } from "./rate-limit";

describe("createRateLimiter", () => {
  it("blocks a key after the limit and reports when to retry", () => {
    const limit = createRateLimiter(2, 60_000);
    expect(limit("a", 0).allowed).toBe(true);
    expect(limit("a", 1_000).allowed).toBe(true);
    expect(limit("a", 2_000)).toEqual({ allowed: false, retryAfterSeconds: 58 });
  });

  it("allows the key again once old hits leave the window", () => {
    const limit = createRateLimiter(1, 60_000);
    limit("a", 0);
    expect(limit("a", 59_999).allowed).toBe(false);
    expect(limit("a", 60_000).allowed).toBe(true);
  });

  it("counts keys separately", () => {
    const limit = createRateLimiter(1, 60_000);
    limit("a", 0);
    expect(limit("b", 0).allowed).toBe(true);
  });

  it("forgets the oldest key when the map is full", () => {
    const limit = createRateLimiter(1, 60_000, 2);
    limit("a", 0);
    limit("b", 0);
    limit("c", 0);
    expect(limit("a", 1).allowed).toBe(true);
    expect(limit("c", 1).allowed).toBe(false);
  });
});

describe("clientIp", () => {
  it("takes the first x-forwarded-for address", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
  });

  it("falls back to x-real-ip and then to unknown", () => {
    expect(clientIp(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
