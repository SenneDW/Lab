import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  actionLabel,
  apps,
  games,
  getProject,
  others,
  products,
  projects,
} from "./projects";

const publicDir = fileURLToPath(new URL("../../public", import.meta.url));

describe("projects", () => {
  it("gives every project its own slug and hue", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    expect(new Set(projects.map((p) => p.hue)).size).toBe(projects.length);
  });

  it("splits the projects into products, apps, games and other work", () => {
    expect([...products, ...apps, ...games, ...others]).toHaveLength(
      projects.length,
    );
    expect(products.every((p) => p.kind === "product")).toBe(true);
    expect(apps.every((p) => p.kind === "app")).toBe(true);
    expect(games.every((p) => p.kind === "game")).toBe(true);
    expect(others.every((p) => p.kind === "other")).toBe(true);
  });

  it("has a hero for every project in the site", () => {
    for (const p of projects) {
      expect(existsSync(join(publicDir, "projecten", p.slug, "hero.svg"))).toBe(
        true,
      );
    }
  });

  it("has no source link for Lutgarden, whose repo is private", () => {
    const lutgarden = getProject("lutgarden");
    expect(lutgarden?.kind).toBe("game");
    expect(lutgarden?.repo).toBeUndefined();
    expect(lutgarden?.folder).toBeUndefined();
  });

  it("has no source link for Eetfestijn, whose repo is private", () => {
    const eetfestijn = getProject("eetfestijn");
    expect(eetfestijn?.kind).toBe("product");
    expect(eetfestijn?.url).toBe("https://eetfestijn.app");
    // First in the list, so first in the nav and on the home page.
    expect(projects[0]).toBe(eetfestijn);
    expect(eetfestijn?.repo).toBeUndefined();
    expect(eetfestijn?.folder).toBeUndefined();
  });

  it("has no source link for Strafwerk, whose repo is private", () => {
    const strafwerk = getProject("strafwerk");
    expect(strafwerk?.kind).toBe("other");
    expect(strafwerk?.repo).toBeUndefined();
    expect(strafwerk?.folder).toBeUndefined();
  });

  it("opens an app, plays a game and visits other work", () => {
    expect(actionLabel(apps[0])).toBe("Open");
    expect(actionLabel(games[0])).toBe("Speel");
    expect(actionLabel(others[0])).toBe("Bekijk");
  });
});
