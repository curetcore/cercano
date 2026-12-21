import { describe, expect, it } from "vitest";
import { formatDuration } from "./format";

const HOUR = 60 * 60 * 1000;

describe("formatDuration", () => {
  it("dice 'menos de una hora' por debajo de una hora", () => {
    expect(formatDuration(30 * 60 * 1000)).toBe("menos de una hora");
  });

  it("cuenta horas por debajo de un día", () => {
    expect(formatDuration(HOUR)).toBe("1 hora");
    expect(formatDuration(23.9 * HOUR)).toBe("23 horas");
  });

  it("cuenta días con un decimal", () => {
    expect(formatDuration(24 * HOUR)).toBe("1 día");
    expect(formatDuration(36 * HOUR)).toBe("1.5 días");
    expect(formatDuration(240 * HOUR)).toBe("10 días");
  });
});
