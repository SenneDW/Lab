import { describe, expect, it } from "vitest";
import { labUrl, liveUrl } from "./lab-urls";

describe("labUrl", () => {
  it("points to localhost in development", () => {
    expect(labUrl("lab", true)).toBe("http://localhost:3000");
    expect(labUrl("formateur", true)).toBe("http://localhost:3001");
  });

  it("points to the live address otherwise", () => {
    expect(labUrl("hypotheur", false)).toBe(
      "https://hypotheur.sennedewever.be",
    );
    expect(liveUrl("verloneur")).toBe("https://verloneur.sennedewever.be");
  });

  it("gives every site its own port", () => {
    const ports = ["lab", "formateur", "hypotheur", "verloneur"].map(
      (site) =>
        new URL(labUrl(site as Parameters<typeof labUrl>[0], true)).port,
    );
    expect(new Set(ports).size).toBe(ports.length);
  });
});
