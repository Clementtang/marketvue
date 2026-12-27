import { describe, it, expect, beforeEach } from "vitest";
import { cleanupObsoleteKeys } from "./migration";

describe("cleanupObsoleteKeys", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("removes obsolete keys", () => {
    localStorage.setItem("dashboard-layout", "[]");
    localStorage.setItem("dashboard-layout-version", "snapshot-v20-pagination");
    localStorage.setItem("marketvue_banner_dismissed", "true");

    cleanupObsoleteKeys();

    expect(localStorage.getItem("dashboard-layout")).toBeNull();
    expect(localStorage.getItem("dashboard-layout-version")).toBeNull();
    expect(localStorage.getItem("marketvue_banner_dismissed")).toBeNull();
  });

  it("leaves current keys untouched", () => {
    localStorage.setItem("marketvue-stock-lists", "{}");
    localStorage.setItem("chart-type", "line");

    cleanupObsoleteKeys();

    expect(localStorage.getItem("marketvue-stock-lists")).toBe("{}");
    expect(localStorage.getItem("chart-type")).toBe("line");
  });

  it("is a no-op when the keys are absent", () => {
    expect(() => cleanupObsoleteKeys()).not.toThrow();
    expect(localStorage.length).toBe(0);
  });
});
