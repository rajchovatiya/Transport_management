import { describe, expect, it } from "vitest";
import { parseCsv, toCsv } from "../csv";

describe("csv", () => {
  it("parses simple rows and skips blank lines", () => {
    expect(parseCsv("From,To,Rate\r\nRajkot,Delhi,42000\n\nRajkot,Mumbai,24000\n")).toEqual([
      ["From", "To", "Rate"],
      ["Rajkot", "Delhi", "42000"],
      ["Rajkot", "Mumbai", "24000"],
    ]);
  });
  it("handles quotes, commas and escaped quotes", () => {
    expect(parseCsv('"Rajkot, Gujarat","He said ""ok""",1')).toEqual([
      ["Rajkot, Gujarat", 'He said "ok"', "1"],
    ]);
  });
  it("strips a UTF-8 BOM from Excel files", () => {
    expect(parseCsv("\uFEFFFrom,To")).toEqual([["From", "To"]]);
  });
  it("writes CSV that round-trips", () => {
    const rows = [
      ["From", "To", "Rate"],
      ["Rajkot, Gujarat", 'a "b"', 42000],
    ];
    expect(parseCsv(toCsv(rows))).toEqual([
      ["From", "To", "Rate"],
      ["Rajkot, Gujarat", 'a "b"', "42000"],
    ]);
  });
  it("neutralises spreadsheet formulas in text cells", () => {
    expect(toCsv([["=HYPERLINK(1)", "@cmd", 5]])).toBe("'=HYPERLINK(1),'@cmd,5\r\n");
  });
});
