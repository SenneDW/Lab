import { describe, expect, it } from "vitest";
import { type LabSite, labSites, labUrl, liveUrl } from "./lab-urls";

describe("labUrl", () => {
  it("points to localhost in development", () => {
    expect(labUrl("lab", true)).toBe("http://localhost:3000");
    expect(labUrl("formateur", true)).toBe("http://localhost:3001");
    expect(labUrl("lutgarden", true)).toBe("http://localhost:5180");
    expect(labUrl("eetfestijn", true)).toBe("http://localhost:3004");
  });

  it("points to the live address otherwise", () => {
    expect(labUrl("hypotheur", false)).toBe(
      "https://hypotheur.sennedewever.be",
    );
    expect(labUrl("lutgarden", false)).toBe(
      "https://lutgarden.sennedewever.be",
    );
    expect(labUrl("eetfestijn", false)).toBe("https://eetfestijn.app");
  });

  it("gives every site its own port", () => {
    const sites = Object.keys(labSites) as LabSite[];
    const ports = sites.map((site) => new URL(labUrl(site, true)).port);
    expect(new Set(ports).size).toBe(ports.length);
  });
});
