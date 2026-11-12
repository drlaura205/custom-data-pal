import { afterEach, describe, expect, it } from "vitest";
import { ar, setPresentationLanguage } from "./arabic";

afterEach(() => setPresentationLanguage("en"));

describe("presentation language data boundaries", () => {
  it("preserves account objects and monetary values in Thai", () => {
    setPresentationLanguage("th");
    const account = { name: "Test User", tier: "C1", balance: 45.67, invitation_code: "600233967" };
    expect(ar(account)).toBe(account);
    expect(ar(45.67)).toBe(45.67);
  });

  it("preserves wallet addresses and RPC identifiers in every language", () => {
    for (const language of ["en", "ar", "th"] as const) {
      setPresentationLanguage(language);
      expect(ar("TYJd4KiZgaV9Bxice3PwH2CzF2ZQys8ND1")).toBe("TYJd4KiZgaV9Bxice3PwH2CzF2ZQys8ND1");
      expect(ar("complete_task")).toBe("complete_task");
      expect(ar("600233967")).toBe("600233967");
    }
  });
});