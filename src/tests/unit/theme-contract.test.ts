import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const globalsCss = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
const manifest = JSON.parse(readFileSync(path.join(root, "public/manifest.json"), "utf8")) as {
  background_color: string;
  theme_color: string;
};

describe("shared theme contract", () => {
  it("defines the semantic tokens used by every live surface", () => {
    const requiredTokens = [
      "--bg-main",
      "--bg-subtle",
      "--card-bg",
      "--input-bg",
      "--text-main",
      "--text-muted",
      "--text-onNav",
      "--nav-bg",
      "--border-color",
      "--focus-ring",
      "--highlight",
      "--link",
      "--success",
      "--warning",
      "--error",
    ];

    for (const token of requiredTokens) {
      expect(globalsCss).toContain(token);
    }
  });

  it("maps common utility colors back to semantic tokens", () => {
    expect(globalsCss).toContain(".bg-white");
    expect(globalsCss).toContain("background-color: var(--card-bg) !important");
    expect(globalsCss).toContain(".text-white { color: var(--text-onNav) !important; }");
    expect(globalsCss).toContain(".text-gray-500");
    expect(globalsCss).toContain("color: var(--text-muted) !important");
    expect(globalsCss).toContain(".bg-green-50");
    expect(globalsCss).toContain("background-color: var(--success-bg) !important");
    expect(globalsCss).toContain(".bg-red-50");
    expect(globalsCss).toContain("background-color: var(--error-bg) !important");
    expect(globalsCss).toContain(".text-green-600");
    expect(globalsCss).toContain(".text-red-600");
    expect(globalsCss).toContain(".bg-green-500");
    expect(globalsCss).toContain(".bg-blue-700");
    expect(globalsCss).toContain(".bg-yellow-400");
  });

  it("keeps PWA chrome aligned with the navigation surface", () => {
    expect(manifest.background_color).toBe("#f7f5ef");
    expect(manifest.theme_color).toBe("#20204f");
  });

  it("does not allow the retired duplicate global palette back into the app", () => {
    expect(existsSync(path.join(root, "src/app/glo.css"))).toBe(false);
  });
});
