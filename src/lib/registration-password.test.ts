import { describe, expect, it } from "vitest";
import { hasRegistrationPassword } from "./registration-password";

describe("registration password entry", () => {
  it("does not impose length or composition requirements before hosted authentication", () => {
    expect(hasRegistrationPassword("a")).toBe(true);
    expect(hasRegistrationPassword("123456")).toBe(true);
    expect(hasRegistrationPassword("ordinary words")).toBe(true);
    expect(hasRegistrationPassword("")).toBe(false);
  });
});