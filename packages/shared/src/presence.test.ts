import { describe, expect, it } from "vitest";
import {
  countOnline,
  isLabOrigin,
  parseHeartbeat,
  presenceMember,
} from "./presence";

describe("parseHeartbeat", () => {
  it("accepts a known site and a tab id", () => {
    expect(
      parseHeartbeat({ site: "formateur", id: "1b9d6bcd-bbfd-4b2d" }),
    ).toEqual({ site: "formateur", id: "1b9d6bcd-bbfd-4b2d", leave: false });
    expect(
      parseHeartbeat({ site: "lab", id: "abcdefgh", leave: true })?.leave,
    ).toBe(true);
  });

  it("rejects anything else", () => {
    expect(parseHeartbeat(null)).toBeNull();
    expect(parseHeartbeat("formateur")).toBeNull();
    expect(parseHeartbeat({ site: "elders", id: "abcdefgh" })).toBeNull();
    expect(parseHeartbeat({ site: "toString", id: "abcdefgh" })).toBeNull();
    expect(parseHeartbeat({ site: "lab", id: "short" })).toBeNull();
    expect(parseHeartbeat({ site: "lab", id: "NOT VALID!" })).toBeNull();
    expect(parseHeartbeat({ site: "lab", id: "a".repeat(41) })).toBeNull();
  });
});

describe("countOnline", () => {
  it("counts tabs per site and in total", () => {
    const members = [
      presenceMember({ site: "lab", id: "aaaaaaaa" }),
      presenceMember({ site: "formateur", id: "bbbbbbbb" }),
      presenceMember({ site: "formateur", id: "cccccccc" }),
    ];
    expect(countOnline(members)).toEqual({
      total: 3,
      sites: { lab: 1, formateur: 2 },
    });
  });

  it("skips members it doesn't recognise", () => {
    expect(countOnline(["nope", "other:aaaaaaaa"])).toEqual({
      total: 0,
      sites: {},
    });
  });
});

describe("isLabOrigin", () => {
  it("allows the live Lab sites over https", () => {
    expect(isLabOrigin("https://formateur.sennedewever.be", false)).toBe(true);
    expect(isLabOrigin("http://formateur.sennedewever.be", false)).toBe(false);
    expect(isLabOrigin("https://evil.example", false)).toBe(false);
    expect(isLabOrigin(null, false)).toBe(false);
    expect(isLabOrigin("not a url", false)).toBe(false);
  });

  it("allows localhost only in development", () => {
    expect(isLabOrigin("http://localhost:3001", true)).toBe(true);
    expect(isLabOrigin("http://localhost:3001", false)).toBe(false);
  });
});
