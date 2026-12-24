import { describe, expect, it } from "vitest";
import {
  addDays,
  formatDate,
  formatDateRange,
  formatINR,
  formatIndianMobile,
  formatVehicleNumber,
  formatWeight,
  gstinCheckChar,
  gstinStateCode,
  isValidGSTIN,
  isValidIndianMobile,
  isValidVehicleNumber,
  istDateString,
  maskIndianMobile,
  normalizeIndianMobile,
  roundToStep,
} from "../index";

describe("money", () => {
  it("uses Indian digit grouping", () => {
    expect(formatINR(125000)).toBe("₹1,25,000");
    expect(formatINR(25000)).toBe("₹25,000");
    expect(formatINR("1050000.40")).toBe("₹10,50,000");
  });
  it("handles bad input", () => {
    expect(formatINR(Number.NaN)).toBe("—");
    expect(formatINR("abc")).toBe("—");
  });
  it("rounds to a step", () => {
    expect(roundToStep(28380)).toBe(28500);
    expect(roundToStep(28240)).toBe(28000);
    expect(roundToStep(1234, 100)).toBe(1200);
  });
});

describe("weight", () => {
  it("formats kg and tonnes", () => {
    expect(formatWeight(750)).toBe("750 kg");
    expect(formatWeight(1000)).toBe("1 tonne");
    expect(formatWeight(2000)).toBe("2 tonnes");
    expect(formatWeight(2500)).toBe("2.5 tonnes");
  });
});

describe("vehicle numbers", () => {
  it("validates standard and BH series plates", () => {
    expect(isValidVehicleNumber("GJ 03 AB 1234")).toBe(true);
    expect(isValidVehicleNumber("gj-03-ab-1234")).toBe(true);
    expect(isValidVehicleNumber("DL1CAB1234")).toBe(true);
    expect(isValidVehicleNumber("MH12A1234")).toBe(true);
    expect(isValidVehicleNumber("22BH1234AA")).toBe(true);
  });
  it("rejects invalid plates", () => {
    expect(isValidVehicleNumber("XX03AB1234")).toBe(false); // unknown state
    expect(isValidVehicleNumber("GJ03AB123")).toBe(false); // 3 digits
    expect(isValidVehicleNumber("hello")).toBe(false);
  });
  it("formats for display", () => {
    expect(formatVehicleNumber("gj03ab1234")).toBe("GJ 03 AB 1234");
    expect(formatVehicleNumber("MH12A1234")).toBe("MH 12 A 1234");
    expect(formatVehicleNumber("22bh1234aa")).toBe("22 BH 1234 AA");
  });
});

describe("phone numbers", () => {
  it("normalises Indian mobiles", () => {
    expect(normalizeIndianMobile("98765 43210")).toBe("+919876543210");
    expect(normalizeIndianMobile("+91-98765-43210")).toBe("+919876543210");
    expect(normalizeIndianMobile("09876543210")).toBe("+919876543210");
    expect(normalizeIndianMobile("919876543210")).toBe("+919876543210");
  });
  it("rejects landlines and short numbers", () => {
    expect(isValidIndianMobile("5876543210")).toBe(false); // must start 6–9
    expect(isValidIndianMobile("98765")).toBe(false);
  });
  it("formats and masks", () => {
    expect(formatIndianMobile("9876543210")).toBe("+91 98765 43210");
    expect(maskIndianMobile("9876543210")).toBe("+91 98••• ••210");
  });
});

describe("GSTIN", () => {
  // Build a valid GSTIN from a made-up PAN-shaped body, using our checksum.
  const body = "24ABCDE1234F1Z";
  const valid = body + gstinCheckChar(body);

  it("accepts a GSTIN with the right check character", () => {
    expect(isValidGSTIN(valid)).toBe(true);
    expect(gstinStateCode(valid)).toBe("24");
  });
  it("rejects a wrong check character", () => {
    const wrong = body + (valid.endsWith("0") ? "1" : "0");
    expect(isValidGSTIN(wrong)).toBe(false);
  });
  it("rejects bad format", () => {
    expect(isValidGSTIN("24ABCDE1234F1X5")).toBe(false); // 14th char must be Z
    expect(isValidGSTIN("ABC")).toBe(false);
  });
});

describe("dates (Indian time)", () => {
  it("formats dates", () => {
    expect(formatDate("2026-12-26")).toBe("26 Dec 2026");
    expect(formatDate("2026-12-26", { withYear: false })).toBe("26 Dec");
  });
  it("formats ranges", () => {
    expect(formatDateRange("2026-12-26", "2026-12-28")).toBe("26 – 28 Dec");
    expect(formatDateRange("2026-12-30", "2027-01-02")).toBe("30 Dec – 2 Jan");
    expect(formatDateRange("2026-12-26", "2026-12-26")).toBe("26 Dec");
  });
  it("computes IST calendar days", () => {
    // 20:00 UTC on 24 Dec = 01:30 IST on 25 Dec
    expect(istDateString(0, new Date("2026-12-24T20:00:00Z"))).toBe("2026-12-25");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });
});
