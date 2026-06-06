import { describe, expect, it } from "vitest";
import { formatBytes, safeFileName } from "@/lib/utils";

describe("utils", () => {
  it("formats byte counts", () => {
    expect(formatBytes(1024)).toBe("1 KB");
    expect(formatBytes(100 * 1024 * 1024)).toBe("100 MB");
  });

  it("sanitizes filenames", () => {
    expect(safeFileName("Quarterly Report (Final).pdf")).toBe("quarterly-report-final");
  });
});
