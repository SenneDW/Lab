import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { actionLabel, apps, games, getProject, projects } from "./projects";

const publicDir = fileURLToPath(new URL("../../public", import.meta.url));

describe("projects", () => {
  it("gives every project its own slug and hue", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    expect(new Set(projects.map((p) => p.hue)).size).toBe(projects.length);
  });

  it("splits the projects into apps and games", () => {
    expect([...apps, ...games]).toHaveLength(projects.length);
    expect(apps.every((p) => p.kind === "app")).toBe(true);
    expect(games.every((p) => p.kind === "game")).toBe(true);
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

  it("opens an app and plays a game", () => {
    expect(actionLabel(apps[0])).toBe("Open");
    expect(actionLabel(games[0])).toBe("Speel");
  });
});
